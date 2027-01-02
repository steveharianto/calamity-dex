"""Phase 5 media builder: resolve real enemy sprites & real buff/debuff icons from official wikis.

Outputs committed lookup file:
  - scripts/data_modules/sprite_overrides.json
    {
      "vanillaEnemySprites": { "<lower enemy name>": "<real sprite filename>" },
      "vanillaBuffSprites":  { "<lower buff name>":  "<real buff icon filename>" },
      "calamityBuffSprites": { "<lower buff name>":  "<real cal buff icon filename>" }
    }
"""
from __future__ import annotations

import html
import json
import re
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data"
OUT_PATH = ROOT / "scripts" / "data_modules" / "sprite_overrides.json"
HEADERS = {"User-Agent": "CalamityDexBuilder/1.0 (static-wiki-pipeline)"}


def fetch_json(url: str) -> dict:
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=25) as r:
        return json.loads(r.read().decode("utf-8"))


def list_category_files(api_url: str, category: str) -> list[str]:
    files: list[str] = []
    cont = None
    while True:
        q = f"{api_url}?action=query&list=categorymembers&cmtitle={urllib.parse.quote(category)}&cmnamespace=6&cmlimit=500&format=json"
        if cont:
            q += "&cmcontinue=" + urllib.parse.quote(cont)
        d = fetch_json(q)
        for m in d.get("query", {}).get("categorymembers", []):
            title = m.get("title", "")
            if title.startswith("File:"):
                files.append(title.removeprefix("File:").replace(" ", "_"))
        cont = d.get("continue", {}).get("cmcontinue")
        if not cont:
            break
    return files


def strip_html(s: str) -> str:
    if not s:
        return ""
    s = html.unescape(s)
    s = re.sub(r'<span class="eico[^"]*"[^>]*>.*?</span></span>', "", s, flags=re.S)
    s = re.sub(r"\[\[([^|\]]+\|)?([^\]]+)\]\]", r"\2", s)
    s = re.sub(r"<[^>]+>", "", s)
    return re.sub(r"\s+", " ", s).strip()


def first_file(s: str) -> str:
    m = re.search(r"\[\[File:([^|\]]+)", s or "")
    return m.group(1).strip().replace(" ", "_") if m else ""


def build_vanilla_enemy_sprites(enemies: list[dict]) -> dict[str, str]:
    out: dict[str, str] = {}
    cargo_map: dict[str, str] = {}
    offset = 0
    while True:
        url = (
            "https://terraria.wiki.gg/api.php?action=cargoquery&tables=NPCs"
            f"&fields=name,npcid,image&limit=500&offset={offset}&format=json"
        )
        d = fetch_json(url)
        rows = [r["title"] for r in d.get("cargoquery", [])]
        if not rows:
            break
        for r in rows:
            nid = str(r.get("npcid") or "").split(",")[0].strip()
            if nid.isdigit() and int(nid) > 687:
                continue
            nm = strip_html(r.get("name") or "")
            img = first_file(r.get("image") or "")
            if nm and img:
                low = nm.lower()
                cargo_map.setdefault(low, img)
                clean_low = re.sub(r"\s*\([^)]+\)$", "", low).strip()
                cargo_map.setdefault(clean_low, img)
        if len(rows) < 500:
            break
        offset += 500

    # Manual fallbacks for compound/variant names whose Cargo image isn't exact 1:1
    manual = {
        "giant worm": "Giant_Worm.png",
        "digger": "Digger.png",
        "probe": "Probe.png",
        "leech": "Leech.png",
        "the hungry": "The_Hungry.png",
        "creeper": "Creeper.png",
        "ice mimic": "Ice_Mimic.gif",
        "jungle mimic": "Jungle_Mimic.gif",
        "dungeon guardian": "Dungeon_Guardian.png",
        "mechdusa": "Mechdusa.png",
        "baby slime": "Baby_Slime.png",
        "slimeling": "Slimeling.png",
        "bouncy slime": "Bouncy_Slime.gif",
        "crystal slime": "Crystal_Slime.gif",
        "heavenly slime": "Heavenly_Slime.gif",
        "spiked slime": "Spiked_Slime.png",
        "voodoo demon": "Voodoo_Demon.gif",
        "lost girl": "Lost_Girl.gif",
        "creature from the deep": "Creature_from_the_Deep.gif",
        "tainted ghoul": "Tainted_Ghoul.gif",
        "vile ghoul": "Vile_Ghoul.gif",
        "dreamer ghoul": "Dreamer_Ghoul.gif",
        "blue cultist archer": "Cultist_Archer.gif",
    }
    for e in enemies:
        if e.get("imgSrc") != "v" or e.get("kind") == "Critter":
            continue
        low = e["name"].lower()
        cur = e.get("img") or ""
        needs_fix = cur.endswith("_Banner.png") or low in manual
        if not needs_fix:
            continue
        if low in cargo_map:
            out[low] = cargo_map[low]
        elif re.sub(r"\s*\([^)]+\)$", "", low).strip() in cargo_map:
            out[low] = cargo_map[re.sub(r"\s*\([^)]+\)$", "", low).strip()]
        elif low in manual:
            out[low] = manual[low]
    return out


def _index_buff_files(files: list[str]) -> dict[str, str]:
    idx: dict[str, str] = {}
    for fn in files:
        if not fn.lower().endswith((".png", ".gif")):
            continue
        stem = re.sub(r"\.(png|gif)$", "", fn, flags=re.I).replace("_", " ").strip()
        low = stem.lower()
        idx.setdefault(low, fn)
        # Strip common suffixes like "(buff)", "(debuff)", "buff", "debuff"
        clean = re.sub(r"\s*\((?:buff|debuff|old)\)$", "", low).strip()
        if clean and clean != low:
            idx.setdefault(clean, fn)
        # Handle "Weapon Imbue- Cursed Flames.png" -> "weapon imbue: cursed flames"
        if " - " in clean:
            idx.setdefault(clean.replace(" - ", ": "), fn)
        if clean.startswith("weapon imbue "):
            idx.setdefault(clean.replace("weapon imbue ", "weapon imbue: ", 1), fn)
        if clean.endswith(" (flask)"):
            idx.setdefault(clean[: -len(" (flask)")], fn)
    return idx


def _match_buff_icon(name: str, idx: dict[str, str], is_flask: bool = False) -> str | None:
    low = name.lower().strip()
    candidates = [
        low,
        f"{low} (buff)",
        f"{low} (debuff)",
        f"{low} buff",
        low.replace(":", " -"),
        low.replace(":", ""),
        low.replace("!", ""),
        low.replace("'", ""),
    ]
    if is_flask or low.startswith("flask of "):
        base = low.replace("flask of ", "")
        candidates.insert(0, f"weapon imbue: {base}")
        candidates.insert(1, f"weapon imbue {base}")
    for c in candidates:
        if c in idx:
            return idx[c]
    return None


def main() -> None:
    cal_js = (DATA_DIR / "calamity-data.js").read_text(encoding="utf-8").strip()
    d = json.loads(re.sub(r"^window\.CALAMITY_DATA\s*=\s*", "", cal_js).rstrip(";"))

    print("[build_phase5_media] 1/3 Fetching Vanilla enemy sprites from terraria.wiki.gg Cargo NPCs...")
    van_enemy_sprites = build_vanilla_enemy_sprites(d["enemies"])
    print(f"  Mapped {len(van_enemy_sprites)} Vanilla enemy sprites")

    print("[build_phase5_media] 2/3 Fetching Vanilla buff/debuff icon lists...")
    v_buff_files = list_category_files("https://terraria.wiki.gg/api.php", "Category:Buff images")
    v_debuff_files = list_category_files("https://terraria.wiki.gg/api.php", "Category:Debuff images")
    v_idx = _index_buff_files(v_buff_files + v_debuff_files)
    van_buff_sprites: dict[str, str] = {}
    for bf in d["buffs"]:
        if bf.get("imgSrc") != "v":
            continue
        hit = _match_buff_icon(bf["name"], v_idx, is_flask=bf.get("kind") == "Flask")
        if hit:
            van_buff_sprites[bf["name"].lower()] = hit
    # Explicit verified overrides for buffs resprited/categorized differently on wiki
    van_buff_sprites["betsy's curse"] = "Betsy's_Curse.png"
    van_buff_sprites["oiled"] = "Oiled.png"
    print(f"  Fetched {len(v_buff_files)} buff + {len(v_debuff_files)} debuff files; mapped {len(van_buff_sprites)} Vanilla buffs")

    print("[build_phase5_media] 3/3 Fetching Calamity buff/debuff icon lists...")
    c_buff_files = list_category_files("https://calamitymod.wiki.gg/api.php", "Category:Calamity buff images")
    c_debuff_files = list_category_files("https://calamitymod.wiki.gg/api.php", "Category:Calamity debuff images")
    c_idx = _index_buff_files(c_buff_files + c_debuff_files)
    cal_buff_sprites: dict[str, str] = {}
    for bf in d["buffs"]:
        if bf.get("imgSrc") != "c":
            continue
        hit = _match_buff_icon(bf["name"], c_idx, is_flask=bf.get("kind") == "Flask")
        if hit:
            cal_buff_sprites[bf["name"].lower()] = hit
    print(f"  Fetched {len(c_buff_files)} cal buff + {len(c_debuff_files)} cal debuff files; mapped {len(cal_buff_sprites)} Calamity buffs")

    payload = {
        "vanillaEnemySprites": dict(sorted(van_enemy_sprites.items())),
        "vanillaBuffSprites": dict(sorted(van_buff_sprites.items())),
        "calamityBuffSprites": dict(sorted(cal_buff_sprites.items())),
    }
    OUT_PATH.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"[build_phase5_media] Saved {OUT_PATH}")


if __name__ == "__main__":
    main()
