import json, os, urllib.request, urllib.error
from pathlib import Path
base="https://api.cloudflare.com/client/v4/accounts/"+os.environ["CLOUDFLARE_ACCOUNT_ID"]+"/pages/projects/doweo"
def api(path="", method="GET", data=None):
    req=urllib.request.Request(base+path, data=json.dumps(data).encode() if data is not None else None, method=method, headers={"Authorization":"Bearer "+os.environ["CLOUDFLARE_API_TOKEN"],"Content-Type":"application/json"})
    try:
        with urllib.request.urlopen(req,timeout=25) as r: result=json.load(r)
    except urllib.error.HTTPError as e:
        raise RuntimeError("Cloudflare Pages API HTTP "+str(e.code)) from None
    if not result.get("success"): raise RuntimeError("Cloudflare Pages API request failed")
    return result["result"]
def safe_deployment(d):
    if not d: return None
    trigger=d.get("deployment_trigger") or {}
    meta=trigger.get("metadata") or {}
    return {"id":d.get("id"),"url":d.get("url"),"environment":d.get("environment"),"branch":meta.get("branch"),"commit":meta.get("commit_hash"),"trigger":trigger.get("type"),"aliases":d.get("aliases"),"status":(d.get("latest_stage") or {}).get("status")}
def main():
    p=api()
    branch=p.get("production_branch")
    if not branch: raise RuntimeError("No configured Pages production branch")
    source=p.get("source") or {}; config=source.get("config") or {}; build=p.get("build_config") or {}
    print(json.dumps({"project":p.get("name"),"production_branch":branch,"domains":p.get("domains"),"source_type":source.get("type"),"source_repo":config.get("repo_name"),"automatic_production":config.get("production_deployments_enabled"),"automatic_preview":config.get("preview_deployment_setting"),"build_command_present":bool(build.get("build_command")),"destination":build.get("destination_dir"),"canonical":safe_deployment(p.get("canonical_deployment")),"latest":safe_deployment(p.get("latest_deployment"))},indent=2))
    native_command="python3 scripts/cloudflare-pages-build.py"
    native=(source.get("type")=="github" and config.get("deployments_enabled",True) is not False
            and config.get("production_deployments_enabled") is True
            and build.get("build_command")==native_command
            and str(build.get("destination_dir","")).strip("/") == ".pages-output"
            and branch=="main")
    if config.get("production_deployments_enabled") is True and build.get("build_command") and not native:
        raise RuntimeError("Unrecognized automatic production build; refusing competing publication")
    if native and config.get("preview_deployment_setting")!="none":
        raise RuntimeError("Native production expects tester previews to remain separately managed")
    for d in api("/deployments?per_page=10"): print(json.dumps(safe_deployment(d)))
    # The GitHub workflow owns packaging and deploys main plus the managed tester.
    # Do not allow a connected Git source with an unbuilt root to overwrite those releases.
    if source.get("type")=="github" and str(config.get("repo_name","")).lower() in ("squareup","isaacjsolomon/squareup") and str(config.get("owner","isaacjsolomon")).lower()=="isaacjsolomon" and not build.get("build_command") and config.get("deployments_enabled",True) is not False:
        patch={}
        if config.get("production_deployments_enabled",True): patch["production_deployments_enabled"]=False
        if config.get("preview_deployment_setting","all")!="none": patch["preview_deployment_setting"]="none"
        if patch:
            api(method="PATCH",data={"source":{"type":"github","config":patch}})
            confirmed=(api().get("source") or {}).get("config") or {}
            if any(confirmed.get(k)!=v for k,v in patch.items()): raise RuntimeError("Automatic source build settings not confirmed")
            print("Disabled duplicate unbuilt Git-source deployments; GitHub Actions remains the deploy owner.")
    with open(os.environ["GITHUB_ENV"],"a") as f:
        f.write("PAGES_PRODUCTION_BRANCH="+branch+"\n")
        f.write("PAGES_NATIVE="+("true" if native else "false")+"\n")
    print("Production publisher:", "Cloudflare native" if native else "GitHub Actions")
if __name__=="__main__": main()
