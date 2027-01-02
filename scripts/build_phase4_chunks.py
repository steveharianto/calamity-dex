"""Phase 4 builder: scrape all remaining official wiki pillars into 4 zero-build lazy chunks.

Emits:
  - data/chunks/lore-dialogue.js     (window.CALAMITY_CHUNKS.loreDialogue)
  - data/chunks/wiki-encyclopedia.js (window.CALAMITY_CHUNKS.wikiEncyclopedia)
  - data/chunks/combat-mechanics.js  (window.CALAMITY_CHUNKS.combatMechanics)
  - data/chunks/boss-guides.js       (window.CALAMITY_CHUNKS.bossGuides)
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

from scrape_calamity import WikiClient, strip_wikitext

ROOT = SCRIPTS_DIR.parent
DATA_DIR = ROOT / "data"
RAW_DIR = DATA_DIR / "raw"
CHUNKS_DIR = DATA_DIR / "chunks"

LORE_PAGES = [
    "Lore items",
    "Draedon's Logs",
    "Lore",
    "Template:Bestiary/db",
    "Archmage",
    "Bandit",
    "Brimstone Witch",
    "Sea King",
    "Shady Salesman",
    "NPCs/NPC quotes",
    "NPCs/Princess Happiness quotes",
    "Status messages",
]

ENCYCLOPEDIA_PAGES = [
    "Configuration options",
    "Secret world seeds",
    "For the Worthy",
    "Get fixed boi",
    "Music",
    "Game controls",
    "World generation",
    "Community modifications",
    "Mod Calls",
]

MECHANICS_PAGES = [
    "Cooldown Rack",
    "Dodge",
    "Death prevention",
    "Lifesteal",
    "Lifestealing items",
    "Pierce resistance",
    "Immunity frames",
    "Aggro",
    "Rarity",
    "Boss Health Bar",
    "Flight Time Bar",
    "Speedrun Timer",
    "Charge",
]


def _write_chunk(filename: str, key: str, payload: dict) -> float:
    CHUNKS_DIR.mkdir(parents=True, exist_ok=True)
    body = json.dumps(payload, ensure_ascii=False, separators=(",", ":"))
    js = f"window.CALAMITY_CHUNKS=window.CALAMITY_CHUNKS||{{}};window.CALAMITY_CHUNKS.{key}={body};"
    out = CHUNKS_DIR / f"{filename}.js"
    out.write_text(js, encoding="utf-8")
    return len(js.encode("utf-8")) / 1024.0


def _split_row_cells(row: str) -> list[str]:
    """Split a MediaWiki table row into cleaned cell texts (handles both || and single-line | cells)."""
    cells: list[str] = []
    for line in row.splitlines():
        s = line.strip()
        if not s or s.startswith("|-") or s.startswith("|}") or s.startswith("{|"):
            continue
        if s.startswith("||"):
            parts = s[2:].split("||")
        elif s.startswith("|") or s.startswith("!"):
            # Strip leading ! or | once
            parts = re.split(r"\|\||!!", s[1:])
        else:
            continue
        for p in parts:
            # Strip cell attributes like align="center" |
            if re.match(r"^(?:align|style|width|rowspan|colspan|class|id)\s*=", p.strip(), re.I) and "|" in p:
                p = p.split("|", 1)[1]
            c = strip_wikitext(p, br_sep=" · ").strip()
            if c:
                cells.append(c)
    return cells


def _extract_bullets(wikitext: str, limit: int = 12) -> list[str]:
    out: list[str] = []
    for line in wikitext.splitlines():
        s = line.strip()
        if s.startswith("*") and not s.startswith("*="):
            txt = strip_wikitext(s.lstrip("*").strip(), br_sep=" ").strip()
            if txt and len(txt) > 6:
                out.append(txt[:320])
                if len(out) >= limit:
                    break
    return out


# ---------------------------------------------------------------------------
# Chunk 1: Lore & Dialogue
# ---------------------------------------------------------------------------

def parse_lore_full(wikitext: str) -> list[dict]:
    out: list[dict] = []
    seen: set[str] = set()
    for row in wikitext.split("\n|-"):
        m = re.search(r"\{\{item\|([^|}]+)", row, re.I)
        if not m:
            continue
        nm = strip_wikitext(m.group(1)).strip()
        if not nm or nm.lower() in seen:
            continue
        cells = _split_row_cells(row)
        # Find the longest meaningful text cell as the full lore body
        text_candidates = [c for c in cells if len(c) > 60 and c != nm]
        lore_text = max(text_candidates, key=len) if text_candidates else ""
        if not lore_text:
            continue
        seen.add(nm.lower())
        out.append({"item": nm, "text": lore_text})
    return out


def parse_draedon_logs(wikitext: str) -> list[dict]:
    out: list[dict] = []
    for nm in (
        "Cryonic Material Log",
        "Environmental Pollution Log",
        "Low Orbit Study Log",
        "Marine Biology Log",
        "Plague Nanomachine Log",
    ):
        # Find section heading matching this log name
        m = re.search(rf"==+\s*(?:\[\[)?{re.escape(nm)}(?:\]\])?\s*==+(.*?)(?:\n==[^=]|\Z)", wikitext, re.S | re.I)
        body = strip_wikitext(m.group(1), br_sep="\n").strip() if m else ""
        pages = [p.strip() for p in re.split(r"\n{2,}|-{3,}", body) if len(p.strip()) > 20][:10]
        if not pages:
            # Fallback: extract quote blocks from summary table
            rm = re.search(rf"{re.escape(nm)}.*?\n\|-\n?", wikitext, re.S | re.I)
            pages = [strip_wikitext(rm.group(0), br_sep=" ")[:300]] if rm else [f"Draedon research log: {nm}."]
        out.append({"item": nm, "pages": pages})
    return out


def parse_bestiary_db(wikitext: str) -> dict[str, str]:
    out: dict[str, str] = {}
    if not wikitext:
        return out
    cleaned = re.sub(r"<!--.*?-->", "", wikitext, flags=re.S)
    for m in re.finditer(r"\|_bestiary:([^|}\n]+)\|([^|\n}]+)", cleaned):
        k = m.group(1).strip()
        v = strip_wikitext(m.group(2).strip(), br_sep=" ").strip()
        if k and v and k != "_db":
            out[k] = v
    return out


def parse_npc_quotes(wmap: dict[str, str]) -> dict[str, list[str]]:
    out: dict[str, list[str]] = {}
    for npc in ("Archmage", "Bandit", "Brimstone Witch", "Sea King", "Shady Salesman"):
        wt = wmap.get(npc, "")
        m = re.search(r"==\s*Quotes\s*==(.*?)(?:\n==[^=]|\Z)", wt, re.S | re.I)
        if m:
            quotes = []
            for ln in m.group(1).splitlines():
                s = ln.strip().lstrip(": ")
                if s.startswith("*") and '"' in s:
                    q = strip_wikitext(s.lstrip("*").strip()).strip()
                    if q:
                        quotes.append(q[:260])
            if quotes:
                out[npc] = quotes[:40]
    for extra in ("NPCs/NPC quotes", "NPCs/Princess Happiness quotes"):
        wt = wmap.get(extra, "")
        if wt:
            lines = []
            for ln in wt.splitlines():
                s = ln.strip()
                if s.startswith("*") and len(s) > 10:
                    lines.append(strip_wikitext(s.lstrip("*").strip())[:240])
            if lines:
                out[extra.split("/")[-1]] = lines[:60]
    return out


def parse_status_messages(wikitext: str) -> list[dict]:
    out: list[dict] = []
    cur_sec = "General"
    for block in re.split(r"\n(?===)", wikitext):
        lines = block.splitlines()
        if not lines:
            continue
        head = lines[0].strip()
        if head.startswith("=="):
            cur_sec = re.sub(r"^=+\s*|\s*=+$", "", strip_wikitext(head)).strip()
        for row in block.split("\n|-"):
            cells = _split_row_cells(row)
            if len(cells) >= 2 and not cells[0].lower().startswith("message"):
                out.append({
                    "section": cur_sec,
                    "message": cells[0][:220],
                    "trigger": cells[1][:200],
                    **({"effect": cells[2][:220]} if len(cells) >= 3 else {}),
                })
    return out


# ---------------------------------------------------------------------------
# Chunk 2: Wiki Encyclopedia
# ---------------------------------------------------------------------------

def parse_config_options(wikitext: str) -> list[dict]:
    out: list[dict] = []
    cur_sec = "Config"
    for block in re.split(r"\n(?===)", wikitext):
        lines = block.splitlines()
        if not lines:
            continue
        head = lines[0].strip()
        if head.startswith("=="):
            cur_sec = re.sub(r"^=+\s*|\s*=+$", "", strip_wikitext(head)).strip()
        for row in block.split("\n|-"):
            cells = _split_row_cells(row)
            if len(cells) >= 2 and not cells[0].lower() in ("option", "setting", "name", "config"):
                out.append({
                    "section": cur_sec,
                    "name": cells[0][:100],
                    "desc": " · ".join(cells[1:])[:280],
                })
    return out


def parse_secret_seeds(wmap: dict[str, str]) -> dict:
    def _parse_seed(wt: str) -> list[dict]:
        secs: list[dict] = []
        for block in re.split(r"\n(?===)", wt):
            lines = block.splitlines()
            if not lines:
                continue
            head = lines[0].strip()
            if not head.startswith("=="):
                continue
            title = re.sub(r"^=+\s*|\s*=+$", "", strip_wikitext(head)).strip()
            bullets = _extract_bullets(block, limit=15)
            if not bullets:
                rows = [_split_row_cells(r) for r in block.split("\n|-")]
                bullets = [" — ".join(c[:3])[:260] for c in rows if len(c) >= 2][:15]
            if bullets and title.lower() not in ("see also", "trivia", "history"):
                secs.append({"section": title, "points": bullets})
        return secs[:25]

    return {
        "forTheWorthy": _parse_seed(wmap.get("For the Worthy", "")),
        "getFixedBoi": _parse_seed(wmap.get("Get fixed boi", "")),
    }


def parse_music(wikitext: str) -> list[dict]:
    out: list[dict] = []
    cur_pack = "Calamity Mod Music"
    cur_tier = "General"
    for block in re.split(r"\n(?=={2,4}[^=])", wikitext):
        lines = block.splitlines()
        if not lines:
            continue
        head = lines[0].strip()
        if head.startswith("====") and head.endswith("===="):
            raw_h = head.strip("= ").strip()
            m_url = re.match(r"\[(https?://\S+)\s+([^\]]+)\]", raw_h)
            url = m_url.group(1) if m_url else ""
            title = strip_wikitext(m_url.group(2) if m_url else raw_h).strip()
            body = strip_wikitext("\n".join(lines[1:]), br_sep=" ").strip()
            if title:
                out.append({
                    "pack": cur_pack,
                    "section": cur_tier,
                    "track": title[:120],
                    "desc": body[:240],
                    **({"url": url} if url else {}),
                })
        elif head.startswith("===") and head.endswith("==="):
            cur_tier = strip_wikitext(head.strip("= ").strip())
        elif head.startswith("==") and head.endswith("=="):
            p = strip_wikitext(head.strip("= ").strip())
            if "vanilla calamity" in p.lower():
                cur_pack = "VCMM"
            elif "calamity mod music" in p.lower():
                cur_pack = "Calamity Mod Music"
    return out


def parse_game_controls(wikitext: str) -> list[dict]:
    out: list[dict] = []
    for row in wikitext.split("\n|-"):
        cells = _split_row_cells(row)
        if len(cells) >= 3 and cells[0].lower() not in ("action", "control"):
            out.append({
                "control": cells[0],
                "defaultKey": cells[2] if len(cells) >= 4 else cells[1],
                "desc": cells[-1][:240],
            })
    return out


def parse_world_gen(wikitext: str) -> list[dict]:
    out: list[dict] = []
    step = 0
    for row in wikitext.split("\n|-"):
        cells = _split_row_cells(row)
        if len(cells) >= 2 and cells[0].lower() not in ("generation pass", "pass"):
            step += 1
            out.append({
                "step": step,
                "pass": cells[0][:80],
                "desc": " · ".join(cells[1:])[:220],
            })
    return out


def parse_community_mods(wikitext: str) -> list[dict]:
    out: list[dict] = []
    cur_sec = "Add-on Mods"
    for block in re.split(r"\n(?=={2,3}[^=])", wikitext):
        lines = block.splitlines()
        if not lines:
            continue
        head = lines[0].strip()
        if head.startswith("===") and head.endswith("==="):
            nm = strip_wikitext(head.strip("= ").strip()).strip()
            desc = strip_wikitext("\n".join(lines[1:]), br_sep=" ").strip()
            if nm and desc:
                out.append({"section": cur_sec, "name": nm[:100], "desc": desc[:260]})
        elif head.startswith("==") and head.endswith("=="):
            s = strip_wikitext(head.strip("= ").strip()).strip()
            if s.lower() not in ("see also", "references"):
                cur_sec = s
    return out


def parse_mod_calls(wikitext: str) -> list[dict]:
    out: list[dict] = []
    cur_sec = "General"
    for block in re.split(r"\n(?===)", wikitext):
        lines = block.splitlines()
        if not lines:
            continue
        head = lines[0].strip()
        if head.startswith("=="):
            cur_sec = re.sub(r"^=+\s*|\s*=+$", "", strip_wikitext(head)).strip()
        for row in block.split("\n|-"):
            cells = _split_row_cells(row)
            if len(cells) >= 2 and not cells[0].lower() in ("call", "string", "name"):
                out.append({"category": cur_sec, "call": cells[0][:120], "desc": " · ".join(cells[1:])[:260]})
    return out


# ---------------------------------------------------------------------------
# Chunk 3: Combat Mechanics & HUD
# ---------------------------------------------------------------------------

def parse_table_rows(wikitext: str, skip_headers: set[str] | None = None, limit: int = 200) -> list[dict]:
    skip_h = skip_headers or {"name", "item", "cooldown", "icon", "npc", "tier", "source"}
    out: list[dict] = []
    cur_sec = ""
    for block in re.split(r"\n(?===)", wikitext):
        lines = block.splitlines()
        if not lines:
            continue
        head = lines[0].strip()
        if head.startswith("=="):
            cur_sec = re.sub(r"^=+\s*|\s*=+$", "", strip_wikitext(head)).strip()
            if cur_sec.lower() in ("see also", "trivia", "history", "notes"):
                continue
        for row in block.split("\n|-"):
            cells = _split_row_cells(row)
            if len(cells) >= 2 and cells[0].lower() not in skip_h:
                out.append({"group": cur_sec, "name": cells[0][:100], "detail": " · ".join(cells[1:])[:260]})
                if len(out) >= limit:
                    return out
    return out


def parse_lifesteal_items(wikitext: str) -> list[dict]:
    out: list[dict] = []
    seen: set[str] = set()
    for row in wikitext.split("\n|-"):
        m = re.search(r"\{\{item\|([^|}]+)", row, re.I)
        if not m:
            continue
        nm = strip_wikitext(m.group(1)).strip()
        if not nm or nm.lower() in seen:
            continue
        cells = _split_row_cells(row)
        seen.add(nm.lower())
        out.append({"item": nm, "desc": " · ".join(cells[1:])[:200] if len(cells) >= 2 else "Lifesteal effect"})
    return out


def parse_boss_guide_summary(title: str, wikitext: str) -> dict:
    boss_name = re.sub(r"^Guide:\s*", "", title, flags=re.I)
    boss_name = re.sub(r"\s*strategies$", "", boss_name, flags=re.I).strip()
    lead = strip_wikitext(re.split(r"\n==", wikitext, maxsplit=1)[0], br_sep=" ").strip()[:320]
    arena: list[str] = []
    prep: list[str] = []
    phases: list[str] = []
    tips: list[str] = []
    for block in re.split(r"\n(?===)", wikitext):
        lines = block.splitlines()
        if not lines:
            continue
        hl = lines[0].lower()
        bullets = _extract_bullets(block, limit=6)
        if not bullets:
            continue
        if "terrain" in hl or "arena" in hl or "environment" in hl:
            arena.extend(bullets)
        elif "gearing" in hl or "preparation" in hl or "loadout" in hl or "buff" in hl or "weapon" in hl:
            prep.extend(bullets)
        elif "fight" in hl or "phase" in hl or "attack" in hl or "behavior" in hl or "the battle" in hl:
            phases.extend(bullets)
        elif "tip" in hl or "general" in hl or "strategy" in hl or "strategies" in hl:
            tips.extend(bullets)
    return {
        "boss": boss_name,
        "wikiPage": title.replace(" ", "_"),
        "overview": lead,
        "arena": arena[:6],
        "preparation": prep[:6],
        "phases": phases[:8],
        "tips": tips[:6],
    }


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--cache", action="store_true")
    args = parser.parse_args()

    client = WikiClient(use_cache=args.cache)
    scraped = json.loads((RAW_DIR / "calamity-scraped.json").read_text(encoding="utf-8"))

    # 1. Batch-fetch all static pillar pages
    all_pages = sorted(set(LORE_PAGES + ENCYCLOPEDIA_PAGES + MECHANICS_PAGES))
    print(f"[build_phase4_chunks] 1/2 Batch-fetching {len(all_pages)} official wiki pillar pages...")
    wmap, _ = client.fetch_revisions(all_pages, resolve_redirects=False)

    # Chunk 1: lore-dialogue.js
    lore_payload = {
        "loreItems": parse_lore_full(wmap.get("Lore items", "")),
        "draedonLogs": parse_draedon_logs(wmap.get("Draedon's Logs", "")),
        "loreHub": _extract_bullets(wmap.get("Lore", ""), limit=30),
        "bestiaryFlavor": parse_bestiary_db(wmap.get("Template:Bestiary/db", "")),
        "npcQuotes": parse_npc_quotes(wmap),
        "statusMessages": parse_status_messages(wmap.get("Status messages", "")),
    }
    lore_kb = _write_chunk("lore-dialogue", "loreDialogue", lore_payload)

    # Chunk 2: wiki-encyclopedia.js
    dedicated_list = [
        {
            "item": strip_wikitext(r.get("Page") or "").strip(),
            "by": strip_wikitext(r.get("Dedicatee") or "").strip(),
            "reason": strip_wikitext(r.get("Reason") or "").strip(),
        }
        for r in (scraped.get("dedicated") or [])
        if r.get("Page")
    ]
    # Also fallback to items in calamity-data.js with `dedicated` if scraped.json didn't store raw dedicated
    if not dedicated_list:
        cal_raw = (DATA_DIR / "calamity-data.js").read_text(encoding="utf-8").strip()
        cal_json = json.loads(re.sub(r"^window\.CALAMITY_DATA\s*=\s*", "", cal_raw).rstrip(";"))
        dedicated_list = [
            {"item": it["name"], "by": it["dedicated"].get("by", ""), "reason": it["dedicated"].get("reason", "")}
            for it in cal_json["items"]
            if isinstance(it.get("dedicated"), dict)
        ]

    enc_payload = {
        "configOptions": parse_config_options(wmap.get("Configuration options", "")),
        "secretSeeds": parse_secret_seeds(wmap),
        "music": parse_music(wmap.get("Music", "")),
        "gameControls": parse_game_controls(wmap.get("Game controls", "")),
        "worldGeneration": parse_world_gen(wmap.get("World generation", "")),
        "dedicatedContent": dedicated_list,
        "communityMods": parse_community_mods(wmap.get("Community modifications", "")),
        "modCalls": parse_mod_calls(wmap.get("Mod Calls", "")),
    }
    enc_kb = _write_chunk("wiki-encyclopedia", "wikiEncyclopedia", enc_payload)

    # Chunk 3: combat-mechanics.js
    # Pull Cargo Debuffs (743) & ItemImmunities (70) straight via WikiClient (cached)
    raw_debuffs = client.cargo_all("Debuffs", "Item,Debuff,Chance,Duration")
    raw_item_imm = client.cargo_all("ItemImmunities", "Item,Debuff,Immunity")
    combat_payload = {
        "cooldownRack": parse_table_rows(wmap.get("Cooldown Rack", ""), limit=120),
        "dodge": {
            "rules": _extract_bullets(wmap.get("Dodge", ""), limit=15),
            "sources": parse_table_rows(wmap.get("Dodge", ""), limit=30),
        },
        "deathPrevention": {
            "priority": ["Nebulous Core", "Silva / Auric Tesla armor", "Permafrost's Concoction"],
            "rules": _extract_bullets(wmap.get("Death prevention", ""), limit=12),
            "sources": parse_table_rows(wmap.get("Death prevention", ""), limit=20),
        },
        "lifesteal": {
            "rules": _extract_bullets(wmap.get("Lifesteal", ""), limit=15),
            "items": parse_lifesteal_items(wmap.get("Lifestealing items", "")),
        },
        "pierceResistance": {
            "rules": _extract_bullets(wmap.get("Pierce resistance", ""), limit=15),
            "rows": parse_table_rows(wmap.get("Pierce resistance", ""), limit=100),
        },
        "immunityFrames": {"rules": _extract_bullets(wmap.get("Immunity frames", ""), limit=20)},
        "aggro": {
            "rules": _extract_bullets(wmap.get("Aggro", ""), limit=10),
            "items": parse_table_rows(wmap.get("Aggro", ""), limit=40),
        },
        "rarityTable": parse_table_rows(wmap.get("Rarity", ""), limit=60),
        "hudMechanics": {
            "bossHealthBar": _extract_bullets(wmap.get("Boss Health Bar", ""), limit=10),
            "flightTimeBar": _extract_bullets(wmap.get("Flight Time Bar", ""), limit=10),
            "speedrunTimer": parse_table_rows(wmap.get("Speedrun Timer", ""), limit=60),
            "charge": _extract_bullets(wmap.get("Charge", ""), limit=10),
        },
        "debuffDetails": {
            "itemDebuffs": [
                {
                    "item": strip_wikitext(r.get("Item") or ""),
                    "debuff": re.sub(r"\s*\(debuff\)$", "", strip_wikitext(r.get("Debuff") or ""), flags=re.I),
                    "chance": strip_wikitext(r.get("Chance") or ""),
                    "duration": strip_wikitext(r.get("Duration") or ""),
                }
                for r in raw_debuffs
                if r.get("Item") and r.get("Debuff")
            ],
            "itemImmunities": [
                {
                    "item": strip_wikitext(r.get("Item") or ""),
                    "debuff": strip_wikitext(r.get("Debuff") or ""),
                }
                for r in raw_item_imm
                if r.get("Item") and r.get("Debuff")
            ],
        },
    }
    combat_kb = _write_chunk("combat-mechanics", "combatMechanics", combat_payload)

    # Chunk 4: boss-guides.js (Guide:* namespace 10000)
    print("[build_phase4_chunks] 2/2 Discovering & fetching Guide:* strategy pages...")
    guide_titles: list[str] = []
    apcont = None
    while True:
        params = {
            "action": "query",
            "list": "allpages",
            "apnamespace": "10000",
            "apfilterredir": "nonredirects",
            "aplimit": "500",
        }
        if apcont:
            params["apcontinue"] = apcont
        d = client.get(params)
        for p in d.get("query", {}).get("allpages", []):
            t = p.get("title", "")
            if t.lower().endswith("strategies"):
                guide_titles.append(t)
        apcont = d.get("continue", {}).get("apcontinue")
        if not apcont:
            break

    gmap, _ = client.fetch_revisions(sorted(guide_titles), resolve_redirects=False)
    boss_guides = [parse_boss_guide_summary(t, gmap[t]) for t in sorted(guide_titles) if gmap.get(t)]
    bg_payload = {"count": len(boss_guides), "guides": boss_guides}
    bg_kb = _write_chunk("boss-guides", "bossGuides", bg_payload)

    print(
        f"[build_phase4_chunks] DONE ({client.net_calls} HTTP calls):\n"
        f"  lore-dialogue.js ({lore_kb:.1f} KB): loreItems={len(lore_payload['loreItems'])}, draedonLogs={len(lore_payload['draedonLogs'])}, "
        f"bestiaryFlavor={len(lore_payload['bestiaryFlavor'])}, npcQuotes={len(lore_payload['npcQuotes'])}, statusMessages={len(lore_payload['statusMessages'])}\n"
        f"  wiki-encyclopedia.js ({enc_kb:.1f} KB): configOptions={len(enc_payload['configOptions'])}, music={len(enc_payload['music'])}, "
        f"controls={len(enc_payload['gameControls'])}, worldGen={len(enc_payload['worldGeneration'])}, dedicated={len(enc_payload['dedicatedContent'])}, "
        f"communityMods={len(enc_payload['communityMods'])}, modCalls={len(enc_payload['modCalls'])}\n"
        f"  combat-mechanics.js ({combat_kb:.1f} KB): cooldowns={len(combat_payload['cooldownRack'])}, lifestealItems={len(combat_payload['lifesteal']['items'])}, "
        f"itemDebuffs={len(combat_payload['debuffDetails']['itemDebuffs'])}, itemImmunities={len(combat_payload['debuffDetails']['itemImmunities'])}\n"
        f"  boss-guides.js ({bg_kb:.1f} KB): guides={len(boss_guides)}"
    )


if __name__ == "__main__":
    main()
