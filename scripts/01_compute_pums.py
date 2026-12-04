"""Compute child nativity-of-parent measures by state from ACS 2024 1-year PUMS.

Reads data/raw/pums-2024/csv_p??.zip, writes data/processed/pums_state_measures.csv.
Standard library only. Standard errors use the 80 successive-difference replicate weights.
"""
import csv, io, math, sys, zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "data" / "raw" / "pums-2024"
OUT = ROOT / "data" / "processed" / "pums_state_measures.csv"

FOREIGN_PARENT = {"2", "3", "4", "6", "8"}   # NOP: at least one foreign-born parent
NATIVE_PARENT = {"1", "5", "7"}               # NOP: all parents in the home native-born
NREP = 80
Z90 = 1.645

STATES = {"01":"Alabama","02":"Alaska","04":"Arizona","05":"Arkansas","06":"California","08":"Colorado",
"09":"Connecticut","10":"Delaware","11":"District of Columbia","12":"Florida","13":"Georgia","15":"Hawaii",
"16":"Idaho","17":"Illinois","18":"Indiana","19":"Iowa","20":"Kansas","21":"Kentucky","22":"Louisiana",
"23":"Maine","24":"Maryland","25":"Massachusetts","26":"Michigan","27":"Minnesota","28":"Mississippi",
"29":"Missouri","30":"Montana","31":"Nebraska","32":"Nevada","33":"New Hampshire","34":"New Jersey",
"35":"New Mexico","36":"New York","37":"North Carolina","38":"North Dakota","39":"Ohio","40":"Oklahoma",
"41":"Oregon","42":"Pennsylvania","44":"Rhode Island","45":"South Carolina","46":"South Dakota",
"47":"Tennessee","48":"Texas","49":"Utah","50":"Vermont","51":"Virginia","53":"Washington",
"54":"West Virginia","55":"Wisconsin","56":"Wyoming"}

# Each measure is (numerator test, denominator test) on a person row.
def kids(r, maxage):   # own children living with a parent (NOP != 0), ages 0..maxage
    return r["NOP"] != "0" and int(r["AGEP"]) <= maxage

MEASURES = {
    "imm_0_17":   (lambda r: r["NOP"] in FOREIGN_PARENT, lambda r: kids(r, 17)),
    "imm_0_5":    (lambda r: r["NOP"] in FOREIGN_PARENT, lambda r: kids(r, 5)),
    "cit_of_imm_0_17": (lambda r: r["NOP"] in FOREIGN_PARENT and r["CIT"] != "5",
                        lambda r: r["NOP"] in FOREIGN_PARENT and kids(r, 17)),
    "unins_imm_cit":   (lambda r: r["HICOV"] == "2" and r["CIT"] != "5" and r["NOP"] in FOREIGN_PARENT,
                        lambda r: r["CIT"] != "5" and r["NOP"] in FOREIGN_PARENT and kids(r, 17)),
    "unins_native_cit": (lambda r: r["HICOV"] == "2" and r["NOP"] in NATIVE_PARENT,
                         lambda r: r["NOP"] in NATIVE_PARENT and kids(r, 17)),
}

def ratio_with_se(num, den):
    """num, den: lists of 81 sums (0 = full weight, 1..80 = replicates)."""
    est = num[0] / den[0] if den[0] else None
    if est is None:
        return None, None
    var = 0.0
    for k in range(1, NREP + 1):
        if den[k] == 0:
            return est, None
        var += (num[k] / den[k] - est) ** 2
    return est, math.sqrt(var * 4 / NREP)

def main():
    cols = {name: [[0.0] * (NREP + 1) for _ in range(2)] for name in MEASURES}
    cnt = {name: 0 for name in MEASURES}                      # unweighted denominator rows
    rows = []
    for zpath in sorted(RAW.glob("csv_p??.zip")):
        z = zipfile.ZipFile(zpath)
        member = [n for n in z.namelist() if n.endswith(".csv")][0]
        st_tot = {name: [[0.0] * (NREP + 1) for _ in range(2)] for name in MEASURES}
        st_cnt = {name: 0 for name in MEASURES}
        with z.open(member) as fh:
            rd = csv.DictReader(io.TextIOWrapper(fh, encoding="utf-8"))
            for r in rd:
                if int(r["AGEP"]) > 17:
                    continue
                w = [float(r["PWGTP"])] + [float(r[f"PWGTP{k}"]) for k in range(1, NREP + 1)]
                for name, (ntest, dtest) in MEASURES.items():
                    if dtest(r):
                        st_cnt[name] += 1
                        cnt[name] += 1
                        hit = ntest(r)
                        for k in range(NREP + 1):
                            st_tot[name][1][k] += w[k]
                            cols[name][1][k] += w[k]
                            if hit:
                                st_tot[name][0][k] += w[k]
                                cols[name][0][k] += w[k]
        fips = member.split("psam_p")[1][:2]
        rows.append((fips, STATES[fips], st_tot, st_cnt))
        print("done", STATES[fips], file=sys.stderr)

    def line(fips, name, tot, c):
        d = {"fips": fips, "state": name}
        for m in MEASURES:
            est, se = ratio_with_se(tot[m][0], tot[m][1])
            d[f"{m}_pct"] = "" if est is None else round(est * 100, 2)
            d[f"{m}_moe90"] = "" if se is None else round(se * Z90 * 100, 2)
            d[f"{m}_n"] = c[m]
            d[f"{m}_den_wtd"] = round(tot[m][1][0])
        return d
    out = [line(f, n, t, c) for f, n, t, c in rows]
    out.append(line("00", "United States", cols, cnt))
    OUT.parent.mkdir(parents=True, exist_ok=True)
    with open(OUT, "w", newline="") as fh:
        w = csv.DictWriter(fh, fieldnames=list(out[0].keys()))
        w.writeheader(); w.writerows(out)
    print("wrote", OUT, len(out), "rows", file=sys.stderr)

if __name__ == "__main__":
    main()
