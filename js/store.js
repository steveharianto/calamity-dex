/* CalamityDex — Data Store, O(1) Indexes, Recipe & Query Engine */
(() => {
  "use strict";

  const DATA = window.CALAMITY_DATA;
  if (!DATA || !Array.isArray(DATA.items)) {
    const body = document.getElementById("detailBody");
    if (body) {
      body.innerHTML =
        '<div class="card">Failed to load <code>data/calamity-data.js</code>. Run the CalamityDex data pipeline first.</div>';
    }
    return;
  }

  const WATCHLIST_KEY = "calamitydex_watchlist";
  const RECENT_KEY = "cd_recent_queries";
  const PERM_UPGRADES_KEY = "cd_perm_upgrades";

  const VERSIONS = DATA.versions || { terraria: "1.4.4.9", calamity: "2.2.4" };
  const STATS = DATA.stats || {};
  const ITEMS = DATA.items;
  const BOSSES = DATA.bosses || [];
  const NPCS = DATA.npcs || [];
  const EVENTS = DATA.events || [];
  const BEST_MODIFIERS = DATA.bestModifiers || [];
  const MODIFIERS = DATA.modifiers || [];
  const ENCHANTMENTS = DATA.enchantments || { meta: {}, enchantments: [], exhume: [] };
  const REFORGE_TIERS = DATA.reforgeTiers || {};
  const TINKERER_VOUCHERS = DATA.tinkererVouchers || [];
  const BUFFS = DATA.buffs || [];
  const FISHING_GUIDE = DATA.fishingGuide || {};
  const BIOMES = DATA.biomes || [];
  const ENEMIES = DATA.enemies || [];
  const MOBILITY = DATA.mobility || { wings: [], hooks: [], mounts: [] };
  const ARMOR_SETS = DATA.armorSets || {};
  const ANY_GROUPS = DATA.anyGroups || {};
  const GUIDES = DATA.guides || {};
  const PROGRESSION_GRID = DATA.progressionGrid || { stages: [], mainBossChain: [] };

  const CATEGORIES = [
    { id: "all", label: "All Items", pillLabel: "All" },
    { id: "weapons", label: "Weapons", pillLabel: "Weapons" },
    { id: "armor", label: "Armor", pillLabel: "Armor" },
    { id: "accessories", label: "Accessories", pillLabel: "Accessories" },
    { id: "tools", label: "Tools", pillLabel: "Tools" },
    { id: "consumables", label: "Consumables", pillLabel: "Consumables" },
    { id: "ammo", label: "Ammo", pillLabel: "Ammo" },
    { id: "materials", label: "Materials", pillLabel: "Materials" },
    { id: "summons", label: "Summons", pillLabel: "Summons" },
    { id: "stations", label: "Stations", pillLabel: "Stations" },
    { id: "blocks", label: "Blocks & Decor", pillLabel: "Blocks" },
    { id: "vanity", label: "Vanity & Audio", pillLabel: "Vanity" },
    { id: "world", label: "Loot & World", pillLabel: "Loot" },
  ];

  // All 102 live globally unique 3-char Level-2 subcategory slugs (00 §2.2)
  const SUB_LIST = [
    // Weapons — Melee (7)
    { cat: "weapons", cls: "Melee", sub: "swd", label: "Broadswords", pillLabel: "Swords", aliases: ["sword", "swords", "broadsword", "broadswords", "blade", "blades"] },
    { cat: "weapons", cls: "Melee", sub: "spr", label: "Spears & Lances", pillLabel: "Spears", aliases: ["spear", "spears", "lance", "lances", "pike", "trident", "halberd"] },
    { cat: "weapons", cls: "Melee", sub: "yoy", label: "Yo-yos", pillLabel: "Yo-yos", aliases: ["yoyo", "yoyos", "yo-yo", "yo-yos"] },
    { cat: "weapons", cls: "Melee", sub: "rng", label: "Boomerangs & Hammers", pillLabel: "Rangs", aliases: ["rang", "rangs", "boomerang", "boomerangs", "hammer", "chakram"] },
    { cat: "weapons", cls: "Melee", sub: "fla", label: "Flails & Chains", pillLabel: "Flails", aliases: ["flail", "flails", "mace", "chain"] },
    { cat: "weapons", cls: "Melee", sub: "shr", label: "Shortswords", pillLabel: "Shortswords", aliases: ["shortsword", "shortswords", "shiv", "dagger-melee"] },
    { cat: "weapons", cls: "Melee", sub: "msp", label: "Claws, Scythes & Misc", pillLabel: "Misc", aliases: ["melee-misc", "claws", "melee-scythe", "gauntlet"] },
    // Weapons — Ranged (7)
    { cat: "weapons", cls: "Ranged", sub: "gun", label: "Guns & Rifles", pillLabel: "Guns", aliases: ["gun", "guns", "rifle", "rifles", "pistol", "shotgun", "smg", "sniper"] },
    { cat: "weapons", cls: "Ranged", sub: "bow", label: "Bows", pillLabel: "Bows", aliases: ["bow", "bows", "greatbow", "railbow"] },
    { cat: "weapons", cls: "Ranged", sub: "lnc", label: "Launchers & Cannons", pillLabel: "Launchers", aliases: ["launcher", "launchers", "cannon", "cannons", "rocket-launcher"] },
    { cat: "weapons", cls: "Ranged", sub: "dsp", label: "Darts & Specialist", pillLabel: "Darts", aliases: ["dart-gun", "dart-guns", "specialist", "blowpipe", "harpoon"] },
    { cat: "weapons", cls: "Ranged", sub: "flm", label: "Flamethrowers", pillLabel: "Flamers", aliases: ["flamer", "flamers", "flamethrower", "flamethrowers", "sprayer"] },
    { cat: "weapons", cls: "Ranged", sub: "thr", label: "Thrown Consumables", pillLabel: "Thrown", aliases: ["thrown", "throwing", "beenade", "molotov"] },
    { cat: "weapons", cls: "Ranged", sub: "rep", label: "Repeaters", pillLabel: "Repeaters", aliases: ["repeater", "repeaters", "crossbow", "shotbow"] },
    // Weapons — Magic (4)
    { cat: "weapons", cls: "Magic", sub: "wnd", label: "Staves & Wands", pillLabel: "Staves", aliases: ["staff", "staves", "wand", "wands", "scepter"] },
    { cat: "weapons", cls: "Magic", sub: "tom", label: "Tomes & Instruments", pillLabel: "Tomes", aliases: ["tome", "tomes", "spellbook", "book", "instrument"] },
    { cat: "weapons", cls: "Magic", sub: "mgn", label: "Magic Guns & Beams", pillLabel: "Magic Guns", aliases: ["magic-gun", "magic-guns", "laser", "beam", "prism"] },
    { cat: "weapons", cls: "Magic", sub: "mrl", label: "Relic & Misc Spells", pillLabel: "Relics", aliases: ["magic-relic", "magic-misc", "spell", "spells", "artifact"] },
    // Weapons — Summon (4)
    { cat: "weapons", cls: "Summon", sub: "mns", label: "Minions", pillLabel: "Minions", aliases: ["minion", "minions", "summon-staff"] },
    { cat: "weapons", cls: "Summon", sub: "snt", label: "Sentries", pillLabel: "Sentries", aliases: ["sentry", "sentries", "summon-turret"] },
    { cat: "weapons", cls: "Summon", sub: "whp", label: "Whips", pillLabel: "Whips", aliases: ["whip", "whips"] },
    { cat: "weapons", cls: "Summon", sub: "ssp", label: "Focus & Special", pillLabel: "Focus", aliases: ["summon-focus", "summon-special", "focus"] },
    // Weapons — Rogue (6)
    { cat: "weapons", cls: "Rogue", sub: "rkn", label: "Knives & Daggers", pillLabel: "Knives", aliases: ["knife", "knives", "dagger", "daggers", "kunai"] },
    { cat: "weapons", cls: "Rogue", sub: "rsp", label: "Javelins & Spears", pillLabel: "Spears", aliases: ["javelin", "javelins", "rogue-spear", "rogue-spears", "skewer"] },
    { cat: "weapons", cls: "Rogue", sub: "rrg", label: "Boomerangs & Disks", pillLabel: "Rangs", aliases: ["rogue-rang", "disk", "disks", "shuriken", "glaive"] },
    { cat: "weapons", cls: "Rogue", sub: "rbm", label: "Bombs & Flasks", pillLabel: "Bombs", aliases: ["bomb", "bombs", "rogue-bomb", "grenade", "rogue-flask"] },
    { cat: "weapons", cls: "Rogue", sub: "rsc", label: "Scythes", pillLabel: "Scythes", aliases: ["scythe", "scythes", "rogue-scythe", "reaper"] },
    { cat: "weapons", cls: "Rogue", sub: "rms", label: "Axes, Spiky Balls & Misc", pillLabel: "Misc", aliases: ["rogue-misc", "spiky-ball", "thrown-axe"] },
    // Weapons — Classless (1)
    { cat: "weapons", cls: "Classless", sub: "cls", label: "Classless", pillLabel: "Classless", aliases: ["classless", "unclassed"] },
    // Armor (4)
    { cat: "armor", sub: "hed", label: "Helmets & Headgear", pillLabel: "Helmets", aliases: ["head", "helm", "helms", "helmet", "helmets", "headgear"] },
    { cat: "armor", sub: "bdy", label: "Chestplates & Robes", pillLabel: "Chestplates", aliases: ["body", "chest", "chestplate", "chestplates", "robe", "robes", "breastplate"] },
    { cat: "armor", sub: "leg", label: "Leggings & Greaves", pillLabel: "Leggings", aliases: ["legs", "leggings", "greaves", "boots-armor", "pants"] },
    { cat: "armor", sub: "slo", label: "Standalone Pieces", pillLabel: "Standalone", aliases: ["standalone", "single", "non-set", "misc-armor"] },
    // Accessories (8)
    { cat: "accessories", sub: "cmb", label: "Combat & Class", pillLabel: "Combat", aliases: ["combat", "class-acc", "emblem", "damage-acc"] },
    { cat: "accessories", sub: "def", label: "Defense & Immunity", pillLabel: "Defense", aliases: ["defense", "immunity", "shield", "shields", "ankh", "tank"] },
    { cat: "accessories", sub: "mob", label: "Boots, Jump & Dashes", pillLabel: "Mobility", aliases: ["mobility", "boots", "dash", "balloon", "movement"] },
    { cat: "accessories", sub: "wng", label: "Wings & Flight", pillLabel: "Wings", aliases: ["wing", "wings", "flight", "tracers", "hoverboard", "jetpack"] },
    { cat: "accessories", sub: "aut", label: "Building & Economy", pillLabel: "Utility", aliases: ["acc-utility", "building-acc", "economy", "luck-acc", "voodoo"] },
    { cat: "accessories", sub: "div", label: "Abyss & Diving", pillLabel: "Diving", aliases: ["diving", "abyss", "swim", "water-acc", "flippers"] },
    { cat: "accessories", sub: "afh", label: "Fishing", pillLabel: "Fishing", aliases: ["fishing-acc", "bobber", "tackle"] },
    { cat: "accessories", sub: "inf", label: "Informational", pillLabel: "Info", aliases: ["info", "informational", "pda", "gps", "meter"] },
    // Tools (8)
    { cat: "tools", sub: "min", label: "Pickaxes & Multi-Tools", pillLabel: "Pickaxes", aliases: ["pick", "pickaxe", "pickaxes", "drill", "drills", "mining"] },
    { cat: "tools", sub: "axe", label: "Axes & Hammers", pillLabel: "Axes", aliases: ["axe", "axes", "hamaxe", "chainsaw", "tool-hammer"] },
    { cat: "tools", sub: "hok", label: "Hooks", pillLabel: "Hooks", aliases: ["hook", "hooks", "grapple", "grappling", "grappling-hook"] },
    { cat: "tools", sub: "tfh", label: "Fishing & Nets", pillLabel: "Fishing", aliases: ["rod", "rods", "fishing-rod", "fishing-rods", "bug-net", "nets"] },
    { cat: "tools", sub: "tel", label: "Teleport & Pylons", pillLabel: "Teleport", aliases: ["teleport", "pylon", "pylons", "recall-tool", "mirror", "shellphone", "conch"] },
    { cat: "tools", sub: "ter", label: "Explosives & Terraform", pillLabel: "Explosives", aliases: ["explosive", "explosives", "terraform", "solution", "solutions", "clentaminator", "bucket", "sponge"] },
    { cat: "tools", sub: "bld", label: "Wiring, Paint & Building", pillLabel: "Building", aliases: ["building", "paint", "paints", "coating", "coatings", "wrench", "rope"] },
    { cat: "tools", sub: "tut", label: "Toggles, Storage & Light", pillLabel: "Utility", aliases: ["tool-utility", "toggle", "toggles", "storage-tool", "glowstick", "spawn-blocker"] },
    // Consumables (8)
    { cat: "consumables", sub: "fod", label: "Food & Drinks", pillLabel: "Food", aliases: ["food", "drink", "drinks", "well-fed", "meal"] },
    { cat: "consumables", sub: "ubf", label: "Utility & Recall", pillLabel: "Utility", aliases: ["utility-potion", "recall", "recall-potion", "buff-utility"] },
    { cat: "consumables", sub: "prm", label: "Perm Upgrades", pillLabel: "Upgrades", aliases: ["perm-upgrade", "perm-upgrades", "permanent", "permanent-upgrade", "permanent-upgrades", "upgrade", "upgrades"] },
    { cat: "consumables", sub: "cbf", label: "Combat Buffs", pillLabel: "Combat", aliases: ["combat-potion", "combat-buff", "combat-buffs", "buff-potion"] },
    { cat: "consumables", sub: "alc", label: "Alcohols", pillLabel: "Alcohols", aliases: ["alcohol", "alcohols", "booze", "keg", "ale"] },
    { cat: "consumables", sub: "hel", label: "Healing & Mana", pillLabel: "Heal/MP", aliases: ["heal", "healing", "mana", "mana-potion", "healing-potion", "potion"] },
    { cat: "consumables", sub: "vch", label: "Vouchers & Misc", pillLabel: "Vouchers", aliases: ["voucher", "vouchers", "tinkerer-voucher", "smoke-bomb"] },
    { cat: "consumables", sub: "flk", label: "Flasks", pillLabel: "Flasks", aliases: ["flask", "flasks", "weapon-flask"] },
    // Ammo (6)
    { cat: "ammo", sub: "bul", label: "Bullets", pillLabel: "Bullets", aliases: ["bullet", "bullets", "round", "rounds"] },
    { cat: "ammo", sub: "arr", label: "Arrows", pillLabel: "Arrows", aliases: ["arrow", "arrows", "quiver"] },
    { cat: "ammo", sub: "rkt", label: "Rockets & Shells", pillLabel: "Rockets", aliases: ["rocket", "rockets", "shell", "shells", "cannonball"] },
    { cat: "ammo", sub: "drt", label: "Darts", pillLabel: "Darts", aliases: ["dart", "darts", "ammo-dart"] },
    { cat: "ammo", sub: "flr", label: "Flares", pillLabel: "Flares", aliases: ["flare", "flares"] },
    { cat: "ammo", sub: "asp", label: "Special Ammo", pillLabel: "Special", aliases: ["special-ammo", "bolt", "bolts", "stake", "nail"] },
    // Materials (8)
    { cat: "materials", sub: "ore", label: "Ores & Bars", pillLabel: "Ores", aliases: ["ore", "ores", "bar", "bars", "ingot"] },
    { cat: "materials", sub: "bmt", label: "Boss & Progression", pillLabel: "Boss", aliases: ["boss-mat", "boss-material", "boss-drop", "progression-mat"] },
    { cat: "materials", sub: "sol", label: "Souls & Essences", pillLabel: "Souls", aliases: ["soul", "souls", "essence", "essences", "fragment", "fragments"] },
    { cat: "materials", sub: "gem", label: "Gems & Crystals", pillLabel: "Gems", aliases: ["gem", "gems", "crystal", "crystals", "pearl", "pearls"] },
    { cat: "materials", sub: "pln", label: "Herbs, Woods & Fossils", pillLabel: "Herbs", aliases: ["herb", "herbs", "wood", "woods", "plant", "plants", "fossil", "fossils", "mushroom", "moss"] },
    { cat: "materials", sub: "drp", label: "Mob Drops & Parts", pillLabel: "Drops", aliases: ["mob-drop", "mob-drops", "drop-mat", "part", "parts", "drop"] },
    { cat: "materials", sub: "mfn", label: "Ingredient Fish", pillLabel: "Fish", aliases: ["ingredient-fish", "potion-fish", "alchemy-fish"] },
    { cat: "materials", sub: "tch", label: "Arsenal Tech", pillLabel: "Tech", aliases: ["tech", "arsenal", "arsenal-tech", "draedon", "power-cell", "scrap"] },
    // Summons (6)
    { cat: "summons", sub: "bsm", label: "Boss Summons", pillLabel: "Boss", aliases: ["boss-summon", "boss-summons", "spawner", "boss-item"] },
    { cat: "summons", sub: "evn", label: "Event & Weather", pillLabel: "Events", aliases: ["event-summon", "event-summons", "weather", "terminus", "boss-rush"] },
    { cat: "summons", sub: "mnt", label: "Mounts & Skates", pillLabel: "Mounts", aliases: ["mount", "mounts", "skates", "roller-skates"] },
    { cat: "summons", sub: "mct", label: "Minecarts", pillLabel: "Carts", aliases: ["cart", "carts", "minecart", "minecarts"] },
    { cat: "summons", sub: "lpt", label: "Light Pets", pillLabel: "Light Pets", aliases: ["light-pet", "light-pets", "lightpet"] },
    { cat: "summons", sub: "pet", label: "Pets & Town Pets", pillLabel: "Pets", aliases: ["pet", "pets", "town-pet", "town-pets", "license"] },
    // Stations (3)
    { cat: "stations", sub: "cor", label: "Core Crafting & Labs", pillLabel: "Core", aliases: ["core-station", "core-stations", "crafting-station", "lab", "forge", "anvil", "codebreaker"] },
    { cat: "stations", sub: "buf", label: "Buff Stations & Candles", pillLabel: "Buff", aliases: ["buff-station", "buff-stations", "candle", "candles", "effigy", "effigies"] },
    { cat: "stations", sub: "dec", label: "Decorative Variants", pillLabel: "Decorative", aliases: ["decorative", "bench", "benches", "work-bench", "bookcase", "sink"] },
    // Blocks (9)
    { cat: "blocks", sub: "frn", label: "Doors, Beds & Props", pillLabel: "Decor", aliases: ["furniture", "decor", "door", "doors", "bed", "beds", "cage", "cages", "pot", "tombstone", "fountain"] },
    { cat: "blocks", sub: "lgt", label: "Lighting & Torches", pillLabel: "Light", aliases: ["lighting", "light", "torch", "torches", "lantern", "campfire", "chandelier", "lamp"] },
    { cat: "blocks", sub: "set", label: "Chests, Tables & Seating", pillLabel: "Seating", aliases: ["seating", "chest", "chests", "table", "tables", "chair", "chairs", "sofa", "dresser", "storage"] },
    { cat: "blocks", sub: "blk", label: "Blocks & Platforms", pillLabel: "Blocks", aliases: ["block", "blocks", "terrain", "brick", "bricks", "platform", "platforms", "sand", "slab"] },
    { cat: "blocks", sub: "wal", label: "Walls & Fences", pillLabel: "Walls", aliases: ["wall", "walls", "fence", "fences", "wallpaper"] },
    { cat: "blocks", sub: "bnr", label: "Banners", pillLabel: "Banners", aliases: ["banner", "banners"] },
    { cat: "blocks", sub: "wir", label: "Traps, Wiring & Turrets", pillLabel: "Wiring", aliases: ["wiring", "wire", "trap", "traps", "turret", "turrets", "switch", "timer", "track"] },
    { cat: "blocks", sub: "trp", label: "Statues, Trophies & Relics", pillLabel: "Statues", aliases: ["statue", "statues", "trophy", "trophies", "relic", "relics"] },
    { cat: "blocks", sub: "art", label: "Paintings", pillLabel: "Art", aliases: ["painting", "paintings", "art", "wall-art", "canvas"] },
    // Vanity (6)
    { cat: "vanity", sub: "out", label: "Outfits & Costumes", pillLabel: "Outfits", aliases: ["outfit", "outfits", "costume", "costumes", "vanity-set"] },
    { cat: "vanity", sub: "mbx", label: "Music Boxes", pillLabel: "Music", aliases: ["music", "music-box", "music-boxes", "musicbox", "audio", "song"] },
    { cat: "vanity", sub: "dye", label: "Dyes & Hair Dyes", pillLabel: "Dyes", aliases: ["dye", "dyes", "hair-dye", "hair-dyes", "shampoo"] },
    { cat: "vanity", sub: "dev", label: "Dev & Donor Sets", pillLabel: "Dev Sets", aliases: ["dev", "dev-set", "dev-sets", "donor", "patreon"] },
    { cat: "vanity", sub: "mno", label: "Monoliths & Filters", pillLabel: "Monoliths", aliases: ["monolith", "monoliths", "filter", "globe", "projector"] },
    { cat: "vanity", sub: "msk", label: "Boss Masks", pillLabel: "Masks", aliases: ["mask", "masks", "boss-mask", "boss-masks"] },
    // Loot & World (7 live)
    { cat: "world", sub: "bag", label: "Bags & Crates", pillLabel: "Bags", aliases: ["bag", "bags", "treasure-bag", "boss-bag", "crate", "crates", "fishing-crate", "grab-bag", "present"] },
    { cat: "world", sub: "key", label: "Keys & Locks", pillLabel: "Keys", aliases: ["key", "keys", "biome-key", "lock"] },
    { cat: "world", sub: "lor", label: "Lore & Schematics", pillLabel: "Lore", aliases: ["lore", "schematic", "schematics", "lore-item", "lore-items"] },
    { cat: "world", sub: "crt", label: "Critters & Bait", pillLabel: "Critters", aliases: ["critter", "critters", "bait", "baits", "bug", "bugs"] },
    { cat: "world", sub: "qfs", label: "Quest Fish", pillLabel: "Quest Fish", aliases: ["quest-fish", "questfish", "angler-fish", "angler"] },
    { cat: "world", sub: "sed", label: "Seeds & Farming", pillLabel: "Seeds", aliases: ["seed", "seeds", "acorn", "gemcorn", "gemcorns", "sapling", "fertilizer", "farming"] },
    { cat: "world", sub: "nov", label: "Golf, Kites & Novelty", pillLabel: "Novelty", aliases: ["novelty", "golf", "kite", "kites", "coin", "coins", "firework", "fireworks", "large-gem", "toy"] },
  ];

  const SUB_META = {};
  const SUB_BY_CAT = {};
  const SUB_BY_SLUG = {};
  const SUB_BY_ALIAS = new Map();
  const WEAPON_SUBS_BY_CLS = {
    Melee: [],
    Ranged: [],
    Magic: [],
    Summon: [],
    Rogue: [],
    Classless: [],
  };

  for (const entry of SUB_LIST) {
    const key = `${entry.cat}:${entry.sub}`;
    SUB_META[key] = entry;
    SUB_BY_SLUG[entry.sub] = entry;
    if (!SUB_BY_CAT[entry.cat]) SUB_BY_CAT[entry.cat] = [];
    SUB_BY_CAT[entry.cat].push(entry);
    if (entry.cat === "weapons" && entry.cls && WEAPON_SUBS_BY_CLS[entry.cls]) {
      WEAPON_SUBS_BY_CLS[entry.cls].push(entry);
    }
    const normSlug = entry.sub.toLowerCase();
    SUB_BY_ALIAS.set(normSlug, entry);
    SUB_BY_ALIAS.set(key.toLowerCase(), entry);
    for (const al of entry.aliases || []) {
      const n = al.toLowerCase();
      if (!SUB_BY_ALIAS.has(n)) SUB_BY_ALIAS.set(n, entry);
    }
  }

  function getSubMeta(item) {
    if (!item || !item.cat || !item.sub) return null;
    return SUB_META[`${item.cat}:${item.sub}`] || null;
  }

  function resolveSubToken(tok) {
    if (!tok) return null;
    const raw = String(tok).trim().toLowerCase().replace(/[_\s]+/g, "-");
    if (!raw) return null;
    if (raw === "fish") {
      const entries = [
        SUB_META["accessories:afh"],
        SUB_META["tools:tfh"],
        SUB_META["materials:mfn"],
      ].filter(Boolean);
      return {
        type: "union",
        entries,
        slugs: new Set(entries.map((e) => e.sub)),
        cat: null,
        sub: null,
        label: "Fish & Fishing",
      };
    }
    const directKey = raw.includes(":") ? raw : null;
    if (directKey && SUB_META[directKey]) {
      const e = SUB_META[directKey];
      return { type: "single", entry: e, entries: [e], slugs: new Set([e.sub]), cat: e.cat, sub: e.sub, label: e.label };
    }
    const hit = SUB_BY_SLUG[raw] || SUB_BY_ALIAS.get(raw) || SUB_BY_ALIAS.get(raw.replace(/-/g, ""));
    if (hit) {
      return { type: "single", entry: hit, entries: [hit], slugs: new Set([hit.sub]), cat: hit.cat, sub: hit.sub, label: hit.label };
    }
    return null;
  }

  const CAT_ALIASES = {
    all: "all",
    weapon: "weapons",
    weapons: "weapons",
    armor: "armor",
    armour: "armor",
    acc: "accessories",
    accessory: "accessories",
    accessories: "accessories",
    tool: "tools",
    tools: "tools",
    consumable: "consumables",
    consumables: "consumables",
    potion: "consumables",
    potions: "consumables",
    ammo: "ammo",
    ammunition: "ammo",
    mat: "materials",
    mats: "materials",
    material: "materials",
    materials: "materials",
    summon: "summons",
    summons: "summons",
    station: "stations",
    stations: "stations",
    block: "blocks",
    blocks: "blocks",
    decor: "blocks",
    vanity: "vanity",
    cosmetic: "vanity",
    audio: "vanity",
    world: "world",
    loot: "world",
    misc: "world",
  };

  const ACLS_MAP = {
    m: "melee",
    r: "ranged",
    g: "magic",
    s: "summon",
    k: "rogue",
  };

  const REFERENCE_GROUPS = [
    {
      id: "combat",
      label: "Combat & Mechanics",
      ids: ["tier-list", "calamity-modes", "rogue-stealth", "modifiers", "mechanics"],
    },
    {
      id: "world",
      label: "World & Progression",
      ids: ["arsenal-abyss", "housing", "shimmer"],
    },
    {
      id: "gear",
      label: "Gear, Brewing & Fishing",
      ids: ["mobility", "alchemy", "fishing"],
    },
  ];

  const SOURCES = [
    ["all", "Any"],
    ["craft", "Craft"],
    ["shimmer", "Shimmer"],
    ["exhume", "Exhume"],
    ["drop", "Drop"],
    ["loot", "Chest/Crate"],
    ["buy", "Buy"],
  ];

  // Fixed Encyclopedia subfilters (00 §3.1 — zero overlaps, zero duplicate Mod pills)
  const SECTION_SUBFILTERS = {
    enemies: [
      ["all", "All"],
      ["Enemy", "Enemies"],
      ["Mini-Boss", "Mini-Bosses"],
      ["Critter", "Critters"],
    ],
    buffs: [
      ["all", "All"],
      ["Debuff", "Debuffs"],
      ["Flask", "Flasks"],
      ["Buff", "Buffs"],
      ["Station", "Stations"],
      ["Alcohol", "Alcohols"],
      ["Candle", "Candles"],
    ],
    bosses: [
      ["all", "All"],
      ["Main", "Main"],
      ["Mini-Boss", "Mini-Boss"],
      ["Event", "Event"],
      ["Hidden", "Hidden"],
    ],
    npcs: [
      ["all", "All"],
      ["Pre-HM", "Pre-HM"],
      ["Hardmode", "Hardmode"],
      ["Post-ML", "Post-ML"],
      ["Wandering", "Wandering"],
      ["Town Pet", "Pets & Slimes"],
    ],
    events: [
      ["all", "All"],
      ["Pre-Hardmode", "Pre-HM"],
      ["Hardmode", "Hardmode"],
      ["Post-Moon Lord", "Post-ML"],
      ["Weather", "Weather"],
      ["Seasonal", "Seasonal"],
    ],
    biomes: [
      ["all", "All"],
      ["Surface", "Surface & Space"],
      ["Underground", "Underground & Hell"],
      ["Evil", "Evil & HM"],
      ["Structures", "Structures & Labs"],
      ["Special", "Special"],
    ],
  };

  const ICONIC_ITEMS = [
    "Exoblade",
    "Zenith",
    "Murasama",
    "Auric Tesla Royal Helm",
    "Scarlet Devil",
    "Miracle Matter",
    "Ark of the Cosmos",
    "Shattered Community",
    "Terraspark Boots",
    "Ankh Shield",
    "Terra Blade",
    "Rod of Discord",
  ];

  const KEY_BOSSES = [
    "Supreme Witch, Calamitas",
    "Exo Mechs",
    "The Devourer of Gods",
    "Moon Lord",
    "Yharon, Dragon of Rebirth",
    "Providence, the Profaned Goddess",
    "Plantera",
    "Wall of Flesh",
    "Desert Scourge",
    "Eye of Cthulhu",
  ];

  const GUIDE_IDS = new Set([
    "shimmer",
    "housing",
    "alchemy",
    "fishing",
    "mechanics",
    "calamity-modes",
    "rogue-stealth",
    "arsenal-abyss",
    "tier-list",
    "vanilla-changes",
    "combat-mechanics",
    "wiki-encyclopedia",
    "lore-archive",
  ]);

  const shimmerRecipeTotal = ITEMS.reduce(
    (sum, it) => sum + (it.rec ? it.rec.filter((r) => r.sh).length : 0),
    0
  );
  const cratePairsCount = (FISHING_GUIDE.cratePairs || []).length;
  const questFishTotal = ITEMS.filter((it) => Boolean(it.qf)).length;
  const mobilityTotal =
    (MOBILITY.wings || []).length +
    (MOBILITY.hooks || []).length +
    (MOBILITY.mounts || []).length;
  const enchCount = (ENCHANTMENTS.enchantments || []).length;

  const REFERENCE_PAGES = [
    {
      id: "shimmer",
      name: "Shimmer Encyclopedia & Permanent Upgrades",
      short: "Shimmer & Upgrades",
      icon: "✦",
      color: "var(--shimmer)",
      sub: `${shimmerRecipeTotal} transmutations, 23-ore ladder, progression locks & Calamity swaps`,
    },
    {
      id: "housing",
      name: "Housing, Happiness & Pylons",
      short: "Housing & Pylons",
      icon: "⌂",
      color: "var(--npc)",
      sub: "House rules, 5 Calamity NPCs, Town Piggy, 4 Calamity Pylons & happiness formula",
    },
    {
      id: "alchemy",
      name: "Alchemy, Herbs & Blood Orbs",
      short: "Alchemy & Blood Orbs",
      icon: "⚗",
      color: "var(--buff)",
      sub: "Blood Orb brewing, 3 Calamity flasks, 23 Keg alcohols & 4 Wizard candles",
    },
    {
      id: "fishing",
      name: "Fishing & Crates",
      short: "Fishing & Crates",
      icon: "🎣",
      color: "var(--biome)",
      sub: `${cratePairsCount * 2} crates (${cratePairsCount} pairs), 9 fishing accessories, Angler rework & ${questFishTotal} quest fish`,
    },
    {
      id: "modifiers",
      name: "Modifiers, Reforging & Enchantments",
      short: "Modifiers & Enchants",
      icon: "⚒",
      color: "var(--gold)",
      sub: `${MODIFIERS.length} prefixes (incl. Rogue), 6-tier reforge, ${TINKERER_VOUCHERS.length} Vouchers & ${enchCount} Enchantments`,
      pool: "all",
    },
    {
      id: "mobility",
      name: "Wings, Tracers, Hooks & Mounts",
      short: "Wings, Tracers & Mounts",
      icon: "✦",
      color: "var(--accent)",
      sub: `${mobilityTotal} wings, tracers, hooks & mounts — flight time, height, speed & hover`,
      tab: "wings",
    },
    {
      id: "mechanics",
      name: "Core Formulas, DR & Vanilla Changes",
      short: "Formulas, DR & Nerfs",
      icon: "∑",
      color: "var(--accent)",
      sub: "Hyperbolic DR, Defense Damage, Mana Regen, Early HM Ore Rework & QoL",
    },
    {
      id: "calamity-modes",
      name: "Revengeance, Death, Rage & Adrenaline",
      short: "Rage & Adrenaline",
      icon: "🔥",
      color: "var(--cal)",
      sub: "Expert-only Revengeance, Master-only Death, Malice, Rage (9–12s) & Adrenaline (2.5–3.1×)",
    },
    {
      id: "rogue-stealth",
      name: "Rogue Class, Stealth Strikes & Enchantments",
      short: "Rogue & Stealth",
      icon: "❖",
      color: "var(--c-rogue)",
      sub: "Live Stealth calculator, Stealth Strike thresholds, armors & Brimstone Witch Enchants",
    },
    {
      id: "arsenal-abyss",
      name: "Draedon's Labs, Abyss & 28 Perm Upgrades",
      short: "Labs, Abyss & Upgrades",
      icon: "⚙",
      color: "var(--r-da)",
      sub: "6 Bio-center Labs (8,200 cells), 4-layer Abyss survival & persistent 28-upgrade checklist",
    },
    {
      id: "tier-list",
      name: "Weapon Tier List (All Classes × 19 Stages)",
      short: "Weapon Tier List",
      icon: "🏆",
      color: "var(--gold)",
      sub: "All 1,156 weapons ranked S–D across all 6 classes and 19 progression stages (lazy)",
    },
    {
      id: "vanilla-changes",
      name: "Vanilla Balance, Tool Nerfs & Shimmer Exceptions",
      short: "Vanilla Changes",
      icon: "⚖",
      color: "var(--gold)",
      sub: "316 weapon balance, 93 tool balance, 71 drops, 102 Shimmer exceptions & 84 enemy DR (lazy)",
    },
    {
      id: "combat-mechanics",
      name: "Cooldown Rack, Dodge, Lifesteal & HUD Mechanics",
      short: "Combat & Cooldowns",
      icon: "🛡",
      color: "var(--cal)",
      sub: "64 Cooldowns, Dodge, Death Prevention, Lifesteal (36 items), Pierce Resist, Aggro & Rarity (lazy)",
    },
    {
      id: "wiki-encyclopedia",
      name: "Config, Secret Seeds, OST, Controls & Dedicated",
      short: "Config, Seeds & OST",
      icon: "♪",
      color: "var(--accent)",
      sub: "77 Config options, FTW/GFB, 132 OST tracks, 18 keybinds, World Gen, 184 Dedicated & Mods (lazy)",
    },
    {
      id: "lore-archive",
      name: "Lore Items, Draedon's Logs & Status Messages",
      short: "Lore & Messages",
      icon: "📜",
      color: "var(--r-14)",
      sub: "54 full Yharim lore texts, 5 Draedon's Logs & 265 world/boss status messages (lazy)",
    },
  ];

  const REF_IDS = new Set(REFERENCE_PAGES.map((p) => p.id));

  // Fallback stage bands mirror DATA.progressionGrid.stages
  const BANDS = PROGRESSION_GRID.stages || [];

  // 7 item columns (+ 1 sticky Stage column = 8 table columns total)
  const PG_COLS = ["Melee", "Ranged", "Magic", "Summon", "Rogue", "Armor", "Acc"];

  // Strictly equivalent station aliases ONLY — NEVER put Draedon's Forge or Cosmic Anvil inside lower stations!
  const STATION_TO_ITEMS = {
    "Iron / Lead Anvil": ["Iron Anvil", "Lead Anvil"],
    "Pre-Hardmode Anvil": ["Iron Anvil", "Lead Anvil"],
    "Mythril / Orichalcum Anvil": ["Mythril Anvil", "Orichalcum Anvil"],
    "Hardmode Anvil": ["Mythril Anvil", "Orichalcum Anvil"],
    "Adamantite / Titanium Forge": ["Adamantite Forge", "Titanium Forge"],
    "Hardmode Forge": ["Adamantite Forge", "Titanium Forge"],
    "Demon / Crimson Altar": [],
    "Placed Bottle": ["Bottle", "Alchemy Table", "Alchemy Flask"],
    "Cooking Pot": ["Cooking Pot", "Cauldron"],
    "Heavy Work Bench": ["Heavy Assembler"],
    "Heavy Work Bench and Ecto Mist": ["Heavy Assembler"],
    "Heavy Assembler and Ecto Mist": ["Heavy Assembler"],
    "Work Bench and Ecto Mist": ["Work Bench"],
    "Work Bench and Water": ["Work Bench"],
    "Work Bench and Chair": ["Work Bench", "Wooden Chair"],
    "Loom and Ecto Mist": ["Loom"],
    "Iron Anvil and Ecto Mist": ["Iron Anvil", "Lead Anvil"],
    "Mythril / Orichalcum Anvil and Ecto Mist": ["Mythril Anvil", "Orichalcum Anvil"],
    "Ashen Altar and Ecto Mist": ["Ashen Altar"],
    "Bone Welder and Ecto Mist": ["Bone Welder"],
    "Tinkerer's Workshop and Ecto Mist": ["Tinkerer's Workshop"],
    "Ancient Manipulator and Ecto Mist": ["Ancient Manipulator"],
    "Crystal Ball and Honey": ["Crystal Ball"],
    "Crystal Ball and Lava": ["Crystal Ball"],
    "Crystal Ball and Water": ["Crystal Ball"],
    "Sky Mill and Lava": ["Sky Mill"],
    "Sky Mill and Water": ["Sky Mill"],
    "Sky Mill and Snow Biome": ["Sky Mill"],
    "Table and Chair": ["Wooden Table", "Wooden Chair"],
    "Altar of the Accursed (Exhume)": ["Altar of the Accursed"],
  };

  // Separate subsumption display map — rendered ONLY on Draedon's Forge & Cosmic Anvil detail pages!
  const STATION_SUBSUMES = {
    "Cosmic Anvil": [
      "Iron Anvil",
      "Lead Anvil",
      "Mythril Anvil",
      "Orichalcum Anvil",
    ],
    "Draedon's Forge": [
      "Work Bench",
      "Furnace",
      "Hellforge",
      "Adamantite Forge",
      "Titanium Forge",
      "Iron Anvil",
      "Lead Anvil",
      "Mythril Anvil",
      "Orichalcum Anvil",
      "Cosmic Anvil",
      "Tinkerer's Workshop",
      "Wooden Table",
      "Wooden Chair",
      "Demon / Crimson Altar",
      "Ancient Manipulator",
    ],
  };

  const INGREDIENT_ALIASES = {
    "Blue Jellyfish (bait)": "Blue Jellyfish",
    "Green Jellyfish (bait)": "Green Jellyfish",
    "Pink Jellyfish (bait)": "Pink Jellyfish",
  };

  // O(1) lookup maps
  const byName = new Map();
  const byNameLower = new Map();
  const byAliasLower = new Map();
  const byId = new Map();
  const usedIn = new Map();
  const stationRecipes = new Map();
  const searchMeta = new Map();

  const bossByName = new Map();
  const bossByAlias = new Map();
  const bagToBoss = new Map();
  const summonToBosses = new Map();
  const bossDropsMap = new Map();
  const bossSearchMeta = new Map();

  const npcByName = new Map();
  const npcByLower = new Map();
  const npcShopMap = new Map();
  const npcDropsMap = new Map();
  const npcSearchMeta = new Map();

  const eventByName = new Map();
  const eventByLower = new Map();
  const summonToEvents = new Map();
  const bossToEvent = new Map();
  const eventDropsMap = new Map();
  const eventSearchMeta = new Map();

  const buffByName = new Map();
  const buffByLower = new Map();
  const buffSourcesMap = new Map();
  const buffSearchMeta = new Map();

  const biomeByName = new Map();
  const biomeByLower = new Map();
  const biomeByNpcLabel = new Map();
  const biomeHappyNpcsMap = new Map();
  const biomeDropsMap = new Map();
  const biomeSearchMeta = new Map();
  const questFishList = [];

  const enemyByName = new Map();
  const enemyByLower = new Map();
  const enemyDropsMap = new Map();
  const enemySearchMeta = new Map();
  const mobilityByItem = new Map();
  for (const type of ["wings", "hooks", "mounts"]) {
    for (const entry of MOBILITY[type] || []) {
      mobilityByItem.set(entry.name, { type, ...entry });
    }
  }

  function resolveItemByName(name) {
    if (!name) return null;
    const mapped = INGREDIENT_ALIASES[name] || name;
    const low = mapped.toLowerCase();
    return byName.get(mapped) || byNameLower.get(low) || byAliasLower.get(low) || null;
  }

  function resolveStationItems(stationName) {
    if (!stationName) return [];
    if (Object.prototype.hasOwnProperty.call(STATION_TO_ITEMS, stationName)) {
      return STATION_TO_ITEMS[stationName].map((n) => byName.get(n)).filter(Boolean);
    }
    const direct = byName.get(stationName);
    if (direct) return [direct];
    const parts = stationName.split(/\s*(?:\/| and )\s*/i);
    const out = [];
    for (const p of parts) {
      const it = byName.get(p.trim());
      if (it && !out.includes(it)) out.push(it);
    }
    return out;
  }

  function extractStationConditions(stationName) {
    if (!stationName) return [];
    const parts = stationName.split(/\s+and\s+/i);
    if (parts.length <= 1) return [];
    const conds = [];
    for (let i = 1; i < parts.length; i++) {
      const p = parts[i].trim();
      if (p && !byName.has(p)) conds.push(p);
    }
    return conds;
  }

  function raritySortRank(r) {
    if (r === "da") return 11.2;
    const n = Number(r);
    if (n === -13) return 11.6;
    if (n === -12) return 11.5;
    return Number.isFinite(n) ? n : 0;
  }

  // Sync active Calamity values onto modified Vanilla items & reworked buffs before indexing search metadata
  // (keeps calOverrides untouched so Vanilla-Diff cards display exact Vanilla -> Calamity deltas)
  for (const item of ITEMS) {
    const ov = item.calOverrides;
    if (!ov) continue;
    if (Array.isArray(ov.statChanges)) {
      for (const sc of ov.statChanges) {
        const lbl = String(sc.label || "").toLowerCase();
        if ((sc.field === "dmg" || lbl === "damage" || lbl === "base damage") && item.st) {
          const n = Number(sc.calamity);
          if (Number.isFinite(n)) item.st.dmg = n;
        } else if (sc.field === "hm") {
          const cv = String(sc.calamity || "").toLowerCase();
          if (cv.includes("post")) item.hm = 2;
          else if (cv.includes("hardmode")) item.hm = 1;
        }
      }
    }
    if (/moved to post-(?:ml|moon lord|providence|polterghast|dog|devourer|yharon|scal|exo)/i.test(ov.summary || "")) {
      item.hm = 2;
    }
  }

  const CALAMITY_BUFF_SYNC = {
    Ichor: {
      effect:
        "Reduces target Defense by 10 in Calamity Mod (nerfed from -15 DEF in Vanilla; adds +5 damage per hit to every weapon, minion, and projectile).",
      stacking: "Stacks with Betsy's Curse (-40 DEF) for -50 total Defense (down from -55 in Vanilla).",
    },
    Tipsy: {
      effect:
        "Granted by Ale or Sake: +25% melee size, -10% melee speed, +5 Fishing Power, and NO -4 Defense penalty in Calamity Mod (replaces Vanilla's +10% melee dmg/spd, +2% crit, -4 DEF).",
      stacking: "Counts toward the 3-alcohol limit for Alcohol Poisoning (5 with Malnourished).",
    },
    "Chaos State": {
      effect:
        "Blocks Rod of Discord, Normality Relocator, and Spectral Veil teleports entirely while active; in the Abyss, spawns Primordial Wyrm!",
      stacking:
        "Rod of Discord → Rod of Harmony Shimmer upgrade is locked until after both Supreme Witch, Calamitas and Exo Mechs.",
    },
    Shadowflame: {
      effect: "Deals 20 damage per second to enemies (15 DPS to players) with dark purple flames in Calamity Mod.",
    },
    Slow: {
      effect: "Reduces movement speed by -5% per frame in Calamity Mod (reworked from Vanilla's flat -50% horizontal speed).",
    },
    Webbed: {
      effect:
        "Reduces movement speed by -15% per frame in Calamity Mod (reworked from Vanilla's full immobilize; many bosses/enemies are immune).",
    },
    Frozen: {
      effect: "Immobilizes the target in ice; in Calamity Mod, Frozen can now also be inflicted onto enemies!",
    },
    "Acid Venom": {
      effect:
        "Deals 30 DPS to enemies (15 DPS to players) and halts natural life regeneration, plus +15 DPS per stuck Lionfish / Jaws of Oblivion projectile in Calamity Mod (max 6 = +90 DPS).",
    },
    Oiled: {
      effect:
        "Coats enemies in oil, adding +25 DPS bonus to active flame debuffs (also inflicted by Totality Breakers and Draconic Destruction in Calamity Mod).",
    },
  };

  for (const bf of BUFFS) {
    const sync = CALAMITY_BUFF_SYNC[bf.name];
    if (sync) {
      if (sync.effect) bf.effect = sync.effect;
      if (sync.stacking) bf.stacking = sync.stacking;
    } else if (
      bf.calOverrides &&
      bf.calOverrides.calamityEffect &&
      bf.calOverrides.summary &&
      !/^Modified by Calamity Mod\b/i.test(bf.calOverrides.summary)
    ) {
      bf.effect = bf.calOverrides.calamityEffect;
    }
  }

  // Pass 1: Index bosses, NPCs, events, buffs, biomes, enemies
  const bossDropSeen = new Map();
  function addBossDrop(bossName, entry) {
    let seen = bossDropSeen.get(bossName);
    if (!seen) {
      seen = new Set();
      bossDropSeen.set(bossName, seen);
    }
    if (seen.has(entry.item.id)) return;
    seen.add(entry.item.id);
    bossDropsMap.get(bossName).push(entry);
  }

  for (const boss of BOSSES) {
    bossByName.set(boss.name, boss);
    bossByAlias.set(boss.name.toLowerCase(), boss);
    if (boss.aliases) {
      for (const a of boss.aliases) bossByAlias.set(a.toLowerCase(), boss);
    }
    if (boss.bag) bagToBoss.set(boss.bag, boss.name);
    for (const sItem of boss.summonItems || []) {
      const list = summonToBosses.get(sItem) || [];
      if (!list.includes(boss)) list.push(boss);
      summonToBosses.set(sItem, list);
    }
    const extra = [
      boss.tier,
      boss.biome,
      boss.shortSpawn,
      boss.loreItem,
      ...(boss.summonItems || []),
      ...(boss.aliases || []),
      ...(boss.methods || []),
      ...(boss.unlocks || []),
    ].filter(Boolean);
    bossSearchMeta.set(boss.name, {
      nameLower: boss.name.toLowerCase(),
      aliasesLower: (boss.aliases || []).map((a) => a.toLowerCase()),
      extraLower: extra.join(" ").toLowerCase(),
    });
    bossDropsMap.set(boss.name, []);
  }

  for (const npc of NPCS) {
    npcByName.set(npc.name, npc);
    npcByLower.set(npc.name.toLowerCase(), npc);
    npcShopMap.set(npc.name, []);
    npcDropsMap.set(npc.name, []);
    const prefExtra = [];
    if (npc.prefs) {
      for (const grp of [npc.prefs.biome, npc.prefs.npc]) {
        if (!grp) continue;
        prefExtra.push(...(grp.love || []), ...(grp.like || []), ...(grp.dislike || []), ...(grp.hate || []));
      }
    }
    const extra = [
      npc.tier,
      npc.role,
      npc.shortUnlock,
      npc.bestSetup,
      ...(npc.unlock || []),
      ...(npc.services || []),
      ...prefExtra,
    ].filter(Boolean);
    npcSearchMeta.set(npc.name, {
      nameLower: npc.name.toLowerCase(),
      extraLower: extra.join(" ").toLowerCase(),
    });
  }

  const eventDropSeen = new Map();
  function addEventDrop(eventName, entry) {
    let seen = eventDropSeen.get(eventName);
    if (!seen) {
      seen = new Set();
      eventDropSeen.set(eventName, seen);
    }
    if (seen.has(entry.item.id)) return;
    seen.add(entry.item.id);
    eventDropsMap.get(eventName).push(entry);
  }

  for (const ev of EVENTS) {
    eventByName.set(ev.name, ev);
    eventByLower.set(ev.name.toLowerCase(), ev);
    eventDropsMap.set(ev.name, []);
    for (const sItem of ev.summonItems || []) {
      const list = summonToEvents.get(sItem) || [];
      if (!list.includes(ev)) list.push(ev);
      summonToEvents.set(sItem, list);
    }
    for (const bName of ev.bosses || []) {
      if (!bossToEvent.has(bName)) bossToEvent.set(bName, ev);
    }
    const extra = [
      ev.tier,
      ev.time,
      ev.prereq,
      ev.shortTrigger,
      ...(ev.summonItems || []),
      ...(ev.bosses || []),
      ...(ev.triggers || []),
      ...(ev.waves || []),
    ].filter(Boolean);
    eventSearchMeta.set(ev.name, {
      nameLower: ev.name.toLowerCase(),
      extraLower: extra.join(" ").toLowerCase(),
    });
  }

  function findEventForEnv(envStr) {
    if (!envStr) return null;
    const low = envStr.toLowerCase();
    for (const ev of EVENTS) {
      for (const kw of ev.envKeywords || []) {
        if (low.includes(kw)) return ev;
      }
    }
    return null;
  }

  const buffSourceSeen = new Map();
  function addBuffSource(buffName, item) {
    if (!item || !buffSourcesMap.has(buffName)) return;
    let seen = buffSourceSeen.get(buffName);
    if (!seen) {
      seen = new Set();
      buffSourceSeen.set(buffName, seen);
    }
    if (seen.has(item.id)) return;
    seen.add(item.id);
    buffSourcesMap.get(buffName).push(item);
  }

  for (const b of BUFFS) {
    buffByName.set(b.name, b);
    buffByLower.set(b.name.toLowerCase(), b);
    buffSourcesMap.set(b.name, []);
    const extra = [
      b.kind,
      b.element,
      b.shortEffect,
      b.effect,
      b.duration,
      b.stacking,
      ...(b.bossImmunities || []),
      ...(b.extraItems || []),
    ].filter(Boolean);
    buffSearchMeta.set(b.name, {
      nameLower: b.name.toLowerCase(),
      extraLower: extra.join(" ").toLowerCase(),
    });
  }

  const biomeDropSeen = new Map();
  function addBiomeDrop(biomeName, entry) {
    if (!biomeDropsMap.has(biomeName)) return;
    let seen = biomeDropSeen.get(biomeName);
    if (!seen) {
      seen = new Set();
      biomeDropSeen.set(biomeName, seen);
    }
    if (seen.has(entry.item.id)) return;
    seen.add(entry.item.id);
    biomeDropsMap.get(biomeName).push(entry);
  }

  for (const bm of BIOMES) {
    biomeByName.set(bm.name, bm);
    biomeByLower.set(bm.name.toLowerCase(), bm);
    biomeHappyNpcsMap.set(bm.name, { love: [], like: [] });
    biomeDropsMap.set(bm.name, []);
    for (const lbl of bm.npcBiome || []) {
      biomeByNpcLabel.set(lbl.toLowerCase(), bm);
    }
    const extra = [
      bm.tier,
      bm.shortDesc,
      bm.pylon,
      bm.biomeKey,
      bm.biomeWeapon,
      bm.notes,
      ...(bm.ores || []),
      ...(bm.crates || []),
      ...(bm.catches || []),
      ...(bm.bosses || []),
      ...(bm.chests || []),
      ...(bm.envKeywords || []),
    ].filter(Boolean);
    biomeSearchMeta.set(bm.name, {
      nameLower: bm.name.toLowerCase(),
      extraLower: extra.join(" ").toLowerCase(),
    });
  }

  for (const npc of NPCS) {
    const bp = npc.prefs?.biome;
    if (!bp) continue;
    for (const lbl of bp.love || []) {
      const bm = biomeByNpcLabel.get(lbl.toLowerCase());
      if (bm) biomeHappyNpcsMap.get(bm.name).love.push(npc);
    }
    for (const lbl of bp.like || []) {
      const bm = biomeByNpcLabel.get(lbl.toLowerCase());
      if (bm) biomeHappyNpcsMap.get(bm.name).like.push(npc);
    }
  }

  function findBiomeForEnv(envStr) {
    if (!envStr) return null;
    const low = envStr.toLowerCase();
    for (const bm of BIOMES) {
      for (const kw of bm.envKeywords || []) {
        if (low.includes(kw)) return bm;
      }
    }
    return null;
  }

  const enemyDropSeen = new Map();
  function addEnemyDrop(enemyName, entry) {
    if (!enemyDropsMap.has(enemyName)) return;
    let seen = enemyDropSeen.get(enemyName);
    if (!seen) {
      seen = new Set();
      enemyDropSeen.set(enemyName, seen);
    }
    if (seen.has(entry.item.id)) return;
    seen.add(entry.item.id);
    enemyDropsMap.get(enemyName).push(entry);
  }

  function resolveEnemyByName(rawSrc) {
    if (!rawSrc) return null;
    const clean = String(rawSrc).replace(/\s*\(bonus drop\)$/i, "").trim();
    return enemyByName.get(clean) || enemyByLower.get(clean.toLowerCase()) || null;
  }

  for (const en of ENEMIES) {
    enemyByName.set(en.name, en);
    enemyByLower.set(en.name.toLowerCase(), en);
    enemyDropsMap.set(en.name, []);
    const extra = [en.kind, en.env, en.banner, en.bait, en.note].filter(Boolean);
    enemySearchMeta.set(en.name, {
      nameLower: en.name.toLowerCase(),
      extraLower: extra.join(" ").toLowerCase(),
    });
  }

  // Pass 2: Single pass over ITEMS for O(1) lookup, aliases, search meta, drops, bag loot & usedIn
  const usedInSeen = new Map();
  function addUsedIn(targetKey, entry) {
    let arr = usedIn.get(targetKey);
    let seen = usedInSeen.get(targetKey);
    if (!arr) {
      arr = [];
      seen = new Set();
      usedIn.set(targetKey, arr);
      usedInSeen.set(targetKey, seen);
    }
    const sig = `${entry.item.id}|${entry.st}|${entry.sh ? 1 : 0}|${entry.exhume ? 1 : 0}`;
    if (seen.has(sig)) return;
    seen.add(sig);
    arr.push(entry);
  }

  const pendingBagDrops = [];

  for (const item of ITEMS) {
    const nameLower = item.name.toLowerCase();
    byName.set(item.name, item);
    byNameLower.set(nameLower, item);
    byId.set(item.id, item);

    const aliasesLower = [];
    if (Array.isArray(item.aliases)) {
      for (const a of item.aliases) {
        if (!a) continue;
        const al = String(a).toLowerCase();
        aliasesLower.push(al);
        if (!byAliasLower.has(al)) byAliasLower.set(al, item);
      }
    }

    const extra = [];
    if (item.aliases && item.aliases.length) extra.push(...item.aliases);
    const stationsLower = [];

    if (item.rec) {
      for (const r of item.rec) {
        extra.push(r.st);
        stationsLower.push(r.st.toLowerCase());
        const mappedStations = STATION_TO_ITEMS[r.st];
        if (mappedStations) {
          for (const ms of mappedStations) stationsLower.push(ms.toLowerCase());
        }
        const isExh = Boolean(r.exhume || r.st === "Altar of the Accursed (Exhume)");
        for (const [ingName, qty] of r.ings) {
          const canonicalIng = INGREDIENT_ALIASES[ingName] || ingName;
          extra.push(canonicalIng);
          const entry = {
            item,
            st: r.st,
            amt: r.amt || 1,
            sh: !!r.sh,
            exhume: isExh,
            qty: qty || 1,
            via: canonicalIng,
          };
          addUsedIn(canonicalIng, entry);
          const members = ANY_GROUPS[canonicalIng];
          if (members) {
            for (const m of members) addUsedIn(m, entry);
          }
        }
      }
    }

    if (item.drops) {
      for (const d of item.drops) {
        extra.push(d.src);
        if (d.env) extra.push(d.env);
        const boss = bossByAlias.get(d.src.toLowerCase());
        if (boss) {
          addBossDrop(boss.name, {
            item,
            rate: d.rate || "—",
            qty: d.qty || "1",
            note: d.note || "",
            viaBag: false,
            mode: d.mode || (item.r === -13 ? "Master" : item.r === -12 ? "Expert" : ""),
          });
        }
        const npcDropper = npcByLower.get(d.src.toLowerCase());
        if (npcDropper) {
          npcDropsMap.get(npcDropper.name).push({
            item,
            rate: d.rate || "—",
            qty: d.qty || "1",
            note: d.note || "",
          });
        }
        const enDropper = !boss && !npcDropper ? resolveEnemyByName(d.src) : null;
        if (enDropper) {
          addEnemyDrop(enDropper.name, {
            item,
            rate: d.rate || "—",
            qty: d.qty || "1",
            note: d.note || "",
            env: d.env || "",
          });
        }
        const evMatch = findEventForEnv(d.env);
        if (evMatch) {
          addEventDrop(evMatch.name, {
            item,
            src: d.src,
            rate: d.rate || "—",
            qty: d.qty || "1",
            note: d.note || "",
          });
        } else {
          const bmMatch = findBiomeForEnv(d.env);
          if (bmMatch) {
            addBiomeDrop(bmMatch.name, {
              item,
              src: d.src,
              rate: d.rate || "—",
              qty: d.qty || "1",
              note: d.note || "",
            });
          }
        }
      }
    }

    if (item.loot) {
      for (const l of item.loot) {
        extra.push(l.src);
        const bagBoss = bagToBoss.get(l.src);
        if (bagBoss) {
          pendingBagDrops.push([
            bagBoss,
            {
              item,
              rate: `${l.rate || "—"} (Bag)`,
              qty: l.qty || "1",
              note: l.note || "",
              viaBag: true,
              mode: item.r === -13 ? "Master" : item.r === -12 ? "Expert" : "",
            },
          ]);
        }
      }
    }

    if (item.buy) {
      if (item.buy.npcs) {
        extra.push(...item.buy.npcs);
        for (const nName of item.buy.npcs) {
          const npc = npcByName.get(nName) || npcByLower.get(nName.toLowerCase());
          if (npc) {
            npcShopMap.get(npc.name).push({
              item,
              cost: item.buy.cost || "",
              copper: item.buy.copper || 0,
              cond: item.buy.cond || "",
            });
          }
        }
      }
      if (item.buy.cost) extra.push(item.buy.cost);
    }
    if (item.fx) extra.push(...item.fx);
    if (item.set) extra.push(item.set);
    if (item.dedicated && item.dedicated.by) extra.push(item.dedicated.by, item.dedicated.reason || "");
    if (item.qf) {
      extra.push(item.qf.biome, item.qf.depth, item.qf.liquid);
      questFishList.push(item);
    } else if (item.src && item.src.some((s) => s.toLowerCase().includes("angler's active daily quest"))) {
      questFishList.push(item);
    }
    if (item.src) {
      extra.push(...item.src);
    }
    if (item.st) {
      if (item.st.trueMelee) extra.push("true melee");
      if (item.st.stealth) extra.push(item.st.stealth);
      for (const bn of item.st.buffs || []) {
        const bObj = buffByName.get(bn) || buffByLower.get(bn.toLowerCase());
        if (bObj) addBuffSource(bObj.name, item);
      }
      for (const dn of item.st.debuffs || []) {
        const dObj = buffByName.get(dn) || buffByLower.get(dn.toLowerCase());
        if (dObj) addBuffSource(dObj.name, item);
      }
    }

    searchMeta.set(item.id, {
      nameLower,
      aliasesLower,
      extraLower: extra.join(" ").toLowerCase(),
      stationsLower: stationsLower.join(" "),
      clsLower: (item.st && item.st.cls ? item.st.cls : "").toLowerCase(),
      mod: item.mod || "vanilla",
      hm: item.hm || 0,
    });
  }

  // Apply bag drops after direct drops so direct drops take priority on duplicate item IDs
  for (const [bossName, entry] of pendingBagDrops) {
    addBossDrop(bossName, entry);
  }
  for (const list of bossDropsMap.values()) {
    list.sort((a, b) => raritySortRank(b.item.r) - raritySortRank(a.item.r) || a.item.name.localeCompare(b.item.name));
  }
  for (const list of npcShopMap.values()) {
    list.sort(
      (a, b) =>
        raritySortRank(b.item.r) - raritySortRank(a.item.r) ||
        b.copper - a.copper ||
        a.item.name.localeCompare(b.item.name)
    );
  }
  for (const list of npcDropsMap.values()) {
    list.sort((a, b) => raritySortRank(b.item.r) - raritySortRank(a.item.r) || a.item.name.localeCompare(b.item.name));
  }

  // Merge extra event rewards & linked event boss drops into eventDropsMap
  for (const ev of EVENTS) {
    for (const bName of ev.bosses || []) {
      for (const bd of bossDropsMap.get(bName) || []) {
        addEventDrop(ev.name, {
          item: bd.item,
          src: bName,
          rate: bd.rate || "—",
          qty: bd.qty || "1",
          note: bd.note || "",
        });
      }
    }
    for (const itemName of ev.extraLootItems || []) {
      const it = byName.get(itemName);
      if (it) {
        addEventDrop(ev.name, {
          item: it,
          src: it.drops?.[0]?.src || ev.name,
          rate: it.drops?.[0]?.rate || "Event",
          qty: it.drops?.[0]?.qty || "1",
          note: "",
        });
      }
    }
    eventDropsMap
      .get(ev.name)
      .sort((a, b) => raritySortRank(b.item.r) - raritySortRank(a.item.r) || a.item.name.localeCompare(b.item.name));
  }
  for (const b of BUFFS) {
    for (const itemName of b.extraItems || []) {
      const it = byName.get(itemName);
      if (it) addBuffSource(b.name, it);
    }
    buffSourcesMap
      .get(b.name)
      .sort((a, b2) => raritySortRank(b2.r) - raritySortRank(a.r) || a.name.localeCompare(b2.name));
  }
  for (const list of biomeDropsMap.values()) {
    list.sort((a, b) => raritySortRank(b.item.r) - raritySortRank(a.item.r) || a.item.name.localeCompare(b.item.name));
  }
  for (const list of enemyDropsMap.values()) {
    list.sort((a, b) => raritySortRank(b.item.r) - raritySortRank(a.item.r) || a.item.name.localeCompare(b.item.name));
  }
  questFishList.sort((a, b) => a.name.localeCompare(b.name));
  for (const list of usedIn.values()) {
    list.sort((a, b) => raritySortRank(b.item.r) - raritySortRank(a.item.r) || a.item.name.localeCompare(b.item.name));
  }

  // Index crafting stations strictly via equivalent STATION_TO_ITEMS (never polluted by STATION_SUBSUMES)
  const stationSeen = new Map();
  for (const item of ITEMS) {
    if (!item.rec) continue;
    for (const r of item.rec) {
      if (r.sh) continue;
      const benches = resolveStationItems(r.st);
      for (const bench of benches) {
        let list = stationRecipes.get(bench.name);
        let seen = stationSeen.get(bench.name);
        if (!list) {
          list = [];
          seen = new Set();
          stationRecipes.set(bench.name, list);
          stationSeen.set(bench.name, seen);
        }
        const sig = `${item.id}|${r.st}`;
        if (seen.has(sig)) continue;
        seen.add(sig);
        list.push({
          item,
          st: r.st,
          amt: r.amt || 1,
          ings: r.ings,
          exhume: Boolean(r.exhume || r.st === "Altar of the Accursed (Exhume)"),
        });
      }
    }
  }
  for (const list of stationRecipes.values()) {
    list.sort((a, b) => raritySortRank(b.item.r) - raritySortRank(a.item.r) || a.item.name.localeCompare(b.item.name));
  }

  // Persistence helpers
  function loadJson(key, sanitize) {
    try {
      const raw = localStorage.getItem(key);
      return sanitize(raw ? JSON.parse(raw) : []);
    } catch {
      return sanitize([]);
    }
  }

  function saveJson(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {
      // Ignore storage quota or private-mode restrictions
    }
  }

  // Shared application state (isolated from terraria-dex via calamitydex_* / cd_* keys)
  const state = {
    view: "wiki", // wiki | grid | graph
    query: "",
    cat: "all",
    sub: "all", // Level-2 item subcategory slug
    modFilter: "all", // all | vanilla | calamity | modified
    clsFilter: "all", // all | Melee | Ranged | Magic | Summon | Rogue | Classless
    src: "all",
    subFilter: "all", // Encyclopedia domain subfilter
    matOnly: false,
    dualAmmo: false,
    trueMeleeOnly: false,
    dedicatedOnly: false,
    armorView: "sets", // sets | pieces
    prog: "all", // all | pre | hm | postml
    sort: "relevance",
    filtered: [],
    renderedCount: 0,
    kbIndex: -1,
    selected: null, // { kind: 'item' | 'boss' | 'npc' | 'event' | 'buff' | 'biome' | 'enemy' | 'ref', data }
    recipeTab: "direct", // direct | tree | base
    usedFilter: "",
    stationFilter: "",
    stationShowAll: false,
    desktopBrowseOpen: true,
    desktopBrowsePinned: false,
    history: [],
    histIdx: -1,
    watchlist: loadJson(WATCHLIST_KEY, (a) =>
      Array.isArray(a)
        ? a.filter(
            (n) =>
              typeof n === "string" &&
              (n.startsWith("ref:")
                ? REF_IDS.has(n.slice(4))
                : n.startsWith("boss:")
                ? bossByName.has(n.slice(5))
                : n.startsWith("npc:")
                ? npcByName.has(n.slice(4))
                : n.startsWith("event:")
                ? eventByName.has(n.slice(6))
                : n.startsWith("buff:")
                ? buffByName.has(n.slice(5))
                : n.startsWith("biome:")
                ? biomeByName.has(n.slice(6))
                : n.startsWith("enemy:")
                ? enemyByName.has(n.slice(6))
                : byName.has(n))
          )
        : []
    ),
    recentQueries: loadJson(RECENT_KEY, (a) => (Array.isArray(a) ? a.slice(0, 8) : [])),
  };

  // Cached DOM references
  const $ = (id) => document.getElementById(id);
  const el = {
    app: $("app"),
    totalBadge: $("totalBadge"),
    brandHome: $("brandHome"),
    modeTabs: document.querySelectorAll(".mode-tab"),
    wikiView: $("wikiView"),
    gridView: $("gridView"),
    graphView: $("graphView"),
    searchInput: $("searchInput"),
    clearSearchBtn: $("clearSearchBtn"),
    openSpotlightBtn: $("openSpotlightBtn"),
    filterBar: $("filterBar"),
    mobileFilterToggle: $("mobileFilterToggle"),
    catFilters: $("catFilters"),
    subFilters: $("subFilters"),
    modFilters: $("modFilters"),
    clsFilters: $("clsFilters"),
    srcFilters: $("srcFilters"),
    srcSelect: $("srcSelect"),
    matToggleBtn: $("matToggleBtn"),
    dedicatedToggleBtn: $("dedicatedToggleBtn"),
    progFilters: $("progFilters"),
    sortSelect: $("sortSelect"),
    resultCount: $("resultCount"),
    resetFiltersBtn: $("resetFiltersBtn"),
    mobileQuickStrip: $("mobileQuickStrip"),
    itemList: $("itemList"),
    workspace: $("workspace"),
    detailBody: $("detailBody"),
    detailActions: $("detailActions"),
    backBtn: $("backBtn"),
    fwdBtn: $("fwdBtn"),
    desktopBrowseBtn: $("desktopBrowseBtn"),
    mobileHomeBtn: $("mobileHomeBtn"),
    mobileBackBtn: $("mobileBackBtn"),
    breadcrumbs: $("breadcrumbs"),
    drawerBackdrop: $("drawerBackdrop"),
    watchlistBtn: $("watchlistBtn"),
    watchlistCount: $("watchlistCount"),
    watchlistDrawer: $("watchlistDrawer"),
    watchlistBody: $("watchlistBody"),
    closeWatchlistBtn: $("closeWatchlistBtn"),
    groupModal: $("groupModal"),
    groupModalTitle: $("groupModalTitle"),
    groupModalBody: $("groupModalBody"),
    closeGroupModalBtn: $("closeGroupModalBtn"),
    // Spotlight
    spotBackdrop: $("spotlightBackdrop") || $("spotlightOverlay"),
    spotShell: $("spotShell"),
    spotInput: $("spotInput"),
    spotClearBtn: $("spotClearBtn"),
    spotCloseBtn: $("spotCloseBtn"),
    spotHints: $("spotHints"),
    spotRecent: $("spotRecent"),
    spotList: $("spotList"),
    spotPreview: $("spotPreview"),
    // Progression Grid
    pgModToggle: $("pgModToggle") || document.querySelector(".pg-mod-toggle"),
    pgStageSelect: $("pgStageSelect"),
    pgMobileClassBar: $("pgMobileClassBar"),
    pgMatrix: document.querySelector(".pg-matrix"),
    pgMatrixBody: $("pgMatrixBody"),
    pgDrawer: $("pgDrawer"),
    pgDrawerTitle: $("pgDrawerTitle"),
    pgDrawerBody: $("pgDrawerBody"),
    pgDrawerClose: $("pgDrawerClose"),
    // Fullscreen Graph
    graphJumpInput: $("graphJumpInput"),
    graphJumpDd: $("graphJumpDd"),
    graphBackBtn: $("graphBackBtn"),
    graphCenterBtn: $("graphCenterBtn"),
    graphCollapseBtn: $("graphCollapseBtn"),
    graphCrumbs: $("graphCrumbs"),
    graphOpenWikiBtn: $("graphOpenWikiBtn"),
    graphCanvasWrap: $("graphCanvasWrap"),
    graphStage: $("graphStage"),
    // Floating Tooltip
    tTooltip: $("tTooltip"),
  };

  function isMobileViewport() {
    return window.matchMedia ? window.matchMedia("(max-width: 859px)").matches : window.innerWidth <= 859;
  }

  function canHover() {
    return window.matchMedia ? window.matchMedia("(hover: hover) and (pointer: fine)").matches : true;
  }

  // Recipe, Exhume & Crafting Tree Engine
  function isExhumeRecipe(r) {
    return Boolean(r && (r.exhume || r.st === "Altar of the Accursed (Exhume)"));
  }

  function isBloodOrbRecipe(r) {
    return Boolean(
      r &&
        r.st === "Alchemy Table" &&
        Array.isArray(r.ings) &&
        r.ings.some(([n]) => n === "Blood Orb")
    );
  }

  function standardRecipes(item) {
    return item && item.rec ? item.rec.filter((r) => !r.sh && !isExhumeRecipe(r)) : [];
  }

  function shimmerRecipes(item) {
    return item && item.rec ? item.rec.filter((r) => !!r.sh) : [];
  }

  function exhumeRecipes(item) {
    return item && item.rec ? item.rec.filter((r) => isExhumeRecipe(r)) : [];
  }

  function pickPrimaryRecipe(item) {
    if (!item || !item.rec || !item.rec.length) return null;
    const std = standardRecipes(item);
    if (std.length) {
      const nonExt = std.filter((r) => r.st !== "Chlorophyte Extractinator");
      const nonBlood = nonExt.filter((r) => !isBloodOrbRecipe(r));
      return nonBlood[0] || nonExt[0] || std[0];
    }
    const exh = exhumeRecipes(item);
    if (exh.length) return exh[0];
    return null;
  }

  function orderedRecipes(item) {
    if (!item || !item.rec || !item.rec.length) return [];
    const rankStd = (r) => {
      if (r.st === "Chlorophyte Extractinator") return 2;
      if (isBloodOrbRecipe(r)) return 1;
      return 0;
    };
    const std = standardRecipes(item).slice().sort((a, b) => rankStd(a) - rankStd(b));
    return [...std, ...exhumeRecipes(item), ...shimmerRecipes(item)];
  }

  // Supports both buildCraftingTree(item, { qty, maxDepth, maxNodes }) and legacy (name, qty, depth, visited)
  function buildCraftingTree(nameOrItem, qtyOrOpts = 1, depth = 0, visited = new Set(), budget = null) {
    const isItemObj = nameOrItem && typeof nameOrItem === "object" && typeof nameOrItem.name === "string";
    const name = isItemObj ? nameOrItem.name : String(nameOrItem || "");
    let qty = 1;
    let maxDepth = 16;
    let maxNodes = 800;
    let curDepth = depth;
    let curVisited = visited instanceof Set ? visited : new Set();
    let curBudget = budget;

    if (qtyOrOpts && typeof qtyOrOpts === "object") {
      qty = qtyOrOpts.qty != null ? Number(qtyOrOpts.qty) : 1;
      maxDepth = qtyOrOpts.maxDepth != null ? Number(qtyOrOpts.maxDepth) : 16;
      maxNodes = qtyOrOpts.maxNodes != null ? Number(qtyOrOpts.maxNodes) : 800;
      curDepth = qtyOrOpts.depth != null ? Number(qtyOrOpts.depth) : 0;
      curVisited = qtyOrOpts.visited instanceof Set ? qtyOrOpts.visited : new Set();
      curBudget = qtyOrOpts.budget || { nodes: 0, maxNodes, truncated: false };
    } else {
      qty = Number(qtyOrOpts) || 1;
      if (!curBudget) curBudget = { nodes: 0, maxNodes, truncated: false };
    }

    const item = isItemObj ? nameOrItem : resolveItemByName(name);
    if (!item || curDepth >= maxDepth || curVisited.has(item.name)) {
      return {
        name: item ? item.name : name,
        item: item || null,
        qty,
        recipe: null,
        children: [],
        truncated: curDepth >= maxDepth,
      };
    }
    const recipe = pickPrimaryRecipe(item);
    if (!recipe) {
      return { name: item.name, item, qty, recipe: null, children: [], truncated: false };
    }
    if (curBudget.nodes >= curBudget.maxNodes) {
      curBudget.truncated = true;
      return { name: item.name, item, qty, recipe: null, children: [], truncated: true };
    }
    curBudget.nodes += 1;
    const nextVisited = new Set(curVisited);
    nextVisited.add(item.name);
    const crafts = Math.ceil(qty / (recipe.amt || 1));
    const children = recipe.ings.map(([ingName, ingQty]) =>
      buildCraftingTree(ingName, {
        qty: (ingQty || 1) * crafts,
        maxDepth,
        maxNodes: curBudget.maxNodes,
        depth: curDepth + 1,
        visited: nextVisited,
        budget: curBudget,
      })
    );
    return { name: item.name, item, qty, recipe, children, truncated: curBudget.truncated };
  }

  function collectBaseMaterials(node, outMap) {
    if (!node) return;
    if (!node.children || !node.children.length) {
      outMap.set(node.name, (outMap.get(node.name) || 0) + node.qty);
      return;
    }
    for (const child of node.children) collectBaseMaterials(child, outMap);
  }

  // O(V+E) memoized base-material rollup (avoids exponential DFS on Exoblade / Miracle Matter / Ark of the Cosmos)
  const unitBaseMatCache = new Map();
  function computeUnitBaseMaterials(itemName, visited, depth) {
    if (unitBaseMatCache.has(itemName)) {
      return { map: unitBaseMatCache.get(itemName), cyclic: false };
    }
    const item = resolveItemByName(itemName);
    if (!item || depth >= 16) {
      return { map: new Map([[item ? item.name : itemName, 1]]), cyclic: depth >= 16 };
    }
    if (visited.has(item.name)) {
      return { map: new Map([[item.name, 1]]), cyclic: true };
    }
    const rec = pickPrimaryRecipe(item);
    if (!rec) {
      const leaf = new Map([[item.name, 1]]);
      unitBaseMatCache.set(item.name, leaf);
      return { map: leaf, cyclic: false };
    }
    const nextVisited = new Set(visited);
    nextVisited.add(item.name);
    const out = new Map();
    let cyclic = false;
    for (const [ingName, ingQty] of rec.ings) {
      const need = ingQty || 1;
      const ingItem = resolveItemByName(ingName);
      const ingRec = ingItem ? pickPrimaryRecipe(ingItem) : null;
      if (!ingItem || !ingRec) {
        const key = ingItem ? ingItem.name : ingName;
        out.set(key, (out.get(key) || 0) + need);
      } else if (nextVisited.has(ingItem.name) || depth + 1 >= 16) {
        cyclic = true;
        out.set(ingItem.name, (out.get(ingItem.name) || 0) + need);
      } else {
        const subCrafts = Math.ceil(need / (ingRec.amt || 1));
        const sub = computeUnitBaseMaterials(ingItem.name, nextVisited, depth + 1);
        if (sub.cyclic) cyclic = true;
        for (const [leafName, leafQty] of sub.map.entries()) {
          out.set(leafName, (out.get(leafName) || 0) + leafQty * subCrafts);
        }
      }
    }
    if (!cyclic) unitBaseMatCache.set(item.name, out);
    return { map: out, cyclic };
  }

  function getBaseMaterials(nameOrItem, qty) {
    const isObj = nameOrItem && typeof nameOrItem === "object" && typeof nameOrItem.name === "string";
    const item = isObj ? nameOrItem : resolveItemByName(nameOrItem);
    const name = item ? item.name : typeof nameOrItem === "string" ? nameOrItem : "";
    if (!name) return new Map();
    const rec = item ? pickPrimaryRecipe(item) : null;
    const targetQty = qty != null ? Number(qty) : rec ? rec.amt || 1 : 1;
    if (!item || !rec) return new Map([[name, targetQty || 1]]);
    const crafts = Math.ceil((targetQty || 1) / (rec.amt || 1));
    const { map: unit } = computeUnitBaseMaterials(item.name, new Set(), 0);
    const out = new Map();
    for (const [k, v] of unit.entries()) {
      out.set(k, v * crafts);
    }
    return out;
  }

  const quickHintCache = new Map();
  function getQuickHint(ingName) {
    if (quickHintCache.has(ingName)) return quickHintCache.get(ingName);
    let hint = "";
    if (ANY_GROUPS[ingName]) {
      hint = `Group (${ANY_GROUPS[ingName].length} options)`;
    } else {
      const item = resolveItemByName(ingName);
      if (item) {
        const rec = pickPrimaryRecipe(item);
        if (rec) {
          hint = isExhumeRecipe(rec) ? `Exhume: ${rec.ings[0][0]}` : `Craft @ ${rec.st}`;
        } else if (item.buy) {
          const who = item.buy.npcs && item.buy.npcs.length ? item.buy.npcs[0] : "NPC";
          hint = `Buy: ${who}${item.buy.cost ? " · " + item.buy.cost : ""}`;
        } else if (item.drops && item.drops.length) {
          const more = item.drops.length > 1 ? ` +${item.drops.length - 1}` : "";
          hint = `Drop: ${item.drops[0].src}${item.drops[0].rate ? " · " + item.drops[0].rate : ""}${more}`;
        } else if (item.loot && item.loot.length) {
          const more = item.loot.length > 1 ? ` +${item.loot.length - 1}` : "";
          hint = `Loot: ${item.loot[0].src}${more}`;
        } else if (shimmerRecipes(item).length) {
          hint = `Shimmer: ${shimmerRecipes(item)[0].ings[0][0]}`;
        } else if (item.src && item.src.length) {
          hint = item.src[0];
        }
      }
    }
    quickHintCache.set(ingName, hint);
    return hint;
  }

  // Query operator parser & search engine (@station, @"multi word", #class, class:, mod:, tier:, !boss, $npc, ~event)
  function normalizeModOp(val) {
    const v = (val || "").toLowerCase();
    if (v === "calamity" || v === "cal" || v === "c") return "calamity";
    if (v === "vanilla" || v === "van" || v === "v") return "vanilla";
    if (v === "modified" || v === "mod" || v === "m") return "modified";
    return "";
  }

  function normalizeTierOp(val) {
    const v = (val || "").toLowerCase();
    if (v === "pre" || v === "prehm" || v === "pre-hm" || v === "pre-hardmode") return "pre";
    if (v === "hm" || v === "hardmode") return "hm";
    if (v === "postml" || v === "pml" || v === "post-ml" || v === "post-moonlord" || v === "endgame") return "postml";
    return "";
  }

  function normalizeSrcOp(val) {
    const v = (val || "").toLowerCase();
    if (v === "craft" || v === "recipe") return "craft";
    if (v === "shimmer" || v === "shim") return "shimmer";
    if (v === "exhume" || v === "exh") return "exhume";
    if (v === "drop" || v === "drops") return "drop";
    if (v === "loot" || v === "chest" || v === "crate" || v === "crates") return "loot";
    if (v === "buy" || v === "shop" || v === "npc") return "buy";
    if (v === "all" || v === "any") return "all";
    return "";
  }

  function normalizeIsOp(val) {
    const v = (val || "").toLowerCase().replace(/[_\s]+/g, "-");
    if (v === "material" || v === "mat" || v === "craft-mat" || v === "ingredient") return "material";
    if (v === "true-melee" || v === "truemelee" || v === "tm") return "true-melee";
    if (v === "dedicated" || v === "donor" || v === "patreon") return "dedicated";
    if (v === "ammo" || v === "dual-ammo") return "ammo";
    if (v === "set" || v === "armor-set") return "set";
    if (v === "standalone" || v === "non-set") return "standalone";
    return "";
  }

  function parseQueryOperators(raw) {
    let s = (raw || "").trim();
    let bossOnly = false;
    let npcOnly = false;
    let eventOnly = false;
    if (s.startsWith("!")) {
      bossOnly = true;
      s = s.slice(1).trim();
    } else if (s.startsWith("$")) {
      npcOnly = true;
      s = s.slice(1).trim();
    } else if (s.startsWith("~")) {
      eventOnly = true;
      s = s.slice(1).trim();
    }
    const stations = [];
    const classes = [];
    const isFlags = [];
    let mod = "";
    let tier = "";
    let cat = "";
    let sub = "";
    let subResolved = null;
    let src = "";
    const textTokens = [];
    const tokens = s.match(/@"[^"]+"|@'[^']+'|\S+/g) || [];
    for (const tok of tokens) {
      const lowTok = tok.toLowerCase();
      if (tok.startsWith("@") && tok.length > 1) {
        let val = tok.slice(1);
        if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
          val = val.slice(1, -1);
        }
        val = val.replace(/_/g, " ").trim().toLowerCase();
        if (val) stations.push(val);
      } else if (tok.startsWith("#") && tok.length > 1) {
        classes.push(tok.slice(1).toLowerCase());
      } else if (lowTok.startsWith("class:") && tok.length > 6) {
        const val = lowTok.slice(6).trim();
        if (val) classes.push(val);
      } else if (lowTok.startsWith("mod:") && tok.length > 4) {
        const norm = normalizeModOp(lowTok.slice(4).trim());
        if (norm) mod = norm;
      } else if (lowTok.startsWith("tier:") && tok.length > 5) {
        const norm = normalizeTierOp(lowTok.slice(5).trim());
        if (norm) tier = norm;
      } else if (lowTok.startsWith("cat:") && tok.length > 4) {
        const norm = CAT_ALIASES[lowTok.slice(4).trim()] || "";
        if (norm) cat = norm;
      } else if (lowTok.startsWith("sub:") && tok.length > 4) {
        const rawSub = lowTok.slice(4).trim();
        const res = resolveSubToken(rawSub);
        if (res) {
          sub = rawSub;
          subResolved = res;
        }
      } else if (lowTok.startsWith("is:") && tok.length > 3) {
        const flag = normalizeIsOp(lowTok.slice(3).trim());
        if (flag) isFlags.push(flag);
      } else if (lowTok.startsWith("src:") && tok.length > 4) {
        const norm = normalizeSrcOp(lowTok.slice(4).trim());
        if (norm) src = norm;
      } else {
        textTokens.push(lowTok);
      }
    }
    return {
      bossOnly,
      npcOnly,
      eventOnly,
      stations,
      classes,
      mod,
      tier,
      cat,
      sub,
      subResolved,
      isFlags,
      src,
      text: textTokens.join(" "),
    };
  }

  function scoreMeta(meta, q) {
    if (!q) return 1;
    const nl = meta.nameLower;
    if (nl === q) return 1000;
    if (meta.aliasesLower && meta.aliasesLower.length) {
      for (const al of meta.aliasesLower) {
        if (al === q) return 960;
      }
    }
    if (nl.startsWith(q)) return 600;
    if (meta.aliasesLower && meta.aliasesLower.length) {
      for (const al of meta.aliasesLower) {
        if (al.startsWith(q)) return 580;
      }
    }
    const idx = nl.indexOf(q);
    if (idx !== -1) {
      const prev = nl[idx - 1];
      if (prev === " " || prev === "-" || prev === "'") return 420;
      return 260;
    }
    if (meta.aliasesLower && meta.aliasesLower.length) {
      for (const al of meta.aliasesLower) {
        if (al.includes(q)) return 380;
      }
    }
    if (meta.extraLower.includes(q)) return 90;
    return 0;
  }

  function isCraftingMaterial(item) {
    return !!(item && (item.mat || usedIn.has(item.name)));
  }

  function itemMatchesClass(item, clsLower) {
    if (!clsLower || clsLower === "all") return true;
    if (!item) return false;
    const meta = searchMeta.get(item.id);
    if (meta && meta.clsLower && meta.clsLower.includes(clsLower)) return true;
    if (item.cat === "accessories" && item.aCls) {
      const codes = String(item.aCls).toLowerCase();
      for (const ch of codes) {
        if (ACLS_MAP[ch] === clsLower) return true;
      }
      if (codes.includes(clsLower)) return true;
    }
    if (item.cat === "armor") {
      const setNames = Array.isArray(item.sets) ? item.sets : item.set ? [item.set] : [];
      for (const sn of setNames) {
        const sObj = ARMOR_SETS[sn];
        if (!sObj) continue;
        if (sObj.cls && String(sObj.cls).toLowerCase().includes(clsLower)) return true;
        if (Array.isArray(sObj.helmetBonuses)) {
          if (sObj.helmetBonuses.some((hb) => hb.cls && String(hb.cls).toLowerCase().includes(clsLower))) {
            return true;
          }
        }
      }
    }
    return false;
  }

  function matchesSource(item, src) {
    if (!src || src === "any" || src === "all") return true;
    if (src === "craft") return !!(item.rec && item.rec.some((r) => !r.sh && !isExhumeRecipe(r)));
    if (src === "shimmer") return !!(item.rec && item.rec.some((r) => r.sh));
    if (src === "exhume") return exhumeRecipes(item).length > 0;
    if (src === "drop") return !!(item.drops && item.drops.length);
    if (src === "loot") return !!(item.loot && item.loot.length);
    if (src === "buy") return !!item.buy;
    return true;
  }

  function matchesProg(hmVal, prog) {
    if (!prog || prog === "all") return true;
    const h = hmVal || 0;
    if (prog === "pre") return h === 0;
    if (prog === "hm") return h === 1;
    if (prog === "postml") return h === 2;
    return true;
  }

  function matchesMod(entryMod, modFilter) {
    if (!modFilter || modFilter === "all") return true;
    return (entryMod || "vanilla") === modFilter;
  }

  function defaultItemRank(item) {
    if (!item) return 0;
    const iconicIdx = ICONIC_ITEMS.indexOf(item.name);
    if (iconicIdx >= 0) return 100 - iconicIdx;
    let boost = 0;
    if (item.cat === "stations") {
      if (item.sub === "cor") boost = 4;
      else if (item.sub === "buf") boost = 3;
      else if (item.sub === "dec") boost = -1;
    } else if (item.cat === "summons") {
      if (item.sub === "bsm") boost = 4;
      else if (item.sub === "evn") boost = 3.5;
      else if (item.sub === "mnt") boost = 1;
      else if (item.sub === "pet") boost = -0.5;
    }
    if (item.r === "da") return 11.2 + boost;
    const r = Number(item.r);
    if (r === -13 || r === -12) {
      if (item.cat === "weapons" || item.cat === "accessories" || item.cat === "armor") return 11.5 + boost;
      return 3.5 + boost;
    }
    return raritySortRank(r) + boost;
  }

  function matchesSubFilter(cat, obj, sub) {
    if (!sub || sub === "all") return true;
    if (cat === "enemies") return (obj.kind || "Enemy") === sub;
    if (cat === "buffs") return obj.kind === sub;
    if (cat === "bosses") {
      if (sub === "Main") {
        return obj.tier !== "Mini-Boss" && obj.tier !== "Event" && obj.tier !== "Hidden";
      }
      return obj.tier === sub;
    }
    if (cat === "npcs") {
      if (sub === "Town Pet") return obj.tier === "Town Pet" || obj.tier === "Town Slime";
      if (sub === "Wandering") return obj.tier === "Wandering";
      if (sub === "Post-ML") return obj.tier === "Post-Moon Lord";
      if (sub === "Pre-HM") return obj.tier === "Pre-Hardmode";
      if (sub === "Hardmode") return obj.tier === "Hardmode";
    }
    if (cat === "events") {
      if (sub === "Post-Moon Lord") return obj.tier === "Post-Moon Lord" || obj.hm === 2;
      if (sub === "Pre-Hardmode") return obj.tier === "Pre-Hardmode" || (obj.tier === "Calamity" && !obj.hm);
      return obj.tier === sub;
    }
    if (cat === "biomes") {
      const t = obj.tier || "";
      if (sub === "Surface") return t === "Surface" || t === "Surface / UG" || t === "Space";
      if (sub === "Underground") return t === "Underground" || t === "Underground / Surface" || t === "Mini-Biome" || t === "Underworld";
      if (sub === "Evil") return t === "Evil" || t === "Hardmode";
      if (sub === "Structures") return t === "Structure" || t === "Hardmode Structure" || t === "Hub";
      if (sub === "Special") return t === "Special";
    }
    return true;
  }

  function matchesIsFlag(item, flag) {
    if (flag === "material") return isCraftingMaterial(item);
    if (flag === "true-melee") return !!(item.st && item.st.trueMelee);
    if (flag === "dedicated") return !!item.dedicated;
    if (flag === "ammo") return item.cat === "ammo" || item.ammo === 1;
    if (flag === "set") return item.cat === "armor" && item.sub !== "slo" && !!(item.set || (item.sets && item.sets.length));
    if (flag === "standalone") return item.cat === "armor" && (item.sub === "slo" || (!item.set && !(item.sets && item.sets.length)));
    return true;
  }

  function queryItemsAndBosses(rawQuery, opts = {}) {
    const parsed = parseQueryOperators(rawQuery);
    const cat = parsed.cat || opts.cat || "all";
    const src = parsed.src || opts.src || "all";
    const subFilter = opts.subFilter || "all";
    const optSub = opts.sub && opts.sub !== "all" ? opts.sub : "";
    const activeSubRes = parsed.subResolved || (optSub ? resolveSubToken(optSub) : null);
    const matOnly = Boolean(opts.matOnly);
    const dualAmmo = Boolean(opts.dualAmmo);
    const trueMeleeOnly = Boolean(opts.trueMeleeOnly);
    const dedicatedOnly = Boolean(opts.dedicatedOnly);
    const prog = parsed.tier || opts.prog || "all";
    const modFilter = parsed.mod || opts.modFilter || "all";
    const clsFilter = opts.clsFilter && opts.clsFilter !== "all" ? opts.clsFilter.toLowerCase() : "";
    const results = [];

    if (parsed.bossOnly || cat === "bosses") {
      for (const b of BOSSES) {
        if (!matchesProg(b.hm, prog)) continue;
        if (!matchesMod(b.mod, modFilter)) continue;
        if (!parsed.bossOnly && !matchesSubFilter("bosses", b, subFilter)) continue;
        const s = scoreMeta(bossSearchMeta.get(b.name), parsed.text);
        if (s <= 0) continue;
        results.push({ kind: "boss", data: b, score: s });
      }
      return { parsed, results };
    }

    if (parsed.npcOnly || cat === "npcs") {
      for (const n of NPCS) {
        if (!matchesProg(n.hm, prog)) continue;
        if (!matchesMod(n.mod, modFilter)) continue;
        if (!parsed.npcOnly && !matchesSubFilter("npcs", n, subFilter)) continue;
        const s = scoreMeta(npcSearchMeta.get(n.name), parsed.text);
        if (s <= 0) continue;
        results.push({ kind: "npc", data: n, score: s });
      }
      return { parsed, results };
    }

    if (parsed.eventOnly || cat === "events") {
      for (const ev of EVENTS) {
        if (!matchesProg(ev.hm, prog)) continue;
        if (!matchesMod(ev.mod, modFilter)) continue;
        if (!parsed.eventOnly && !matchesSubFilter("events", ev, subFilter)) continue;
        const s = scoreMeta(eventSearchMeta.get(ev.name), parsed.text);
        if (s <= 0) continue;
        results.push({ kind: "event", data: ev, score: s });
      }
      return { parsed, results };
    }

    if (cat === "enemies") {
      for (const en of ENEMIES) {
        if (!matchesProg(en.hm, prog)) continue;
        if (!matchesMod(en.mod, modFilter)) continue;
        if (!matchesSubFilter("enemies", en, subFilter)) continue;
        const s = scoreMeta(enemySearchMeta.get(en.name), parsed.text);
        if (s <= 0) continue;
        results.push({ kind: "enemy", data: en, score: s });
      }
      return { parsed, results };
    }

    if (cat === "guides") {
      const q = parsed.text;
      for (const r of REFERENCE_PAGES) {
        const hay = `${r.name} ${r.short} ${r.sub}`.toLowerCase();
        if (!q || hay.includes(q)) {
          results.push({ kind: "ref", data: r, score: q && r.name.toLowerCase().includes(q) ? 800 : 500 });
        }
      }
      return { parsed, results };
    }

    if (cat === "biomes") {
      for (const bm of BIOMES) {
        if (bm.isFishingHub) continue;
        if (!matchesProg(bm.hm, prog)) continue;
        if (!matchesMod(bm.mod, modFilter)) continue;
        if (!matchesSubFilter("biomes", bm, subFilter)) continue;
        const s = scoreMeta(biomeSearchMeta.get(bm.name), parsed.text);
        if (s <= 0) continue;
        results.push({ kind: "biome", data: bm, score: s });
      }
      return { parsed, results };
    }

    if (cat === "buffs") {
      for (const b of BUFFS) {
        if (!matchesProg(b.hm, prog)) continue;
        if (!matchesMod(b.mod, modFilter)) continue;
        if (!matchesSubFilter("buffs", b, subFilter)) continue;
        const s = scoreMeta(buffSearchMeta.get(b.name), parsed.text);
        if (s <= 0) continue;
        results.push({ kind: "buff", data: b, score: s });
      }
      return { parsed, results };
    }

    const hasNoSrc = !src || src === "any" || src === "all";
    const hasItemOnlyOps =
      parsed.stations.length > 0 ||
      parsed.classes.length > 0 ||
      parsed.isFlags.length > 0 ||
      Boolean(parsed.subResolved) ||
      Boolean(parsed.cat) ||
      Boolean(optSub) ||
      Boolean(clsFilter) ||
      matOnly ||
      dualAmmo ||
      trueMeleeOnly ||
      dedicatedOnly;
    if (cat === "all" && hasNoSrc && !hasItemOnlyOps && parsed.text) {
      for (const b of BOSSES) {
        if (!matchesProg(b.hm, prog) || !matchesMod(b.mod, modFilter)) continue;
        const s = scoreMeta(bossSearchMeta.get(b.name), parsed.text);
        if (s >= 260) results.push({ kind: "boss", data: b, score: s + 50 });
      }
      for (const n of NPCS) {
        if (!matchesProg(n.hm, prog) || !matchesMod(n.mod, modFilter)) continue;
        const s = scoreMeta(npcSearchMeta.get(n.name), parsed.text);
        if (s >= 260) results.push({ kind: "npc", data: n, score: s + 40 });
      }
      for (const ev of EVENTS) {
        if (!matchesProg(ev.hm, prog) || !matchesMod(ev.mod, modFilter)) continue;
        const s = scoreMeta(eventSearchMeta.get(ev.name), parsed.text);
        if (s >= 260) results.push({ kind: "event", data: ev, score: s + 35 });
      }
      for (const bf of BUFFS) {
        if (!matchesProg(bf.hm, prog) || !matchesMod(bf.mod, modFilter)) continue;
        const s = scoreMeta(buffSearchMeta.get(bf.name), parsed.text);
        if (s >= 320) results.push({ kind: "buff", data: bf, score: s + 20 });
      }
      for (const bm of BIOMES) {
        if (!matchesProg(bm.hm, prog) || !matchesMod(bm.mod, modFilter)) continue;
        const s = scoreMeta(biomeSearchMeta.get(bm.name), parsed.text);
        if (s >= 320) results.push({ kind: "biome", data: bm, score: s + 25 });
      }
      for (const en of ENEMIES) {
        if (!matchesProg(en.hm, prog) || !matchesMod(en.mod, modFilter)) continue;
        const s = scoreMeta(enemySearchMeta.get(en.name), parsed.text);
        if (s >= 360) results.push({ kind: "enemy", data: en, score: s + 15 });
      }
    }

    for (const item of ITEMS) {
      if (cat !== "all") {
        if (cat === "ammo" && dualAmmo) {
          if (item.cat !== "ammo" && item.ammo !== 1) continue;
        } else if (item.cat !== cat) {
          continue;
        }
      }
      if (activeSubRes) {
        if (activeSubRes.type === "union") {
          if (!activeSubRes.slugs.has(item.sub)) continue;
        } else if (item.sub !== activeSubRes.sub) {
          continue;
        }
      } else if (optSub && item.sub !== optSub) {
        continue;
      }
      if (matOnly && !isCraftingMaterial(item)) continue;
      if (trueMeleeOnly && !(item.st && item.st.trueMelee)) continue;
      if (dedicatedOnly && !item.dedicated) continue;
      if (parsed.isFlags.length && !parsed.isFlags.every((f) => matchesIsFlag(item, f))) continue;
      if (!matchesMod(item.mod, modFilter)) continue;
      if (!matchesProg(item.hm, prog)) continue;
      if (!hasNoSrc && !matchesSource(item, src)) continue;

      const meta = searchMeta.get(item.id);
      if (clsFilter && !itemMatchesClass(item, clsFilter)) continue;
      if (parsed.stations.length) {
        if (!meta.stationsLower || !parsed.stations.every((st) => meta.stationsLower.includes(st))) continue;
      }
      if (parsed.classes.length) {
        if (!parsed.classes.some((c) => itemMatchesClass(item, c))) continue;
      }
      const s = scoreMeta(meta, parsed.text);
      if (s <= 0) continue;
      results.push({ kind: "item", data: item, score: s });
    }
    return { parsed, results };
  }

  function filterItems(opts = {}) {
    const q = opts.query !== undefined ? opts.query : state.query;
    const { results } = queryItemsAndBosses(q, {
      cat: opts.cat !== undefined ? opts.cat : state.cat,
      sub: opts.sub !== undefined ? opts.sub : state.sub,
      src: opts.src !== undefined ? opts.src : state.src,
      subFilter: opts.subFilter !== undefined ? opts.subFilter : state.subFilter,
      prog: opts.prog !== undefined ? opts.prog : state.prog,
      modFilter: opts.modFilter !== undefined ? opts.modFilter : state.modFilter,
      clsFilter: opts.clsFilter !== undefined ? opts.clsFilter : state.clsFilter,
      matOnly: opts.matOnly !== undefined ? opts.matOnly : state.matOnly,
      dualAmmo: opts.dualAmmo !== undefined ? opts.dualAmmo : state.dualAmmo,
      trueMeleeOnly: opts.trueMeleeOnly !== undefined ? opts.trueMeleeOnly : state.trueMeleeOnly,
      dedicatedOnly: opts.dedicatedOnly !== undefined ? opts.dedicatedOnly : state.dedicatedOnly,
    });
    const sort = opts.sort || state.sort || "relevance";
    results.sort((a, b) => {
      if (sort === "name") return a.data.name.localeCompare(b.data.name);
      if (sort === "damage") {
        const da = a.kind === "item" && a.data.st && a.data.st.dmg ? a.data.st.dmg : -1;
        const db = b.kind === "item" && b.data.st && b.data.st.dmg ? b.data.st.dmg : -1;
        if (db !== da) return db - da;
      } else if (sort === "defense") {
        const da = a.kind === "item" && a.data.st && a.data.st.def ? a.data.st.def : -1;
        const db = b.kind === "item" && b.data.st && b.data.st.def ? b.data.st.def : -1;
        if (db !== da) return db - da;
      } else if (sort === "rarity") {
        const ra = a.kind === "item" ? raritySortRank(a.data.r) : -99;
        const rb = b.kind === "item" ? raritySortRank(b.data.r) : -99;
        if (rb !== ra) return rb - ra;
      }
      if (b.score !== a.score) return b.score - a.score;
      if (a.kind === "item" && b.kind === "item") {
        const ra = defaultItemRank(a.data);
        const rb = defaultItemRank(b.data);
        if (rb !== ra) return rb - ra;
      }
      return a.data.name.localeCompare(b.data.name);
    });
    return results;
  }

  function getBestModifierForItem(item) {
    if (!item) return null;
    const name = item.name || "";
    const st = item.st || {};
    if (item.cat === "accessories") {
      return { best: "Warding / Menacing", alt: "Lucky · Silent · Dauntless · Friendly", pool: "accessory" };
    }
    if (item.cat === "tools" && (st.pick || st.axe || st.hammer)) {
      if (/\b(drill|chainsaw|jackhammer|drax)\b/i.test(name)) {
        return { best: "Godly / Demonic", alt: "Ruthless", pool: "universal" };
      }
      return { best: "Light", alt: "Legendary", pool: "melee" };
    }
    if (item.cat !== "weapons") return null;
    if (name === "Coin Gun") return null;
    const cls = (st.cls || "").toLowerCase();
    const zeroKb = st.kb !== undefined && Number(st.kb) <= 0;
    if (cls === "rogue") {
      return { best: "Flawless", alt: "Vicious · Lethal · Radical · Pointy", pool: "rogue" };
    }
    if (cls === "summon") {
      if (
        /\b(whip|snapthorn|spinal tap|firecracker|durendal|dark harvest|morning star|kaleidoscope|soulscourge|vasculash|starcrash|vulgar display of flower|electric eel|possession)\b/i.test(
          name
        )
      ) {
        return { best: "Legendary", alt: "Godly", pool: "melee" };
      }
      return { best: "Ruthless", alt: "Mythical", pool: "universal" };
    }
    if (cls === "ranged") {
      if (zeroKb) return { best: "Demonic / Rapid", alt: "Deadly", pool: "ranged" };
      return { best: "Unreal", alt: "Demonic", pool: "ranged" };
    }
    if (cls === "magic") {
      if (/\b(last prism|laser machinegun|charged blaster cannon)\b/i.test(name)) {
        return { best: "Demonic / Mystic", alt: "Masterful", pool: "magic" };
      }
      if (zeroKb) return { best: "Demonic / Mystic", alt: "Masterful", pool: "magic" };
      return { best: "Mythical", alt: "Demonic", pool: "magic" };
    }
    if (cls === "melee") {
      if (name === "Terrarian") {
        return { best: "Legendary", alt: "Godly", pool: "melee", note: "Only yo-yo eligible for Legendary" };
      }
      if (
        /\b(yoyo|yo-yo|boomerang|chakram|glaive|spear|lance|pike|trident|naginata|halberd|flail|mace|ball o' hurt|meatball|sunfury|dao of pow|drippler crippler|flower pow|flairon|amarok|hel-fire|kraken|eye of cthulhu|code 1|code 2|cascade|chik|format:c|gradient|hive-five|malaise|rally|red's throw|valkyrie|wooden yoyo|yelets|amazon|artery|daybreak|solar eruption|vampire knives|scourge of the corruptor|shadowflame knife|chain guillotines|terragrim|arkhalis|sky dragon's fury)\b/i.test(
          name
        )
      ) {
        return { best: "Godly", alt: "Demonic", pool: "universal" };
      }
      if (zeroKb) return { best: "Godly / Demonic", alt: "Ruthless", pool: "universal" };
      return { best: "Legendary", alt: "Godly", pool: "melee" };
    }
    return { best: "Godly / Demonic", alt: "Ruthless", pool: "universal" };
  }

  function hasSkipOperator(rawQuery) {
    const q = (rawQuery || "").trim();
    if (!q) return true;
    if (/^[!$~@#]/.test(q)) return true;
    if (/(?:^|\s)(?:mod|tier|class|cat|sub|is|src):/i.test(q)) return true;
    if (/(?:^|\s)[@#]\S/.test(q)) return true;
    return false;
  }

  function searchModifiers(rawQuery) {
    if (hasSkipOperator(rawQuery)) return [];
    const q = rawQuery.trim().toLowerCase();
    const out = [];
    if (
      "reforge".includes(q) ||
      "reforging".includes(q) ||
      "modifiers".includes(q) ||
      "prefixes".includes(q) ||
      "enchantments".includes(q) ||
      "vouchers".includes(q) ||
      q.includes("reforg") ||
      q.includes("modif") ||
      q.includes("prefix") ||
      q.includes("enchant") ||
      q.includes("exhum") ||
      q.includes("voucher")
    ) {
      out.push({
        kind: "ref",
        data: { id: "modifiers", name: "Modifiers, Reforging & Enchantments", pool: "all", q: "" },
        score: 960,
      });
    }
    const seenMod = new Set();
    for (const m of MODIFIERS) {
      const low = m.name.toLowerCase();
      if (low === q || (q.length >= 3 && low.startsWith(q))) {
        const key = `${m.name}|${m.pool}`;
        if (seenMod.has(key)) continue;
        seenMod.add(key);
        out.push({
          kind: "ref",
          data: {
            id: "modifiers",
            name: `${m.name} (${m.pool})`,
            mod: m,
            pool: m.pool,
            q: m.name,
          },
          score: low === q ? 940 : 620,
        });
      }
    }
    return out;
  }

  function searchMobility(rawQuery) {
    if (hasSkipOperator(rawQuery)) return [];
    const q = rawQuery.trim().toLowerCase();
    const hits = [];
    if (
      "wings".includes(q) ||
      "tracers".includes(q) ||
      q.includes("wing") ||
      q.includes("tracer") ||
      q.includes("flight") ||
      q.includes("hover")
    ) {
      hits.push({
        kind: "ref",
        data: { id: "mobility", name: "Wings & Tracers Comparison Table", tab: "wings", q: "" },
        score: q === "wings" || q === "tracers" ? 970 : 680,
      });
    }
    if ("hooks".includes(q) || q.includes("hook") || q.includes("grapple")) {
      hits.push({
        kind: "ref",
        data: { id: "mobility", name: "Grappling Hooks Comparison Table", tab: "hooks", q: "" },
        score: q === "hooks" ? 970 : 680,
      });
    }
    if ("mounts".includes(q) || q.includes("mount")) {
      hits.push({
        kind: "ref",
        data: { id: "mobility", name: "Mounts Comparison Table", tab: "mounts", q: "" },
        score: q === "mounts" ? 970 : 680,
      });
    }
    if (!hits.length && ("mobility".includes(q) || q.includes("mobility"))) {
      hits.push({
        kind: "ref",
        data: { id: "mobility", name: "Wings, Tracers, Hooks & Mounts", tab: "wings", q: "" },
        score: 950,
      });
    }
    return hits;
  }

  function searchGuides(rawQuery) {
    if (hasSkipOperator(rawQuery)) return [];
    const q = rawQuery.trim().toLowerCase();
    const GUIDE_DEFS = [
      {
        id: "shimmer",
        keywords: [
          "shimmer",
          "aether",
          "transmut",
          "decraft",
          "ore ladder",
          "vital crystal",
          "aegis fruit",
          "ambrosia",
          "galaxy pearl",
          "gummy worm",
          "arcane crystal",
          "terraformer",
          "rod of harmony",
          "coin luck",
        ],
      },
      {
        id: "housing",
        keywords: [
          "housing",
          "house",
          "pylon",
          "pylons",
          "happiness",
          "crowding",
          "solitude",
          "town",
          "npc happiness",
          "valid house",
          "crags pylon",
          "town piggy",
          "sea king",
          "shady salesman",
          "bandit",
          "archmage",
          "brimstone witch",
        ],
      },
      {
        id: "alchemy",
        keywords: [
          "alchemy",
          "herb",
          "bloom",
          "planter",
          "potion guide",
          "potions",
          "farming",
          "regrowth",
          "blood orb",
          "alcohol",
          "alcohols",
          "keg",
          "candle",
          "candles",
          "wizard candle",
          "purple haze",
          "flask",
          "flasks",
          "daybloom",
          "moonglow",
          "blinkroot",
          "deathweed",
          "waterleaf",
          "fireblossom",
          "shiverthorn",
        ],
      },
      {
        id: "fishing",
        keywords: [
          "fishing",
          "crate",
          "crates",
          "angler",
          "quest fish",
          "bait",
          "bobber",
          "fishing power",
        ],
      },
      {
        id: "mechanics",
        keywords: [
          "formula",
          "formulas",
          "mechanic",
          "mechanics",
          "hyperbolic",
          "defense damage",
          "mana regen",
          "early hardmode",
          "ore rework",
          "nurse",
          "tax collector",
          "summon penalty",
          "luck",
          "damage reduction",
          "defense",
          "armor penetration",
          "mining speed",
          "spawn rate",
          "fall damage",
          "aggro",
        ],
      },
      {
        id: "calamity-modes",
        keywords: [
          "revengeance",
          "death",
          "death mode",
          "malice",
          "rage",
          "adrenaline",
          "difficulty",
          "calamity modes",
          "modes",
          "stress pills",
          "ectoheart",
          "mushroom plasma root",
          "electrolyte gel pack",
          "boss rush",
        ],
      },
      {
        id: "rogue-stealth",
        keywords: [
          "rogue",
          "stealth",
          "stealth strike",
          "stealth calculator",
          "flawless",
          "silent",
          "forbidden circlet",
          "coin of deceit",
          "ruin medallion",
          "eclipse mirror",
          "dark matter sheath",
          "enchantment",
          "enchantments",
          "exhume",
        ],
      },
      {
        id: "tier-list",
        keywords: [
          "tier",
          "tier list",
          "weapon tier",
          "weapons tier",
          "ranking",
          "rankings",
          "best weapon",
          "best weapons",
          "meta",
          "s tier",
          "bis",
        ],
      },
      {
        id: "arsenal-abyss",
        keywords: [
          "arsenal",
          "draedon",
          "lab",
          "labs",
          "bio-center",
          "schematic",
          "schematics",
          "codebreaker",
          "power cell",
          "abyss",
          "abyss layers",
          "void chest",
          "ancient treasure",
          "permanent",
          "upgrades",
          "checklist",
          "sanguine tangerine",
          "celestial onion",
          "phantom heart",
        ],
      },
    ];
    const refById = new Map(REFERENCE_PAGES.map((p) => [p.id, p]));
    const hits = [];
    for (const g of GUIDE_DEFS) {
      const rp = refById.get(g.id);
      if (!rp) continue;
      let best = 0;
      const lowName = rp.name.toLowerCase();
      if (lowName === q) best = 980;
      else if (g.keywords.some((k) => k === q)) best = 965;
      else if (
        g.keywords.some(
          (k) => k.startsWith(q) || (q.length >= 4 && k.includes(q)) || (q.length >= 4 && q.includes(k))
        )
      ) {
        best = 760;
      } else if (lowName.includes(q)) best = 690;
      if (best > 0) {
        hits.push({
          kind: "ref",
          data: { id: rp.id, name: rp.name, short: rp.short, sub: rp.sub, icon: rp.icon, color: rp.color },
          score: best,
        });
      }
    }
    return hits;
  }

  const CHUNK_PROMISES = new Map();
  function loadChunk(chunkFile, chunkKey) {
    const key = chunkKey || chunkFile;
    window.CALAMITY_CHUNKS = window.CALAMITY_CHUNKS || {};
    if (window.CALAMITY_CHUNKS[key]) return Promise.resolve(window.CALAMITY_CHUNKS[key]);
    if (CHUNK_PROMISES.has(key)) return CHUNK_PROMISES.get(key);
    const p = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = `data/chunks/${chunkFile}.js`;
      s.async = true;
      s.onload = () => resolve(window.CALAMITY_CHUNKS[key] || null);
      s.onerror = () => {
        CHUNK_PROMISES.delete(key);
        reject(new Error(`Failed to load data/chunks/${chunkFile}.js`));
      };
      document.head.appendChild(s);
    });
    CHUNK_PROMISES.set(key, p);
    return p;
  }

  window.CalamityDex = {
    // Storage keys & metadata
    WATCHLIST_KEY,
    RECENT_KEY,
    PERM_UPGRADES_KEY,
    DATA,
    VERSIONS,
    STATS,
    // Constants & datasets (all 21 collections + shared constants)
    CATEGORIES,
    SUB_META,
    SUB_BY_CAT,
    SUB_BY_SLUG,
    WEAPON_SUBS_BY_CLS,
    REFERENCE_GROUPS,
    SOURCES,
    SECTION_SUBFILTERS,
    GUIDE_IDS,
    REF_IDS,
    REFERENCE_PAGES,
    ICONIC_ITEMS,
    KEY_BOSSES,
    BANDS,
    PG_COLS,
    STATION_TO_ITEMS,
    STATION_SUBSUMES,
    INGREDIENT_ALIASES,
    ITEMS,
    BOSSES,
    NPCS,
    EVENTS,
    BEST_MODIFIERS,
    MODIFIERS,
    ENCHANTMENTS,
    REFORGE_TIERS,
    TINKERER_VOUCHERS,
    BUFFS,
    FISHING_GUIDE,
    BIOMES,
    ENEMIES,
    MOBILITY,
    ARMOR_SETS,
    ANY_GROUPS,
    GUIDES,
    PROGRESSION_GRID,
    // Indexes
    byName,
    byNameLower,
    byAliasLower,
    byId,
    usedIn,
    stationRecipes,
    searchMeta,
    bossByName,
    bossByAlias,
    bagToBoss,
    summonToBosses,
    bossDropsMap,
    bossSearchMeta,
    npcByName,
    npcByLower,
    npcShopMap,
    npcDropsMap,
    npcSearchMeta,
    eventByName,
    eventByLower,
    summonToEvents,
    bossToEvent,
    eventDropsMap,
    eventSearchMeta,
    findEventForEnv,
    buffByName,
    buffByLower,
    buffSourcesMap,
    buffSearchMeta,
    biomeByName,
    biomeByLower,
    biomeByNpcLabel,
    biomeHappyNpcsMap,
    biomeDropsMap,
    biomeSearchMeta,
    questFishList,
    findBiomeForEnv,
    enemyByName,
    enemyByLower,
    enemyDropsMap,
    enemySearchMeta,
    resolveEnemyByName,
    mobilityByItem,
    // State & DOM
    state,
    el,
    // Helpers
    isMobileViewport,
    canHover,
    loadJson,
    saveJson,
    loadChunk,
    resolveItemByName,
    resolveStationItems,
    extractStationConditions,
    raritySortRank,
    defaultItemRank,
    isExhumeRecipe,
    isBloodOrbRecipe,
    standardRecipes,
    shimmerRecipes,
    exhumeRecipes,
    pickPrimaryRecipe,
    orderedRecipes,
    buildCraftingTree,
    collectBaseMaterials,
    getBaseMaterials,
    getQuickHint,
    parseQueryOperators,
    resolveSubToken,
    getSubMeta,
    isCraftingMaterial,
    itemMatchesClass,
    scoreMeta,
    matchesSource,
    matchesProg,
    matchesMod,
    matchesSubFilter,
    queryItemsAndBosses,
    filterItems,
    getBestModifierForItem,
    searchModifiers,
    searchMobility,
    searchGuides,
  };
})();
