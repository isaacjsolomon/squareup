"""Run the existing release packaging and gates inside Cloudflare Pages.
The deployment workflow remains the source of truth for the asset manifest and
checks. Fail closed if an expected step changes structure or becomes missing.
No GitHub credentials or deployment actions are needed in the build container.
"""
import os, re, subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
os.chdir(ROOT)
workflow = (ROOT / ".github/workflows/deploy-doweo-pages.yml").read_text()
sha = os.environ.get("CF_PAGES_COMMIT_SHA", "")
if not re.fullmatch(r"[0-9a-f]{40}", sha):
    raise SystemExit("Cloudflare did not provide a valid release SHA")
if subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip() != sha:
    raise SystemExit("Checkout does not match the requested release")
env = dict(os.environ, RELEASE_SHA=sha, GITHUB_EVENT_NAME="cloudflare",
           DOWEO_BUILD_ROOT=".pages-output", CI="true")
env.pop("DOWEO_LIVE_ORIGIN", None)

def step(name):
    marker = "      - name: " + name + "\n"
    if workflow.count(marker) != 1:
        raise RuntimeError("Missing or ambiguous workflow step: " + name)
    block = workflow.split(marker, 1)[1].split("\n      - ", 1)[0]
    m = re.search(r"^        run: (.+)$", block, re.M)
    if not m:
        raise RuntimeError("Missing shell command for " + name)
    if m.group(1) == "|":
        lines = block[m.end():].splitlines()
        result = []
        for line in lines:
            if not line.strip():
                result.append("")
            elif line.startswith("          "):
                result.append(line[10:])
            else:
                break
        command = "\n".join(result)
    else:
        command = m.group(1)
    if not command.strip() or "${{" in command:
        raise RuntimeError("Unsupported build step: " + name)
    return command

def run(name, command):
    print("Cloudflare build gate:", name, flush=True)
    subprocess.run(["bash", "-euo", "pipefail", "-c", command], env=env, check=True)

for name in ("Package source without legacy production style injection",
             "Check shared design stylesheet"):
    run(name, step(name))
name = "Verify API and unaffected application functionality"
command = step(name)
boundary = 'if [ "$GITHUB_EVENT_NAME" = schedule ]; then'
if command.count(boundary) != 1:
    raise RuntimeError("Cannot separate the GitHub-only branch checks")
run(name, command.split(boundary, 1)[0])
# Cloudflare's managed build image does not permit sudo. Download Chromium
# using the build user's cache; keep the exact browser suite as a mandatory gate.
name = "Install mobile browser verifier"
command = step(name)
installer = "npx playwright install --with-deps chromium"
if command.count(installer) != 1:
    raise RuntimeError("Unexpected browser install command")
run(name, command.replace(installer, "npx playwright install chromium"))
name = "Verify desktop and responsive phone workspaces before publication"
run(name, step(name))
print("Cloudflare native package and all pre-publication gates passed:", sha, flush=True)
