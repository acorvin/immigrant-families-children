"""Download the raw data this project needs, skipping anything already in data/raw/.

KFF figure data comes from the chart data behind the KFF brief. The Census Bureau files are the
2024 ACS 1-year person-level microdata (PUMS), one file per state and DC.
"""
import sys, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "data" / "raw"
UA = {"User-Agent": "Mozilla/5.0 (research script)"}
FIPS = ["al","ak","az","ar","ca","co","ct","de","dc","fl","ga","hi","id","il","in","ia","ks","ky","la","me","md","ma",
        "mi","mn","ms","mo","mt","ne","nv","nh","nj","nm","ny","nc","nd","oh","ok","or","pa","ri","sc","sd","tn","tx",
        "ut","vt","va","wa","wv","wi","wy"]

KFF = {
    "GrUzO.v1.csv": "https://datawrapper.dwcdn.net/GrUzO/1/dataset.csv",   # distribution of children by parent citizenship
    "BOK5c.v1.csv": "https://datawrapper.dwcdn.net/BOK5c/1/dataset.csv",   # uninsured rate by parent citizenship
    "article-2026-05-19.html": "https://www.kff.org/racial-equity-and-health-policy/children-of-immigrants-key-facts-on-health-coverage-and-care/",
}
PUMS = "https://www2.census.gov/programs-surveys/acs/data/pums/2024/1-Year/csv_p{}.zip"

def get(url, dest):
    if dest.exists() and dest.stat().st_size > 0:
        return
    dest.parent.mkdir(parents=True, exist_ok=True)
    print("fetching", url, file=sys.stderr)
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=120) as r, open(dest, "wb") as fh:
        while True:
            chunk = r.read(1 << 20)
            if not chunk:
                break
            fh.write(chunk)

def main():
    for name, url in KFF.items():
        get(url, RAW / "kff-2026" / name)
    for st in FIPS:
        get(PUMS.format(st), RAW / "pums-2024" / f"csv_p{st}.zip")

if __name__ == "__main__":
    main()
