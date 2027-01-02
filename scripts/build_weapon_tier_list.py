#!/usr/bin/env python3
"""Build data/chunks/weapon-tier-list.js covering 100% of weapons across all 6 classes and 19 stages."""

from __future__ import annotations

import datetime as dt
import json
import math
import re
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_JS = ROOT / "data" / "calamity-data.js"
CLASS_SETUPS_JS = ROOT / "data" / "chunks" / "class-setups.js"
OUT_JS = ROOT / "data" / "chunks" / "weapon-tier-list.js"

CLASSES = ["Melee", "Ranged", "Magic", "Summon", "Rogue", "Classless"]
TIERS = ["S", "A", "B", "C", "D"]
TIER_ORDER = {t: i for i, t in enumerate(TIERS)}

CS_STAGE_MAP = {
    "pre-boss": 0,
    "pre-evil1": 1,
    "pre-evil2": 2,
    "pre-skeletron": 3,
    "pre-wof": 4,
    "pre-mech": 5,
    "post-mech1": 6,
    "post-mech2": 7,
    "pre-plantera": 8,
    "pre-golem": 9,
    "post-golem": 10,
    "pre-lunar": 11,
    "pre-moonlord": 12,
    "pre-provi": 13,
    "pre-polter": 14,
    "pre-dog": 15,
    "pre-yharon": 16,
    "pre-scal-exo": 17,
    "pre-scal": 17,
    "pre-exo": 17,
    "endgame": 18,
}

STATION_STAGE = {
    "Draedon's Forge": 17,
    "Cosmic Anvil": 15,
    "Profaned Crucible": 13,
    "Ancient Manipulator": 12,
    "Ancient Manipulator and Ecto Mist": 12,
    "Lihzahrd Furnace": 10,
    "Autohammer": 9,
    "Adamantite / Titanium Forge": 7,
    "Hardmode Forge": 7,
    "Mythril / Orichalcum Anvil": 6,
    "Mythril / Orichalcum Anvil and Ecto Mist": 6,
    "Hardmode Anvil": 6,
    "Hellforge": 4,
}

MATERIAL_STAGE = {
    "Shadowspec Bar": 18,
    "Miracle Matter": 18,
    "Auric Bar": 17,
    "Yharon Soul Fragment": 17,
    "Cosmilite Bar": 16,
    "Ascendant Spirit Essence": 16,
    "Nightmare Fuel": 16,
    "Endothermic Energy": 16,
    "Darksun Fragment": 16,
    "Ruinous Soul": 15,
    "Bloodstone Core": 15,
    "Necroplasm": 15,
    "Uelibloom Bar": 14,
    "Divine Geode": 14,
    "Unholy Essence": 14,
    "Luminite Bar": 13,
    "Galactica Singularity": 13,
    "Exodium Cluster": 13,
    "Solar Fragment": 12,
    "Vortex Fragment": 12,
    "Nebula Fragment": 12,
    "Stardust Fragment": 12,
    "Astral Bar": 12,
    "Meld Construct": 12,
    "Plague Cell Canister": 11,
    "Scoria Bar": 10,
    "Beetle Husk": 10,
    "Core of Calamity": 10,
    "Living Shard": 10,
    "Perennial Bar": 9,
    "Ectoplasm": 9,
    "Shroomite Bar": 9,
    "Spectre Bar": 9,
    "Spooky Wood": 9,
    "Chlorophyte Bar": 8,
    "Life Alloy": 8,
    "Hallowed Bar": 8,
    "Soul of Might": 8,
    "Soul of Sight": 8,
    "Soul of Fright": 8,
    "Cryonic Bar": 7,
    "Essence of Eleum": 7,
    "Essence of Havoc": 7,
    "Essence of Sunlight": 7,
    "Mythril Bar": 6,
    "Orichalcum Bar": 6,
    "Cobalt Bar": 5,
    "Palladium Bar": 5,
    "Soul of Light": 5,
    "Soul of Night": 5,
    "Hellstone Bar": 4,
    "Purified Gel": 4,
    "Aerialite Bar": 3,
    "Bone": 3,
    "Demonite Bar": 2,
    "Crimtane Bar": 2,
    "Shadow Scale": 2,
    "Tissue Sample": 2,
    "Sea Remains": 1,
    "Victide Bar": 1,
}

META_S_TIER = {
    # Melee
    "Bladecrest Oathsword",
    "Enchanted Sword",
    "Blade of Grass",
    "Night's Edge",
    "Fractured Ark",
    "Blighted Cleaver",
    "Brimlance",
    "True Night's Edge",
    "True Biome Blade",
    "Terra Blade",
    "True Ark of the Ancients",
    "Solar Eruption",
    "Soul Edge",
    "Ark of the Elements",
    "Death's Ascension",
    "Dragon Pow",
    "Exoblade",
    "Ark of the Cosmos",
    "Murasama",
    "Zenith",
    "Earth",
    "Iridescent Excalibur",
    # Ranged
    "Minishark",
    "Boomstick",
    "Archerfish",
    "Star Cannon",
    "Fungicide",
    "Onyx Blaster",
    "Daedalus Stormbow",
    "Uzi",
    "Onyx Chain Blaster",
    "Clamor Rifle",
    "Megashark",
    "Brimstone Fury",
    "Blossom Flux",
    "Tsunami",
    "Phantasm",
    "Vortex Beater",
    "Prideful Hunter's Planar Ripper",
    "Halley's Inferno",
    "Minigun",
    "Onyxia",
    "Halibut Cannon",
    "Soma Prime",
    "Heavenly Gale",
    "Photoviscerator",
    "Voidragon",
    "Contagion",
    "Svantechnical",
    "Magnomaly Cannon",
    # Magic
    "Water Bolt",
    "Demon Scythe",
    "Sky Glaze",
    "Coral Spout",
    "Meteor Staff",
    "Crystal Serpent",
    "Brimrose Staff",
    "SHPC",
    "Razorblade Typhoon",
    "Nebula Blaze",
    "Aether's Whisper",
    "Event Horizon",
    "Aestheticus",
    "Deathhail Staff",
    "Dark Spark",
    "Genesis",
    "Subsuming Vortex",
    "Eternity",
    "Apotheosis",
    "Fabstaff",
    "Rancor",
    "Sylvestaff",
    "Vehemence",
    # Summon
    "Belladonna Spirit Staff",
    "Snapthorn",
    "Flinx Staff",
    "Spinal Tap",
    "Imp Staff",
    "Herring Staff",
    "Sanguine Staff",
    "Blade Staff",
    "Cool Whip",
    "Durendal",
    "Daedalus Golem Staff",
    "Dazzling Stabber Staff",
    "Terraprisma",
    "Kaleidoscope",
    "Stardust Dragon Staff",
    "Elemental Axe",
    "Staff of the Mechworm",
    "Sirius",
    "Corvid Harbinger Staff",
    "Saros Possession",
    "Endogenesis",
    "Cosmic Immaterializer",
    "Temporal Umbrella",
    "Universe Splitter",
    "Ares' Exoskeleton",
    "Metastasis",
    "Flamsteed Ring",
    # Rogue
    "Wulfrum Knife",
    "Scourge of the Desert",
    "Crystalline",
    "Tracking Disk",
    "Brimblade",
    "Shinobi Blade",
    "Kelvin Catalyst",
    "Spear of Destiny",
    "Spear of Paleolith",
    "Pwnagehammer",
    "Refraction Rotor",
    "Malachite",
    "Executioner's Blade",
    "Elemental Disk",
    "Jaws of Oblivion",
    "Valediction",
    "Eclipse's Fall",
    "Wrathwing",
    "Celestus",
    "Supernova",
    "Nanoblack Reaper",
    "Scarlet Devil",
    "Seraphim",
    "Final Dawn",
}

NOVELTY_ITEMS = {
    "Copper Shortsword",
    "Tin Shortsword",
    "Wooden Sword",
    "Wooden Bow",
    "Paper Airplane",
    "White Paper Airplane",
    "Flare Gun",
    "Lawn Mower",
    "Snowball",
    "Rotten Egg",
    "Confetti Gun",
    "Sparkle Slime Balloon",
    "Beach Ball",
}

SUB_TAG_MAP = {
    "mns": "Minion",
    "snt": "Sentry",
    "whp": "Whip",
    "ssp": "Focus",
    "swd": "Sword",
    "spr": "Spear",
    "yoy": "Yo-yo",
    "rng": "Rang",
    "fla": "Flail",
    "shr": "Shortsword",
    "gun": "Gun",
    "bow": "Bow",
    "rep": "Repeater",
    "lnc": "Launcher",
    "flm": "Flamer",
    "thr": "Thrown",
    "wnd": "Staff",
    "tom": "Tome",
    "mgn": "Magic Gun",
    "rkn": "Dagger",
    "rsp": "Javelin",
    "rrg": "Disk",
    "rbm": "Bomb",
    "rsc": "Scythe",
}

HM_BOUNDS = {0: (0, 4), 1: (5, 12), 2: (13, 18)}


def load_calamity_data() -> dict:
    raw = DATA_JS.read_text(encoding="utf-8")
    i = raw.find("{")
    j = raw.rfind("}")
    return json.loads(raw[i : j + 1])


def load_class_setups() -> dict:
    raw = CLASS_SETUPS_JS.read_text(encoding="utf-8")
    m = re.search(r"classSetups\s*=\s*(\{.*\})\s*;?\s*$", raw, re.S)
    if not m:
        raise RuntimeError("Could not parse class-setups.js")
    return json.loads(m.group(1))


def clean_cs_name(raw: str) -> str:
    s = re.sub(r"\s*\(note\).*$", "", str(raw or ""), flags=re.I)
    s = re.sub(r"\s*\([^)]*mode[^)]*\)\s*$", "", s, flags=re.I)
    return s.strip()


def numeric_rarity(r, hm: int) -> int:
    if r == "da":
        if hm >= 2:
            return 11
        if hm == 1:
            return 6
        return 3
    try:
        v = int(r)
        return v
    except (TypeError, ValueError):
        return 0


def clamp_hm(stage: int, hm: int) -> int:
    lo, hi = HM_BOUNDS.get(hm, (0, 18))
    return max(lo, min(hi, stage))


def main() -> None:
    data = load_calamity_data()
    cs_data = load_class_setups()

    items = data["items"]
    by_name = {it["name"]: it for it in items}
    stages = data["progressionGrid"]["stages"]
    stage_count = len(stages)
    assert stage_count == 19, f"Expected 19 stages, got {stage_count}"

    weapons = [it for it in items if it.get("cat") == "weapons"]
    print(f"Loaded {len(weapons)} weapons across {stage_count} stages.")

    # Build boss & bag lookups to stage id
    boss_stage: dict[str, int] = {}
    for st in stages:
        sid = st["id"]
        for bn in st.get("bosses", []):
            boss_stage.setdefault(bn.lower(), sid)
    boss_alias_stage: dict[str, int] = dict(boss_stage)
    bag_stage: dict[str, int] = {}
    for b in data.get("bosses", []):
        sid = boss_stage.get(b["name"].lower())
        if sid is None:
            continue
        boss_alias_stage[b["name"].lower()] = sid
        for al in b.get("aliases", []) or []:
            boss_alias_stage[str(al).lower()] = sid
        bag = b.get("bag")
        if bag:
            bag_stage[bag] = sid
        bag_stage[f"Treasure Bag ({b['name']})"] = sid

    # Build class-setups weapon -> sorted stages
    cs_stages_by_weapon: dict[str, set[int]] = defaultdict(set)
    for st_key, cls_map in cs_data.get("byStage", {}).items():
        sid = CS_STAGE_MAP.get(st_key)
        if sid is None or not isinstance(cls_map, dict):
            continue
        for c_key, sec_map in cls_map.items():
            if not isinstance(sec_map, dict):
                continue
            for raw_name in sec_map.get("weapon", []) or []:
                nm = clean_cs_name(raw_name)
                if nm in by_name:
                    cs_stages_by_weapon[nm].add(sid)

    # Curated progression grid hits
    curated_stage: dict[str, int] = {}
    for st in stages:
        sid = st["id"]
        for col, lst in (st.get("curated") or {}).items():
            if col in ("Armor", "Acc"):
                continue
            for nm in lst or []:
                curated_stage.setdefault(nm, sid)

    def rarity_fallback(it: dict) -> int:
        hm = int(it.get("hm") or 0)
        rv = numeric_rarity(it.get("r", 0), hm)
        if rv <= 1:
            return clamp_hm(0, hm)
        if rv >= 16:
            return clamp_hm(18, hm)
        for st in stages:
            rr = st.get("rarityRange")
            if rr and rr[0] <= rv <= rr[1]:
                return clamp_hm(st["id"], hm)
        return clamp_hm(rv, hm)

    def boss_drop_stage(it: dict) -> int | None:
        best: list[int] = []
        for l in it.get("loot") or []:
            src = l.get("src", "")
            if src in bag_stage:
                best.append(bag_stage[src])
        for d in it.get("drops") or []:
            src = str(d.get("src") or "").lower()
            if src in boss_alias_stage:
                best.append(boss_alias_stage[src])
        return min(best) if best else None

    rec_cache: dict[str, int | None] = {}

    def recipe_stage(name: str, visiting: set[str]) -> int | None:
        if name in rec_cache:
            return rec_cache[name]
        if name in MATERIAL_STAGE:
            return MATERIAL_STAGE[name]
        if name in visiting:
            return None
        it = by_name.get(name)
        if not it:
            return None
        recs = it.get("rec") or []
        if not recs:
            bds = boss_drop_stage(it)
            rec_cache[name] = bds
            return bds
        # Prefer non-shimmer, non-blood-orb standard recipes
        std = [r for r in recs if not r.get("sh") and not r.get("exhume")]
        use_recs = std if std else recs
        next_vis = visiting | {name}
        cand_stages: list[int] = []
        for r in use_recs:
            st_val = STATION_STAGE.get(r.get("st") or "", -1)
            max_s = st_val
            for ing, _qty in r.get("ings") or []:
                ig_s = recipe_stage(ing, next_vis)
                if ig_s is not None and ig_s > max_s:
                    max_s = ig_s
            if max_s >= 0:
                cand_stages.append(max_s)
        res = min(cand_stages) if cand_stages else None
        rec_cache[name] = res
        return res

    # Assign stage & metadata for every weapon
    placed = []
    stage_source_counts = Counter()

    for it in weapons:
        nm = it["name"]
        cls = (it.get("st") or {}).get("cls")
        if cls not in CLASSES:
            raise ValueError(f"Weapon '{nm}' has unexpected class: {cls!r}")
        hm = int(it.get("hm") or 0)
        cs_list = sorted(cs_stages_by_weapon.get(nm, set()))
        is_cur = nm in curated_stage
        bds = boss_drop_stage(it)

        if cs_list:
            stage = cs_list[0]
            stage_source_counts["class-setups"] += 1
        elif is_cur:
            stage = curated_stage[nm]
            stage_source_counts["curated-grid"] += 1
        elif bds is not None:
            stage = bds
            stage_source_counts["boss-drop"] += 1
        else:
            rs = recipe_stage(nm, set())
            if rs is not None:
                stage = clamp_hm(rs, hm) if hm >= 0 else max(0, min(18, rs))
                stage_source_counts["recipe"] += 1
            else:
                stage = rarity_fallback(it)
                stage_source_counts["rarity-fallback"] += 1

        placed.append(
            {
                "it": it,
                "n": nm,
                "c": cls,
                "s": stage,
                "cs": 1 if cs_list else 0,
                "cs_here": 1 if stage in cs_list else 0,
                "cur": 1 if is_cur and curated_stage[nm] == stage else 0,
                "boss_drop": 1 if bds is not None else 0,
            }
        )

    def raw_combat_metric(it: dict, cls: str) -> float:
        st = it.get("st") or {}
        dmg = float(st.get("dmg") or 0)
        spd = float(st.get("spd") or 20)
        sub = it.get("sub") or ""
        if cls == "Summon" and sub in ("mns", "snt", "ssp"):
            return dmg * 1.4
        return dmg * (60.0 / max(spd, 4.0))

    def utility_bonus(it: dict, boss_drop: int) -> tuple[float, list[str]]:
        st = it.get("st") or {}
        fx_text = " ".join(str(x) for x in (it.get("fx") or [])).lower()
        notes: list[str] = []
        bonus = 0.0
        crit = float(st.get("crit") or 0)
        if crit > 4:
            bonus += min(3.5, (crit - 4) * 0.25)
        if st.get("auto"):
            bonus += 1.5
        dbfs = it.get("dbfs") or []
        if dbfs:
            bonus += min(3.5, len(dbfs) * 1.4)
            notes.append("Debuffs")
        if it.get("mod") in ("calamity", "modified"):
            bonus += 2.0
        if boss_drop:
            bonus += 2.0
            notes.append("Boss Drop")
        if re.search(r"\b(homing|homes|tracks|tracking|seek|chases)\b", fx_text):
            bonus += 3.0
            notes.append("Homing")
        if re.search(r"\b(stealth strike)\b", fx_text):
            bonus += 2.5
            notes.append("Stealth")
        if re.search(r"\b(pierc|ignores.*defense|infinite pierce)\b", fx_text):
            bonus += 1.5
            notes.append("Pierce")
        if re.search(r"\b(true melee)\b", fx_text):
            notes.append("True Melee")
        return bonus, notes

    # Group by (stage, class) and score/rank into S / A / B / C / D
    buckets: dict[tuple[int, str], list[dict]] = defaultdict(list)
    for row in placed:
        buckets[(row["s"], row["c"])].append(row)

    entries = []
    tier_counts = Counter()
    class_counts = Counter()

    for (sid, cls), rows in sorted(buckets.items()):
        metrics = [raw_combat_metric(r["it"], cls) for r in rows]
        lo_m = min(metrics) if metrics else 0.0
        hi_m = max(metrics) if metrics else 1.0
        span = max(hi_m - lo_m, 1.0)

        for r, m in zip(rows, metrics):
            it = r["it"]
            nm = r["n"]
            norm = ((m - lo_m) / span) * 18.0 if len(rows) > 1 else 12.0
            util, kw_notes = utility_bonus(it, r["boss_drop"])
            score = norm + util
            is_meta = nm in META_S_TIER
            if is_meta:
                score += 45.0
            if r["cs_here"]:
                score += 28.0
            elif r["cs"]:
                score += 16.0
            if r["cur"]:
                score += 14.0
            is_novelty = nm in NOVELTY_ITEMS or (nm == "Wand of Sparking" and sid > 0)
            if is_novelty:
                score -= 28.0

            r["score"] = round(score, 2)
            r["meta"] = is_meta
            r["novelty"] = is_novelty
            r["kw"] = kw_notes

        rows.sort(key=lambda x: (-x["score"], x["n"]))
        total = len(rows)

        for idx, r in enumerate(rows):
            it = r["it"]
            pct = idx / max(total, 1)
            if r["meta"]:
                tier = "S"
            elif r["novelty"]:
                tier = "D"
            elif total == 1:
                tier = "S" if r["cs_here"] or r["score"] >= 26 else "A" if r["score"] >= 15 else "B"
            elif idx == 0 and total >= 3 and (r["cs_here"] or r["score"] >= 22):
                tier = "S"
            elif pct < 0.15 and r["score"] >= 26:
                tier = "S"
            elif r["cs_here"] or pct < 0.40:
                tier = "A"
            elif pct < 0.70:
                tier = "B"
            elif pct < 0.90:
                tier = "C"
            else:
                tier = "D"

            st = it.get("st") or {}
            dmg = st.get("dmg")
            sub = it.get("sub") or ""
            mod_lbl = "Calamity" if it.get("mod") == "calamity" else "Modified" if it.get("mod") == "modified" else "Vanilla"

            if r["meta"]:
                tag = "Meta BiS"
            elif r["cs_here"]:
                tag = "Class Setups"
            elif r["novelty"]:
                tag = "Starter" if "Copper" in r["n"] or "Wooden" in r["n"] or "Tin" in r["n"] else "Novelty"
            elif "Stealth" in r["kw"]:
                tag = "Stealth"
            elif "True Melee" in r["kw"]:
                tag = "True Melee"
            elif sub in SUB_TAG_MAP:
                tag = SUB_TAG_MAP[sub]
            elif r["boss_drop"]:
                tag = "Boss Drop"
            elif it.get("mod") == "modified":
                tag = "Rebalanced"
            else:
                tag = mod_lbl

            parts = []
            if r["meta"]:
                parts.append("Meta S-Tier")
            if r["cs_here"]:
                parts.append("Class Setups")
            elif r["cs"]:
                parts.append("Class Setups (Alt Stage)")
            if dmg:
                parts.append(f"{dmg} dmg")
            parts.append(mod_lbl)
            if r["kw"]:
                parts.append(" / ".join(r["kw"][:2]))
            elif r["novelty"]:
                parts.append("Outclassed")
            why = " · ".join(parts)

            entries.append(
                {
                    "n": r["n"],
                    "c": cls,
                    "s": sid,
                    "t": tier,
                    "cs": r["cs"],
                    "tag": tag,
                    "why": why,
                    "_sc": r["score"],
                }
            )
            tier_counts[tier] += 1
            class_counts[cls] += 1

    # Final deterministic sort: stage asc, tier S->D, score desc, name asc
    entries.sort(key=lambda x: (x["s"], TIER_ORDER[x["t"]], -x["_sc"], x["n"]))
    for e in entries:
        e.pop("_sc", None)

    stage_meta = [
        {
            "id": st["id"],
            "title": st["title"],
            "label": st.get("label") or st["title"],
            "phase": st.get("phase") or "",
            "bosses": st.get("bosses") or [],
        }
        for st in stages
    ]

    payload = {
        "meta": {
            "generatedAt": dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds"),
            "totalWeapons": len(entries),
            "stageCount": stage_count,
            "classes": CLASSES,
            "tiers": TIERS,
            "tierCounts": {t: tier_counts.get(t, 0) for t in TIERS},
            "classCounts": {c: class_counts.get(c, 0) for c in CLASSES},
            "stageSources": dict(stage_source_counts),
        },
        "stages": stage_meta,
        "entries": entries,
    }

    OUT_JS.parent.mkdir(parents=True, exist_ok=True)
    text = (
        "window.CALAMITY_CHUNKS=window.CALAMITY_CHUNKS||{};\n"
        "window.CALAMITY_CHUNKS.weaponTierList="
        + json.dumps(payload, ensure_ascii=False, separators=(",", ":"))
        + ";\n"
    )
    OUT_JS.write_text(text, encoding="utf-8")
    kb = OUT_JS.stat().st_size / 1024
    print(f"Wrote {OUT_JS} ({kb:.1f} KB)")
    print(f"Total entries: {len(entries)} / {len(weapons)}")
    print(f"Stage sources: {dict(stage_source_counts)}")
    print(f"Tier counts: {dict(payload['meta']['tierCounts'])}")
    print(f"Class counts: {dict(payload['meta']['classCounts'])}")

    # Print per-stage counts
    st_counts = Counter(e["s"] for e in entries)
    for st in stages:
        print(f"  Stage {st['id']:2d} ({st['title']:28s}): {st_counts[st['id']]:3d}")


if __name__ == "__main__":
    main()
