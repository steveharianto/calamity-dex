"""Phase 3 builder: scrape full Vanilla changes tables, Dash/Boots/Minecarts, and emit zero-build lazy chunks.

Emits:
  - data/chunks/vanilla-changes.js   (window.CALAMITY_CHUNKS.vanillaChanges)
  - data/chunks/class-setups.js      (window.CALAMITY_CHUNKS.classSetups)
  - data/chunks/mobility-extended.js (window.CALAMITY_CHUNKS.mobilityExtended)
  - data/raw/phase3-scraped.json     (lightweight subset consumed by enrich_calamity.py)
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

SCRIPTS_DIR = Path(__file__).resolve().parent
if str(SCRIPTS_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPTS_DIR))

from scrape_calamity import WikiClient, extract_templates, strip_wikitext

ROOT = SCRIPTS_DIR.parent
DATA_DIR = ROOT / "data"
RAW_DIR = DATA_DIR / "raw"
CHUNKS_DIR = DATA_DIR / "chunks"

PHASE3_PAGES = [
    "Vanilla changes/Weapon balance",
    "Vanilla changes/Tool balance",
    "Vanilla changes/Drops",
    "Vanilla changes/npc debuffs/register",
    "Vanilla changes",
    "True melee",
    "Armor",
    "Wings",
    "Buffs",
    "Shimmer",
    "Damage reduction/Vanilla NPCs",
    "Dash",
    "Hooks",
    "Mounts",
]


def _write_chunk(filename: str, key: str, payload: dict) -> float:
    CHUNKS_DIR.mkdir(parents=True, exist_ok=True)
    body = json.dumps(payload, ensure_ascii=False, separators=(",", ":"))
    js = f"window.CALAMITY_CHUNKS=window.CALAMITY_CHUNKS||{{}};window.CALAMITY_CHUNKS.{key}={body};"
    out = CHUNKS_DIR / f"{filename}.js"
    out.write_text(js, encoding="utf-8")
    return len(js.encode("utf-8")) / 1024.0


def parse_row_templates(wikitext: str) -> list[dict]:
    """Parse {{/Row|name=...|damageold=...|damagenew=...|notes=...}} from Weapon/Tool balance pages."""
    out: list[dict] = []
    if not wikitext:
        return out
    for _tn, kv, _pos in extract_templates(wikitext, {"/row"}):
        name = strip_wikitext(kv.get("name") or "").strip()
        if not name:
            continue
        changes: list[str] = []
        pairs = [
            ("damage", "DMG"),
            ("use", "Use Time"),
            ("toolspeed", "Tool Speed"),
            ("knockback", "KB"),
            ("mana", "Mana"),
            ("velocity", "Velocity"),
            ("pick", "Pick Power"),
            ("axe", "Axe Power"),
            ("hammer", "Hammer Power"),
            ("boost", "Tile Boost"),
            ("crit", "Crit"),
        ]
        for k, label in pairs:
            old_v = strip_wikitext(kv.get(f"{k}old") or "").strip()
            new_v = strip_wikitext(kv.get(f"{k}new") or "").strip()
            if old_v or new_v:
                changes.append(f"{label}: {old_v or '—'} → {new_v or '—'}")
        if (kv.get("useturn") or "").strip():
            changes.append("Use turn enabled")
        if (kv.get("truemelee") or "").strip():
            changes.append("True melee")
        if (kv.get("auto") or "").strip():
            changes.append(f"Auto-use: {strip_wikitext(kv['auto'])}")
        notes = strip_wikitext(kv.get("notes") or "", br_sep=" · ").strip()
        if notes:
            notes = notes.replace("*", "").strip(" ·")
            if notes:
                changes.append(notes)
        out.append({"item": name, "changes": changes or ["Rebalanced in Calamity"]})
    return out


def parse_drop_changes(wikitext: str) -> list[dict]:
    out: list[dict] = []
    if not wikitext:
        return out
    for row in wikitext.split("\n|-"):
        m = re.search(r"\{\{item\|([^|}]+)", row, re.I)
        if not m:
            continue
        item = strip_wikitext(m.group(1)).strip()
        cells = [strip_wikitext(c.lstrip("|")) for c in row.splitlines() if c.strip().startswith("|") and not c.strip().startswith("|-")]
        if len(cells) >= 3:
            amt = cells[1] if len(cells) >= 2 else ""
            src = cells[2] if len(cells) >= 3 else ""
            rate = cells[3] if len(cells) >= 4 else ""
            summary = f"From {src}" + (f" ({amt})" if amt else "") + (f" · {rate}" if rate else "")
            out.append({"item": item, "changes": summary.strip()})
    return out


def parse_npc_dr(wikitext: str) -> dict[str, str]:
    """Parse Damage reduction/Vanilla NPCs rowspan table into {npc_name: 'XX%'}."""
    dr_map: dict[str, str] = {}
    if not wikitext:
        return dr_map
    cur_dr = ""
    pending_npcs: list[str] = []
    for row in wikitext.split("\n|-"):
        m_dr = re.search(r"\|\s*(?:rowspan\s*=\s*\d+[^|]*)?\|\s*(\d+(?:\.\d+)?%)", row, re.I)
        if not m_dr:
            m_dr = re.search(r"\|\s*(\d+(?:\.\d+)?%)\s*$", row, re.M)
        if m_dr:
            cur_dr = m_dr.group(1).strip()
        for m_it in re.finditer(r"\{\{item\|([^|}]+)", row, re.I):
            nm = strip_wikitext(m_it.group(1)).strip()
            if nm:
                pending_npcs.append(nm)
        if cur_dr and pending_npcs:
            for nm in pending_npcs:
                dr_map[nm] = cur_dr
            pending_npcs = []
    return dr_map


def parse_npc_debuff_register(wikitext: str) -> list[dict]:
    out: list[dict] = []
    for _tn, _kv, pos in extract_templates(wikitext, {"npc debuffs/register"}):
        if len(pos) >= 2:
            out.append({
                "npc": strip_wikitext(pos[0]),
                "debuff": strip_wikitext(pos[1]),
                "duration": strip_wikitext(pos[2]) if len(pos) >= 3 else "",
                "chance": strip_wikitext(pos[3]) if len(pos) >= 4 else "",
            })
    return out


def parse_true_melee_vanilla(wikitext: str) -> list[str]:
    names: set[str] = set()
    if not wikitext:
        return []
    # Scan vanilla weapon list section (before == Calamity == if present)
    section = wikitext
    for block in re.split(r"\n(?===)", wikitext):
        head = block.splitlines()[0].lower() if block.splitlines() else ""
        if "vanilla" in head:
            section = block
            break
    for m in re.finditer(r"\{\{item\|([^|}]+)", section, re.I):
        nm = strip_wikitext(m.group(1)).strip()
        if nm and nm.lower() not in ("item", "keybrand"):
            names.add(nm)
    # Include Keybrand (explicitly shown in lead example)
    if "Keybrand" in wikitext:
        names.add("Keybrand")
    # Also scan full page for any {{item|X}} inside vanilla tables
    for m in re.finditer(r"\[\[(?:tgc|vanilla):([^|\]]+)", wikitext, re.I):
        nm = m.group(1).strip()
        if nm and not any(k in nm.lower() for k in ("melee weapon", "sword", "spear", "flail", "true melee", "armor", "tool", "pickaxe", "axe", "hammer", "weapons", "items", "damage", "projectile")):
            names.add(nm)
    return sorted(names)


def parse_shimmer_exceptions(wikitext: str) -> list[str]:
    names: set[str] = set()
    if not wikitext:
        return []
    in_exc = False
    for line in wikitext.splitlines():
        s = line.strip()
        if s.startswith("=="):
            low = s.lower()
            in_exc = "decrafting exception" in low or "cannot be decrafted" in low or "un-decraftable" in low or "exceptions" in low
            continue
        if in_exc:
            for m in re.finditer(r"\{\{item\|([^|}]+)", s, re.I):
                nm = strip_wikitext(m.group(1)).strip()
                if nm:
                    names.add(nm)
    return sorted(names)


def parse_vanilla_buff_changes(wikitext: str) -> list[dict]:
    out: list[dict] = []
    if not wikitext:
        return out
    m = re.search(r"==\s*Vanilla Buff Changes\s*==(.*?)(?:\n==[^=]|\Z)", wikitext, re.S | re.I)
    if not m:
        return out
    sec = m.group(1)
    for row in sec.split("\n|-"):
        bm = re.search(r"\{\{(?:item|buff)\|([^|}]+)", row, re.I)
        if not bm:
            continue
        bname = re.sub(r"\s*\((?:buff|debuff)\)$", "", strip_wikitext(bm.group(1)).strip(), flags=re.I)
        cells = [strip_wikitext(c.lstrip("|"), br_sep=" · ") for c in row.splitlines() if c.strip().startswith("|") and not c.strip().startswith("|-")]
        if len(cells) >= 2:
            desc = " · ".join(c for c in cells[1:] if c).strip()
            if bname and desc:
                out.append({"buff": bname, "changes": desc})
    return out


def parse_vanilla_armor_changes(wikitext: str) -> dict:
    sets_out: list[dict] = []
    pieces_out: list[dict] = []
    seen: set[str] = set()
    if not wikitext:
        return {"sets": sets_out, "singlePieces": pieces_out}
    m = re.search(r"==\s*Vanilla Armor Changes\s*==(.*?)(?:\n==\s*(?:See also|Trivia|History)|\Z)", wikitext, re.S | re.I)
    sec = m.group(1) if m else wikitext
    for row in sec.split("\n|-"):
        im = re.search(r"\{\{item\|([^|}]+)", row, re.I)
        if not im:
            im = re.search(r"\[\[([^|\]]+\b(?:armor|set|Robe|Hat|Hood|Mask|Helmet|Greaves|Pants|Shirt|Breastplate))(?:\|[^\]]+)?\]\]", row, re.I)
        if not im:
            continue
        nm = strip_wikitext(im.group(1)).strip()
        if not nm or nm.lower() in seen or nm.lower() in ("armor", "vanity", "vanilla armor changes"):
            continue
        seen.add(nm.lower())
        cells = [strip_wikitext(c.lstrip("|"), br_sep=" · ") for c in row.splitlines() if c.strip().startswith("|") and not c.strip().startswith("|-")]
        desc = " · ".join(c for c in cells[1:] if c).strip() or "Rebalanced in Calamity Mod."
        if "armor" in nm.lower() or "set" in nm.lower():
            sets_out.append({"set": nm, "changes": desc})
        else:
            pieces_out.append({"item": nm, "changes": desc})
    return {"sets": sets_out, "singlePieces": pieces_out}


def parse_augmented_wings(wikitext: str) -> list[dict]:
    out: list[dict] = []
    if not wikitext:
        return out
    m = re.search(r"==\s*Augmented Vanilla Wings\s*==(.*?)(?:\n==[^=]|\Z)", wikitext, re.S | re.I)
    if not m:
        return out
    for row in m.group(1).split("\n|-"):
        # Skip commented-out unmodified wings
        if row.strip().startswith("<!--"):
            continue
        im = re.search(r"\{\{item\|([^|}]+)", row, re.I)
        if not im:
            continue
        nm = strip_wikitext(im.group(1)).strip()
        cells = [strip_wikitext(c.lstrip("|"), br_sep=" · ") for c in row.splitlines() if c.strip().startswith("|") and not c.strip().startswith("|-") and not c.strip().startswith("<!--")]
        if nm and len(cells) >= 2:
            out.append({"item": nm, "changes": " · ".join(c for c in cells[1:] if c).strip()})
    return out


def parse_dashes(wikitext: str) -> list[dict]:
    out: list[dict] = []
    if not wikitext:
        return out
    seen: set[str] = set()
    cur_sec = "Dash"
    for block in re.split(r"\n(?===)", wikitext):
        lines = block.splitlines()
        if not lines:
            continue
        head = lines[0].strip()
        if head.startswith("=="):
            cur_sec = re.sub(r"^=+\s*|\s*=+$", "", strip_wikitext(head)).strip()
        for row in block.split("\n|-"):
            im = re.search(r"\{\{item\|([^|}]+)", row, re.I)
            if not im:
                continue
            nm = strip_wikitext(im.group(1)).strip()
            if not nm or nm.lower() in seen:
                continue
            cells = [strip_wikitext(c.lstrip("|"), br_sep=" · ") for c in row.splitlines() if c.strip().startswith("|") and not c.strip().startswith("|-")]
            if len(cells) >= 2:
                seen.add(nm.lower())
                out.append({
                    "name": nm,
                    "category": cur_sec,
                    "details": " · ".join(c for c in cells[1:] if c).strip(),
                })
    # Ensure Default Dash entry exists
    if not any("default dash" in d["name"].lower() for d in out):
        out.insert(0, {"name": "Default Dash", "category": "Base Mechanic", "details": "Revengeance+ toggleable starter dash (0 damage, ~12 tiles, short cooldown)."})
    return out


def build_class_setups_chunk() -> tuple[dict, float]:
    scraped = json.loads((RAW_DIR / "calamity-scraped.json").read_text(encoding="utf-8"))
    rows = scraped.get("classSetups", [])
    by_stage: dict[str, dict[str, dict[str, list[str]]]] = {}
    stages_order: list[str] = []
    valid_count = 0
    for r in rows:
        prog = (r.get("progression") or "").strip()
        cls = (r.get("class") or "all").strip()
        typ = (r.get("type") or "").strip()
        item = strip_wikitext(r.get("item") or "").strip()
        if not prog or not item or prog.lower() == "test":
            continue
        if typ == "accessorGeneral":
            typ = "accessoryGeneral"
        if prog not in by_stage:
            by_stage[prog] = {}
            stages_order.append(prog)
        st = by_stage[prog].setdefault(cls, {})
        lst = st.setdefault(typ, [])
        if item not in lst:
            lst.append(item)
        valid_count += 1
    payload = {"totalRows": valid_count, "stages": stages_order, "byStage": by_stage}
    kb = _write_chunk("class-setups", "classSetups", payload)
    return payload, kb


def build_mobility_extended(dashes: list[dict]) -> tuple[dict, float]:
    cal_js = (DATA_DIR / "calamity-data.js").read_text(encoding="utf-8").strip()
    d = json.loads(re.sub(r"^window\.CALAMITY_DATA\s*=\s*", "", cal_js).rstrip(";"))

    minecarts = [
        {
            "name": it["name"],
            "mod": it["mod"],
            "hm": it["hm"],
            "rarity": it["r"],
            "notes": " · ".join(it.get("fx") or []) or "Standard minecart (66 mph, 102 mph w/ Upgrade Kit)",
        }
        for it in d["items"]
        if it.get("sub") == "mct"
    ]
    boots_names = [
        "Hermes Boots", "Flurry Boots", "Sailfish Boots", "Dunerider Boots", "Spectre Boots",
        "Lightning Boots", "Frostspark Boots", "Terraspark Boots", "Fairy Boots", "Flame Waker Boots",
        "Hellfire Treads", "Amphibian Boots", "Flower Boots", "Water Walking Boots",
        "Obsidian Water Walking Boots", "Lava Waders", "Iron Boots", "Angel Treads",
        "Moon Walkers", "Void Striders", "Seraph Tracers", "Soaring Insignia", "Ascendant Insignia",
        "Interstellar Stompers",
    ]
    item_by_low = {it["name"].lower(): it for it in d["items"]}
    boots = [
        {
            "name": bn,
            "mod": item_by_low[bn.lower()]["mod"],
            "hm": item_by_low[bn.lower()]["hm"],
            "fx": " · ".join(item_by_low[bn.lower()].get("fx") or []),
        }
        for bn in boots_names
        if bn.lower() in item_by_low
    ]
    hooks_extended = [
        {"name": "Bobbit Hook", "launchVel": 25, "reelbackVel": 28, "pullVel": 24, "mod": "calamity"},
        {"name": "Serpent's Bite", "launchVel": 18, "reelbackVel": 14, "pullVel": 12, "mod": "calamity"},
    ]
    mounts_extended = [
        {"name": "Tundra Leash", "mount": "Rimehound", "hSpeed": 38, "vSpeed": 41, "flight": False},
        {"name": "Suspicious Looking Jelly Bean", "mount": "Squishy Bean", "hSpeed": 40, "vSpeed": 102, "flight": False},
        {"name": "Brimrose", "mount": "Brimrose", "hSpeed": 62, "vSpeed": 41, "flight": True, "height": "Infinite"},
        {"name": "Folly Feed", "mount": "Bumbledoge", "hSpeed": 72, "vSpeed": 31, "flight": True, "hover": True},
        {"name": "Gaze of Crysthamyr", "mount": "Shadow Dragon", "hSpeed": 51, "vSpeed": 69, "flight": True, "hover": True},
        {"name": "Exo Armaments Kit", "mount": "Exo Tank", "hSpeed": 115, "vSpeed": 61, "flight": False, "hover": True},
        {"name": "Exo Box", "mount": "Draedon's Gamer Chair", "hSpeed": 61, "vSpeed": 61, "flight": True, "height": "Infinite"},
        {"name": "Flamsteed Ring", "mount": "Andromeda", "hSpeed": 65, "vSpeed": 65, "flight": True, "height": "Infinite"},
    ]
    payload = {
        "minecarts": minecarts,
        "dashes": dashes,
        "boots": boots,
        "hooksExtended": hooks_extended,
        "mountsExtended": mounts_extended,
    }
    kb = _write_chunk("mobility-extended", "mobilityExtended", payload)
    return payload, kb


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--cache", action="store_true")
    args = parser.parse_args()

    client = WikiClient(use_cache=args.cache)
    print("[build_phase3_chunks] Fetching 14 wiki pages...")
    wmap, _ = client.fetch_revisions(PHASE3_PAGES, resolve_redirects=False)

    weapon_bal = parse_row_templates(wmap.get("Vanilla changes/Weapon balance", ""))
    tool_bal = parse_row_templates(wmap.get("Vanilla changes/Tool balance", ""))
    drop_changes = parse_drop_changes(wmap.get("Vanilla changes/Drops", ""))
    enemy_dr = parse_npc_dr(wmap.get("Damage reduction/Vanilla NPCs", ""))
    npc_debuffs = parse_npc_debuff_register(wmap.get("Vanilla changes/npc debuffs/register", ""))
    true_melee = parse_true_melee_vanilla(wmap.get("True melee", ""))
    shimmer_exc = parse_shimmer_exceptions(wmap.get("Shimmer", ""))
    buff_changes = parse_vanilla_buff_changes(wmap.get("Buffs", ""))
    armor_changes = parse_vanilla_armor_changes(wmap.get("Armor", ""))
    wing_changes = parse_augmented_wings(wmap.get("Wings", ""))
    dashes = parse_dashes(wmap.get("Dash", ""))

    vc_payload = {
        "weaponBalance": weapon_bal,
        "toolBalance": tool_bal,
        "dropChanges": drop_changes,
        "trueMeleeVanilla": true_melee,
        "buffChanges": buff_changes,
        "armorChanges": armor_changes,
        "wingChanges": wing_changes,
        "enemyDr": enemy_dr,
        "npcDebuffChanges": npc_debuffs,
        "shimmerExceptions": shimmer_exc,
    }
    vc_kb = _write_chunk("vanilla-changes", "vanillaChanges", vc_payload)
    cs_payload, cs_kb = build_class_setups_chunk()
    mob_payload, mob_kb = build_mobility_extended(dashes)

    RAW_DIR.mkdir(parents=True, exist_ok=True)
    (RAW_DIR / "phase3-scraped.json").write_text(
        json.dumps(
            {
                "trueMeleeVanilla": true_melee,
                "enemyDr": enemy_dr,
                "buffChanges": buff_changes,
                "armorChanges": armor_changes,
                "wingChanges": wing_changes,
                "shimmerExceptions": shimmer_exc,
            },
            ensure_ascii=False,
        ),
        encoding="utf-8",
    )

    print(
        f"[build_phase3_chunks] DONE ({client.net_calls} HTTP calls):\n"
        f"  vanilla-changes.js ({vc_kb:.1f} KB): weapons={len(weapon_bal)}, tools={len(tool_bal)}, drops={len(drop_changes)}, "
        f"trueMelee={len(true_melee)}, buffs={len(buff_changes)}, armorSets={len(armor_changes['sets'])}, "
        f"wings={len(wing_changes)}, enemyDr={len(enemy_dr)}, shimmerExc={len(shimmer_exc)}\n"
        f"  class-setups.js ({cs_kb:.1f} KB): totalRows={cs_payload['totalRows']}, stages={len(cs_payload['stages'])}\n"
        f"  mobility-extended.js ({mob_kb:.1f} KB): minecarts={len(mob_payload['minecarts'])}, dashes={len(mob_payload['dashes'])}, boots={len(mob_payload['boots'])}"
    )


if __name__ == "__main__":
    main()
