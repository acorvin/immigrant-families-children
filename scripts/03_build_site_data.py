"""Write the state data the page imports, and the downloadable table, from the processed ACS measures."""
import csv, json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "data" / "processed" / "pums_state_measures.csv"
OUT = ROOT / "src" / "lib" / "states.json"
TABLE = ROOT / "public" / "data" / "one-in-four-state-table.csv"
MIN_N = 100        # fewer sampled children than this: shown as missing
WIDE_MOE = 3.0     # 90% margin wider than this many points: flagged as less certain

def measure(row, key):
    n = int(row[key + "_n"])
    if n < MIN_N or row[key + "_pct"] == "":
        return {"pct": None, "moe": None, "n": n, "status": "missing"}
    pct, moe = float(row[key + "_pct"]), float(row[key + "_moe90"])
    return {"pct": pct, "moe": moe, "n": n, "status": "wide" if moe > WIDE_MOE else "ok"}

def main():
    rows = list(csv.DictReader(open(SRC)))
    out = []
    for r in rows:
        out.append({"fips": r["fips"], "name": r["state"],
                    "all": measure(r, "imm_0_17"), "u6": measure(r, "imm_0_5")})
    out.sort(key=lambda s: (s["fips"] != "00", s["name"]))
    OUT.write_text(json.dumps(out, separators=(",", ":")) + "\n")
    print("wrote", OUT, len(out))
    src = "U.S. Census Bureau, 2024 ACS 1-year PUMS"
    TABLE.parent.mkdir(parents=True, exist_ok=True)
    with open(TABLE, "w", newline="") as fh:
        w = csv.writer(fh)
        w.writerow(["fips", "state", "measure", "ages", "estimate_pct", "margin_of_error_90_pts", "children_sampled", "status", "source", "year"])
        for s in out:
            for key, label, ages in (("all", "Children with a foreign-born parent in the home", "0-17"),
                                     ("u6", "Children with a foreign-born parent in the home", "0-5")):
                m = s[key]
                w.writerow([s["fips"], s["name"] if s["fips"] != "00" else "United States", label, ages,
                            "" if m["pct"] is None else m["pct"], "" if m["moe"] is None else m["moe"],
                            m["n"], m["status"], src, 2024])
    print("wrote", TABLE)

if __name__ == "__main__":
    main()
