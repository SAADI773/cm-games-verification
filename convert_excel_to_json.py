"""Usage: python convert_excel_to_json.py students.xlsx
Reads EVERY sheet, skips repeated header rows, removes duplicate CNICs,
and writes data/student.json (only the 7 fields the site uses)."""
import sys, json, re, os
import pandas as pd

src = sys.argv[1] if len(sys.argv) > 1 else "students.xlsx"
if src.endswith(".csv"):
    sheets = {"csv": pd.read_csv(src, dtype=str)}
else:
    sheets = pd.read_excel(src, sheet_name=None, dtype=str)
MAP = {"name": "First Name", "father": "Last Name / Father Name", "cnic": "CNIC / B-Form",
       "gender": "Gender", "phone": "Contact No", "sport": "Sport", "institution": "Institution Name"}
rows, seen = [], set()
for name, df in sheets.items():
    df = df.fillna("")
    df.columns = [str(c).strip() for c in df.columns]
    missing = [c for c in MAP.values() if c not in df.columns]
    if missing:
        print(f"Skipping sheet '{name}': missing {missing}"); continue
    for _, r in df.iterrows():
        rec = {k: str(r[c]).strip() for k, c in MAP.items()}
        d = re.sub(r"\D", "", rec["cnic"])
        if len(d) != 13 or d in seen:   # skips header rows, blanks, duplicates
            continue
        seen.add(d); rows.append(rec)
os.makedirs("data", exist_ok=True)
with open("data/student.json", "w", encoding="utf-8") as f:
    json.dump(rows, f, ensure_ascii=False, indent=2)
print(f"Wrote {len(rows)} students to data/student.json")
