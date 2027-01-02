"""Step 4: Deterministic merge of Vanilla Terraria 1.4.4.9 + Calamity Mod v2.2.4.

Responsibilities:
  1. Assign stable deterministic Calamity item IDs (>= 10000) persisted in data/calamity-id-map.json.
  2. Resolve exact name collisions (Pineapple (Calamity), Trash Can (Pet), and 3 reworked Vanilla boots).
  3. Merge Calamity Recipes, Drops, Town NPC shops, Buffs, Armor Sets, and Bestiary onto Vanilla baseline.
  4. Populate explicit `calWikiPage` on every `mod: "modified"` entity so Calamity links NEVER hit `#REDIRECT [[tgc:...]]`.
  5. Output data/raw/calamity-merged.json.
"""
from __future__ import annotations

import copy
import json
import re
from pathlib import Path

from scrape_calamity import HARD_BLACKLIST_LOWER, _is_vcmm_music_box

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data"
RAW_DIR = DATA_DIR / "raw"
ID_MAP_PATH = DATA_DIR / "calamity-id-map.json"

# Explicit collision remappings from raw Cargo/wikitext names to canonical unique names
COLLISION_REMAP = {
    "pineapple (calamity)": "Pineapple (Calamity)",
    "trash can (pet)": "Trash Can (Pet)",
    "treasure bag (yharon)": "Treasure Cache (Yharon)",
}


def _norm_item_name(name: str) -> str:
    n = (name or "").strip()
    if "\u00a6" in n:
        n = n.split("\u00a6")[-1].strip()
    n = re.sub(r"\s*\(item\)$", "", n, flags=re.I)
    return COLLISION_REMAP.get(n.lower(), n)

# Reworked Vanilla items that host native non-redirect pages on calamitymod.wiki.gg
NATIVE_VANILLA_ITEM_PAGES = {
    "Fairy Boots": "Fairy_Boots",
    "Flame Waker Boots": "Flame_Waker_Boots",
    "Hellfire Treads": "Hellfire_Treads",
}

# Known recipe replacements in Calamity Mod v2.2.4 (supplementing `Vanilla item recipes` Updated Recipes)
FORCE_UPDATED_VANILLA_RECIPES = {
    "Zenith",
    "Terra Blade",
    "True Night's Edge",
    "True Excalibur",
    "Night's Edge",
    "Fairy Boots",
    "Flame Waker Boots",
    "Hellfire Treads",
    "Terraspark Boots",
    "Angel Wings",
    "Demon Wings",
    "Solar Wings",
    "Vortex Booster",
    "Nebula Mantle",
    "Stardust Wings",
    "Fire Gauntlet",
    "Mechanical Glove",
    "Berserker's Glove",
    "Recon Scope",
    "Sniper Scope",
    "Ankh Shield",
    "Celestial Shell",
    "Bundle of Horseshoe Balloons",
    "Cool Whip",
    "Optic Staff",
    "Dao of Pow",
    "Chik",
    "Meteor Staff",
    "Spirit Flame",
    "Enchanted Boomerang",
    "Trimarang",
    "Beenade",
    "Fairy Bell",
}


def recipe_signature(rec: dict) -> tuple:
    return (
        rec.get("st", ""),
        int(rec.get("amt", 1)),
        tuple((ing[0].lower(), int(ing[1])) for ing in rec.get("ings", [])),
        1 if rec.get("sh") else 0,
        1 if rec.get("exhume") else 0,
    )


def ensure_cal_overrides(item: dict, default_summary: str, cal_wiki_page: str) -> dict:
    item["mod"] = "modified"
    item["wiki"] = "both"
    if not item.get("calWikiPage"):
        item["calWikiPage"] = NATIVE_VANILLA_ITEM_PAGES.get(item["name"], cal_wiki_page)
    ov = item.setdefault("calOverrides", {"summary": default_summary})
    if not ov.get("summary"):
        ov["summary"] = default_summary
    return ov


def load_id_map() -> dict[str, int]:
    if ID_MAP_PATH.is_file():
        raw = json.loads(ID_MAP_PATH.read_text(encoding="utf-8"))
        return {str(k): int(v) for k, v in raw.items()}
    return {}


def save_id_map(id_map: dict[str, int]) -> None:
    ordered = {k: id_map[k] for k in sorted(id_map.keys(), key=lambda x: (id_map[x], x.lower()))}
    ID_MAP_PATH.write_text(json.dumps(ordered, ensure_ascii=False, indent=2), encoding="utf-8")


def main() -> None:
    vanilla = json.loads((RAW_DIR / "vanilla-baseline.json").read_text(encoding="utf-8"))
    scraped = json.loads((RAW_DIR / "calamity-scraped.json").read_text(encoding="utf-8"))
    cal_enemies = json.loads((RAW_DIR / "calamity-enemies.json").read_text(encoding="utf-8"))

    native_cal_pages_lower = {p.lower(): p.replace(" ", "_") for p in scraped.get("nativeCalamityPages", [])}
    id_map = load_id_map()
    next_id = max(id_map.values(), default=9999) + 1
    if next_id < 10000:
        next_id = 10000

    # 1. Index Vanilla items (1..6195)
    items_by_lower: dict[str, dict] = {}
    vanilla_items: list[dict] = []
    for it in vanilla.get("items", []):
        copy_it = copy.deepcopy(it)
        items_by_lower[copy_it["name"].lower()] = copy_it
        vanilla_items.append(copy_it)

    # 2. Apply the 3 native Vanilla item rework pages (Fairy Boots, Flame Waker Boots, Hellfire Treads)
    for name, rework in (scraped.get("vanillaReworkItems") or {}).items():
        v_it = items_by_lower.get(name.lower())
        if not v_it:
            continue
        ov = ensure_cal_overrides(
            v_it,
            f"Reworked in Calamity Mod ({name} stats, effects, and recipe updated)",
            NATIVE_VANILLA_ITEM_PAGES.get(v_it["name"], v_it["name"].replace(" ", "_")),
        )
        # Preserve original fx delta
        old_fx = v_it.get("fx") or []
        new_fx = rework.get("fx") or []
        if new_fx:
            added = [ln for ln in new_fx if ln not in old_fx]
            if added:
                ov.setdefault("fxAdded", []).extend(a for a in added if a not in ov.get("fxAdded", []))
            v_it["fx"] = new_fx
        # Update rarity / hm if raised by Calamity
        if rework.get("r") is not None and rework["r"] != v_it.get("r"):
            ov.setdefault("statChanges", []).append({
                "field": "r",
                "label": "Rarity",
                "vanilla": v_it.get("r"),
                "calamity": rework["r"],
            })
            v_it["r"] = rework["r"]
        if rework.get("hm", 0) > v_it.get("hm", 0):
            ov.setdefault("statChanges", []).append({
                "field": "hm",
                "label": "Progression Tier",
                "vanilla": "Pre-HM" if v_it.get("hm", 0) == 0 else "Hardmode",
                "calamity": "Post-ML" if rework["hm"] == 2 else "Hardmode",
            })
            v_it["hm"] = rework["hm"]

    # 3. Assign stable IDs (>= 10000) to all brand-new Calamity items
    calamity_items_raw = scraped.get("items", [])
    # Sort deterministically by name before assigning any brand-new IDs
    calamity_items_sorted = sorted(calamity_items_raw, key=lambda x: x["name"].lower())
    calamity_added = 0

    for raw_it in calamity_items_sorted:
        name = COLLISION_REMAP.get(raw_it["name"].lower(), raw_it["name"])
        low = name.lower()
        if low in HARD_BLACKLIST_LOWER:
            continue
        # Skip if exact Vanilla name collision (already handled via Vanilla overrides/reworks)
        if low in items_by_lower:
            continue
        it = copy.deepcopy(raw_it)
        it["name"] = name
        it["mod"] = "calamity"
        it["imgSrc"] = "c"
        it["wiki"] = "c"
        if name in id_map:
            cid = id_map[name]
        else:
            cid = next_id
            id_map[name] = cid
            next_id += 1
        it["id"] = cid
        items_by_lower[low] = it
        calamity_added += 1

    save_id_map(id_map)

    # 4. Apply Calamity Cargo Recipes onto Vanilla & Calamity items
    updated_vanilla_set = {
        n.lower() for n in (scraped.get("vanillaRecipeModes", {}).get("updated", []) or [])
    } | {n.lower() for n in FORCE_UPDATED_VANILLA_RECIPES}

    recipes_by_result_lower: dict[str, list[dict]] = {}
    for rec in scraped.get("recipes", []):
        res_name = _norm_item_name(rec["result"])
        if res_name.lower() in HARD_BLACKLIST_LOWER or _is_vcmm_music_box(res_name):
            continue
        # Remap collision names inside ingredients too; skip recipes requiring excluded VCMM boxes
        fixed_ings = []
        skip_vcmm = False
        for ing_n, qty in rec["ings"]:
            mapped_ing = _norm_item_name(ing_n)
            if _is_vcmm_music_box(mapped_ing):
                skip_vcmm = True
                break
            # Match exact casing against items_by_lower when known
            if mapped_ing.lower() in items_by_lower:
                mapped_ing = items_by_lower[mapped_ing.lower()]["name"]
            fixed_ings.append([mapped_ing, int(qty)])
        if skip_vcmm:
            continue
        rec_clean = {
            "st": rec["st"],
            "amt": int(rec.get("amt", 1)),
            "ings": fixed_ings,
        }
        if rec.get("sh"):
            rec_clean["sh"] = 1
        if rec.get("exhume"):
            rec_clean["exhume"] = 1
        if rec.get("bloodOrb"):
            rec_clean["_bloodOrb"] = 1
        recipes_by_result_lower.setdefault(res_name.lower(), []).append(rec_clean)

    vanilla_rec_mod_count = 0
    cal_rec_added_count = 0
    for res_low, rec_list in recipes_by_result_lower.items():
        it = items_by_lower.get(res_low)
        if not it:
            continue
        is_vanilla_base = it["id"] < 10000
        if not is_vanilla_base:
            existing_sigs = {recipe_signature(r) for r in (it.get("rec") or [])}
            out_recs = list(it.get("rec") or [])
            for r in rec_list:
                r2 = {k: v for k, v in r.items() if not k.startswith("_")}
                sig = recipe_signature(r2)
                if sig not in existing_sigs:
                    existing_sigs.add(sig)
                    out_recs.append(r2)
                    cal_rec_added_count += 1
            if out_recs:
                it["rec"] = out_recs
            continue

        # Vanilla item receiving Calamity recipe(s)
        normal_cal = [r for r in rec_list if not r.get("sh") and not r.get("exhume") and not r.get("_bloodOrb")]
        shimmer_cal = [r for r in rec_list if r.get("sh")]
        extra_cal = [r for r in rec_list if r.get("sh") or r.get("exhume") or r.get("_bloodOrb")]
        orig_recs = copy.deepcopy(it.get("rec") or [])

        if res_low in updated_vanilla_set and (normal_cal or shimmer_cal) and orig_recs:
            # Replace updated vanilla standard and/or Shimmer recipe(s), snapshot original into calOverrides.vanillaRec
            replace_std = bool(normal_cal)
            replace_sh = bool(shimmer_cal)
            vanilla_replaced = [
                r for r in orig_recs
                if (replace_std and not r.get("sh")) or (replace_sh and r.get("sh"))
            ]
            vanilla_kept = [
                r for r in orig_recs
                if r not in vanilla_replaced
            ]
            primary_st = normal_cal[0]["st"] if normal_cal else shimmer_cal[0]["st"]
            ov = ensure_cal_overrides(
                it,
                f"Crafting recipe updated by Calamity Mod ({primary_st})",
                "Vanilla_item_recipes",
            )
            ov["recipeMode"] = "modified"
            if vanilla_replaced:
                ov["vanillaRec"] = vanilla_replaced
            new_recs = []
            seen_sigs = set()
            for r in normal_cal:
                r2 = {k: v for k, v in r.items() if not k.startswith("_")}
                r2["calMod"] = 1
                sig = recipe_signature(r2)
                if sig not in seen_sigs:
                    seen_sigs.add(sig)
                    new_recs.append(r2)
            for r in extra_cal:
                r2 = {k: v for k, v in r.items() if not k.startswith("_")}
                if replace_sh and r2.get("sh"):
                    r2["calMod"] = 1
                else:
                    r2["cal"] = 1
                sig = recipe_signature(r2)
                if sig not in seen_sigs:
                    seen_sigs.add(sig)
                    new_recs.append(r2)
            for r in vanilla_kept:
                sig = recipe_signature(r)
                if sig not in seen_sigs:
                    seen_sigs.add(sig)
                    new_recs.append(r)
            it["rec"] = new_recs
            vanilla_rec_mod_count += 1
        else:
            # Append new Calamity recipe(s) alongside existing Vanilla recipes
            out_recs = list(orig_recs)
            seen_sigs = {recipe_signature(r) for r in out_recs}
            added_any = False
            for r in rec_list:
                r2 = {k: v for k, v in r.items() if not k.startswith("_")}
                r2["cal"] = 1
                sig = recipe_signature(r2)
                if sig not in seen_sigs:
                    seen_sigs.add(sig)
                    out_recs.append(r2)
                    added_any = True
            if added_any:
                it["rec"] = out_recs
                has_blood_orb = any(r.get("_bloodOrb") for r in rec_list)
                has_shimmer = any(r.get("sh") for r in rec_list)
                summary = (
                    "Craftable via Blood Orb at Alchemy Table in Calamity Mod"
                    if has_blood_orb and not normal_cal
                    else (
                        "Additional Calamity Shimmer transmutation"
                        if has_shimmer and not normal_cal
                        else f"Calamity Mod adds a craftable recipe ({rec_list[0]['st']})"
                    )
                )
                ov = ensure_cal_overrides(it, summary, "Vanilla_item_recipes")
                ov.setdefault("recipeMode", "added")
                vanilla_rec_mod_count += 1

    # 5. Apply Calamity Cargo Drops onto items
    drop_added = 0
    for d in scraped.get("drops", []):
        iname = _norm_item_name(d["item"])
        it = items_by_lower.get(iname.lower())
        if not it:
            continue
        drop_src = _norm_item_name(d["src"])
        drop_obj = {"src": drop_src, "rate": d["rate"] or "100%", "qty": d["qty"] or "1", "cal": 1}
        if d.get("note"):
            drop_obj["note"] = d["note"]
        if d.get("mode"):
            drop_obj["mode"] = d["mode"]

        existing = it.setdefault("drops", [])
        sig = (drop_obj["src"].lower(), drop_obj["rate"], drop_obj["qty"])
        if not any((x.get("src", "").lower(), x.get("rate", ""), x.get("qty", "")) == sig for x in existing):
            existing.append(drop_obj)
            drop_added += 1
            if it["id"] < 10000:
                ensure_cal_overrides(
                    it,
                    f"Calamity Mod adds drop source ({drop_obj['src']})",
                    "Vanilla_changes",
                )

    # 6. Apply Calamity Town NPC shop entries onto items
    for npc_name, shop_list in (scraped.get("npcShops") or {}).items():
        for entry in shop_list:
            iname = COLLISION_REMAP.get(entry["item"].lower(), entry["item"])
            it = items_by_lower.get(iname.lower())
            if not it:
                continue
            if it["id"] < 10000:
                ov = ensure_cal_overrides(
                    it,
                    f"Sold by {npc_name} ({entry['cost']}) in Calamity Mod",
                    "Vanilla_changes",
                )
                ov.setdefault("addedVendors", []).append({
                    "npc": npc_name,
                    "cost": entry["cost"],
                    **({"cond": entry["cond"]} if entry.get("cond") else {}),
                })
                buy = it.setdefault("buy", {})
                npcs = buy.setdefault("npcs", [])
                if npc_name not in npcs:
                    npcs.append(npc_name)
                if not buy.get("cost") and entry.get("cost"):
                    buy["cost"] = entry["cost"]
                    buy["copper"] = entry.get("copper", 0)
            else:
                buy = it.setdefault("buy", {})
                npcs = buy.setdefault("npcs", [])
                if npc_name not in npcs:
                    npcs.append(npc_name)
                if entry.get("cost"):
                    buy["cost"] = entry["cost"]
                if entry.get("copper"):
                    buy["copper"] = entry["copper"]
                if entry.get("cond"):
                    buy["cond"] = entry["cond"]

    # 7. Merge scraped Calamity armorSets (enrich_calamity.py will refine with exact curated 31 sets)
    armor_sets = copy.deepcopy(vanilla.get("armorSets") or {})
    for sname, smeta in (scraped.get("armorSets") or {}).items():
        if sname not in armor_sets:
            pieces = [p for p in smeta.get("pieces", []) if p.lower() in items_by_lower]
            if pieces:
                armor_sets[sname] = {
                    "mod": "calamity",
                    "hm": smeta.get("hm", 0),
                    "def": smeta.get("def", ""),
                    "bonus": smeta.get("bonus", []),
                    "pieces": pieces,
                }

    # 8. Merge Bestiary enemies (Vanilla 359 + Calamity)
    enemies = copy.deepcopy(vanilla.get("enemies") or [])
    enemy_seen = {e["name"].lower() for e in enemies}
    for ce in cal_enemies:
        if ce["name"].lower() not in enemy_seen and ce["name"].lower() not in HARD_BLACKLIST_LOWER:
            enemy_seen.add(ce["name"].lower())
            enemies.append(ce)

    # 9. Merge Buffs (Vanilla 173 + Calamity scraped buffs/debuffs; 22 collisions merge as modified!)
    buffs = copy.deepcopy(vanilla.get("buffs") or [])
    buff_by_lower = {b["name"].lower(): b for b in buffs}
    next_buff_order = max((b.get("order", 0) for b in buffs), default=0) + 1
    for cb in scraped.get("buffs", []):
        low = cb["name"].lower()
        if low in HARD_BLACKLIST_LOWER:
            continue
        if low in buff_by_lower:
            vb = buff_by_lower[low]
            vb["mod"] = "modified"
            vb["wiki"] = "both"
            vb["calWikiPage"] = native_cal_pages_lower.get(low, cb["page"].replace(" ", "_"))
            if cb.get("effect"):
                vb.setdefault("calOverrides", {
                    "summary": f"Modified by Calamity Mod ({cb['name']})",
                    "vanillaEffect": vb.get("effect") or vb.get("shortEffect") or "",
                    "calamityEffect": cb["effect"],
                })
        else:
            b_obj = {
                "name": cb["name"],
                "mod": "calamity",
                "order": next_buff_order,
                "kind": cb.get("kind", "Buff"),
                "hm": 0,
                "img": cb.get("img") or f"{cb['name'].replace(' ', '_')}.png",
                "imgSrc": "c",
                "wiki": "c",
                "shortEffect": (cb.get("effect") or cb["name"])[:140],
                "effect": cb.get("effect") or cb["name"],
                "duration": "Varies",
                "stacking": "",
                "bossImmunities": [],
                "extraItems": [],
            }
            next_buff_order += 1
            buffs.append(b_obj)
            buff_by_lower[low] = b_obj

    # 4. Also prune stale loot source names (e.g., Treasure Bag (Yharon) -> Treasure Cache (Yharon))
    for it in items_by_lower.values():
        if it.get("loot"):
            for l in it["loot"]:
                if isinstance(l.get("src"), str):
                    l["src"] = _norm_item_name(l["src"])

    # Attach Cargo Immunities onto buffs
    for row in scraped.get("immunities", []):
        npc_n = (row.get("Npc") or "").strip()
        deb_raw = (row.get("Debuffs") or "").strip()
        if not npc_n or not deb_raw:
            continue
        for d in re.split(r"[,^;]+", deb_raw):
            dn = d.strip()
            if dn.lower() in buff_by_lower:
                imm_list = buff_by_lower[dn.lower()].setdefault("bossImmunities", [])
                if npc_n not in imm_list:
                    imm_list.append(npc_n)

    # Sort items alphabetically by canonical name
    merged_items = sorted(items_by_lower.values(), key=lambda x: x["name"].lower())

    merged = copy.deepcopy(vanilla)
    merged["items"] = merged_items
    merged["armorSets"] = armor_sets
    merged["enemies"] = enemies
    merged["buffs"] = buffs
    merged["_scrapedMeta"] = {
        "classSetups": scraped.get("classSetups", []),
        "debuffResistances": scraped.get("debuffResistances", []),
        "immunities": scraped.get("immunities", []),
        "npcDebuffs": scraped.get("npcDebuffs", []),
        "itemImmunities": scraped.get("itemImmunities", []),
        "confirmedImages": scraped.get("confirmedImages", []),
        "nativeCalamityPages": scraped.get("nativeCalamityPages", []),
    }

    out_path = RAW_DIR / "calamity-merged.json"
    out_path.write_text(json.dumps(merged, ensure_ascii=False), encoding="utf-8")
    mod_count = sum(1 for it in merged_items if it.get("mod") == "modified")
    print(
        f"[merge_vanilla_and_calamity] Merged {len(merged_items)} items "
        f"(vanilla={len(vanilla_items)}, calamity={calamity_added}, modifiedVanilla={mod_count}), "
        f"vanillaRecMods={vanilla_rec_mod_count}, calRecs={cal_rec_added_count}, drops={drop_added}, "
        f"enemies={len(enemies)}, buffs={len(buffs)} -> {out_path}"
    )


if __name__ == "__main__":
    main()
