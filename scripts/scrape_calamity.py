"""Step 2: Scrape live Calamity Mod v2.2.4 data from https://calamitymod.wiki.gg/api.php.

Uses ONLY documented MediaWiki API + Cargo API endpoints with polite throttling
and exponential backoff. Supports --cache to persist raw API responses under
data/raw/api_cache/ for fast offline re-parsing.

Outputs:
  - data/raw/calamity-scraped.json
  - data/demo-files.json (merged Vanilla + Calamity demo filenames)
"""
from __future__ import annotations

import argparse
import hashlib
import html
import json
import re
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data"
RAW_DIR = DATA_DIR / "raw"
CACHE_DIR = RAW_DIR / "api_cache"

API_URL = "https://calamitymod.wiki.gg/api.php"
HEADERS = {"User-Agent": "CalamityDexBuilder/1.0 (static-wiki-pipeline; polite-throttle)"}
THROTTLE_SEC = 0.18

# Strictly removed/historical or addon-only entities (v2.2.4 base Calamity guardrails)
HARD_BLACKLIST_LOWER = {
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
    "crystallite",
    "trapper bulb",
    "chaos serpent shard",
    "energy orb",
    "ancient feather",
    "ectoblood",
    "armored digger",
    "yharim's stimulants",
    "cadance potion",
    "triumph potion",
    "shattering potion",
    "profaned garden",
    "workshop",
    "sanguine tangerine plant",
    "fabsol's vodka",
    "blood orange",
    "elderberry",
    "dragonfruit",
    "celestial tracers",
    "elysian tracers",
    "drew's wings",
    "rune of kos",
    "supreme alchemist, cirrus",
    # Non-item plural gallery/index pages that embed Template:Item infobox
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
    # 53 Wiki-index / HUD overview stubs (Pass 1.5 prune, spec §5.4)
    "turrets",
    "monoliths",
    "wings",
    "fishing poles",
    "hooks",
    "seeking mechanisms",
    "spawn blockers",
    "bars",
    "ores",
    "basins",
    "bathtubs",
    "beds",
    "cages",
    "candelabras",
    "chandeliers",
    "chests",
    "dressers",
    "effigies",
    "grandfather clocks",
    "laboratory furniture",
    "lamps",
    "lanterns",
    "living fire blocks",
    "pianos",
    "sconce",
    "sofas",
    "toilets",
    "wall mounted bulbs",
    "bookcases",
    "sinks",
    "work benches",
    "ancient god slayer set",
    "calamitous set",
    "legacy vanity headpieces",
    "luci's set",
    "old hunter set",
    "set of calamity",
    "the high-flying finery",
    "xyk's blessing",
    "adrenaline meter",
    "boss health bar",
    "charge meter",
    "draedon's logs",
    "enchantment",
    "flight time bar",
    "pots",
    "rage meter",
    "schematics",
    "speedrun timer",
    "the stealth meter",
    "tinkerer vouchers",
    "treasure bag",
    "vents",
}

CALAMITY_STATION_ALIASES = {
    "": "By Hand",
    "By Hand": "By Hand",
    "Iron Anvil": "Iron / Lead Anvil",
    "Lead Anvil": "Iron / Lead Anvil",
    "Iron or Lead Anvil": "Iron / Lead Anvil",
    "Mythril Anvil": "Mythril / Orichalcum Anvil",
    "Orichalcum Anvil": "Mythril / Orichalcum Anvil",
    "Mythril or Orichalcum Anvil": "Mythril / Orichalcum Anvil",
    "Adamantite Forge": "Adamantite / Titanium Forge",
    "Titanium Forge": "Adamantite / Titanium Forge",
    "Adamantite or Titanium Forge": "Adamantite / Titanium Forge",
    "Demon Altar": "Demon / Crimson Altar",
    "Crimson Altar": "Demon / Crimson Altar",
    "Demon or Crimson Altar": "Demon / Crimson Altar",
    "Shimmer Transmutation": "Shimmer",
    "Alchemy Table only": "Alchemy Table",
    "Placed Bottle only": "Placed Bottle",
    "Placed Bottle or Alchemy Table": "Placed Bottle",
    "Exhume": "Altar of the Accursed (Exhume)",
    "Heavy Work Bench": "Heavy Assembler",
    "Heavy Work Bench and Ecto Mist": "Heavy Assembler and Ecto Mist",
    "Iron Anvil and Ecto Mist": "Iron Anvil and Ecto Mist",
    "Lead Anvil and Ecto Mist": "Iron Anvil and Ecto Mist",
    "Mythril Anvil and Ecto Mist": "Mythril / Orichalcum Anvil and Ecto Mist",
    "Orichalcum Anvil and Ecto Mist": "Mythril / Orichalcum Anvil and Ecto Mist",
    "Work Bench and Chair": "Work Bench",
    "Cooking Pot or Cauldron": "Cooking Pot",
}

RE_HTML_COMMENT = re.compile(r"<!--.*?-->", re.S)
RE_REF = re.compile(r"<ref[^>]*>.*?</ref>|<ref[^/]*/>", re.S | re.I)
RE_TAG = re.compile(r"<[^>]+>")
RE_BR = re.compile(r"<br\s*/?>", re.I)
RE_WS = re.compile(r"\s+")
RE_INT = re.compile(r"-?\d+")
RE_FLOAT = re.compile(r"-?\d+(?:\.\d+)?")


class WikiClient:
    def __init__(self, use_cache: bool) -> None:
        self.use_cache = use_cache
        self.last_call = 0.0
        self.net_calls = 0
        if use_cache:
            CACHE_DIR.mkdir(parents=True, exist_ok=True)

    def _cache_path(self, key: str) -> Path:
        digest = hashlib.sha256(key.encode("utf-8")).hexdigest()[:24]
        safe = re.sub(r"[^a-zA-Z0-9_-]+", "_", key[:48]).strip("_")
        return CACHE_DIR / f"{safe}_{digest}.json"

    def get(self, params: dict) -> dict:
        norm = {k: str(v) for k, v in sorted(params.items())}
        norm.setdefault("format", "json")
        cache_key = json.dumps(norm, sort_keys=True, ensure_ascii=False)
        cpath = self._cache_path(cache_key)
        if self.use_cache and cpath.is_file():
            return json.loads(cpath.read_text(encoding="utf-8"))

        url = API_URL + "?" + urllib.parse.urlencode(norm)
        last_err: Exception | None = None
        for attempt, delay in enumerate((0.0, 1.5, 3.0, 6.0, 12.0)):
            if delay > 0:
                time.sleep(delay)
            elapsed = time.monotonic() - self.last_call
            if elapsed < THROTTLE_SEC:
                time.sleep(THROTTLE_SEC - elapsed)
            try:
                req = urllib.request.Request(url, headers=HEADERS)
                self.last_call = time.monotonic()
                self.net_calls += 1
                with urllib.request.urlopen(req, timeout=30) as resp:
                    payload = json.loads(resp.read().decode("utf-8"))
                if self.use_cache:
                    cpath.write_text(json.dumps(payload, ensure_ascii=False), encoding="utf-8")
                return payload
            except (urllib.error.URLError, ConnectionResetError, TimeoutError, json.JSONDecodeError) as e:
                last_err = e
                if isinstance(e, urllib.error.HTTPError) and e.code not in (429, 500, 502, 503, 504):
                    raise
                print(f"  [retry {attempt + 1}] {type(e).__name__}: {e}")
        raise RuntimeError(f"Failed API request after retries: {url[:160]} -> {last_err}")

    def cargo_all(self, table: str, fields: str, where: str = "") -> list[dict]:
        rows: list[dict] = []
        offset = 0
        limit = 500
        while True:
            params = {
                "action": "cargoquery",
                "tables": table,
                "fields": fields,
                "limit": limit,
                "offset": offset,
            }
            if where:
                params["where"] = where
            data = self.get(params)
            batch = [x.get("title", {}) for x in data.get("cargoquery", [])]
            rows.extend(batch)
            if len(batch) < limit:
                break
            offset += limit
        print(f"  Cargo {table}: {len(rows)} rows")
        return rows

    def category_members(self, category: str) -> set[str]:
        titles: set[str] = set()
        cmcontinue = ""
        while True:
            params = {
                "action": "query",
                "list": "categorymembers",
                "cmtitle": category if category.startswith("Category:") else f"Category:{category}",
                "cmnamespace": "0",
                "cmlimit": "500",
            }
            if cmcontinue:
                params["cmcontinue"] = cmcontinue
            data = self.get(params)
            for m in data.get("query", {}).get("categorymembers", []):
                if m.get("title"):
                    titles.add(m["title"])
            cmcontinue = data.get("continue", {}).get("cmcontinue", "")
            if not cmcontinue:
                break
        return titles

    def embedded_in(self, template: str) -> set[str]:
        titles: set[str] = set()
        eicontinue = ""
        while True:
            params = {
                "action": "query",
                "list": "embeddedin",
                "eititle": template if template.startswith("Template:") else f"Template:{template}",
                "einamespace": "0",
                "eilimit": "500",
            }
            if eicontinue:
                params["eicontinue"] = eicontinue
            data = self.get(params)
            for m in data.get("query", {}).get("embeddedin", []):
                if m.get("title"):
                    titles.add(m["title"])
            eicontinue = data.get("continue", {}).get("eicontinue", "")
            if not eicontinue:
                break
        return titles

    def fetch_revisions(self, titles: list[str], resolve_redirects: bool = False) -> tuple[dict[str, str], dict[str, str]]:
        """Batch fetch wikitext 50 pages per call. Returns (title->wikitext, redirect_from->redirect_to)."""
        unique = sorted(set(t for t in titles if t))
        pages_out: dict[str, str] = {}
        redirects_out: dict[str, str] = {}
        batch_size = 50
        for i in range(0, len(unique), batch_size):
            chunk = unique[i : i + batch_size]
            params = {
                "action": "query",
                "titles": "|".join(chunk),
                "prop": "revisions",
                "rvprop": "content",
                "rvslots": "main",
            }
            if resolve_redirects:
                params["redirects"] = "1"
            data = self.get(params)
            q = data.get("query", {})
            for r in q.get("redirects", []):
                redirects_out[r["from"]] = r["to"]
            for p in q.get("pages", {}).values():
                if p.get("missing") is not None:
                    continue
                t = p.get("title")
                revs = p.get("revisions") or []
                if t and revs:
                    text = revs[0].get("slots", {}).get("main", {}).get("*", "")
                    if text:
                        pages_out[t] = text
        return pages_out, redirects_out

    def resolve_files(self, filenames: list[str]) -> tuple[dict[str, str], set[str]]:
        """Batch resolve File: redirects & existence (50 titles/call). Returns (redir_map, existing_files)."""
        unique = sorted(set(f.replace(" ", "_") for f in filenames if f))
        redir_map: dict[str, str] = {}
        existing: set[str] = set()
        batch_size = 50
        for i in range(0, len(unique), batch_size):
            chunk = unique[i : i + batch_size]
            params = {
                "action": "query",
                "titles": "|".join(f"File:{fn.replace('_', ' ')}" for fn in chunk),
                "prop": "imageinfo",
                "iiprop": "url",
                "redirects": "1",
            }
            data = self.get(params)
            q = data.get("query", {})
            norm_map = {n["from"]: n["to"] for n in q.get("normalized", [])}
            for r in q.get("redirects", []):
                frm = r["from"].removeprefix("File:").replace(" ", "_")
                to = r["to"].removeprefix("File:").replace(" ", "_")
                redir_map[frm] = to
            for p in q.get("pages", {}).values():
                if p.get("missing") is None and p.get("title", "").startswith("File:"):
                    fn = p["title"].removeprefix("File:").replace(" ", "_")
                    existing.add(fn)
            # Also map normalized forms
            for orig, norm in norm_map.items():
                o_fn = orig.removeprefix("File:").replace(" ", "_")
                n_fn = norm.removeprefix("File:").replace(" ", "_")
                if n_fn in redir_map:
                    redir_map[o_fn] = redir_map[n_fn]
                elif o_fn != n_fn and n_fn in existing:
                    redir_map[o_fn] = n_fn
        return redir_map, existing

    def fetch_demo_files(self) -> list[str]:
        demos: set[str] = set()
        # 1. Search namespace 6 for intitle:demo
        sroffset = 0
        while True:
            params = {
                "action": "query",
                "list": "search",
                "srnamespace": "6",
                "srsearch": "intitle:demo",
                "srlimit": "500",
                "sroffset": str(sroffset),
            }
            data = self.get(params)
            results = data.get("query", {}).get("search", [])
            for r in results:
                title = r.get("title", "")
                if title.startswith("File:"):
                    fn = title.removeprefix("File:").replace(" ", "_")
                    if re.search(r"_\(demo\)\.(gif|mp4)$", fn, re.I):
                        demos.add(fn)
            cont = data.get("continue", {}).get("sroffset")
            if cont is None or not results:
                break
            sroffset = int(cont)
        # Filter out removed pre-rework / deleted Calamity demo GIFs
        removed_demos = {
            "Alpha_Virus_(demo).gif",
            "Asteroid_Staff_(demo).gif",
            "Crimsaber_(demo).gif",
            "Disseminator_(demo).gif",
            "Divine_Retribution_(demo).gif",
            "Exo_Gladius_(demo).gif",
            "Hadopelagic_Echo_(demo).gif",
            "Holiday_Halberd_(demo).gif",
            "Nychthemeron_(demo).gif",
            "Stratus_Sphere_(demo).gif",
            "Sylvan_Slasher_(demo).gif",
            "Triploon_(demo).gif",
            "Wrath_of_the_Ancients_(demo).gif",
        }
        return sorted(d for d in demos if d not in removed_demos)


# ---------------------------------------------------------------------------
# Wikitext balanced-brace template & text cleaning utilities
# ---------------------------------------------------------------------------

def extract_templates(wikitext: str, target_names: set[str]) -> list[tuple[str, dict[str, str], list[str]]]:
    """Balanced-brace scanner for {{template ...}} invocations matching target_names (lowercased)."""
    results: list[tuple[str, dict[str, str], list[str]]] = []
    n = len(wikitext)
    i = 0
    while i < n - 1:
        if wikitext[i] == "{" and wikitext[i + 1] == "{":
            # Skip {{{param}}}
            if i + 2 < n and wikitext[i + 2] == "{":
                i += 3
                continue
            start = i + 2
            depth = 2
            j = start
            while j < n and depth > 0:
                if j + 1 < n and wikitext[j] == "{" and wikitext[j + 1] == "{":
                    depth += 2
                    j += 2
                elif j + 1 < n and wikitext[j] == "}" and wikitext[j + 1] == "}":
                    depth -= 2
                    j += 2
                else:
                    j += 1
            if depth == 0:
                inner = wikitext[start : j - 2]
                # Split top-level pipes (ignoring pipes inside nested {{}} or [[]])
                parts = split_top_level(inner, "|")
                if parts:
                    tname = parts[0].strip().lower().replace("_", " ")
                    if tname in target_names:
                        named: dict[str, str] = {}
                        positional: list[str] = []
                        for p in parts[1:]:
                            eq_idx = find_top_level_char(p, "=")
                            if eq_idx != -1:
                                k = p[:eq_idx].strip().lower()
                                v = p[eq_idx + 1 :].strip()
                                named[k] = v
                            else:
                                positional.append(p.strip())
                        results.append((tname, named, positional))
                # Recurse into inner in case target template is wrapped inside {{infobox wrapper|...}}
                if any(tn in inner.lower() for tn in target_names):
                    results.extend(extract_templates(inner, target_names))
                i = j
                continue
        i += 1
    return results


def split_top_level(text: str, sep: str) -> list[str]:
    out: list[str] = []
    buf: list[str] = []
    b_depth = 0  # {{ }}
    s_depth = 0  # [[ ]]
    i = 0
    n = len(text)
    while i < n:
        ch = text[i]
        if i + 1 < n and ch == "{" and text[i + 1] == "{":
            b_depth += 1
            buf.append("{{")
            i += 2
            continue
        if i + 1 < n and ch == "}" and text[i + 1] == "}":
            b_depth = max(0, b_depth - 1)
            buf.append("}}")
            i += 2
            continue
        if i + 1 < n and ch == "[" and text[i + 1] == "[":
            s_depth += 1
            buf.append("[[")
            i += 2
            continue
        if i + 1 < n and ch == "]" and text[i + 1] == "]":
            s_depth = max(0, s_depth - 1)
            buf.append("]]")
            i += 2
            continue
        if ch == sep and b_depth == 0 and s_depth == 0:
            out.append("".join(buf))
            buf = []
            i += 1
            continue
        buf.append(ch)
        i += 1
    out.append("".join(buf))
    return out


def find_top_level_char(text: str, target: str) -> int:
    b_depth = 0
    s_depth = 0
    i = 0
    n = len(text)
    while i < n:
        ch = text[i]
        if i + 1 < n and ch == "{" and text[i + 1] == "{":
            b_depth += 1
            i += 2
            continue
        if i + 1 < n and ch == "}" and text[i + 1] == "}":
            b_depth = max(0, b_depth - 1)
            i += 2
            continue
        if i + 1 < n and ch == "[" and text[i + 1] == "[":
            s_depth += 1
            i += 2
            continue
        if i + 1 < n and ch == "]" and text[i + 1] == "]":
            s_depth = max(0, s_depth - 1)
            i += 2
            continue
        if ch == target and b_depth == 0 and s_depth == 0:
            return i
        i += 1
    return -1


def expand_inline_templates(text: str) -> str:
    """Resolve common Calamity wiki inline templates into clean plain text (never leaving {{dv|...}})."""
    if not text:
        return ""
    s = html.unescape(text)
    s = RE_HTML_COMMENT.sub("", s)
    s = RE_REF.sub("", s)

    # Iteratively resolve innermost {{...}} templates
    def _replace_template(m: re.Match) -> str:
        inner = m.group(1)
        parts = inner.split("|")
        name = parts[0].strip().lower().replace("_", " ")
        args = [p.strip() for p in parts[1:]]
        pos = [a for a in args if "=" not in a]
        kv = {}
        for a in args:
            if "=" in a:
                k, v = a.split("=", 1)
                kv[k.strip().lower()] = v.strip()

        if name in ("color", "c"):
            return pos[0] if pos else ""
        if name == "key":
            kmap = {
                "open": "Right Click",
                "use": "Left Click",
                "jump": "Space",
                "up": "Up",
                "down": "Down",
                "left": "Left",
                "right": "Right",
                "grapple": "Grapple",
                "mount": "Mount",
                "heal": "Quick Heal",
                "mana": "Quick Mana",
                "buff": "Quick Buff",
                "inv": "Inventory",
                "map": "Map",
                "smart": "Smart Cursor",
                "shift": "Shift",
            }
            if pos:
                raw_k = pos[0].strip().lower()
                return kmap.get(raw_k, pos[0].strip().title())
            return ""
        if name == "item":
            if kv.get("mode") == "image":
                return ""
            if len(pos) >= 2 and pos[1]:
                return pos[1]
            return pos[0] if pos else ""
        if name == "dv":
            # {{dv|classic|expert|rev|master|death}}
            vals = [v for v in pos if v]
            return " / ".join(vals)
        if name == "kbauto":
            if pos and re.fullmatch(r"\d+(?:\.\d+)?", pos[0]):
                return f"{pos[0]}%"
            return pos[0] if pos else ""
        if name == "life regen":
            if pos and re.fullmatch(r"-?\d+(?:\.\d+)?", pos[0]):
                val = float(pos[0]) / 2.0
                s_val = f"{int(val)}" if val.is_integer() else f"{val:g}"
                return f"{s_val} HP/s life regen"
            return "life regen"
        if name == "value":
            return format_coins(parse_value_copper(pos))
        if name == "pc":
            return f"{pos[0]}p" if pos else ""
        if name == "gc":
            return f"{pos[0]}g" if pos else ""
        if name == "sc":
            return f"{pos[0]}s" if pos else ""
        if name == "cc":
            return f"{pos[0]}c" if pos else ""
        if name in ("coin", "coins"):
            return pos[0] if pos else ""
        if name in ("sic", "eicons", "icons", "icon", "sound", "nbsp", "!", "-"):
            if name == "nbsp":
                return " "
            return ""
        if name in ("chance", "f2p"):
            if len(pos) >= 2 and re.fullmatch(r"\d+", pos[0]) and re.fullmatch(r"\d+", pos[1]):
                num, den = int(pos[0]), int(pos[1])
                if den > 0:
                    pct = (num / den) * 100.0
                    pct_s = f"{pct:.2f}".rstrip("0").rstrip(".")
                    return f"{num}/{den} ({pct_s}%)"
            return pos[0] if pos else ""
        if name == "percent":
            return pos[0] if pos else ""
        if name in ("buff", "debuff", "npc", "boss"):
            return pos[0] if pos else ""
        if name in ("wikipedia", "tgc", "w"):
            return pos[1] if len(pos) >= 2 and pos[1] else (pos[0] if pos else "")
        if name == "duration":
            return pos[0] if pos else ""
        if name in ("expert", "master", "revengeance", "death", "classic", "hardmode", "pre-hardmode"):
            return pos[0] if pos else name.title()
        # Fallback: return first positional argument if meaningful
        if pos and len(pos[0]) < 80:
            return pos[0]
        return ""

    innermost = re.compile(r"\{\{([^{}]+)\}\}")
    for _ in range(8):
        nxt = innermost.sub(_replace_template, s)
        if nxt == s:
            break
        s = nxt
    return s


def strip_wikitext(text: str, br_sep: str = " ") -> str:
    if not text:
        return ""
    s = expand_inline_templates(text)
    # Remove [[File:...]] / [[Image:...]]
    s = re.sub(r"\[\[(?:File|Image):[^\]]+\]\]", "", s, flags=re.I)
    # Resolve [[target|label]] -> label, [[target]] -> target (strip tgc: prefix)
    def _link(m: re.Match) -> str:
        inner = m.group(1)
        if "|" in inner:
            return inner.split("|")[-1].strip()
        return re.sub(r"^(?:tgc|vanilla):", "", inner, flags=re.I).strip()

    s = re.sub(r"\[\[([^\]]+)\]\]", _link, s)
    # External links [url label] -> label
    s = re.sub(r"\[https?://\S+\s+([^\]]+)\]", r"\1", s)
    s = re.sub(r"\[https?://\S+\]", "", s)
    s = RE_BR.sub(br_sep, s)
    s = RE_TAG.sub("", s)
    s = s.replace("'''", "").replace("''", "")
    s = s.replace("\u200b", "").replace("\ufeff", "").replace("\xa0", " ")
    if br_sep == "\n":
        lines = [RE_WS.sub(" ", ln).strip() for ln in s.splitlines()]
        return "\n".join(ln for ln in lines if ln)
    return RE_WS.sub(" ", s).strip()


def parse_value_copper(pos_args: list[str]) -> int:
    """Parse {{value|p|g|s|c}} positional arguments into copper."""
    nums = []
    for a in pos_args[:4]:
        m = RE_INT.search(a)
        nums.append(int(m.group(0)) if m else 0)
    while len(nums) < 4:
        nums.append(0)
    p, g, s, c = nums[:4]
    return p * 1_000_000 + g * 10_000 + s * 100 + c


def parse_sell_copper(raw: str) -> int:
    if not raw:
        return 0
    low = raw.lower()
    if "no value" in low:
        return 0
    tmpls = extract_templates(raw, {"value", "pc", "gc", "sc", "cc", "coin"})
    total = 0
    for tname, _kv, pos in tmpls:
        if tname == "value":
            total += parse_value_copper(pos)
        elif tname == "pc" and pos:
            m = RE_FLOAT.search(pos[0])
            if m:
                total += int(round(float(m.group(0)) * 1_000_000))
        elif tname == "gc" and pos:
            m = RE_FLOAT.search(pos[0])
            if m:
                total += int(round(float(m.group(0)) * 10_000))
        elif tname == "sc" and pos:
            m = RE_FLOAT.search(pos[0])
            if m:
                total += int(round(float(m.group(0)) * 100))
        elif tname == "cc" and pos:
            m = RE_INT.search(pos[0])
            if m:
                total += int(m.group(0))
    if total > 0:
        return total
    # Plain coin text fallback like "10g 50s"
    txt = strip_wikitext(raw)
    for mult, ch in ((1_000_000, "p"), (10_000, "g"), (100, "s"), (1, "c")):
        m = re.search(rf"(\d+)\s*{ch}\b", txt, re.I)
        if m:
            total += int(m.group(1)) * mult
    return total


def format_coins(copper: int) -> str:
    if copper <= 0:
        return ""
    p, rem = divmod(copper, 1_000_000)
    g, rem = divmod(rem, 10_000)
    s, c = divmod(rem, 100)
    parts = []
    if p:
        parts.append(f"{p}p")
    if g:
        parts.append(f"{g}g")
    if s:
        parts.append(f"{s}s")
    if c:
        parts.append(f"{c}c")
    return " ".join(parts)


def parse_rarity(raw: str, page_cats: set[str]) -> int | str:
    s = strip_wikitext(raw).strip().lower()
    if s in ("da", "dark orange", "draedon's arsenal", "draedon"):
        return "da"
    if s in ("rainbow", "expert", "-12"):
        return -12
    if s in ("fiery red", "master", "-13"):
        return -13
    if s in ("quest", "amber", "-11"):
        return -11
    if s in ("gray", "-1"):
        return -1
    m = RE_INT.search(s)
    if m:
        val = int(m.group(0))
        if val in (-13, -12, -1) or 0 <= val <= 18:
            return val
    # Category fallback
    if "da" in page_cats:
        return "da"
    for r in range(18, 11, -1):
        if f"r{r}" in page_cats:
            return r
    return 0


def parse_first_int(raw: str) -> int | None:
    if not raw:
        return None
    txt = strip_wikitext(raw)
    m = RE_INT.search(txt.replace(",", ""))
    return int(m.group(0)) if m else None


def parse_first_num(raw: str) -> int | float | None:
    if not raw:
        return None
    txt = strip_wikitext(raw)
    m = RE_FLOAT.search(txt.replace(",", ""))
    if not m:
        return None
    f = float(m.group(0))
    return int(f) if f.is_integer() else round(f, 2)


def normalize_damagetype(raw: str) -> tuple[str, bool]:
    """Return (canonical_cls, is_true_melee). NEVER puts 'True Melee' in st.cls!"""
    s = strip_wikitext(raw).strip().lower()
    if not s:
        return ("", False)
    if "true melee" in s:
        return ("Melee", True)
    if "melee" in s:
        return ("Melee", False)
    if "ranged" in s:
        return ("Ranged", False)
    if "magic" in s:
        return ("Magic", False)
    if "summon" in s:
        return ("Summon", False)
    if "rogue" in s or "throwing" in s:
        return ("Rogue", False)
    if "classless" in s or "typeless" in s or "generic" in s:
        return ("Classless", False)
    return ("", False)


def extract_image_from_infobox(kv: dict[str, str], item_name: str, valid_images: set[str]) -> str:
    # 1. Explicit image param
    for key in ("image", "imagefile"):
        val = (kv.get(key) or "").strip()
        if val:
            m = re.search(r"\[\[(?:File|Image):([^|\]]+)", val, re.I)
            fn = m.group(1).strip() if m else re.sub(r"^File:", "", val, flags=re.I).strip()
            fn = fn.replace(" ", "_")
            if re.search(r"\.(png|gif|jpg|jpeg|webp)$", fn, re.I):
                return fn

    # 2. imagealt param — prefer matching item_name or non-(Sheathed) sprite
    alt = (kv.get("imagealt") or "").strip()
    if alt:
        files = [m.strip().replace(" ", "_") for m in re.findall(r"\[\[(?:File|Image):([^|\]]+)", alt, re.I)]
        if files:
            # Prefer exact match to item_name (.gif or .png)
            base = item_name.replace(" ", "_").lower()
            for f in files:
                if f.lower() in (f"{base}.gif", f"{base}.png"):
                    return f
            # Otherwise skip "(Sheathed)" / "(Placed)" if another exists
            non_sheathed = [f for f in files if "sheathed" not in f.lower() and "placed" not in f.lower()]
            return non_sheathed[0] if non_sheathed else files[0]

    # 3. Default <Item_Name>.png or .gif if in valid_images
    cand_png = f"{item_name.replace(' ', '_')}.png"
    cand_gif = f"{item_name.replace(' ', '_')}.gif"
    if cand_png in valid_images:
        return cand_png
    if cand_gif in valid_images:
        return cand_gif
    return cand_png


def classify_calamity_item(
    name: str,
    types: set[str],
    dmg: int | None,
    cls: str,
    bodyslot: str,
    pick: str,
    axe: str,
    hammer: str,
    fish: str,
    hheal: int | None,
    mheal: int | None,
    bait: str,
    is_rogue_cat: bool,
) -> str:
    if "vanity" in types and "armor" not in types:
        return "vanity"
    if "dye" in types:
        return "vanity"
    if "armor" in types or bodyslot in ("helmet", "shirt", "pants"):
        return "armor"
    if types & {"accessory", "shield", "boots", "wings", "hook"}:
        if "hook" in types:
            return "tools"
        return "accessories"
    if types & {"ammunition", "ammo", "bait"} or bait:
        return "ammo"
    if types & {"potion", "food", "alcohol", "drink", "flask"} or hheal or mheal:
        return "potions"
    if "crafting station" in types:
        return "stations"
    if types & {"pet summon", "mount summon", "boss summon", "event summon", "light pet", "summoning"}:
        return "summons"
    if "tool" in types or any([pick, axe, hammer, fish]):
        return "tools"
    if "weapon" in types or is_rogue_cat or (dmg and dmg > 0 and cls):
        return "weapons"
    if "crafting material" in types or "bar" in types or "ore" in types:
        return "materials"
    if types & {
        "block", "brick", "wall", "furniture", "light source", "mechanism",
        "storage", "platform", "painting", "banner", "trophy", "relic",
        "music box", "monolith", "fountain", "pylon", "placing", "furniture set",
    }:
        return "blocks"
    if name.endswith((" Trophy", " Relic", " Banner", " Wall", " Brick", " Block", " Platform", " Chair", " Table", " Door", " Bed", " Chest", " Chandelier", " Lamp", " Lantern", " Candelabra", " Candle", " Clock", " Piano", " Sink", " Sofa", " Bathtub", " Bookcase", " Dresser", " Toilet", " Work Bench", " Painting", " Monolith", " Fountain", " Pylon")):
        if name.endswith(" Candle") and any(k in name for k in ("Spite", "Vigor", "Resilience", "Limber", "Weightless", "Chaos", "Tranquility")):
            return "stations"
        if name.endswith(" Work Bench"):
            return "stations"
        return "blocks"
    if name.endswith(" Mask"):
        return "vanity"
    if name.startswith("Music Box ("):
        return "accessories"
    if name.startswith("Treasure Bag (") or name.endswith(" Crate"):
        return "misc"
    if "vanity" in types:
        return "vanity"
    return "misc"


def parse_tooltip_lines(raw: str) -> list[str]:
    if not raw:
        return []
    txt = strip_wikitext(raw, br_sep="\n")
    lines = []
    for ln in txt.splitlines():
        ln = ln.strip()
        if not ln:
            continue
        # Strip pure flavor quotes in single/double quotes if there are multiple lines
        if (ln.startswith("'") and ln.endswith("'") and len(ln) > 4) or (ln.startswith('"') and ln.endswith('"') and len(ln) > 4):
            continue
        lines.append(ln)
    return lines[:10]


def parse_item_infoboxes_on_page(
    page_title: str,
    wikitext: str,
    valid_images: set[str],
    cat_flags: dict[str, set[str]],
) -> tuple[list[dict], dict | None]:
    """Parse all {{item infobox}} templates on a wiki page.
    Returns (list_of_items, optional_armor_set_metadata).
    """
    tmpls = extract_templates(wikitext, {"item infobox"})
    if not tmpls:
        return ([], None)

    is_armor_set_page = page_title in cat_flags["armor_sets"]
    page_rare_default: int | str = 0
    page_hm_default = 2 if page_title in cat_flags["postml"] else (1 if page_title in cat_flags["hm"] else 0)
    page_cats = set()
    for r in range(12, 19):
        if page_title in cat_flags[f"r{r}"]:
            page_cats.add(f"r{r}")
    if page_title in cat_flags["da"]:
        page_cats.add("da")

    # Find top-level set infobox defaults if present
    armor_set_meta: dict | None = None
    items_out: list[dict] = []

    for idx, (_tname, kv, _pos) in enumerate(tmpls):
        types_raw = " / ".join(
            kv.get(k, "") for k in ("type", "type2", "type3", "listcat") if kv.get(k)
        )
        types = {
            t.strip().lower()
            for t in re.split(r"[,/^;|]+", strip_wikitext(types_raw))
            if t.strip()
        }
        is_set_box = ("set" in types and "armor" in types) or (
            idx == 0 and is_armor_set_page and not kv.get("body slot") and not kv.get("bodyslot")
        )

        # Infer page defaults from first infobox
        if idx == 0:
            if kv.get("rare"):
                page_rare_default = parse_rarity(kv["rare"], page_cats)
            elif page_cats:
                page_rare_default = parse_rarity("", page_cats)
            if (kv.get("postml") or "").strip().lower() in ("yes", "1", "true"):
                page_hm_default = 2
            elif (kv.get("hardmode") or "").strip().lower() in ("yes", "1", "true"):
                page_hm_default = max(page_hm_default, 1)

        if is_set_box:
            # Capture armor set summary metadata, do NOT emit the set itself as an ItemEntry
            set_name = strip_wikitext(kv.get("name") or page_title) or page_title
            def_str = strip_wikitext(kv.get("defense") or "")
            bonus_lines = parse_tooltip_lines(kv.get("setbonus") or "")
            armor_set_meta = {
                "name": set_name,
                "page": page_title,
                "def": def_str,
                "bonus": bonus_lines,
                "hm": page_hm_default,
                "pieces": [],
            }
            continue

        # Individual item infobox
        raw_name = strip_wikitext(kv.get("name") or "")
        # Canonical collision disambiguation for the 2 same-name Calamity pets!
        if page_title.lower() == "pineapple (calamity)":
            item_name = "Pineapple (Calamity)"
        elif page_title.lower() == "trash can (pet)":
            item_name = "Trash Can (Pet)"
        elif raw_name:
            item_name = raw_name
        else:
            item_name = page_title

        if not item_name or item_name.lower() in HARD_BLACKLIST_LOWER:
            continue

        bodyslot = strip_wikitext(kv.get("body slot") or kv.get("bodyslot") or "").strip().lower()
        slot_map = {"helmet": "Head", "head": "Head", "shirt": "Body", "body": "Body", "pants": "Legs", "legs": "Legs"}

        dmg = parse_first_int(kv.get("damage") or "")
        cls, is_true_melee = normalize_damagetype(kv.get("damagetype") or "")
        if not cls and (page_title in cat_flags["rogue"] or item_name in cat_flags["rogue"]):
            cls = "Rogue"
        crit = parse_first_int(kv.get("critical") or "")
        spd = parse_first_int(kv.get("use") or kv.get("usetime") or "")
        kb = parse_first_num(kv.get("knockback") or "")
        vel = parse_first_num(kv.get("velocity") or "")
        mana = parse_first_int(kv.get("mana") or "")
        defense = parse_first_int(kv.get("defense") or "")
        auto = (kv.get("auto") or kv.get("autoswing") or "").strip().lower() in ("yes", "1", "true")
        pick = strip_wikitext(kv.get("pick") or "")
        pick_req = strip_wikitext(kv.get("pickreq") or "")
        axe = strip_wikitext(kv.get("axe") or "")
        hammer = strip_wikitext(kv.get("hammer") or "")
        fish = strip_wikitext(kv.get("fish") or kv.get("fishing") or "")
        bait = strip_wikitext(kv.get("bait") or "")
        tspd = parse_first_int(kv.get("toolspeed") or "")
        rng = parse_first_int(kv.get("bonus") or "")
        hheal = parse_first_int(kv.get("heal") or kv.get("hheal") or "")
        mheal = parse_first_int(kv.get("mheal") or "")
        charge = parse_first_int(kv.get("charge") or "")
        consumable = (kv.get("consumable") or "").strip().lower() in ("yes", "1", "true")

        stack = parse_first_int(kv.get("stack") or "") or 1
        research = parse_first_int(kv.get("research") or "") or 1
        rare = parse_rarity(kv["rare"], page_cats) if kv.get("rare") else page_rare_default
        hm = page_hm_default
        if (kv.get("postml") or "").strip().lower() in ("yes", "1", "true"):
            hm = 2
        elif (kv.get("hardmode") or "").strip().lower() in ("yes", "1", "true"):
            hm = max(hm, 1)
        elif isinstance(rare, int) and rare >= 12:
            hm = 2

        sell_copper = parse_sell_copper(kv.get("sell") or "")
        sell_str = format_coins(sell_copper)

        buffs = []
        debuffs = []
        for k, v in kv.items():
            if re.fullmatch(r"buff\d*", k) and v:
                bn = strip_wikitext(v).strip()
                bn = re.sub(r"\s*\(buff\)$", "", bn, flags=re.I)
                if bn and bn not in buffs:
                    buffs.append(bn)
            elif re.fullmatch(r"debuff\d*", k) and v:
                dn = strip_wikitext(v).strip()
                dn = re.sub(r"\s*\(debuff\)$", "", dn, flags=re.I)
                if dn and dn not in debuffs:
                    debuffs.append(dn)

        cat = classify_calamity_item(
            item_name, types, dmg, cls, bodyslot, pick, axe, hammer, fish, hheal, mheal, bait,
            page_title in cat_flags["rogue"],
        )

        st: dict = {}
        if cat == "weapons":
            if dmg and dmg > 0:
                st["dmg"] = dmg
            if cls:
                st["cls"] = cls
            if is_true_melee:
                st["trueMelee"] = 1
            if crit is not None and crit >= 0:
                st["crit"] = crit
            elif dmg and dmg > 0 and cls != "Summon":
                st["crit"] = 4
            if spd and spd > 0:
                st["spd"] = spd
            if kb is not None:
                st["kb"] = kb
            if auto:
                st["auto"] = 1
            if mana and mana > 0:
                st["mana"] = mana
            if vel is not None and vel > 0:
                st["vel"] = vel
            if cls == "Rogue" and consumable and stack > 1:
                st["consumableRogue"] = 1
            if charge and charge > 0:
                st["charge"] = charge
            if debuffs:
                st["debuffs"] = debuffs
            if buffs:
                st["buffs"] = buffs
        elif cat == "armor":
            if defense is not None and defense >= 0:
                st["def"] = defense
            if bodyslot in slot_map:
                st["slot"] = slot_map[bodyslot]
        elif cat == "accessories":
            if defense and defense > 0:
                st["def"] = defense
            if buffs:
                st["buffs"] = buffs
        elif cat == "tools":
            if pick:
                st["pick"] = pick
            if axe:
                st["axe"] = axe
            if hammer:
                st["hammer"] = hammer
            if fish:
                st["fish"] = fish
            if tspd and tspd > 0:
                st["tspd"] = tspd
            if rng and rng != 0:
                st["rng"] = rng
            if not tspd and spd and spd > 0:
                st["spd"] = spd
            if charge and charge > 0:
                st["charge"] = charge
        elif cat == "potions":
            if hheal and hheal > 0:
                st["hp"] = hheal
            if mheal and mheal > 0:
                st["mp"] = mheal
            if buffs:
                st["buffs"] = buffs
        elif cat == "ammo":
            if dmg and dmg > 0:
                st["dmg"] = dmg
            if vel is not None and vel > 0:
                st["vel"] = vel
            if kb is not None:
                st["kb"] = kb
            if bait:
                st["bait"] = bait
            if debuffs:
                st["debuffs"] = debuffs
        elif cat == "summons":
            if buffs:
                st["buffs"] = buffs
        elif pick_req:
            st["pickReq"] = pick_req

        if pick_req and "pickReq" not in st:
            st["pickReq"] = pick_req

        fx = parse_tooltip_lines(kv.get("tooltip") or "")
        # Extract stealth text if present in tooltip
        for ln in fx:
            if "stealth" in ln.lower() and "stealth" not in st:
                st["stealth"] = ln
                break

        img = extract_image_from_infobox(kv, item_name, valid_images)
        item_obj: dict = {
            "name": item_name,
            "mod": "calamity",
            "img": img,
            "imgSrc": "c",
            "wiki": "c",
            "cat": cat,
            "r": rare,
            "hm": hm,
            "stack": stack,
            "res": research,
        }
        if page_title != item_name:
            item_obj["wikiPage"] = page_title.replace(" ", "_")
        if st:
            item_obj["st"] = st
        if fx:
            item_obj["fx"] = fx
        if sell_str:
            item_obj["sell"] = sell_str
        if armor_set_meta:
            item_obj["set"] = armor_set_meta["name"]
            armor_set_meta["pieces"].append(item_name)

        # Also extract {{item drops infobox}} embedded directly on the page (e.g., Security Chest / Shrine!)
        items_out.append(item_obj)

    # Parse any {{item drops infobox}} on the page for chest/shrine/loot sources
    drop_boxes = extract_templates(wikitext, {"item drops infobox"})
    if drop_boxes and len(items_out) == 1:
        extra_loot = []
        for _tn, _dkv, dpos in drop_boxes:
            # Positional triplets: source | qty | chance
            cleaned_pos = [p for p in dpos if p.strip()]
            i = 0
            while i + 2 < len(cleaned_pos):
                src_raw, qty_raw, rate_raw = cleaned_pos[i], cleaned_pos[i + 1], cleaned_pos[i + 2]
                src_clean = strip_wikitext(src_raw)
                qty_clean = strip_wikitext(qty_raw)
                rate_clean = clean_drop_chance(rate_raw)
                if src_clean and any(k in src_clean.lower() for k in ("chest", "crate", "shrine", "bag", "grab bag", "present", "canister", "box", "geode", "oyster", "lock box")):
                    extra_loot.append({"src": src_clean, "qty": qty_clean or "1", "rate": rate_clean or "100%", "cal": 1})
                i += 3
        if extra_loot:
            items_out[0]["loot"] = extra_loot

    return (items_out, armor_set_meta)


def clean_drop_chance(raw: str) -> str:
    if not raw:
        return ""
    s = html.unescape(raw)
    # Extract Expert / Revengeance / Death values cleanly
    m_exp = re.search(r'<abbr[^>]*class="[^"]*expert_value[^"]*"[^>]*>(.*?)</abbr>', s, re.I | re.S)
    if m_exp:
        before = s[: m_exp.start()]
        base_pct = re.findall(r"\d+(?:\.\d+)?%", strip_wikitext(before))
        exp_pct = strip_wikitext(m_exp.group(1)).strip()
        if base_pct and exp_pct:
            return f"{base_pct[0]} / {exp_pct} Exp"
        if exp_pct:
            return f"{exp_pct} (Expert+)"
    s = re.sub(r"<span[^>]*>\s*\[\[File:[^\]]+\]\]\s*</span>", "", s, flags=re.I)
    txt = strip_wikitext(s)
    return re.sub(r"\s*/\s*", " / ", txt).strip(" /")


def parse_drop_npc(raw_npc: str) -> tuple[str, str]:
    """Extract (canonical_npc_name, note) from Cargo Drops.Npc wikitext."""
    if not raw_npc:
        return ("", "")
    s = html.unescape(raw_npc)
    # Extract link= targets inside File: icons (e.g. (Post-[[File:Astrum Aureus map.png|20px|link=Astrum Aureus]]) -> (Post-Astrum Aureus))
    s = re.sub(r"\[\[(?:File|Image):[^\]]*\|link=([^|\]]+)[^\]]*\]\]", r"\1", s, flags=re.I)
    parts = RE_BR.split(s, maxsplit=1)
    main_part = strip_wikitext(parts[0]).strip()
    note_part = strip_wikitext(parts[1]).strip("() ") if len(parts) > 1 else ""
    # Separate inline parenthetical annotation from NPC name if not part of name
    m_par = re.match(r"^(.+?)\s*\((Post-[^)]+|Revengeance[^)]*|Death[^)]*|Expert[^)]*|Master[^)]*|Hardmode[^)]*|Pre-Hardmode[^)]*|Tier \d[^)]*|After [^)]+)\)$", main_part, re.I)
    if m_par:
        main_part = m_par.group(1).strip()
        note_part = f"{m_par.group(2).strip()}; {note_part}".strip("; ")
    return (main_part, note_part)


def parse_cargo_recipes(raw_recipes: list[dict], excluded_lower: set[str] | None = None) -> list[dict]:
    excl = (excluded_lower or set()) | HARD_BLACKLIST_LOWER
    parsed = []
    for row in raw_recipes:
        result = strip_wikitext(row.get("result") or "").strip()
        args = (row.get("args") or "").strip()
        # CRITICAL: skip blank Module:Recipes header rows!
        if not result or not args:
            continue
        if result.lower() in excl:
            continue
        hist = (row.get("historical") or "").strip()
        ver = (row.get("version") or "").strip()
        if hist or ver:
            continue

        raw_station = strip_wikitext(row.get("station") or "").strip()
        if raw_station.lower() in excl:
            continue
        is_shimmer = raw_station.lower() in ("shimmer", "shimmer transmutation")
        is_exhume = raw_station.lower() == "exhume"
        is_blood_orb_only = raw_station.lower() == "alchemy table only"
        station = CALAMITY_STATION_ALIASES.get(raw_station, raw_station or "By Hand")

        # Parse args: entries separated by '^', name & qty separated by '‡' (\u2021)
        # Ingredients with '/' (e.g., "Light's Bane/Blood Butcherer" or "Silva Armor/God Slayer Chestplate")
        # represent alternate recipe options and are expanded into clean separate recipes.
        ing_slots: list[list[list]] = []
        skip_recipe = False
        for token in args.split("^"):
            token = token.strip()
            if not token:
                continue
            if "\u2021" in token:
                ing_raw, qty_raw = token.split("\u2021", 1)
            else:
                ing_raw, qty_raw = token, "1"
            ing_name = strip_wikitext(ing_raw).strip()
            if not ing_name:
                continue
            m_q = RE_INT.search(strip_wikitext(qty_raw))
            qty = max(1, int(m_q.group(0))) if m_q else 1

            # Check for slash-separated alternative ingredients (e.g. A/B or A / B)
            if "/" in ing_name:
                alts = [a.strip() for a in ing_name.split("/") if a.strip()]
                alts = [a for a in alts if a.lower() not in excl]
                if not alts:
                    skip_recipe = True
                    break
                ing_slots.append([[a, qty] for a in alts])
            else:
                if ing_name.lower() in excl:
                    skip_recipe = True
                    break
                ing_slots.append([[ing_name, qty]])

        if skip_recipe or not ing_slots:
            continue

        # Cartesian expansion over slash alternatives (capped at 8 variants)
        variants: list[list[list]] = [[]]
        for slot in ing_slots:
            next_variants = []
            for v in variants:
                for opt in slot:
                    next_variants.append(v + [opt])
                    if len(next_variants) >= 8:
                        break
                if len(next_variants) >= 8:
                    break
            variants = next_variants

        amt = parse_first_int(row.get("amount") or "") or 1
        res_img = (row.get("resultimage") or "").strip().replace(" ", "_")

        for ings in variants:
            rec_obj: dict = {
                "result": result,
                "st": station,
                "amt": max(1, amt),
                "ings": ings,
                "page": (row.get("_pageName") or "").strip(),
            }
            if res_img:
                rec_obj["resultimage"] = res_img
            if is_shimmer:
                rec_obj["sh"] = 1
            if is_exhume:
                rec_obj["exhume"] = 1
            if is_blood_orb_only:
                rec_obj["bloodOrb"] = 1
            parsed.append(rec_obj)
    return parsed


def parse_vanilla_item_recipes_page(wikitext: str) -> dict[str, set[str]]:
    """Parse Vanilla item recipes page to distinguish New Recipes vs Updated Recipes."""
    new_set: set[str] = set()
    updated_set: set[str] = set()
    if not wikitext:
        return {"new": new_set, "updated": updated_set}

    mode = "new"
    for line in wikitext.splitlines():
        s = line.strip()
        if re.match(r"^===\s*New Recipes\s*===", s, re.I):
            mode = "new"
        elif re.match(r"^===\s*Updated Recipes\s*===", s, re.I):
            mode = "updated"
        elif re.match(r"^==\s*[^=]", s):
            mode = "new"

    # Parse sections explicitly by splitting on === headers
    sections = re.split(r"(===\s*(?:New|Updated)\s+Recipes\s*===)", wikitext, flags=re.I)
    cur_mode = None
    for chunk in sections:
        low = chunk.strip().lower()
        if "new recipes" in low and chunk.strip().startswith("==="):
            cur_mode = "new"
            continue
        if "updated recipes" in low and chunk.strip().startswith("==="):
            cur_mode = "updated"
            continue
        if cur_mode is None:
            continue
        # Extract {{#vardefine: name | item1/item2/...}}
        for m in re.finditer(r"\{\{#vardefine:\s*[^|]+\|(.*?)\}\}", chunk, re.S):
            body = RE_HTML_COMMENT.sub("", m.group(1))
            for item in body.split("/"):
                name = item.strip()
                if name:
                    if cur_mode == "updated":
                        updated_set.add(name)
                    else:
                        new_set.add(name)
        # Also catch direct {{recipes|result=X}}
        for m in re.finditer(r"\{\{recipes\|[^}]*result=([^|}]+)", chunk, re.I):
            val = m.group(1).strip()
            if not val.startswith("{{#var"):
                for item in val.split("/"):
                    name = item.strip()
                    if name:
                        (updated_set if cur_mode == "updated" else new_set).add(name)
    return {"new": new_set, "updated": updated_set}


def parse_lore_items_page(wikitext: str) -> list[dict]:
    """Parse all Lore items from the Lore items wiki table."""
    if not wikitext:
        return []
    out = []
    cur_hm = 0
    for block in re.split(r"\n(?====)", wikitext):
        head = block.splitlines()[0].lower() if block.splitlines() else ""
        if "post-moon lord" in head:
            cur_hm = 2
        elif "hardmode" in head and "pre-hardmode" not in head:
            cur_hm = 1
        elif "pre-hardmode" in head:
            cur_hm = 0

        for row in block.split("\n|-"):
            m_item = re.search(r"\{\{item\|([^|}]+)(?:\|([^|}]+))?", row, re.I)
            if not m_item:
                continue
            item_name = m_item.group(1).strip()
            if not item_name or item_name.lower() in HARD_BLACKLIST_LOWER:
                continue
            # Extract rarity if {{rare|N}} appears in row
            m_rare = re.search(r"\{\{rare\|([^}|]+)", row, re.I)
            rare = parse_rarity(m_rare.group(1), set()) if m_rare else (12 if cur_hm == 2 else (4 if cur_hm == 1 else 1))
            cells = [c.strip() for c in re.split(r"\|\|", row)]
            source = strip_wikitext(cells[3]) if len(cells) >= 4 else ""
            if not source or re.fullmatch(r"\d+", source):
                source = f"Dropped by {item_name.replace(' (Lore)', '')} on first defeat (or crafted from Trophy)."
            out.append({
                "name": item_name,
                "mod": "calamity",
                "img": f"{item_name.replace(' ', '_')}.png",
                "imgSrc": "c",
                "wiki": "c",
                "wikiPage": "Lore_items",
                "cat": "misc",
                "r": rare,
                "hm": cur_hm,
                "lore": 1,
                "fx": ["Whispers from on high dance in your ears... (Hold Shift to read Lore — purely cosmetic, grants no buffs in v2.2.4)"],
                "src": [source] if source else ["Boss first-kill Lore drop"],
                "stack": 1,
                "res": 1,
            })
    return out


def parse_npc_inventories(pages: dict[str, str]) -> dict[str, list[dict]]:
    """Parse {{inventory|...}} from the 5 active Calamity Town NPC pages."""
    shops: dict[str, list[dict]] = {}
    for npc_name in ("Sea King", "Shady Salesman", "Bandit", "Archmage", "Brimstone Witch"):
        wt = pages.get(npc_name, "")
        if not wt:
            continue
        entries = []
        for _tn, _kv, pos in extract_templates(wt, {"inventory"}):
            # Triplets: item | price | condition
            i = 0
            while i + 1 < len(pos):
                item_raw = pos[i]
                price_raw = pos[i + 1]
                cond_raw = pos[i + 2] if i + 2 < len(pos) else ""
                item_name = strip_wikitext(item_raw).strip()
                copper = parse_sell_copper(price_raw)
                cost_str = format_coins(copper) or strip_wikitext(price_raw).strip()
                cond_str = strip_wikitext(cond_raw).strip()
                if item_name and item_name.lower() not in HARD_BLACKLIST_LOWER and item_name.lower() != "any pylon":
                    entries.append({
                        "item": item_name,
                        "cost": cost_str,
                        "copper": copper,
                        "cond": cond_str,
                    })
                i += 3
        if entries:
            shops[npc_name] = entries
    return shops


def _is_vcmm_music_box(name: str) -> bool:
    low = name.lower()
    if "(vcmm)" in low:
        return True
    if low in ("music box (hardmode interlude)", "music box (false epilogue)"):
        return True
    if low.startswith("music box (workshop - tier "):
        return True
    return False


def _merge_worm_stat(vals: list[str]) -> str:
    clean = [v for v in vals if v]
    if not clean:
        return ""
    if len(set(clean)) == 1:
        return clean[0]
    return " / ".join(dict.fromkeys(clean))


def parse_npc_infobox_page(page_title: str, wikitext: str) -> list[dict]:
    tmpls = extract_templates(wikitext, {"npc infobox"})
    if not tmpls:
        return []
    out: list[dict] = []
    # Check if this page represents a single worm (Head/Body/Tail) vs multiple distinct NPCs (e.g. Crawlers, Blight Slimes, Scryllar)
    parsed_boxes: list[tuple[str, dict]] = []
    for _tn, kv, _pos in tmpls:
        raw_name = strip_wikitext(kv.get("name") or page_title).strip() or page_title
        parsed_boxes.append((raw_name, kv))

    def _build_rec(name: str, kv: dict, life_ovr: str = "", dmg_ovr: str = "", def_ovr: str = "", kb_ovr: str = "", dr_ovr: str = "") -> dict:
        img = extract_image_from_infobox(kv, name, set())
        kb_val = (kb_ovr or strip_wikitext(kv.get("knockback") or "")).strip()
        if kb_val and re.fullmatch(r"-?\d+(?:\.\d+)?", kb_val):
            kb_val = f"{kb_val}%"
        return {
            "page": page_title,
            "name": name,
            "type": strip_wikitext(kv.get("type") or ""),
            "type2": strip_wikitext(kv.get("type2") or ""),
            "environment": strip_wikitext(kv.get("environment") or ""),
            "environment2": strip_wikitext(kv.get("environment2") or ""),
            "life": (life_ovr or strip_wikitext(kv.get("life") or "")).strip(),
            "damage": (dmg_ovr or strip_wikitext(kv.get("damage") or "")).strip(),
            "defense": (def_ovr or strip_wikitext(kv.get("defense") or "")).strip(),
            "dr": (dr_ovr or strip_wikitext(kv.get("dr") or "")).strip(),
            "knockback": kb_val,
            "banner": strip_wikitext(kv.get("banner") or ""),
            "bannername": strip_wikitext(kv.get("bannername") or ""),
            "hardmode": (kv.get("hardmode") or "").strip().lower(),
            "postml": (kv.get("postml") or "").strip().lower(),
            "img": img,
        }

    if len(parsed_boxes) == 1:
        nm, kv = parsed_boxes[0]
        return [_build_rec(nm, kv)]

    # Group by canonical name without trailing Head/Body/Tail so worms merge cleanly
    groups: dict[str, list[tuple[str, dict]]] = {}
    for nm, kv in parsed_boxes:
        base_nm = re.sub(r"\s*\((?:head|body|tail)\)$", "", nm, flags=re.I).strip()
        base_nm = re.sub(r"\s+(?:head|body|tail)$", "", base_nm, flags=re.I).strip()
        # Normalize page-title match if segment variant
        is_seg = base_nm.lower() != nm.lower()
        key = base_nm.lower() if is_seg else nm.lower()
        groups.setdefault(key, []).append((base_nm if is_seg else nm, kv))

    for _key, items in groups.items():
        if len(items) == 1:
            nm, kv = items[0]
            out.append(_build_rec(nm, kv))
        else:
            # Prefer Head / first entry for life, sprite, banner; merge dmg/def/dr across segments
            primary_nm, primary_kv = items[0]
            for cand_nm, cand_kv in items:
                if "head" in (cand_kv.get("name") or "").lower():
                    primary_nm, primary_kv = cand_nm, cand_kv
                    break
            life_v = strip_wikitext(primary_kv.get("life") or "") or _merge_worm_stat([strip_wikitext(k.get("life") or "") for _, k in items])
            dmg_v = strip_wikitext(primary_kv.get("damage") or "") or _merge_worm_stat([strip_wikitext(k.get("damage") or "") for _, k in items])
            def_v = strip_wikitext(primary_kv.get("defense") or "") or _merge_worm_stat([strip_wikitext(k.get("defense") or "") for _, k in items])
            kb_v = strip_wikitext(primary_kv.get("knockback") or "") or _merge_worm_stat([strip_wikitext(k.get("knockback") or "") for _, k in items])
            dr_v = strip_wikitext(primary_kv.get("dr") or "") or _merge_worm_stat([strip_wikitext(k.get("dr") or "") for _, k in items])
            out.append(_build_rec(primary_nm, primary_kv, life_v, dmg_v, def_v, kb_v, dr_v))
    return out


def parse_buff_infobox_page(page_title: str, wikitext: str) -> dict | None:
    tmpls = extract_templates(wikitext, {"buff infobox"})
    if not tmpls:
        return None
    _tn, kv, _pos = tmpls[0]
    name = strip_wikitext(kv.get("name") or page_title) or page_title
    img = extract_image_from_infobox(kv, name, set())
    eff = strip_wikitext(kv.get("playereffects") or kv.get("effects") or kv.get("tooltip") or "", br_sep=" · ")
    btype = strip_wikitext(kv.get("type") or "Buff")
    return {
        "page": page_title,
        "name": name,
        "kind": "Debuff" if "debuff" in btype.lower() else "Buff",
        "img": img,
        "effect": eff,
    }


def parse_composite_items(wikitext_map: dict[str, str], valid_images: set[str]) -> list[dict]:
    """Parse active Calamity items from composite wiki pages (Banners, Relics, Masks, Trophies, Draedon's Logs, Monoliths, Chests, Walls, Music Boxes)."""
    out: list[dict] = []
    seen: set[str] = set()

    def _add(name: str, cat: str, r: int, hm: int, stack: int, wp: str, src: list[str], img: str = "", fx: list[str] | None = None, sell: str = "") -> None:
        clean = name.strip()
        low = clean.lower()
        if not clean or low in seen or low in HARD_BLACKLIST_LOWER or _is_vcmm_music_box(clean):
            return
        seen.add(low)
        fn = (img or f"{clean.replace(' ', '_')}.png").replace(" ", "_")
        if fn not in valid_images and fn.endswith(".png") and (fn[:-4] + ".gif") in valid_images:
            fn = fn[:-4] + ".gif"
        obj: dict = {
            "name": clean,
            "mod": "calamity",
            "img": fn,
            "imgSrc": "c",
            "wiki": "c",
            "wikiPage": wp,
            "cat": cat,
            "r": r,
            "hm": hm,
            "stack": stack,
            "res": 1,
            "src": src,
        }
        if fx:
            obj["fx"] = fx
        if sell:
            obj["sell"] = sell
        out.append(obj)

    def _tier_from_heading(h: str, cur: int) -> int:
        hl = re.sub(r"\[\[([^\]|]+)(?:\|[^\]]+)?\]\]", r"\1", h.lower())
        if "post-moon lord" in hl:
            return 2
        if "hardmode" in hl and "pre-hardmode" not in hl:
            return 1
        if "pre-hardmode" in hl:
            return 0
        return cur

    # 1. Banners ({{banner|enemy=X}})
    bwt = wikitext_map.get("Banners", "")
    cur_hm = 0
    skip = False
    for line in bwt.splitlines():
        s = line.strip()
        if s.startswith("=="):
            hl = s.lower()
            skip = any(k in hl for k in ("removed", "historical", "see also", "trivia", "notes", "recipe"))
            cur_hm = _tier_from_heading(s, cur_hm)
            continue
        if skip:
            continue
        for m in re.finditer(r"\{\{banner\|([^}]+)\}\}", s, re.I):
            params = m.group(1)
            m_en = re.search(r"enemy\s*=\s*([^|]+)", params, re.I)
            if not m_en:
                continue
            enemy = strip_wikitext(m_en.group(1)).strip()
            if not enemy:
                continue
            bname = f"{enemy} Banner"
            _add(bname, "blocks", 1, cur_hm, 9999, "Banners", [f"Awarded every 50 kills of {enemy}."], fx=[f"Nearby players get a bonus against: {enemy}"], sell="2s")

    # 2. Relics ({{item|X Relic|...|link=Boss}})
    rwt = wikitext_map.get("Relics", "")
    cur_hm = 0
    skip = False
    for line in rwt.splitlines():
        s = line.strip()
        if s.startswith("=="):
            hl = s.lower()
            skip = any(k in hl for k in ("removed", "historical", "see also", "trivia", "notes"))
            cur_hm = _tier_from_heading(s, cur_hm)
            continue
        if skip:
            continue
        for m in re.finditer(r"\{\{item\|([^}]+)\}\}", s, re.I):
            parts = [p.strip() for p in m.group(1).split("|")]
            nm = strip_wikitext(parts[0]).strip()
            if not nm.endswith(" Relic"):
                continue
            boss = nm[: -len(" Relic")]
            img = ""
            for p in parts[1:]:
                if p.lower().startswith("link="):
                    boss = strip_wikitext(p.split("=", 1)[1]).strip() or boss
                elif p.lower().startswith("image="):
                    img = p.split("=", 1)[1].split("/")[0].strip()
            _add(nm, "blocks", -13, cur_hm, 9999, "Relics", [f"Dropped by {boss} in Master or Revengeance+ Mode (100%)."], img=img, sell="1g")

    # 3. Masks ({{item|X Mask|...|link=Boss}})
    mwt = wikitext_map.get("Masks", "")
    cur_hm = 0
    skip = False
    for line in mwt.splitlines():
        s = line.strip()
        if s.startswith("=="):
            hl = s.lower()
            skip = any(k in hl for k in ("removed", "historical", "see also", "trivia", "notes"))
            cur_hm = _tier_from_heading(s, cur_hm)
            continue
        if skip:
            continue
        for m in re.finditer(r"\{\{item\|([^}]+)\}\}", s, re.I):
            parts = [p.strip() for p in m.group(1).split("|")]
            nm = strip_wikitext(parts[0]).strip()
            if not nm.endswith(" Mask"):
                continue
            boss = nm[: -len(" Mask")]
            img = ""
            for p in parts[1:]:
                if p.lower().startswith("link="):
                    boss = strip_wikitext(p.split("=", 1)[1]).strip() or boss
                elif p.lower().startswith("image="):
                    img = p.split("=", 1)[1].split("/")[0].strip()
            _add(nm, "vanity", 1, cur_hm, 1, "Masks", [f"Dropped by {boss} (14.29% chance)."], img=img, sell="75s")

    # 4. Trophies ({{item|X Trophy|...|link=Boss}})
    twt = wikitext_map.get("Trophies", "")
    cur_hm = 0
    skip = False
    for line in twt.splitlines():
        s = line.strip()
        if s.startswith("=="):
            hl = s.lower()
            skip = any(k in hl for k in ("removed", "historical", "see also", "trivia", "notes"))
            cur_hm = _tier_from_heading(s, cur_hm)
            continue
        if skip:
            continue
        for m in re.finditer(r"\{\{item\|([^}]+)\}\}", s, re.I):
            parts = [p.strip() for p in m.group(1).split("|")]
            nm = strip_wikitext(parts[0]).strip()
            if not nm.endswith(" Trophy") or "astrageldon" in nm.lower():
                continue
            boss = nm[: -len(" Trophy")]
            img = ""
            for p in parts[1:]:
                if p.lower().startswith("link="):
                    boss = strip_wikitext(p.split("=", 1)[1]).strip() or boss
                elif p.lower().startswith("image="):
                    img = p.split("=", 1)[1].split("/")[0].strip()
            _add(nm, "blocks", 1, cur_hm, 9999, "Trophies", [f"Dropped by {boss} (10% chance)."], img=img, sell="1g")

    # 5. Draedon's Logs
    lwt = wikitext_map.get("Draedon's Logs", "")
    for row in lwt.split("\n|-"):
        m = re.search(r"\{\{item\|([^|}]+ Log)", row, re.I)
        if not m:
            continue
        nm = strip_wikitext(m.group(1)).strip()
        cells = [strip_wikitext(c) for c in row.splitlines() if c.strip().startswith("|") and not c.strip().startswith("|-")]
        tip = cells[1] if len(cells) >= 2 else "Click to view its contents"
        loc = cells[2] if len(cells) >= 3 else "Draedon's Arsenal Bio-center Lab"
        _add(nm, "world", 4, 0, 1, "Draedon's_Logs", [f"Found in {loc}."], fx=[tip])

    # 6. Explicit active missing singletons from Monoliths, Chests, Walls, Music Boxes
    _add("Deep Sea Anchor", "blocks", 5, 1, 9999, "Monoliths", ["Dropped by Leviathan and Anahita (100% / decorative monolith)."], sell="2g")
    _add("Elden Diorama", "blocks", 14, 2, 9999, "Monoliths", ["Dropped by The Old Duke (decorative monolith)."], sell="2g")
    _add("Astral Chest", "blocks", 4, 1, 9999, "Chests", ["Found in the Dungeon (Biome Chest; unlocks post-Astrum Aureus with Astral Key or naturally opened)."])
    _add("Shell Trim Brick Wall", "blocks", 0, 0, 9999, "Walls", ["Crafted from Shell Trim Brick at a Work Bench."])
    _add("Music Box (Sulphurous Sea Rain)", "vanity", 1, 0, 1, "Music_Boxes", ["Recorded by equipping a blank Music Box during Acid Rain in the Sulphurous Sea."], sell="2g")
    # Missing individual vanity pieces from Calamitas Clone / Supreme Witch, Calamitas multi-piece vanity set pages
    _add("Hood of Calamity", "vanity", 5, 1, 1, "Set_of_Calamity", ["Dropped by Calamitas Clone (14.29%)."], sell="75s")
    _add("Robes of Calamity", "vanity", 5, 1, 1, "Set_of_Calamity", ["Dropped by Calamitas Clone (14.29%)."], sell="75s")
    _add("Calamitous Hood", "vanity", 15, 2, 1, "Calamitous_set", ["Dropped by Supreme Witch, Calamitas (100% / vanity set)."], sell="2g")
    _add("Calamitous Robes", "vanity", 15, 2, 1, "Calamitous_set", ["Dropped by Supreme Witch, Calamitas (100% / vanity set)."], sell="2g")
    _add("Calamitous Boots", "vanity", 15, 2, 1, "Calamitous_set", ["Dropped by Supreme Witch, Calamitas (100% / vanity set)."], sell="2g")

    return out


def parse_buffs_overview_page(wikitext: str, default_kind: str) -> list[dict]:
    """Parse active Calamity Buffs / Debuffs overview tables into buff records."""
    if not wikitext:
        return []
    out: list[dict] = []
    seen: set[str] = set()
    skip = False
    cur_section = default_kind

    for block in re.split(r"\n(?===)", wikitext):
        lines = block.splitlines()
        if not lines:
            continue
        head = lines[0].strip()
        if head.startswith("=="):
            hl = re.sub(r"\[\[([^\]|]+)(?:\|[^\]]+)?\]\]", r"\1", head.lower())
            skip = any(k in hl for k in ("vanilla buff changes", "vanilla debuff changes", "resistances and vulnerabilities", "see also", "trivia", "history"))
            cur_section = re.sub(r"^=+\s*|\s*=+$", "", re.sub(r"\[\[([^\]|]+)(?:\|[^\]]+)?\]\]", r"\1", head)).strip()
            if skip:
                continue
        if skip:
            continue

        for row in block.split("\n|-"):
            if "{{item|" not in row.lower() and "{{buff|" not in row.lower():
                continue
            m_it = re.search(r"\{\{(?:item|buff)\|([^}]+)\}\}", row, re.I)
            if not m_it:
                continue
            parts = [p.strip() for p in m_it.group(1).split("|") if "=" not in p]
            if not parts:
                continue
            raw_nm = strip_wikitext(parts[1] if len(parts) >= 2 and parts[1] else parts[0]).strip()
            raw_nm = re.sub(r"\s*\((?:buff|debuff)\)$", "", raw_nm, flags=re.I).strip()
            low = raw_nm.lower()
            if not raw_nm or low in seen or low in HARD_BLACKLIST_LOWER or low in ("glacial state", "kami flu"):
                continue
            # Skip non-buff rows (items/headings)
            cells = [c.lstrip("|").strip() for c in row.splitlines() if c.strip().startswith("|") and not c.strip().startswith("|-")]
            if len(cells) < 3:
                continue
            seen.add(low)
            img_guess = f"{raw_nm.replace(' ', '_')}.png"
            m_img = re.search(r"image\s*=\s*([^|}\n]+)", m_it.group(1), re.I)
            if m_img:
                img_guess = m_img.group(1).split("/")[0].strip().replace(" ", "_")
            # Effect is usually the 4th cell (Icon | Name | From | Effect | Tooltip)
            eff_raw = cells[3] if len(cells) >= 4 else (cells[2] if len(cells) >= 3 else "")
            eff_clean = strip_wikitext(eff_raw, br_sep=" · ").strip()
            if not eff_clean:
                continue
            out.append({
                "page": raw_nm,
                "name": raw_nm,
                "kind": default_kind,
                "img": img_guess,
                "effect": eff_clean,
                "section": cur_section,
            })
    return out


def main() -> None:
    parser = argparse.ArgumentParser(description="Scrape Calamity Mod v2.2.4 data from calamitymod.wiki.gg.")
    parser.add_argument("--cache", action="store_true", help="Cache raw API JSON under data/raw/api_cache/")
    args = parser.parse_args()

    RAW_DIR.mkdir(parents=True, exist_ok=True)
    client = WikiClient(use_cache=args.cache)

    print("[scrape_calamity] 1/6 Querying Cargo tables...")
    raw_recipes = client.cargo_all(
        "Recipes",
        "_pageName,result,resultimage,resulttext,amount,station,args,historical,version",
        where='(historical="" OR historical IS NULL) AND (version="" OR version IS NULL)',
    )
    raw_drops = client.cargo_all("Drops", "_pageName,Item,Npc,Amount,Chance")
    raw_class_setups = client.cargo_all("ClassSetups", "class,progression,type,item")
    raw_debuffs = client.cargo_all("Debuffs", "Item,Image,Debuff,Chance,Duration")
    raw_npc_debuffs = client.cargo_all("NpcDebuffs", "Npc,Image,Imagealt,Debuff,Chance,Duration")
    raw_immunities = client.cargo_all("Immunities", "Npc,Link,Image,Imagealt,Vulnerability,Debuffs")
    raw_item_immunities = client.cargo_all("ItemImmunities", "Item,Image,Imagealt,Debuff,Immunity")
    raw_debuff_res = client.cargo_all("DebuffResistances", "Id,Npc,Image,Imagealt,Cold,Water,Sickness,Electricity,Heat")
    raw_dedicated = client.cargo_all(
        "Dedicated",
        "Page,Dedicatee,Reason,Historical",
        where='Historical="0" OR Historical="" OR Historical IS NULL',
    )
    raw_summoned = client.cargo_all("Summoned", "Item,Summon,Type,Buff")
    raw_imageinfo = client.cargo_all("Imageinfo", "image,width,height,cached")

    valid_images = {
        (row.get("image") or "").strip().replace(" ", "_")
        for row in raw_imageinfo
        if (row.get("image") or "").strip()
    }
    print(f"  Imageinfo cached sprites: {len(valid_images)}")

    print("[scrape_calamity] 2/6 Fetching category memberships & template embeddings...")
    historical_pages = client.category_members("Category:Historical content")
    unobtainable_pages = client.category_members("Category:Unobtainable items")
    vanilla_rework_pages = client.category_members("Category:Vanilla items")
    excluded_pages = historical_pages | unobtainable_pages

    cat_flags: dict[str, set[str]] = {
        "armor_sets": client.category_members("Category:Armor sets"),
        "rogue": client.category_members("Category:Rogue weapons"),
        "postml": client.category_members("Category:Post-Moon Lord only items"),
        "hm": client.category_members("Category:Hardmode-only items"),
        "enemies": client.category_members("Category:Enemy NPCs"),
        "critters": client.category_members("Category:Critter NPCs"),
        "bosses": client.category_members("Category:Boss NPCs"),
        "lore": client.category_members("Category:Lore items"),
        "da": client.category_members("Category:Items of rarity Dark Orange"),
    }
    for r in range(12, 19):
        cat_flags[f"r{r}"] = client.category_members(f"Category:Items of rarity {r}")

    item_pages = (client.embedded_in("Template:Item infobox") - excluded_pages) | vanilla_rework_pages
    npc_pages = client.embedded_in("Template:Npc infobox") - excluded_pages
    buff_pages = client.embedded_in("Template:Buff infobox") - excluded_pages

    special_pages = {
        "Vanilla item recipes",
        "Vanilla changes",
        "Alternative crafting ingredients",
        "Lore items",
        "Enemies",
        "Critters",
        "Sea King",
        "Shady Salesman",
        "Bandit",
        "Archmage",
        "Brimstone Witch",
        "Town Piggy",
        "Music Boxes",
        "Crates",
        "Banners",
        "Trophies",
        "Relics",
        "Masks",
        "Treasure Bags",
        "Furniture sets",
        "Draedon's Logs",
        "Monoliths",
        "Chests",
        "Walls",
        "Buffs",
        "Debuffs",
        "Alcohols",
        "Grab bags",
        "Fishing",
    }

    all_pages_to_fetch = sorted(
        (item_pages | npc_pages | buff_pages | special_pages)
        - {p for p in excluded_pages if p not in vanilla_rework_pages}
    )
    print(
        f"  Active pages: {len(item_pages)} items, {len(npc_pages)} NPCs, {len(buff_pages)} buffs -> "
        f"{len(all_pages_to_fetch)} unique pages to batch-fetch"
    )

    print("[scrape_calamity] 3/6 Batch-fetching page wikitext (50/call)...")
    wikitext_map, _ = client.fetch_revisions(all_pages_to_fetch, resolve_redirects=False)
    print(f"  Fetched {len(wikitext_map)} pages ({client.net_calls} total net calls so far)")

    print("[scrape_calamity] 4/6 Parsing Items, Armor Sets, Lore, Shops, Recipes, Drops, NPCs, Buffs...")
    parsed_items_by_name: dict[str, dict] = {}
    parsed_armor_sets: dict[str, dict] = {}
    vanilla_rework_items: dict[str, dict] = {}

    for title in sorted(item_pages):
        if title.lower() in HARD_BLACKLIST_LOWER or _is_vcmm_music_box(title):
            continue
        wt = wikitext_map.get(title, "")
        if not wt:
            continue
        # Skip redirect stubs or pages tagged {{historical content}} / {{naturalgen_only}}
        if re.match(r"^\s*#redirect\b", wt, re.I):
            continue
        if re.search(r"\{\{\s*(?:historical content|naturalgen_only|unobtainium)\b", wt, re.I):
            continue
        if title == "Lore items":
            continue

        page_items, aset_meta = parse_item_infoboxes_on_page(title, wt, valid_images, cat_flags)
        if aset_meta and aset_meta["pieces"]:
            parsed_armor_sets[aset_meta["name"]] = aset_meta
        for it in page_items:
            if _is_vcmm_music_box(it["name"]):
                continue
            if title in vanilla_rework_pages:
                vanilla_rework_items[it["name"]] = it
            else:
                parsed_items_by_name[it["name"]] = it

    # Parse Lore items table
    lore_list = parse_lore_items_page(wikitext_map.get("Lore items", ""))
    for li in lore_list:
        if li["name"] not in parsed_items_by_name:
            parsed_items_by_name[li["name"]] = li

    # Parse composite multi-item pages (Banners, Relics, Masks, Trophies, Draedon's Logs, Monoliths, Chests, Walls, Music Boxes)
    comp_items = parse_composite_items(wikitext_map, valid_images)
    comp_added = 0
    for ci in comp_items:
        if ci["name"].lower() not in {k.lower() for k in parsed_items_by_name}:
            parsed_items_by_name[ci["name"]] = ci
            comp_added += 1
    print(f"  Composite-page items added: {comp_added}")

    # Parse Recipes & Drops (exclude historical + unobtainable pages cleanly)
    excluded_lower = {p.lower() for p in excluded_pages}
    recipes = parse_cargo_recipes(raw_recipes, excluded_lower)
    vanilla_rec_modes = parse_vanilla_item_recipes_page(wikitext_map.get("Vanilla item recipes", ""))
    npc_shops = parse_npc_inventories(wikitext_map)

    drops_parsed = []
    for row in raw_drops:
        item_name = strip_wikitext(row.get("Item") or "").strip()
        if not item_name or item_name.lower() in HARD_BLACKLIST_LOWER:
            continue
        npc_name, note = parse_drop_npc(row.get("Npc") or "")
        if not npc_name or npc_name.lower() in HARD_BLACKLIST_LOWER:
            continue
        qty = strip_wikitext(row.get("Amount") or "1").strip() or "1"
        rate = clean_drop_chance(row.get("Chance") or "")
        entry = {"item": item_name, "src": npc_name, "qty": qty, "rate": rate, "cal": 1}
        if note:
            entry["note"] = note
        if "revengeance" in (note + " " + rate).lower():
            entry["mode"] = "Revengeance"
        elif "death" in (note + " " + rate).lower():
            entry["mode"] = "Death"
        elif "master" in (note + " " + rate).lower():
            entry["mode"] = "Master"
        elif "expert" in note.lower():
            entry["mode"] = "Expert"
        drops_parsed.append(entry)

    # Discover any Calamity recipe results / drop items / shop items missing from item_pages (e.g., multi-item pages or redirects)
    vanilla_baseline_path = RAW_DIR / "vanilla-baseline.json"
    vanilla_names_lower: set[str] = set()
    vanilla_any_lower: set[str] = set()
    if vanilla_baseline_path.is_file():
        vb = json.loads(vanilla_baseline_path.read_text(encoding="utf-8"))
        vanilla_names_lower = {it["name"].lower() for it in vb.get("items", [])}
        vanilla_any_lower = {k.lower() for k in (vb.get("anyGroups") or {}).keys()}

    known_lower = vanilla_names_lower | vanilla_any_lower | {k.lower() for k in parsed_items_by_name.keys()}
    candidate_missing: dict[str, dict] = {}
    for rec in recipes:
        res = rec["result"]
        if res.lower() not in known_lower and res.lower() not in HARD_BLACKLIST_LOWER and not res.lower().startswith("any "):
            candidate_missing.setdefault(res, {"resultimage": rec.get("resultimage", ""), "page": rec.get("page", "")})
        for ing_name, _q in rec["ings"]:
            if ing_name.lower() not in known_lower and ing_name.lower() not in HARD_BLACKLIST_LOWER and not ing_name.lower().startswith("any "):
                candidate_missing.setdefault(ing_name, {})
    for d in drops_parsed:
        n = d["item"]
        if n.lower() not in known_lower and n.lower() not in HARD_BLACKLIST_LOWER:
            candidate_missing.setdefault(n, {})
    for shop_list in npc_shops.values():
        for s in shop_list:
            n = s["item"]
            if n.lower() not in known_lower and n.lower() not in HARD_BLACKLIST_LOWER:
                candidate_missing.setdefault(n, {})

    if candidate_missing:
        print(f"  Resolving {len(candidate_missing)} extra candidate items via redirect-following batch fetch...")
        extra_wt, extra_redirs = client.fetch_revisions(list(candidate_missing.keys()), resolve_redirects=True)
        for cand_name, meta in sorted(candidate_missing.items()):
            if cand_name.lower() in known_lower or cand_name.lower() in HARD_BLACKLIST_LOWER or _is_vcmm_music_box(cand_name):
                continue
            target_page = extra_redirs.get(cand_name, cand_name)
            if target_page in excluded_pages:
                continue
            wt = extra_wt.get(target_page, "")
            if wt and not re.search(r"\{\{\s*historical content\b", wt, re.I):
                # Skip tgc: interwiki redirect stubs
                if re.match(r"^\s*#redirect\s*\[\[\s*tgc:", wt, re.I):
                    continue
                found_items, aset_meta = parse_item_infoboxes_on_page(target_page, wt, valid_images, cat_flags)
                if aset_meta and aset_meta["pieces"] and aset_meta["name"] not in parsed_armor_sets:
                    parsed_armor_sets[aset_meta["name"]] = aset_meta
                matched = None
                for fi in found_items:
                    if fi["name"].lower() == cand_name.lower():
                        matched = fi
                    if fi["name"].lower() not in known_lower and fi["name"].lower() not in HARD_BLACKLIST_LOWER:
                        parsed_items_by_name[fi["name"]] = fi
                        known_lower.add(fi["name"].lower())
                if matched:
                    continue
                # If target_page is a valid non-historical multi-item page (e.g., Banners, Furniture, Music Boxes, Walls, Dyes), synthesize clean item record!
                if target_page in extra_wt:
                    img_guess = meta.get("resultimage") or f"{cand_name.replace(' ', '_')}.png"
                    if img_guess not in valid_images and f"{cand_name.replace(' ', '_')}.gif" in valid_images:
                        img_guess = f"{cand_name.replace(' ', '_')}.gif"
                    cat = classify_calamity_item(cand_name, set(), None, "", "", "", "", "", "", None, None, "", False)
                    hm = 2 if target_page in cat_flags["postml"] else (1 if target_page in cat_flags["hm"] else 0)
                    parsed_items_by_name[cand_name] = {
                        "name": cand_name,
                        "mod": "calamity",
                        "img": img_guess,
                        "imgSrc": "c",
                        "wiki": "c",
                        "wikiPage": target_page.replace(" ", "_"),
                        "cat": cat,
                        "r": 12 if hm == 2 else (4 if hm == 1 else 1),
                        "hm": hm,
                        "stack": 9999 if cat in ("blocks", "materials", "ammo", "potions") else 1,
                        "res": 1,
                    }
                    known_lower.add(cand_name.lower())

    # Attach Dedicated metadata from Cargo `Dedicated`
    dedicated_map: dict[str, dict] = {}
    for row in raw_dedicated:
        pg = strip_wikitext(row.get("Page") or "").strip()
        by = strip_wikitext(row.get("Dedicatee") or "").strip()
        reason = strip_wikitext(row.get("Reason") or "").strip()
        if pg and by:
            dedicated_map[pg.lower()] = {"by": by, "reason": reason or "Dedicated"}
    for it in parsed_items_by_name.values():
        dm = dedicated_map.get(it["name"].lower()) or dedicated_map.get((it.get("wikiPage") or "").replace("_", " ").lower())
        if dm:
            it["dedicated"] = dm

    # Attach Summoned buffs & Debuffs Cargo metadata
    item_debuffs_map: dict[str, list[str]] = {}
    for row in raw_debuffs:
        iname = strip_wikitext(row.get("Item") or "").strip()
        dname = strip_wikitext(row.get("Debuff") or "").strip()
        dname = re.sub(r"\s*\(debuff\)$", "", dname, flags=re.I)
        if iname and dname:
            lst = item_debuffs_map.setdefault(iname.lower(), [])
            if dname not in lst:
                lst.append(dname)

    item_summon_buffs: dict[str, list[str]] = {}
    for row in raw_summoned:
        iname = strip_wikitext(row.get("Item") or "").strip()
        bname = strip_wikitext(row.get("Buff") or "").strip()
        bname = re.sub(r"\s*\(buff\)$", "", bname, flags=re.I)
        if iname and bname:
            lst = item_summon_buffs.setdefault(iname.lower(), [])
            if bname not in lst:
                lst.append(bname)

    for it in parsed_items_by_name.values():
        low = it["name"].lower()
        if low in item_debuffs_map:
            st = it.setdefault("st", {})
            existing = st.setdefault("debuffs", [])
            for d in item_debuffs_map[low]:
                if d not in existing:
                    existing.append(d)
        if low in item_summon_buffs:
            st = it.setdefault("st", {})
            existing = st.setdefault("buffs", [])
            for b in item_summon_buffs[low]:
                if b not in existing:
                    existing.append(b)

    # Parse NPCs & Buffs
    parsed_npcs = []
    for title in sorted(npc_pages):
        if title.lower() in HARD_BLACKLIST_LOWER:
            continue
        wt = wikitext_map.get(title, "")
        if not wt or re.match(r"^\s*#redirect\b", wt, re.I) or re.search(r"\{\{\s*historical content\b", wt, re.I):
            continue
        recs = parse_npc_infobox_page(title, wt)
        for rec in recs:
            rec["isEnemyCat"] = title in cat_flags["enemies"]
            rec["isCritterCat"] = title in cat_flags["critters"]
            rec["isBossCat"] = title in cat_flags["bosses"]
            parsed_npcs.append(rec)

    parsed_buffs = []
    seen_buff_low: set[str] = set()
    for title in sorted(buff_pages):
        if title.lower() in HARD_BLACKLIST_LOWER or title.lower() in ("glacial state", "kami flu"):
            continue
        wt = wikitext_map.get(title, "")
        if not wt or re.match(r"^\s*#redirect\b", wt, re.I) or re.search(r"\{\{\s*historical content\b", wt, re.I):
            continue
        rec = parse_buff_infobox_page(title, wt)
        if rec and rec["name"].lower() not in seen_buff_low:
            seen_buff_low.add(rec["name"].lower())
            parsed_buffs.append(rec)

    # Supplement from Buffs & Debuffs overview pages (adds Accessory/Summon/Pet/Mount/Armor/Weapon buffs & missing Debuffs)
    overview_buffs_added = 0
    for page_nm, def_kind in (("Buffs", "Buff"), ("Debuffs", "Debuff")):
        for rec in parse_buffs_overview_page(wikitext_map.get(page_nm, ""), def_kind):
            low = rec["name"].lower()
            if low not in seen_buff_low:
                seen_buff_low.add(low)
                parsed_buffs.append(rec)
                overview_buffs_added += 1
    print(f"  Buff/Debuff overview additions: {overview_buffs_added} (total parsed={len(parsed_buffs)})")

    print("[scrape_calamity] 5/6 Verifying & resolving Calamity sprite File: redirects...")
    unverified_imgs = sorted({
        it["img"]
        for it in parsed_items_by_name.values()
        if it.get("img") and it["img"] not in valid_images
    } | {
        n["img"]
        for n in parsed_npcs
        if n.get("img") and n["img"] not in valid_images
    } | {
        b["img"]
        for b in parsed_buffs
        if b.get("img") and b["img"] not in valid_images
    })
    print(f"  Checking {len(unverified_imgs)} uncached File: titles...")
    redir_map, existing_files = client.resolve_files(unverified_imgs)
    all_confirmed_files = valid_images | existing_files
    # Also try .gif fallback for missing .png sprites
    missing_pngs = [
        fn[:-4] + ".gif"
        for fn in unverified_imgs
        if fn.endswith(".png") and fn not in existing_files and fn not in redir_map
    ]
    if missing_pngs:
        gif_redir, gif_exist = client.resolve_files(missing_pngs)
        redir_map.update(gif_redir)
        all_confirmed_files |= gif_exist
        for gfn in gif_exist:
            redir_map[gfn[:-4] + ".png"] = gfn

    resolved_count = 0
    for col in (parsed_items_by_name.values(), parsed_npcs, parsed_buffs):
        for entry in col:
            img = entry.get("img", "")
            if img in redir_map:
                entry["img"] = redir_map[img]
                resolved_count += 1
    print(f"  Resolved {resolved_count} sprite redirects/gif fallbacks; confirmed {len(all_confirmed_files)} Calamity sprites")

    print("[scrape_calamity] 6/6 Fetching Calamity demo GIF/MP4 filenames...")
    cal_demos = client.fetch_demo_files()
    vanilla_demos_path = RAW_DIR / "vanilla-demos.json"
    vanilla_demos = json.loads(vanilla_demos_path.read_text(encoding="utf-8")) if vanilla_demos_path.is_file() else []
    merged_demos = {"v": vanilla_demos, "c": cal_demos}
    (DATA_DIR / "demo-files.json").write_text(json.dumps(merged_demos, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"  Saved data/demo-files.json (v={len(vanilla_demos)}, c={len(cal_demos)})")

    out_payload = {
        "items": list(parsed_items_by_name.values()),
        "vanillaReworkItems": vanilla_rework_items,
        "armorSets": parsed_armor_sets,
        "recipes": recipes,
        "vanillaRecipeModes": {
            "new": sorted(vanilla_rec_modes["new"]),
            "updated": sorted(vanilla_rec_modes["updated"]),
        },
        "drops": drops_parsed,
        "npcShops": npc_shops,
        "npcs": parsed_npcs,
        "buffs": parsed_buffs,
        "classSetups": raw_class_setups,
        "immunities": raw_immunities,
        "itemImmunities": raw_item_immunities,
        "debuffResistances": raw_debuff_res,
        "npcDebuffs": raw_npc_debuffs,
        "enemiesPageWikitext": wikitext_map.get("Enemies", ""),
        "crittersPageWikitext": wikitext_map.get("Critters", ""),
        "confirmedImages": sorted(all_confirmed_files),
        "nativeCalamityPages": sorted(wikitext_map.keys()),
    }
    out_path = RAW_DIR / "calamity-scraped.json"
    out_path.write_text(json.dumps(out_payload, ensure_ascii=False), encoding="utf-8")
    print(
        f"[scrape_calamity] DONE ({client.net_calls} HTTP calls): "
        f"{len(out_payload['items'])} items, {len(out_payload['armorSets'])} armorSets, "
        f"{len(out_payload['recipes'])} recipes, {len(out_payload['drops'])} drops, "
        f"{len(out_payload['npcs'])} NPCs, {len(out_payload['buffs'])} buffs -> {out_path}"
    )


if __name__ == "__main__":
    main()
