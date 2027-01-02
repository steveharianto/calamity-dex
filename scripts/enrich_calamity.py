"""Step 5: Enrich merged Vanilla + Calamity dataset with all curated v2.2.4 data modules.

Imports the 4 curated modules under scripts/data_modules/:
  - cal_bosses_grid
  - cal_vanilla_overrides
  - cal_world_npcs
  - cal_mechanics_guides

Outputs:
  - data/calamity-data.js (window.CALAMITY_DATA={...}; with exact 21 top-level keys)
  - data/enemies.json (merged Vanilla + Calamity Bestiary JSON)
"""
from __future__ import annotations

import copy
import json
import re
import sys
import urllib.parse
from datetime import datetime, timezone
from pathlib import Path

SCRIPTS_DIR = Path(__file__).resolve().parent
if str(SCRIPTS_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPTS_DIR))

from classify_items import WIKI_STUBS_LOWER, classify_items
from data_modules.cal_bosses_grid import (
    BOSS_RUSH_TIERS,
    CALAMITY_BOSSES,
    MAIN_BOSS_CHAIN,
    PROGRESSION_GRID,
    VANILLA_BOSS_OVERRIDES,
)
from data_modules.cal_mechanics_guides import (
    BEST_MODIFIERS_7,
    CALAMITY_BUFFS,
    CALAMITY_GUIDES,
    CALAMITY_MODIFIERS,
    ENCHANTMENTS,
    REFORGE_TIERS,
    TINKERER_VOUCHERS,
    VANILLA_DEBUFF_REWORKS,
    VANILLA_MODIFIER_REWORKS,
)
from data_modules.cal_vanilla_overrides import (
    CALAMITY_ANY_GROUPS,
    CALAMITY_ARMOR_SETS,
    CALAMITY_MOBILITY,
    CALAMITY_SHIMMER,
    HISTORICAL_BLACKLIST,
    ITEM_ALIASES,
    LORE_ITEMS,
    ORE_LADDER_23,
    PERMANENT_UPGRADES,
    SHIMMER_DECRAFT_EXCEPTIONS,
    SPECIAL_ACQUISITION_FALLBACKS,
    VANILLA_ARMOR_UPDATES,
    VANILLA_ITEM_OVERRIDES,
    VANITY_CUSTOM_COLORS,
)
from data_modules.cal_world_npcs import (
    CALAMITY_BIOMES,
    CALAMITY_CURATED_ENEMIES,
    CALAMITY_EVENTS,
    CALAMITY_FISHING,
    CALAMITY_NPCS,
    VANILLA_EVENT_UPGRADES,
    VANILLA_NPC_ADDITIONS,
)
from data_modules.cal_phase2_entities import (
    CALAMITY_FLAMSTEED_MOUNT,
    GRAB_BAG_REVERSE_LOOT,
    VANILLA_MECHDUSA_BOSS,
    VANILLA_MISSING_BUFFS_1449,
    VANILLA_MISSING_DEV_WINGS,
    VANILLA_MISSING_ENEMIES_1449,
    VANILLA_MISSING_EVENTS,
    VANILLA_OLD_MAN_NPC,
)

ROOT = SCRIPTS_DIR.parent
DATA_DIR = ROOT / "data"
RAW_DIR = DATA_DIR / "raw"
ID_MAP_PATH = DATA_DIR / "calamity-id-map.json"

BLACKLIST_LOWER = {x.lower() for x in HISTORICAL_BLACKLIST} | {
    "drunk princess",
    "particle accelerator",
    "bloodstone core",
    "tenebris",
    "meld construct",
    "enchanted metal",
    "core of sunlight",
    "core of eleum",
    "core of havoc",
    "galactica singularity",
    "auric soul",
    "armored digger",
    "yharim's stimulants",
    "cadance potion",
    "triumph potion",
    "shattering potion",
    "profaned garden",
    "workshop",
    # Bogus plural gallery pages (not real in-game items)
    "banners",
    "candles",
    "chairs",
    "crates",
    "doors",
    "dyes",
    "hair dyes",
    "masks",
    "music boxes",
    "paintings",
    "platforms",
    "pylons",
    "relics",
    "tables",
    "torches",
    "trophies",
    "water fountains",
} | set(WIKI_STUBS_LOWER)

HARD_BLACKLIST_LOWER = BLACKLIST_LOWER

RE_ANGLE_PLACEHOLDER = re.compile(r"<[^>]+>")

CALAMITY_PYLONS_SPEC = [
    ("Sunken Pylon", "Sunken Sea", "Teleports to another Pylon when placed in the Sunken Sea with 2+ nearby villagers. Sold for 10g by happy NPCs."),
    ("Sulphur Pylon", "Sulphurous Sea", "Teleports to another Pylon when placed in the Sulphurous Sea with 2+ nearby villagers. Sold for 10g by happy NPCs."),
    ("Astral Pylon", "Astral Infection", "Teleports to another Pylon when placed in the Astral Infection with 2+ nearby villagers. Sold for 10g by happy NPCs."),
    ("Crags Pylon", "Brimstone Crag", "Teleports to another Pylon when placed in the Brimstone Crag (requires 0 nearby villagers!). Sold for 10g by happy NPCs."),
]

EXTRA_CALAMITY_SHOP_ITEMS = [
    ("Defiled Flame Dye", "vanity", 5, 1, "Dyes", ["Applies a dark Brimstone/Defiled Flame dye shader to equipped gear."]),
    ("Stealth Hair Dye", "vanity", 3, 0, "Hair_Dyes", ["Changes hair color based on current Rogue Stealth meter."]),
    ("Wing Time Hair Dye", "vanity", 3, 0, "Hair_Dyes", ["Changes hair color based on remaining Wing flight time."]),
    ("Adrenaline Hair Dye", "vanity", 3, 0, "Hair_Dyes", ["Changes hair color based on current Adrenaline meter (Revengeance Mode)."]),
    ("Rage Hair Dye", "vanity", 3, 0, "Hair_Dyes", ["Changes hair color based on current Rage meter (Revengeance Mode)."]),
    ("Sunken Water Fountain", "blocks", 2, 0, "Water_fountains", ["Changes nearby water color to match the Sunken Sea when activated."]),
    ("Sulphuric Water Fountain", "blocks", 2, 0, "Water_fountains", ["Changes nearby water color to match the Sulphurous Sea when activated."]),
    ("Abyss Water Fountain", "blocks", 2, 0, "Water_fountains", ["Changes nearby water color to match the Abyss when activated."]),
    ("Astral Water Fountain", "blocks", 5, 1, "Water_fountains", ["Changes nearby water color to match the Astral Infection when activated."]),
    ("Calamity Canvas 2023", "blocks", 1, 0, "Paintings", ["Commemorative Calamity community artwork painting sold by the Painter."]),
    ("Calamity Canvas 2024", "blocks", 1, 0, "Paintings", ["Commemorative Calamity community artwork painting sold by the Painter."]),
    ("God Slayer Horned Helm", "vanity", 14, 2, "God_Slayer_armor", ["Legacy vanity helmet variant sold by the Clothier post-Devourer of Gods."]),
    ("God Slayer Visage", "vanity", 14, 2, "God_Slayer_armor", ["Legacy vanity helmet variant sold by the Clothier post-Devourer of Gods."]),
    ("Silva Helm", "vanity", 14, 2, "Silva_armor", ["Legacy vanity helmet variant sold by the Clothier post-Devourer of Gods."]),
    ("Silva Horned Helm", "vanity", 14, 2, "Silva_armor", ["Legacy vanity helmet variant sold by the Clothier post-Devourer of Gods."]),
    ("Silva Mask", "vanity", 14, 2, "Silva_armor", ["Legacy vanity helmet variant sold by the Clothier post-Devourer of Gods."]),
]

REMOVED_MODIFIERS_LOWER = {"quiet", "cloaked", "camouflaged"}


def norm_mod_tag(val: str | None, default: str = "calamity") -> str:
    if not val:
        return default
    low = str(val).strip().lower()
    if low in ("vanilla", "calamity", "modified"):
        return low
    if low in ("reworked", "changed", "updated", "both"):
        return "modified"
    return default


SPRITE_FALLBACK_OVERRIDES = {
    "Supreme_Ultramage,_Permafrost.png": ("Archmage.png", "c"),
    "Indignant_Soul_Seeker.png": ("Soul_Seeker_(Supreme).png", "c"),
    "Tesla.png": ("Tesla's_Amulet.png", "c"),
    "Crimson_Key.png": ("Crimson_Key.png", "v"),
    "Shadow_Key.png": ("Shadow_Key.png", "v"),
    "Toolbox.png": ("Toolbox.png", "v"),
    "Honey_Chest.png": ("Honey_Chest.png", "v"),
}


def resolve_confirmed_img(candidate: str, fallback_name: str, confirmed: set[str]) -> str:
    cand = urllib.parse.unquote(candidate or "").replace(" ", "_")
    if cand in SPRITE_FALLBACK_OVERRIDES:
        return SPRITE_FALLBACK_OVERRIDES[cand][0]
    if cand and cand in confirmed:
        return cand
    base = cand or f"{fallback_name.replace(' ', '_')}.png"
    if base in confirmed:
        return base
    if base.endswith(".png") and (base[:-4] + ".gif") in confirmed:
        return base[:-4] + ".gif"
    if base.endswith(".gif") and (base[:-4] + ".png") in confirmed:
        return base[:-4] + ".png"
    alt_png = f"{fallback_name.replace(' ', '_')}.png"
    if alt_png in confirmed:
        return alt_png
    alt_gif = f"{fallback_name.replace(' ', '_')}.gif"
    if alt_gif in confirmed:
        return alt_gif
    return base


def resolve_img_src(raw_img: str, default_src: str = "c") -> str:
    cand = urllib.parse.unquote(raw_img or "").replace(" ", "_")
    if cand in SPRITE_FALLBACK_OVERRIDES:
        return SPRITE_FALLBACK_OVERRIDES[cand][1]
    return default_src


def allocate_calamity_item(
    name: str,
    id_map: dict[str, int],
    items_by_lower: dict[str, dict],
    confirmed_imgs: set[str],
    *,
    cat: str = "misc",
    r: int | str = 1,
    hm: int = 0,
    img: str = "",
    wiki_page: str = "",
    fx: list[str] | None = None,
    src: list[str] | None = None,
    st: dict | None = None,
    lore: int = 0,
) -> dict:
    low = name.lower()
    if low in items_by_lower:
        return items_by_lower[low]
    next_id = max(id_map.values(), default=9999) + 1
    if next_id < 10000:
        next_id = 10000
    cid = id_map.get(name, next_id)
    id_map[name] = cid
    it = {
        "id": cid,
        "name": name,
        "mod": "calamity",
        "img": resolve_confirmed_img(img, name, confirmed_imgs),
        "imgSrc": "c",
        "wiki": "c",
        "cat": cat,
        "r": r,
        "hm": hm,
        "stack": 9999 if cat in ("blocks", "materials", "ammo", "potions") else 1,
        "res": 1,
    }
    if wiki_page:
        it["wikiPage"] = wiki_page
    if st:
        it["st"] = st
    if fx:
        it["fx"] = fx
    if src:
        it["src"] = src
    if lore:
        it["lore"] = 1
    items_by_lower[low] = it
    return it


def main() -> None:
    merged = json.loads((RAW_DIR / "calamity-merged.json").read_text(encoding="utf-8"))
    id_map: dict[str, int] = json.loads(ID_MAP_PATH.read_text(encoding="utf-8")) if ID_MAP_PATH.is_file() else {}
    scraped_meta = merged.pop("_scrapedMeta", {})
    confirmed_imgs = set(scraped_meta.get("confirmedImages", []))
    native_cal_pages_lower = {p.lower(): p.replace(" ", "_") for p in scraped_meta.get("nativeCalamityPages", [])}

    # Index items (strip any blacklisted item just in case)
    items_by_lower: dict[str, dict] = {}
    for it in merged.get("items", []):
        if it["name"].lower() in BLACKLIST_LOWER:
            continue
        # Ensure strict v2.2.4 guardrail: never st.cls == "True Melee", never vanilla weapon -> Rogue
        # Also strip trailing " (debuff)" / " (buff)" suffixes and deduplicate so buffByLower links resolve cleanly!
        st = it.get("st")
        if isinstance(st, dict):
            if st.get("cls") == "True Melee":
                st["cls"] = "Melee"
                st["trueMelee"] = 1
            if it["id"] < 10000 and st.get("cls") == "Rogue":
                st.pop("cls", None)
            if st.get("debuffs"):
                cleaned_d = []
                seen_d = set()
                for dn in st["debuffs"]:
                    c = re.sub(r"\s*\(debuff\)$", "", str(dn), flags=re.I).strip()
                    if c and c.lower() not in seen_d:
                        seen_d.add(c.lower())
                        cleaned_d.append(c)
                st["debuffs"] = cleaned_d
            if st.get("buffs"):
                cleaned_b = []
                seen_b = set()
                for bn in st["buffs"]:
                    c = re.sub(r"\s*\(buff\)$", "", str(bn), flags=re.I).strip()
                    if c and c.lower() not in seen_b:
                        seen_b.add(c.lower())
                        cleaned_b.append(c)
                st["buffs"] = cleaned_b
        items_by_lower[it["name"].lower()] = it

    # -----------------------------------------------------------------------
    # 1. Enrich anyGroups (Vanilla + 31 Calamity/augmented groups)
    # -----------------------------------------------------------------------
    any_groups: dict[str, list[str]] = copy.deepcopy(merged.get("anyGroups") or {})
    any_groups.setdefault("Any Gold Ore", ["Gold Ore", "Platinum Ore"])
    pp_fix = {
        "Weighted Pressure Plate (Cyan)": "Cyan Weighted Pressure Plate",
        "Weighted Pressure Plate (Orange)": "Orange Weighted Pressure Plate",
        "Weighted Pressure Plate (Pink)": "Pink Weighted Pressure Plate",
        "Weighted Pressure Plate (Purple)": "Purple Weighted Pressure Plate",
    }
    if "Any Pressure Plate" in any_groups:
        any_groups["Any Pressure Plate"] = list(dict.fromkeys(pp_fix.get(x, x) for x in any_groups["Any Pressure Plate"]))
    for gname, members in CALAMITY_ANY_GROUPS.items():
        clean_members = [m for m in members if m.lower() not in BLACKLIST_LOWER]
        if gname in any_groups:
            merged_list = list(any_groups[gname])
            for m in clean_members:
                if m not in merged_list:
                    merged_list.append(m)
            any_groups[gname] = merged_list
        else:
            any_groups[gname] = clean_members

    # -----------------------------------------------------------------------
    # 2. Ensure all 54 Lore items, 15 Permanent Upgrades, 5 Vouchers, Crates,
    #    Armor pieces, and Vanity custom colors exist cleanly in items[]
    # -----------------------------------------------------------------------
    for lore_name in LORE_ITEMS:
        it = items_by_lower.get(lore_name.lower())
        if not it:
            it = allocate_calamity_item(
                lore_name,
                id_map,
                items_by_lower,
                confirmed_imgs,
                cat="misc",
                r=1,
                hm=0,
                wiki_page="Lore_items",
                fx=["Whispers from on high dance in your ears... (Hold Shift to read Lore — purely cosmetic, grants no buffs in v2.2.4)"],
                src=["Dropped by its corresponding boss on first defeat (or crafted from Trophy)"],
                lore=1,
            )
        else:
            it["lore"] = 1
            if not it.get("src") and not it.get("drops") and not it.get("rec"):
                it["src"] = ["Dropped by its corresponding boss on first defeat (or crafted from Trophy)"]

    for upg in PERMANENT_UPGRADES:
        uname = upg["name"]
        it = items_by_lower.get(uname.lower())
        if not it:
            hm_val = 2 if "post-ml" in upg.get("effect", "").lower() or "providence" in upg.get("source", "").lower() or "polterghast" in upg.get("source", "").lower() or "yharon" in upg.get("source", "").lower() or "moon lord" in upg.get("source", "").lower() else (1 if "hardmode" in upg.get("effect", "").lower() or "mech" in upg.get("effect", "").lower() or "golem" in upg.get("effect", "").lower() or "plantera" in upg.get("effect", "").lower() else 0)
            it = allocate_calamity_item(
                uname,
                id_map,
                items_by_lower,
                confirmed_imgs,
                cat="potions",
                r=12 if hm_val == 2 else (5 if hm_val == 1 else 2),
                hm=hm_val,
                fx=[upg.get("effect", "Permanent character upgrade")],
                src=[upg.get("source", "Calamity Permanent Upgrade")],
            )
        elif not it.get("src") and not it.get("rec") and not it.get("drops") and not it.get("buy") and not it.get("loot"):
            it["src"] = [upg.get("source", "Calamity Permanent Upgrade")]

    # Allocate all 8 Calamity Quest Fish (with it.qf so questFishList.length === 49!)
    for qf in CALAMITY_FISHING.get("questFish", []) or []:
        qname = qf.get("name", "").strip()
        if not qname:
            continue
        biome = qf.get("biome", "Calamity Biome")
        depth = qf.get("height", "Any")
        liquid = "Lava" if "brimstone crag" in biome.lower() else "Water"
        hm_val = 1 if ("hardmode" in biome.lower() or "brimstone elemental" in biome.lower()) else 0
        it = allocate_calamity_item(
            qname,
            id_map,
            items_by_lower,
            confirmed_imgs,
            cat="misc",
            r=-11,
            hm=hm_val,
            wiki_page="Fishing",
            fx=[f"Angler Quest Fish caught in {biome} ({depth}, {liquid})."],
            src=[f"Caught via fishing in {biome} ({depth}) when requested by the Angler."],
        )
        it["qf"] = {"biome": biome, "depth": depth, "liquid": liquid}

    # Allocate all 4 Calamity Pylons
    for pname, pbiome, pdesc in CALAMITY_PYLONS_SPEC:
        hm_val = 1 if pname in ("Astral Pylon",) else 0
        it = allocate_calamity_item(
            pname,
            id_map,
            items_by_lower,
            confirmed_imgs,
            cat="blocks",
            r=1,
            hm=hm_val,
            wiki_page="Pylons",
            fx=[pdesc],
            src=[f"Purchased for 10g from any happy Town NPC in the {pbiome}."],
        )
        it.setdefault("buy", {"cost": "10g", "copper": 100000, "cond": f"Happy Town NPC in {pbiome}"})

    # Allocate all 16 missing Calamity NPC shop items (dyes, hair dyes, fountains, canvases, legacy vanity helms)
    for sname, scat, srare, shm, swiki, sfx in EXTRA_CALAMITY_SHOP_ITEMS:
        allocate_calamity_item(
            sname,
            id_map,
            items_by_lower,
            confirmed_imgs,
            cat=scat,
            r=srare,
            hm=shm,
            wiki_page=swiki,
            fx=sfx,
        )

    # Legacy v2.0 -> v2.2.4 aliases (e.g. Blood Orange -> Sanguine Tangerine)
    for old_name, new_name in ITEM_ALIASES.items():
        it = items_by_lower.get(new_name.lower())
        if it:
            aliases = it.setdefault("aliases", [])
            if old_name not in aliases:
                aliases.append(old_name)

    # -----------------------------------------------------------------------
    # 3. Curated Calamity Armor Sets (31) + Vanilla Armor Updates (27)
    # -----------------------------------------------------------------------
    armor_sets: dict[str, dict] = {}
    # Start with Vanilla 71 armor sets
    for sname, aset in (merged.get("armorSets") or {}).items():
        if aset.get("mod") == "vanilla":
            armor_sets[sname] = copy.deepcopy(aset)

    # Apply Vanilla armor updates (incl. 4 Rogue-extended sets + Forbidden Circlet)
    for target_name, upd in VANILLA_ARMOR_UPDATES.items():
        if target_name in armor_sets:
            aset = armor_sets[target_name]
            aset["mod"] = "modified"
            if upd.get("cls"):
                aset["cls"] = upd["cls"]
            if upd.get("stealthCap") is not None:
                aset["stealthCap"] = upd["stealthCap"]
            if upd.get("summary"):
                bonuses = aset.setdefault("bonus", [])
                cal_line = f"[Calamity] {upd['summary']}"
                if cal_line not in bonuses:
                    bonuses.append(cal_line)
        else:
            # Individual item update (e.g., Forbidden Circlet)
            it = items_by_lower.get(target_name.lower())
            if it:
                if it["id"] < 10000:
                    it["mod"] = "modified"
                    it["wiki"] = "both"
                    it.setdefault("calWikiPage", "Vanilla_changes")
                    it.setdefault("calOverrides", {"summary": upd.get("summary", "Updated in Calamity Mod")})
                if upd.get("stealthCap") is not None:
                    it.setdefault("st", {})["stealth"] = f"+{upd['stealthCap']} max stealth"

    # Overlay exact 31 curated Calamity Armor Sets (ensure ALL helmetBonuses helmets are prepended to pieces[]!)
    for sname, aset in CALAMITY_ARMOR_SETS.items():
        aset_copy = copy.deepcopy(aset)
        aset_copy["mod"] = "calamity"
        aset_copy.setdefault("hm", 0)

        # Normalize helmetBonuses so every entry has BOTH "helmet" and "name", and collect helmet list + Rogue helmets
        helmet_names: list[str] = []
        rogue_helmet_lowers: set[str] = set()
        for hb in aset_copy.get("helmetBonuses") or []:
            hname = (hb.get("helmet") or hb.get("name") or "").strip()
            if hname:
                hb["helmet"] = hname
                hb["name"] = hname
                if hname not in helmet_names:
                    helmet_names.append(hname)
                hb_cls = (hb.get("cls") or hb.get("class") or "").lower()
                hb_bonus = " ".join(str(x) for x in (hb.get("bonus") or hb.get("effect") or "")).lower() if isinstance(hb.get("bonus"), list) else str(hb.get("bonus") or hb.get("effect") or "").lower()
                if "rogue" in hb_cls or "stealth" in hb_bonus:
                    rogue_helmet_lowers.add(hname.lower())

        raw_pieces = list(aset_copy.get("pieces") or [])
        existing_low = {p.lower() for p in raw_pieces}
        # Prepend any helmets missing from pieces[] (Head -> Body -> Legs order)
        ordered_raw_pieces = [h for h in helmet_names if h.lower() not in existing_low] + raw_pieces

        pieces_clean = []
        seen_p_low = set()
        for pname in ordered_raw_pieces:
            if pname.lower() in seen_p_low:
                continue
            seen_p_low.add(pname.lower())
            it = items_by_lower.get(pname.lower())
            if not it:
                slot = "Head" if (pname in helmet_names or any(w in pname for w in ("Helm", "Hat", "Mask", "Hood", "Cap", "Crown", "Visage", "Headgear", "Turban", "Headcrab", "Facemask", "Horned", "Shellmet", "Goggles", "Cowl", "Circlet"))) else ("Legs" if any(w in pname for w in ("Leggings", "Greaves", "Cuisses", "Pants", "Boots", "Treads", "Subligar", "Sabaton", "Trunks", "Spurs")) else "Body")
                it = allocate_calamity_item(
                    pname,
                    id_map,
                    items_by_lower,
                    confirmed_imgs,
                    cat="armor",
                    r=12 if aset_copy["hm"] == 2 else (5 if aset_copy["hm"] == 1 else 2),
                    hm=aset_copy["hm"],
                    wiki_page=sname.replace(" ", "_"),
                    st={"slot": slot},
                    src=[f"Crafted at {aset_copy.get('station', 'Anvil')} ({aset_copy.get('keyMat', sname)})"],
                )
            it["set"] = sname
            is_rogue_helm = (
                it.get("st", {}).get("slot") == "Head"
                and (
                    it["name"].lower() in rogue_helmet_lowers
                    or (
                        not aset_copy.get("helmetBonuses")
                        and "rogue" in (aset_copy.get("cls") or "").lower()
                    )
                )
            )
            if aset_copy.get("stealthCap") and is_rogue_helm and "stealth" not in it.get("st", {}):
                it.setdefault("st", {})["stealth"] = f"+{aset_copy['stealthCap']} max stealth"
            elif aset_copy.get("helmetBonuses") and it.get("st", {}).get("slot") == "Head" and it["name"].lower() not in rogue_helmet_lowers:
                # Remove any stale stealth copy leaked onto non-Rogue helmets
                st_cur = it.get("st") or {}
                if st_cur.get("stealth") == f"+{aset_copy.get('stealthCap')} max stealth":
                    st_cur.pop("stealth", None)
            pieces_clean.append(it["name"])
        aset_copy["pieces"] = pieces_clean
        armor_sets[sname] = aset_copy

    # Strip trailing middle-dot artifacts from single-defense armorSets (e.g. "6 ·" -> "6")
    for aset in armor_sets.values():
        if isinstance(aset.get("def"), str):
            aset["def"] = re.sub(r"\s*·\s*$", "", aset["def"]).strip()

    # Load Phase 3 scraped Vanilla Changes (True Melee, Enemy DR, Buff Changes, Armor Changes)
    phase3_path = RAW_DIR / "phase3-scraped.json"
    phase3 = json.loads(phase3_path.read_text(encoding="utf-8")) if phase3_path.is_file() else {}

    # Tag Vanilla True Melee weapons (st.trueMelee = 1)
    for tm_name in phase3.get("trueMeleeVanilla") or []:
        it = items_by_lower.get(tm_name.lower())
        if it and it["id"] < 10000 and it.get("cat") == "weapons":
            it.setdefault("st", {})["trueMelee"] = 1

    # Apply missing Vanilla armor reworks & replace generic placeholder stubs
    extra_armor_reworks = {
        "Copper armor": "Calamity: +2 flat damage to all attacks.",
        "Tin armor": "Calamity: +10% critical strike chance.",
        "Iron armor": "Calamity: 1.5× knockback.",
        "Silver armor": "Calamity: Heal 10 HP over 2s after taking a ≥20 damage hit.",
        "Tungsten armor": "Calamity: +50% grappling hook pull & retract speed.",
        "Cobalt armor": "Calamity: Speed-scaling +10% damage & crit.",
        "Mythril armor": "Calamity: Spawns homing flares on critical hits.",
        "Adamantite armor": "Calamity: Converts 25% DR into crit & ramping +10 DEF.",
        "Ancient Cobalt armor": "Calamity: Rebalanced magic stats & mana cost reduction.",
        "Ancient Shadow armor": "Calamity: Same Calamity rework as Shadow armor.",
        "Forbidden armor": "Calamity: No summon penalty while wielding magic weapons.",
        "Hallowed armor": "Calamity: Holy Protection cooldown nerfed 30s → 6s/10s shared dodge CD.",
        "Jungle armor": "Calamity: Rebalanced magic damage/crit/mana cost.",
        "Mining armor": "Calamity: +25% chance to drop extra ore when mining.",
        "Molten armor": "Calamity: 7% melee + 10% true melee dmg; fire/lava immunity.",
        "Necro armor": "Calamity: Survives fatal damage once every 10s.",
        "Obsidian armor": "Calamity: Grants fire/lava immunity.",
        "Pink Snow armor": "Calamity: 1.5× cold debuff damage + Chilled/Frozen/Frostburn immunity.",
        "Snow armor": "Calamity: 1.5× cold debuff damage + Chilled/Frozen/Frostburn immunity.",
        "Rain armor": "Calamity: +24% jump speed, auto-jump, damaging puddle splash.",
        "Shroomite armor": "Calamity: Breastplate nerfed 13% → 8% ranged damage/crit.",
        "Stardust armor": "Calamity: 2× Stardust Guardian attack speed.",
        "Titanium armor": "Calamity: Mask melee speed buffed +9% → +14%.",
    }
    for sname, line in extra_armor_reworks.items():
        if sname in armor_sets:
            aset = armor_sets[sname]
            aset["mod"] = "modified"
            bonuses = [b for b in (aset.get("bonus") or []) if "gains a new Calamity set bonus" not in b and "Gains universal extra set bonus" not in b]
            tagged = f"[Calamity] {line.replace('Calamity: ', '')}"
            if tagged not in bonuses:
                bonuses.append(tagged)
            aset["bonus"] = bonuses

    # Apply 22 Vanity custom colors (supporting both individual items AND armor set names like "Demonshade armor")
    for target_name, color_val in VANITY_CUSTOM_COLORS.items():
        it = items_by_lower.get(target_name.lower())
        if it:
            it["customColor"] = color_val
        elif target_name in armor_sets:
            for pname in armor_sets[target_name].get("pieces", []):
                pit = items_by_lower.get(pname.lower())
                if pit:
                    pit["customColor"] = color_val

    # -----------------------------------------------------------------------
    # 4. Curated Vanilla Item Overrides (124 items) + Calamity Shimmer + Fallbacks
    # -----------------------------------------------------------------------
    for item_name, ov_spec in VANILLA_ITEM_OVERRIDES.items():
        it = items_by_lower.get(item_name.lower())
        if not it or it["id"] >= 10000:
            continue
        it["mod"] = "modified"
        it["wiki"] = "both"
        if not it.get("calWikiPage"):
            if item_name.lower() in native_cal_pages_lower and item_name in ("Fairy Boots", "Flame Waker Boots", "Hellfire Treads"):
                it["calWikiPage"] = native_cal_pages_lower[item_name.lower()]
            elif ov_spec.get("modifiedRecs") or ov_spec.get("addedRecs"):
                it["calWikiPage"] = "Vanilla_item_recipes"
            else:
                it["calWikiPage"] = "Vanilla_changes"

        # Synthesize concise summary if omitted in VANILLA_ITEM_OVERRIDES
        synth_parts = []
        for s_item in (ov_spec.get("addedDrops") or []) + (ov_spec.get("statChanges") or []) + (ov_spec.get("modifiedRecs") or []) + (ov_spec.get("addedRecs") or []):
            if isinstance(s_item, str) and s_item.strip():
                synth_parts.append(s_item.strip())
            elif isinstance(s_item, dict) and s_item.get("label"):
                synth_parts.append(f"{s_item['label']}: {s_item.get('vanilla')} → {s_item.get('calamity')}")
        default_sum = "; ".join(synth_parts[:2]) if synth_parts else "Rebalanced in Calamity Mod"

        ov = it.setdefault("calOverrides", {"summary": ov_spec.get("summary") or default_sum})
        if ov_spec.get("summary"):
            ov["summary"] = ov_spec["summary"]
        elif ov.get("summary") == "Modified by Calamity Mod" and synth_parts:
            ov["summary"] = default_sum

        # Wire addedDrops into calOverrides.addedDrops AND notes
        if ov_spec.get("addedDrops"):
            ad_dest = ov.setdefault("addedDrops", [])
            notes_dest = ov.setdefault("notes", [])
            for ad in ov_spec["addedDrops"]:
                if ad and ad not in ad_dest:
                    ad_dest.append(ad)
                if isinstance(ad, str) and ad not in notes_dest:
                    notes_dest.append(ad)

        # Normalize statChanges into structured objects if given as strings
        raw_sc = ov_spec.get("statChanges") or []
        if raw_sc:
            sc_list = ov.setdefault("statChanges", [])
            existing_labels = {(x.get("label"), str(x.get("calamity"))) for x in sc_list if isinstance(x, dict)}
            for entry in raw_sc:
                if isinstance(entry, dict):
                    key = (entry.get("label"), str(entry.get("calamity")))
                    if key not in existing_labels:
                        sc_list.append(entry)
                        existing_labels.add(key)
                elif isinstance(entry, str):
                    # Parse "Label: Vanilla → Calamity" or append as note
                    m = re.match(r"^([^:]+):\s*(.+?)\s*(?:→|->)\s*(.+)$", entry)
                    if m:
                        obj = {"field": "other", "label": m.group(1).strip(), "vanilla": m.group(2).strip(), "calamity": m.group(3).strip()}
                        key = (obj["label"], str(obj["calamity"]))
                        if key not in existing_labels:
                            sc_list.append(obj)
                            existing_labels.add(key)
                    else:
                        notes = ov.setdefault("notes", [])
                        if entry not in notes:
                            notes.append(entry)

        for field_k in ("fxAdded", "fxRemoved", "shimmerChanges", "notes"):
            vals = ov_spec.get(field_k) or []
            if vals:
                dest = ov.setdefault(field_k, [])
                for v in vals:
                    if v not in dest:
                        dest.append(v)

        for v_rec_note in (ov_spec.get("modifiedRecs") or []) + (ov_spec.get("addedRecs") or []):
            if isinstance(v_rec_note, str):
                notes = ov.setdefault("notes", [])
                if v_rec_note not in notes:
                    notes.append(v_rec_note)

    # Apply Shimmer decraft exceptions notes onto affected items
    for lock_str in SHIMMER_DECRAFT_EXCEPTIONS.get("progressionLocks", []):
        m = re.match(r"^([^(]+)", lock_str)
        if m:
            for part in m.group(1).split("/"):
                it = items_by_lower.get(part.strip().lower())
                if it and it["id"] < 10000:
                    ov = it.setdefault("calOverrides", {"summary": f"Shimmer lock: {lock_str}"})
                    it["mod"] = "modified"
                    it["wiki"] = "both"
                    it.setdefault("calWikiPage", "Vanilla_changes")
                    sc = ov.setdefault("shimmerChanges", [])
                    if lock_str not in sc:
                        sc.append(lock_str)

    # Apply Special Acquisition Fallbacks (10 structured categories — NEVER copy <...> placeholder templates!)
    for cat_key, fb in SPECIAL_ACQUISITION_FALLBACKS.items():
        if not isinstance(fb, dict):
            continue
        if isinstance(fb.get("items"), dict):
            for iname, desc in fb["items"].items():
                it = items_by_lower.get(iname.lower())
                if it and isinstance(desc, str) and desc.strip() and not RE_ANGLE_PLACEHOLDER.search(desc):
                    srcs = it.setdefault("src", [])
                    if desc not in srcs:
                        srcs.append(desc)
        elif isinstance(fb.get("items"), list):
            tmpl = fb.get("template", "")
            if isinstance(tmpl, str) and tmpl.strip() and not RE_ANGLE_PLACEHOLDER.search(tmpl):
                for iname in fb["items"]:
                    if isinstance(iname, str):
                        it = items_by_lower.get(iname.lower())
                        has_any_src = bool(
                            it and (
                                it.get("rec")
                                or (it.get("buy") and (it["buy"].get("cost") or it["buy"].get("npcs")))
                                or it.get("drops")
                                or it.get("loot")
                                or it.get("src")
                            )
                        )
                        if it and not has_any_src:
                            it["src"] = [tmpl]
        for list_k, label in (("layer2Items", "Found in Abyss Layer 2 Ancient Treasure Chests (requires Shadow Key)."), ("layer4Items", "Found in Abyss Layer 4 Void Chest (post-Polterghast).")):
            for iname in fb.get(list_k, []) or []:
                it = items_by_lower.get(iname.lower())
                if it:
                    srcs = it.setdefault("src", [])
                    if label not in srcs:
                        srcs.append(label)

    # -----------------------------------------------------------------------
    # 5. Unified 69 Bosses (34 Vanilla with overrides + 35 Calamity)
    # -----------------------------------------------------------------------
    bosses_out: list[dict] = []
    for vb in merged.get("bosses", []):
        b = copy.deepcopy(vb)
        if b["name"] == "Eater of Worlds" and isinstance(b.get("hp"), str) and b["hp"].startswith("7,500"):
            b["hp"] = b["hp"].replace("7,500", "10,050", 1)
        ov = VANILLA_BOSS_OVERRIDES.get(b["name"])
        if ov:
            if ov.get("order") is not None:
                b["order"] = ov["order"]
            if ov.get("bcValue") is not None:
                b["bcValue"] = ov["bcValue"]
            elif b["name"] == "Mothron":
                b.pop("bcValue", None)
            if ov.get("loreItem"):
                li_raw = ov["loreItem"]
                li_list = li_raw if isinstance(li_raw, list) else [li_raw]
                resolved_lores = [items_by_lower[x.lower()]["name"] for x in li_list if isinstance(x, str) and x.lower() in items_by_lower]
                if resolved_lores:
                    b["loreItem"] = resolved_lores[0]
                    if len(resolved_lores) > 1:
                        b["loreItems"] = resolved_lores
            if ov.get("summonChange") and "non-consumable" in ov["summonChange"].lower():
                b["nonConsumableSummon"] = 1
            if ov.get("unlocks"):
                b["unlocks"] = ov["unlocks"]
            # Tag modified for bosses with Calamity changes
            if any(ov.get(k) for k in ("revAi", "deathAi", "addedDrops", "summonChange", "oreRework", "hpCal", "dr")):
                b["mod"] = "modified"
                b["wiki"] = "both"
                b["calWikiPage"] = native_cal_pages_lower.get(b["name"].lower(), "Vanilla_changes")
                ai_notes = []
                if ov.get("revAi"):
                    ai_notes.append(f"Revengeance: {ov['revAi']}")
                if ov.get("deathAi"):
                    ai_notes.append(f"Death: {ov['deathAi']}")
                if ov.get("summonChange"):
                    ai_notes.append(ov["summonChange"])
                if ov.get("oreRework"):
                    ai_notes.append(ov["oreRework"])
                b["calOverrides"] = {
                    "summary": ov.get("summary") or (ov.get("revAi") or ov.get("summonChange") or "Reworked in Calamity Mod"),
                    **({"hpCal": ov["hpCal"]} if ov.get("hpCal") else {}),
                    **({"dr": ov["dr"]} if ov.get("dr") else {}),
                    **({"unlockChanges": ov["unlockChanges"]} if ov.get("unlockChanges") else {}),
                    **({"aiNotes": ai_notes} if ai_notes else {}),
                    **({"addedDrops": ov["addedDrops"]} if ov.get("addedDrops") else {}),
                }
        bosses_out.append(b)

    # Build Cargo lookup maps for DebuffResistances, Immunities, NpcDebuffs, ItemImmunities
    res_by_npc = {}
    for row in scraped_meta.get("debuffResistances", []):
        nm = (row.get("Npc") or "").strip()
        if nm:
            vals = {
                k.lower(): (row.get(k) or "").strip()
                for k in ("Cold", "Water", "Sickness", "Electricity", "Heat")
                if (row.get(k) or "").strip()
            }
            if vals:
                res_by_npc[nm.lower()] = vals

    imm_by_npc: dict[str, list[str]] = {}
    for row in scraped_meta.get("immunities", []):
        nm = (row.get("Npc") or "").strip()
        deb_raw = (row.get("Debuffs") or "").strip()
        if not nm or not deb_raw:
            continue
        lst = imm_by_npc.setdefault(nm.lower(), [])
        for d in re.split(r"[,^;]+", deb_raw):
            dn = d.strip()
            if dn and dn not in lst:
                lst.append(dn)

    npc_debuffs_by_npc: dict[str, list[dict]] = {}
    for row in scraped_meta.get("npcDebuffs", []):
        nm = (row.get("Npc") or "").strip()
        deb = (row.get("Debuff") or "").strip()
        if not nm or not deb:
            continue
        lst = npc_debuffs_by_npc.setdefault(nm.lower(), [])
        entry_d = {
            "debuff": deb,
            "chance": (row.get("Chance") or "").strip(),
            "duration": (row.get("Duration") or "").strip(),
        }
        if entry_d not in lst:
            lst.append(entry_d)

    # Wire ItemImmunities Cargo onto matching items
    for row in scraped_meta.get("itemImmunities", []):
        iname = (row.get("Item") or "").strip()
        deb = (row.get("Debuff") or "").strip()
        if not iname or not deb:
            continue
        it = items_by_lower.get(iname.lower())
        if it:
            imm_l = it.setdefault("st", {}).setdefault("immunities", [])
            if deb not in imm_l:
                imm_l.append(deb)

    def _attach_npc_cargo(entity: dict, name_candidates: list[str]) -> None:
        # Split boss resistances collision: list -> weaponResistances, dict -> debuffResistances
        cur_r = entity.get("resistances")
        if isinstance(cur_r, list):
            if cur_r:
                entity["weaponResistances"] = cur_r
            entity.pop("resistances", None)
        elif isinstance(cur_r, dict):
            if cur_r:
                entity["debuffResistances"] = cur_r
            entity.pop("resistances", None)

        if not entity.get("debuffResistances"):
            for cand in name_candidates:
                if cand.lower() in res_by_npc:
                    entity["debuffResistances"] = res_by_npc[cand.lower()]
                    break
        merged_imm: list[str] = []
        for cand in name_candidates:
            for d in imm_by_npc.get(cand.lower(), []):
                if d not in merged_imm:
                    merged_imm.append(d)
        if merged_imm:
            entity["immunities"] = merged_imm
        merged_debs: list[dict] = []
        for cand in name_candidates:
            for d in npc_debuffs_by_npc.get(cand.lower(), []):
                if d not in merged_debs:
                    merged_debs.append(d)
        if merged_debs:
            entity["npcDebuffs"] = merged_debs

    # Wire Cargo onto all Vanilla bosses too
    for b in bosses_out:
        cands = [b["name"]]
        for p in b.get("parts") or []:
            if isinstance(p, dict) and p.get("name"):
                cands.append(p["name"])
        if b["name"] == "The Slime God":
            cands.extend(["Crimulan Paladin", "Ebonian Paladin", "Slime God Core"])
        elif b["name"] == "Leviathan and Anahita":
            cands.extend(["The Leviathan", "Anahita"])
        elif b["name"] == "The Twins":
            cands.extend(["Retinazer", "Spazmatism"])
        elif b["name"] == "Exo Mechs":
            cands.extend(["XF-09 Ares", "XS-01 Artemis", "XS-03 Apollo", "XM-05 Thanatos"])
        _attach_npc_cargo(b, cands)

    for cb in CALAMITY_BOSSES:
        b = copy.deepcopy(cb)
        b["mod"] = "calamity"
        raw_img = b.get("img", "")
        b["imgSrc"] = resolve_img_src(raw_img, "c")
        b["wiki"] = "c"
        b["img"] = resolve_confirmed_img(raw_img, b["name"], confirmed_imgs)
        cands = [b["name"]]
        for p in b.get("parts") or []:
            if isinstance(p, dict) and p.get("name"):
                cands.append(p["name"])
        if b["name"] == "The Slime God":
            cands.extend(["Crimulan Paladin", "Ebonian Paladin", "Slime God Core"])
        elif b["name"] == "Leviathan and Anahita":
            cands.extend(["The Leviathan", "Anahita"])
        elif b["name"] == "Exo Mechs":
            cands.extend(["XF-09 Ares", "XS-01 Artemis", "XS-03 Apollo", "XM-05 Thanatos"])
        _attach_npc_cargo(b, cands)
        # Validate/normalize summonItems, bag, loreItem exact casing against items_by_lower
        valid_summons = []
        for s in b.get("summonItems") or []:
            if s.lower() in items_by_lower:
                valid_summons.append(items_by_lower[s.lower()]["name"])
        b["summonItems"] = valid_summons
        if b.get("bag"):
            bag_name = b["bag"]
            bag_it = items_by_lower.get(bag_name.lower())
            if not bag_it:
                bag_it = allocate_calamity_item(
                    bag_name,
                    id_map,
                    items_by_lower,
                    confirmed_imgs,
                    cat="misc",
                    r=-12,
                    hm=b.get("hm", 0),
                    wiki_page="Treasure_Bag",
                    fx=[f"Right-click to open Expert/Revengeance/Master/Death loot from {b['name']}."],
                    src=[f"Dropped by {b['name']} in Expert, Revengeance, Master, or Death Mode (100%)."],
                )
            drops_list = bag_it.setdefault("drops", [])
            if not any(d.get("src") == b["name"] for d in drops_list):
                drops_list.append({"src": b["name"], "rate": "100%", "qty": "1", "mode": "Expert", "cal": 1})
            b["bag"] = bag_it["name"]
        if b.get("loreItem"):
            li_raw = b["loreItem"]
            li_list = li_raw if isinstance(li_raw, list) else [li_raw]
            resolved_lores = [items_by_lower[x.lower()]["name"] for x in li_list if isinstance(x, str) and x.lower() in items_by_lower]
            if resolved_lores:
                b["loreItem"] = resolved_lores[0]
                if len(resolved_lores) > 1:
                    b["loreItems"] = resolved_lores
            else:
                b.pop("loreItem", None)
        bosses_out.append(b)

    # Add Mechdusa (Vanilla Get fixed boi secret boss)
    if VANILLA_MECHDUSA_BOSS["name"].lower() not in {b["name"].lower() for b in bosses_out}:
        bosses_out.append(copy.deepcopy(VANILLA_MECHDUSA_BOSS))

    bosses_out.sort(key=lambda x: (x.get("order", 999), x["name"].lower()))

    # -----------------------------------------------------------------------
    # 6. Town NPCs & Pets (39 Vanilla + 6 Calamity = 45; NO Drunk Princess!)
    # -----------------------------------------------------------------------
    npcs_out: list[dict] = []
    for vn in merged.get("npcs", []):
        n = copy.deepcopy(vn)
        add = VANILLA_NPC_ADDITIONS.get(n["name"])
        if add:
            n["mod"] = "modified"
            n["wiki"] = "both"
            n["calWikiPage"] = "Town_NPCs"
            if add.get("calShopAdditions"):
                n["calShopAdditions"] = add["calShopAdditions"]
                # Also wire added shop items onto the actual items!
                for shop_item in add["calShopAdditions"]:
                    iname = shop_item.get("item", "")
                    it = items_by_lower.get(iname.lower())
                    if it:
                        buy = it.setdefault("buy", {})
                        npc_list = buy.setdefault("npcs", [])
                        if n["name"] not in npc_list:
                            npc_list.append(n["name"])
                        if not buy.get("cost") and shop_item.get("price"):
                            buy["cost"] = shop_item["price"]
                        if not buy.get("copper") and shop_item.get("copper"):
                            buy["copper"] = shop_item["copper"]
                        if shop_item.get("cond") and not buy.get("cond"):
                            buy["cond"] = shop_item["cond"]
            svc_updates = add.get("serviceUpdates") or add.get("serviceChanges") or []
            if svc_updates:
                svcs = n.setdefault("services", [])
                for sc in svc_updates:
                    tagged = sc if sc.startswith("[Calamity]") else f"[Calamity] {sc}"
                    if tagged not in svcs:
                        svcs.append(tagged)
                n["calServiceUpdates"] = list(svc_updates)
            if add.get("calBiomePrefs"):
                n["calBiomePrefs"] = add["calBiomePrefs"]
        npcs_out.append(n)

    for cn in CALAMITY_NPCS:
        if cn["name"].lower() in BLACKLIST_LOWER:
            continue
        n = copy.deepcopy(cn)
        n["mod"] = "calamity"
        n["imgSrc"] = "c"
        n["wiki"] = "c"
        n["img"] = resolve_confirmed_img(n.get("img", ""), n["name"], confirmed_imgs)
        # Ensure items in Calamity NPC shop have buy metadata
        for shop_item in n.get("shop", []) or []:
            iname = shop_item.get("item", "")
            it = items_by_lower.get(iname.lower())
            if it:
                buy = it.setdefault("buy", {})
                npc_list = buy.setdefault("npcs", [])
                if n["name"] not in npc_list:
                    npc_list.append(n["name"])
                if shop_item.get("price") and not buy.get("cost"):
                    buy["cost"] = shop_item["price"]
                if shop_item.get("copper") and not buy.get("copper"):
                    buy["copper"] = shop_item["copper"]
                if shop_item.get("cond") and not buy.get("cond"):
                    buy["cond"] = shop_item["cond"]
        npcs_out.append(n)

    # Add Vanilla Old Man (Dungeon non-housed NPC)
    if VANILLA_OLD_MAN_NPC["name"].lower() not in {n["name"].lower() for n in npcs_out}:
        npcs_out.append(copy.deepcopy(VANILLA_OLD_MAN_NPC))

    npcs_out.sort(key=lambda x: (x.get("order", 999), x["name"].lower()))

    # -----------------------------------------------------------------------
    # 7. Events (19 Vanilla [14 upgraded] + 2 Calamity = 21)
    # -----------------------------------------------------------------------
    boss_name_by_lower = {b["name"].lower(): b["name"] for b in bosses_out}
    events_out: list[dict] = []
    # Only mark postDogBuff on the 3 events that actually receive Post-DoG scaling
    post_dog_events = {"Pumpkin Moon", "Frost Moon", "Solar Eclipse"}
    for ve in merged.get("events", []):
        ev = copy.deepcopy(ve)
        upg = VANILLA_EVENT_UPGRADES.get(ev["name"])
        if upg:
            ev["mod"] = "modified"
            ev["wiki"] = "both"
            ev["calWikiPage"] = "Events"
            is_post_dog = ev["name"] in post_dog_events
            ev["calOverrides"] = {
                "summary": upg.get("scaling") or (upg.get("calChanges") or ["Upgraded by Calamity Mod"])[0],
                **({"postDogBuff": upg["scaling"]} if (upg.get("scaling") and is_post_dog) else {}),
                **({"scaling": upg["scaling"]} if (upg.get("scaling") and not is_post_dog) else {}),
                **({"addedDrops": upg["extraLoot"]} if upg.get("extraLoot") else {}),
                **({"addedEnemies": upg["enemies"]} if upg.get("enemies") else {}),
                **({"calChanges": upg["calChanges"]} if upg.get("calChanges") else {}),
            }
        events_out.append(ev)

    for ce in CALAMITY_EVENTS:
        ev = copy.deepcopy(ce)
        ev["mod"] = "calamity"
        ev["imgSrc"] = "c"
        ev["wiki"] = "c"
        ev["img"] = resolve_confirmed_img(ev.get("img", ""), ev["name"], confirmed_imgs)
        # Validate summonItems and bosses references
        if ev.get("summonItems"):
            ev["summonItems"] = [items_by_lower[s.lower()]["name"] for s in ev["summonItems"] if s.lower() in items_by_lower]
        if ev.get("bosses"):
            ev["bosses"] = [boss_name_by_lower[bn.lower()] for bn in ev["bosses"] if bn.lower() in boss_name_by_lower]
        if ev["name"] == "Boss Rush":
            ev["bossRushTiers"] = BOSS_RUSH_TIERS
        events_out.append(ev)

    # Add missing Vanilla events (Thunderstorm, Starfall) + missing Calamity event summonItems + fix Frost Feather -> Ice Feather
    existing_ev_low = {e["name"].lower() for e in events_out}
    for mev in VANILLA_MISSING_EVENTS:
        if mev["name"].lower() not in existing_ev_low:
            events_out.append(copy.deepcopy(mev))
    cal_ev_summons = {
        "Martian Madness": ["Martian Distress Remote"],
        "Sandstorm": ["Arid Artifact", "Sandstorm's Core"],
        "Rain & Blizzard": ["Torrential Tear"],
        "Lantern Night": ["Lantern Center"],
    }
    for ev in events_out:
        if ev["name"] in cal_ev_summons:
            cur_s = ev.setdefault("summonItems", [])
            for sn in cal_ev_summons[ev["name"]]:
                if sn.lower() in items_by_lower and items_by_lower[sn.lower()]["name"] not in cur_s:
                    cur_s.append(items_by_lower[sn.lower()]["name"])
        if ev.get("extraLootItems"):
            ev["extraLootItems"] = ["Ice Feather" if x == "Frost Feather" else x for x in ev["extraLootItems"]]

    events_out.sort(key=lambda x: (x.get("order", 999), x["name"].lower()))

    # -----------------------------------------------------------------------
    # 8. Biomes, Structures, 6 Bio-center Labs & 11 World Shrines
    # -----------------------------------------------------------------------
    biomes_out: list[dict] = copy.deepcopy(merged.get("biomes") or [])
    biome_seen = {b["name"].lower() for b in biomes_out}
    for cb in CALAMITY_BIOMES:
        if cb["name"].lower() in BLACKLIST_LOWER or cb["name"].lower() in biome_seen:
            continue
        b = copy.deepcopy(cb)
        b["mod"] = "calamity"
        raw_img = b.get("img", "")
        b["imgSrc"] = resolve_img_src(raw_img, "c")
        b["wiki"] = "c"
        b["img"] = resolve_confirmed_img(raw_img, b["name"], confirmed_imgs)
        biome_seen.add(b["name"].lower())
        biomes_out.append(b)
    # Add Astral Chest note to Dungeon biome
    for bm in biomes_out:
        if bm["name"] == "Dungeon":
            notes_str = bm.get("notes") or ""
            if "Astral Chest" not in notes_str:
                bm["notes"] = (notes_str + " Also houses the Astral Chest (7th Biome Chest, unlocked post-Astrum Aureus).").strip()
            chests_l = bm.get("chests")
            if isinstance(chests_l, list) and not any("Astral Chest" in str(c) for c in chests_l):
                chests_l.append("Astral Chest (post-Astrum Aureus: Heavenfallen Stardisk, Starblight Soot, Aureus Cell, Zerg/Zen Potions)")
    biomes_out.sort(key=lambda x: (x.get("order", 999), x["name"].lower()))

    # -----------------------------------------------------------------------
    # 9. Bestiary Enemies (Vanilla 359 + Calamity scraped + Curated overrides)
    # -----------------------------------------------------------------------
    enemies_out: list[dict] = [
        copy.deepcopy(e) for e in (merged.get("enemies") or []) if e["name"].lower() not in BLACKLIST_LOWER
    ]
    enemy_by_lower = {e["name"].lower(): e for e in enemies_out}
    next_enemy_order = max((e.get("order", 0) for e in enemies_out), default=1000) + 1
    for ce in CALAMITY_CURATED_ENEMIES:
        low = ce["name"].lower()
        if low in BLACKLIST_LOWER:
            continue
        c_copy = copy.deepcopy(ce)
        c_copy["mod"] = "calamity"
        c_copy["imgSrc"] = "c"
        c_copy["wiki"] = "c"
        c_copy["img"] = resolve_confirmed_img(c_copy.get("img", ""), c_copy["name"], confirmed_imgs)
        if low in enemy_by_lower:
            # Overlay curated high-accuracy stats/notes onto scraped entry
            existing = enemy_by_lower[low]
            for k, v in c_copy.items():
                if v not in (None, "", []):
                    existing[k] = v
        else:
            c_copy.setdefault("order", next_enemy_order)
            next_enemy_order += 1
            enemies_out.append(c_copy)
            enemy_by_lower[low] = c_copy

    # Add 54 missing Vanilla 1.4.4.9 Bestiary enemies & critters
    for ve in VANILLA_MISSING_ENEMIES_1449:
        vlow = ve["name"].lower()
        if vlow in enemy_by_lower:
            continue
        v_copy = copy.deepcopy(ve)
        v_copy["mod"] = "vanilla"
        v_copy["imgSrc"] = "v"
        v_copy["wiki"] = "v"
        v_copy["order"] = next_enemy_order
        next_enemy_order += 1
        enemies_out.append(v_copy)
        enemy_by_lower[vlow] = v_copy

    # Fix any enemy sprite fallbacks (e.g., Indignant_Soul_Seeker.png -> Soul_Seeker_(Supreme).png) & wire Cargo data
    for e in enemies_out:
        if e.get("imgSrc") == "c" and e.get("img"):
            e["img"] = resolve_confirmed_img(e["img"], e["name"], confirmed_imgs)
        el = e["name"].lower()
        if el in res_by_npc:
            e["debuffResistances"] = res_by_npc[el]
        if el in imm_by_npc:
            e["immunities"] = imm_by_npc[el]
        if el in npc_debuffs_by_npc:
            e["npcDebuffs"] = npc_debuffs_by_npc[el]
    # Attach Damage reduction/Vanilla NPCs onto matching Vanilla enemies
    enemy_dr_map = {k.lower(): v for k, v in (phase3.get("enemyDr") or {}).items()}
    for e in enemies_out:
        if e.get("mod") == "vanilla" and e["name"].lower() in enemy_dr_map:
            e["dr"] = enemy_dr_map[e["name"].lower()]
            e["mod"] = "modified"
            e["wiki"] = "both"
            e["calWikiPage"] = "Vanilla_changes"
    # -----------------------------------------------------------------------
    modifiers_out: list[dict] = []
    mod_seen: set[str] = set()
    for vm in merged.get("modifiers", []):
        m = copy.deepcopy(vm)
        if m["name"].lower() in REMOVED_MODIFIERS_LOWER:
            continue
        rw = VANILLA_MODIFIER_REWORKS.get(m["name"]) if m.get("pool") == "accessory" else None
        if rw:
            m["mod"] = "modified"
            if rw.get("tier") is not None:
                m["tier"] = rw["tier"]
            if rw.get("val"):
                m["val"] = rw["val"]
            if rw.get("stats"):
                m["stats"] = rw["stats"]
            if rw.get("reworkNote"):
                m["reworkNote"] = rw["reworkNote"]
            if rw.get("vanilla"):
                m["vanillaNote"] = rw["vanilla"]
            if rw.get("apScaling"):
                m["apScaling"] = rw["apScaling"]
        else:
            m["mod"] = "vanilla"
        modifiers_out.append(m)
        mod_seen.add((m["name"].lower(), m.get("pool", "")))

    for cm in CALAMITY_MODIFIERS:
        if cm["name"].lower() in REMOVED_MODIFIERS_LOWER:
            continue
        m = copy.deepcopy(cm)
        m["mod"] = norm_mod_tag(m.pop("sourceMod", None), "calamity")
        key = (m["name"].lower(), m.get("pool", ""))
        if key not in mod_seen:
            modifiers_out.append(m)
            mod_seen.add(key)

    # Ensure every Tinkerer Voucher exists as an item (or linkable entry)
    for v in TINKERER_VOUCHERS:
        vname = v["name"]
        it = items_by_lower.get(vname.lower())
        if it:
            buy = it.setdefault("buy", {})
            npcs_l = buy.setdefault("npcs", [])
            if "Shady Salesman" not in npcs_l:
                npcs_l.append("Shady Salesman")
            buy.setdefault("cost", v.get("price", "7g"))
            buy.setdefault("copper", v.get("copper", 70000))
            buy.setdefault("cond", v.get("unlock", "Post-Goblin Army"))

    # -----------------------------------------------------------------------
    # 11. Buffs, Debuffs, 3 Flasks, 23 Keg Alcohols, 4 Wizard Candles
    # -----------------------------------------------------------------------
    buffs_out: list[dict] = copy.deepcopy(merged.get("buffs") or [])
    buff_by_lower = {b["name"].lower(): b for b in buffs_out}
    next_buff_order = max((b.get("order", 0) for b in buffs_out), default=200) + 1

    # Apply 9 Vanilla Debuff Reworks
    for bname, rw in VANILLA_DEBUFF_REWORKS.items():
        vb = buff_by_lower.get(bname.lower())
        if not vb:
            continue
        vb["mod"] = "modified"
        vb["wiki"] = "both"
        vb["calWikiPage"] = native_cal_pages_lower.get(bname.lower(), bname.replace(" ", "_"))
        if rw.get("element"):
            vb["element"] = rw["element"]
        vb["calOverrides"] = {
            "summary": rw.get("reworkNote", f"Reworked by Calamity Mod ({bname})"),
            "vanillaEffect": rw.get("vanilla", vb.get("effect", "")),
            "calamityEffect": rw.get("reworkNote", ""),
        }
        if rw.get("reworkNote"):
            vb["shortEffect"] = rw["reworkNote"][:140]

    # Merge 95 curated Calamity Buffs/Debuffs/Flasks/Alcohols/Candles
    for cb in CALAMITY_BUFFS:
        low = cb["name"].lower()
        if low in BLACKLIST_LOWER:
            continue
        c_copy = copy.deepcopy(cb)
        mod_tag = norm_mod_tag(c_copy.pop("sourceMod", None), "calamity")
        c_copy["mod"] = mod_tag
        c_copy["imgSrc"] = c_copy.get("imgSrc") or "c"
        c_copy["wiki"] = c_copy.get("wiki") or "c"
        # Resolve sprite: explicit img -> linked item img -> <name>.png
        linked_item = c_copy.get("item")
        item_img = items_by_lower[linked_item.lower()]["img"] if linked_item and linked_item.lower() in items_by_lower else ""
        if not item_img and low in items_by_lower:
            item_img = items_by_lower[low]["img"]
        c_copy["img"] = resolve_confirmed_img(c_copy.get("img") or item_img, c_copy["name"], confirmed_imgs)

        # Ensure extraItems only contain valid canonical item names
        extra_items = []
        if linked_item and linked_item.lower() in items_by_lower:
            extra_items.append(items_by_lower[linked_item.lower()]["name"])
        elif low in items_by_lower:
            extra_items.append(items_by_lower[low]["name"])
        for ex in c_copy.get("extraItems") or []:
            if ex.lower() in items_by_lower and items_by_lower[ex.lower()]["name"] not in extra_items:
                extra_items.append(items_by_lower[ex.lower()]["name"])
        if extra_items:
            c_copy["extraItems"] = extra_items
        else:
            c_copy.pop("extraItems", None)

        if low in buff_by_lower:
            existing = buff_by_lower[low]
            existing["kind"] = c_copy.get("kind", existing.get("kind", "Buff"))
            if c_copy.get("element"):
                existing["element"] = c_copy["element"]
            if c_copy.get("hm") is not None:
                existing["hm"] = c_copy["hm"]
            if c_copy.get("shortEffect"):
                existing["shortEffect"] = c_copy["shortEffect"]
            if c_copy.get("effect"):
                existing["effect"] = c_copy["effect"]
            if c_copy.get("duration"):
                existing["duration"] = c_copy["duration"]
            if extra_items:
                ex_list = existing.setdefault("extraItems", [])
                for ex in extra_items:
                    if ex not in ex_list:
                        ex_list.append(ex)
            for k in ("npcVendor", "price", "station", "exclusiveGroup"):
                if c_copy.get(k):
                    existing[k] = c_copy[k]
        else:
            c_copy.setdefault("order", next_buff_order)
            next_buff_order += 1
            c_copy.setdefault("hm", 0)
            c_copy.setdefault("shortEffect", c_copy.get("effect") or f"Calamity {c_copy.get('kind', 'Buff')}: {c_copy['name']}")
            c_copy.setdefault("effect", c_copy["shortEffect"])
            c_copy.setdefault("duration", "Varies")
            c_copy.setdefault("stacking", "")
            c_copy.setdefault("bossImmunities", [])
            buffs_out.append(c_copy)
            buff_by_lower[low] = c_copy

    # Add 9 missing Vanilla 1.4.4.9 non-mount/pet buffs & debuffs
    for vb in VANILLA_MISSING_BUFFS_1449:
        vlow = vb["name"].lower()
        if vlow in buff_by_lower:
            continue
        b_obj = copy.deepcopy(vb)
        b_obj["mod"] = "vanilla"
        b_obj["imgSrc"] = "v"
        b_obj["wiki"] = "v"
        b_obj["order"] = next_buff_order
        next_buff_order += 1
        b_obj.setdefault("duration", "Varies")
        b_obj.setdefault("stacking", "")
        b_obj.setdefault("bossImmunities", [])
        buffs_out.append(b_obj)
        buff_by_lower[vlow] = b_obj

    # Populate Vanilla Buff Changes from Buffs#Vanilla Buff Changes (+ Holy Protection & Mighty Wind)
    vanilla_buff_changes_curated = {
        "Archery": "Nerfed: +10% → +5% bow damage & arrow speed.",
        "Beetle Endurance": "Reworked: 15/30/45% → 10/20/30% additive DR.",
        "Beetle Might": "Adjusted melee speed bonus (5/10/15%).",
        "Biome Sight": "Now also highlights Astral Infection blocks.",
        "Clairvoyance": "Nerfed: +5% → +3% magic damage, no crit bonus.",
        "Damage Nebula": "Halved to 7.5% / 15% / 22.5% damage.",
        "Exquisitely Stuffed": "No melee speed; +40%→+10% move speed, +15%→+10% mining speed.",
        "Lucky": "Shows Luck tier icons.",
        "Magic Power": "Nerfed: +20% → +10% magic damage.",
        "Mining": "Nerfed: +25% → +15% mining speed.",
        "Plenty Satisfied": "No melee speed; +30%→+7.5% move speed, +10%→+7.5% mining speed.",
        "Sugar Rush": "Nerfed: +20% → +10% movement & mining speed.",
        "Swiftness": "Nerfed: +25% → +15% movement speed.",
        "Weapon Imbue: Confetti": "Affects all projectile types.",
        "Well Fed": "No melee speed; +20%→+5% move speed, +5% mining.",
        "Holy Protection": "Dodge cooldown reworked (30s → 6s/10s shared dodge CD).",
        "Mighty Wind": "Disabled during boss fights.",
    }
    for bc in phase3.get("buffChanges") or []:
        bn = bc.get("buff", "")
        if bn and bn not in vanilla_buff_changes_curated:
            vanilla_buff_changes_curated[bn] = bc.get("changes", "Modified by Calamity Mod.")
    for bname, note in vanilla_buff_changes_curated.items():
        vb = buff_by_lower.get(bname.lower())
        if vb and vb.get("mod") == "vanilla":
            vb["mod"] = "modified"
            vb["wiki"] = "both"
            vb["calWikiPage"] = "Buffs"
            vb.setdefault("calOverrides", {
                "summary": note,
                "vanillaEffect": vb.get("effect") or vb.get("shortEffect") or "",
                "calamityEffect": note,
            })

    # Populate real individual upside/downside effects for all 23 Calamity Alcohol buffs from item tooltips
    for bf in buffs_out:
        if bf.get("kind") == "Alcohol":
            alc_it = items_by_lower.get(bf["name"].lower())
            if not alc_it and bf.get("extraItems"):
                alc_it = items_by_lower.get(bf["extraItems"][0].lower())
            if alc_it and alc_it.get("fx"):
                lines = [ln for ln in alc_it["fx"] if "might not end well with your liver" not in ln.lower()]
                if lines:
                    eff_txt = " · ".join(lines)
                    bf["shortEffect"] = eff_txt[:140]
                    bf["effect"] = eff_txt

    # Normalize ALL Calamity buff sprites (including those inherited from calamity-merged.json like Tesla -> Tesla's_Amulet.png)
    for bf in buffs_out:
        if bf.get("imgSrc") == "c" and bf.get("img"):
            raw_bimg = bf["img"]
            bf["imgSrc"] = resolve_img_src(raw_bimg, "c")
            bf["img"] = resolve_confirmed_img(raw_bimg, bf["name"], confirmed_imgs)

    # -----------------------------------------------------------------------
    # 12. Fishing Guide (13 Vanilla + 4 Calamity = 17 crate pairs / 34 crates + 9 accs)
    # -----------------------------------------------------------------------
    fishing_guide = copy.deepcopy(merged.get("fishingGuide") or {})
    v_pairs = list(fishing_guide.get("cratePairs") or [])
    for cp in v_pairs:
        cp.setdefault("mod", "vanilla")
    c_pairs = copy.deepcopy(CALAMITY_FISHING.get("cratePairs") or [])
    existing_pair_biomes = {p.get("biome", "").lower() for p in v_pairs}
    for cp in c_pairs:
        if cp.get("biome", "").lower() not in existing_pair_biomes:
            # Verify crate names match items_by_lower casing
            for ck in ("pre", "hm"):
                cname = cp.get(ck, "")
                if cname and cname.lower() in items_by_lower:
                    cp[ck] = items_by_lower[cname.lower()]["name"]
            v_pairs.append(cp)
    fishing_guide["cratePairs"] = v_pairs
    for fk in ("augmentedVanillaCrates", "fishingAccessories", "fishingPoles", "bait", "questFish", "biomeCatches", "gearCatches", "anglerRework"):
        if fk in CALAMITY_FISHING:
            fishing_guide[fk] = copy.deepcopy(CALAMITY_FISHING[fk])
    if "anglerRework" in fishing_guide and fishing_guide["anglerRework"].get("milestones"):
        fishing_guide["anglerMilestones"] = [
            {"quests": m["quests"], "reward": m["reward"], "note": m.get("note", "Guaranteed (Calamity rework)")}
            for m in fishing_guide["anglerRework"]["milestones"]
        ]

    # -----------------------------------------------------------------------
    # 13. Mobility (Wings + Tracers + Vanilla Wing Updates, Hooks, Mounts)
    # -----------------------------------------------------------------------
    mobility = copy.deepcopy(merged.get("mobility") or {"wings": [], "hooks": [], "mounts": []})
    v_wing_updates = CALAMITY_MOBILITY.get("vanillaWingUpdates") or {}
    for w in mobility.get("wings", []):
        upd = v_wing_updates.get(w["name"])
        if upd:
            w["mod"] = "modified"
            if isinstance(upd, dict):
                w["calNote"] = upd.get("note") or upd.get("special") or str(upd)
                for wk, wv in upd.items():
                    if wk in ("time", "height", "hSpeed", "vMult", "hover", "tier", "hm"):
                        w[wk] = wv
            elif isinstance(upd, str):
                w["calNote"] = upd

    for sub in ("wings", "hooks", "mounts"):
        existing_names = {x["name"].lower() for x in mobility.get(sub, [])}
        for entry in CALAMITY_MOBILITY.get(sub, []):
            e = copy.deepcopy(entry)
            if e["name"].lower() in BLACKLIST_LOWER:
                continue
            # Canonicalize name casing against items or armorSets
            if e["name"].lower() in items_by_lower:
                e["name"] = items_by_lower[e["name"].lower()]["name"]
            e["mod"] = "calamity"
            e.setdefault("hm", 0)
            if e["name"].lower() not in existing_names:
                mobility.setdefault(sub, []).append(e)
                existing_names.add(e["name"].lower())

    # Add 6 missing Vanilla 1.4.4.9 dev wings + Calamity Flamsteed Ring mount
    wing_names_low = {w["name"].lower() for w in mobility.get("wings", [])}
    for dw in VANILLA_MISSING_DEV_WINGS:
        if dw["name"].lower() not in wing_names_low:
            mobility.setdefault("wings", []).append(copy.deepcopy(dw))
            wing_names_low.add(dw["name"].lower())
    mount_names_low = {m["name"].lower() for m in mobility.get("mounts", [])}
    if CALAMITY_FLAMSTEED_MOUNT["name"].lower() not in mount_names_low:
        fm = copy.deepcopy(CALAMITY_FLAMSTEED_MOUNT)
        fm["mod"] = "calamity"
        mobility.setdefault("mounts", []).append(fm)

    # -----------------------------------------------------------------------
    # 14. Guides (Merge 4 upgraded Vanilla guides + add 3 new Calamity guides)
    # -----------------------------------------------------------------------
    guides = copy.deepcopy(merged.get("guides") or {})
    for gk, gv in CALAMITY_GUIDES.items():
        if gk in guides and isinstance(guides[gk], dict) and isinstance(gv, dict):
            combined = copy.deepcopy(guides[gk])
            # Preserve vanilla oreLadder before overriding with 23-ore ladder
            if gk == "shimmer" and "oreLadder" in combined:
                combined["vanillaOreLadder"] = combined["oreLadder"]
            for sub_k, sub_v in gv.items():
                combined[sub_k] = copy.deepcopy(sub_v)
            guides[gk] = combined
        else:
            guides[gk] = copy.deepcopy(gv)
    # Also attach ORE_LADDER_23 explicitly on shimmer guide & patch stale vanilla guide contradictions
    if "shimmer" in guides and isinstance(guides["shimmer"], dict):
        guides["shimmer"].setdefault("oreLadder23", ORE_LADDER_23)
        guides["shimmer"].setdefault("calamityTransmutations", CALAMITY_SHIMMER)
        for rule in guides["shimmer"].get("rules") or []:
            if isinstance(rule, dict) and "Rod of Harmony" in rule.get("body", ""):
                rule["body"] = rule["body"].replace(
                    "Post-Moon Lord upgrades (Terraformer, Rod of Harmony, Bottomless Shimmer Bucket)",
                    "Post-Moon Lord upgrades (Terraformer, Bottomless Shimmer Bucket) and Post-SCal/Exo Mechs (Rod of Harmony)",
                )
    if "mechanics" in guides and isinstance(guides["mechanics"], dict):
        for f in guides["mechanics"].get("formulas") or []:
            if not isinstance(f, dict):
                continue
            b_txt = f.get("body", "")
            if "Ancient Chisel +25%" in b_txt:
                f["body"] = b_txt.replace("Ancient Chisel +25%", "Ancient Chisel +15% (Calamity)").replace("Mining Potion +25%", "Mining Potion +15% (Calamity)").replace("Slice of Cake +20%", "Slice of Cake +10% (Calamity)").replace("Exquisitely Stuffed +15%", "Exquisitely Stuffed +10% (Calamity)")
            elif "Ichor (-15 DEF)" in b_txt:
                f["body"] = b_txt.replace("Ichor (-15 DEF)", "Ichor (-10 DEF in Calamity)")
            elif "0.7s–3.7s" in b_txt:
                f["body"] = b_txt.replace("0.7s–3.7s", "0.07s–0.87s (4–52 ticks in Calamity)")
        for dr_step in guides["mechanics"].get("drOrder") or []:
            if isinstance(dr_step, dict) and "Beetle Endurance" in dr_step.get("detail", ""):
                dr_step["detail"] = "In Calamity, Beetle Endurance (10% / 20% / 30%) and Solar Shield (25%) feed into the hyperbolic DR formula additively rather than multiplicatively."
        for diff_row in guides["mechanics"].get("difficulties") or []:
            if isinstance(diff_row, dict) and diff_row.get("stat") == "Natural Life Regen":
                diff_row["expert"] = "100% (Calamity removes vanilla 50% penalty)"
                diff_row["master"] = "100% (Calamity removes vanilla 50% penalty)"

    # -----------------------------------------------------------------------
    # 15. Progression Grid (19 stages × 7 item cols + MAIN_BOSS_CHAIN)
    # -----------------------------------------------------------------------
    prog_grid = copy.deepcopy(PROGRESSION_GRID)
    armor_sets_by_lower = {k.lower(): k for k in armor_sets.keys()}
    for stg in prog_grid.get("stages", []):
        # Mirror label/rule aliases alongside title/sub for Phase B ergonomics
        stg.setdefault("label", stg.get("title", ""))
        stg.setdefault("rule", stg.get("sub", ""))
        # Normalize curated item/armor names to exact canonical casing
        cur = stg.get("curated") or {}
        for col, names in list(cur.items()):
            fixed = []
            for nm in names or []:
                low = nm.lower()
                if col == "Armor":
                    if low in armor_sets_by_lower:
                        fixed.append(armor_sets_by_lower[low])
                    elif low in items_by_lower:
                        fixed.append(items_by_lower[low]["name"])
                    else:
                        fixed.append(nm)
                else:
                    if low in items_by_lower:
                        fixed.append(items_by_lower[low]["name"])
                    else:
                        fixed.append(nm)
            cur[col] = fixed
    prog_grid["mainBossChain"] = list(MAIN_BOSS_CHAIN)

    # -----------------------------------------------------------------------
    # 16. Ensure 0 items lack all acquisition sources (smart Calamity source fallbacks)
    # -----------------------------------------------------------------------
    armor_station_by_set = {k: v.get("station", "Anvil") for k, v in armor_sets.items()}
    boss_names_for_match = [b["name"] for b in bosses_out]
    fallback_count = 0
    for it in items_by_lower.values():
        has_src = bool(
            it.get("rec")
            or (it.get("buy") and (it["buy"].get("cost") or it["buy"].get("npcs")))
            or it.get("drops")
            or it.get("loot")
            or it.get("src")
        )
        if has_src:
            continue
        fallback_count += 1
        name = it["name"]
        low = name.lower()
        wp = (it.get("wikiPage") or "").replace("_", " ")
        if it.get("lore"):
            it["src"] = ["Dropped by its corresponding boss on first defeat (or crafted from Trophy)."]
        elif name.startswith("Treasure Bag ("):
            bname = name[len("Treasure Bag (") : -1]
            it["src"] = [f"Dropped by {bname} in Expert, Revengeance, Master, or Death Mode (100%)."]
        elif name.endswith(" Relic"):
            bname = name[: -len(" Relic")]
            it["src"] = [f"Dropped by {bname} in Master or Revengeance+ Mode (100%)."]
        elif name.endswith(" Trophy"):
            bname = name[: -len(" Trophy")]
            it["src"] = [f"Dropped by {bname} (10% chance)."]
        elif name.endswith(" Mask"):
            bname = name[: -len(" Mask")]
            it["src"] = [f"Dropped by {bname} (14.29% chance)."]
        elif name.endswith(" Banner"):
            ename = name[: -len(" Banner")]
            it["src"] = [f"Awarded every 50 kills of {ename}."]
        elif name.startswith("Music Box ("):
            it["src"] = ["Recorded by equipping a blank Music Box while the corresponding Calamity soundtrack plays."]
        elif name.endswith(" Crate"):
            it["src"] = [f"Fished up in the corresponding Calamity biome ({wp or name})."]
        elif it.get("set") and it["set"] in armor_station_by_set:
            it["src"] = [f"Part of {it['set']}; crafted at {armor_station_by_set[it['set']]}."]
        elif "schematic" in low or "draedon's log" in low or "power cell" in low or "plating" in low or "circuitry" in low or "security" in low or "lab" in low:
            it["src"] = ["Found in Draedon's Arsenal Bio-center Labs / Security Chests."]
        elif name.endswith(" Ore") or name.endswith(" Crystal"):
            it["src"] = ["Mined naturally in its Calamity biome (or unlocked after its progression boss)."]
        elif any(k in low for k in ("wall", "brick", "block", "chair", "table", "door", "bed", "chest", "chandelier", "lamp", "lantern", "candelabra", "candle", "clock", "piano", "sink", "sofa", "bathtub", "bookcase", "dresser", "toilet", "platform", "work bench")):
            it["src"] = [f"Calamity building/furniture item found naturally in world structures or crafted ({wp or 'Calamity biome'})."]
        elif name == "The Codebreaker":
            it["src"] = ["Assembled from Codebreaker Base + Bio-center Lab Schematics / Decryption Computer / Long Ranged Sensor Array / Advanced Display / Voltage Regulation System."]
        elif name == "Abandoned Crate":
            it["src"] = ["Natural Abyss background object broken with a pickaxe (NOT a fished crate)."]
        elif any(k in low for k in ("fish", "trout", "shark", "ray", "eel", "crab", "bass", "snapper", "goby", "minnow", "perch", "flounder", "carp", "cod", "tuna", "clam", "oyster", "shrimp", "squid", "jellyfish")):
            it["src"] = ["Caught by fishing in Calamity biomes (Sunken Sea, Sulphurous Sea, Abyss, Brimstone Crag, or Astral Infection)."]
        elif "critter" in low or low in enemy_by_lower:
            it["src"] = ["Caught with a Bug Net in its native Calamity biome."]
        elif "painting" in low or "monolith" in low or "fountain" in low or "pylon" in low:
            it["src"] = [f"Calamity decorative/biome item obtained from biome chests, NPC vendors, or crafting ({wp or name})."]
        elif wp and wp != name:
            it["src"] = [f"Obtained via Calamity Mod ({wp})."]
        else:
            it["src"] = ["Obtained in Calamity Mod (world exploration, biome chests, fishing, or enemy/boss encounters)."]

    # Fix stale bare-integer lore src & The Codebreaker / Abandoned Crate src even if already populated
    for it in items_by_lower.values():
        if it["name"] == "The Codebreaker":
            it["src"] = ["Assembled from Codebreaker Base + Bio-center Lab Schematics / Decryption Computer / Long Ranged Sensor Array / Advanced Display / Voltage Regulation System."]
        elif it["name"] == "Abandoned Crate":
            it["src"] = ["Natural Abyss background object broken with a pickaxe (NOT a fished crate)."]
        elif it.get("lore") and it.get("src") and all(isinstance(s, str) and re.fullmatch(r"\d+", s.strip()) for s in it["src"]):
            boss_nm = it["name"].replace(" (Lore)", "")
            it["src"] = [f"Dropped by {boss_nm} on first defeat (or crafted from Trophy)."]

    # Prune orphaned Calamity IDs from id_map (removed/blacklisted/VCMM items) while preserving live IDs
    live_cal_names = {it["name"] for it in items_by_lower.values() if it["id"] >= 10000}
    id_map = {k: v for k, v in id_map.items() if k in live_cal_names}

    # Wire reverse-loot for Treasure Coffer (Calamitas) and missing Calamity grab bags
    for res_name, loot_entries in GRAB_BAG_REVERSE_LOOT.items():
        rit = items_by_lower.get(res_name.lower())
        if not rit:
            continue
        lst = rit.setdefault("loot", [])
        existing_sigs = {(x.get("src", "").lower(), x.get("rate", ""), x.get("qty", "")) for x in lst}
        for le in loot_entries:
            sig = (le["src"].lower(), le["rate"], le["qty"])
            if sig not in existing_sigs:
                lst.append(copy.deepcopy(le))
                existing_sigs.add(sig)

    # Expand Any Food Item dynamically from all food items in 1.4.4.9 + Calamity
    food_items = sorted({
        it["name"]
        for it in items_by_lower.values()
        if it.get("cat") in ("consumables", "potions") and (
            it.get("sub") == "fod"
            or any("well fed" in str(fx).lower() or "plenty satisfied" in str(fx).lower() or "exquisitely stuffed" in str(fx).lower() for fx in (it.get("fx") or []))
        )
    })
    if len(food_items) > len(any_groups.get("Any Food Item", [])):
        any_groups["Any Food Item"] = food_items

    # Save updated stable ID map
    ordered_id_map = {k: id_map[k] for k in sorted(id_map.keys(), key=lambda x: (id_map[x], x.lower()))}
    ID_MAP_PATH.write_text(json.dumps(ordered_id_map, ensure_ascii=False, indent=2), encoding="utf-8")

    # Sort final items alphabetically, then apply Pass 1 24-step taxonomy classification + 53-stub prune
    final_items = sorted(items_by_lower.values(), key=lambda x: x["name"].lower())
    final_items = classify_items(final_items, armor_sets, any_groups, guides, prune_stubs=True)
    final_items.sort(key=lambda x: x["name"].lower())

    # Expand Any Food Item AFTER classify_items assigns sub="fod"
    food_items = sorted({
        it["name"]
        for it in final_items
        if it.get("cat") == "consumables" and it.get("sub") == "fod"
    })
    if len(food_items) > len(any_groups.get("Any Food Item", [])):
        any_groups["Any Food Item"] = food_items

    # Compute accurate stats
    total_recipes = sum(len(it.get("rec") or []) for it in final_items)
    total_drops = sum(len(it.get("drops") or []) for it in final_items)
    vanilla_items_count = sum(1 for it in final_items if it["id"] < 10000)
    calamity_items_count = sum(1 for it in final_items if it["id"] >= 10000)
    modified_vanilla_count = sum(1 for it in final_items if it["mod"] == "modified")

    # Apply Phase 5 verified real enemy sprites & real buff/debuff icons
    sprite_ovr_path = SCRIPTS_DIR / "data_modules" / "sprite_overrides.json"
    if sprite_ovr_path.is_file():
        sovr = json.loads(sprite_ovr_path.read_text(encoding="utf-8"))
        ve_map = sovr.get("vanillaEnemySprites") or {}
        vb_map = sovr.get("vanillaBuffSprites") or {}
        cb_map = sovr.get("calamityBuffSprites") or {}
        for e in enemies_out:
            if e.get("imgSrc") == "v" and e["name"].lower() in ve_map:
                e["img"] = ve_map[e["name"].lower()]
        for bf in buffs_out:
            bl = bf["name"].lower()
            if bf.get("imgSrc") == "v" and bl in vb_map:
                bf["img"] = vb_map[bl]
            elif bf.get("imgSrc") == "c" and bl in cb_map:
                bf["img"] = cb_map[bl]

    # Assemble exact 21-key root contract (00-MASTER-BLUEPRINT.md §3.1)
    root_data = {
        "generatedAt": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "versions": {"terraria": "1.4.4.9", "calamity": "2.2.4"},
        "stats": {
            "items": len(final_items),
            "vanillaItems": vanilla_items_count,
            "calamityItems": calamity_items_count,
            "modifiedVanillaItems": modified_vanilla_count,
            "recipes": total_recipes,
            "drops": total_drops,
            "bosses": len(bosses_out),
            "npcs": len(npcs_out),
            "events": len(events_out),
            "biomes": len(biomes_out),
            "enemies": len(enemies_out),
            "buffs": len(buffs_out),
            "armorSets": len(armor_sets),
        },
        "anyGroups": any_groups,
        "armorSets": armor_sets,
        "bosses": bosses_out,
        "items": final_items,
        "npcs": npcs_out,
        "events": events_out,
        "bestModifiers": BEST_MODIFIERS_7,
        "modifiers": modifiers_out,
        "enchantments": ENCHANTMENTS,
        "reforgeTiers": REFORGE_TIERS,
        "tinkererVouchers": TINKERER_VOUCHERS,
        "buffs": buffs_out,
        "fishingGuide": fishing_guide,
        "biomes": biomes_out,
        "enemies": enemies_out,
        "mobility": mobility,
        "guides": guides,
        "progressionGrid": prog_grid,
    }

    assert len(root_data) == 21, f"Expected 21 top-level keys, got {len(root_data)}"

    # Write data/enemies.json & minified data/calamity-data.js
    (DATA_DIR / "enemies.json").write_text(
        json.dumps(enemies_out, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )
    js_str = "window.CALAMITY_DATA=" + json.dumps(root_data, ensure_ascii=False, separators=(",", ":")) + ";"
    js_path = DATA_DIR / "calamity-data.js"
    js_path.write_text(js_str, encoding="utf-8")

    mib = len(js_str.encode("utf-8")) / (1024 * 1024)
    print(
        f"[enrich_calamity] Wrote {js_path.name} ({mib:.2f} MiB, 21 keys) & enemies.json ({len(enemies_out)}): "
        f"items={len(final_items)} (v={vanilla_items_count}, c={calamity_items_count}, mod={modified_vanilla_count}, fallbackSrc={fallback_count}), "
        f"bosses={len(bosses_out)}, npcs={len(npcs_out)}, events={len(events_out)}, biomes={len(biomes_out)}, "
        f"buffs={len(buffs_out)}, armorSets={len(armor_sets)}, modifiers={len(modifiers_out)}, vouchers={len(TINKERER_VOUCHERS)}"
    )


if __name__ == "__main__":
    main()
