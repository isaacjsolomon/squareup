"""Fail closed before publishing the verified cleanup package to a preview alias."""
import json
import os
from pathlib import Path
import subprocess
import urllib.request

project = "squareupwithfriends"
branch = "cleanup/unused-code-20261228"
alias = "pr-315-verified"
sha = subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip()
if (os.environ.get("GITHUB_REPOSITORY") != "isaacjsolomon/squareup"
        or os.environ.get("GITHUB_EVENT_NAME") != "push"
        or os.environ.get("GITHUB_REF") != "refs/heads/" + branch
        or os.environ.get("GITHUB_SHA") != sha):
    raise SystemExit("Only a push to the cleanup branch can publish this preview")
root = Path(".pages-output")
if json.loads((root / "release.json").read_text())["release"] != sha:
    raise SystemExit("Preview package does not match the checkout")
for page in ("index.html", "robotics/index.html"):
    html = (root / page).read_text()
    if html.count('name="doweo-release"') != 1 or f'name="doweo-release" content="{sha}"' not in html:
        raise SystemExit(f"Incorrect release marker in {page}")
account = os.environ["CLOUDFLARE_ACCOUNT_ID"]
request = urllib.request.Request(
    f"https://api.cloudflare.com/client/v4/accounts/{account}/pages/projects/{project}",
    headers={"Authorization": "Bearer " + os.environ["CLOUDFLARE_API_TOKEN"]},
)
with urllib.request.urlopen(request, timeout=25) as response:
    info = json.load(response)["result"]
if info["name"] != project or info["production_branch"] != "main" or alias == info["production_branch"]:
    raise SystemExit("Unexpected Pages production configuration")
