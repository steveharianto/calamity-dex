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


# Strict Terraria 1.4.4.9 boundary (Calamity v2.2.4 runs on tModLoader 1.4.4.9)
MAX_VANILLA_1449_ID = 5455

EXCLUDED_LEGACY_OR_145_ITEMS = {
    "Ocram Trophy",  # Old-Gen Console / 3DS legacy item colliding on ID 5036
}

EXCLUDED_145_BUFFS = {
    "Mushroom Boi!",
    "Whip Spider",
    "Hemorrhage",
    "Torch Blessing",
    "Foxparks",
    "Trusty Foxparks",
    "Clay Bud",
    "Forbidden Ruin",
    "Mana Surge",
    "Spored",
    "Zapped",
}

EXCLUDED_145_ENEMIES = {
    "Librarian Skeleton",
    "Water Bolt Mimic",
    "Orca",
    "Pufferfish",
}

EXCLUDED_145_ARMOR_SETS = {
    "Captain armor",
    "Prospector armor",
}

EXCLUDED_145_ARMOR_PIECES = {
    "Chlorophyte Visor",
}

EXCLUDED_145_WINGS = {
    "Chicken Bones' Wings",
    "Heroicis' Wings",
    "Kazzymodus' Wings",
    "Luna's Runic Pixie Wings",
}

EXCLUDED_145_PYLONS = {
    "Aether Pylon",
    "Underworld Pylon",
}


def tag_vanilla_baseline(data: dict) -> dict:
    raw_items = data.get("items", [])
    item_hm_by_name: dict[str, int] = {}

    # Strict 1.4.4.9 filter: drop Old-Gen Ocram Trophy (so Otherworldly Music Box (Lunar Boss)
    # recovers its true ID 5036) and drop all Terraria 1.4.5+ items (id > 5455).
    kept_items: list[dict] = []
    seen_ids: set[int] = set()
    dropped_145 = 0
    for it in raw_items:
        name = it.get("name", "")
        iid = int(it["id"])
        if name in EXCLUDED_LEGACY_OR_145_ITEMS:
            dropped_145 += 1
            continue
        if name == "Otherworldly Music Box (Lunar Boss)" and iid > MAX_VANILLA_1449_ID:
            it["id"] = 5036
            iid = 5036
        if iid < 1 or iid > MAX_VANILLA_1449_ID:
            dropped_145 += 1
            continue
        if iid in seen_ids:
            dropped_145 += 1
            continue
        if iid == 2611 and name == "Flairoon":
            # In Terraria 1.4.5, Flairoon (2611) was renamed from Flairon; restore 1.4.4.9 name
            name = "Flairon"
            it["name"] = "Flairon"
        seen_ids.add(iid)
        hm = 1 if it.get("hm") else 0
        it["mod"] = "vanilla"
        it["imgSrc"] = "v"
        it["wiki"] = "v"
        it["hm"] = hm
        if it.get("demo"):
            it["demoSrc"] = "v"
        item_hm_by_name[name] = hm
        kept_items.append(it)

    kept_item_names = {it["name"] for it in kept_items}
    data["items"] = kept_items
    if dropped_145:
        print(f"  [1.4.4.9 filter] Dropped {dropped_145} legacy/1.4.5 items (kept {len(kept_items)})")

    # Drop any vanilla recipes referencing 1.4.5 ingredients (only keep recipes resolvable in 1.4.4.9)
    any_g_names = set((data.get("anyGroups") or {}).keys())
    dropped_145_recs = 0
    for it in kept_items:
        if it.get("rec"):
            new_recs = []
            for r in it["rec"]:
                ings = r.get("ings") or []
                ok = True
                for pair in ings:
                    ing = pair[0] if pair else ""
                    if ing == "Flairoon":
                        pair[0] = "Flairon"
                        ing = "Flairon"
                    if ing and ing not in kept_item_names and ing not in any_g_names:
                        # Defer check if Calamity adds the ingredient? No, vanilla recipes only reference vanilla items/groups!
                        ok = False
                        break
                if ok:
                    new_recs.append(r)
                else:
                    dropped_145_recs += 1
            if new_recs:
                it["rec"] = new_recs
            else:
                it.pop("rec", None)
    if dropped_145_recs:
        print(f"  [1.4.4.9 filter] Dropped {dropped_145_recs} vanilla recipes referencing 1.4.5 ingredients")

    for col in ("bosses", "npcs", "events", "biomes", "enemies", "buffs"):
        filtered_col = []
        for entry in data.get(col, []):
            ename = entry.get("name", "")
            if col == "buffs" and ename in EXCLUDED_145_BUFFS:
                continue
            if col == "enemies" and ename in EXCLUDED_145_ENEMIES:
                continue
            entry["mod"] = "vanilla"
            entry["imgSrc"] = "v"
            entry["wiki"] = "v"
            entry["hm"] = 1 if entry.get("hm") else 0
            if col == "buffs" and entry.get("extraItems"):
                entry["extraItems"] = [
                    x for x in ("Honey Comb" if x == "Honeycomb" else x for x in entry["extraItems"])
                    if x in kept_item_names
                ]
            if col == "biomes" and entry.get("pylon") in EXCLUDED_145_PYLONS:
                entry.pop("pylon", None)
            filtered_col.append(entry)
        data[col] = filtered_col

    for mod in data.get("modifiers", []):
        mod["mod"] = "vanilla"

    mobility = data.get("mobility", {})
    for sub in ("wings", "hooks", "mounts"):
        kept_mob = []
        for entry in mobility.get(sub, []):
            if sub == "wings" and entry.get("name") in EXCLUDED_145_WINGS:
                continue
            entry["mod"] = "vanilla"
            entry["hm"] = 1 if entry.get("hm") else 0
            kept_mob.append(entry)
        mobility[sub] = kept_mob

    armor_sets_out = {}
    for set_name, aset in (data.get("armorSets") or {}).items():
        if set_name in EXCLUDED_145_ARMOR_SETS:
            continue
        pieces = [p for p in (aset.get("pieces") or []) if p not in EXCLUDED_145_ARMOR_PIECES and p in kept_item_names]
        aset["pieces"] = pieces
        aset["mod"] = "vanilla"
        aset["hm"] = 1 if any(item_hm_by_name.get(p, 0) for p in pieces) else 0
        armor_sets_out[set_name] = aset
    data["armorSets"] = armor_sets_out

    # Fix legacy Weighted Pressure Plate naming and prune any dropped 1.4.5 items from anyGroups
    pp_fix = {
        "Weighted Pressure Plate (Cyan)": "Cyan Weighted Pressure Plate",
        "Weighted Pressure Plate (Orange)": "Orange Weighted Pressure Plate",
        "Weighted Pressure Plate (Pink)": "Pink Weighted Pressure Plate",
        "Weighted Pressure Plate (Purple)": "Purple Weighted Pressure Plate",
    }
    any_g = data.get("anyGroups") or {}
    if "Any Pressure Plate" in any_g:
        any_g["Any Pressure Plate"] = list(dict.fromkeys(pp_fix.get(x, x) for x in any_g["Any Pressure Plate"]))
    for gk, vals in list(any_g.items()):
        any_g[gk] = [v for v in vals if v in kept_item_names]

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
