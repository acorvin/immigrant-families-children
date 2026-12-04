"""Write data/processed/figures_register.csv: every headline figure with source, year, ages, definition.

KFF national figures are read from the saved chart data in data/raw/kff-2026/.
PUMS figures are read from data/processed/pums_state_measures.csv.
"""
import csv
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
KFF = ROOT / "data" / "raw" / "kff-2026"
PUMS = ROOT / "data" / "processed" / "pums_state_measures.csv"
OUT = ROOT / "data" / "processed" / "figures_register.csv"

KFF_SRC = ("KFF, Children in Immigrant Families: Key Facts on Health Coverage and Care, May 19 2026; "
           "KFF analysis of 2024 ACS 1-year estimates")

def read_pairs(path):
    out = {}
    for line in path.read_text(encoding="utf-8").splitlines():
        if "\t" in line:
            k, v = line.rsplit("\t", 1)
            out[k.strip()] = float(v.strip().rstrip("%"))
    return out

def main():
    dist = read_pairs(KFF / "GrUzO.v1.csv")      # distribution of children, percent
    unins = read_pairs(KFF / "BOK5c.v1.csv")     # uninsured rate, percent
    us_born = dist["Citizen Children with U.S.-Born Parents"]
    nat = dist["Citizen Children with Naturalized Citizen Parent"]
    nonc_par = dist["Citizen Children with Noncitizen Parent"]
    nonc_kid = dist["Noncitizen Children"]
    assert round(us_born + nat + nonc_par + nonc_kid) == 100
    rows = [
        ("national", "Children with at least one immigrant parent", round(nat + nonc_par + nonc_kid), "%",
         "KFF", "2024 ACS 1-yr", "0-18", "Immigrant parent = foreign-born parent; includes naturalized and noncitizen",
         "Sum of the three chart segments below; KFF text says 26%"),
        ("national", "Citizen children with U.S.-born parents", us_born, "%", "KFF", "2024 ACS 1-yr", "0-18", "All parents in home U.S.-born", ""),
        ("national", "Citizen children with a naturalized-citizen parent", nat, "%", "KFF", "2024 ACS 1-yr", "0-18", "", ""),
        ("national", "Citizen children with a noncitizen parent", nonc_par, "%", "KFF", "2024 ACS 1-yr", "0-18", "At least one noncitizen parent", ""),
        ("national", "Noncitizen children", nonc_kid, "%", "KFF", "2024 ACS 1-yr", "0-18", "", ""),
        ("national", "Uninsured: citizen children, citizen parents", unins["Citizen Children with Citizen Parents"], "%", "KFF", "2024 ACS 1-yr", "0-18", "Parents US-born or naturalized (not split by KFF)", ""),
        ("national", "Uninsured: citizen children, at least one noncitizen parent", unins["Citizen Children with At Least One Noncitizen Parent"], "%", "KFF", "2024 ACS 1-yr", "0-18", "", ""),
        ("national", "Uninsured: noncitizen children", unins["Noncitizen Children"], "%", "KFF", "2024 ACS 1-yr", "0-18", "", "Small group; KFF gives no margin"),
    ]
    reg = [dict(scope=a, measure=b, value=c, unit=d, source=KFF_SRC if e == "KFF" else e, year=f, ages=g, definition=h, note=i)
           for a, b, c, d, e, f, g, h, i in rows]
    us = [r for r in csv.DictReader(open(PUMS)) if r["fips"] == "00"][0]
    pums_src = "U.S. Census Bureau, 2024 ACS 1-year PUMS, person files, all 50 states and DC; weights PWGTP, 80 replicate weights"
    for key, label, ages, defn in [
        ("imm_0_17", "Children with at least one foreign-born parent in the home", "0-17", "NOP in 2,3,4,6,8; denominator is own children living with a parent (NOP not 0)"),
        ("imm_0_5", "Same, children under 6", "0-5", "As above, AGEP 0-5"),
        ("cit_of_imm_0_17", "U.S. citizens among children with a foreign-born parent", "0-17", "CIT not 5"),
        ("unins_imm_cit", "Uninsured: citizen children with a foreign-born parent", "0-17", "HICOV=2; parent nativity, not parent citizenship"),
        ("unins_native_cit", "Uninsured: children whose parents in the home are all U.S.-born", "0-17", "HICOV=2; parent nativity, not parent citizenship")]:
        reg.append(dict(scope="national", measure=label, value=us[key + "_pct"], unit="%", source=pums_src, year="2024 ACS 1-yr",
                        ages=ages, definition=defn, note="90% margin of error +/-" + us[key + "_moe90"]))
    with open(OUT, "w", newline="") as fh:
        w = csv.DictWriter(fh, fieldnames=list(reg[0].keys())); w.writeheader(); w.writerows(reg)
    for r in reg:
        print(f"{r['value']:>7} {r['unit']}  {r['ages']:>5}  {r['measure']}")

if __name__ == "__main__":
    main()
