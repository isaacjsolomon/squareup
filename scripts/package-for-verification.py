"""Build the actual release package, without credentials, deployment or remote writes."""
from pathlib import Path
import os, subprocess, re
root=Path(__file__).resolve().parent.parent
os.chdir(root)
workflow=(root/'.github/workflows/deploy-doweo-pages.yml').read_text()
step='      - name: Package source without legacy production style injection\n'
assert workflow.count(step)==1
block=workflow.split(step,1)[1].split('\n      - ',1)[0]
marker='        run: |\n'
assert block.count(marker)==1
command='\n'.join(line[10:] if line.startswith('          ') else line for line in block.split(marker,1)[1].splitlines())
sha=subprocess.check_output(['git','rev-parse','HEAD'],text=True).strip()
assert re.fullmatch(r'[a-f0-9]{40}',sha)
# The package step contains no publish or network command. Fail closed if it changes.
if '${{' in command or re.search(r'\b(?:wrangler|curl|git push|gh workflow)\b',command):
    raise RuntimeError('Unexpected deployment-related command in package step')
subprocess.run(['bash','-euo','pipefail','-c',command],env=dict(os.environ,RELEASE_SHA=sha,DOWEO_BUILD_ROOT='.pages-output'),check=True)
