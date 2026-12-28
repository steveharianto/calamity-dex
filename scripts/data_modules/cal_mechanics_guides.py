# -*- coding: utf-8 -*-
"""CalamityDex curated data module: Modifiers, Reforges, Vouchers, Enchantments, Buffs & Guides.

Authoritative baseline: Calamity Mod v2.2.4 ("Maintenance's Harbinger", 2026-08-09)
Transcribed from: spec/05-mechanics-buffs-modifiers-guides.md
Cross-checked against: spec/00-MASTER-BLUEPRINT.md §1.2 & §3, terraria-dex/data/terraria-data.js

Guardrails enforced:
- NO Warding scaling (Warding stays +4 DEF; 15 lower-tier vanilla acc prefixes reworked).
- NO removed Quiet / Cloaked / Camouflaged accessory prefixes (only Silent remains).
- Friendly accessory prefix: +2 rarity / +150% value, 12× all-class Pigion (v2.2.2 changelog).
- NO Drunk Princess, NO removed combo potions (Yharim's Stimulants, Cadance, Triumph, Shattering).
- Revengeance = Expert-only; Death = Master-only; Malice (#f08080) = Legendary-only indicator.
- Adrenaline upgrades = +20% DMG / +5% DR per upgrade (Adrenaline_Meter.wiki).
- Mana: 380 base max / 580 total max cap with gear (bypasses vanilla 400 cap).
- Combined Permanent Upgrades checklist = 13 Vanilla + 15 Calamity = 28 total.
"""

# =============================================================================
# 1. CALAMITY MODIFIERS: 16 Rogue + 4 Accessory + 1 Voucher Weapon (Horrible) = 21
# =============================================================================
CALAMITY_MODIFIERS = [
    # --- 16 Rogue Weapon Modifiers (Sharp & Pointy shared w/ Melee) ---
    {"name": "Flawless", "pool": "rogue", "tier": 2, "val": "+209.85%", "bis": 1, "sourceMod": "calamity", "voucherOnly": False, "stats": {"dmg": 15, "spd": 10, "crit": 5, "vel": 10, "stealthDmg": 15}},
    {"name": "Vicious", "pool": "rogue", "tier": 2, "val": "+76.42%", "bis": 0, "sourceMod": "calamity", "voucherOnly": False, "stats": {"dmg": 10, "spd": 5, "vel": 15}},
    {"name": "Lethal", "pool": "rogue", "tier": 2, "val": "+75.38%", "bis": 0, "sourceMod": "calamity", "voucherOnly": False, "stats": {"dmg": 10, "spd": 5, "crit": 2, "vel": 5, "stealthDmg": 5}},
    {"name": "Serrated", "pool": "rogue", "tier": 2, "val": "+61.41%", "bis": 0, "sourceMod": "calamity", "voucherOnly": False, "stats": {"dmg": 10, "spd": 15, "vel": 5}},
    {"name": "Mighty", "pool": "rogue", "tier": 2, "val": "+61.35%", "bis": 0, "sourceMod": "calamity", "voucherOnly": False, "stats": {"dmg": 15, "stealthDmg": 5}},
    {"name": "Feathered", "pool": "rogue", "tier": 2, "val": "+60.02%", "bis": 0, "sourceMod": "calamity", "voucherOnly": False, "stats": {"spd": 15, "vel": 10}},
    {"name": "Sleek", "pool": "rogue", "tier": 2, "val": "+60.02%", "bis": 0, "sourceMod": "calamity", "voucherOnly": False, "stats": {"spd": 10, "vel": 15}},
    {"name": "Hefty", "pool": "rogue", "tier": 2, "val": "+60.02%", "bis": 0, "sourceMod": "calamity", "voucherOnly": False, "stats": {"dmg": 10, "stealthDmg": 15}},
    {"name": "Glorious", "pool": "rogue", "tier": 1, "val": "+33.40%", "bis": 0, "sourceMod": "calamity", "voucherOnly": False, "stats": {"dmg": 10, "spd": 5}},
    {"name": "Sharp", "pool": "rogue", "tier": 1, "val": "+32.25%", "bis": 0, "sourceMod": "calamity", "sharedWith": ["melee"], "voucherOnly": False, "stats": {"dmg": 15}},
    {"name": "Pointy", "pool": "rogue", "tier": 1, "val": "+21.00%", "bis": 0, "sourceMod": "calamity", "sharedWith": ["melee"], "voucherOnly": False, "stats": {"dmg": 10}},
    {"name": "Radical", "pool": "rogue", "tier": 0, "val": "+8.55%", "bis": 0, "sourceMod": "calamity", "voucherOnly": False, "stats": {"dmg": 5, "spd": 5, "vel": 5, "stealthDmg": -10}},
    {"name": "Blunt", "pool": "rogue", "tier": -1, "val": "-27.75%", "bis": 0, "sourceMod": "calamity", "voucherOnly": False, "stats": {"dmg": -15}},
    {"name": "Flimsy", "pool": "rogue", "tier": -1, "val": "-34.39%", "bis": 0, "sourceMod": "calamity", "voucherOnly": False, "stats": {"dmg": -10, "stealthDmg": -10}},
    {"name": "Unbalanced", "pool": "rogue", "tier": -1, "val": "-34.79%", "bis": 0, "sourceMod": "calamity", "voucherOnly": False, "stats": {"spd": -15, "vel": -5}},
    {"name": "Atrocious", "pool": "rogue", "tier": -2, "val": "-52.60%", "bis": 0, "sourceMod": "calamity", "voucherOnly": False, "stats": {"dmg": -15, "vel": -10, "stealthDmg": -10}},
    # --- 4 New Calamity Accessory Modifiers (NO Quiet / Cloaked / Camouflaged!) ---
    {"name": "Dauntless", "pool": "accessory", "tier": 1, "val": "+43.76%", "bis": 0, "sourceMod": "calamity", "voucherOnly": False, "stats": {"maxLife": 20}},
    {"name": "Invigorating", "pool": "accessory", "tier": 1, "val": "+43.76%", "bis": 0, "sourceMod": "calamity", "voucherOnly": False, "stats": {"regen": 0.25}},
    {"name": "Silent", "pool": "accessory", "tier": 1, "val": "+43.76%", "bis": 0, "sourceMod": "calamity", "voucherOnly": False, "stats": {"stealthGen": 8}},
    {
        "name": "Friendly",
        "pool": "accessory",
        "tier": 2,
        "val": "+150%",
        "bis": 0,
        "sourceMod": "calamity",
        "voucherOnly": True,
        "stats": {"pigion": 12},
        "reworkNote": "Tinkerer Voucher ONLY (50% chance on Accessory Vouchers). Summons a Pigion (drag & release at >20.5/30.7 mph to explode for 12× Pigions guaranteed-crit all-class damage, scaling w/ class boosts & minion effects; buffed 7→12 in v2.2.2). +2 rarity / +150% value.",
    },
    # --- 1 Unique Voucher-Only Weapon Modifier ---
    {
        "name": "Horrible",
        "pool": "voucher",
        "tier": 2,
        "val": "+150%",
        "bis": 0,
        "sourceMod": "calamity",
        "voucherOnly": True,
        "stats": {"dmg": -34, "size": 66, "kb": -99},
        "reworkNote": "Combat Voucher ONLY (50% chance). -34% DMG, +66% Size, -99% Knockback, +2 Rarity, +150% Value.",
    },
]

# =============================================================================
# 2. VANILLA ACCESSORY MODIFIER REWORKS (15 reworked; Warding stays +4 DEF!)
# =============================================================================
VANILLA_MODIFIER_REWORKS = {
    "Precise": {"tier": 1, "val": "+43.76%", "sourceMod": "reworked", "stats": {"crit": 2, "ap": 1}, "apScaling": "+1 (+2 HM / +3 Post-ML)", "vanilla": "+2% crit", "reworkNote": "+2% crit · +1 AP (+2 HM / +3 Post-ML). +1 rarity / +43.76% value."},
    "Lucky": {"tier": 1, "val": "+43.76%", "sourceMod": "reworked", "stats": {"crit": 4, "luck": 0.05}, "vanilla": "+4% crit", "reworkNote": "+4% crit · +0.05 luck. +1 rarity / +43.76% value."},
    "Jagged": {"tier": 1, "val": "+43.76%", "sourceMod": "reworked", "stats": {"dmg": 2, "ap": 1}, "apScaling": "+1 (+2 HM / +3 Post-ML)", "vanilla": "+1% DMG", "reworkNote": "+2% DMG · +1 AP (+2 HM / +3 Post-ML). +1 rarity / +43.76% value."},
    "Spiked": {"tier": 1, "val": "+43.76%", "sourceMod": "reworked", "stats": {"dmg": 2, "def": 2}, "vanilla": "+2% DMG", "reworkNote": "+2% DMG · +2 DEF. +1 rarity / +43.76% value."},
    "Angry": {"tier": 1, "val": "+43.76%", "sourceMod": "reworked", "stats": {"dmg": 2, "crit": 2}, "vanilla": "+3% DMG", "reworkNote": "+2% DMG · +2% crit. +1 rarity / +43.76% value."},
    "Hard": {"tier": 1, "val": "+43.76%", "sourceMod": "reworked", "stats": {"dr": 3}, "vanilla": "+1 DEF", "reworkNote": "No DEF · +3% DR. +1 rarity / +43.76% value."},
    "Guarding": {"tier": 1, "val": "+43.76%", "sourceMod": "reworked", "stats": {"def": 2, "moveSpd": 2}, "vanilla": "+2 DEF", "reworkNote": "+2 DEF · +2% move speed. +1 rarity / +43.76% value."},
    "Armored": {"tier": 1, "val": "+43.76%", "sourceMod": "reworked", "stats": {"def": 2, "dr": 1.5}, "vanilla": "+3 DEF", "reworkNote": "+2 DEF · +1.5% DR. +1 rarity / +43.76% value."},
    "Arcane": {"tier": 1, "val": "+43.76%", "sourceMod": "reworked", "stats": {"mana": 20, "magicDmg": 2, "manaCost": -2}, "vanilla": "+20 max mana", "reworkNote": "+20 max mana · +2% magic DMG · -2% mana cost. +1 rarity / +43.76% value."},
    "Wild": {"tier": 1, "val": "+43.76%", "sourceMod": "reworked", "stats": {"meleeSpd": 2, "dmg": 2}, "vanilla": "+1% melee spd", "reworkNote": "+2% melee spd · +2% DMG. +1 rarity / +43.76% value."},
    "Rash": {"tier": 1, "val": "+43.76%", "sourceMod": "reworked", "stats": {"meleeSpd": 2, "crit": 2}, "vanilla": "+2% melee spd", "reworkNote": "+2% melee spd · +2% crit. +1 rarity / +43.76% value."},
    "Intrepid": {"tier": 1, "val": "+43.76%", "sourceMod": "reworked", "stats": {"meleeSpd": 2, "moveSpd": 2}, "vanilla": "+3% melee spd", "reworkNote": "+2% melee spd · +2% move speed. +1 rarity / +43.76% value."},
    "Brisk": {"tier": 1, "val": "+43.76%", "sourceMod": "reworked", "stats": {"moveSpd": 2, "ap": 1}, "apScaling": "+1 (+2 HM / +3 Post-ML)", "vanilla": "+1% move spd", "reworkNote": "+2% move spd · +1 AP (+2 HM / +3 Post-ML). +1 rarity / +43.76% value."},
    "Fleeting": {"tier": 1, "val": "+43.76%", "sourceMod": "reworked", "stats": {"moveSpd": 2, "dmg": 2}, "vanilla": "+2% move spd", "reworkNote": "+2% move spd · +2% DMG. +1 rarity / +43.76% value."},
    "Hasty": {"tier": 1, "val": "+43.76%", "sourceMod": "reworked", "stats": {"moveSpd": 2, "crit": 2}, "vanilla": "+3% move spd", "reworkNote": "+2% move spd · +2% crit. +1 rarity / +43.76% value."},
}

# =============================================================================
# 3. BEST MODIFIERS CARDS (7 Primary Entries)
# =============================================================================
BEST_MODIFIERS_7 = [
    {
        "id": "melee-swing",
        "label": "Melee (Swords & Whips)",
        "pool": "melee",
        "accent": "var(--c-melee)",
        "best": "Legendary",
        "alt": "Godly",
        "summary": "+15% DMG · +10% Spd · +5% Crit · +10% Size · +15% KB",
        "note": "Guaranteed at Tier 6 with Remove Reforge RNG enabled. Tools (Pickaxes/Axes/Hammers) want Light (+15% Spd · -10% Size).",
    },
    {
        "id": "melee-nonsize",
        "label": "Melee (Non-Size / Custom)",
        "pool": "melee",
        "accent": "var(--c-melee)",
        "best": "Godly",
        "alt": "Demonic",
        "summary": "+15% DMG · +5% Crit · +15% KB",
        "note": "Flails, spears, yoyos, and custom-swing weapons cap at Godly (Drills/Chainsaws also cap at Godly/Demonic).",
    },
    {
        "id": "ranged",
        "label": "Ranged (Bows & Guns)",
        "pool": "ranged",
        "accent": "var(--c-ranged)",
        "best": "Unreal",
        "alt": "Demonic / Rapid",
        "summary": "+15% DMG · +10% Spd · +5% Crit · +10% Vel · +15% KB",
        "note": "Weapons with useTime < 6 skip speed bonuses; zero-KB weapons cap at Demonic / Rapid.",
    },
    {
        "id": "magic",
        "label": "Magic Weapons",
        "pool": "magic",
        "accent": "var(--c-magic)",
        "best": "Mythical",
        "alt": "Demonic / Masterful",
        "summary": "+15% DMG · +10% Spd · +5% Crit · -10% Mana · +15% KB",
        "note": "Weapons with mana < 5 skip mana-cost reductions.",
    },
    {
        "id": "summon",
        "label": "Summoner (Minions/Sentries)",
        "pool": "universal",
        "accent": "var(--c-summon)",
        "best": "Ruthless",
        "alt": "Mythical",
        "summary": "+18% DMG · -10% KB",
        "note": "Highest raw minion DPS (minions cannot crit). Use Legendary on Whips.",
    },
    {
        "id": "rogue",
        "label": "Rogue Weapons",
        "pool": "rogue",
        "accent": "var(--c-rogue)",
        "best": "Flawless",
        "alt": "Vicious / Lethal",
        "summary": "+15% DMG · +10% Spd · +5% Crit · +10% Vel · +15% Stealth Strike DMG",
        "note": "Calamity Tier 6 Rogue BiS; boosts full-stealth hits even on weapons without stealth strikes.",
    },
    {
        "id": "accessory",
        "label": "Accessories (All Classes)",
        "pool": "accessory",
        "accent": "var(--c-acc)",
        "best": "Warding / Menacing",
        "alt": "Lucky / Silent / Dauntless / Friendly",
        "summary": "+4 DEF (Warding) · +4% DMG (Menacing) · +4% Crit & +0.05 Luck (Lucky) · +8% Stealth Gen (Silent)",
        "note": "Warding stays +4 DEF (no scaling). All accessory prefixes get +1 rarity & +43.76% value. Friendly requires a Tinkerer Voucher (50%).",
    },
]

# =============================================================================
# 4. 6-TIER DETERMINISTIC REFORGE LADDER ("Remove Reforge RNG")
# =============================================================================
REFORGE_TIERS = {
    "configName": "Remove Reforge RNG",
    "defaultEnabled": True,
    "costMultiplier": 0.5,
    "costNote": "All reforge costs are halved (-50%). Bandit refunds 20% (1/5) of all Goblin Tinkerer reforge spending.",
    "negativeRollsRemoved": True,
    "rules": [
        "Every reforge advances the item's tier up toward Tier 6 (Tier 0 rolls a random valid modifier).",
        "Reforging past Tier 6 stays at Tier 6 forever (weapons always give BiS; accessories cycle ONLY within the Tier 6 pool).",
        "Weapons can never roll negative prefixes when reforging.",
        "Flails, spears, and yoyos cannot roll Legendary (cap at Godly). Zero-KB weapons cannot roll KB-boosting modifiers.",
        "Ranged weapons with useTime < 6 skip speed modifiers. Magic weapons with mana < 5 skip mana-cost-reducing modifiers.",
        "Quiet, Cloaked, and Camouflaged were removed in v2.2.4 — excluded from the Accessories Tier 4–6 pool.",
    ],
    "categories": [
        {
            "category": "Accessories",
            "tiers": [
                ["Hard", "Jagged", "Brisk", "Wild"],
                ["Guarding", "Spiked", "Precise", "Fleeting", "Rash"],
                ["Armored", "Angry", "Hasty", "Intrepid", "Arcane"],
                ["Warding", "Menacing", "Quick", "Violent", "Lucky", "Silent"],
                ["Warding", "Menacing", "Quick", "Violent", "Lucky", "Silent"],
                ["Warding", "Menacing", "Quick", "Violent", "Lucky", "Silent"],
            ],
            "note": "Tiers 4–6 share one combined pool.",
        },
        {
            "category": "Melee (Non-Swords)",
            "tiers": [
                ["Keen", "Forceful", "Strong"],
                ["Hurtful", "Zealous", "Ruthless"],
                ["Demonic", "Superior"],
                ["Godly"],
                ["Godly"],
                ["Godly"],
            ],
            "note": "Flails, spears, yoyos cap at Godly (T4–T6).",
        },
        {
            "category": "Melee (Swords & Tools)",
            "tiers": [
                ["Keen", "Nimble", "Nasty", "Heavy", "Light", "Strong", "Forceful"],
                ["Hurtful", "Ruthful", "Zealous", "Quick", "Pointy", "Bulky"],
                ["Murderous", "Agile", "Large", "Dangerous", "Sharp"],
                ["Massive", "Unpleasant", "Savage", "Superior"],
                ["Demonic", "Godly", "Deadly"],
                ["Legendary"],
            ],
            "note": "Tools: Light is also available in T1 & T6.",
        },
        {
            "category": "Ranged",
            "tiers": [
                ["Keen", "Nimble", "Nasty", "Forceful", "Strong", "Powerful"],
                ["Hurtful", "Ruthless", "Zealous", "Intimidating", "Quick"],
                ["Agile", "Murderous", "Hasty", "Staunch", "Unpleasant"],
                ["Superior", "Demonic", "Sighted"],
                ["Godly", "Rapid", "Deadly"],
                ["Unreal"],
            ],
            "note": "useTime < 6 skips speed modifiers.",
        },
        {
            "category": "Magic",
            "tiers": [
                ["Keen", "Nimble", "Nasty", "Furious", "Strong", "Forceful"],
                ["Hurtful", "Zealous", "Quick", "Taboo", "Manic", "Ruthless"],
                ["Agile", "Murderous", "Adept", "Celestial", "Unpleasant"],
                ["Superior", "Demonic", "Mystic"],
                ["Godly", "Masterful", "Deadly"],
                ["Mythical"],
            ],
            "note": "mana < 5 skips mana-cost-reducing modifiers.",
        },
        {
            "category": "Summon",
            "tiers": [
                ["Nimble", "Furious"],
                ["Quick", "Taboo", "Manic", "Forceful", "Strong"],
                ["Adept", "Celestial", "Hurtful"],
                ["Deadly", "Mystic", "Superior", "Demonic"],
                ["Masterful", "Godly"],
                ["Mythical", "Ruthless"],
            ],
            "note": "Ruthless (+18% DMG) is highest raw minion DPS; Legendary for Whips.",
        },
        {
            "category": "Rogue",
            "tiers": [
                ["Keen", "Nimble", "Nasty", "Forceful", "Strong", "Radical", "Pointy"],
                ["Hurtful", "Ruthless", "Zealous", "Quick", "Sharp", "Glorious"],
                ["Murderous", "Agile", "Unpleasant", "Feathered", "Sleek", "Hefty"],
                ["Superior", "Demonic", "Mighty", "Serrated"],
                ["Godly", "Deadly", "Vicious", "Lethal"],
                ["Flawless"],
            ],
            "note": "Flawless is Tier 6 Rogue BiS (+15% Stealth Strike DMG).",
        },
    ],
}

# =============================================================================
# 5. TINKERER VOUCHERS (5) — top-level DATA.tinkererVouchers
# =============================================================================
TINKERER_VOUCHERS = [
    {
        "name": "Combat Voucher",
        "vendor": "Shady Salesman",
        "price": "7g",
        "copper": 70000,
        "unlock": "Post-Goblin Army",
        "targetPool": "Weapons",
        "validModifiers": ["Demonic", "Legendary", "Unreal", "Mythical", "Flawless", "Ruthless", "Godly"],
        "uniqueRoll": "Horrible (50% chance)",
        "moonCondition": "Always",
    },
    {
        "name": "Aggressive Voucher",
        "vendor": "Shady Salesman",
        "price": "7g",
        "copper": 70000,
        "unlock": "Post-Goblin Army",
        "targetPool": "Accessories",
        "validModifiers": ["Jagged", "Angry", "Spiked", "Menacing", "Precise", "Lucky"],
        "uniqueRoll": "Friendly (50% chance)",
        "moonCondition": "Waxing/Waning Gibbous & Crescent (2, 4, 6, 8)",
    },
    {
        "name": "Hurried Voucher",
        "vendor": "Shady Salesman",
        "price": "7g",
        "copper": 70000,
        "unlock": "Post-Goblin Army",
        "targetPool": "Accessories",
        "validModifiers": ["Brisk", "Fleeting", "Hasty", "Quick"],
        "uniqueRoll": "Friendly (50% chance)",
        "moonCondition": "Full, New, 1st/3rd Quarter (1, 3, 5, 7)",
    },
    {
        "name": "Odd Voucher",
        "vendor": "Shady Salesman",
        "price": "7g",
        "copper": 70000,
        "unlock": "Post-Goblin Army",
        "targetPool": "Accessories",
        "validModifiers": ["Arcane", "Wild", "Rash", "Intrepid", "Violent", "Silent"],
        "uniqueRoll": "Friendly (50% chance)",
        "moonCondition": "Waxing/Waning Gibbous & Crescent (2, 4, 6, 8)",
    },
    {
        "name": "Unbreakable Voucher",
        "vendor": "Shady Salesman",
        "price": "7g",
        "copper": 70000,
        "unlock": "Post-Goblin Army",
        "targetPool": "Accessories",
        "validModifiers": ["Hard", "Guarding", "Armored", "Warding", "Invigorating", "Dauntless"],
        "uniqueRoll": "Friendly (50% chance)",
        "moonCondition": "Full, New, 1st/3rd Quarter (1, 3, 5, 7)",
    },
]

# =============================================================================
# 6. BRIMSTONE WITCH ENCHANTMENTS (12) & EXHUME (5)
# =============================================================================
ENCHANTMENTS = {
    "meta": {
        "npc": "Brimstone Witch",
        "unlock": "Post-Supreme Witch, Calamitas",
        "locusItem": "Brimstone Locus (granted on first Enchant UI open; highlights Exhumable items)",
        "standardCost": "10× item sell value (both Enchant & Disenchant)",
        "exhumeCost": "20× item sell value, capped at 10 Platinum (before Happiness / Discount Card / Greedy Ring)",
        "displayColor": "#8B0000",
        "stacksWithPrefixes": True,
        "restrictions": [
            "Eternity cannot take Oblatory.",
            "The Final Dawn cannot take Resentful or Bloodthirsty.",
            "Heavenly Gale cannot take Ephemeral.",
            "Consumable weapons cannot be enchanted.",
        ],
    },
    "enchantments": [
        {
            "name": "Aflame",
            "classes": ["Melee", "Ranged", "Magic", "Rogue"],
            "tools": True,
            "upside": "Hits inflict Vulnerability Hex (2s).",
            "drawback": "Holding weapon inflicts Weak Brimstone Flames (-3.5 HP/s, no natural regen).",
        },
        {
            "name": "Ephemeral",
            "classes": ["Melee", "Ranged", "Magic"],
            "tools": True,
            "upside": "Starts at 1.26× DMG (Exhaustion bar = 1600; refills +60/s, 26.66s full recharge).",
            "drawback": "Each use drains max(10, useTime × 2.25). Multiplier lerp(0.77, 1.26, 2^ratio - 1) down to 0.77×.",
        },
        {
            "name": "Withering",
            "classes": ["Melee", "Ranged", "Magic", "Rogue"],
            "tools": True,
            "upside": "On hit taken, heals ln(D) × D^(2/3) / 177,000 (up to 100%, resets D). Grants +60% DMG during Withered (18s).",
            "drawback": "Withered blocks positive regen & deals floor(5 × 1.5^(holdTicks/87)) exponential DoT while held.",
        },
        {
            "name": "Resentful",
            "classes": ["Melee (non-true)", "Ranged", "Magic", "Summon", "Rogue"],
            "tools": False,
            "upside": "Up to 1.45× DMG at ≥150 blocks (2400 px).",
            "drawback": "Drops to 0.7× DMG at ≤~16 blocks (250 px).",
        },
        {
            "name": "Bloodthirsty",
            "classes": ["Melee (non-true)", "Ranged", "Magic", "Summon", "Rogue"],
            "tools": False,
            "upside": "Up to 1.75× DMG at ≤~11 blocks (175 px).",
            "drawback": "Drops to 0.75× DMG at ≥25 blocks (400 px).",
        },
        {
            "name": "Persecuted",
            "classes": ["Melee (proj.)", "Ranged", "Magic", "Summon", "Rogue"],
            "tools": False,
            "upside": "25,000 HP Demon Portal (5s life) spawns every 30s or when hit; lowering to 1 HP spawns 5 friendly blue demons (17,000 base DMG).",
            "drawback": "Above 1 HP spawns 5 hostile red demons (360/450/540 DMG). Damaging a new portal enrages existing blue demons!",
        },
        {
            "name": "Lecherous",
            "classes": ["Melee (non-true)", "Ranged", "Magic", "Rogue"],
            "tools": False,
            "upside": "Spawns 180k / 270k HP harmless Lecherous Orb between player & cursor; killing it drops 7 hearts (140 HP).",
            "drawback": "Orb attracts & intercepts homing projectiles (kill slowly — drops fewer hearts while fading in).",
        },
        {
            "name": "Tainted",
            "classes": ["Melee (proj. melee only)"],
            "tools": False,
            "upside": "Two giant red skeletal arms swing copies of the weapon for 5× base true melee DMG.",
            "drawback": "Completely removes projectile firing.",
        },
        {
            "name": "Oblatory",
            "classes": ["Magic"],
            "tools": False,
            "upside": "-40% mana cost and +25% DMG (both multiplicative!).",
            "drawback": "25% chance per mana use to consume 5 HP (bypasses regen/i-frames/DEF).",
        },
        {
            "name": "Traitorous",
            "classes": ["Magic"],
            "tools": False,
            "upside": "Using below 25% mana spends all remaining mana to launch a Mana Demon (80 × mana magic DMG).",
            "drawback": "After ~1s, turns around and attacks the player (360/450/540 DMG).",
        },
        {
            "name": "Indignant",
            "classes": ["Summon"],
            "tools": False,
            "upside": "Spawns hostile 100k / 150k HP demons (270 DMG) on use; death releases 4 homing heal orbs (40 HP).",
            "drawback": "Demons actively attack the player.",
        },
        {
            "name": "Hellbound",
            "classes": ["Summon"],
            "tools": False,
            "upside": "Minions scale 1× → 1.6× DMG over 40s; idle 8.33% explosion every 40 frames (2,000 base) & final 6,000 base explosion.",
            "drawback": "Minions automatically explode & despawn after 40s.",
        },
    ],
    "exhume": [
        {"input": "Burning Sea", "output": "Rancor", "note": "Irreversible except via Shimmer"},
        {"input": "The Community", "output": "Shattered Community", "note": "Only Exhumable accessory; unlocks Rage Meter even outside Revengeance!"},
        {"input": "Entropy's Vigil", "output": "Cinders of Lament", "note": "Irreversible except via Shimmer"},
        {"input": "Ghastly Visage", "output": "Gruesome Eminence", "note": "Irreversible except via Shimmer"},
        {"input": "Void Eater Marionette", "output": "Metastasis", "note": "Irreversible except via Shimmer"},
    ],
}

# =============================================================================
# 7. CALAMITY BUFFS, DEBUFFS (5 elements), 3 FLASKS, 23 ALCOHOLS, 4 CANDLES
#    NO removed combo potions (Yharim's Stimulants, Cadance, Triumph, Shattering)
# =============================================================================
def _debuffs_for(element, names):
    return [
        {
            "name": n,
            "kind": "Debuff",
            "element": element,
            "sourceMod": "calamity",
            "hm": 0,
            "img": f"{n.replace(' ', '_')}.png",
            "imgSrc": "c",
            "wiki": "c",
        }
        for n in names
    ]


_ELEMENTAL_DEBUFFS = (
    _debuffs_for("Cold", ["Frostbite", "Frostburn", "Nightwither", "Voidfrost", "Wind Chilled"])
    + _debuffs_for("Water", ["Crush Depth", "Eutrophication", "Hadopelagic Pressure", "Riptide"])
    + _debuffs_for("Sickness", [
        "Absorber Affliction", "Acid Venom", "Astral Infection", "Brain Rot", "Burning Blood",
        "Plague", "Poisoned", "Sage Poison", "Sulphuric Poisoning", "Whispering Death",
    ])
    + _debuffs_for("Electricity", [
        "Auric Rebuke", "Electrified", "Galvanic Corrosion", "Static Discharge", "Vermillion Flux",
    ])
    + _debuffs_for("Heat", [
        "Banishing Fire", "Brimstone Flames", "Burning", "Cursed Inferno", "Daybroken",
        "Demonic Flames", "Dragonfire", "God Slayer Inferno", "Hellfire", "Holy Flames",
        "Oiled", "On Fire!", "Searing Lava", "Shadowflame", "True Vulnerability Hex",
        "Vulnerability Hex", "Weak Brimstone Flames",
    ])
)

# Filter out vanilla debuff names from elemental list so enrich_calamity merges cleanly without duplicating vanilla
_VANILLA_IN_ELEMENTS = {
    "Frostbite", "Frostburn", "Acid Venom", "Poisoned", "Electrified",
    "Burning", "Cursed Inferno", "Daybroken", "Hellfire", "Oiled", "On Fire!", "Shadowflame",
}

_STAT_AND_OTHER_DEBUFFS = [
    {"name": "Armor Crunch", "kind": "Debuff", "element": None, "sourceMod": "calamity", "hm": 1, "defDelta": -15, "drDelta": "0.85× enemy / -50% player", "shortEffect": "-15 DEF, 0.85× enemy DR (-50% player DR)"},
    {"name": "Crumbling", "kind": "Debuff", "element": None, "sourceMod": "calamity", "hm": 1, "defDelta": -10, "drDelta": "0.92× enemy / -30% player", "shortEffect": "-10 DEF, 0.92× enemy DR (-30% player DR)"},
    {"name": "Irradiated", "kind": "Debuff", "element": None, "sourceMod": "calamity", "hm": 0, "defDelta": -10, "drDelta": "-10% player", "shortEffect": "-10 DEF, -10% player DR"},
    {"name": "Vulnerability Hex", "kind": "Debuff", "element": "Heat", "sourceMod": "calamity", "hm": 2, "defDelta": -20, "drDelta": "-10% player", "shortEffect": "-20 DEF, -10% player DR (SCal / Aflame)"},
    {"name": "Wither", "kind": "Debuff", "element": None, "sourceMod": "calamity", "hm": 2, "defDelta": -20, "shortEffect": "-20 DEF"},
    {"name": "Absorber Affliction", "kind": "Debuff", "element": "Sickness", "sourceMod": "calamity", "hm": 1, "drDelta": "0.8× enemy", "shortEffect": "0.8× enemy DR"},
    {"name": "Profaned Weakness", "kind": "Debuff", "element": None, "sourceMod": "calamity", "hm": 2, "drDelta": "0.5× enemy", "shortEffect": "0.5× enemy DR"},
    {"name": "Marked for Death", "kind": "Debuff", "element": None, "sourceMod": "calamity", "hm": 0, "shortEffect": "Increased incoming damage"},
    {"name": "Boss Effects", "kind": "Debuff", "element": None, "sourceMod": "calamity", "hm": 0, "shortEffect": "Applied near bosses (disables Mighty Wind, triggers Nurse ×5, etc.)"},
    {"name": "Alcohol Poisoning", "kind": "Debuff", "element": None, "sourceMod": "calamity", "hm": 0, "dps": "Up to -45 HP/s", "shortEffect": "Inflicted by 4+ alcohols (6+ w/ Malnourished); up to -45 HP/s"},
    {"name": "Malnourished", "kind": "Debuff", "element": None, "sourceMod": "calamity", "hm": 0, "defDelta": -2, "shortEffect": "-2 DEF; raises safe Alcohol cap from 3 to 5"},
    {"name": "Frozen Lungs", "kind": "Debuff", "element": None, "sourceMod": "calamity", "hm": 0, "shortEffect": "Expert Snow water breath drain"},
    {"name": "Glacial State", "kind": "Debuff", "element": None, "sourceMod": "calamity", "hm": 1, "shortEffect": "Freezes target solid"},
    {"name": "Temporal Sadness", "kind": "Debuff", "element": None, "sourceMod": "calamity", "hm": 1, "shortEffect": "Slows target sharply"},
    {"name": "Extreme Gravity", "kind": "Debuff", "element": None, "sourceMod": "calamity", "hm": 1, "shortEffect": "Greatly increases gravity & prevents flight"},
    {"name": "Warped", "kind": "Debuff", "element": None, "sourceMod": "calamity", "hm": 2, "shortEffect": "Disrupts movement speed & acceleration"},
    {"name": "Icarus' Folly", "kind": "Debuff", "element": None, "sourceMod": "calamity", "hm": 2, "shortEffect": "Severely reduces wing flight time"},
    {"name": "Kami Flu", "kind": "Debuff", "element": None, "sourceMod": "calamity", "hm": 1, "shortEffect": "Calamity sickness debuff"},
    {"name": "Clammed", "kind": "Debuff", "element": None, "sourceMod": "calamity", "hm": 0, "shortEffect": "Inflicted by Sea King's Snap Clam (4s)"},
    {"name": "Elemental Mix", "kind": "Debuff", "element": None, "sourceMod": "calamity", "hm": 2, "shortEffect": "Combined elemental DoT"},
    {"name": "Mana Burn", "kind": "Debuff", "element": None, "sourceMod": "calamity", "hm": 1, "shortEffect": "Drains mana and deals DoT"},
    {"name": "Laceration", "kind": "Debuff", "element": None, "sourceMod": "calamity", "hm": 1, "shortEffect": "Heavy bleeding DoT"},
    {"name": "Heavy Bleeding", "kind": "Debuff", "element": None, "sourceMod": "calamity", "hm": 1, "shortEffect": "Inflicted by Great Sand Shark"},
    {"name": "Enraged", "kind": "Debuff", "element": None, "sourceMod": "calamity", "hm": 0, "shortEffect": "Enrages enemies / bosses (e.g. EoW in Boss Rush)"},
    {"name": "Bane", "kind": "Debuff", "element": None, "sourceMod": "calamity", "hm": 1, "shortEffect": "Calamity stat-shred debuff"},
]

_COMBAT_BUFFS = [
    {"name": "Amidias' Blessing", "kind": "Buff", "sourceMod": "calamity", "hm": 0, "duration": "10 min", "npcVendor": "Sea King", "shortEffect": "Infinite underwater breath (all 4 Abyss layers) until taking 50+ damage in one hit"},
    {"name": "Anechoic Coating", "kind": "Buff", "sourceMod": "calamity", "hm": 0, "shortEffect": "×0.5 Abyss enemy detection radius"},
    {"name": "Bounding", "kind": "Buff", "sourceMod": "calamity", "hm": 0, "shortEffect": "Increased jump speed & fall damage resistance (Bounding Potion)"},
    {"name": "Calcium", "kind": "Buff", "sourceMod": "calamity", "hm": 0, "shortEffect": "Fall damage immunity (Calcium Potion, Skeleton Merchant 10s)"},
    {"name": "Ceaseless Hunger", "kind": "Buff", "sourceMod": "calamity", "hm": 2, "shortEffect": "Massively increases item pickup range"},
    {"name": "Gravity Normalizer", "kind": "Buff", "sourceMod": "calamity", "hm": 1, "shortEffect": "Disables low Space gravity & Extreme Gravity debuff"},
    {"name": "Photosynthesis", "kind": "Buff", "sourceMod": "calamity", "hm": 1, "shortEffect": "Boosts life regen (+extra in daytime)"},
    {"name": "Shadow", "kind": "Buff", "sourceMod": "calamity", "hm": 0, "shortEffect": "+Rogue stealth regen & shadow trails (Shadow Potion)"},
    {"name": "Soaring", "kind": "Buff", "sourceMod": "calamity", "hm": 0, "shortEffect": "+10% wing flight time & speed (Soaring Potion)"},
    {"name": "Sulphurskin", "kind": "Buff", "sourceMod": "calamity", "hm": 0, "shortEffect": "Halves Sulphurous Sea acidwater poison rate"},
    {"name": "Tesla", "kind": "Buff", "sourceMod": "calamity", "hm": 1, "shortEffect": "Electric aura damages & electrifies nearby foes"},
    {"name": "Zen", "kind": "Buff", "sourceMod": "calamity", "hm": 0, "shortEffect": "Greatly reduces enemy spawn rates"},
    {"name": "Zerg", "kind": "Buff", "sourceMod": "calamity", "hm": 1, "shortEffect": "Massively increases enemy spawn rates (pairs w/ Blood Moon + Chaos Candle for Blood Orbs)"},
]

_FLASKS = [
    {"name": "Flask of Brimstone", "kind": "Flask", "sourceMod": "calamity", "hm": 1, "exclusiveGroup": "flasks", "shortEffect": "Melee, Whips & Rogue inflict Brimstone Flames; persists after death"},
    {"name": "Flask of Crumbling", "kind": "Flask", "sourceMod": "calamity", "hm": 1, "exclusiveGroup": "flasks", "shortEffect": "Melee, Whips & Rogue inflict Crumbling (-10 DEF, 0.92× enemy DR); persists after death"},
    {"name": "Flask of Holy Flames", "kind": "Flask", "sourceMod": "calamity", "hm": 2, "exclusiveGroup": "flasks", "shortEffect": "Melee, Whips & Rogue inflict Holy Flames; persists after death"},
]

_ALCOHOL_NAMES = [
    "Bacon Oil", "Bloody Mary", "Caribbean Rum", "Cinnamon Roll", "Everclear",
    "Evergreen Gin", "Fireball", "Grape Beer", "Manhattan", "Margarita",
    "Moonshine", "Moscow Mule", "Old Fashioned", "Purple Haze", "Red Wine",
    "Rum", "Screwdriver", "Star Beam Rye", "Tequila", "Tequila Sunrise",
    "Vodka", "Whiskey", "White Wine",
]

_ALCOHOLS = [
    {
        "name": name,
        "kind": "Alcohol",
        "sourceMod": "calamity",
        "hm": 1,
        "station": "Keg",
        "exclusiveGroup": "alcohols",
        "shortEffect": (
            "Keg-crafted Alcohol (renamed from Fabsol's Vodka in v2.0.5). Safe cap: 3 alcohols (5 w/ Malnourished); 4+ inflicts Alcohol Poisoning."
            if name == "Purple Haze"
            else "Keg-crafted Alcohol. Safe cap: 3 alcohols (5 w/ Malnourished); 4+ inflicts Alcohol Poisoning (max -45 HP/s w/ Bacon Oil + IV Drip on the Rocks)."
        ),
        **({"aliases": ["Fabsol's Vodka"]} if name == "Purple Haze" else {}),
    }
    for name in _ALCOHOL_NAMES
]

_CANDLES = [
    {
        "name": "Spite",
        "item": "Spiteful Candle",
        "kind": "Candle",
        "sourceMod": "calamity",
        "hm": 2,
        "npcVendor": "Wizard",
        "price": "25g",
        "exclusiveGroup": "candles",
        "shortEffect": "1.07× outgoing DMG (+7% bypasses enemy DEF & DR). Post-ML Wizard (25g); mutually exclusive w/ other 3 candles.",
    },
    {
        "name": "Vigor",
        "item": "Vigorous Candle",
        "kind": "Candle",
        "sourceMod": "calamity",
        "hm": 2,
        "npcVendor": "Wizard",
        "price": "25g",
        "exclusiveGroup": "candles",
        "shortEffect": "0.4% max HP/s regen (bypasses caps; ticks while moving/hit). Post-ML Wizard (25g); mutually exclusive w/ other 3 candles.",
    },
    {
        "name": "Resilience",
        "item": "Resilient Candle",
        "kind": "Candle",
        "sourceMod": "calamity",
        "hm": 2,
        "npcVendor": "Wizard",
        "price": "25g",
        "exclusiveGroup": "candles",
        "shortEffect": "Boosts Defense effectiveness to 65% / 90% / 115% (Classic / Expert / Master; from 50% / 75% / 100%). Post-ML Wizard (25g).",
    },
    {
        "name": "Limber",
        "item": "Weightless Candle",
        "kind": "Candle",
        "sourceMod": "calamity",
        "hm": 2,
        "npcVendor": "Wizard",
        "price": "25g",
        "exclusiveGroup": "candles",
        "shortEffect": "+10% move speed, +10% wing flight time, +10% horizontal acceleration. Post-ML Wizard (25g); mutually exclusive w/ other 3 candles.",
    },
]

# Deduplicate _ELEMENTAL_DEBUFFS against vanilla & _STAT_AND_OTHER_DEBUFFS by name
_seen_stat_names = {d["name"] for d in _STAT_AND_OTHER_DEBUFFS}
_UNIQUE_ELEMENTAL = [
    d for d in _ELEMENTAL_DEBUFFS
    if d["name"] not in _VANILLA_IN_ELEMENTS and d["name"] not in _seen_stat_names
]

CALAMITY_BUFFS = (
    _UNIQUE_ELEMENTAL
    + _STAT_AND_OTHER_DEBUFFS
    + _COMBAT_BUFFS
    + _FLASKS
    + _ALCOHOLS
    + _CANDLES
)

# =============================================================================
# 8. VANILLA DEBUFF REWORKS (9) — keyed by exact terraria-data.js buff name
# =============================================================================
VANILLA_DEBUFF_REWORKS = {
    "Acid Venom": {
        "element": "Sickness",
        "sourceMod": "reworked",
        "vanilla": "-15 HP/s player / -30 HP/s enemy",
        "reworkNote": "Same base, plus +15 DPS per stuck Lionfish / Jaws of Oblivion projectile (max 6 = +90 DPS).",
    },
    "Chaos State": {
        "element": None,
        "sourceMod": "reworked",
        "vanilla": "-14% max HP on RoD re-use",
        "reworkNote": "Blocks Rod of Discord, Normality Relocator, and Spectral Veil teleports entirely; in the Abyss, spawns Primordial Wyrm!",
    },
    "Frozen": {
        "element": "Cold",
        "sourceMod": "reworked",
        "vanilla": "Enemies immune",
        "reworkNote": "Can now be inflicted onto enemies!",
    },
    "Ichor": {
        "element": None,
        "sourceMod": "reworked",
        "vanilla": "-15 DEF",
        "reworkNote": "Reduced to -10 DEF!",
    },
    "Oiled": {
        "element": "Heat",
        "sourceMod": "reworked",
        "vanilla": "-25 HP/s while burning",
        "reworkNote": "+25 DPS bonus on flame debuffs (from Totality Breakers / Draconic Destruction).",
    },
    "Shadowflame": {
        "element": "Heat",
        "sourceMod": "reworked",
        "vanilla": "-15 HP/s",
        "reworkNote": "-15 HP/s player, -20 HP/s enemy.",
    },
    "Slow": {
        "element": None,
        "sourceMod": "reworked",
        "vanilla": "-50% horizontal speed",
        "reworkNote": "-5% move speed per frame.",
    },
    "Tipsy": {
        "element": None,
        "sourceMod": "reworked",
        "vanilla": "-4 DEF, +2% crit, +10% melee spd/DMG, +5 Fishing",
        "reworkNote": "+25% melee size, -10% melee spd, +5 Fishing, NO -4 DEF; counts toward Alcohol Poisoning!",
    },
    "Webbed": {
        "element": None,
        "sourceMod": "reworked",
        "vanilla": "0× speed, blocks items",
        "reworkNote": "-15% move speed per frame (many bosses/enemies now immune).",
    },
}

# =============================================================================
# 9. CALAMITY GUIDES (7 data structures matching js/guides.js & spec 05 §3)
# =============================================================================
CALAMITY_GUIDES = {
    "shimmer": {
        "oreLadder": [
            "Auric", "Uelibloom", "Exodium Cluster", "Luminite", "Scoria", "Perennial",
            "Chlorophyte", "Hallowed", "Titanium", "Adamantite", "Orichalcum", "Mythril",
            "Palladium", "Cobalt", "Aerialite", "Platinum", "Gold", "Tungsten",
            "Silver", "Lead", "Iron", "Tin", "Copper",
        ],
        "oreLadderNote": "Excluded: Sea Prism, Infernal Suevite, Cryonic, Demonite, Crimtane, Hellstone. Astral downgrades → Scoria only!",
        "progressionLocks": [
            {"item": "Rod of Discord → Rod of Harmony", "lock": "Requires BOTH Supreme Witch, Calamitas AND Exo Mechs defeated!"},
            {"item": "Profaned Soul Crystal decraft", "lock": "Requires BOTH Supreme Witch, Calamitas AND Exo Mechs defeated!"},
            {"item": "Ashen Altar / Basin", "lock": "Post-1st Mechanical Boss"},
            {"item": "Plagued Containment Brick", "lock": "Post-Golem"},
            {"item": "Photosynthesis Potion", "lock": "Hardmode"},
            {"item": "Tesla's Amulet / Bloody Worm Food / Teratoma", "lock": "Post-Evil Boss"},
        ],
        "stationRecipesNote": "Some Calamity recipes require standing directly near Shimmer liquid as a crafting station.",
        "decraftExceptions": ["Blood Orb", "Cosmic Worm", "Omega Healing Potion", "Supreme Healing Potion", "Supreme Mana Potion"],
        "exhumeRevertNote": "All 5 Exhumed items from the Brimstone Witch can be reverted to their original forms by dropping them into Shimmer.",
    },
    "housing": {
        "calamityNpcs": [
            {"name": "Sea King", "unlock": "Post-Giant Clam", "prefs": "Likes Ocean, Pirate / Dislikes Desert, Demo / Hates Angler", "role": "Amidias' Blessing (infinite breath), progression help, 25g Truffle Worm / 1p Bloodworm"},
            {"name": "Shady Salesman", "unlock": "Post-Horrible Hog (wandering night)", "prefs": "Wandering (no housing/prefs)", "role": "5 Tinkerer Vouchers (7g), Shrine duplicates, The Housing Contract (5g HM)"},
            {"name": "Bandit", "unlock": "Post-Skeletron + 1 Platinum", "prefs": "Likes Desert, Goblin / Dislikes Jungle, Dryad", "role": "Rogue gear + 20% Goblin Tinkerer reforge refund"},
            {"name": "Archmage", "unlock": "Post-Cryogen", "prefs": "Likes Snow, Wizard / Dislikes Desert, Cyborg", "role": "Ice/Magic gear, Permafrost's Concoction, Super Mana Potions"},
            {"name": "Brimstone Witch", "unlock": "Post-SCal", "prefs": "Likes Forest, Clothier / Dislikes Brimstone Crag, Party Girl", "role": "12 Enchantments + 5 Exhume transforms + Patreon Donors"},
            {"name": "Town Piggy", "unlock": "The Housing Contract (5g HM)", "prefs": "Town Pet (counts for Pylons)", "role": "Transforms into Shady Salesman every night at 7:30 PM"},
        ],
        "calamityPylons": [
            {"biome": "Astral Infection", "pylon": "Astral Pylon", "color": "#FF7F50", "villagersRequired": 2, "note": "100 tiles; overlays underlying vanilla biome (Snow/Desert/Forest)."},
            {"biome": "Brimstone Crag", "pylon": "Crags Pylon", "color": "#FF4500", "villagersRequired": 0, "note": "100 tiles; UNIQUE — functions permanently with 0 nearby NPCs once placed!"},
            {"biome": "Sulphurous Sea", "pylon": "Sulphur Pylon", "color": "#9ACD32", "villagersRequired": 2, "note": "100 tiles; counts as Ocean biome (pair Sea King + Pirate)."},
            {"biome": "Sunken Sea", "pylon": "Sunken Pylon", "color": "#40E0D0", "villagersRequired": 2, "note": "100 tiles; keep house unflooded (pair Arms Dealer + Nurse)."},
        ],
        "npcProgressionBuffs": [
            {"boss": "Moon Lord", "defBonus": "+20", "dmgBonus": "+60%"},
            {"boss": "Providence, the Profaned Goddess", "defBonus": "+12", "dmgBonus": "+20%"},
            {"boss": "Polterghast", "defBonus": "+12", "dmgBonus": "+20%"},
            {"boss": "The Devourer of Gods", "defBonus": "+12", "dmgBonus": "+20%"},
            {"boss": "Yharon, Dragon of Rebirth", "defBonus": "+12", "dmgBonus": "+20%"},
            {"boss": "Exo Mechs", "defBonus": "+20", "dmgBonus": "+60%"},
            {"boss": "Supreme Witch, Calamitas", "defBonus": "+20", "dmgBonus": "+60%"},
        ],
        "removedNotice": "Drunk Princess (Cirrus) was removed in v2.0.5. Alcohols moved to Keg, 4 Candles moved to Wizard (post-ML, 25g), Odd Mushroom to Truffle (5g), Interlude Music Boxes to Princess (10g), Prismatic Lacewing to Zoologist (5g, 40% Bestiary).",
    },
    "alchemy": {
        "bloodOrbs": {
            "station": "Alchemy Table ONLY",
            "highlight": "Allows crafting Pre-Hardmode Lifeforce Potions and most vanilla/Calamity buff potions.",
            "sources": [
                "Blood Zombie / Drippler (25% chance)",
                "Wandering Eye Fish / Zombie Merman / Horrible Hog (10–12)",
                "Blood Eel / Hemogoblin Shark (40–48)",
                "Dreadnautilus (100–120)",
                "Gorecodile (fishing bag, 5–15)",
            ],
            "farmTip": "Blood Moon + Death Mode (+300% spawn rate / +400% max!) + Zerg Potion + Chaos Candle yields 500–700 Blood Orbs per night.",
        },
        "flasks": [
            {"item": "Flask of Brimstone", "note": "Melee, Whips & Rogue inflict Brimstone Flames; persists after death."},
            {"item": "Flask of Crumbling", "note": "Melee, Whips & Rogue inflict Crumbling (-10 DEF, 0.92× enemy DR); persists after death."},
            {"item": "Flask of Holy Flames", "note": "Melee, Whips & Rogue inflict Holy Flames; persists after death."},
        ],
        "alcohols": {
            "station": "Keg",
            "count": 23,
            "safeCap": 3,
            "malnourishedCap": 5,
            "poisoningNote": "Drinking 4+ different alcohols inflicts Alcohol Poisoning (max -45 HP/s w/ Bacon Oil + IV Drip on the Rocks). Vanilla Ale & Sake count toward this cap via Tipsy rework!",
            "renameNote": "Fabsol's Vodka was renamed Purple Haze in v2.0.5.",
            "list": _ALCOHOL_NAMES,
        },
        "candles": [
            {"item": "Spiteful Candle", "buff": "Spite", "price": "25g", "vendor": "Wizard (Post-ML)", "effect": "1.07× outgoing DMG (+7% bypasses enemy DEF & DR)"},
            {"item": "Vigorous Candle", "buff": "Vigor", "price": "25g", "vendor": "Wizard (Post-ML)", "effect": "0.4% max HP/s regen (bypasses caps; ticks while moving/hit)"},
            {"item": "Resilient Candle", "buff": "Resilience", "price": "25g", "vendor": "Wizard (Post-ML)", "effect": "Defense effectiveness boosted to 65% / 90% / 115% (Classic / Expert / Master)"},
            {"item": "Weightless Candle", "buff": "Limber", "price": "25g", "vendor": "Wizard (Post-ML)", "effect": "+10% move speed, +10% wing flight time, +10% horizontal acceleration"},
        ],
        "extraCandlesNote": "Chaos Candle & Tranquility Candle upgrade Water/Peace Candles and also do NOT count as housing light sources.",
        "notes": "All 7 vanilla herbs have descriptive tooltips. Glimmering Gemfish (Cavern gem bag) & Stuffed Fish (Surface Day herb/seed bag) supplement alchemy farms. Combo potions (Yharim's Stimulants, Cadance, Triumph, Shattering) were removed post-1.4.4.",
    },
    "mechanics": {
        "hyperbolicDR": {
            "formula": "DR_effective = 1 - 1 / (1 + dr)",
            "appliesTo": "Player only (NPC DR is NOT hyperbolic!)",
            "enemyShred": [
                {"debuff": "Crumbling", "mult": "0.92× enemy DR"},
                {"debuff": "Armor Crunch", "mult": "0.85× enemy DR"},
                {"debuff": "Absorber Affliction", "mult": "0.8× enemy DR"},
                {"debuff": "Profaned Weakness", "mult": "0.5× enemy DR"},
            ],
            "specialDR": "Unbreakable DR applies to 13 targets. Reactive DR is exclusive to enraged Providence (240s intended kill time).",
        },
        "defenseDamage": {
            "mitigatedPct": "33% of mitigated damage (capped at 25% of max DEF)",
            "bossFloors": "Classic 3/8/16 · Rev 4/10/20 · Death 5/12/24 · Boss Rush 25",
            "recovery": "1/6s (10 ticks) wait + 5/6s linear ramp (stacks +5/6s on repeat hit)",
            "drReduction": "Reduces DR by DR × (DefDmg / Def)",
        },
        "manaRegen": {
            "delayFormula": "0.2 × ((1 - cur/max) × 240 + 20)  [4–52 ticks vs vanilla 31.5–199.5!]",
            "baseRateFormula": "(cur/max × 0.25 + 0.75)  [vs vanilla 0.8 + 0.2]",
            "baseMaxMana": 380,
            "maxManaCap": 580,
            "note": "200 from Mana Crystals/Enchanted Starfish + 180 from Comet Shard / Ethereal Core / Phantom Heart (+60 each, bypasses vanilla 400 cap!).",
        },
        "earlyHmOreRework": [
            {"milestone": "Wall of Flesh defeated", "unlock": "Cobalt / Palladium Ore"},
            {"milestone": "1st Mechanical Boss defeated", "unlock": "Mythril / Orichalcum Ore (next mech -20% Classic / -10% Expert)"},
            {"milestone": "2nd Mechanical Boss defeated", "unlock": "Adamantite / Titanium Ore"},
            {"milestone": "3rd Mechanical Boss defeated", "unlock": "Hallowed Ore (Mech Bags also drop Hallowed Bars)"},
            {"milestone": "Demon / Crimson Altars", "unlock": "Drop 4 Souls of Night instead of spawning ore"},
        ],
        "nurseScaling": {
            "bossAliveMult": "5× while ANY boss is alive",
            "difficultyMult": "×2 Expert, ×2 more Death (4× base in Death without boss!)",
            "progression": "Pre-boss 1× · EoC 3× · EoW/BoC 10× · Skeletron/QB 25× · HM 60× · Mechs 100× · Plantera 150× · Golem 200× · ML 250× · Prov 300× · DoG 400× · Yharon 500× · Exo/SCal 600× (60g per 100 HP at 600× w/ boss alive in Expert!)",
        },
        "taxCollectorScaling": [
            {"stage": "Pre-Plantera", "rate": "1s / NPC / min", "cap": "50g"},
            {"stage": "Post-Plantera", "rate": "2s / NPC / min", "cap": "1p"},
            {"stage": "Post-Moon Lord", "rate": "8s / NPC / min", "cap": "4p"},
            {"stage": "Post-DoG", "rate": "10s / NPC / min", "cap": "5p"},
        ],
        "combatQol": [
            {"title": "Damage Variance", "body": "±5% (Luck removed from damage rolls)."},
            {"title": "Summon Penalty", "body": "0.75× minion damage when holding another class weapon (exempt: tools, classless, Old One's Army)."},
            {"title": "Movement & Asphalt", "body": "Default Dash toggle; base run speed 15 → 23 mph; jump speed +14%; wings +20% jump; balloons +15%; Asphalt nerfed to +125% (from +250%)."},
            {"title": "Respawn & Building", "body": "3s normal / 6s event / 15s boss (always full HP!). Tile placement +50%. Graveyards need 13 tombstones."},
            {"title": "i-Frames & Boss Summons", "body": "i-frame cap 150 frames (2.5s) in Revengeance+. All boss summons non-consumable (exceptions: Titan Heart, Ashes of Calamity, Bloodworm, Guide Voodoo Doll, Lihzahrd Power Cell, Truffle Worm, Delicious Meat, Bloody Vein)."},
            {"title": "Use-Time Brackets", "body": "1–5 Insanely fast ... 61+ Snail."},
        ],
    },
    "calamityModes": {
        "difficulties": [
            {"name": "Classic", "base": "Vanilla", "color": "#e2e8f0", "notes": "Standard Terraria baseline with Calamity QoL & content."},
            {"name": "Expert", "base": "Vanilla", "color": "#f59e0b", "notes": "Unlocks Revengeance toggle. Hostile debuff durations no longer doubled!"},
            {"name": "Revengeance", "base": "Expert-only", "color": "#ef4444", "notes": "+17.65% spawns, drops Master loot, i-frame cap 150 frames (2.5s), regen scales 50%→100% as HP drops. Unlocks Rage & Adrenaline."},
            {"name": "Master", "base": "Vanilla", "color": "#a855f7", "notes": "Unlocks Death toggle."},
            {"name": "Death", "base": "Master-only", "color": "#dc2626", "notes": "Nurse ×2 more (4× base), DoTs +25%, Blood Moon +300% spawn / +400% max, Graveyard +50%."},
            {"name": "Journey", "base": "Vanilla", "color": "#38bdf8", "notes": "Supports difficulty slider; toggles match selected Expert/Master tier."},
            {"name": "FTW / GFB / Legendary", "base": "Seed / Master+", "color": "#fb923c", "notes": "Secret world seed scaling; Legendary = Master + FTW/GFB."},
            {"name": "Malice Indicator", "base": "Legendary-only", "color": "#f08080", "notes": "Active Difficulty Indicator toggle EXCLUSIVELY in Legendary Mode (FTW/GFB + Master), inheriting Death Mode + Legendary behavior. Old standalone 1.5/2.0.0 Malice was removed in v2.0.1."},
        ],
        "rage": {
            "range": "0–100",
            "charge": "Proximity-based (10 blocks max, 50 blocks min; bosses 3×); decays 3.33%/s after 10s out of combat.",
            "formula": "(1/(0.034d + 2) + (590.5 - d)/1181) × 1/27",
            "buff": "+35% multiplicative DMG for 9s (-50% bonus for true melee).",
            "baseDuration": 9,
            "maxDuration": 12,
            "upgrades": [
                {"item": "Mushroom Plasma Root", "source": "Crabulon", "bonus": "+1s duration"},
                {"item": "Infernal Blood", "source": "Ravager", "bonus": "+1s duration"},
                {"item": "Red Lightning Container", "source": "Dragonfolly", "bonus": "+1s duration"},
            ],
            "passiveGen": [
                {"item": "Heart of Darkness", "rate": "+1%/s"},
                {"item": "Shattered Community", "rate": "+2%/s (also works outside Revengeance!)"},
                {"item": "Gael's Greatsword", "rate": "+2.5%/s while held (fires skulls)"},
            ],
        },
        "adrenaline": {
            "range": "0–10,000",
            "fillRate": "333.34/s (30s full charge, or 25s w/ Stress Pills) without taking a hit during a boss.",
            "fullBarMitigation": "Full-bar hit halves incoming dmg (0.5× separate pre-mitigation DR; 0.35× with all 3 upgrades!) & resets meter.",
            "baseMult": 2.5,
            "maxMult": 3.1,
            "duration": 5,
            "stacking": "Stacks additively with Rage → +185% base / +245% maxed! (-50% bonus for true melee). Replaced by Draedon's Heart.",
            "upgrades": [
                {"item": "Electrolyte Gel Pack", "source": "The Slime God", "bonus": "+20% DMG / +5% DR"},
                {"item": "Starlight Fuel Cell", "source": "Astrum Aureus", "bonus": "+20% DMG / +5% DR"},
                {"item": "Ectoheart", "source": "Polterghast", "bonus": "+20% DMG / +5% DR"},
            ],
            "note": "Uses Adrenaline_Meter.wiki authoritative +20% DMG / +5% DR per upgrade (not stale Revengeance_Mode.txt +15%).",
        },
    },
    "rogueStealth": {
        "stealthRange": "60–130+",
        "lowestSetNote": "Lowest active Rogue armor set max stealth is 60 (Gladiator / Victide); highest is 130 (Auric Tesla / Gem Tech).",
        "forbiddenCirclet": 105,
        "baseRecharge": "2s standing / 4s moving",
        "aggro": "-3 aggro per stealth point",
        "formula": {
            "avgGen": "0.8 × movingGen + 0.2 × standingGen",
            "stealthGenFactor": "max(1.5, (4 / avgGen)^(2/3))",
            "useTimeFactor": "0.75 + 0.75 × log₄(2 + useTime)",
            "bonusDmgPct": "stealthGenFactor × useTimeFactor × (stealth / 100) × 0.42",
        },
        "thresholds": [
            {"item": "Coin of Deceit", "threshold": "90%"},
            {"item": "Ruin Medallion", "threshold": "75%"},
            {"item": "Dark Matter Sheath", "threshold": "50%"},
            {"item": "Eclipse Mirror", "threshold": "50%"},
        ],
        "procCap": "Max 3 accessory procs per stealth strike (lifesteal is uncapped).",
        "bisWeaponPrefix": "Flawless (+15% DMG, +10% Spd, +5% Crit, +10% Vel, +15% Stealth Strike DMG)",
        "bisAccPrefix": "Silent (+8% stealth generation; Quiet/Cloaked/Camouflaged removed in v2.2.4)",
        "extendedVanillaSets": ["Gladiator", "Crystal Assassin", "Monk", "Shinobi Infiltrator", "Forbidden Circlet (+105 stealth)"],
        "note": "Base Calamity v2.2.4 converts 0 vanilla weapons to Rogue — extends 4 vanilla armor sets, Forbidden Circlet, and all 7 vanilla flasks instead.",
    },
    "arsenalAbyss": {
        "totalPowerCells": 8200,
        "labs": [
            {"id": 1, "name": "Sunken Sea", "cells": 0, "schematic": "Schematic (Sunken Sea) (unencrypted)", "log": "Marine Biology Log", "unlocks": "Decryption Computer + starter arsenal"},
            {"id": 2, "name": "Planetoid / Space", "cells": 500, "schematic": "Encrypted Schematic (Planetoid)", "log": "Low Orbit Study Log", "unlocks": "Long Ranged Sensor Array + Astral Chunk"},
            {"id": 3, "name": "Jungle", "cells": 950, "schematic": "Encrypted Schematic (Jungle)", "log": "Plague Nanomachine Log", "unlocks": "Advanced Display + Abombination"},
            {"id": 4, "name": "Underworld", "cells": 1750, "schematic": "Encrypted Schematic (Underworld)", "log": "Environmental Pollution Log", "unlocks": "Voltage Regulation System (+ Murasama chest)"},
            {"id": 5, "name": "Ice", "cells": 5000, "schematic": "Encrypted Schematic (Ice)", "log": "Cryonic Material Log", "unlocks": "Auric Quantum Cooling Cell (Summon Draedon & Exo Mechs!)"},
            {"id": 6, "name": "Cavern", "cells": 0, "schematic": "None (no schematic)", "log": None, "unlocks": "Onyx Excavator Key mount"},
        ],
        "abyssLayers": [
            {"layer": 1, "name": "Sulphuric Depths", "blocks": "Sulphurous Shale", "lightBlack": None, "lightDim": 1, "breathLoss": "20/s", "defLoss": "-15 (-5 prot)", "tier": "Pre-HM entry from Sulphurous Sea"},
            {"layer": 2, "name": "Murky Waters", "blocks": "Abyss Gravel", "lightBlack": 1, "lightDim": 3, "breathLoss": "60/s", "defLoss": "-30 (-10 prot)", "tier": "Post-Skeletron (Ancient Treasure Chests), Planty Mush"},
            {"layer": 3, "name": "Thermal Vents", "blocks": "Pyre Mantle / Scoria", "lightBlack": 3, "lightDim": 5, "breathLoss": "180/s", "defLoss": "-60 (-20 prot)", "tier": "Post-Golem (Scoria) / Post-Polterghast"},
            {"layer": 4, "name": "The Void", "blocks": "Voidstone", "lightBlack": 5, "lightDim": 7, "breathLoss": "540/s", "defLoss": "-120 (-40 prot)", "tier": "Post-Polterghast (Terminus Void Chest, Primordial Wyrm on RoD!)"},
        ],
        "lightGearCheatSheet": [
            {"bonus": "+1 Light", "items": "Mining Helmet, Shine Potion, Jellyfish Necklace, Glowstick"},
            {"bonus": "+2 Light", "items": "Arctic Diving Gear, Magiluminescence, Shadow Orb / Crimson Heart"},
            {"bonus": "+3 Light", "items": "Abyssal Diving Gear, Abyssal Diving Suit, Strange Orb / Wisp in a Bottle"},
        ],
        "permanentUpgrades": [
            # --- 13 Vanilla Shimmer / Permanent Upgrades ---
            {"item": "Vital Crystal", "source": "Life Crystal → Shimmer", "bonus": "+20% permanent Life Regeneration speed", "mod": "vanilla", "category": "Stats"},
            {"item": "Arcane Crystal", "source": "Mana Crystal → Shimmer", "bonus": "+20% permanent Mana Regeneration speed", "mod": "vanilla", "category": "Stats"},
            {"item": "Aegis Fruit", "source": "Life Fruit → Shimmer", "bonus": "+4 permanent Defense", "mod": "vanilla", "category": "Stats"},
            {"item": "Ambrosia", "source": "Any Fruit → Shimmer", "bonus": "+5% Mining & Tile Placement Speed", "mod": "vanilla", "category": "Utility"},
            {"item": "Gummy Worm", "source": "Gold Worm → Shimmer", "bonus": "+3 permanent Fishing Power", "mod": "vanilla", "category": "Utility"},
            {"item": "Galaxy Pearl", "source": "Pink Pearl → Shimmer", "bonus": "+0.03 permanent Luck", "mod": "vanilla", "category": "Utility"},
            {"item": "Artisan Loaf", "source": "Traveling Merchant (HM)", "bonus": "+4 tile crafting station reach", "mod": "vanilla", "category": "Utility"},
            {"item": "Peddler's Satchel", "source": "Peddler's Hat → Shimmer", "bonus": "+1 item in Traveling Merchant shop", "mod": "vanilla", "category": "Utility"},
            {"item": "Demon Heart", "source": "Wall of Flesh (Expert+)", "bonus": "+1 Accessory Slot", "mod": "vanilla", "category": "Slot"},
            {"item": "Torch God's Favor", "source": "The Torch God event", "bonus": "Auto-converts torches to biome variant for Luck", "mod": "vanilla", "category": "Utility"},
            {"item": "Minecart Upgrade Kit", "source": "All 3 Mech Bosses (Expert+)", "bonus": "Mechanical Cart speed & laser defense", "mod": "vanilla", "category": "Utility"},
            {"item": "Advanced Combat Techniques", "source": "Blood Moon fishing", "bonus": "+20% NPC Defense & Damage (world)", "mod": "vanilla", "category": "World"},
            {"item": "Advanced Combat Techniques: Volume Two", "source": "Spell Tome → Shimmer", "bonus": "+20% NPC Defense & Damage (world, stacks)", "mod": "vanilla", "category": "World"},
            # --- 15 Calamity Permanent Upgrades ---
            {"item": "Sanguine Tangerine", "source": "Crafted (Hardmode)", "bonus": "+25 max HP (alias: Blood Orange)", "mod": "calamity", "category": "HP", "aliases": ["Blood Orange"]},
            {"item": "Miracle Fruit", "source": "Crafted (Post-Plantera)", "bonus": "+25 max HP", "mod": "calamity", "category": "HP"},
            {"item": "Tainted Cloudberry", "source": "Crafted (Post-Moon Lord)", "bonus": "+25 max HP (alias: Elderberry)", "mod": "calamity", "category": "HP", "aliases": ["Elderberry"]},
            {"item": "Sacred Strawberry", "source": "Crafted (Post-Providence)", "bonus": "+25 max HP (alias: Dragonfruit)", "mod": "calamity", "category": "HP", "aliases": ["Dragonfruit"]},
            {"item": "Enchanted Starfish", "source": "Fished (Surface Night)", "bonus": "+20 max Mana (up to 200)", "mod": "calamity", "category": "Mana"},
            {"item": "Comet Shard", "source": "Crafted (Post-Astrum Aureus)", "bonus": "+60 max Mana (bypasses 400 cap)", "mod": "calamity", "category": "Mana"},
            {"item": "Ethereal Core", "source": "Crafted (Post-Moon Lord)", "bonus": "+60 max Mana (bypasses 400 cap)", "mod": "calamity", "category": "Mana"},
            {"item": "Phantom Heart", "source": "Crafted (Post-Polterghast)", "bonus": "+60 max Mana (→ 380 base / 580 cap!)", "mod": "calamity", "category": "Mana"},
            {"item": "Mushroom Plasma Root", "source": "Crabulon (Rev+)", "bonus": "+1s Rage duration (9s → 10s)", "mod": "calamity", "category": "Rage"},
            {"item": "Infernal Blood", "source": "Ravager (Rev+)", "bonus": "+1s Rage duration (→ 11s)", "mod": "calamity", "category": "Rage"},
            {"item": "Red Lightning Container", "source": "Dragonfolly (Rev+)", "bonus": "+1s Rage duration (→ 12s max)", "mod": "calamity", "category": "Rage"},
            {"item": "Electrolyte Gel Pack", "source": "The Slime God (Rev+)", "bonus": "+20% Adrenaline DMG / +5% DR", "mod": "calamity", "category": "Adrenaline"},
            {"item": "Starlight Fuel Cell", "source": "Astrum Aureus (Rev+)", "bonus": "+20% Adrenaline DMG / +5% DR", "mod": "calamity", "category": "Adrenaline"},
            {"item": "Ectoheart", "source": "Polterghast (Rev+)", "bonus": "+20% Adrenaline DMG / +5% DR (→ 3.1× / 0.35× dmg taken)", "mod": "calamity", "category": "Adrenaline"},
            {"item": "Celestial Onion", "source": "Moon Lord (Calamity)", "bonus": "+1 Accessory Slot (6th/7th slot!)", "mod": "calamity", "category": "Slot"},
        ],
    },
}
