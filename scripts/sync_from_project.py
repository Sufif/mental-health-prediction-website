#!/usr/bin/env python3
"""
Sync the React frontend with your REAL FastAPI backend and dataset.

    python scripts/sync_from_project.py --main path/to/main.py --csv path/to/dataset.csv

It reads (never modifies) your files and writes  src/config/projectMeta.json :
  * prediction route + HTTP method           (from the @app.post(...) decorator)
  * request JSON field names                 (from your Pydantic request model, aliases respected)
  * response key holding the score           (from response_model / returned dict)
  * top-10 most frequent countries           (counted from the CSV)
  * numeric min / max / integer-ness         (from the CSV, tightened by Pydantic ge/le/gt/lt if present)
  * Mental_Health_Score range                (from the CSV)

Only the Python standard library is needed.
"""
from __future__ import annotations

import argparse
import ast
import csv
import json
import re
import sys
from collections import Counter
from pathlib import Path

UI_FIELDS = [
    "Age", "Gender", "Country", "Academic_Level", "Most_Used_Platform", "Purpose_Of_Use",
    "Avg_Daily_Usage_Hours", "Daily_Unlocks", "Study_Hours", "Physical_Activity_Hours",
    "Sleep_Hours_Per_Night", "Stress_Level",
]
NUMERIC = ["Age", "Avg_Daily_Usage_Hours", "Daily_Unlocks", "Study_Hours", "Physical_Activity_Hours", "Sleep_Hours_Per_Night"]
UI_OPTIONS = {
    "Gender": ["Male", "Female"],
    "Academic_Level": ["Undergraduate", "Graduate", "High School"],
    "Most_Used_Platform": ["Facebook", "LinkedIn", "Instagram", "Snapchat", "Twitter", "YouTube", "TikTok", "LINE",
                           "KakaoTalk", "VKontakte", "WhatsApp", "WeChat"],
    "Purpose_Of_Use": ["Networking", "Education", "Entertainment", "News"],
    "Stress_Level": ["Low", "Medium", "High", "Very High"],
}
TARGET = "Mental_Health_Score"
POST_METHODS = {"post", "put", "patch"}


def norm(s: str) -> str:
    return re.sub(r"[^a-z0-9]", "", s.lower())


# --------------------------------------------------------------------------- backend
def literal(node):
    try:
        return ast.literal_eval(node)
    except Exception:
        return None


def parse_model_fields(cls: ast.ClassDef):
    """Return {python_name: {"key": json key, "ge":..,"le":..}} for a Pydantic model."""
    fields = {}
    for stmt in cls.body:
        if isinstance(stmt, ast.AnnAssign) and isinstance(stmt.target, ast.Name):
            name = stmt.target.id
            info = {"key": name, "ge": None, "le": None}
            v = stmt.value
            if isinstance(v, ast.Call) and getattr(v.func, "id", getattr(v.func, "attr", "")) == "Field":
                for kw in v.keywords:
                    if kw.arg in ("alias", "validation_alias") and isinstance(literal(kw.value), str):
                        info["key"] = literal(kw.value)
                    elif kw.arg in ("ge", "gt"):
                        info["ge"] = literal(kw.value)
                    elif kw.arg in ("le", "lt"):
                        info["le"] = literal(kw.value)
            fields[name] = info
    return fields


def inspect_backend(path: Path):
    tree = ast.parse(path.read_text(encoding="utf-8"))
    src = path.read_text(encoding="utf-8")
    classes = {n.name: n for n in ast.walk(tree) if isinstance(n, ast.ClassDef)}
    routes = []
    for fn in [n for n in ast.walk(tree) if isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef))]:
        for dec in fn.decorator_list:
            if isinstance(dec, ast.Call) and isinstance(dec.func, ast.Attribute) and dec.func.attr in POST_METHODS | {"get"}:
                route = literal(dec.args[0]) if dec.args else None
                resp_model = None
                for kw in dec.keywords:
                    if kw.arg == "response_model" and isinstance(kw.value, ast.Name):
                        resp_model = kw.value.id
                routes.append({"fn": fn, "method": dec.func.attr.upper(), "path": route, "response_model": resp_model})

    candidates = [r for r in routes if r["method"] != "GET"]
    if not candidates:
        sys.exit("✗ No POST route found in main.py - please check the file.")
    chosen = next((r for r in candidates if r["path"] and "predict" in r["path"].lower()), candidates[0])
    if len(candidates) > 1:
        print("ℹ POST routes found:", ", ".join(f'{r["method"]} {r["path"]}' for r in candidates), f"→ using {chosen['path']}")

    fn = chosen["fn"]
    fields, model_name = {}, None
    for arg in fn.args.args:
        ann = arg.annotation
        if isinstance(ann, ast.Name) and ann.id in classes:
            model_name = ann.id
            fields = parse_model_fields(classes[ann.id])
            break
    if not fields:
        print("⚠ Could not find a Pydantic request model on that route; field names will default to the UI names.")

    # response key
    response_field = None
    if chosen["response_model"] in classes:
        rf = parse_model_fields(classes[chosen["response_model"]])
        response_field = next((v["key"] for k, v in rf.items() if "score" in k.lower() or "predict" in k.lower()), None) or (
            next(iter(rf.values()))["key"] if rf else None)
    if not response_field:
        for node in ast.walk(fn):
            if isinstance(node, ast.Return) and isinstance(node.value, ast.Dict):
                keys = [literal(k) for k in node.value.keys if k is not None]
                keys = [k for k in keys if isinstance(k, str)]
                response_field = next((k for k in keys if "predict" in k.lower() or "score" in k.lower()), None) or (keys[0] if keys else None)
                print("ℹ Response keys returned by the route:", keys)
    if "CORSMiddleware" not in src:
        print("⚠ CORSMiddleware not found in main.py. Browsers will block requests from the Vite dev server unless you add it "
              "(see README → 'CORS').")

    field_map, ranges = {}, {}
    for pyname, info in fields.items():
        for ui in UI_FIELDS:
            if norm(ui) == norm(pyname) or norm(ui) == norm(info["key"]):
                field_map[ui] = info["key"]
                if info["ge"] is not None or info["le"] is not None:
                    ranges[ui] = (info["ge"], info["le"])
    missing = [u for u in UI_FIELDS if u not in field_map]
    if fields and missing:
        print("⚠ These UI fields were not matched to your request model:", ", ".join(missing))
        print("  Model fields:", ", ".join(f'{k}→"{v["key"]}"' for k, v in fields.items()))
    return {
        "predictPath": chosen["path"], "method": chosen["method"], "fieldMap": field_map, "responseField": response_field,
    }, ranges, model_name


# --------------------------------------------------------------------------- dataset
def inspect_dataset(path: Path):
    with path.open(newline="", encoding="utf-8-sig") as fh:
        rows = list(csv.DictReader(fh))
    if not rows:
        sys.exit("✗ CSV is empty.")
    cols = list(rows[0].keys())
    print(f"ℹ Dataset: {len(rows)} rows × {len(cols)} columns")
    colmap = {norm(c): c for c in cols}

    def col(name):
        c = colmap.get(norm(name))
        if not c:
            print(f"⚠ Column '{name}' not found in CSV (columns: {', '.join(cols)})")
        return c

    out = {"topCountries": [], "allCountries": [], "numeric": {}, "scoreRange": None}
    cc = col("Country")
    if cc:
        counts = Counter(r[cc].strip() for r in rows if r[cc].strip())
        top = counts.most_common(10)
        print("ℹ Top 10 countries:", ", ".join(f"{k} ({v})" for k, v in top))
        out["topCountries"] = [k for k, _ in top]
        out["allCountries"] = sorted(counts)

    for ui in NUMERIC:
        c = col(ui)
        if not c:
            continue
        vals = []
        for r in rows:
            try:
                vals.append(float(r[c]))
            except (ValueError, TypeError):
                pass
        if vals:
            # The training notebook explicitly clips Physical_Activity_Hours at 0
            # before fitting the model (Health_Score(1).ipynb, cleaning cell 38).
            # The source CSV contains a few negative raw values, so the UI must
            # validate against the cleaned training domain, not those raw values.
            if ui == "Physical_Activity_Hours":
                vals = [max(0.0, v) for v in vals]
            is_int = all(v == int(v) for v in vals)
            conv = int if is_int else float
            out["numeric"][ui] = {"min": conv(min(vals)), "max": conv(max(vals)), "integer": is_int}

    tc = col(TARGET)
    if tc:
        vals = [float(r[tc]) for r in rows if r[tc].strip() != ""]
        if vals:
            is_int = all(v == int(v) for v in vals)
            out["scoreRange"] = {"min": int(min(vals)) if is_int else min(vals), "max": int(max(vals)) if is_int else max(vals)}

    for ui, wanted in UI_OPTIONS.items():
        c = col(ui)
        if c:
            seen = {r[c].strip() for r in rows}
            diff_ui = [w for w in wanted if w not in seen]
            diff_ds = sorted(seen - set(wanted))
            if diff_ui or diff_ds:
                print(f"⚠ {ui}: dropdown options not in dataset: {diff_ui or '-'} | dataset values not in dropdown: {diff_ds or '-'}")
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--main", required=True, help="path to your FastAPI main.py")
    ap.add_argument("--csv", required=True, help="path to the original dataset CSV")
    ap.add_argument("--out", default=str(Path(__file__).resolve().parents[1] / "src/config/projectMeta.json"))
    a = ap.parse_args()

    api, backend_ranges, model = inspect_backend(Path(a.main))
    ds = inspect_dataset(Path(a.csv))

    # backend constraints win over dataset observations when they are tighter
    for ui, (ge, le) in backend_ranges.items():
        if ui in ds["numeric"]:
            r = ds["numeric"][ui]
            if ge is not None:
                r["min"] = max(r["min"], ge)
            if le is not None:
                r["max"] = min(r["max"], le)

    meta = {
        "_comment": "AUTO-GENERATED by scripts/sync_from_project.py. Re-run it after changing main.py or the dataset.",
        "synced": True,
        "api": api,
        "dataset": ds,
    }
    Path(a.out).write_text(json.dumps(meta, indent=2), encoding="utf-8")
    print(f"\n✓ Wrote {a.out}")
    print(f"  → {api['method']} {api['predictPath']}  (request model: {model}, response key: {api['responseField']})")
    print("  Rebuild / restart the frontend:  npm run dev")


if __name__ == "__main__":
    main()
