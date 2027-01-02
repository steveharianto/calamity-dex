"""Curated Calamity Mod v2.2.4 Armor Sets, Vanilla Overrides, Mobility, Shimmer, Upgrades & Lore.

Source specifications:
  - spec/00-MASTER-BLUEPRINT.md (§1.2 v2.2.4 guardrails, §3 Data Contract)
  - spec/02-items-stations-and-vanilla-changes.md

CRITICAL v2.2.4 Guardrails enforced here:
  - ZERO (0) vanilla weapons converted to Rogue class.
  - 4 vanilla armor sets extended for Rogue (Gladiator, Crystal Assassin, Monk, Shinobi Infiltrator) + Forbidden Circlet (stealthCap: 105).
  - Pure Lore items (54 total) — zero buffs.
  - Drunk Princess, Particle Accelerator, Bloodstone Core, Tenebris, Meld Construct, etc. blacklisted.
"""

from __future__ import annotations

# ---------------------------------------------------------------------------
# 1. CALAMITY_ARMOR_SETS — All 31 Calamity armor sets (8 Pre-HM, 12 HM, 11 Post-ML)
# ---------------------------------------------------------------------------

CALAMITY_ARMOR_SETS: dict[str, dict] = {
    # --- Pre-Hardmode (8) ---
    "Desert Prowler armor": {
        "mod": "calamity",
        "tier": "Pre-HM",
        "hm": 0,
        "cls": "Rogue",
        "station": "Loom",
        "keyMat": "Silk + Stormlion Mandible",
        "def": "9",
        "pieces": ["Desert Prowler Hat", "Desert Prowler Shirt", "Desert Prowler Pants"],
        "bonus": [
            "Active: Sandsmoke cloak (5s, increased mobility, lowered defense); next Rogue hit dispels for 2× supercrit (cap 200 dmg; 2s CD on kill). Mighty Wind immunity."
        ],
    },
    "Wulfrum armor": {
        "mod": "calamity",
        "tier": "Pre-HM",
        "hm": 0,
        "cls": "Summon",
        "station": "Iron/Lead Anvil",
        "keyMat": "Wulfrum Metal Scrap + Energy Core",
        "def": "4",
        "pieces": ["Wulfrum Hat & Goggles", "Wulfrum Jacket", "Wulfrum Overalls"],
        "bonus": [
            "Double-tap Down: transform into a robot (30s, increased defense, fusion cannon only)."
        ],
    },
    "Snow Ruffian armor": {
        "mod": "calamity",
        "tier": "Pre-HM",
        "hm": 0,
        "cls": "Ranged",
        "station": "Iron/Lead Anvil",
        "keyMat": "Boreal Wood + Silk + Flinx Fur",
        "def": "9",
        "pieces": ["Snow Ruffian Mask", "Snow Ruffian Chestplate", "Snow Ruffian Greaves"],
        "bonus": [
            "Ranged crits inflict Frostburn (2s); glide and negate fall damage."
        ],
    },
    "Marnite Architect armor": {
        "mod": "calamity",
        "tier": "Pre-HM",
        "hm": 0,
        "cls": "Utility",
        "station": "Iron/Lead Anvil",
        "keyMat": "Any Gold Crown + Granite + Marble",
        "def": "9",
        "pieces": ["Marnite Architect Headgear", "Marnite Architect Toga"],
        "bonus": [
            "+5 placement/tool range, +50% placement speed; Mount key summons Marnite Lift (9 tiles, infinite flight)."
        ],
    },
    "Victide armor": {
        "mod": "calamity",
        "tier": "Pre-HM",
        "hm": 0,
        "cls": "Multi",
        "station": "Iron/Lead Anvil",
        "keyMat": "Sea Remains",
        "def": "10–13",
        "stealthCap": 60,
        "pieces": [
            "Victide Shellmet", "Victide Coral Turban", "Victide Hermit Helmet", "Victide Mask", "Victide Headcrab",
            "Victide Breastplate", "Victide Greaves",
        ],
        "helmetBonuses": [
            {"helmet": "Victide Shellmet", "name": "Victide Shellmet", "cls": "Melee", "def": 4, "totalDef": 13, "bonus": "+10% melee dmg & +3 regen in liquid"},
            {"helmet": "Victide Coral Turban", "name": "Victide Coral Turban", "cls": "Ranged", "def": 3, "totalDef": 12, "bonus": "+10% ranged dmg & +3 regen in liquid"},
            {"helmet": "Victide Hermit Helmet", "name": "Victide Hermit Helmet", "cls": "Magic", "def": 2, "totalDef": 11, "bonus": "+10% magic dmg & +3 regen in liquid"},
            {"helmet": "Victide Mask", "name": "Victide Mask", "cls": "Summon", "def": 1, "totalDef": 10, "bonus": "+10% summon dmg, +1 minion slot, sea snail minion & +3 regen in liquid"},
            {"helmet": "Victide Headcrab", "name": "Victide Headcrab", "cls": "Rogue", "def": 3, "totalDef": 12, "bonus": "+60 max stealth, +10% rogue dmg & +3 regen in liquid"},
        ],
        "bonus": [
            "10% chance to throw a returning seashell on hit; free liquid movement; reduced Abyss breath loss."
        ],
    },
    "Sulphurous armor": {
        "mod": "calamity",
        "tier": "Pre-HM",
        "hm": 0,
        "cls": "Rogue",
        "station": "Iron/Lead Anvil",
        "keyMat": "Acidwood + Sulphuric Scale",
        "def": "16",
        "stealthCap": 65,
        "pieces": ["Sulphurous Helmet", "Sulphurous Breastplate", "Sulphurous Leggings"],
        "bonus": [
            "+65 max stealth; inflicts Poisoned on hit/struck; sulphurous bubble extra jump; reduced sulphuric water penalty; underwater breathing."
        ],
    },
    "Aerospec armor": {
        "mod": "calamity",
        "tier": "Pre-HM",
        "hm": 0,
        "cls": "Multi",
        "station": "Iron/Lead Anvil",
        "keyMat": "Aerialite Bar + Feather",
        "def": "15–20",
        "stealthCap": 80,
        "pieces": [
            "Aerospec Helm", "Aerospec Hood", "Aerospec Hat", "Aerospec Helmet", "Aerospec Headgear",
            "Aerospec Breastplate", "Aerospec Leggings",
        ],
        "helmetBonuses": [
            {"helmet": "Aerospec Helm", "name": "Aerospec Helm", "cls": "Melee", "def": 7, "totalDef": 20, "bonus": "+5% melee crit, +300 aggro, +5% move speed"},
            {"helmet": "Aerospec Hood", "name": "Aerospec Hood", "cls": "Ranged", "def": 5, "totalDef": 18, "bonus": "+5% ranged crit, +5% move speed"},
            {"helmet": "Aerospec Hat", "name": "Aerospec Hat", "cls": "Magic", "def": 3, "totalDef": 16, "bonus": "+5% magic crit, +5% move speed"},
            {"helmet": "Aerospec Helmet", "name": "Aerospec Helmet", "cls": "Summon", "def": 2, "totalDef": 15, "bonus": "+11% summon dmg, +1 minion slot & valkyrie minion"},
            {"helmet": "Aerospec Headgear", "name": "Aerospec Headgear", "cls": "Rogue", "def": 4, "totalDef": 17, "bonus": "+80 max stealth, +5% rogue crit, +5% move speed"},
        ],
        "bonus": [
            "Taking >25 dmg releases homing feathers; faster fall speed and fall damage immunity."
        ],
    },
    "Statigel armor": {
        "mod": "calamity",
        "tier": "Pre-HM",
        "hm": 0,
        "cls": "Multi",
        "station": "Solidifier",
        "keyMat": "Purified Gel + Blighted Gel",
        "def": "22–27",
        "stealthCap": 90,
        "pieces": [
            "Statigel Helm", "Statigel Headgear", "Statigel Cap", "Statigel Hood", "Statigel Mask",
            "Statigel Armor", "Statigel Greaves",
        ],
        "helmetBonuses": [
            {"helmet": "Statigel Helm", "name": "Statigel Helm", "cls": "Melee", "def": 9, "totalDef": 27, "bonus": "Melee bonuses"},
            {"helmet": "Statigel Headgear", "name": "Statigel Headgear", "cls": "Ranged", "def": 7, "totalDef": 25, "bonus": "Ranged bonuses"},
            {"helmet": "Statigel Cap", "name": "Statigel Cap", "cls": "Magic", "def": 5, "totalDef": 23, "bonus": "Magic bonuses"},
            {"helmet": "Statigel Hood", "name": "Statigel Hood", "cls": "Summon", "def": 4, "totalDef": 22, "bonus": "+15% summon dmg & mini slime god minion"},
            {"helmet": "Statigel Mask", "name": "Statigel Mask", "cls": "Rogue", "def": 6, "totalDef": 24, "bonus": "+90 max stealth & non-consumption bonus"},
        ],
        "bonus": [
            "+5 block jump height, +12% jump speed, and an extra jump."
        ],
    },
    # --- Hardmode (12) ---
    "Mollusk armor": {
        "mod": "calamity",
        "tier": "Hardmode",
        "hm": 1,
        "cls": "All",
        "station": "Iron/Lead Anvil",
        "keyMat": "Mollusk Husk + Sea Prism",
        "def": "45",
        "pieces": ["Mollusk Shellmet", "Mollusk Shellplate", "Mollusk Shelleggings"],
        "bonus": [
            "+10% DR; summons 2 shellfish; free liquid movement; slowed horizontal speed."
        ],
    },
    "Titan Heart armor": {
        "mod": "calamity",
        "tier": "Hardmode",
        "hm": 1,
        "cls": "Rogue",
        "station": "Iron/Lead Anvil",
        "keyMat": "Astral Monolith + Titan Heart",
        "def": "32",
        "stealthCap": 100,
        "pieces": ["Titan Heart Mask", "Titan Heart Mantle", "Titan Heart Boots"],
        "bonus": [
            "+100 max stealth; stealth strikes deal 2× KB + astral explosion; KB immunity; inflicts Astral Infection."
        ],
    },
    "Daedalus armor": {
        "mod": "calamity",
        "tier": "Hardmode",
        "hm": 1,
        "cls": "Multi",
        "station": "Mythril/Orichalcum Anvil",
        "keyMat": "Cryonic Bar",
        "def": "37–56",
        "stealthCap": 105,
        "pieces": [
            "Daedalus Helm", "Daedalus Headgear", "Daedalus Hood", "Daedalus Mask", "Daedalus Facemask",
            "Daedalus Breastplate", "Daedalus Leggings",
        ],
        "helmetBonuses": [
            {"helmet": "Daedalus Helm", "name": "Daedalus Helm", "cls": "Melee", "def": 22, "totalDef": 56, "bonus": "Projectile reflection"},
            {"helmet": "Daedalus Headgear", "name": "Daedalus Headgear", "cls": "Ranged", "def": 14, "totalDef": 48, "bonus": "Fires crystal shards on hurt"},
            {"helmet": "Daedalus Hood", "name": "Daedalus Hood", "cls": "Magic", "def": 8, "totalDef": 42, "bonus": "10% damage absorption heal"},
            {"helmet": "Daedalus Mask", "name": "Daedalus Mask", "cls": "Summon", "def": 3, "totalDef": 37, "bonus": "Summons daedalus crystal minion"},
            {"helmet": "Daedalus Facemask", "name": "Daedalus Facemask", "cls": "Rogue", "def": 10, "totalDef": 44, "bonus": "+105 max stealth & crystal shards"},
        ],
        "bonus": [
            "Class-specific set bonuses determined by equipped helmet."
        ],
    },
    "Brimflame armor": {
        "mod": "calamity",
        "tier": "Hardmode",
        "hm": 1,
        "cls": "Magic",
        "station": "Mythril/Orichalcum Anvil",
        "keyMat": "Unholy Core + Ashes of Calamity",
        "def": "41",
        "pieces": ["Brimflame Cowl", "Brimflame Robes", "Brimflame Boots"],
        "bonus": [
            "+8% magic dmg/crit; Active: Brimflame Frenzy (+40% magic dmg, -42 regen, no mana regen); fire/frostburn/brimstone immunity."
        ],
    },
    "Umbraphile armor": {
        "mod": "calamity",
        "tier": "Hardmode",
        "hm": 1,
        "cls": "Rogue",
        "station": "Mythril/Orichalcum Anvil",
        "keyMat": "Solar Veil + Hallowed Bar",
        "def": "42",
        "stealthCap": 110,
        "pieces": ["Umbraphile Hood", "Umbraphile Regalia", "Umbraphile Boots"],
        "bonus": [
            "+110 max stealth; chance to explode on hit (100% on stealth strike)."
        ],
    },
    "Reaver armor": {
        "mod": "calamity",
        "tier": "Hardmode",
        "hm": 1,
        "cls": "Multi",
        "station": "Mythril/Orichalcum Anvil",
        "keyMat": "Perennial Bar",
        "def": "48–70",
        "pieces": [
            "Reaver Helm", "Reaver Visage", "Reaver Headgear",
            "Reaver Scale Mail", "Reaver Cuisses",
        ],
        "helmetBonuses": [
            {"helmet": "Reaver Helm", "name": "Reaver Helm", "cls": "Melee", "def": 28, "totalDef": 70, "bonus": "Tank/Melee: +600 aggro, Reaver Rage, -30% speed/flight"},
            {"helmet": "Reaver Visage", "name": "Reaver Visage", "cls": "Utility", "def": 13, "totalDef": 55, "bonus": "Mobility: +10% flight/speed, +50% hook, -33% dash CD"},
            {"helmet": "Reaver Headgear", "name": "Reaver Headgear", "cls": "Utility", "def": 6, "totalDef": 48, "bonus": "Mining/Abyss: -400 aggro, spelunker/light, abyss vision, lava immunity"},
        ],
        "bonus": [
            "Specialized Tank, Mobility, and Mining/Abyss set bonuses per helmet."
        ],
    },
    "Fathom Swarmer armor": {
        "mod": "calamity",
        "tier": "Hardmode",
        "hm": 1,
        "cls": "Summon",
        "station": "Mythril/Orichalcum Anvil",
        "keyMat": "Sea Remains + Planty Mush + Depth Cells",
        "def": "41",
        "pieces": ["Fathom Swarmer Visage", "Fathom Swarmer Breastplate", "Fathom Swarmer Greaves"],
        "bonus": [
            "+10% summon dmg, +2 minion slots, wall climb, Abyss light/breath/def; in liquid: +20% summon dmg, +10 def, +5 regen."
        ],
    },
    "Hydrothermic armor": {
        "mod": "calamity",
        "tier": "Hardmode",
        "hm": 1,
        "cls": "Multi",
        "station": "Mythril/Orichalcum Anvil",
        "keyMat": "Scoria Bar",
        "def": "40–67",
        "stealthCap": 110,
        "pieces": [
            "Hydrothermic Helm", "Hydrothermic Headgear", "Hydrothermic Mask", "Hydrothermic Helmet", "Hydrothermic Hood",
            "Hydrothermic Armor", "Hydrothermic Subligar",
        ],
        "helmetBonuses": [
            {"helmet": "Hydrothermic Helm", "name": "Hydrothermic Helm", "cls": "Melee", "def": 33, "totalDef": 67, "bonus": "Chaos flames"},
            {"helmet": "Hydrothermic Headgear", "name": "Hydrothermic Headgear", "cls": "Ranged", "def": 15, "totalDef": 49, "bonus": "Homing flare"},
            {"helmet": "Hydrothermic Mask", "name": "Hydrothermic Mask", "cls": "Magic", "def": 9, "totalDef": 43, "bonus": "Damaging/healing orbs"},
            {"helmet": "Hydrothermic Helmet", "name": "Hydrothermic Helmet", "cls": "Summon", "def": 6, "totalDef": 40, "bonus": "Hydrothermic vent minion"},
            {"helmet": "Hydrothermic Hood", "name": "Hydrothermic Hood", "cls": "Rogue", "def": 12, "totalDef": 46, "bonus": "+110 max stealth & homing flames"},
        ],
        "bonus": [
            "Inferno effect below 50% HP; explosion when hurt; lava and On Fire! immunity."
        ],
    },
    "Plague Reaper armor": {
        "mod": "calamity",
        "tier": "Hardmode",
        "hm": 1,
        "cls": "Ranged",
        "station": "Mythril/Orichalcum Anvil",
        "keyMat": "Necro armor + Plague Cell Canister + Nanites",
        "def": "44",
        "pieces": ["Plague Reaper Mask", "Plague Reaper Vest", "Plague Reaper Striders"],
        "bonus": [
            "+5% flight, +10% dmg vs Plague, plague cinders on hurt; Active: blind self 5s for +60% ranged dmg / +20% crit. Plague immunity."
        ],
    },
    "Plaguebringer armor": {
        "mod": "calamity",
        "tier": "Hardmode",
        "hm": 1,
        "cls": "Summon",
        "station": "Mythril/Orichalcum Anvil",
        "keyMat": "Bee armor + Alchemical Decanter + Infected Armor Plating + Plague Cell Canister",
        "def": "32",
        "pieces": ["Plaguebringer Visor", "Plaguebringer Carapace", "Plaguebringer Pistons"],
        "bonus": [
            "Invulnerable ramming dash; lil' plaguebringer minion; friendly bees inflict Plague. Plague immunity."
        ],
    },
    "Lunic Corps armor": {
        "mod": "calamity",
        "tier": "Hardmode",
        "hm": 1,
        "cls": "Ranged",
        "station": "Ancient Manipulator",
        "keyMat": "Rover Drive + Astral Bar + Chlorophyte Bar",
        "def": "56",
        "pieces": ["Lunic Corps Helmet", "Lunic Corps Vest", "Lunic Corps Boots"],
        "bonus": [
            "+15% non-bow dmg (Helmet), +20% jump speed; 50-damage bubble shield (5s wait, 2s recharge); night vision & creature detect."
        ],
    },
    "Astral armor": {
        "mod": "calamity",
        "tier": "Hardmode",
        "hm": 1,
        "cls": "All",
        "station": "Ancient Manipulator",
        "keyMat": "Astral Bar",
        "def": "63",
        "pieces": ["Astral Helm", "Astral Breastplate", "Astral Leggings"],
        "bonus": [
            "+10% dmg/crit, +3 minion slots, +5% speed; danger/creature/treasure detect; stars rain on crits (1s CD)."
        ],
    },
    # --- Post-Moon Lord (11) ---
    "Empyrean armor": {
        "mod": "calamity",
        "tier": "Post-ML",
        "hm": 2,
        "cls": "Rogue",
        "station": "Ancient Manipulator",
        "keyMat": "Meld Blob + Luminite Bar",
        "def": "60",
        "stealthCap": 115,
        "pieces": ["Empyrean Mask", "Empyrean Cloak", "Empyrean Cuisses"],
        "bonus": [
            "+115 max stealth; special projectiles on hit; +10% dmg for 3s on hit or while <50% HP."
        ],
    },
    "Tarragon armor": {
        "mod": "calamity",
        "tier": "Post-ML",
        "hm": 2,
        "cls": "Multi",
        "station": "Mythril/Orichalcum Anvil",
        "keyMat": "Uelibloom Bar + Divine Geode",
        "def": "70–100",
        "stealthCap": 115,
        "pieces": [
            "Tarragon Helm", "Tarragon Visage", "Tarragon Mask", "Tarragon Horned Helm", "Tarragon Helmet",
            "Tarragon Breastplate", "Tarragon Leggings",
        ],
        "helmetBonuses": [
            {"helmet": "Tarragon Helm", "name": "Tarragon Helm", "cls": "Melee", "def": 40, "totalDef": 100, "bonus": "Regen + Tarragon Cloak (-50% contact dmg)"},
            {"helmet": "Tarragon Visage", "name": "Tarragon Visage", "cls": "Ranged", "def": 28, "totalDef": 88, "bonus": "Homing energy/leaves"},
            {"helmet": "Tarragon Mask", "name": "Tarragon Mask", "cls": "Magic", "def": 16, "totalDef": 76, "bonus": "Leaf burst every 5 crits"},
            {"helmet": "Tarragon Horned Helm", "name": "Tarragon Horned Helm", "cls": "Summon", "def": 10, "totalDef": 70, "bonus": "+30% summon dmg, +2 slots, aura"},
            {"helmet": "Tarragon Helmet", "name": "Tarragon Helmet", "cls": "Rogue", "def": 24, "totalDef": 84, "bonus": "+115 max stealth, 2.5s immunity/50 crits, +10% dmg/debuff"},
        ],
        "bonus": [
            "Increased heart pickup range; enemies drop extra hearts."
        ],
    },
    "Prismatic armor": {
        "mod": "calamity",
        "tier": "Post-ML",
        "hm": 2,
        "cls": "Magic",
        "station": "Mythril/Orichalcum Anvil",
        "keyMat": "Armored Shell + Exodium Cluster + Divine Geode + Nanites",
        "def": "72",
        "pieces": ["Prismatic Helmet", "Prismatic Regalia", "Prismatic Greaves"],
        "bonus": [
            "+9 mana regen; Active: fires death lasers at cursor (5s, 30s CD); -20% non-magic dmg."
        ],
    },
    "Bloodflare armor": {
        "mod": "calamity",
        "tier": "Post-ML",
        "hm": 2,
        "cls": "Multi",
        "station": "Mythril/Orichalcum Anvil",
        "keyMat": "Bloodstone + Blood Orb + Ruinous Soul",
        "def": "76–108",
        "stealthCap": 120,
        "pieces": [
            "Bloodflare Ram Mask", "Bloodflare Demon Helm", "Bloodflare Hydra Hood", "Bloodflare Wyvern Helm", "Bloodflare Imp Mask",
            "Bloodflare Body Armor", "Bloodflare Cuisses",
        ],
        "helmetBonuses": [
            {"helmet": "Bloodflare Ram Mask", "name": "Bloodflare Ram Mask", "cls": "Melee", "def": 44, "totalDef": 108, "bonus": "True melee buff"},
            {"helmet": "Bloodflare Demon Helm", "name": "Bloodflare Demon Helm", "cls": "Ranged", "def": 30, "totalDef": 94, "bonus": "Homing souls + bloodsplosion"},
            {"helmet": "Bloodflare Hydra Hood", "name": "Bloodflare Hydra Hood", "cls": "Magic", "def": 18, "totalDef": 82, "bonus": "Ghostly bolts + flame explode"},
            {"helmet": "Bloodflare Wyvern Helm", "name": "Bloodflare Wyvern Helm", "cls": "Summon", "def": 12, "totalDef": 76, "bonus": "+30% summon dmg, +2 slots, polterghast mines"},
            {"helmet": "Bloodflare Imp Mask", "name": "Bloodflare Imp Mask", "cls": "Rogue", "def": 26, "totalDef": 90, "bonus": "+120 max stealth, +30 def above 80% HP"},
        ],
        "bonus": [
            "Enemies below 50% HP drop hearts (5s CD)."
        ],
    },
    "Omega Blue armor": {
        "mod": "calamity",
        "tier": "Post-ML",
        "hm": 2,
        "cls": "All",
        "station": "Mythril/Orichalcum Anvil",
        "keyMat": "Reaper Tooth + Depth Cells + Ruinous Soul",
        "def": "50",
        "pieces": ["Omega Blue Helmet", "Omega Blue Chestplate", "Omega Blue Tentacles"],
        "bonus": [
            "+2 minion slots; lifesteal tentacles; no positive life regen (Hadopelagic Pressure); Active: +10% dmg/crit & aggressive tentacles (5s, 25s CD)."
        ],
    },
    "God Slayer armor": {
        "mod": "calamity",
        "tier": "Post-ML",
        "hm": 2,
        "cls": "Multi",
        "station": "Cosmic Anvil",
        "keyMat": "Cosmilite Bar + Ascendant Spirit Essence",
        "def": "100–120",
        "stealthCap": 120,
        "pieces": [
            "God Slayer Horned Greathelm", "God Slayer Helmet", "God Slayer Mask",
            "God Slayer Chestplate", "God Slayer Leggings",
        ],
        "helmetBonuses": [
            {"helmet": "God Slayer Horned Greathelm", "name": "God Slayer Horned Greathelm", "cls": "Melee", "def": 50, "totalDef": 120, "bonus": "God killer darts"},
            {"helmet": "God Slayer Helmet", "name": "God Slayer Helmet", "cls": "Ranged", "def": 35, "totalDef": 105, "bonus": "Shrapnel round"},
            {"helmet": "God Slayer Mask", "name": "God Slayer Mask", "cls": "Rogue", "def": 30, "totalDef": 100, "bonus": "+120 max stealth, +10% stats at 100% HP, +0.5s i-frames"},
        ],
        "bonus": [
            "Dimensional Drive dash (2s, invincibility + debuff immunity, 45s CD)."
        ],
    },
    "Fearmonger armor": {
        "mod": "calamity",
        "tier": "Post-ML",
        "hm": 2,
        "cls": "Summon",
        "station": "Cosmic Anvil",
        "keyMat": "Spooky armor + Cosmilite Bar + Ascendant Spirit Essence + Soul of Fright",
        "def": "125",
        "pieces": ["Fearmonger Greathelm", "Fearmonger Plate Mail", "Fearmonger Greaves"],
        "bonus": [
            "+2 minion slots; removes summon penalty; frost/flame immunity; minion hits give +5 regen & faster regen."
        ],
    },
    "Silva armor": {
        "mod": "calamity",
        "tier": "Post-ML",
        "hm": 2,
        "cls": "Multi",
        "station": "Cosmic Anvil",
        "keyMat": "Planty Mush + Effulgent Feather + Ascendant Spirit Essence",
        "def": "84–90",
        "pieces": [
            "Silva Masked Cap", "Silva Horned Hood",
            "Silva Armor", "Silva Leggings",
        ],
        "helmetBonuses": [
            {"helmet": "Silva Masked Cap", "name": "Silva Masked Cap", "cls": "Magic", "def": 24, "totalDef": 90, "bonus": "Huge explosion every 5s"},
            {"helmet": "Silva Horned Hood", "name": "Silva Horned Hood", "cls": "Summon", "def": 18, "totalDef": 84, "bonus": "+40% summon dmg, +3 slots, silva crystal minion"},
        ],
        "bonus": [
            "+6 regen, +5% run speed/accel; 5s death prevention at 1 HP (5m CD)."
        ],
    },
    "Auric Tesla armor": {
        "mod": "calamity",
        "tier": "Endgame",
        "hm": 2,
        "cls": "Multi",
        "station": "Cosmic Anvil",
        "keyMat": "Tarragon + Bloodflare + God Slayer/Silva + Auric Bar",
        "def": "104–140",
        "stealthCap": 130,
        "pieces": [
            "Auric Tesla Royal Helm", "Auric Tesla Hooded Facemask", "Auric Tesla Wire-Hemmed Visage", "Auric Tesla Space Helmet", "Auric Tesla Plumed Helm",
            "Auric Tesla Body Armor", "Auric Tesla Cuisses",
        ],
        "helmetBonuses": [
            {"helmet": "Auric Tesla Royal Helm", "name": "Auric Tesla Royal Helm", "cls": "Melee", "def": 54, "totalDef": 140, "bonus": "Combines Tarragon, Bloodflare, and God Slayer melee bonuses"},
            {"helmet": "Auric Tesla Hooded Facemask", "name": "Auric Tesla Hooded Facemask", "cls": "Ranged", "def": 39, "totalDef": 125, "bonus": "Combines Tarragon, Bloodflare, and God Slayer ranged bonuses"},
            {"helmet": "Auric Tesla Wire-Hemmed Visage", "name": "Auric Tesla Wire-Hemmed Visage", "cls": "Magic", "def": 24, "totalDef": 110, "bonus": "Combines Tarragon, Bloodflare, and Silva magic bonuses"},
            {"helmet": "Auric Tesla Space Helmet", "name": "Auric Tesla Space Helmet", "cls": "Summon", "def": 18, "totalDef": 104, "bonus": "+4 minion slots; combines Tarragon, Bloodflare, and Silva summon bonuses"},
            {"helmet": "Auric Tesla Plumed Helm", "name": "Auric Tesla Plumed Helm", "cls": "Rogue", "def": 34, "totalDef": 120, "bonus": "+130 max stealth; combines Tarragon, Bloodflare, and God Slayer rogue bonuses"},
        ],
        "bonus": [
            "Combines ALL prior class set bonuses from Tarragon, Bloodflare, and God Slayer (Mel/Rng/Rog) or Silva (Mag/Sum). Cuisses grant magic carpet."
        ],
    },
    "Gem Tech armor": {
        "mod": "calamity",
        "tier": "Endgame",
        "hm": 2,
        "cls": "Multi",
        "station": "Draedon's Forge",
        "keyMat": "Exo Prism + Lunar Fragments + Meld Blob + Core of Calamity",
        "def": "69",
        "stealthCap": 130,
        "pieces": ["Gem Tech Headgear", "Gem Tech Body Armor", "Gem Tech Schynbaulds"],
        "bonus": [
            "6 orbiting Gems (Yellow Mel +45%, Green Rng +50%, Violet Mag +50%/+8 mana regen, Blue Sum +72%/+4 slots/no penalty, Red Rog +50%/+130 stealth, Pink 75 def/+12% DR/+40% speed). >100 dmg hit loses 1 gem (30s respawn). Rarity 18."
        ],
    },
    "Demonshade armor": {
        "mod": "calamity",
        "tier": "Endgame",
        "hm": 2,
        "cls": "All",
        "station": "Draedon's Forge",
        "keyMat": "Shadowspec Bar",
        "def": "150",
        "pieces": ["Demonshade Helm", "Demonshade Breastplate", "Demonshade Greaves"],
        "bonus": [
            "+100% summon dmg, +8 minion slots; shadowbeams/scythes on hurt; Active: nearby foes take +50% dmg and deal +25% dmg (10s)."
        ],
    },
}

# ---------------------------------------------------------------------------
# 2. VANILLA_ARMOR_UPDATES — 4 Rogue-extended sets + Forbidden Circlet + rebalanced sets
# ---------------------------------------------------------------------------

VANILLA_ARMOR_UPDATES: dict[str, dict] = {
    "Gladiator armor": {
        "cls": "Rogue",
        "stealthCap": 60,
        "summary": "Reworked for Rogue class: +60 max stealth, +8% dmg, +3% crit, +10% velocity, KB immunity.",
    },
    "Crystal Assassin armor": {
        "cls": "Rogue",
        "stealthCap": 90,
        "summary": "Augmented with Rogue bonuses and +90 max stealth.",
    },
    "Monk armor": {
        "cls": "Rogue",
        "stealthCap": 90,
        "summary": "Melee stats reworked into Rogue stats; grants +90 max stealth.",
    },
    "Shinobi Infiltrator armor": {
        "cls": "Rogue",
        "stealthCap": 110,
        "summary": "Melee stats reworked into Rogue stats; grants +110 max stealth.",
    },
    "Forbidden Circlet": {
        "cls": "Summon/Rogue",
        "stealthCap": 105,
        "station": "Mythril/Orichalcum Anvil",
        "recipe": "1 Forbidden Fragment + 10 Any Adamantite Bar",
        "summary": "Calamity hybrid headpiece (+1 def, +10% summon dmg, +15% rogue velocity, +105 max stealth with Forbidden Robes/Treads; stealth strikes summon 6 homing Forbidden Eaters + Ancient Storm active).",
    },
    "Copper armor": {"summary": "Pre-HM ore armor gains a new Calamity set bonus."},
    "Tin armor": {"summary": "Pre-HM ore armor gains a new Calamity set bonus."},
    "Iron armor": {"summary": "Pre-HM ore armor gains a new Calamity set bonus."},
    "Lead armor": {"summary": "Pre-HM ore armor gains KB immunity set bonus."},
    "Silver armor": {"summary": "Pre-HM ore armor gains a new Calamity set bonus."},
    "Tungsten armor": {"summary": "Pre-HM ore armor gains a new Calamity set bonus."},
    "Gold armor": {"summary": "Crit/coin scaling set bonus added."},
    "Platinum armor": {"summary": "+10% DR set bonus added."},
    "Shadow armor": {"summary": "Movement multiplier set bonus reworked."},
    "Crimson armor": {"summary": "Ramping life regen set bonus reworked."},
    "Meteor armor": {"summary": "Reduces all magic guns to 33% mana (no longer 0 for Space Gun)."},
    "Cobalt armor": {"summary": "Gains universal extra set bonus."},
    "Mythril armor": {"summary": "Gains universal extra set bonus."},
    "Adamantite armor": {"summary": "Gains universal extra set bonus."},
    "Frost armor": {"summary": "Scales 25% melee/ranged damage by distance."},
    "Spectre armor": {"summary": "Spectre Hood penalty reduced -40% → -20%; Spectre Mask orb dmg 100% → 50%."},
    "Beetle armor": {"summary": "Uses additive DR; Scale Mail stats reduced."},
    "Squire armor": {"summary": "Defense lowered."},
    "Valhalla Knight armor": {"summary": "Defense lowered."},
    "Vortex armor": {"summary": "Stealth bonus lowered +80% → +40% dmg."},
    "Nebula armor": {"summary": "Booster bonuses halved."},
    "Solar Flare armor": {"summary": "Shield deals 400 slam dmg, 12 i-frames, 25% additive DR."},
}

# ---------------------------------------------------------------------------
# 3. CALAMITY_ANY_GROUPS — 3 Augmented Vanilla + 27 Calamity-defined (30 total)
# ---------------------------------------------------------------------------

CALAMITY_ANY_GROUPS: dict[str, list[str]] = {
    # Augmented vanilla (3)
    "Any Wood": [
        "Wood", "Boreal Wood", "Rich Mahogany", "Ebonwood", "Shadewood",
        "Pearlwood", "Palm Wood", "Ash Wood", "Spooky Wood", "Dynasty Wood",
        "Acidwood", "Driftwood",
    ],
    "Any Sand": [
        "Sand Block", "Hardened Sand Block", "Ebonsand Block", "Crimsand Block", "Pearlsand Block",
        "Astral Sand", "Hardened Astral Sand", "Dunesand", "Eutrophic Sand",
        "Hardened Eutrophic Sand", "Polyp Sand", "Volcanic Sand", "Sulphurous Sand",
    ],
    "Any Firefly": ["Firefly", "Lightning Bug", "Twinkler"],
    # Calamity-defined (27)
    "Any Copper Bar": ["Copper Bar", "Tin Bar"],
    "Any Silver Bar": ["Silver Bar", "Tungsten Bar"],
    "Any Gold Bar": ["Gold Bar", "Platinum Bar"],
    "Any Evil Block": [
        "Ebonstone Block", "Crimstone Block",
        "Ebonsand Block", "Ebonsandstone Block", "Hardened Ebonsand Block", "Purple Ice Block",
        "Crimsand Block", "Crimsandstone Block", "Hardened Crimsand Block", "Red Ice Block",
    ],
    "Any Evil Bar": ["Demonite Bar", "Crimtane Bar"],
    "Any Cobalt Bar": ["Cobalt Bar", "Palladium Bar"],
    "Any Mythril Bar": ["Mythril Bar", "Orichalcum Bar"],
    "Any Adamantite Bar": ["Adamantite Bar", "Titanium Bar"],
    "Any Evil Flesh": ["Shadow Scale", "Tissue Sample"],
    "Any Evil Water": ["Unholy Water", "Blood Water"],
    "Any Hardmode Evil Component": ["Cursed Flame", "Ichor"],
    "Any Ice Block": ["Ice Block", "Purple Ice Block", "Red Ice Block", "Pink Ice Block", "Astral Ice"],
    "Any Snow Block": ["Snow Block", "Astral Snow"],
    "Any Silt Block": ["Silt Block", "Slush Block", "Desert Fossil", "Novae Slag"],
    "Any Stone Block": ["Stone Block", "Ebonstone Block", "Crimstone Block", "Pearlstone Block", "Astral Stone"],
    "Any Hallowed Helmet": [
        "Hallowed Mask", "Hallowed Helmet", "Hallowed Headgear", "Hallowed Hood",
        "Ancient Hallowed Mask", "Ancient Hallowed Helmet", "Ancient Hallowed Headgear", "Ancient Hallowed Hood",
    ],
    "Any Hallowed Plate Mail": ["Hallowed Plate Mail", "Ancient Hallowed Plate Mail"],
    "Any Hallowed Greaves": ["Hallowed Greaves", "Ancient Hallowed Greaves"],
    "Any Tombstone": [
        "Tombstone", "Grave Marker", "Cross Grave Marker", "Headstone", "Gravestone", "Obelisk",
        "Golden Gravestone", "Golden Grave Marker", "Golden Cross Grave Marker", "Golden Headstone", "Golden Tombstone",
    ],
    "Any Pressure Plate": [
        "Red Pressure Plate", "Green Pressure Plate", "Gray Pressure Plate", "Brown Pressure Plate",
        "Blue Pressure Plate", "Yellow Pressure Plate", "Lihzahrd Pressure Plate",
        "Cyan Weighted Pressure Plate", "Orange Weighted Pressure Plate",
        "Pink Weighted Pressure Plate", "Purple Weighted Pressure Plate",
    ],
    "Any Pylon": [
        "Forest Pylon", "Snow Pylon", "Desert Pylon", "Cavern Pylon", "Ocean Pylon",
        "Jungle Pylon", "Hallow Pylon", "Mushroom Pylon", "Universal Pylon",
        "Sunken Pylon", "Sulphur Pylon", "Astral Pylon", "Crags Pylon",
    ],
    "Any Hardmode Anvil": ["Mythril Anvil", "Orichalcum Anvil", "Cosmic Anvil"],
    "Any Hardmode Forge": ["Adamantite Forge", "Titanium Forge", "Draedon's Forge"],
    "Any Lunar Pickaxe": [
        "Solar Flare Pickaxe", "Vortex Pickaxe", "Nebula Pickaxe", "Stardust Pickaxe", "Genesis Pickaxe",
    ],
    "Any Lunar Hamaxe": ["Solar Flare Hamaxe", "Vortex Hamaxe", "Nebula Hamaxe", "Stardust Hamaxe"],
    "Any Food Item": [
        "Baguette", "Blasphemous Donut", "Delicious Meat", "Hadal Stew",
        "Barberry", "Cometfruit", "Jackfruit", "Lotus", "Mangosteen", "Salak",
    ],
    "Any Gold Crown": ["Gold Crown", "Platinum Crown"],
    "Any Mana Flower": ["Mana Flower", "Arcane Flower", "Magnet Flower", "Mana Cloak"],
    "Any Quiver": ["Magic Quiver", "Molten Quiver", "Stalker's Quiver"],
    "Any Wooden Sword": [
        "Wooden Sword", "Boreal Wood Sword", "Rich Mahogany Sword", "Ebonwood Sword",
        "Shadewood Sword", "Pearlwood Sword", "Palm Wood Sword", "Ash Wood Sword",
        "Acidwood Sword", "Driftwood Sword",
    ],
}

# ---------------------------------------------------------------------------
# 4. VANILLA_ITEM_OVERRIDES — Key Calamity recipes, rebalances & drop changes
#    (ZERO vanilla weapons converted to Rogue!)
# ---------------------------------------------------------------------------

VANILLA_ITEM_OVERRIDES: dict[str, dict] = {
    # Modified Vanilla Weapons
    "Night's Edge": {
        "summary": "Recipe adds 10 Purified Gel.",
        "modifiedRecs": ["Evil Sword + Muramasa + Blade of Grass + Volcano + 10 Purified Gel @ Demon/Crimson Altar"],
    },
    "True Night's Edge": {
        "summary": "Crafted with 3 of each Mechanical Soul.",
        "modifiedRecs": ["Night's Edge + 3 Soul of Fright + 3 Soul of Might + 3 Soul of Sight @ Mythril/Orichalcum Anvil"],
    },
    "True Excalibur": {
        "summary": "Crafted with 12 Chlorophyte Bar.",
        "modifiedRecs": ["Excalibur + 12 Chlorophyte Bar @ Mythril/Orichalcum Anvil"],
    },
    "Terra Blade": {
        "summary": "Recipe adds 12 Living Shard.",
        "modifiedRecs": ["True Night's Edge (or True Bloody Edge) + True Excalibur + 1 Broken Hero Sword + 12 Living Shard @ Mythril/Orichalcum Anvil"],
    },
    "Zenith": {
        "summary": "Moved to Post-Yharon (adds 5 Auric Bar @ Cosmic Anvil); base dmg 190 → 210 (exempt from pierce resist).",
        "statChanges": ["Damage: 190 → 210", "Exempt from pierce resistance"],
        "modifiedRecs": ["Vanilla 10 swords + 5 Auric Bar @ Cosmic Anvil"],
    },
    "Terrarian": {"summary": "Damage 190 → 90 (faster & longer reach).", "statChanges": ["Damage: 190 → 90"]},
    "Daedalus Stormbow": {"summary": "Damage 38 → 30.", "statChanges": ["Damage: 38 → 30"]},
    "Last Prism": {"summary": "Damage 100 → 57.", "statChanges": ["Damage: 100 → 57"]},
    "Piranha Gun": {"summary": "Inflicts Heavy Bleeding with dynamic stats.", "statChanges": ["Inflicts Heavy Bleeding"]},
    "Vampire Knives": {"summary": "Skips lifesteal when at full HP.", "statChanges": ["Skips lifesteal at full HP"]},
    "Sandgun": {"summary": "Gains 6 unique effects with Calamity sands (Astral, Eutrophic, Sulphurous, Dunesand, Polyp, Volcanic).", "statChanges": ["6 Calamity sand interactions"]},
    # Modified Vanilla Accessories
    "Soaring Insignia": {"summary": "Nerfed: infinite flight removed → +33% flight time, +10% jump, +25% run accel.", "statChanges": ["No infinite flight", "+33% flight time"]},
    "Celestial Shell": {"summary": "Melee speed bonuses removed.", "statChanges": ["Melee speed bonuses removed"]},
    "Sniper Scope": {"summary": "Damage bonus removed (+12% crit, +15% crit dmg).", "statChanges": ["Damage bonus removed", "+12% crit, +15% crit dmg"]},
    "Eye of the Golem": {"summary": "Grants +15% crit damage.", "statChanges": ["+15% crit damage"]},
    "Recon Scope": {"summary": "Recipe uses Rifle Scope instead of Sniper Scope; +15% ranged dmg / +5% crit.", "modifiedRecs": ["Rifle Scope + Putrid Scent @ Tinkerer's Workshop"], "statChanges": ["+15% ranged dmg, +5% crit"]},
    "Fire Gauntlet": {"summary": "Recipe adds 8 Scoria Bar; +14% melee dmg/spd.", "modifiedRecs": ["Magma Stone + Mechanical Glove + 8 Scoria Bar @ Tinkerer's Workshop"], "statChanges": ["+14% melee dmg/spd"]},
    "Fairy Boots": {"summary": "Reworked recipe & spawns buffing fairies.", "modifiedRecs": ["Spectre Boots + Flower Boots + 5 Soul of Light @ Tinkerer's Workshop"]},
    "Flame Waker Boots": {"summary": "New recipe & +25% heat DoT.", "addedRecs": ["8 Silk + 5 Hellstone Bar + 4 Obsidian @ Iron/Lead Anvil"], "statChanges": ["+25% heat DoT"]},
    "Hellfire Treads": {"summary": "Reworked recipe & +50% heat DoT.", "modifiedRecs": ["Flame Waker Boots + Spectre Boots + 4 Essence of Havoc @ Tinkerer's Workshop"], "statChanges": ["+50% heat DoT"]},
    "Feral Claws": {"summary": "Feral Claws tree melee speed no longer stacks.", "statChanges": ["Melee speed no longer stacks across tree"]},
    "Flesh Knuckles": {"summary": "Flesh Knuckles tree grants +25 max HP.", "statChanges": ["+25 max HP"]},
    "Titan Glove": {"summary": "Titan Glove tree grants +10% true melee dmg.", "statChanges": ["+10% true melee dmg"]},
    "Ancient Chisel": {"summary": "Mining speed 25% → 15%.", "statChanges": ["Mining speed: 25% → 15%"]},
    "Ankh Shield": {"summary": "Adds Mighty Wind immunity.", "statChanges": ["Adds Mighty Wind immunity"]},
    "Molten Quiver": {"summary": "Inflicts Hellfire.", "statChanges": ["Arrows inflict Hellfire"]},
    "Arcane Flower": {"summary": "Adds +5% magic damage.", "statChanges": ["+5% magic damage"]},
    "Gravity Globe": {"summary": "Grants +32% jump height + midair double-jump.", "statChanges": ["+32% jump height, air double-jump"]},
    "Shield of Cthulhu": {"summary": "Bonk i-frames increased 4 → 8.", "statChanges": ["Bonk i-frames: 4 → 8"]},
    "Tabi": {"summary": "+100% dash velocity.", "statChanges": ["+100% dash velocity"]},
    "Yoyo Glove": {"summary": "2nd yoyo deals -50% damage.", "statChanges": ["2nd yoyo: -50% dmg"]},
    "Rod of Discord": {"summary": "Chaos Elemental drop buffed 0.2%/0.25% → 0.8%/1% (no recipe). Shimmer → Rod of Harmony locked post-SCal + Exo Mechs.", "addedDrops": ["Chaos Elemental: 0.8% / 1% (buffed from 0.2%/0.25%)"]},
    "Rod of Harmony": {"summary": "Shimmer transmutation from Rod of Discord locked until Supreme Witch, Calamitas AND Exo Mechs are defeated."},
    "Avenger Emblem": {"summary": "Adds Rogue Emblem upgrade path at Tinkerer's Workshop."},
    # Newly Craftable Mobility / Utility / Rare Vanilla Accessories
    "Shiny Red Balloon": {"addedRecs": ["1 White String + 10 Cloud @ Solidifier"], "statChanges": ["Jump speed +30% → +15%"]},
    "Hermes Boots": {"addedRecs": ["10 Silk + 5 Swiftness Potion @ Loom"]},
    "Aglet": {"addedRecs": ["5 Any Copper Bar @ Iron/Lead Anvil"]},
    "Anklet of the Wind": {"addedRecs": ["15 Jungle Spores + 5 Cloud + 5 Pink Gel @ Iron/Lead Anvil"]},
    "Cloud in a Bottle": {"addedRecs": ["1 Bottle + 30 Cloud + 2 Feather @ Iron/Lead Anvil"]},
    "Blizzard in a Bottle": {"addedRecs": ["1 Bottle + 15 Cloud + 30 Any Snow Block + 3 Feather @ Iron/Lead Anvil"]},
    "Sandstorm in a Bottle": {"addedRecs": ["1 Bottle + 15 Cloud + 40 Any Sand Block + 3 Feather @ Iron/Lead Anvil"]},
    "Water Walking Boots": {"addedRecs": ["5 Leather + 5 Water Walking Potion @ Loom"]},
    "Ice Skates": {"addedRecs": ["3 Flinx Fur + 5 Any Iron Bar @ Loom"]},
    "Flower Boots": {"addedRecs": ["7 Silk + 1 Jungle Rose + 5 Jungle Grass Seeds @ Loom"]},
    "Frog Leg": {"addedRecs": ["6 Frog @ Iron/Lead Anvil"]},
    "Lucky Horseshoe": {"addedRecs": ["8 Any Gold Bar @ Iron/Lead Anvil"]},
    "Flying Carpet": {"addedRecs": ["10 Silk + 3 Desert Feather + 5 Pearl Shard @ Iron/Lead Anvil"]},
    "Cobalt Shield": {"addedRecs": ["5 Any Cobalt Bar @ Iron/Lead Anvil"]},
    "Lava Charm": {"addedRecs": ["3 Lava Bucket + 5 Obsidian + 5 Any Gold Bar @ Iron/Lead Anvil"]},
    "Obsidian Rose": {"addedRecs": ["1 Jungle Rose + 5 Obsidian + 5 Hellstone @ Iron/Lead Anvil"]},
    "Hand Warmer": {"addedRecs": ["10 Silk @ Loom"]},
    "Step Stool": {"addedRecs": ["10 Any Wood @ Sawmill"]},
    "Radar": {"addedRecs": ["5 Any Iron Bar @ Iron/Lead Anvil"]},
    "Fishing Bobber": {"addedRecs": ["10 Driftwood + 1 Black Pearl + 1 Any Iron Bar @ Iron/Lead Anvil"]},
    # Newly Craftable Vanilla Weapons & Tools
    "Slime Staff": {"addedRecs": ["6 Any Wood + 40 Gel @ Iron/Lead Anvil"]},
    "Starfury": {"addedRecs": ["7 Aerialite Bar + 10 Fallen Star @ Iron/Lead Anvil"]},
    "Wand of Sparking": {"addedRecs": ["5 Any Wood + 3 Torch + 1 Fallen Star @ Iron/Lead Anvil"]},
    "Water Bolt": {"addedRecs": ["1 Spell Tome + 3 Waterleaf + 1 Water Candle @ Bookcase"]},
    "Muramasa": {"addedRecs": ["7 Aerialite Bar + 10 Bone @ Iron/Lead Anvil"]},
    "Sergeant United Shield": {"addedRecs": ["12 Any Cobalt Bar + 4 Soul of Light @ Iron/Lead Anvil"]},
    "Pulse Bow": {"addedRecs": ["16 Shroomite Bar @ Mythril/Orichalcum Anvil"]},
    "Enchanted Sword": {"addedRecs": ["10 Pearl Shard + 12 Any Gold Bar + 1 Diamond + 1 Ruby @ Iron/Lead Anvil"]},
    "Wooden Boomerang": {"addedRecs": ["7 Any Wood @ Work Bench"]},
    "Finch Staff": {"addedRecs": ["1 Bird + 8 Any Wood @ Work Bench"]},
    "Money Trough": {"addedRecs": ["1 Piggy Bank + 2 Feather + 1 Blood Orb + 15 Gold Coin @ Iron/Lead Anvil"]},
    "Umbrella": {"addedRecs": ["5 Silk + 2 Any Copper Bar @ Loom"]},
    "Demon Conch": {"addedRecs": ["20 Scorched Bone + 1 Black Pearl @ Hellforge"]},
    "Magic Conch": {"addedRecs": ["20 Shell Pile + 1 White Pearl @ Iron/Lead Anvil"]},
    "Encumbering Stone": {"addedRecs": ["100 Any Stone @ Iron/Lead Anvil"]},
    # Consumables, Summons, Stations & Materials
    "Bloody Tear": {"addedRecs": ["10 Blood Orb + 3 Any Copper Bar @ Iron/Lead Anvil"]},
    "Life Crystal": {"addedRecs": ["5 Any Stone + 2 Ruby + 1 Healing Potion @ Iron/Lead Anvil"]},
    "Life Fruit": {"addedRecs": ["10 Planty Mush + 1 Living Shard @ Mythril/Orichalcum Anvil"], "summary": "Spawns from start of Hardmode."},
    "Snow Globe": {"addedRecs": ["10 Any Snow Block + 5 Glass + 3 Soul of Light + 3 Soul of Night @ Iron/Lead Anvil"]},
    "Bast Statue": {"addedRecs": ["7 Any Iron Bar + 3 Any Gold Bar + 1 Ruby @ Iron/Lead Anvil"]},
    "Goblin Battle Standard": {"modifiedRecs": ["5 Tattered Cloth + 5 Any Wood @ Loom"]},
    "Pumpkin Moon Medallion": {"modifiedRecs": ["30 Pumpkin + 5 Ectoplasm @ Mythril/Orichalcum Anvil"]},
    "Naughty Present": {"modifiedRecs": ["20 Silk + 5 Ectoplasm @ Mythril/Orichalcum Anvil"]},
    "Orichalcum Anvil": {"modifiedRecs": ["10 Orichalcum Bar @ Iron/Lead Anvil (reduced from 12)"]},
    "Chlorophyte Bar": {"modifiedRecs": ["4 Chlorophyte Ore @ Adamantite/Titanium Forge (reduced from 5)"]},
    "Shroomite Bar": {"modifiedRecs": ["1 Chlorophyte Bar + 5 Glowing Mushroom @ Autohammer (reduced from 15)"]},
    "Picksaw": {"addedDrops": ["Golem: 100% on 1st kill"]},
    "Golden Fishing Rod": {"addedDrops": ["Angler: 8.33% in Hardmode / guaranteed at Quest #30"]},
    "Moon Charm": {"addedDrops": ["Drop rate buffed 1.67% → 5%"]},
    "Pocket Mirror": {"addedDrops": ["Drop rate buffed → 7.14% / 14.29%"]},
    "Magic Quiver": {"addedDrops": ["Drop rate buffed 2.5% → 5%"]},
    "Frozen Turtle Shell": {"addedDrops": ["Drop rate buffed 2% → 5%"]},
    "Black Belt": {"addedDrops": ["Drop rate buffed → 25%"]},
    "Tabi": {"addedDrops": ["Drop rate buffed → 25%"], "statChanges": ["+100% dash velocity"]},
    "Paladin's Hammer": {"addedDrops": ["Drop rate buffed → 15%"]},
    "Paladin's Shield": {"addedDrops": ["Drop rate buffed → 20%"]},
    "Butterfly Dust": {"addedDrops": ["Drop rate buffed → 100%"]},
    "Fire Feather": {"addedDrops": ["Drop rate buffed 2% → 10%"]},
    "Moon Stone": {"addedDrops": ["Drop rate buffed → 15%"]},
    "Bat Hook": {"addedDrops": ["Moved to Vampires (2.5% / 5%)"]},
    # All 7 Vanilla Flasks extended to Rogue
    "Flask of Cursed Flames": {"summary": "Extended to apply to Melee, Whip, AND Rogue attacks."},
    "Flask of Fire": {"summary": "Extended to apply to Melee, Whip, AND Rogue attacks."},
    "Flask of Gold": {"summary": "Extended to apply to Melee, Whip, AND Rogue attacks."},
    "Flask of Ichor": {"summary": "Extended to apply to Melee, Whip, AND Rogue attacks."},
    "Flask of Nanites": {"summary": "Extended to apply to Melee, Whip, AND Rogue attacks."},
    "Flask of Poison": {"summary": "Extended to apply to Melee, Whip, AND Rogue attacks."},
    "Flask of Venom": {"summary": "Extended to apply to Melee, Whip, AND Rogue attacks."},
    # Non-consumable vanilla boss summons
    "Slime Crown": {"summary": "Changed to non-consumable."},
    "Suspicious Looking Eye": {"summary": "Changed to non-consumable."},
    "Worm Food": {"summary": "Changed to non-consumable."},
    "Bloody Spine": {"summary": "Changed to non-consumable."},
    "Abeemination": {"summary": "Changed to non-consumable."},
    "Deer Thing": {"summary": "Changed to non-consumable."},
    "Gelatin Crystal": {"summary": "Changed to non-consumable."},
    "Mechanical Eye": {"summary": "Changed to non-consumable."},
    "Mechanical Worm": {"summary": "Changed to non-consumable."},
    "Mechanical Skull": {"summary": "Changed to non-consumable."},
    "Celestial Sigil": {"summary": "Changed to non-consumable."},
    # Vanilla Boss Wings craftable/buffed
    "Angel Wings": {"modifiedRecs": ["Craftable at Iron/Lead Anvil (moved down from Mythril Anvil)"]},
    "Demon Wings": {"modifiedRecs": ["Craftable at Iron/Lead Anvil (moved down from Mythril Anvil)"]},
    "Fairy Wings": {"modifiedRecs": ["Craftable at Iron/Lead Anvil (moved down from Mythril Anvil)"]},
    "Bone Wings": {"statChanges": ["Flight time 2.83s → 4s; -50% remaining flight on hit"]},
    "Tattered Fairy Wings": {"statChanges": ["Flight time 3s → 5s"]},
    "Festive Wings": {"statChanges": ["Drops flight-restoring ornaments"]},
    "Fishron Wings": {"addedDrops": ["Drop rate raised to 25% / 33.33%"]},
    "Empress Wings": {"addedDrops": ["Drop rate raised to 25% / 33.33%"]},
    "Solar Wings": {"modifiedRecs": ["20 Soul of Flight + 14 Solar Fragment + 10 Luminite Bar @ Ancient Manipulator"]},
    "Nebula Mantle": {"modifiedRecs": ["20 Soul of Flight + 14 Nebula Fragment + 10 Luminite Bar @ Ancient Manipulator"]},
    "Vortex Booster": {"modifiedRecs": ["20 Soul of Flight + 14 Vortex Fragment + 10 Luminite Bar @ Ancient Manipulator"]},
    "Stardust Wings": {"modifiedRecs": ["20 Soul of Flight + 14 Stardust Fragment + 10 Luminite Bar @ Ancient Manipulator"]},
    "Celestial Starboard": {"statChanges": ["Nerfed: -38.89% horizontal accel, -25% hover speed/accel"]},
}

# ---------------------------------------------------------------------------
# 5. CALAMITY_SHIMMER, SHIMMER_DECRAFT_EXCEPTIONS & ORE_LADDER_23
# ---------------------------------------------------------------------------

CALAMITY_SHIMMER: list[dict] = [
    {"from": "Yharon Soul Fragment", "to": "Auric Ore (×10)", "kind": "proximity", "note": "Shimmer proximity crafting"},
    {"from": "Magic Mirror / Ice Mirror + 8 Cosmilite Bar + 10 Divine Geode", "to": "Mirror of Kalandra", "kind": "proximity", "note": "Shimmer proximity crafting"},
    {"from": "Enchanted Starfish", "to": "Arcane Crystal", "kind": "transmute"},
    {"from": "Iron Boots", "to": "Anechoic Plating", "kind": "transmute"},
    {"from": "Hel-Fire", "to": "Cascade", "kind": "transmute"},
    {"from": "Enchanted Sword", "to": "Terragrim", "kind": "transmute", "bidirectional": True},
    {"from": "Orange Zapinator", "to": "Gray Zapinator", "kind": "transmute"},
    {"from": "Necroplasm", "to": "Ectoplasm", "kind": "transmute"},
    {"from": "Exodium Cluster", "to": "Luminite", "kind": "transmute"},
    {"from": "Rogue Emblem", "to": "Warrior Emblem", "kind": "transmute"},
    {"from": "Summoner Emblem", "to": "Rogue Emblem", "kind": "transmute"},
    {"from": "Rock", "to": "Boss Rush Monolith", "kind": "transmute"},
    {"from": "Astral Crate", "to": "Monolith Crate", "kind": "transmute", "bidirectional": True},
    {"from": "Brimstone Crate", "to": "Slag Crate", "kind": "transmute", "bidirectional": True},
    {"from": "Hydrothermal Crate", "to": "Sulphurous Crate", "kind": "transmute", "bidirectional": True},
    {"from": "Sulphuric Treasure", "to": "Abyssal Treasure", "kind": "transmute", "bidirectional": True},
    {"from": "Shattered Community", "to": "The Community", "kind": "transmute", "note": "Exhume revert"},
    {"from": "Metastasis", "to": "Void Eater Marionette", "kind": "transmute", "note": "Exhume revert"},
    {"from": "Rancor", "to": "Burning Sea", "kind": "transmute", "note": "Exhume revert"},
    {"from": "Cinders of Lament", "to": "Entropy's Vigil", "kind": "transmute", "note": "Exhume revert"},
    {"from": "Gruesome Eminence", "to": "Ghastly Visage", "kind": "transmute", "note": "Exhume revert"},
    {"from": "Stress Pills", "to": "Heart of Darkness", "kind": "transmute", "bidirectional": True},
    {"from": "Vital Jelly", "to": "Cleansing Jelly", "kind": "transmute", "bidirectional": True},
    {"from": "DPS Meter", "to": "Lifeform Analyzer", "kind": "transmute"},
    {"from": "Lifeform Analyzer", "to": "Stopwatch", "kind": "transmute"},
    {"from": "Stopwatch", "to": "DPS Meter", "kind": "transmute"},
    {"from": "Acidwood / Astral Monolith / Driftwood", "to": "Wood", "kind": "transmute"},
    {"from": "Calamity Torches (11)", "to": "Aether Torch", "kind": "transmute"},
    {"from": "Rod of Discord", "to": "Rod of Harmony", "kind": "transmute", "lock": "Post-SCal + Exo Mechs"},
]

SHIMMER_DECRAFT_EXCEPTIONS: dict[str, list[str]] = {
    "progressionLocks": [
        "Tesla's Amulet (post-Hive Mind / Perforators)",
        "Bloody Worm Food (post-Perforators)",
        "Teratoma (post-Hive Mind)",
        "Photosynthesis Potion (Hardmode)",
        "Ashen Altar / Ashen Basin (post-1 Mech Boss)",
        "Plagued Containment Brick (post-Golem)",
        "Profaned Soul Crystal (post-SCal + Exo Mechs)",
        "Rod of Discord → Rod of Harmony (post-SCal + Exo Mechs, NOT Moon Lord)",
    ],
    "blockedItems": [
        "Aglet", "Hermes Boots", "Lava Charm", "Cobalt Shield", "Muramasa",
        "Starfury", "Slime Staff", "Finch Staff", "Water Bolt", "Shiny Red Balloon",
        "Blood Orb", "Bloody Tear", "Omega Healing Potion", "Supreme Healing Potion",
        "Supreme Mana Potion", "Any Tombstone",
    ],
}

ORE_LADDER_23: list[str] = [
    "Auric Ore",
    "Uelibloom Ore",
    "Exodium Cluster",
    "Luminite",
    "Scoria Ore",
    "Perennial Ore",
    "Chlorophyte Ore",
    "Hallowed Ore",
    "Titanium Ore",
    "Adamantite Ore",
    "Orichalcum Ore",
    "Mythril Ore",
    "Palladium Ore",
    "Cobalt Ore",
    "Aerialite Ore",
    "Platinum Ore",
    "Gold Ore",
    "Tungsten Ore",
    "Silver Ore",
    "Lead Ore",
    "Iron Ore",
    "Tin Ore",
    "Copper Ore",
]

# ---------------------------------------------------------------------------
# 6. CALAMITY_MOBILITY — 10 wings + 6 flight accs + 1 armor glide, 2 hooks, 10 mounts, 26 vanilla wing updates
# ---------------------------------------------------------------------------

CALAMITY_MOBILITY: dict = {
    "wings": [
        {"name": "Snow Ruffian armor", "mod": "calamity", "kind": "Armor", "tier": "Pre-HM", "hm": 0, "time": 0, "height": 0, "hSpeed": "+0%", "hover": 0, "r": 1, "src": "45 Boreal Wood + 15 Silk + 4 Flinx Fur @ Anvil", "special": "Glide + fall damage immunity"},
        {"name": "Skyline Wings", "mod": "calamity", "kind": "Wing", "tier": "Pre-HM", "hm": 0, "time": 1.33, "height": 60.5, "hSpeed": "+0%", "hover": 0, "r": 3, "src": "10 Aerialite Bar + 5 Feather @ Iron Anvil", "special": "Only Pre-HM crafted Calamity wings"},
        {"name": "Soul of Cryogen", "mod": "calamity", "kind": "Flight Acc", "tier": "Hardmode", "hm": 1, "time": 2.67, "height": 111, "hSpeed": "+0%", "hover": 0, "r": 5, "src": "Cryogen drop", "special": "Rains icicles underneath while flying"},
        {"name": "Starlight Wings", "mod": "calamity", "kind": "Wing", "tier": "Hardmode", "hm": 1, "time": 2.83, "height": 117.5, "hSpeed": "+50%", "hover": 0, "r": 5, "src": "20 Soul of Flight + 10 Cryonic Bar @ Mythril Anvil", "special": ""},
        {"name": "MOAB", "mod": "calamity", "kind": "Flight Acc", "tier": "Hardmode", "hm": 1, "time": 1.25, "height": 159, "hSpeed": "+0%", "hover": 0, "r": 6, "src": "Frog Leg + Bundle of Horseshoe Balloons + Jetpack + 1 each Mech Soul @ Mythril Anvil", "special": "Quad jump, auto-jump, +32% jump speed/height"},
        {"name": "Aureate Booster", "mod": "calamity", "kind": "Wing", "tier": "Hardmode", "hm": 1, "time": 2.0, "height": 128.5, "hSpeed": "+50%", "hover": 0, "r": 7, "src": "20 Soul of Flight + 10 Perennial Bar @ Mythril Anvil", "special": "Quicker ascent with Up"},
        {"name": "Hadarian Wings", "mod": "calamity", "kind": "Wing", "tier": "Hardmode", "hm": 1, "time": 1.8, "height": 100, "hSpeed": "+100%", "hover": 1, "r": 7, "src": "Hadarian drop (post-Astrum Aureus)", "special": "Down+Jump hover (2× flight duration)"},
        {"name": "Hadal Mantle", "mod": "calamity", "kind": "Wing", "tier": "Hardmode", "hm": 1, "time": 2.17, "height": 108.5, "hSpeed": "+100%", "hover": 0, "r": 8, "src": "20 Soul of Flight + 10 Scoria Bar @ Mythril Anvil", "special": ""},
        {"name": "Exodus Wings", "mod": "calamity", "kind": "Wing", "tier": "Post-ML", "hm": 2, "time": 3.0, "height": 222.5, "hSpeed": "+150%", "hover": 0, "r": 10, "src": "20 Soul of Flight + 14 Meld Blob + 10 Luminite Bar @ Ancient Manipulator", "special": "Permanent Empyrean Wrath w/ Empyrean armor"},
        {"name": "Moon Walkers", "mod": "calamity", "kind": "Boots+Flight", "tier": "Post-ML", "hm": 2, "time": 2.67, "height": 170.5, "hSpeed": "+160%", "hover": 0, "r": 10, "runSpeed": "+24%", "src": "Angel Treads + 20 Soul of Flight + 10 Luminite Bar @ Ancient Manipulator", "special": "+24% run accel, lava/Burning/On Fire immun, ice/liquid run"},
        {"name": "Tarragon Wings", "mod": "calamity", "kind": "Wing", "tier": "Post-ML", "hm": 2, "time": 4.5, "height": 335.5, "hSpeed": "+150%", "hover": 0, "r": 12, "src": "20 Soul of Flight + 10 Uelibloom Bar @ Mythril Anvil", "special": ""},
        {"name": "Elysian Wings", "mod": "calamity", "kind": "Wing", "tier": "Post-ML", "hm": 2, "time": 4.0, "height": 305.5, "hSpeed": "+200%", "hover": 0, "r": 12, "src": "Providence drop", "special": ""},
        {"name": "Void Striders", "mod": "calamity", "kind": "Boots+Flight", "tier": "Post-ML", "hm": 2, "time": 3.33, "height": 229.5, "hSpeed": "+170%", "hover": 0, "r": 13, "runSpeed": "+36%", "src": "Moon Walkers + 3 Armored Shell + 3 Twisting Nether + 3 Dark Plasma @ Ancient Manipulator", "special": "+36% run accel, lava/fire immunity"},
        {"name": "Silva Wings", "mod": "calamity", "kind": "Wing", "tier": "Post-ML", "hm": 2, "time": 4.5, "height": 359.5, "hSpeed": "+180%", "hover": 0, "r": 14, "src": "20 Soul of Flight + 45 Planty Mush + 10 Effulgent Feather + 3 Ascendant Spirit Essence @ Cosmic Anvil", "special": ""},
        {"name": "Seraph Tracers", "mod": "calamity", "kind": "Boots+Flight", "tier": "Endgame", "hm": 2, "time": 4.17, "height": 308, "hSpeed": "+180%", "hover": 0, "r": 15, "runSpeed": "+50%", "src": "Void Striders + 5 Auric Bar + 3 Ascendant Spirit Essence @ Cosmic Anvil", "special": "+50% run accel, lava/fire + Astral/Auric Ore dmg immunity"},
        {"name": "Wings of Rebirth", "mod": "calamity", "kind": "Wing", "tier": "Endgame", "hm": 2, "time": 6.0, "height": 490.5, "hSpeed": "+190%", "hover": 0, "r": 15, "src": "Yharon, Dragon of Rebirth drop", "special": "Longest flight time & height (formerly Drew's Wings)"},
        {"name": "Tired Tail", "mod": "calamity", "kind": "Flight Acc", "tier": "Endgame", "hm": 2, "time": 3.5, "height": 0, "hSpeed": "—", "hover": 1, "r": 16, "src": "3 Armored Shell + 1 Sapphire @ Demon Altar", "special": "Toggle hover w/ Down; Up = +50% vert speed (1.5× drain)"},
    ],
    "hooks": [
        {"name": "Serpent's Bite", "mod": "calamity", "tier": "Hardmode", "hm": 1, "reach": 28.125, "vel": 18, "hooks": 2, "mode": "Simultaneous", "r": 4, "sell": "2g 40s", "special": "Fishing in Sunken Sea (HM); fires 3× rapidly"},
        {"name": "Bobbit Hook", "mod": "calamity", "tier": "Post-ML", "hm": 2, "reach": 40, "vel": 25, "hooks": 1, "mode": "Individual", "r": 13, "sell": "26g", "special": "Bobbit Worm post-Polterghast (33.33%); fires 2× rapidly"},
    ],
    "mounts": [
        {"name": "Marnite Architect armor", "mount": "Marnite Lift", "mod": "calamity", "tier": "Pre-HM", "hm": 0, "speed": 10, "height": 9, "flight": "Infinite", "special": "Armor set bonus; low speed, 9-tile vertical cap"},
        {"name": "Onyx Excavator Key", "mount": "Onyx Excavator", "mod": "calamity", "tier": "Pre-HM", "hm": 0, "speed": 23, "height": 2, "flight": "—", "special": "Cavern Bio-center Lab; mines terrain, ramming deals summon dmg"},
        {"name": "Tundra Leash", "mount": "Rimehound", "mod": "calamity", "tier": "Pre-HM", "hm": 0, "speed": 38, "height": 20, "flight": "—", "special": "Rimehound drop; 38 H / 41 V mph, ramming deals summon dmg"},
        {"name": "Suspicious Looking Jelly Bean", "mount": "Squishy Bean", "mod": "calamity", "tier": "Hardmode", "hm": 1, "speed": 40, "height": 110, "flight": "—", "special": "Astrum Aureus drop; 40 H / 102 V mph, high jump / fast fall"},
        {"name": "Brimrose", "mount": "Brimrose", "mod": "calamity", "tier": "Post-ML", "hm": 2, "speed": 62, "height": "Infinite", "flight": "Infinite", "special": "10 Unholy Core + 20 Bloodstone @ Mythril Anvil; infinite flight + float"},
        {"name": "Folly Feed", "mount": "Bumbledoge", "mod": "calamity", "tier": "Post-ML", "hm": 2, "speed": 72, "height": 234, "flight": "10s", "special": "Dragonfolly drop; auto-fires at foes, Down+Jump hover"},
        {"name": "The Cart of Gods", "mount": "Devourer Cart", "mod": "calamity", "tier": "Post-ML", "hm": 2, "speed": 112, "height": 7, "flight": "—", "special": "10 Cosmilite Bar + 1 Ascendant Spirit Essence + 60 Wire @ Cosmic Anvil; minecart tracks, 18 segments"},
        {"name": "Gaze of Crysthamyr", "mount": "Shadow Dragon", "mod": "calamity", "tier": "Post-ML", "hm": 2, "speed": 51, "height": 1816, "flight": "12.5s", "special": "1 Dragon Egg + 10 Soul of Night + 10 Darksun Fragment + 25 Exodium Cluster @ Cosmic Anvil; hover + Up accel boost"},
        {"name": "Exo Armaments Kit", "mount": "Exo Tank", "mod": "calamity", "tier": "Endgame", "hm": 2, "speed": 115, "height": 36, "flight": "—", "special": "Exo Mechs (Rev/Master 25%); auto-shoots, ram summon dmg, hover"},
        {"name": "Exo Box", "mount": "Draedon's Gamer Chair", "mod": "calamity", "tier": "Endgame", "hm": 2, "speed": 61, "height": "Infinite", "flight": "Infinite", "special": "Exo Mechs drop; infinite flight, ultra-precise + Slow Down key"},
    ],
    "vanillaWingUpdates": {
        "Fledgling Wings": {"note": "Base Calamity +20% jump speed wing rule."},
        "Angel Wings": {"note": "Craftable at regular Iron/Lead Anvil; +10% horizontal speed."},
        "Demon Wings": {"note": "Craftable at regular Iron/Lead Anvil; +10% horizontal speed."},
        "Fairy Wings": {"note": "Craftable at regular Iron/Lead Anvil."},
        "Fin Wings": {"note": "Augmented flight time & horizontal accel in Calamity."},
        "Frozen Wings": {"note": "Augmented horizontal accel & speed in Calamity."},
        "Harpy Wings": {"note": "Augmented horizontal speed & flight time in Calamity."},
        "Leaf Wings": {"time": 2.83, "note": "Flight time 2.83s; +20% top horizontal speed, +100% horizontal accel."},
        "Bat Wings": {"time": 3.0, "note": "Flight time 3.0s; -10% top horizontal speed."},
        "Bee Wings": {"note": "Augmented vertical/horizontal acceleration in Calamity."},
        "Butterfly Wings": {"note": "Augmented horizontal accel & speed in Calamity."},
        "Flame Wings": {"time": 2.17, "note": "Flight time 2.17s; +10.67% top vertical speed, +20% vertical accel."},
        "Bone Wings": {"time": 4.0, "note": "Flight time 2.83s → 4s; -50% remaining flight on hit."},
        "Spectre Wings": {"note": "Augmented horizontal speed & accel in Calamity."},
        "Beetle Wings": {"time": 3.5, "note": "Flight time 2.83s → 3.5s in Calamity."},
        "Festive Wings": {"note": "Drops flight-restoring ornaments."},
        "Tattered Fairy Wings": {"time": 5.0, "note": "Flight time 3s → 5s; spawns flight-draining fairy dust."},
        "Betsy's Wings": {"note": "Augmented hover speed & vertical accel in Calamity."},
        "Empress Wings": {"time": 2.0, "note": "Flight time 2.5s → 2.0s; drop rate raised to 25% / 33.33%."},
        "Fishron Wings": {"note": "Drop rate raised to 25% / 33.33%."},
        "Celestial Starboard": {"note": "Nerfed: -38.89% horizontal accel, -25% hover speed/accel."},
        "Solar Wings": {"note": "Calamity Lunar wing (20 Souls recipe) + Solar Flare armor synergy."},
        "Nebula Mantle": {"note": "Calamity Lunar wing (20 Souls recipe) + Nebula armor synergy."},
        "Vortex Booster": {"note": "Calamity Lunar wing (20 Souls recipe) + Vortex armor synergy."},
        "Stardust Wings": {"note": "Calamity Lunar wing (20 Souls recipe) + Stardust armor synergy."},
    },
}

# ---------------------------------------------------------------------------
# 7. PERMANENT_UPGRADES — All 15 Calamity Permanent Power-Ups
# ---------------------------------------------------------------------------

PERMANENT_UPGRADES: list[dict] = [
    {"name": "Sanguine Tangerine", "category": "HP", "effect": "+25 max HP (post-Mechs)", "station": "Mythril/Orichalcum Anvil", "source": "1 Life Fruit + 10 Blood Orb + 5 each Mech Soul", "legacy": "Blood Orange"},
    {"name": "Miracle Fruit", "category": "HP", "effect": "+25 max HP (post-Golem)", "station": "Mythril/Orichalcum Anvil", "source": "1 Life Fruit + 5 Life Alloy + 12 Living Shard"},
    {"name": "Tainted Cloudberry", "category": "HP", "effect": "+25 max HP (post-Providence)", "station": "Mythril/Orichalcum Anvil", "source": "1 Life Fruit + 10 Uelibloom Bar + 8 Divine Geode", "legacy": "Elderberry"},
    {"name": "Sacred Strawberry", "category": "HP", "effect": "+25 max HP (post-Yharon; total 600 HP)", "station": "Cosmic Anvil", "source": "1 Life Fruit + 5 Yharon Soul Fragment + 1 Ascendant Spirit Essence", "legacy": "Dragonfruit"},
    {"name": "Enchanted Starfish", "category": "Mana", "effect": "+20 max Mana (up to 200 cap, alt to Mana Crystal)", "station": "—", "source": "10% Surface fishing at night"},
    {"name": "Comet Shard", "category": "Mana", "effect": "+60 max Mana (Hardmode)", "station": "Iron/Lead Anvil", "source": "10 Meteorite Bar + 10 Fallen Star + 50 Starblight Soot"},
    {"name": "Ethereal Core", "category": "Mana", "effect": "+60 max Mana (post-Cultist/Deus)", "station": "Ancient Manipulator", "source": "10 Astral Bar + 20 Nebula Fragment + 20 Fallen Star"},
    {"name": "Phantom Heart", "category": "Mana", "effect": "+60 max Mana (post-Polterghast; total 380 base Mana)", "station": "Mythril/Orichalcum Anvil", "source": "5 Ruinous Soul + 25 Necroplasm"},
    {"name": "Mushroom Plasma Root", "category": "Rage", "effect": "+1s Rage Mode duration", "station": "—", "source": "Crabulon (Revengeance / Death only)"},
    {"name": "Infernal Blood", "category": "Rage", "effect": "+1s Rage Mode duration", "station": "—", "source": "Ravager (Revengeance / Death only)"},
    {"name": "Red Lightning Container", "category": "Rage", "effect": "+1s Rage Mode duration", "station": "—", "source": "Dragonfolly (Revengeance / Death only)"},
    {"name": "Electrolyte Gel Pack", "category": "Adrenaline", "effect": "+20% Adrenaline dmg, +5% DR", "station": "—", "source": "The Slime God (Revengeance / Death only)"},
    {"name": "Starlight Fuel Cell", "category": "Adrenaline", "effect": "+20% Adrenaline dmg, +5% DR", "station": "—", "source": "Astrum Aureus (Revengeance / Death only)"},
    {"name": "Ectoheart", "category": "Adrenaline", "effect": "+20% Adrenaline dmg, +5% DR", "station": "—", "source": "Polterghast (Revengeance / Death only)"},
    {"name": "Celestial Onion", "category": "Slot", "effect": "+1 permanent accessory slot (6th Classic / 7th Expert+)", "station": "—", "source": "Moon Lord"},
]

# ---------------------------------------------------------------------------
# 8. LORE_ITEMS — All 54 Pure Lore Item Names (ZERO buffs in v2.2.4)
# ---------------------------------------------------------------------------

LORE_ITEMS: list[str] = [
    # Pre-Hardmode (16)
    "Awakening (Lore)",
    "King Slime (Lore)",
    "Desert Scourge (Lore)",
    "The Eye of Cthulhu (Lore)",
    "Crabulon (Lore)",
    "The Crimson (Lore)",
    "The Corruption (Lore)",
    "The Brain of Cthulhu (Lore)",
    "The Eater of Worlds (Lore)",
    "The Perforators and Their Hive (Lore)",
    "The Hive Mind (Lore)",
    "Queen Bee (Lore)",
    "Skeletron (Lore)",
    "The Slime God (Lore)",
    "The Underworld (Lore)",
    "The Wall of Flesh (Lore)",
    # Hardmode (25)
    "Blood Moon (Lore)",
    "Queen Slime (Lore)",
    "The Archmage (Lore)",
    "The Mechanical Trio (Lore)",
    "The Twins (Lore)",
    "Sulphur Sea (Lore)",
    "Aquatic Scourge (Lore)",
    "The Destroyer (Lore)",
    "Azafure (Lore)",
    "Brimstone Elemental (Lore)",
    "Skeletron Prime (Lore)",
    "Calamitas Clone (Lore)",
    "Plantera (Lore)",
    "The Abyss (Lore)",
    "Leviathan and Anahita (Lore)",
    "Astrum Aureus (Lore)",
    "Golem (Lore)",
    "Plaguebringer Goliath (Lore)",
    "Empress of Light (Lore)",
    "Duke Fishron (Lore)",
    "The Ravager (Lore)",
    "Prelude (Lore)",
    "Astral Infection (Lore)",
    "Astrum Deus (Lore)",
    "Requiem (Lore)",
    # Post-Moon Lord (13)
    "The Profaned Guardians (Lore)",
    "Dragonfolly (Lore)",
    "Providence, the Profaned Goddess (Lore)",
    "Ceaseless Void (Lore)",
    "Storm Weaver (Lore)",
    "Signus (Lore)",
    "Polterghast (Lore)",
    "The Old Duke (Lore)",
    "The Devourer of Gods (Lore)",
    "Yharon, Resplendent Phoenix (Lore)",
    "The Exo Mechanical Trio (Lore)",
    "Calamitas (Lore)",
    "Cynosure (Lore)",
]

# ---------------------------------------------------------------------------
# 9. SPECIAL_ACQUISITION_FALLBACKS — All 10 categories from Spec 02 §8.2
# ---------------------------------------------------------------------------

SPECIAL_ACQUISITION_FALLBACKS: dict[str, dict] = {
    "biomeShrines": {
        "template": "Found in a dedicated Calamity Biome Shrine chest.",
        "items": {
            "Trinket of Chi": "Found in the Surface/Underground Shrine's Bamboo Chest.",
            "Luxor's Gift": "Found in the Underground Desert Shrine's Sandstone Chest (also holds Desert Key).",
            "Frozen Cube": "Found in the Snow/Ice Shrine's Frozen Chest (also holds Frozen Key).",
            "Gladiator's Locket": "Found in the Marble Cave Shrine's Marble Chest.",
            "Unstable Granite Core": "Found in the Granite Cave Shrine's Granite Chest.",
            "Fungal Symbiote": "Found in the Glowing Mushroom Shrine's Mushroom Chest (also holds 3 Truffle Worms).",
            "Crimson Effigy": "Found in the Crimson Shrine's Flesh Chest (also holds Crimson Key).",
            "Corruption Effigy": "Found in the Corruption Shrine's Lesion Chest (also holds Corruption Key).",
            "Terminus": "Found in the Abyss Layer 4 Shrine's Void Chest.",
            "Roxcalibur": "Found placed in stone inside the Cavern Roxcalibur Shrine above The Underworld.",
        },
    },
    "arsenalLabs": {
        "template": "Found in a Draedon Arsenal Lab (Security Chest or terrain); locate with the matching Seeking Mechanism.",
        "items": {
            "Murasama": "Found in the Underworld Bio-center Lab Security Chest (usable after defeating The Devourer of Gods).",
            "Onyx Excavator Key": "Obtained from the breakable Onyx Excavator in the Cavern Bio-center Lab (Onyx Seeking Mechanism).",
            "Prototype Plasma Drive": "Found in the Space Bio-center Lab (Yellow Seeking Mechanism).",
            "Schematic (Sunken Sea)": "Found in the Sunken Sea Bio-center Lab (Cyan Seeking Mechanism).",
            "Encrypted Schematic (Planetoid)": "Found in the Space Bio-center Lab (Yellow Seeking Mechanism); decrypt for 500 Power Cells.",
            "Encrypted Schematic (Jungle)": "Found in the Jungle Bio-center Lab (Green Seeking Mechanism); decrypt for 950 Power Cells.",
            "Encrypted Schematic (Underworld)": "Found in the Underworld Bio-center Lab (Red Seeking Mechanism); decrypt for 1,750 Power Cells.",
            "Encrypted Schematic (Ice)": "Found in the Ice Bio-center Lab (White Seeking Mechanism); decrypt for 5,000 Power Cells.",
            "Power Cell Factory": "Looted/mined in Arsenal Labs (Abandoned Workshops & Bio-center Labs).",
            "Charging Station": "Looted/mined in Arsenal Labs (Abandoned Research Facilities & Bio-center Labs).",
            "Suspicious Scrap": "Found in Arsenal Labs (Abandoned Workshops & Research Facilities).",
        },
    },
    "abyssChests": {
        "template": "Found in Ancient Treasure Chests (Abyss Layer 2, post-Skeletron) / Void Chest (Abyss Layer 4 Shrine).",
        "layer2Items": [
            "Archerfish", "Anechoic Plating", "Ball O' Fugu", "Black Anurian",
            "Depths Charm", "Herring Staff", "Iron Boots", "Lionfish",
            "Strange Orb", "Torrential Tear",
        ],
        "layer4Items": ["Terminus", "Abyss Shocker", "Depth Crusher", "Ink Bomb"],
    },
    "bloodOrbAlchemy": {
        "template": "Also brewable with Blood Orbs @ Alchemy Table.",
        "note": "Collapse redundant Blood Orb alternate recipes behind a badge so herb and Blood Orb recipes both remain visible.",
    },
    "enchantmentsAndExhume": {
        "template": "Exhumed by the Brimstone Witch (post-Supreme Witch, Calamitas; max cost 10p before discounts).",
        "exhumePairs": {
            "Rancor": "Burning Sea",
            "Shattered Community": "The Community",
            "Cinders of Lament": "Entropy's Vigil",
            "Gruesome Eminence": "Ghastly Visage",
            "Metastasis": "Void Eater Marionette",
        },
    },
    "banditShop": {
        "template": "Sold by the Bandit (post-Skeletron, requires 1+ Platinum carried once).",
        "items": [
            "Cinquedea", "Glaive", "Old Die", "Tiger Climbing Gear", "IV Drip on the Rocks",
            "Bear's Eye", "Thief's Dime", "Momentum Capacitor", "Deep Wounder",
            "Glove of Precision", "Glove of Recklessness", "Ethereal Extorter",
            "Celestial Reaper", "Venerated Locket", "Dragon Scales",
        ],
    },
    "planetoidsAndEvilIsland": {
        "template": "Generated on Planetoids in Space / opposite-evil Biome Chest on Space Evil Island.",
        "items": {
            "Exodium Cluster": "Generated on Exodium Planetoids in Space post-Moon Lord (225% pickaxe).",
        },
    },
    "permanentUpgrades": {
        "template": "Permanent player stat upgrade (crafted or dropped in Revengeance/Death Mode).",
        "items": [u["name"] for u in PERMANENT_UPGRADES],
    },
    "loreItems": {
        "template": "Dropped on first kill of its corresponding boss (also craftable from its Trophy). Pure lore — no buffs.",
        "items": LORE_ITEMS,
    },
    "nonConsumableSummons": {
        "template": "Not consumed on use.",
        "items": [
            "Desert Medallion", "Decapodita Sprout", "Teratoma", "Bloody Worm Food",
            "Overloaded Sludge", "Cryo Key", "Seafood", "Charred Idol",
            "Eye of Desolation", "Naiad's Warhorn", "Astral Chunk", "Abombination",
            "Death Whistle", "Starcore", "Profaned Shard", "Exotic Pheromones",
            "Profaned Core", "Mark of Providence", "Necroplasmic Beacon",
            "Cosmic Worm", "Blessed Phoenix Egg", "Ceremonial Urn",
            "Slime Crown", "Suspicious Looking Eye", "Worm Food", "Bloody Spine",
            "Abeemination", "Deer Thing", "Gelatin Crystal", "Mechanical Eye",
            "Mechanical Worm", "Mechanical Skull", "Celestial Sigil", "Portabulb",
        ],
    },
}

# ---------------------------------------------------------------------------
# 10. ITEM_ALIASES — Renamed v2.2.4 legacy names → current v2.2.4 names
# ---------------------------------------------------------------------------

ITEM_ALIASES: dict[str, str] = {
    "Blood Orange": "Sanguine Tangerine",
    "Elderberry": "Tainted Cloudberry",
    "Dragonfruit": "Sacred Strawberry",
    "Celestial Tracers": "Moon Walkers",
    "Elysian Tracers": "Void Striders",
    "Drew's Wings": "Wings of Rebirth",
    "Rune of Kos": "Mark of Providence",
    "Fabsol's Vodka": "Purple Haze",
    "Supreme Alchemist, Cirrus": "Supreme Ultramage, Permafrost",
    "The Dragonfolly": "Dragonfolly",
    "Signus, Envoy of the Devourer": "Signus",
}

# ---------------------------------------------------------------------------
# 11. HISTORICAL_BLACKLIST — Removed/historical items, NPCs, stations & enemies
# ---------------------------------------------------------------------------

HISTORICAL_BLACKLIST: set[str] = {
    "Particle Accelerator",
    "Bloodstone Core",
    "Tenebris",
    "Meld Construct",
    "Enchanted Metal",
    "Core of Sunlight",
    "Core of Eleum",
    "Core of Havoc",
    "Galactica Singularity",
    "Auric Soul",
    "Crystallite",
    "Trapper Bulb",
    "Chaos Serpent Shard",
    "Energy Orb",
    "Ancient Feather",
    "Ectoblood",
    "Armored Digger",
    "Drunk Princess",
    "Cirrus",
    "Supreme Alchemist, Cirrus",
    "Yharim's Stimulants",
    "Cadance Potion",
    "Triumph Potion",
    "Shattering Potion",
    "Cadance",
    "Triumph",
    "Shattering",
    "Quiet",
    "Cloaked",
    "Camouflaged",
    "Profaned Garden",
    "Workshop",
}

# ---------------------------------------------------------------------------
# 12. VANITY_CUSTOM_COLORS — 22 Unique Vanity Item Hex / Gradient Values
# ---------------------------------------------------------------------------

VANITY_CUSTOM_COLORS: dict[str, str | list[str]] = {
    "Angelic Alliance": ["#FFC437", "#FFE76B", "#FFFEF3"],
    "Contagion": "#CF1175",
    "Crystyl Crusher": "#811D95",
    "The Dance of Light": ["#FF80FF", "#FFD9FF"],
    "Demonshade armor": ["#FF8416", "#DD5507"],
    "Draconic Destruction": ["#FF4500", "#8B0000"],
    "Earth": ["#FF6392", "#FFE45E", "#7FC8F8"],
    "Endogenesis": ["#83EFFF", "#2437E6"],
    "Eternity": ["#BCC0C1", "#9D64B7", "#F9A64D", "#FF69EA", "#43CCDB", "#F9F563", "#ECA8F7"],
    "Flamsteed Ring": ["#59E5FF", "#FFFFFF"],
    "Illustrious Knives": ["#9AFF97", "#E497FF"],
    "Nanoblack Reaper": ["#575757", "#57FFFF"],
    "Profaned Soul Crystal": ["#FFA600", "#19FA19"],
    "Red Sun": ["#CC5650", "#ED458D"],
    "Scarlet Devil": ["#BF2D47", "#B9BBFD"],
    "Shattered Community": ["#803E80", "#F569F5"],
    "Soma Prime": ["#FFFFFF", "#D1CC6F"],
    "Staff of Blushie": "#0000FF",
    "Svantechnical": "#DC143C",
    "Sylvestaff": "#F9C5FF",
    "Temporal Umbrella": ["#D200FF", "#FFF818"],
    "Triactis' True Paladinian Mage-Hammer of Might": "#E3E2B4",
}
