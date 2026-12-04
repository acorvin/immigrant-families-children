"""Check that every number the page shows matches the processed data and the KFF source files.

Exits with a non-zero status and a list of problems if anything differs.
"""
import csv, json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PROC = ROOT / "data" / "processed" / "pums_state_measures.csv"
DOCS = ROOT / "docs"
SRC = ROOT / "src"
RAW = ROOT / "data" / "raw" / "kff-2026"
problems = []

def check(cond, msg):
    if not cond:
        problems.append(msg)

def kff_pairs(name):
    out = {}
    for line in (RAW / name).read_text(encoding="utf-8").splitlines():
        if "\t" in line:
            k, v = line.rsplit("\t", 1)
            out[k.strip()] = float(v.strip().rstrip("%"))
    return out

# 1. KFF arithmetic behind the story
d = kff_pairs("GrUzO.v1.csv"); u = kff_pairs("BOK5c.v1.csv")
us_born, nat, nonc_par, nonc_kid = (d["Citizen Children with U.S.-Born Parents"], d["Citizen Children with Naturalized Citizen Parent"],
                                    d["Citizen Children with Noncitizen Parent"], d["Noncitizen Children"])
check(round(us_born + nat + nonc_par + nonc_kid) == 100, "KFF distribution does not sum to 100")
imm = nat + nonc_par + nonc_kid
check(imm == 26, f"immigrant-parent share is {imm}, page says 26")
check(nat + nonc_par == 23, "citizen children of immigrants is not 23")
check((nat, nonc_par, nonc_kid) == (11, 12, 3), "11 / 12 / 3 split changed")
check(u["Citizen Children with Citizen Parents"] == 5 and u["Citizen Children with At Least One Noncitizen Parent"] == 9, "uninsured 5 / 9 changed")

# 2. the numbers the script and the copy use
story = (SRC / "lib" / "story.js").read_text(encoding="utf-8")
m = re.search(r"NATIONAL = (\d+), NONCITIZEN = (\d+), UNINS_CIT = (\d+), UNINS_NONCIT_PARENT = (\d+)", story)
check(m is not None and tuple(map(int, m.groups())) == (26, 3, 5, 9), "constants in story.js do not match KFF")
html = (SRC / "App.svelte").read_text(encoding="utf-8")
for phrase in ["Twenty-six of the hundred", "about 26 belong to children", "23 are US citizens", "Twelve have", "eleven have", "5 in 100 in the first block", "9 in 100 in the second"]:
    check(phrase in html, f"copy is missing: {phrase}")

# 3. state data on the page against the processed table
rows = {r["fips"]: r for r in csv.DictReader(open(PROC))}
states = json.loads((SRC / "lib" / "states.json").read_text(encoding="utf-8"))
check(len(states) == 52 and len(rows) == 52, "expected 51 states and DC plus the US row")
for s in states:
    r = rows[s["fips"]]
    for key, col, nmin in (("all", "imm_0_17", 100), ("u6", "imm_0_5", 100)):
        m_ = s[key]
        check(m_["n"] == int(r[col + "_n"]), f"{s['name']} {key}: sample size differs")
        if int(r[col + "_n"]) < nmin:
            check(m_["pct"] is None, f"{s['name']} {key}: should be missing")
        else:
            check(m_["pct"] == float(r[col + "_pct"]) and m_["moe"] == float(r[col + "_moe90"]), f"{s['name']} {key}: value differs")
            check(m_["status"] == ("wide" if float(r[col + "_moe90"]) > 3 else "ok"), f"{s['name']} {key}: status differs")

# 4. the downloadable table against the processed table
tbl = list(csv.DictReader(open(ROOT / "public" / "data" / "one-in-four-state-table.csv")))
check((DOCS / "index.html").exists() and (DOCS / "data" / "one-in-four-state-table.csv").exists(), "docs/ has not been built")
check(len(tbl) == 104, "download table should have 104 rows")
for t in tbl:
    r = rows[t["fips"]]
    col = "imm_0_17" if t["ages"] == "0-17" else "imm_0_5"
    if t["estimate_pct"] != "":
        check(float(t["estimate_pct"]) == float(r[col + "_pct"]), f"table: {t['state']} {t['ages']} differs")

if problems:
    print("PROBLEMS:"); [print(" -", p) for p in problems]; sys.exit(1)
print("verify: all checks passed (", len(states), "states,", len(tbl), "table rows )")
