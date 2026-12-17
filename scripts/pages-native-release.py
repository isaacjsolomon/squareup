"""One-time native Pages cutover with a tested preview and an existing live fallback.
Only the existing doweo project is modified. No environment variables, bindings,
DNS, domains, or other projects are changed. Never print API secrets or payloads.
"""
import json, os, re, runpy, subprocess, sys, time, urllib.request, urllib.error
from pathlib import Path

api = runpy.run_path(str(Path(__file__).with_name("pages-release-preflight.py")))["api"]
COMMAND = "python3 scripts/cloudflare-pages-build.py"
DEST = ".pages-output"
SHA = os.environ["RELEASE_SHA"]
BRANCH = "doweo-native-validation"
if not re.fullmatch(r"[0-9a-f]{40}", SHA):
    raise SystemExit("Invalid release SHA")

def head():
    return subprocess.check_output(["git", "ls-remote", "--exit-code", "origin", "refs/heads/main"], text=True).split()[0]

def ensure_current():
    if head() != SHA:
        raise RuntimeError("Main advanced; retry migration with the newest release")

def commit(d):
    return ((d.get("deployment_trigger") or {}).get("metadata") or {}).get("commit_hash")

def status(d):
    return (d.get("latest_stage") or {}).get("status")

def native(d):
    return ((d.get("build_config") or {}).get("build_command")==COMMAND
            and any(s.get("name")=="build" and s.get("status") in ("idle","active","success","failure") for s in d.get("stages",[])))

def create(branch):
    # Git-connected Pages API expects a multipart branch field, not a static manifest.
    boundary="doweo-native-release-boundary"
    body=(f'--{boundary}\r\nContent-Disposition: form-data; name="branch"\r\n\r\n{branch}\r\n--{boundary}--\r\n').encode()
    url="https://api.cloudflare.com/client/v4/accounts/"+os.environ["CLOUDFLARE_ACCOUNT_ID"]+"/pages/projects/doweo/deployments"
    req=urllib.request.Request(url, data=body, method="POST", headers={
        "Authorization":"Bearer "+os.environ["CLOUDFLARE_API_TOKEN"],
        "Content-Type":"multipart/form-data; boundary="+boundary})
    try:
        with urllib.request.urlopen(req,timeout=25) as response:
            result=json.load(response)
    except urllib.error.HTTPError as exc:
        raise RuntimeError("Native deployment creation HTTP "+str(exc.code)) from None
    if not result.get("success") or not (result.get("result") or {}).get("id"):
        raise RuntimeError("Cloudflare did not create a native deployment")
    return result["result"]["id"]

def wait_id(identifier, environment, timeout=300):
    deadline=time.monotonic()+timeout
    last=None
    while time.monotonic()<deadline:
        d=api("/deployments/"+identifier)
        s=(d.get("latest_stage") or {})
        marker=(s.get("name"),s.get("status"))
        if marker!=last:
            print("Native",environment,identifier,marker,flush=True)
            last=marker
        if status(d) in ("failure","canceled","skipped") or d.get("is_skipped"):
            raise RuntimeError("Native "+environment+" build "+str(status(d))+"; see Cloudflare build logs")
        if marker==("deploy","success"):
            if (d.get("environment")!=environment or commit(d)!=SHA or not native(d)
                    or not any(x.get("name")=="build" and x.get("status")=="success" for x in d.get("stages",[]))):
                raise RuntimeError("Native deployment did not build the exact expected release")
            if not d.get("uses_functions"):
                raise RuntimeError("Native deployment has no Pages Functions")
            return d
        time.sleep(5)
    raise RuntimeError("Native "+environment+" build did not finish within five minutes")

def read(url,path):
    req=urllib.request.Request(url.rstrip("/")+path,headers={"Cache-Control":"no-cache, no-store"})
    with urllib.request.urlopen(req,timeout=12) as response:
        return response.read()

def verify(url, production=False):
    for attempt in range(10):
        try:
            query="?release="+SHA+"&attempt="+str(attempt)
            expected=Path(".pages-output/release.json").read_bytes()
            if read(url,"/release.json"+query)!=expected:
                raise ValueError("release manifest mismatch")
            for path,local in [("/","index.html"),("/robotics/","robotics/index.html")]:
                data=read(url,path+query)
                if ('<meta name="doweo-release" content="'+SHA+'">').encode() not in data:
                    raise ValueError("HTML release marker mismatch")
                # Use the same HTML verifier as the current deployment workflow.
                subprocess.run(["node","scripts/verify-release-html.mjs","/dev/stdin",str(Path(".pages-output")/local)],input=data,check=True,stdout=subprocess.DEVNULL)
            for asset in ("doweo-responsive-desktop."+SHA+".css","doweo-responsive-desktop."+SHA+".js","robotics/app."+SHA+".js"):
                if read(url,"/"+asset+query)!=(Path(".pages-output")/asset).read_bytes():
                    raise ValueError("fingerprinted asset mismatch")
            try:
                read(url,"/api/trackers"+query)
                code=200
            except urllib.error.HTTPError as exc:
                code=exc.code
            if code!=401 and (production or code!=503):
                raise ValueError("unexpected API status "+str(code))
            print("Verified native release",url, SHA, "API",code,flush=True)
            return
        except (OSError, ValueError, subprocess.CalledProcessError) as exc:
            if attempt==9:
                raise RuntimeError("Native live release verification failed at "+url) from exc
            time.sleep(3)

def patch(build,source):
    api(method="PATCH",data={"build_config":build,"source":{"type":"github","config":source}})

def migrate():
    ensure_current()
    project=api()
    config=(project.get("source") or {}).get("config") or {}
    oldbuild=project.get("build_config") or {}
    previous=project.get("canonical_deployment") or {}
    if (project.get("name")!="doweo" or project.get("production_branch")!="main"
            or (project.get("source") or {}).get("type")!="github"
            or str(config.get("repo_name","")).lower() not in ("squareup","isaacjsolomon/squareup")
            or str(config.get("owner","")).lower()!="isaacjsolomon"):
        raise RuntimeError("Unexpected Pages project or source; no settings changed")
    if config.get("production_deployments_enabled") is True:
        raise RuntimeError("Automatic production already enabled; no migration attempted")
    if oldbuild.get("build_command") not in (None,"",COMMAND):
        raise RuntimeError("Existing custom build command is not recognized")
    if commit(previous)!=SHA or status(previous)!="success":
        raise RuntimeError("Current release has not been verified as the canonical deployment")
    original_build={k:oldbuild.get(k) for k in ("build_command","destination_dir","root_dir","build_caching")}
    original_source={k:config[k] for k in ("deployments_enabled","production_deployments_enabled","preview_deployment_setting") if k in config}
    staged={"build_command":COMMAND,"destination_dir":DEST,"root_dir":"/","build_caching":True}
    paused={"deployments_enabled":True,"production_deployments_enabled":False,"preview_deployment_setting":"none"}
    prod_id=None
    changed=False
    try:
        changed=True
        patch(staged,paused)
        check=api()
        b=check.get("build_config") or {}
        cfg=(check.get("source") or {}).get("config") or {}
        if b.get("build_command")!=COMMAND or str(b.get("destination_dir","")).strip("/")!=DEST or cfg.get("production_deployments_enabled") is not False:
            raise RuntimeError("Cloudflare did not confirm staged settings")
        ensure_current()
        subprocess.run(["git","push","origin",SHA+":refs/heads/"+BRANCH],check=True)
        preview=wait_id(create(BRANCH),"preview")
        verify(preview["url"])
        ensure_current()
        # Only switch after the Cloudflare-hosted build itself passed all gates.
        patch(staged,dict(paused,production_deployments_enabled=True))
        final=api()
        if (final.get("source") or {}).get("config",{}).get("production_deployments_enabled") is not True:
            raise RuntimeError("Automatic production was not confirmed")
        ensure_current()
        prod_id=create("main")
        prod=wait_id(prod_id,"production")
        verify(prod["url"],True)
        verify("https://doweo.app",True)
        verify("https://doweo.pages.dev",True)
        print("Automatic Cloudflare production enabled and verified:",prod["url"],flush=True)
        with open(os.environ["GITHUB_STEP_SUMMARY"],"a") as f:
            f.write("\nNative Cloudflare build validated; automatic production enabled and verified. GitHub retains the release checks.\n")
    except Exception:
        if changed:
            # Do not overwrite a newer release or rollback unrelated deployments.
            try:
                patch(original_build,dict(original_source,production_deployments_enabled=False))
                if prod_id and head()==SHA and (api().get("canonical_deployment") or {}).get("id")==prod_id:
                    api("/deployments/"+previous["id"]+"/rollback",method="POST")
                print("Restored direct-upload configuration; existing production fallback retained.",flush=True)
            except Exception:
                print("::error::Automatic restoration could not be confirmed; inspect Cloudflare settings.",flush=True)
        raise

def wait():
    ensure_current()
    deadline=time.monotonic()+60
    identifier=None
    while time.monotonic()<deadline:
        rows=api("/deployments?per_page=25")
        matches=[d for d in rows if d.get("environment")=="production" and commit(d)==SHA and native(d) and not d.get("is_skipped") and status(d)!="skipped"]
        if matches:
            identifier=matches[0]["id"]
            break
        time.sleep(3)
    if not identifier:
        # Scheduled merges/manual dispatch may lack a Git webhook.
        if os.environ.get("GITHUB_EVENT_NAME") not in ("schedule","workflow_dispatch"):
            raise RuntimeError("No automatic Cloudflare build was created; check Git integration")
        ensure_current()
        identifier=create("main")
    d=wait_id(identifier,"production")
    with open(os.environ["GITHUB_OUTPUT"],"a") as f:
        f.write("url="+d["url"]+"\n")

if __name__=="__main__":
    {"migrate":migrate,"wait":wait}[sys.argv[1]]()
