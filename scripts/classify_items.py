"""Deterministic 24-step item taxonomy classifier for CalamityDex (Pass 1).

Implements spec/taxonomy/00-OPTIMAL-CATEGORIZATION-STRATEGY.md §5.2 (Option B):
  - 12 canonical Level-1 `cat` keys
  - 102 live globally unique 3-char Level-2 `sub` slugs (plus `stb` quarantined
    if prune_stubs=False; pruned via WIKI_STUBS_LOWER by default -> 8,708 items)
  - Optional `mat: 1` (used in >= 1 recipe across all items/anyGroups)
  - Optional `ammo: 1` (dual-use non-ammo items evicted from `ammo`)
  - Optional `aCls` ("M" | "R" | "G" | "S" | "K") on class-specific accessories
  - 7 concrete item metadata fixes + 8 Gem/Mystic Robes dual `sets: [...]`
"""
from __future__ import annotations

import re
from typing import Any

CANONICAL_CATS: tuple[str, ...] = (
    "weapons",
    "armor",
    "accessories",
    "tools",
    "consumables",
    "ammo",
    "materials",
    "summons",
    "stations",
    "blocks",
    "vanity",
    "world",
)

# 102 live globally unique 3-char slugs (plus quarantined `stb` under `world`)
VALID_SUBS_BY_CAT: dict[str, tuple[str, ...]] = {
    "weapons": (
        # Melee (7)
        "swd", "spr", "yoy", "msp", "rng", "fla", "shr",
        # Ranged (7)
        "gun", "bow", "lnc", "dsp", "flm", "thr", "rep",
        # Magic (4)
        "mrl", "wnd", "tom", "mgn",
        # Summon (4)
        "mns", "snt", "whp", "ssp",
        # Rogue (6)
        "rms", "rsp", "rrg", "rbm", "rkn", "rsc",
        # Classless (1)
        "cls",
    ),
    "armor": ("hed", "bdy", "leg", "slo"),
    "accessories": ("cmb", "def", "mob", "wng", "aut", "div", "afh", "inf"),
    "tools": ("axe", "bld", "tut", "min", "ter", "tel", "hok", "tfh"),
    "consumables": ("fod", "ubf", "prm", "cbf", "alc", "hel", "vch", "flk"),
    "ammo": ("bul", "arr", "rkt", "asp", "flr", "drt"),
    "materials": ("pln", "drp", "ore", "bmt", "mfn", "sol", "gem", "tch"),
    "summons": ("pet", "bsm", "mnt", "mct", "lpt", "evn"),
    "stations": ("dec", "cor", "buf"),
    "blocks": ("frn", "lgt", "set", "blk", "wal", "bnr", "wir", "trp", "art"),
    "vanity": ("out", "mbx", "dye", "dev", "mno", "msk"),
    "world": ("crt", "nov", "bag", "lor", "qfs", "sed", "key"),
}

# Exact 53 wiki-index/overview stub pages (Pass 1.5 blacklist)
WIKI_STUBS_LOWER: frozenset[str] = frozenset({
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
})

INGREDIENT_ALIASES: dict[str, str] = {
    "Blue Jellyfish (bait)": "Blue Jellyfish",
    "Green Jellyfish (bait)": "Green Jellyfish",
    "Pink Jellyfish (bait)": "Pink Jellyfish",
}

CLASS_TO_ACLS: dict[str, str] = {
    "Melee": "M",
    "Ranged": "R",
    "Magic": "G",
    "Summon": "S",
    "Rogue": "K",
}

# ---------------------------------------------------------------------------
# Exact entity sets (mirrors Audits 01, 02, 03 & Spec 00 §5.2)
# ---------------------------------------------------------------------------

MONOLITHS_FILTERS: frozenset[str] = frozenset({
    "Aether Monolith",
    "Blood Moon Monolith",
    "CRT Monolith",
    "Nebula Monolith",
    "Retro Monolith",
    "Solar Monolith",
    "Stardust Monolith",
    "Void Monolith",
    "Vortex Monolith",
    "Film Projector",
    "Radio Thing",
    "Blue Distorted Monolith",
    "Boss Rush Monolith",
    "Frigid Monolith",
    "Purple Distorted Monolith",
    "Astral Projector",
    "Draconic Incense",
    "Exo Obelisk",
    "Monolith of the Accursed",
    "Plague Humidifier",
    "Moon Globe",
    "Tree Globe",
    "World Globe",
})

CORE_STATIONS: frozenset[str] = frozenset({
    # Vanilla / Modified / Calamity stations
    "Adamantite Forge",
    "Alchemy Flask",
    "Alchemy Table",
    "Altar of the Accursed",
    "Ancient Manipulator",
    "Ashen Altar",
    "Autohammer",
    "Blend-O-Matic",
    "Bone Welder",
    "Bookcase",
    "Cauldron",
    "Cooking Pot",
    "Cosmic Anvil",
    "Crystal Ball",
    "Decay Chamber",
    "Draedon's Forge",
    "Dye Vat",
    "Flesh Cloning Vat",
    "Furnace",
    "Glass Kiln",
    "Heavy Assembler",
    "Hellforge",
    "Honey Dispenser",
    "Ice Machine",
    "Imbuing Station",
    "Iron Anvil",
    "Keg",
    "Lead Anvil",
    "Lihzahrd Furnace",
    "Living Loom",
    "Loom",
    "Meat Grinder",
    "Mythril Anvil",
    "Orichalcum Anvil",
    "Plague Infuser",
    "Profaned Crucible",
    "Sawmill",
    "Sky Mill",
    "Solidifier",
    "Steampunk Boiler",
    "Teapot",
    "Tinkerer's Workshop",
    "Titanium Forge",
    "Void Condenser",
    "Work Bench",
    # Relocated from blocks / materials / summons / misc
    "Ancient Altar",
    "Astral Beacon",
    "Botanic Planter",
    "Charging Station",
    "Chlorophyte Extractinator",
    "Crimson Altar",
    "Defender's Forge",
    "Demon Altar",
    "Eternia Crystal Stand",
    "Eutrophic Shelf",
    "Extractinator",
    "Gluttony Blender",
    "Lihzahrd Altar",
    "Monolith Amalgam",
    "Power Cell Factory",
    "Replica Crimson Altar",
    "Replica Demon Altar",
    "Static Refiner",
    "The Codebreaker",
    "Wulfrum Labstation",
    # Codebreaker parts (6)
    "Advanced Display",
    "Auric Quantum Cooling Cell",
    "Codebreaker Base",
    "Decryption Computer",
    "Long Ranged Sensor Array",
    "Voltage Regulation System",
})

BUFF_STATIONS: frozenset[str] = frozenset({
    "Ammo Box",
    "Bast Statue",
    "Bewitching Table",
    "Garden Gnome",
    "Heart Lantern",
    "Peace Candle",
    "Shadow Candle",
    "Sharpening Station",
    "Slice of Cake",
    "Star in a Bottle",
    "Sunflower",
    "War Table",
    "Water Candle",
    # Calamity Special Candles (6)
    "Chaos Candle",
    "Resilient Candle",
    "Spiteful Candle",
    "Tranquility Candle",
    "Vigorous Candle",
    "Weightless Candle",
    # Effigies (3)
    "Corruption Effigy",
    "Crimson Effigy",
    "Effigy of Decay",
})

BOSS_SUMMONS_EXACT: frozenset[str] = frozenset({
    # Vanilla (14)
    "Slime Crown",
    "Suspicious Looking Eye",
    "Worm Food",
    "Bloody Spine",
    "Abeemination",
    "Deer Thing",
    "Gelatin Crystal",
    "Mechanical Eye",
    "Mechanical Worm",
    "Mechanical Skull",
    "Lihzahrd Power Cell",
    "Celestial Sigil",
    "Prismatic Lacewing",
    "Ocram's Razor",
    # Calamity (27)
    "Desert Medallion",
    "Decapodita Sprout",
    "Teratoma",
    "Bloody Worm Food",
    "Overloaded Sludge",
    "Cryo Key",
    "Charred Idol",
    "Seafood",
    "Eye of Desolation",
    "Astral Chunk",
    "Naiad's Warhorn",
    "Abombination",
    "Death Whistle",
    "Starcore",
    "Sandstorm's Core",
    "Exotic Pheromones",
    "Profaned Shard",
    "Profaned Core",
    "Mark of Providence",
    "Necroplasmic Beacon",
    "Cosmic Worm",
    "Blessed Phoenix Egg",
    "Ceremonial Urn",
    "Eidolon Tablet",
    "Portabulb",
    "Bloody Vein",
    "NO",
    # Hybrids (2)
    "Ashes of Calamity",
    "Titan Heart",
    # Dual-use boss worms evicted from ammo (2)
    "Truffle Worm",
    "Bloodworm",
})

EVENT_SUMMONS_EXACT: frozenset[str] = frozenset({
    "Goblin Battle Standard",
    "Pirate Map",
    "Snow Globe",
    "Pumpkin Moon Medallion",
    "Naughty Present",
    "Solar Tablet",
    "Bloody Tear",
    "Eternia Crystal",
    "Martian Distress Remote",
    "Arid Artifact",
    "Caustic Tear",
    "Torrential Tear",
    "Terminus",
})

GRAB_BAGS: frozenset[str] = frozenset({
    "Golden Lock Box",
    "Obsidian Lock Box",
    "Goodie Bag",
    "Herb Bag",
    "Oyster",
    "Geode",
    "Abyssal Treasure",
    "Sulphuric Treasure",
    "Starter Bag",
    "Stuffed Fish",
    "Glimmering Gemfish",
    "Gorecodile",
    "Present",
    "Party Present",
    "Pigronata",
    "Fish of Flight",
})

KEYS_EXACT: frozenset[str] = frozenset({
    "Golden Key",
    "Shadow Key",
    "Temple Key",
    "Corruption Key",
    "Crimson Key",
    "Hallowed Key",
    "Jungle Key",
    "Frozen Key",
    "Desert Key",
    "Key of Light",
    "Key of Night",
    "Chest Lock",
})

MINING_EXPLOSIVES: frozenset[str] = frozenset({
    "Bomb",
    "Bomb Fish",
    "Bouncy Bomb",
    "Bouncy Dynamite",
    "Dirt Bomb",
    "Dry Bomb",
    "Dynamite",
    "Freeze Bomb",
    "Honey Bomb",
    "Lava Bomb",
    "Power Bomb",
    "Scarab Bomb",
    "Skynamite",
    "Sticky Bomb",
    "Sticky Dirt Bomb",
    "Sticky Dynamite",
    "Sticky Power Bomb",
    "Wet Bomb",
})

BIOME_WATERS: frozenset[str] = frozenset({
    "Blood Water",
    "Holy Water",
    "Star Struck Water",
    "Unholy Water",
})

FIREWORKS: frozenset[str] = frozenset({
    "Blue Rocket",
    "Green Rocket",
    "Red Rocket",
    "Yellow Rocket",
})

PLACEABLE_WEAPONS: frozenset[str] = frozenset({
    "Bunny Cannon",
    "Cannon",
    "Land Mine",
    "Snowball Launcher",
})

INSTANT_PICKUPS: frozenset[str] = frozenset({
    "Heart",
    "Star",
    "Candy Apple",
    "Candy Cane",
    "Soul Cake",
    "Sugar Plum",
    "Mana Cloak Star",
})

VANILLA_BOSS_MASKS: frozenset[str] = frozenset({
    "King Slime Mask",
    "Eye of Cthulhu Mask",
    "Eater of Worlds Mask",
    "Brain of Cthulhu Mask",
    "Queen Bee Mask",
    "Skeletron Mask",
    "Deerclops Mask",
    "Wall of Flesh Mask",
    "Queen Slime Mask",
    "Destroyer Mask",
    "Twins Mask",
    "Skeletron Prime Mask",
    "Plantera Mask",
    "Golem Mask",
    "Duke Fishron Mask",
    "Empress of Light Mask",
    "Lunatic Cultist Mask",
    "Moon Lord Mask",
    "Dark Mage Mask",
    "Ogre Mask",
    "Betsy Mask",
})

# Weapon subtype canonical sets
VANILLA_YOYOS: frozenset[str] = frozenset({
    "Wooden Yoyo", "Rally", "Malaise", "Artery", "Amazon", "Code 1", "Valor",
    "Cascade", "Chik", "Format:C", "Hel-Fire", "Amarok", "Gradient", "Code 2",
    "Yelets", "Red's Throw", "Valkyrie Yoyo", "Kraken", "The Eye of Cthulhu",
    "Terrarian", "Hive-Five",
})

MELEE_SHORTSWORDS: frozenset[str] = frozenset({
    "Gladius", "Ruler", "Starlight", "Cosmic Shiv", "Galileo Gladius",
    "Lightspeed", "Sahara Slicers", "Submarine Shocker", "Coldheart Icicle",
})

MELEE_FLAILS: frozenset[str] = frozenset({
    "Mace", "Flaming Mace", "Ball O' Hurt", "Blue Moon", "Sunfury", "Dao of Pow",
    "Drippler Crippler", "Flairon", "Flairoon", "Anchor", "KO Cannon", "Golem Fist",
    "Ball O' Fugu", "Clam Crusher", "Crescent Moon", "Dragon Pow", "Solar Eruption",
    "Tumbleweed", "Urchin Mace", "Chain Knife", "Chain Guillotines", "Mourningstar",
    "Cosmic Discharge", "Nebulash", "Spine of Thanatos", "The Meatball", "Riptide Flail",
    "Yateveo Bloom", "Botanic Piercer",
})

MELEE_RANGS_HAMMERS: frozenset[str] = frozenset({
    "Wooden Boomerang", "Enchanted Boomerang", "Ice Boomerang", "Shroomerang",
    "Trimarang", "Flamarang", "Thorn Chakram", "Combat Wrench", "Bananarang",
    "Light Disc", "Fruitcake Chakram", "Bloody Machete", "Possessed Hatchet",
    "Paladin's Hammer", "Fallen Paladin's Hammer", "Galaxy Smasher",
    "Triactis' True Paladinian Mage-Hammer of Might", "Flying Knife",
    "Shadowflame Knife", "Vampire Knives", "Empyrean Knives", "Illustrious Knives",
    "Monstrous Knives", "Scourge of the Cosmos", "Insidious Impaler",
    "Sergeant United Shield", "Evil Smasher", "Seeking Scorcher", "Stellar Contempt",
    "Swordsplosion", "Pwnhammer", "Daybreak",
})

MELEE_SPEARS_EXTRA: frozenset[str] = frozenset({
    "Trident", "Spear", "Dark Lance", "Adamantite Glaive", "Cobalt Naginata",
    "Palladium Pike", "Mythril Halberd", "Orichalcum Partisan", "Titanium Trident",
    "Gungnir", "Chlorophyte Partisan", "Mushroom Spear", "North Pole", "Obsidian Swordfish",
    "Storm Spear", "Swordfish", "The Rotted Fork", "Ghastly Glaive", "Jousting Lance",
    "Hallowed Jousting Lance", "Shadow Jousting Lance", "Banshee Hook", "Greatsword of Blah",
    "Botanic Piercer", "Redtide Spear", "Amidias' Trident", "Yateveo Bloom",
    "Hellion Flower Spear", "Vortex Spear", "Nadir", "Stream Gouge", "Earthen Pike",
    "Gilded Proboscis", "Tenebreus Tides", "Violence", "Sausage Maker", "Vulcan Lance",
    "Starnight Lance", "Botanic Piercer", "Rift", "Brimlance", "Diseased Pike",
    "Goldplume Spear", "Tome of Fate", "Marnite Bayonet",
})

RANGED_REPEATERS: frozenset[str] = frozenset({
    "Cobalt Repeater", "Palladium Repeater", "Mythril Repeater", "Orichalcum Repeater",
    "Adamantite Repeater", "Titanium Repeater", "Hallowed Repeater", "Chlorophyte Shotbow",
    "Stake Launcher", "Vernal Bolter", "Arbalest",
})

RANGED_THROWN: frozenset[str] = frozenset({
    "Beenade", "Bone", "Bone Javelin", "Bone Throwing Knife", "Bouncy Grenade",
    "Frost Daggerfish", "Grenade", "Happy Grenade", "Javelin", "Molotov Cocktail",
    "Paper Airplane", "Poisoned Knife", "Rotten Egg", "Shuriken", "Spiky Ball",
    "Star Anise", "Sticky Grenade", "Throwing Knife", "White Paper Airplane",
})

RANGED_DARTS_SPEC: frozenset[str] = frozenset({
    "Blowpipe", "Blowgun", "Dart Pistol", "Dart Rifle", "Reed Blowgun", "Nail Gun",
    "Harpoon", "Piranha Gun", "Septic Skewer", "Coin Gun", "The Sevens Striker",
    "Snowball Cannon", "Paintball Gun", "Speed Blaster", "Buzzkill",
    "Superradiant Slaughterer", "Ale Tosser", "Pew-matic Horn", "Ace's High",
    "Storm Surge", "The Maelstrom", "Sea's Searing", "Polaris Parrotfish",
    "Toxikarp", "Wulfrum Blunderbuss", "Acorn Slingshot", "Flare Gun",
})

RANGED_LAUNCHERS_EXTRA: frozenset[str] = frozenset({
    "Rocket Launcher", "Grenade Launcher", "Proximity Mine Launcher", "Snowman Cannon",
    "Celebration", "Celebration Mk2", "Electrosphere Launcher", "Jack 'O Lantern Launcher",
    "Star Cannon", "Super Star Shooter", "Sandgun", "Sandblaster", "Norfleet",
    "Magnomaly Cannon", "Chicken Cannon", "Scorched Earth", "The Pack", "Handheld Tank",
    "Flak Toxicannon", "Flak Kraken", "Scorpio", "Leviatitan", "Starmada", "Starfleet",
    "Helstorm", "Stellar Cannon", "Aeries", "Brimstone Fury", "Cleansing Blaze",
    "Mineral Mortar", "Mortar", "P90", "SDFMG", "Soma Prime", "Voidragon", "Halibut Cannon",
    "Barracuda Gun", "Needler", "Seadragon", "Shellshooter", "Tactician's Trump Card",
    "Fungicide", "Shroomer", "Blissful Bombardier", "Megalodon", "Onyx Chain Blaster",
    "Universal Genesis", "Karasawa", "Slag Magnum", "Gilded Bow",
})

RANGED_FLAMETHROWERS_EXTRA: frozenset[str] = frozenset({
    "Flamethrower", "Elf Melter", "Photoviscerator", "Cleansing Blaze", "Dragon's Breath",
    "Blood Boiler", "Blight Spewer", "Aurora Blazer", "Shadethrower", "Meowthrower",
    "Halley's Inferno", "Havoc's Breath", "Pristine Fury", "Overloaded Blaster",
    "Spark Spreader", "Terra Flameburster", "Elemental Eruption", "Stygian Shield",
    "God's Bellows", "Void Vortex", "Brimstone Flameblaster", "Scorched Earth",
    "Pestilent Defiler", "Dead Sun's Wind",
})

SUMMON_SPECIAL: frozenset[str] = frozenset({
    "Ares' Exoskeleton",
    "Cnidarian",
    "Experimental Wulfrum Fusion Array",
    "Flamsteed Ring",
    "Lilies of Finality",
    "Temporal Umbrella",
    "Universe Splitter",
    "Void Concentration Staff",
})

ROGUE_SCYTHES: frozenset[str] = frozenset({
    "Celestial Reaper", "Celestus", "Ghoulish Gouger", "Grave Grimreaver",
    "Molten Amputator", "Nanoblack Reaper", "The Final Dawn", "The Old Reaper",
    "Valediction",
})

# Accessory role sets
ANKH_IMMUNITIES: frozenset[str] = frozenset({
    "Ankh Charm", "Ankh Shield", "Armor Bracing", "Armor Polish", "Adhesive Bandage",
    "Bezoar", "Blindfold", "Countercurse Mantra", "Fast Clock", "Hand Warmer",
    "Medicated Bandage", "Megaphone", "Nazar", "Pocket Mirror", "Reflective Shades",
    "The Plan", "Trifold Map", "Vitamins", "Asgard's Valor", "Asgardian Aegis",
    "Elysian Aegis",
})

DIVING_ACCESSORIES: frozenset[str] = frozenset({
    "Abyssal Diving Gear", "Abyssal Diving Suit", "Amidias' Pendant",
    "Anechoic Plating", "Aquatic Emblem", "Aquatic Heart", "Depths Charm",
    "Diving Gear", "Flipper", "Frog Flipper", "Frog Gear", "Jellyfish Diving Gear",
    "Jellyfish Necklace", "Lava Charm", "Lava Waders", "Magma Skull",
    "Molten Charm", "Molten Skull Rose", "Neptune's Shell", "Obsidian Rose",
    "Obsidian Shield", "Obsidian Skull", "Obsidian Skull Rose", "Obsidian Water Walking Boots",
    "Ocean Crest", "Inner Tube", "Water Walking Boots", "Arctic Diving Gear",
    "Giant Shell", "Lumenous Amulet", "Moon Shell", "Celestial Shell",
    "Abyssal Mirror",
})

# Ammo sets
SOLUTIONS_SET: frozenset[str] = frozenset({
    "Green Solution", "Blue Solution", "Purple Solution", "Red Solution",
    "Dark Blue Solution", "Brown Solution", "White Solution", "Yellow Solution",
    "Astral Solution",
})

COINS_SET: frozenset[str] = frozenset({
    "Copper Coin", "Silver Coin", "Gold Coin", "Platinum Coin",
})

BAIT_EXACT: frozenset[str] = frozenset({
    "Apprentice Bait", "Journeyman Bait", "Master Bait", "Grand Marquis Bait",
    "Rage Bait", "Truffle Worm", "Bloodworm",
})

# Consumables sets
ALCOHOLS_EXTRA: frozenset[str] = frozenset({
    "Sake", "Ale",
    "Bacon Oil", "Bloody Mary", "Caribbean Rum", "Cinnamon Roll", "Everclear",
    "Evergreen Gin", "Fireball", "Grape Beer", "Manhattan", "Margarita",
    "Moonshine", "Moscow Mule", "Old Fashioned", "Purple Haze", "Red Wine",
    "Rum", "Screwdriver", "Star Beam Rye", "Tequila", "Tequila Sunrise",
    "Vodka", "Whiskey", "White Wine",
})

HEALING_MANA_EXACT: frozenset[str] = frozenset({
    "Lesser Healing Potion", "Healing Potion", "Greater Healing Potion",
    "Super Healing Potion", "Supreme Healing Potion", "Omega Healing Potion",
    "Restoration Potion", "Lesser Restoration Potion", "Strange Brew",
    "Bottled Honey", "Eggnog", "Honeyfin", "Jungle Juice", "Bloodfin",
    "The Concoction",
    "Lesser Mana Potion", "Mana Potion", "Greater Mana Potion",
    "Super Mana Potion", "Supreme Mana Potion",
})

RECALL_UTILITY_POTIONS: frozenset[str] = frozenset({
    "Recall Potion", "Potion of Return", "Teleportation Potion", "Wormhole Potion",
    "The Elixir", "Spelunker Potion", "Dangersense Potion", "Hunter Potion",
    "Biome Sight Potion", "Shine Potion", "Night Owl Potion", "Mining Potion",
    "Builder Potion", "Fishing Potion", "Sonar Potion", "Crate Potion",
    "Gills Potion", "Flipper Potion", "Water Walking Potion", "Obsidian Skin Potion",
    "Invisibility Potion", "Battle Potion", "Calming Potion", "Zen Potion",
    "Zerg Potion", "Lesser Luck Potion", "Luck Potion", "Greater Luck Potion",
    "Ammo Reservation Potion", "Anechoic Coating", "Ceaseless Hunger Potion",
    "Potion of Omniscience", "Sulphurskin Potion",
})

COMBAT_POTIONS: frozenset[str] = frozenset({
    "Ironskin Potion", "Regeneration Potion", "Swiftness Potion", "Endurance Potion",
    "Lifeforce Potion", "Rage Potion", "Wrath Potion", "Archery Potion",
    "Magic Power Potion", "Mana Regeneration Potion", "Summoning Potion",
    "Inferno Potion", "Thorns Potion", "Titan Potion", "Warmth Potion",
    "Heartreach Potion", "Featherfall Potion", "Gravitation Potion",
    "Gravity Normalizer Potion", "Bounding Potion", "Calcium Potion",
    "Photosynthesis Potion", "Shadow Potion", "Soaring Potion",
    "Astral Injection", "Aureus Cell", "Yharim's Stimulants", "Cadance Potion",
    "Triumph Potion", "Shattering Potion",
})

# Materials sets
TECH_MATERIALS: frozenset[str] = frozenset({
    "Wulfrum Metal Scrap", "Mysterious Circuitry", "Dubious Plating",
    "Draedon Power Cell", "Energy Core", "Exo Prism", "Lab Seeking Mechanism",
    "Prototype Plasma Drive",
})

SOULS_ESSENCES: frozenset[str] = frozenset({
    "Soul of Light", "Soul of Night", "Soul of Flight", "Soul of Might",
    "Soul of Sight", "Soul of Fright", "Solar Fragment", "Vortex Fragment",
    "Nebula Fragment", "Stardust Fragment", "Solar Tablet Fragment", "Ectoplasm",
    "Forbidden Fragment", "Essence of Sunlight", "Essence of Eleum",
    "Essence of Havoc", "Unholy Essence", "Meld Blob", "Necroplasm",
    "Ruinous Soul", "Nightmare Fuel", "Endothermic Energy", "Darksun Fragment",
    "Ascendant Spirit Essence", "Yharon Soul Fragment",
})

BOSS_MATS: frozenset[str] = frozenset({
    "Shadow Scale", "Tissue Sample", "Luminite", "Beetle Husk", "Turtle Shell",
    "Living Shard", "Broken Hero Sword", "Frost Core", "Dark Shard", "Light Shard",
    "Spooky Twig", "Cursed Flame", "Ichor", "Nanites", "Desert Spirit Lamp",
    "Mechanical Battery Piece", "Mechanical Wagon Piece", "Mechanical Wheel Piece",
    "Ancient Bone Dust", "Purified Gel", "Ebonian Gel", "Crimulan Gel",
    "Blood Orb", "Blood Sample", "Rotten Matter", "Blighted Gel", "Unholy Core",
    "Core of Calamity", "Infected Armor Plating", "Plague Cell Canister",
    "Depth Cells", "Reaper Tooth", "Mollusk Husk", "Stormlion Mandible",
    "Pearl Shard", "Solar Veil", "Starblight Soot", "Bloodstone", "Divine Geode",
    "Twisting Nether", "Armored Shell", "Dark Plasma", "Effulgent Feather",
    "Miracle Matter", "Ashes of Annihilation", "Ashes of Calamity", "Titan Heart",
})

# Material items that are actually blocks/terrain/wiring (Step 23 eviction)
MAT_TO_BLOCKS_BLK: frozenset[str] = frozenset({
    "Abyss Gravel", "Basalt", "Brimstone Slag", "Cinderplate", "Cloud",
    "Elumplate", "Gray Stucco", "Green Stucco", "Havocplate", "Hay", "Hive",
    "Infernal Suevite", "Limestone", "Meteorite", "Molten Pyre Mantle",
    "Navyplate", "Navystone", "Onyxplate", "Palladium Column", "Plagueplate",
    "Poo", "Profaned Rock", "Pyre Mantle", "Red Stucco", "Runestone",
    "Shellstone", "Smooth Abyss Gravel", "Stohne", "Sulphurous Shale",
    "Vernal Soil", "Voidstone", "Yellow Stucco",
})

MAT_TO_BLOCKS_WIR: frozenset[str] = frozenset({
    "Conveyor Belt (Clockwise)", "Conveyor Belt (Counter Clockwise)",
})

MAT_PLANTS_EXTRA: frozenset[str] = frozenset({
    "Blue Berries", "Green Mushroom", "Teal Mushroom", "Vicious Mushroom",
    "Vile Mushroom",
})

MAT_CRITTERS_EXTRA: frozenset[str] = frozenset({
    "Gold Goldfish", "Faeling",
})

GEMS_CRYSTALS: frozenset[str] = frozenset({
    "Amethyst", "Topaz", "Sapphire", "Emerald", "Ruby", "Diamond", "Amber",
    "White Pearl", "Black Pearl", "Pink Pearl", "Crystal Shard", "Sea Prism",
    "Lumenyl", "Prism Shard", "Profaned Crystal", "Silva Crystal",
    "Fleshy Geode", "Necromantic Geode",
})

WOODS_FOSSILS: frozenset[str] = frozenset({
    "Wood", "Boreal Wood", "Palm Wood", "Ebonwood", "Shadewood", "Pearlwood",
    "Ash Wood", "Dynasty Wood", "Pine Wood", "Spooky Wood", "Rich Mahogany",
    "Acidwood", "Driftwood", "Feywood", "Astral Monolith",
    "Desert Fossil", "Sturdy Fossil", "Corroded Fossil", "Sea Remains",
    "Celestial Remains", "Mushroom", "Glowing Mushroom", "Strange Plant",
})

MAT_BANNERS: frozenset[str] = frozenset({
    "Crawdad Banner", "Giant Shelly Banner", "Salamander Banner",
})

# Tools relocation sets
TOOLS_FROM_BLOCKS_OR_MISC: frozenset[str] = frozenset({
    "Water Bucket", "Honey Bucket", "Lava Bucket", "Empty Dropper",
    "Glowstick", "Spelunker Glowstick", "Bouncy Glowstick", "Fairy Glowstick",
    "Sticky Glowstick", "Rainbow Glowstick",
    "Void Bag", "Closed Void Bag", "Money Trough",
    "Enchanted Sundial", "Enchanted Moondial", "Portal Gun Station",
    "Wulfrum Lure", "Urn of Avarice",
    "Dirt Rod", "Purification Powder",
    "Rope Coil", "Silk Rope Coil", "Vine Rope Coil", "Web Rope Coil",
    "Phasic Warp Ejector",
})

# Critters in materials/misc
CRITTER_NAMES_MAT: frozenset[str] = frozenset({
    "Bunny", "Gold Bunny", "Amethyst Bunny", "Topaz Bunny", "Sapphire Bunny",
    "Emerald Bunny", "Ruby Bunny", "Diamond Bunny", "Amber Bunny",
    "Squirrel", "Red Squirrel", "Gold Squirrel", "Amethyst Squirrel",
    "Topaz Squirrel", "Sapphire Squirrel", "Emerald Squirrel", "Ruby Squirrel",
    "Diamond Squirrel", "Amber Squirrel",
    "Bird", "Blue Jay", "Cardinal", "Gold Bird", "Penguin", "Duck", "Mallard Duck",
    "Frog", "Gold Frog", "Owl", "Rat", "Mouse", "Gold Mouse", "Seagull", "Grebe",
    "Toucan", "Yellow Cockatiel", "Gray Cockatiel", "Macaw", "Scarlet Macaw",
    "Blue Macaw", "Fairy", "Blue Fairy", "Green Fairy", "Pink Fairy",
    "Goldfish", "Seahorse", "Gold Seahorse", "Pufferfish", "Pupfish", "Turtle",
    "Jungle Turtle", "Sea Turtle", "Gold Turtle", "Shroomble", "Piggy", "Gold Piggy",
    "Repair Unit", "Nanodroid", "Can Of Worms", "Chum Bucket", "Release Doves",
    "Gold Dragonfly", "Gold Butterfly", "Gold Grasshopper", "Gold Ladybug",
    "Gold Worm", "Gold Water Strider", "Gold Strider", "Gold Goldfish", "Faeling",
    "Prismatic Lacewing",
})

RE_DEV_VANITY = re.compile(
    r"^(Aaron|Cenx|Crowno|D-Town|FoodBarbarian|Ghostar|Grox The Great|Jim|Lazure|Leinfors|Loki|Red|Safeman|Skiphs|Will|Yoraiz0r|Chippy|Heroicis)'s?\b",
    re.I,
)

# Exact Vanilla Painting ID ranges (cross-checked against calamity-data.js)
VANILLA_PAINTING_RANGES: tuple[tuple[int, int], ...] = (
    (1372, 1375), (1377, 1377),
    (1417, 1428), (1433, 1443), (1454, 1454), (1456, 1456),
    (1474, 1477), (1479, 1484), (1486, 1487), (1489, 1489),
    (1492, 1494), (1496, 1502),
    (1538, 1540), (1542, 1542),
    (1573, 1577),
    (1846, 1850),
    (2495, 2495), (2497, 2497),
    (2865, 2867),
    (2995, 2995),
    (3055, 3057), (3059, 3059),
    (3596, 3596),
    (4626, 4629), (4631, 4631), (4633, 4634), (4636, 4639),
    (4658, 4659), (4661, 4661),
    (4724, 4724), (4727, 4729),
    (5085, 5087),
    (5121, 5124),
    (5218, 5271), (5274, 5274),
    (5308, 5308), (5310, 5310),
    (5388, 5389),
    (5483, 5483), (5486, 5491),
    (5527, 5531),
    (5630, 5630), (5633, 5636),
    (5929, 5929),
)

VANILLA_PAINTING_EXTRA: frozenset[str] = frozenset({
    "Calamity Canvas", "Calamity Canvas 2023", "Calamity Canvas 2024",
    "Thank You", "Forgiveness", "The Monument", "Banner of the Beast",
    "Aurora Borealis", "Bifrost", "Bioluminescence", "Lady Of The Lake",
    "Viking Voyage", "Wildflowers", "Heartlands", "Forest Troll",
    "Catacomb", "Eyezorhead", "Love is in the Trash Slot",
})


def _is_painting(it: dict[str, Any]) -> bool:
    name = it["name"]
    if it.get("wikiPage") == "Paintings" or name in VANILLA_PAINTING_EXTRA:
        return True
    iid = it.get("id", 0)
    if 0 < iid < 10000:
        for lo, hi in VANILLA_PAINTING_RANGES:
            if lo <= iid <= hi:
                return True
    return False


def _compute_used_in_set(
    items: list[dict[str, Any]],
    any_groups: dict[str, list[str]],
) -> set[str]:
    """Pass 0: compute exact set of item names used in >= 1 recipe ingredient."""
    by_lower = {it["name"].lower(): it["name"] for it in items}
    ag_lower = {k.lower(): v for k, v in (any_groups or {}).items()}
    used: set[str] = set()
    for it in items:
        for rec in it.get("rec") or []:
            for pair in rec.get("ings") or []:
                if not pair:
                    continue
                ing = INGREDIENT_ALIASES.get(pair[0], pair[0])
                low = ing.lower()
                if low in by_lower:
                    used.add(by_lower[low])
                elif low in ag_lower:
                    for mem in ag_lower[low]:
                        ml = mem.lower()
                        if ml in by_lower:
                            used.add(by_lower[ml])
    return used


def _classify_weapon(it: dict[str, Any]) -> tuple[str, str]:
    name = it["name"]
    low = name.lower()
    st = it.setdefault("st", {})
    fx_text = " ".join(it.get("fx") or [])

    # Evictions of non-weapon (none) items
    if name in MINING_EXPLOSIVES or name in BIOME_WATERS:
        return ("tools", "ter")
    if name in FIREWORKS:
        return ("world", "nov")
    if name in PLACEABLE_WEAPONS:
        return ("blocks", "wir")

    # Concrete metadata fixes (§5.2 Step 16)
    if name in ("Relic of Deliverance", "Mud Ball", "Pretty Mirror"):
        st["cls"] = "Classless"
    elif name == "Evil Smasher":
        st["cls"] = "Melee"
    elif name == "Deep Sea Dumbbell":
        st["stealth"] = 1
    elif name == "Grenade Launcher":
        it["stack"] = 1
    elif name == "Unstable Caster's Gauntlet":
        st.setdefault("mana", 25)
    elif name == "Sergeant United Shield":
        st["cls"] = "Melee"
        st.setdefault("dmg", 80)
    elif name == "Coldheart Icicle":
        st["cls"] = "Melee"
        st["trueMelee"] = 1
        st.setdefault("dmg", 160)
    elif name == "Spadefish":
        st["cls"] = "Rogue"

    cls = st.get("cls") or ""
    if cls == "Classless":
        return ("weapons", "cls")

    if cls == "Melee":
        if name in MELEE_SHORTSWORDS or "shortsword" in low:
            return ("weapons", "shr")
        if name in VANILLA_YOYOS or re.search(r"^Reach:\s*[\d.]+\s*tiles", fx_text, re.I) or "yoyo" in low:
            return ("weapons", "yoy")
        if name in MELEE_FLAILS or re.search(r"\b(flail|mace|chain knife|guillotine)\b", low):
            return ("weapons", "fla")
        if name in MELEE_RANGS_HAMMERS or re.search(r"\b(boomerang|chakram|paladin's hammer|knives)\b", low):
            return ("weapons", "rng")
        if name in MELEE_SPEARS_EXTRA or re.search(r"\b(spear|lance|pike|trident|glaive|halberd|partisan|naginata|polearm|fork)\b", low):
            return ("weapons", "spr")
        if re.search(r"\b(claw|claws|baghnakhs|gauntlet|club|bat bat|ham bat|scythe|sickle|gloves?|scissors|cane|waffle|slap hand|screwdriver|octopod|arkhalis|terragrim|flymeal|basher)\b", low):
            return ("weapons", "msp")
        return ("weapons", "swd")

    if cls == "Ranged":
        if name in RANGED_REPEATERS or "repeater" in low:
            return ("weapons", "rep")
        if name in RANGED_THROWN:
            return ("weapons", "thr")
        if name in RANGED_FLAMETHROWERS_EXTRA or re.search(r"uses gel for ammo|flamethrower|thrower|blaze|spewer|inferno|blazer", low + " " + fx_text.lower()):
            return ("weapons", "flm")
        if name in RANGED_DARTS_SPEC or re.search(r"\b(blowpipe|blowgun|dart pistol|dart rifle|harpoon)\b", low):
            return ("weapons", "dsp")
        if name in RANGED_LAUNCHERS_EXTRA or re.search(r"\b(launcher|cannon|mortar|sandgun|star cannon|rockets?)\b", low):
            return ("weapons", "lnc")
        if re.search(r"\b(bow|greatbow|railbow)\b", low) or re.search(r"\b(fires|shoots).{0,20}arrows?\b", fx_text, re.I):
            return ("weapons", "bow")
        return ("weapons", "gun")

    if cls == "Magic":
        if re.search(r"\b(gun|cannon|rifle|machinegun|prism|zapinator|ray|beam|laser|shpc|leaf blower|pulse pistol|plasma|purg[e] guzzler|nano purge|viper|crystal)\b", low) and name not in ("Crystal Storm", "Crystal Serpent", "Crystal Vile Shard", "Vilethorn", "Sky Fracture"):
            if re.search(r"\b(gun|cannon|rifle|machinegun|prism|zapinator|ray|laser|shpc|leaf blower|pulse|plasma|guzzler|purge|viper|yharim's crystal|aetherflux|tesla)\b", low):
                return ("weapons", "mgn")
        if re.search(r"\b(tome|book|spell|harp|saxophone|guitar|bell|arpeggio|tune|melter|razorblade|golden shower|water bolt|demon scythe|magnet sphere|cursed flames|lunar flare|apotheosis|eternity|rancor|vortex|vehemence|dance of light)\b", low):
            return ("weapons", "tom")
        if re.search(r"\b(staff|wand|rod|scepter|trident|fork|baton)\b", low):
            return ("weapons", "wnd")
        return ("weapons", "mrl")

    if cls == "Summon":
        if name in SUMMON_SPECIAL:
            return ("weapons", "ssp")
        if re.search(r"summons a sentry", fx_text, re.I):
            return ("weapons", "snt")
        if re.search(r"summon tag damage|focus struck enemies", fx_text, re.I) or "whip" in low or name in ("Dark Harvest", "Firecracker", "Morning Star", "Kaleidoscope", "Electric Eel", "Possession", "Soulscourge", "Starcrash", "Vasculash", "Vulgar Display of Flower"):
            return ("weapons", "whp")
        return ("weapons", "mns")

    if cls == "Rogue":
        if name in ROGUE_SCYTHES or "scythe" in low or "reaper" in low:
            return ("weapons", "rsc")
        if re.search(r"\b(knife|knives|dagger|kunai|blade|cinquedea|prismalline|seraphim|sacrifice|time bolt|shinobi|malachite|radiant star|shattered dawn|crystalline|avertor|catalyst|kris|brimblade|hypothermia|jaws of oblivion)\b", low):
            return ("weapons", "rkn")
        if re.search(r"\b(bomb|grenade|'nade|barrel|singularity|supernova|container|pumpkaboom|pounder|progenitor|breakers|device|penumbra|bombers|duststorm|bane|bile|flare|plaguenade|whitewater|flask)\b", low):
            return ("weapons", "rbm")
        if re.search(r"\b(boomerang|clawmerang|chakram|disk|disc|valari|kylie|dollar|rotor|twister|slicer|shuriken|glaive|razor|auroradical)\b", low):
            return ("weapons", "rrg")
        if re.search(r"\b(spear|javelin|skewer|lance|partisan|piercer|ruin|rupture|splitter|vega|wrathwing|scarlet devil|eclipse|antumbra|turbulance|syringe|stinger|lionfish|poker|dart|scourge of the|wave skipper)\b", low):
            return ("weapons", "rsp")
        return ("weapons", "rms")

    return ("weapons", "cls")


def _classify_accessory(it: dict[str, Any]) -> tuple[str, str, str | None]:
    name = it["name"]
    low = name.lower()
    fx_text = " ".join(it.get("fx") or []).lower()

    if re.search(r"\bgolf ball$", low):
        return ("world", "nov", None)

    if name == "Abyssal Mirror":
        return ("accessories", "cmb", "K")

    # 1. Wings & Flight
    if (
        "allows flight and slow fall" in fx_text
        or re.search(r"\b(wings|tracers|hoverboard|jetpack|booster|mantle|insignia|moab|aero stone|flying carpet|gravity globe)\b", low)
    ):
        return ("accessories", "wng", None)

    # 2. Diving & Abyss
    if name in DIVING_ACCESSORIES or re.search(r"\b(abyss|diving|flipper|inner tube|jellyfish necklace|ocean crest|anechoic|depths charm|aquatic|lava charm|lava waders|water walking)\b", low):
        return ("accessories", "div", None)

    # 3. Boots, Jump & Dashes
    if (
        name == "Flame Waker Boots"
        or re.search(r"\b(boots|skates|treads|frog|climbing|shoe spikes|master ninja gear|aglet|anklet|magiluminescence|ram rune|iron boots|interstellar stompers|balloon|in a bottle|in a jar|horseshoe|scarf|tabi|ninja belt|void sash|shield of cthulhu|asgard|elysian aegis|deep diver|ornate shield|stygian shield|sand cloak|slagsplitter|v8000|v8 engine|dash)\b", low)
        and "elemental in a bottle" not in low
        and "soul in a bottle" not in low
    ):
        return ("accessories", "mob", None)

    # 4. Fishing
    if re.search(r"\b(fishing|bobber|tackle|sinker|angler|fish stocks|lavaproof)\b", low) or re.search(r"\bfishing power\b", fx_text):
        return ("accessories", "afh", None)

    # 5. Informational
    if name in (
        "PDA", "GPS", "Goblin Tech", "R.E.K. 3000", "Fish Finder", "Compass",
        "Depth Meter", "Radar", "Lifeform Analyzer", "Tally Counter", "DPS Meter",
        "Stopwatch", "Metal Detector", "Weather Radio", "Sextant", "Copper Watch",
        "Tin Watch", "Silver Watch", "Tungsten Watch", "Gold Watch", "Platinum Watch",
    ):
        return ("accessories", "inf", None)

    # 6. Building, Mining & Economy
    if name in (
        "Hand Of Creation", "Architect Gizmo Pack", "Ancient Chisel", "Archaic Powder",
        "Mechanical Lens", "Mechanical Ruler", "Presserator", "Paint Sprayer",
        "Extendo Grip", "Toolbelt", "Toolbox", "Step Stool", "Spring Stool",
        "FPV Goggles", "Stress Ball", "Gold Ring", "Lucky Coin", "Coin Ring",
        "Discount Card", "Greedy Ring", "Treasure Magnet", "Old Die",
        "Clothier Voodoo Doll", "Guide Voodoo Doll", "Brick Layer", "Portable Cement Mixer",
        "Ruler", "Laser Ruler", "Gizmo Pack", "Spectre Goggles", "Cordage Guide",
    ) or re.search(r"\b(gizmo|voodoo doll|coin ring|greedy ring|lucky coin|discount card|toolbelt|toolbox|chisel|extendo|cement mixer|brick layer|paint sprayer)\b", low):
        return ("accessories", "aut", None)

    # 7. Ankh / Debuff Immunities -> def
    if name in ANKH_IMMUNITIES:
        return ("accessories", "def", None)

    # 8. Class & Combat accessories (with aCls M/R/G/S/K)
    # Check Yoyo / Melee gear
    if re.search(r"\b(string|counterweight|yoyo glove|yoyo bag)\b", low) or name in (
        "Warrior Emblem", "Badge of Bravery", "Feral Claws", "Berserker's Glove",
        "Mechanical Glove", "Fire Gauntlet", "Elemental Gauntlet", "Titan Glove",
        "Power Glove", "Magma Stone", "Bloody Worm Tooth", "Hide of Astrum Deus",
        "Pyroclastic Stone", "Bloody Worm Scarf", "Moon Stone", "Sun Stone",
        "Fire Gauntlet", "Celestial Stone",
    ):
        return ("accessories", "cmb", "M")
    if re.search(r"\b(rogue|stealth)\b", fx_text) or name in (
        "Nanotech", "Venerated Locket", "Eclipse Mirror", "Coin of Deceit",
        "Electrician's Glove", "Raider's Talisman", "Rogue Emblem", "Ruin Medallion",
        "Glove of Precision", "Glove of Recklessness", "Vampiric Talisman",
        "Dark Matter Sheath", "Silencing Sheath", "Blunder Booster", "Filthy Glove",
        "Bloodstained Glove", "Feather Crown", "Scuttler's Jewel", "Plagued Fuel Pack",
    ):
        return ("accessories", "cmb", "K")
    if re.search(r"\b(summon|minion|sentries|sentry|whip)\b", fx_text) or name in (
        "Heart of the Elements", "Pearl of Enthrallment", "Rose Stone",
        "Elemental in a Bottle", "Summoner Emblem", "Pygmy Necklace",
        "Hercules Beetle", "Necromantic Scroll", "Papyrus Scarab", "Apprentice's Scarf",
        "Squire's Shield", "Huntress's Buckler", "Monk's Belt", "Star-Tainted Generator",
        "Nucleogenesis", "Statis' Blessing", "Statis' Curse", "Profaned Soul Crystal",
        "Profaned Soul Artifact", "Jelly-Charged Battery", "Spirit Glyph",
        "Voltaic Jelly", "Wulfrum Battery", "First Shadowflame", "Phantomic Artifact",
        "Hallowed Rune", "Sigil of Calamitas", "Howl's Heart",
    ):
        if name not in ("Sigil of Calamitas",):
            return ("accessories", "cmb", "S")
    if re.search(r"\b(ranged|arrow|ammo)\b", fx_text) or name in (
        "Ranger Emblem", "Magic Quiver", "Molten Quiver", "Stalker's Quiver",
        "Rifle Scope", "Sniper Scope", "Recon Scope", "Elemental Quiver",
        "Quiver of Nihility", "Deadshot Brooch", "Archimedes's Ring",
        "Chaos Cylinder", "Chaos Cylinder (Simple)", "Chaos Cylinder (Full)",
        "Chaos Cylinder (Random)", "Dynamo Stem Cells", "Rusty Medallion",
        "Artillery Emblem",
    ):
        return ("accessories", "cmb", "R")
    if re.search(r"\b(magic damage|mana cost|mana sickness|maximum mana|mana flower|magic weapon)\b", fx_text) or name in (
        "Sorcerer Emblem", "Celestial Emblem", "Celestial Cuffs", "Mana Flower",
        "Arcane Flower", "Mana Cloak", "Magnet Flower", "Nature's Gift",
        "Mana Regeneration Band", "Band of Starpower", "Celestial Magnet",
        "Chaos Stone", "Sigil of Calamitas", "Ethereal Talisman",
        "Permafrost's Concoction", "Moonstone Crown", "Mana Polarizer",
        "Chaos Amulet", "Vampiric Emblem", "Magic Cuffs",
    ):
        return ("accessories", "cmb", "G")

    # 9. Defense / Shield / Regen
    if re.search(r"\b(shield|barrier|defense|damage reduction|life regen|potion sickness|aegis|sponge|heart|chalice|radiance|charm of myths|band of regeneration|panic necklace|cross necklace|star veil|sweetheart|honey comb|stinger necklace|flesh knuckles|putrid scent|hero shield|frozen turtle|frozen shield|paladin|worm scarf|brain of confusion|crimson heart|black belt|cobalt shield|rampart|absorber|ambrosial|amalgam|deific|asgardian|bloom stone|blood pact|affliction|community|reaper tooth)\b", low) or re.search(r"\b(damage reduction|defense|immunity frames|life regen|max life)\b", fx_text):
        if name in ("The Community", "Shattered Community", "Reaper Tooth Necklace", "Affliction"):
            return ("accessories", "cmb", None)
        return ("accessories", "def", None)

    # 10. All-class offense fallback
    if re.search(r"\b(damage|critical|armor penetration|attack speed|debuff|rage|adrenaline|stress)\b", fx_text) or re.search(r"\b(emblem|tooth necklace|community|warbanner|crown|stone|amulet|medal|charm|pendant|ring|brooch|gem|badge|core|orb|eye)\b", low):
        return ("accessories", "cmb", None)

    return ("accessories", "def", None)


def _classify_ammo(it: dict[str, Any]) -> tuple[str, str, bool]:
    """Returns (cat, sub, stamp_dual_use_ammo)."""
    name = it["name"]
    low = name.lower()
    st = it.get("st") or {}

    if name in SOLUTIONS_SET:
        return ("tools", "ter", True)
    if name in COINS_SET:
        return ("world", "nov", True)
    if re.search(r"\bsand\b", low):
        return ("blocks", "blk", True)
    if name == "Acorn":
        return ("world", "sed", True)
    if name == "Ale":
        return ("consumables", "alc", True)
    if name in ("Fallen Star", "Gel"):
        return ("materials", "drp", True)
    if name == "Wulfrum Metal Scrap":
        return ("materials", "tch", True)
    if name in BAIT_EXACT:
        return ("world", "crt", True)
    if not st.get("dmg"):
        return ("world", "crt", True)

    # Pure combat ammo
    if "arrow" in low or name == "Endless Quiver":
        return ("ammo", "arr", False)
    if "bullet" in low or "shot" in low or "slug" in low or "round" in low and "mortar" not in low or name in (
        "Musket Ball", "Endless Musket Pouch", "Candy Corn", "Silver Bullet",
        "Tungsten Bullet", "Crystal Bullet", "Cursed Bullet", "Ichor Bullet",
        "Chlorophyte Bullet", "Venom Bullet", "Party Bullet", "Nano Bullet",
        "Exploding Bullet", "Golden Bullet", "Luminite Bullet", "Dryad's Tear",
        "Empty Bullet",
    ):
        return ("ammo", "bul", False)
    if re.search(r"\b(rocket|nuke|mortar|jack o' lantern|cannonball)\b", low):
        return ("ammo", "rkt", False)
    if "dart" in low:
        return ("ammo", "drt", False)
    if "flare" in low:
        return ("ammo", "flr", False)
    return ("ammo", "asp", False)


def _classify_block_sub(it: dict[str, Any]) -> str:
    name = it["name"]
    low = name.lower()
    wp = it.get("wikiPage") or ""

    if wp == "Banners" or re.search(r"\bbanner$", low):
        return "bnr"
    if _is_painting(it):
        return "art"
    if wp == "Trophies" or re.search(r"\b(trophy|relic|statue)$", low):
        return "trp"
    if (
        wp in ("Turrets", "Vents")
        or name in ("Minecart Track", "Gas Trap", "Used Gas Trap", "Auric Land Mine", "Detonator", "Junction Box", "Announcement Box", "Pixel Box", "Geyser", "TNT Barrel")
        or re.search(r"\b(switch|lever|timer|pressure plate|pressure pad|logic gate|logic sensor|gem lock|pump|teleporter|trap|wire|actuator|boulder|explosive|turret|vent|cannon|land mine|conveyor belt|spike|track|sign|pin flag)\b", low)
    ):
        return "wir"
    if (
        wp in ("Torches", "Campfires", "Candles", "Candelabras", "Lamps", "Lanterns", "Chandeliers", "Wall_Mounted_Bulbs", "Living_Fire_Blocks", "Sconce")
        or re.search(r"\b(torch|campfire|candle|candelabra|lamp|lantern|chandelier|bulb|sconce|brazier|living fire|jackelier|in a bottle|fairy light|christmas light)\b", low)
    ) and not re.search(r"\b(soul|star|wisp|heart|water) in a bottle\b", low):
        return "lgt"
    if wp == "Platforms" or re.search(r"\b(wall|wallpaper|fence)$", low):
        return "wal" if re.search(r"\b(wall|wallpaper|fence)$", low) else "blk"
    if wp in ("Chests", "Dressers", "Chairs", "Tables", "Sofas") or re.search(r"\b(chest|dresser|safe|barrel|chair|table|sofa|bench|throne|stool|piggy bank|couch)\b", low) and "work bench" not in low:
        return "set"
    if re.search(r"\b(block|brick|slab|plating|panel|beam|column|pillar|grate|stucco|shingles|glass|cloud|pearl pile|shell pile|thin ice|arid soil|absorber|pipe|sheet|siding|barrier|team block|team platform|cinderplate|elumplate|havocplate|navyplate|onyxplate|plagueplate|dirt|stone|mud|clay|ash|snow|ice|obsidian|sand)\b", low) and not re.search(r"\b(door|bed|clock|piano|bathtub|toilet|cage|terrarium|bowl|pot|planter|fountain|table|chair|chest|dresser|sofa|bench|lamp|lantern|candle|candelabra|chandelier|torch|campfire|wall|fence|banner|trophy|relic|statue|painting)\b", low):
        return "blk"
    return "frn"


def classify_items(
    items: list[dict[str, Any]],
    armor_sets: dict[str, dict[str, Any]],
    any_groups: dict[str, list[str]],
    guides: dict[str, Any],
    *,
    prune_stubs: bool = True,
) -> list[dict[str, Any]]:
    """Classify all items in-place, apply metadata fixes, and optionally prune 53 stubs."""
    # Pass 0: compute usedInSet & armorInSet
    used_in_set = _compute_used_in_set(items, any_groups)

    piece_to_sets: dict[str, list[str]] = {}
    for sname, aset in (armor_sets or {}).items():
        for pname in aset.get("pieces") or []:
            piece_to_sets.setdefault(pname, []).append(sname)
    armor_in_set = set(piece_to_sets.keys())

    # Apply 8 Gem/Mystic Robes dual-set metadata fix
    for pname, s_list in piece_to_sets.items():
        if len(s_list) > 1:
            for it in items:
                if it["name"] == pname:
                    it["sets"] = list(s_list)
                    it.setdefault("set", s_list[0])
                    break

    # Build permanent upgrades set (28 from guide + 3 classic HP/MP)
    perm_upgrades: set[str] = {"Life Crystal", "Life Fruit", "Mana Crystal"}
    for entry in (guides.get("arsenalAbyss") or {}).get("permanentUpgrades") or []:
        if isinstance(entry, dict):
            nm = entry.get("item") or entry.get("name")
            if nm:
                perm_upgrades.add(nm)

    out: list[dict[str, Any]] = []
    for it in items:
        name = it["name"]
        low = name.lower()
        wp = it.get("wikiPage") or ""
        orig_cat = it.get("cat") or "misc"

        # Clear any previous classification tags
        it.pop("sub", None)
        it.pop("mat", None)
        it.pop("ammo", None)
        it.pop("aCls", None)

        # Step 2: Quarantine/Prune 53 wiki-index stubs
        if low in WIKI_STUBS_LOWER:
            if prune_stubs:
                continue
            it["cat"] = "world"
            it["sub"] = "stb"
            out.append(it)
            continue

        # Static mat: 1 (Option B)
        if name in used_in_set:
            it["mat"] = 1

        new_cat: str
        new_sub: str

        # Step 3: Exact misclassification overrides (12 items)
        if name == "Sergeant United Shield":
            st = it.setdefault("st", {})
            st["cls"] = "Melee"
            st.setdefault("dmg", 80)
            new_cat, new_sub = "weapons", "rng"
        elif name == "Coldheart Icicle":
            st = it.setdefault("st", {})
            st["cls"] = "Melee"
            st["trueMelee"] = 1
            st.setdefault("dmg", 160)
            new_cat, new_sub = "weapons", "shr"
        elif name == "Spadefish":
            it.setdefault("st", {})["cls"] = "Rogue"
            new_cat, new_sub = "weapons", "rms"
        elif name == "Trident":
            new_cat, new_sub = "weapons", "spr"
        elif name in ("Cattiva", "Trusty Cattiva"):
            new_cat, new_sub = "weapons", "mns"
        elif name in ("Digtoise", "Trusty Digtoise"):
            new_cat, new_sub = "summons", "pet"
        elif name == "Flame Waker Boots":
            new_cat, new_sub = "accessories", "mob"
        elif name == "Minecart Track":
            new_cat, new_sub = "blocks", "wir"
        elif name == "Super Dummy":
            new_cat, new_sub = "tools", "bld"
        elif name == "Cannonball":
            new_cat, new_sub = "ammo", "rkt"

        # Step 4: Permanent Upgrades (31)
        elif name in perm_upgrades:
            new_cat, new_sub = "consumables", "prm"

        # Step 5: Music Boxes (214)
        elif wp == "Music_Boxes" or re.match(r"^(Otherworldly )?Music Box\b", name, re.I):
            new_cat, new_sub = "vanity", "mbx"

        # Step 6: Dyes & Hair Dyes (180)
        elif (
            wp in ("Dyes", "Hair_Dyes")
            or name in ("Hair Dye Remover", "Critter Shampoo")
            or (re.search(r"\bDye$", name) and orig_cat != "materials")
        ):
            new_cat, new_sub = "vanity", "dye"

        # Step 7: Monoliths & Visual Filters (23)
        elif (name in MONOLITHS_FILTERS) or (wp == "Monoliths" and name not in ("Ancient Monolith", "Ashen Monolith")):
            new_cat, new_sub = "vanity", "mno"

        # Step 8: Stations (354)
        elif name in CORE_STATIONS or wp == "The_Codebreaker":
            new_cat, new_sub = "stations", "cor"
        elif name in BUFF_STATIONS:
            new_cat, new_sub = "stations", "buf"
        elif orig_cat == "stations" or wp in ("Bookcases", "Sinks", "Work_Benches"):
            new_cat, new_sub = "stations", "dec"

        # Step 9: Pylons (15)
        elif re.search(r"\bPylon$", name):
            new_cat, new_sub = "tools", "tel"

        # Step 10: Boss & Event Summons (58)
        elif name in BOSS_SUMMONS_EXACT:
            if name in ("Truffle Worm", "Bloodworm"):
                it["ammo"] = 1
            new_cat, new_sub = "summons", "bsm"
        elif name in EVENT_SUMMONS_EXACT:
            new_cat, new_sub = "summons", "evn"

        # Step 11: Lore, Draedon's Logs & Schematics (64)
        elif it.get("lore") or wp in ("Lore_items", "Schematics", "Draedon's_Logs") or re.match(r"^(Encrypted )?Schematic", name, re.I):
            new_cat, new_sub = "world", "lor"

        # Step 12: Boss Treasure Bags, Fishing Crates & Grab Bags (94)
        elif (
            wp == "Treasure_Bag"
            or re.match(r"^Treasure (Bag|Box|Cache|Coffer)\b", name, re.I)
            or name in GRAB_BAGS
            or (re.search(r"\bCrate$", name) and orig_cat != "potions" and wp != "Laboratory_furniture")
        ):
            new_cat, new_sub = "world", "bag"

        # Step 13: Keys & Chest Lock (12)
        elif name in KEYS_EXACT:
            new_cat, new_sub = "world", "key"

        # Step 14: Quest Fish (49)
        elif it.get("qf") or any("angler's active daily quest" in str(s).lower() for s in (it.get("src") or [])):
            new_cat, new_sub = "world", "qfs"

        # Step 15: Armor (386)
        elif orig_cat == "armor":
            if name not in armor_in_set:
                new_cat, new_sub = "armor", "slo"
            else:
                slot = (it.get("st") or {}).get("slot") or ""
                if slot == "Head":
                    new_sub = "hed"
                elif slot == "Body":
                    new_sub = "bdy"
                elif slot == "Legs":
                    new_sub = "leg"
                else:
                    new_sub = "slo"
                new_cat = "armor"

        # Step 16: Weapons (1,189)
        elif orig_cat == "weapons":
            new_cat, new_sub = _classify_weapon(it)

        # Step 17: Accessories (550)
        elif orig_cat == "accessories":
            new_cat, new_sub, acls = _classify_accessory(it)
            if acls:
                it["aCls"] = acls

        # Step 18: Ammo (83 pure + 81 dual-use)
        elif orig_cat == "ammo":
            new_cat, new_sub, dual = _classify_ammo(it)
            if dual:
                it["ammo"] = 1

        # Step 19: Consumables (255)
        elif orig_cat == "potions" or wp == "Tinkerer_Vouchers":
            if name in INSTANT_PICKUPS:
                new_cat, new_sub = "world", "nov"
            elif name == "Bottled Water":
                new_cat, new_sub = "materials", "drp"
            elif name in ("Mushroom", "Glowing Mushroom"):
                new_cat, new_sub = "materials", "pln"
            elif name in ALCOHOLS_EXTRA:
                new_cat, new_sub = "consumables", "alc"
            elif any(f"Flask of " in name or name == nm for nm in (
                "Flask of Brimstone", "Flask of Crumbling", "Flask of Holy Flames",
                "Flask of Cursed Flames", "Flask of Fire", "Flask of Gold",
                "Flask of Ichor", "Flask of Nanites", "Flask of Party",
                "Flask of Poison", "Flask of Venom",
            )) or re.match(r"^Flask of ", name):
                new_cat, new_sub = "consumables", "flk"
            elif name in RECALL_UTILITY_POTIONS:
                new_cat, new_sub = "consumables", "ubf"
            elif name in HEALING_MANA_EXACT:
                new_cat, new_sub = "consumables", "hel"
            elif wp == "Tinkerer_Vouchers" or name in (
                "Gender Change Potion", "Love Potion", "Stink Potion",
                "Red Potion", "Odd Mushroom", "Torch God's Flavor", "Smoke Bomb",
            ):
                new_cat, new_sub = "consumables", "vch"
            elif name in COMBAT_POTIONS:
                new_cat, new_sub = "consumables", "cbf"
            else:
                new_cat, new_sub = "consumables", "fod"

        # Step 20: Summons (255)
        elif orig_cat == "summons" or re.search(r"\bLicense$", name) or name == "The Housing Contract":
            if name == "Charred Relic":
                new_cat, new_sub = "summons", "pet"
            elif name in (
                "Shadow Orb", "Crimson Heart", "Fairy Bell", "Magic Lantern",
                "Wisp in a Bottle", "Suspicious Looking Tentacle", "Jewel of Light",
                "Guardian Golem", "Creeper Egg", "Pumpkin Scented Candle",
                "Burrower Beacon", "Chromatic Orb", "Enchanted Butterfly",
                "Frosty Bat Bottle", "Toasty Bat Bottle", "Little Light",
                "Radiating Crystal", "Rusted Jingle Bell", "Strange Orb",
                "Suspicious Looking NO U", "Thief's Dime",
            ):
                new_cat, new_sub = "summons", "lpt"
            elif "minecart" in low or "kart" in low or "minecarp" in low or "hellcart" in low or "molecart" in low or name in ("The Dutchman", "Party Wagon", "The Cart of Gods", "Mechanical Cart"):
                new_cat, new_sub = "summons", "mct"
            elif name in (
                "Fuzzy Carrot", "Slimy Saddle", "Hardy Saddle", "Honeyed Goggles",
                "Blessed Apple", "Ancient Horn", "Brain Scrambler", "Cosmic Car Key",
                "Reindeer Bells", "Scaly Truffle", "Shrimpy Truffle", "The Black Spot",
                "Witch's Broom", "Drill Containment Unit", "Dark Mage's Tome",
                "Book of Skulls", "Gelatinous Pillion", "Goat Skull", "Mollusk Whistle",
                "Pogo Stick", "Superheated Blood", "Dusty Rawhide Saddle",
                "Royal Gilded Saddle", "Black Studded Saddle", "Lilith's Necklace",
                "Amulet of the Night", "Cursed Piper Flute", "Enchanted Pixie Dust",
                "Blue Roller Skates", "Classic Roller Skates", "Green Roller Skates",
                "Party Roller Skates", "Brimrose", "Exo Armaments Kit", "Exo Box",
                "Gaze of Crysthamyr", "Onyx Excavator Key", "Tundra Leash",
                "Chillet", "Chillet Ignis", "Trusty Chillet", "Trusty Chillet Ignis",
                "Painted Horse Saddle", "Majestic Horse Saddle", "Wandering Horse Saddle",
                "Hexxed Branch", "Benny", "Golf Cart Keys",
                "Toy Tank", "Suspicious Looking Jelly Bean", "Folly Feed",
            ) or re.search(r"\b(saddle|skates|mount)\b", low):
                new_cat, new_sub = "summons", "mnt"
            else:
                new_cat, new_sub = "summons", "pet"

        # Step 21: Tools (399)
        elif orig_cat == "tools" or wp == "Seeking_Mechanisms" or name in TOOLS_FROM_BLOCKS_OR_MISC:
            st = it.get("st") or {}
            if re.search(r"\bgolf\b", low):
                new_cat, new_sub = "world", "nov"
            elif (st.get("pick") or name in ("Pickaxe Axe", "Picksaw", "Drax", "Shroomite Digging Claw", "Seismic Hampick", "Gravedigger's Shovel", "Crystyl Crusher")) or (re.search(r"\b(pickaxe|drill|crusher|picksaw|drax|hampick|digging claw)\b", low)):
                new_cat, new_sub = "tools", "min"
            elif (st.get("axe") or st.get("hammer")) or re.search(r"\b(axe|waraxe|greataxe|chainsaw|hammer|warhammer|hamaxe|axearang|feller|haemorrhaxe|grax|photon ripper|respiteblock|jackhammer|deconstructor|volt crasher|flesh grinder|blood lust cluster|the breaker|breaker|mattock)\b", low):
                new_cat, new_sub = "tools", "axe"
            elif name != "Hotline Fishing Hook" and (re.search(r"\b(hook|web slinger|ivy whip|skeletron hand|serpent's bite)\b", low)):
                new_cat, new_sub = "tools", "hok"
            elif re.search(r"\b(fishing rod|fishing pole|bug net|hotline fishing hook|golden fishing rod|sitting duck's fishing pole|fiberglass fishing pole|fleshcatcher|fisher of souls|mechanic's rod|chum caster|scarab fishing rod|early bloom rod|fathom swarmer|heron rod|navy fishing rod|sludge|rift reeler|devourer of cods|trusty old rod|verstaltite|wulfrum rod|alluring|bait)\b", low) or name in (
                "Wood Fishing Pole", "Reinforced Fishing Pole", "Fisher of Souls",
                "Fleshcatcher", "Scarab Fishing Rod", "Fiberglass Fishing Pole",
                "Chum Caster", "Mechanic's Rod", "Sitting Duck's Fishing Pole",
                "Hotline Fishing Hook", "Golden Fishing Rod", "Early Bloom Rod",
                "Heron Rod", "Navy Fishing Rod", "Rift Reeler", "The Devourer of Cods",
                "Trusty Old Rod", "Verstaltite Fishing Rod", "Wulfrum Fishing Rod",
                "Sludge Sploosher", "Feral Double Rod", "Polaris Parrotfish",
                "Sparkling Empress", "Slurper Pole",
            ):
                new_cat, new_sub = "tools", "tfh"
            elif re.search(r"\b(mirror|cell phone|shellphone|conch|rod of discord|rod of harmony|normality relocator|portal gun|phasic warp ejector)\b", low):
                new_cat, new_sub = "tools", "tel"
            elif re.search(r"\b(clentaminator|terraformer|bucket|sponge|dropper|water|bomb|dynamite|purification powder)\b", low) and "sandcastle" not in low:
                new_cat, new_sub = "tools", "ter"
            elif re.search(r"\b(wrench|wire cutter|actuation rod|grand design|paintbrush|paint roller|paint scraper|wand|rubblemaker|rope coil|paint|coating|mitey-titey|portable kiln|ice rod|staff of regrowth|sickle|lawn mower|sandcastle)\b", low) or wp == "Wands":
                new_cat, new_sub = "tools", "bld"
            else:
                new_cat, new_sub = "tools", "tut"

        # Step 22: Vanity (898)
        elif orig_cat == "vanity" or name in ("Chippy's Cloak (Inactive)", "Heroicis' Wings (Inactive)"):
            if name in VANILLA_BOSS_MASKS or wp == "Masks":
                new_cat, new_sub = "vanity", "msk"
            elif RE_DEV_VANITY.search(name) or it.get("dedicated"):
                new_cat, new_sub = "vanity", "dev"
            else:
                new_cat, new_sub = "vanity", "out"

        # Step 23: Materials eviction & cleanup (339 pure items)
        elif orig_cat == "materials":
            if name == "Empty Bullet":
                new_cat, new_sub = "ammo", "bul"
            elif name == "Confetti" or (name.startswith("Large ") and any(g in name for g in ("Amber", "Amethyst", "Diamond", "Emerald", "Ruby", "Sapphire", "Topaz"))):
                new_cat, new_sub = "world", "nov"
            elif re.search(r"\bPaint$", name):
                new_cat, new_sub = "tools", "bld"
            elif name in MAT_BANNERS:
                new_cat, new_sub = "blocks", "bnr"
            elif re.search(r"\b(Wall|Fence)$", name):
                new_cat, new_sub = "blocks", "wal"
            elif re.search(r"\bPlatform$", name):
                new_cat, new_sub = "blocks", "blk"
            elif re.search(r"\bChest$", name):
                new_cat, new_sub = "blocks", "set"
            elif re.search(r"\b(Torch|Candle)$", name):
                new_cat, new_sub = "blocks", "lgt"
            elif name in MAT_TO_BLOCKS_WIR or re.search(r"(Pressure Plate|Wire|Actuator|Dart Trap|Conveyor Belt|Boulder|Spike|Mini Volcano)", name):
                new_cat, new_sub = "blocks", "wir"
            elif name in (
                "Barrel", "Bell", "Clay Pot", "Flower Pot", "Hanging Pot", "Pink Vase",
                "Sign", "Mug", "Toilet", "Terra Toilet", "Decorative Cobweb",
            ) or re.search(r"\b(Shelf|Silly\b.*\bBalloon)\b", name):
                new_cat, new_sub = "blocks", "frn"
            # Preserve true material resources BEFORE terrain block check
            elif name in TECH_MATERIALS:
                new_cat, new_sub = "materials", "tch"
            elif name in SOULS_ESSENCES:
                new_cat, new_sub = "materials", "sol"
            elif name in BOSS_MATS:
                new_cat, new_sub = "materials", "bmt"
            elif name in GEMS_CRYSTALS:
                new_cat, new_sub = "materials", "gem"
            elif re.search(r"\b(Ore|Bar)$", name) or name in ("Exodium Cluster", "Novae Slag", "Life Alloy", "Hellstone"):
                new_cat, new_sub = "materials", "ore"
            elif name in WOODS_FOSSILS or name in MAT_PLANTS_EXTRA:
                new_cat, new_sub = "materials", "pln"
            elif name in (
                "Armored Cavefish", "Atlantic Cod", "Bass", "Chaos Fish",
                "Crimson Tigerfish", "Damselfish", "Double Cod", "Ebonkoi",
                "Flarefin Koi", "Frost Minnow", "Hemopiranha", "Honeyfin",
                "Neon Tetra", "Obsidifish", "Princess Fish", "Prismite",
                "Red Snapper", "Salmon", "Specular Fish", "Stinkfish",
                "Trout", "Tuna", "Variegated Lardfish", "Shrimp", "Flounder",
                "Rock Lobster", "Golden Carp", "Scaly Truffle", "Starfish",
                "Aldebaran Alewife", "Baby Flak Crab", "Coastal Demonfish",
                "Crag Bullhead", "Prismatic Guppy", "Procyonid Prawn",
                "Shadowfish", "Sunken Sailfish", "Twinkling Pollox",
            ):
                new_cat, new_sub = "materials", "mfn"
            elif name in CRITTER_NAMES_MAT or name in MAT_CRITTERS_EXTRA:
                new_cat, new_sub = "world", "crt"
            elif name in MAT_TO_BLOCKS_BLK or (re.search(r"\b(Block|Brick|Slab|Plating|Panels?|Beam|Pillar|Pipes|Sheets|Siding|Energy Barrier|Plate|Glass|Stone|Dirt|Mud|Clay|Ash|Snow|Ice|Sand|Obsidian|Coralstone|Planty Mush|Cobblestone|Granite|Marble|Silt|Slush|Hive|Crispy Honey|Meteorite|Aetherium|Smooth|Sandstone|Crimstone|Ebonstone|Pearlstone|Astral Clay)\b", name) and name not in ("Cobweb", "Silk", "Coral", "Jungle Spores", "Sea Prism")):
                if name in MAT_TO_BLOCKS_BLK or name in ("Cinderplate", "Elumplate", "Havocplate", "Navyplate", "Onyxplate", "Plagueplate") or re.search(r"(plate|brick|block|slab|plating|panel|pillar|beam|pipe|sheet|siding|barrier|glass|stone|dirt|mud|clay|ash|snow|ice|sand|obsidian|mush)", low):
                    new_cat, new_sub = "blocks", "blk"
                else:
                    new_cat, new_sub = "materials", "drp"
            elif re.search(r"\b(Daybloom|Moonglow|Blinkroot|Deathweed|Waterleaf|Fireblossom|Shiverthorn|Seeds|Moss|Bamboo|Cactus|Pumpkin|Vine|Spores|Coral|Shell|Kelp|Marigold|Bloodroot|Pear|Peach|Husk|Leaf|Petal|Root|Berry|Flower|Blossom|Grass|Acorn|Herb|Algae|Plant)\b", name) and name != "Mollusk Husk":
                new_cat, new_sub = "materials", "pln"
            else:
                new_cat, new_sub = "materials", "drp"

        # Step 24: Blocks (3,539) & Remaining Misc -> Loot & World (461 live)
        elif orig_cat == "blocks":
            if name == "Strange Plant":
                new_cat, new_sub = "materials", "pln"
            else:
                new_cat = "blocks"
                new_sub = _classify_block_sub(it)
        else:
            # Remaining misc
            if re.search(r"\b(Paint|Coating)$", name):
                new_cat, new_sub = "tools", "bld"
            elif (
                wp in ("Wall_Mounted_Bulbs", "Laboratory_furniture", "Turrets", "Torches", "Pianos", "Cages", "Sofas", "Basins", "Vents", "Platforms", "Beds", "Grandfather_Clocks", "Candles", "Sconce")
                or name in ("Giant Plantera Bulb", "Gas Trap", "Used Gas Trap")
                or re.search(r"Team (Block|Platform)$", name)
            ):
                new_cat = "blocks"
                new_sub = _classify_block_sub(it)
            elif name in ("Drumstick", "Marshmallow on a Stick"):
                new_cat, new_sub = "consumables", "fod"
            elif name == "Smoke Bomb":
                new_cat, new_sub = "consumables", "vch"
            elif re.search(r"\b(Seeds?|Gemcorn|Sapling|Fertilizer)\b", name) or name in ("Sanguine Tangerine Plant", "Small Spine"):
                new_cat, new_sub = "world", "sed"
            elif name in CRITTER_NAMES_MAT:
                new_cat, new_sub = "world", "crt"
            else:
                new_cat, new_sub = "world", "nov"

        it["cat"] = new_cat
        it["sub"] = new_sub
        out.append(it)

    return out


if __name__ == "__main__":
    import collections
    import json
    from pathlib import Path

    js_path = Path(__file__).resolve().parent.parent / "data" / "calamity-data.js"
    raw = js_path.read_text(encoding="utf-8").strip()
    data = json.loads(raw[len("window.CALAMITY_DATA="):-1])
    classified = classify_items(
        data["items"],
        data["armorSets"],
        data["anyGroups"],
        data["guides"],
        prune_stubs=True,
    )
    print(f"Classified {len(classified)} live items (from {len(data['items'])})")
    cat_counts = collections.Counter(x["cat"] for x in classified)
    sub_counts = collections.Counter((x["cat"], x["sub"]) for x in classified)
    slug_to_cats: dict[str, set[str]] = collections.defaultdict(set)
    for c, s in sub_counts:
        slug_to_cats[s].add(c)
    collisions = {s: sorted(cs) for s, cs in slug_to_cats.items() if len(cs) > 1}
    print(f"Distinct cats: {len(cat_counts)} | Distinct sub slugs: {len(slug_to_cats)} | Collisions: {collisions}")
    print(f"mat=1: {sum(1 for x in classified if x.get('mat'))} | ammo=1: {sum(1 for x in classified if x.get('ammo'))} | aCls: {sum(1 for x in classified if x.get('aCls'))}")
    for c in CANONICAL_CATS:
        subs = [(s, sub_counts[(c, s)]) for s in VALID_SUBS_BY_CAT[c]]
        print(f"  {c:12s} {cat_counts[c]:5d}  ->  " + " ".join(f"{s}:{n}" for s, n in subs))
    # Check invalid subs
    invalid = [(x["name"], x["cat"], x["sub"]) for x in classified if x["sub"] not in VALID_SUBS_BY_CAT.get(x["cat"], ())]
    if invalid:
        print("INVALID:", invalid[:20])
