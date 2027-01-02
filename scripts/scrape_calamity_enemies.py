"""Step 3: Build Calamity Mod v2.2.4 Bestiary entries (non-boss enemies, rare mini-bosses, critters).

Reads data/raw/calamity-scraped.json (produced by scrape_calamity.py) and
outputs data/raw/calamity-enemies.json.
"""
from __future__ import annotations

import argparse
import json
import re
from pathlib import Path

from scrape_calamity import HARD_BLACKLIST_LOWER, WikiClient, strip_wikitext

ROOT = Path(__file__).resolve().parent.parent
RAW_DIR = ROOT / "data" / "raw"

# 5 official Calamity Mini-Bosses live in DATA.bosses (NOT DATA.enemies)
OFFICIAL_MINI_BOSSES_LOWER = {
    "giant clam",
    "cragmaw mire",
    "great sand shark",
    "mauler",
    "nuclear terror",
}

# 26 Main + 4 Hidden Calamity Bosses (and major multi-part boss names) live in DATA.bosses
CALAMITY_BOSS_NAMES_LOWER = {
    "desert scourge",
    "crabulon",
    "the hive mind",
    "the perforators",
    "the perforator hive",
    "the slime god",
    "cryogen",
    "aquatic scourge",
    "brimstone elemental",
    "calamitas clone",
    "leviathan and anahita",
    "anahita",
    "the leviathan",
    "astrum aureus",
    "the plaguebringer goliath",
    "ravager",
    "astrum deus",
    "profaned guardians",
    "dragonfolly",
    "providence, the profaned goddess",
    "storm weaver",
    "ceaseless void",
    "signus, envoy of the devourer",
    "polterghast",
    "the old duke",
    "the devourer of gods",
    "yharon, dragon of rebirth",
    "exo mechs",
    "xf-09 ares",
    "xs-01 artemis",
    "xs-03 apollo",
    "xm-05 thanatos",
    "supreme witch, calamitas",
    "primordial wyrm",
    "xb-∞ hekate",
    "supreme ultramage, permafrost",
    "the lorde",
    "crawlers",
    "lab turret",
}

# Rare heavy biome enemies tagged as kind="Mini-Boss" in DATA.enemies (spec/04 §5)
RARE_MINI_BOSSES_LOWER = {
    "cnidrion",
    "earth elemental",
    "cloud elemental",
    "plaguebringer",
    "colossal squid",
    "reaper shark",
    "eidolon wyrm",
    "horrible hog",
}

TOWN_NPCS_LOWER = {
    "sea king",
    "shady salesman",
    "bandit",
    "archmage",
    "brimstone witch",
    "town piggy",
    "drunk princess",
}


def parse_itemlist_names(wikitext: str) -> list[tuple[str, int]]:
    """Parse Enemies.wiki sections into [(enemy_name, hm_tier 0|1|2)]."""
    if not wikitext:
        return []
    out: list[tuple[str, int]] = []
    seen: set[str] = set()
    cur_hm = 0
    skip_section = False

    for line in wikitext.splitlines():
        s = line.strip()
        if s.startswith("=="):
            # Strip wikilinks before matching heading text (e.g. == Post-[[Moon Lord]] Enemies ==)
            low = re.sub(r"\[\[([^\]|]+)(?:\|[^\]]+)?\]\]", r"\1", s.lower())
            if ("bosses" in low and "minibosses" not in low) or "see also" in low or "notes" in low:
                skip_section = True
            elif "boss servant" in low:
                skip_section = False
            elif "tier 1" in low and "acid" in low:
                cur_hm = 0
                skip_section = False
            elif "tier 2" in low and "acid" in low:
                cur_hm = 1
                skip_section = False
            elif "tier 3" in low and "acid" in low:
                cur_hm = 2
                skip_section = False
            elif "post-moon lord" in low:
                cur_hm = 2
                skip_section = False
            elif "hardmode" in low and "pre-hardmode" not in low:
                cur_hm = 1
                skip_section = False
            elif "pre-hardmode" in low:
                cur_hm = 0
                skip_section = False
            elif "rain" in low or "sandstorm" in low or "blood moon" in low:
                cur_hm = 0
                skip_section = False
            elif "event" in low or "other" in low:
                skip_section = False
            continue
        if skip_section:
            continue
        for m in re.finditer(r"\{\{item\|([^}]+)\}\}", s, re.I):
            parts = [p.strip() for p in m.group(1).split("|") if "=" not in p]
            if not parts:
                continue
            name = strip_wikitext(parts[0]).strip()
            low = name.lower()
            if not name or low in seen or low in HARD_BLACKLIST_LOWER:
                continue
            seen.add(low)
            out.append((name, cur_hm))
    return out


def parse_critters_page(wikitext: str) -> list[str]:
    if not wikitext:
        return []
    out: list[str] = []
    seen: set[str] = set()
    for m in re.finditer(r"\{\{item\|([^}]+)\}\}", wikitext, re.I):
        parts = [p.strip() for p in m.group(1).split("|") if "=" not in p]
        if not parts:
            continue
        name = strip_wikitext(parts[0]).strip()
        low = name.lower()
        if not name or low in seen or low in HARD_BLACKLIST_LOWER:
            continue
        seen.add(low)
        out.append(name)
    return out


def infer_env(name: str, npc_rec: dict) -> str:
    envs = []
    for k in ("environment", "environment2"):
        v = (npc_rec.get(k) or "").strip()
        if v and v not in envs:
            envs.append(v)
    if envs:
        return ", ".join(envs)
    low = name.lower()
    if any(k in low for k in ("astral", "atlas", "aries", "mantis", "hadarian", "sightseer", "nova", "fusion")):
        return "Astral Infection"
    if any(k in low for k in ("abyss", "eidolon", "reaper shark", "colossal squid", "gulper", "oarfish", "viperfish", "luminous", "chaotic puffer", "devil fish", "giant squid", "cuttlefish", "laserfish", "mirage jelly", "moray", "box jellyfish", "aquatic urchin", "cannonball", "lumenyl", "bloatfish", "benthic")):
        return "Abyss"
    if any(k in low for k in ("sulphur", "irradiated", "nuclear", "radiator", "skyfin", "toxic", "trasher", "water leech", "flak crab", "orthocera", "trilobite", "gamma", "acid")):
        return "Sulphurous Sea"
    if any(k in low for k in ("sunken", "eutrophic", "prism-back", "sea floaty", "clam", "ghost bell", "blindsighted", "sea serpent")):
        return "Sunken Sea"
    if any(k in low for k in ("brimstone", "scryllar", "soul slurper", "heat spirit", "despair stone", "calamity eye", "renounce")):
        return "Brimstone Crag"
    if any(k in low for k in ("plague", "melter", "pestilent", "viruling")):
        return "Jungle (Plague)"
    if any(k in low for k in ("wulfrum", "lab turret")):
        return "Surface / Arsenal Labs"
    if any(k in low for k in ("crawler", "gem")):
        return "Cavern"
    return "Calamity Biome"


def main() -> None:
    parser = argparse.ArgumentParser(description="Build Calamity Bestiary entries from scraped wiki data.")
    parser.add_argument("--cache", action="store_true", help="Use API cache if sprite fallback lookup is needed.")
    args = parser.parse_args()

    scraped_path = RAW_DIR / "calamity-scraped.json"
    vanilla_path = RAW_DIR / "vanilla-baseline.json"
    if not scraped_path.is_file():
        raise FileNotFoundError(f"Missing {scraped_path}; run scrape_calamity.py first.")

    scraped = json.loads(scraped_path.read_text(encoding="utf-8"))
    vanilla = json.loads(vanilla_path.read_text(encoding="utf-8")) if vanilla_path.is_file() else {}

    vanilla_bosses_lower = {b["name"].lower() for b in vanilla.get("bosses", [])}
    for b in vanilla.get("bosses", []):
        for a in b.get("aliases", []):
            vanilla_bosses_lower.add(a.lower())
    vanilla_npcs_lower = {n["name"].lower() for n in vanilla.get("npcs", [])}
    vanilla_enemies_lower = {e["name"].lower() for e in vanilla.get("enemies", [])}

    excluded_lower = (
        HARD_BLACKLIST_LOWER
        | OFFICIAL_MINI_BOSSES_LOWER
        | CALAMITY_BOSS_NAMES_LOWER
        | TOWN_NPCS_LOWER
        | vanilla_bosses_lower
        | vanilla_npcs_lower
    )

    confirmed_images = set(scraped.get("confirmedImages", []))
    npc_by_lower: dict[str, dict] = {}
    for rec in scraped.get("npcs", []):
        low = rec["name"].lower()
        if low not in npc_by_lower:
            npc_by_lower[low] = rec
        page_low = rec["page"].lower()
        if page_low not in npc_by_lower:
            npc_by_lower[page_low] = rec

    # Collect item names for banner & critterItem linking
    cal_items_by_lower = {it["name"].lower(): it for it in scraped.get("items", [])}

    # Authoritative ordered enemies from Enemies.wiki + NPC infoboxes + Critters.wiki
    enemies_from_page = parse_itemlist_names(scraped.get("enemiesPageWikitext", ""))
    critters_from_page = parse_critters_page(scraped.get("crittersPageWikitext", ""))
    critter_set_lower = {c.lower() for c in critters_from_page}

    ordered_entries: list[tuple[str, int, bool]] = []  # (name, hm, is_critter)
    seen_lower: set[str] = set()

    for name, page_hm in enemies_from_page:
        low = name.lower()
        if low in excluded_lower or low in vanilla_enemies_lower or low in seen_lower:
            continue
        seen_lower.add(low)
        ordered_entries.append((name, page_hm, low in critter_set_lower))

    # Add any remaining active NPCs/critters from infoboxes
    for rec in scraped.get("npcs", []):
        name = rec["name"]
        low = name.lower()
        if low in excluded_lower or low in vanilla_enemies_lower or low in seen_lower:
            continue
        is_crit = rec.get("isCritterCat") or low in critter_set_lower or "critter" in rec.get("type", "").lower()
        is_enemy = rec.get("isEnemyCat") or "enemy" in rec.get("type", "").lower()
        if not (is_crit or is_enemy) or rec.get("isBossCat"):
            continue
        hm = 2 if rec.get("postml") in ("yes", "1", "true") else (1 if rec.get("hardmode") in ("yes", "1", "true") else 0)
        seen_lower.add(low)
        ordered_entries.append((name, hm, is_crit))

    # Always include Draedon (Bestiary #636) and Microbial Cluster (Sulphurous Sea) if missing
    for extra_nm, extra_hm in (("Draedon", 2), ("Microbial Cluster", 0)):
        if extra_nm.lower() not in seen_lower:
            seen_lower.add(extra_nm.lower())
            ordered_entries.append((extra_nm, extra_hm, False))

    for cname in critters_from_page:
        low = cname.lower()
        if low in excluded_lower or low in vanilla_enemies_lower or low in seen_lower:
            continue
        seen_lower.add(low)
        ordered_entries.append((cname, 0, True))

    enemies_out: list[dict] = []
    missing_imgs: list[str] = []

    for idx, (name, hm_hint, is_critter) in enumerate(ordered_entries, start=1):
        low = name.lower()
        npc_rec = npc_by_lower.get(low, {})
        hm = hm_hint
        if npc_rec.get("postml") in ("yes", "1", "true"):
            hm = 2
        elif npc_rec.get("hardmode") in ("yes", "1", "true"):
            hm = max(hm, 1)

        if is_critter or npc_rec.get("isCritterCat"):
            kind = "Critter"
        elif low in RARE_MINI_BOSSES_LOWER:
            kind = "Mini-Boss"
        else:
            kind = "Enemy"

        hp = (npc_rec.get("life") or "").strip() or ("5" if kind == "Critter" else ("1,500" if hm == 2 else ("350" if hm == 1 else "80")))
        dmg = (npc_rec.get("damage") or "").strip() or ("0" if kind == "Critter" else ("120" if hm == 2 else ("60" if hm == 1 else "25")))
        defn = (npc_rec.get("defense") or "").strip() or ("0" if kind == "Critter" else ("35" if hm == 2 else ("18" if hm == 1 else "8")))
        kb = (npc_rec.get("knockback") or "").strip() or ("0%" if kind == "Critter" else "50%")
        if kb and re.fullmatch(r"-?\d+(?:\.\d+)?", kb):
            kb = f"{kb}%"
        dr = (npc_rec.get("dr") or "").strip()
        env = infer_env(name, npc_rec)

        # Banner check
        banner_name = ""
        cand_banner = f"{name} Banner"
        if cand_banner.lower() in cal_items_by_lower:
            banner_name = cal_items_by_lower[cand_banner.lower()]["name"]
        elif npc_rec.get("bannername"):
            bn = npc_rec["bannername"].strip()
            if bn.lower() in cal_items_by_lower:
                banner_name = cal_items_by_lower[bn.lower()]["name"]

        # Sprite resolution
        img = npc_rec.get("img") or f"{name.replace(' ', '_')}.png"
        if img not in confirmed_images:
            gif_alt = img[:-4] + ".gif" if img.endswith(".png") else ""
            if gif_alt and gif_alt in confirmed_images:
                img = gif_alt
            elif banner_name and cal_items_by_lower[banner_name.lower()].get("img") in confirmed_images:
                img = cal_items_by_lower[banner_name.lower()]["img"]
            else:
                missing_imgs.append(img)

        entry: dict = {
            "name": name,
            "mod": "calamity",
            "order": 1000 + idx,
            "kind": kind,
            "hm": hm,
            "img": img,
            "imgSrc": "c",
            "wiki": "c",
            "hp": hp,
            "dmg": dmg,
            "def": defn,
            "kb": kb,
            "env": env,
        }
        if dr:
            entry["dr"] = dr
        if banner_name:
            entry["banner"] = banner_name
        if kind == "Critter":
            if low in cal_items_by_lower:
                cit = cal_items_by_lower[low]
                entry["critterItem"] = cit["name"]
                if cit.get("st", {}).get("bait"):
                    entry["bait"] = cit["st"]["bait"]
                if cit.get("img") in confirmed_images:
                    entry["img"] = cit["img"]
        enemies_out.append(entry)

    # Resolve any unconfirmed enemy sprites via MediaWiki File: redirect query
    if missing_imgs:
        client = WikiClient(use_cache=args.cache)
        redir_map, existing = client.resolve_files(missing_imgs)
        still_missing_png = [fn[:-4] + ".gif" for fn in missing_imgs if fn.endswith(".png") and fn not in existing and fn not in redir_map]
        if still_missing_png:
            g_redir, g_exist = client.resolve_files(still_missing_png)
            redir_map.update(g_redir)
            for g in g_exist:
                redir_map[g[:-4] + ".png"] = g
        for e in enemies_out:
            if e["img"] in redir_map:
                e["img"] = redir_map[e["img"]]

    out_path = RAW_DIR / "calamity-enemies.json"
    out_path.write_text(json.dumps(enemies_out, ensure_ascii=False), encoding="utf-8")

    by_kind = {}
    for e in enemies_out:
        by_kind[e["kind"]] = by_kind.get(e["kind"], 0) + 1
    print(f"[scrape_calamity_enemies] Built {len(enemies_out)} Calamity Bestiary entries ({by_kind}) -> {out_path}")


if __name__ == "__main__":
    main()
