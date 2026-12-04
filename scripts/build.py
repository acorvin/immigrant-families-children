"""Rebuild everything: fetch raw data (if missing), compute, write the site data, build the page, and verify.

    python3 scripts/build.py

Run `npm install` once first.
"""
import subprocess, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
def run(step):
    print(f"== {step}", flush=True)
    subprocess.run([sys.executable, "-I", str(HERE / step)], check=True)

for step in ("00_fetch.py", "01_compute_pums.py", "02_figures_register.py", "03_build_site_data.py"):
    run(step)
print("== npm run build", flush=True)
subprocess.run(["npm", "run", "build"], cwd=HERE.parent, check=True)
run("04_verify.py")
print("done. The site is in docs/.")
