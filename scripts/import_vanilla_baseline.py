"""Step 1: Import and tag the Vanilla Terraria 1.4.4.9 baseline from read-only terraria-dex.

Outputs:
  - data/raw/vanilla-baseline.json
  - data/raw/vanilla-demos.json
"""
from __future__ import annotations

import argparse
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RAW_DIR = ROOT / "data" / "raw"
DEFAULT_VANILLA_JS = ROOT.parent / "terraria-dex" / "data" / "terraria-data.js"


def load_terraria_js(js_path: Path) -> dict:
    raw = js_path.read_text(encoding="utf-8").strip()
    raw = re.sub(r"^window\.TERRARIA_DATA\s*=\s*", "", raw)
    if raw.endswith(";"):
        raw = raw[:-1]
    return json.loads(raw)


def tag_vanilla_baseline(data: dict) -> dict:
    items = data.get("items", [])
    item_hm_by_name: dict[str, int] = {}

    # Deduplicate any duplicate Vanilla IDs (e.g., Ocram Trophy vs Otherworldly Music Box (Lunar Boss) both 5036)
    max_id = max((int(it["id"]) for it in items if isinstance(it.get("id"), int)), default=6195)
    seen_ids: set[int] = set()
    for it in items:
        iid = int(it["id"])
        if iid in seen_ids:
            max_id += 1
            it["id"] = max_id
            iid = max_id
        seen_ids.add(iid)
        hm = 1 if it.get("hm") else 0
        it["mod"] = "vanilla"
        it["imgSrc"] = "v"
        it["wiki"] = "v"
        it["hm"] = hm
        if it.get("demo"):
            it["demoSrc"] = "v"
        item_hm_by_name[it["name"]] = hm

    for col in ("bosses", "npcs", "events", "biomes", "enemies", "buffs"):
        for entry in data.get(col, []):
            entry["mod"] = "vanilla"
            entry["imgSrc"] = "v"
            entry["wiki"] = "v"
            entry["hm"] = 1 if entry.get("hm") else 0
            # Fix Vanilla Honey buff extraItems typo ("Honeycomb" -> "Honey Comb")
            if col == "buffs" and entry.get("extraItems"):
                entry["extraItems"] = [
                    "Honey Comb" if x == "Honeycomb" else x
                    for x in entry["extraItems"]
                ]

    for mod in data.get("modifiers", []):
        mod["mod"] = "vanilla"

    mobility = data.get("mobility", {})
    for sub in ("wings", "hooks", "mounts"):
        for entry in mobility.get(sub, []):
            entry["mod"] = "vanilla"
            entry["hm"] = 1 if entry.get("hm") else 0

    for set_name, aset in (data.get("armorSets") or {}).items():
        pieces = aset.get("pieces") or []
        aset["mod"] = "vanilla"
        aset["hm"] = 1 if any(item_hm_by_name.get(p, 0) for p in pieces) else 0

    # Fix legacy Weighted Pressure Plate naming in vanilla anyGroups["Any Pressure Plate"]
    pp_fix = {
        "Weighted Pressure Plate (Cyan)": "Cyan Weighted Pressure Plate",
        "Weighted Pressure Plate (Orange)": "Orange Weighted Pressure Plate",
        "Weighted Pressure Plate (Pink)": "Pink Weighted Pressure Plate",
        "Weighted Pressure Plate (Purple)": "Purple Weighted Pressure Plate",
    }
    any_g = data.get("anyGroups") or {}
    if "Any Pressure Plate" in any_g:
        any_g["Any Pressure Plate"] = list(dict.fromkeys(pp_fix.get(x, x) for x in any_g["Any Pressure Plate"]))

    return data


def main() -> None:
    parser = argparse.ArgumentParser(description="Import Vanilla 1.4.4.9 baseline from terraria-dex.")
    parser.add_argument(
        "--vanilla-path",
        type=Path,
        default=DEFAULT_VANILLA_JS,
        help="Path to read-only terraria-dex/data/terraria-data.js",
    )
    args = parser.parse_args()

    js_path = args.vanilla_path.resolve()
    if not js_path.is_file():
        raise FileNotFoundError(f"Vanilla baseline not found: {js_path}")

    RAW_DIR.mkdir(parents=True, exist_ok=True)

    data = load_terraria_js(js_path)
    tagged = tag_vanilla_baseline(data)

    out_path = RAW_DIR / "vanilla-baseline.json"
    out_path.write_text(json.dumps(tagged, ensure_ascii=False), encoding="utf-8")

    # Also copy vanilla demo filenames list for dual-host demo matching
    vanilla_demos_src = js_path.parent / "demo-files.json"
    vanilla_demos: list[str] = []
    if vanilla_demos_src.is_file():
        vanilla_demos = json.loads(vanilla_demos_src.read_text(encoding="utf-8"))
    (RAW_DIR / "vanilla-demos.json").write_text(
        json.dumps(vanilla_demos, ensure_ascii=False), encoding="utf-8"
    )

    print(
        f"[import_vanilla_baseline] Imported {len(tagged.get('items', []))} items, "
        f"{len(tagged.get('bosses', []))} bosses, {len(tagged.get('npcs', []))} npcs, "
        f"{len(tagged.get('events', []))} events, {len(tagged.get('biomes', []))} biomes, "
        f"{len(tagged.get('enemies', []))} enemies, {len(tagged.get('buffs', []))} buffs, "
        f"{len(tagged.get('armorSets', {}))} armorSets, {len(vanilla_demos)} vanilla demos -> {out_path}"
    )


if __name__ == "__main__":
    main()
