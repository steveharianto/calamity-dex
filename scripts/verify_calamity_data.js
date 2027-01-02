/* Step 7: Zero-tolerance integrity & live CDN validator for CalamityDex.
 *
 * Usage:
 *   node scripts/verify_calamity_data.js
 *   node scripts/verify_calamity_data.js --check-images
 *
 * Exits with code 0 ONLY if 0 errors across all schema, ID, recipe, cross-ref,
 * v2.2.4 guardrail, DFS tree, and optional dual-CDN image checks.
 */
"use strict";

const fs = require("fs");
const path = require("path");
const https = require("https");

const ROOT = path.join(__dirname, "..");
const JS_PATH = path.join(ROOT, "data", "calamity-data.js");
const CHECK_IMAGES = process.argv.includes("--check-images");
const MAX_MIB = 3.8;

const EXPECTED_ROOT_KEYS = [
  "generatedAt",
  "versions",
  "stats",
  "anyGroups",
  "armorSets",
  "bosses",
  "items",
  "npcs",
  "events",
  "bestModifiers",
  "modifiers",
  "enchantments",
  "reforgeTiers",
  "tinkererVouchers",
  "buffs",
  "fishingGuide",
  "biomes",
  "enemies",
  "mobility",
  "guides",
  "progressionGrid",
];

// Mirrors js/store.js STATION_TO_ITEMS + special stations
const KNOWN_STATIONS = new Set([
  "By Hand",
  "Shimmer",
  "Iron / Lead Anvil",
  "Mythril / Orichalcum Anvil",
  "Adamantite / Titanium Forge",
  "Demon / Crimson Altar",
  "Placed Bottle",
  "Cooking Pot",
  "Water",
  "Honey",
  "Lava",
  "Water or Sink",
  "Water or Honey",
  "Work Bench and Ecto Mist",
  "Work Bench and Water",
  "Heavy Assembler and Ecto Mist",
  "Loom and Ecto Mist",
  "Iron Anvil and Ecto Mist",
  "Mythril / Orichalcum Anvil and Ecto Mist",
  "Ashen Altar and Ecto Mist",
  "Bone Welder and Ecto Mist",
  "Crystal Ball and Honey",
  "Crystal Ball and Lava",
  "Crystal Ball and Water",
  "Sky Mill and Lava",
  "Sky Mill and Water",
  "Sky Mill and Snow Biome",
  "Table and Chair",
  "Work Bench and Chair",
  "Altar of the Accursed (Exhume)",
  "Hardmode Anvil",
  "Hardmode Forge",
  "Pre-Hardmode Anvil",
  "Ecto Mist",
  "Ancient Manipulator and Ecto Mist",
  "Tinkerer's Workshop and Ecto Mist",
  "Heavy Assembler",
  "Shimmer Transmutation",
  "Campfire",
  "Furnace",
  "Hellforge",
  "Keg",
  "Teapot",
  "Dye Vat",
  "Sawmill",
  "Loom",
  "Imbuing Station",
  "Alchemy Table",
  "Crystal Ball",
  "Bookcase",
  "Solidifier",
  "Blend-O-Matic",
  "Meat Grinder",
  "Steampunk Boiler",
  "Sky Mill",
  "Ice Machine",
  "Living Loom",
  "Honey Dispenser",
  "Bone Welder",
  "Flesh Cloning Vat",
  "Glass Kiln",
  "Lihzahrd Furnace",
  "Decay Chamber",
  "Chlorophyte Extractinator",
  "Extractinator",
  "Tinkerer's Workshop",
  "Ancient Manipulator",
  "Autohammer",
  "Static Refiner",
  "Profaned Crucible",
  "Monolith Amalgam",
  "Plague Infuser",
  "Void Condenser",
  "Eutrophic Shelf",
  "Ashen Altar",
  "Ancient Altar",
  "Botanic Planter",
  "Cosmic Anvil",
  "Silva Basin",
  "Draedon's Forge",
  "Altar of the Accursed",
  "Wulfrum Labstation",
  "Power Cell Factory",
  "Charging Station",
]);

const INGREDIENT_ALIASES = {
  "Blue Jellyfish (bait)": "Blue Jellyfish",
  "Green Jellyfish (bait)": "Green Jellyfish",
  "Pink Jellyfish (bait)": "Pink Jellyfish",
};

// Strict v2.2.4 base-Calamity blacklist (must NEVER appear as live entity names)
const FORBIDDEN_ENTITIES = new Set([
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
  "armored digger",
  "yharim's stimulants",
  "cadance potion",
  "triumph potion",
  "shattering potion",
  "profaned garden",
  "workshop",
  "sanguine tangerine plant",
  "glacial state",
  "kami flu",
  "ocram trophy",
  // Non-item plural gallery pages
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
  // 53 Wiki-index / HUD overview stubs (Pass 1.5 prune, spec §5.4)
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
]);

const VALID_SUBS_BY_CAT = {
  weapons: [
    "swd", "spr", "yoy", "msp", "rng", "fla", "shr",
    "gun", "bow", "lnc", "dsp", "flm", "thr", "rep",
    "mrl", "wnd", "tom", "mgn",
    "mns", "snt", "whp", "ssp",
    "rms", "rsp", "rrg", "rbm", "rkn", "rsc",
    "cls",
  ],
  armor: ["hed", "bdy", "leg", "slo"],
  accessories: ["cmb", "def", "mob", "wng", "aut", "div", "afh", "inf"],
  tools: ["axe", "bld", "tut", "min", "ter", "tel", "hok", "tfh"],
  consumables: ["fod", "ubf", "prm", "cbf", "alc", "hel", "vch", "flk"],
  ammo: ["bul", "arr", "rkt", "asp", "flr", "drt"],
  materials: ["pln", "drp", "ore", "bmt", "mfn", "sol", "gem", "tch"],
  summons: ["pet", "bsm", "mnt", "mct", "lpt", "evn"],
  stations: ["dec", "cor", "buf"],
  blocks: ["frn", "lgt", "set", "blk", "wal", "bnr", "wir", "trp", "art"],
  vanity: ["out", "mbx", "dye", "dev", "mno", "msk"],
  world: ["crt", "nov", "bag", "lor", "qfs", "sed", "key"],
};
const CANONICAL_CATS = Object.keys(VALID_SUBS_BY_CAT);
const VALID_SUB_SETS = Object.fromEntries(CANONICAL_CATS.map((c) => [c, new Set(VALID_SUBS_BY_CAT[c])]));
const VALID_ACLS = new Set(["M", "R", "G", "S", "K"]);

const VALID_ENEMY_KINDS = new Set(["Enemy", "Mini-Boss", "Critter"]);

const FORBIDDEN_MODIFIERS = new Set(["quiet", "cloaked", "camouflaged"]);

const errors = [];
const warnings = [];
function err(cat, msg) {
  errors.push(`[${cat}] ${msg}`);
}
function warn(cat, msg) {
  warnings.push(`[${cat}] ${msg}`);
}

function encodeWikiFile(img) {
  return encodeURIComponent(String(img).replace(/ /g, "_"))
    .replace(/\(/g, "%28")
    .replace(/\)/g, "%29")
    .replace(/'/g, "%27");
}

function httpCheck(url, redirectsLeft = 4) {
  return new Promise((resolve) => {
    const req = https.request(
      url,
      { method: "HEAD", headers: { "User-Agent": "CalamityDexVerifier/1.0" }, timeout: 12000 },
      (res) => {
        res.resume();
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location && redirectsLeft > 0) {
          const next = new URL(res.headers.location, url).toString();
          resolve(httpCheck(next, redirectsLeft - 1));
        } else {
          resolve(res.statusCode || 0);
        }
      }
    );
    req.on("timeout", () => {
      req.destroy();
      resolve(0);
    });
    req.on("error", () => resolve(0));
    req.end();
  });
}

async function runImageSampleCheck(data) {
  const pool = [];
  for (const it of data.items) {
    if (it.img) pool.push({ img: it.img, src: it.imgSrc || "v", label: `item:${it.name}` });
  }
  for (const col of ["bosses", "npcs", "events", "biomes", "enemies", "buffs"]) {
    for (const e of data[col] || []) {
      if (e.img) pool.push({ img: e.img, src: e.imgSrc || "v", label: `${col}:${e.name}` });
    }
  }
  // Balanced 200-image deterministic stride sample: 100 Calamity + 100 Vanilla
  const cPool = pool.filter((x) => x.src === "c");
  const vPool = pool.filter((x) => x.src === "v");
  const sample = [];
  for (const [arr, target] of [
    [cPool, 100],
    [vPool, 100],
  ]) {
    if (!arr.length) continue;
    const step = Math.max(1, Math.floor(arr.length / target));
    for (let i = 0; i < arr.length && sample.length < (arr === cPool ? target : target * 2); i += step) {
      sample.push(arr[i]);
    }
  }

  let ok = 0;
  const failures = [];
  const CONC = 10;
  let idx = 0;

  async function worker() {
    while (idx < sample.length) {
      const cur = sample[idx++];
      const host = cur.src === "c" ? "https://calamitymod.wiki.gg" : "https://terraria.wiki.gg";
      const enc = encodeWikiFile(cur.img);
      let code = await httpCheck(`${host}/images/${enc}`);
      if (code !== 200) {
        code = await httpCheck(`${host}/wiki/Special:FilePath/${enc}`);
      }
      if (code === 200) {
        ok++;
      } else {
        failures.push(`${cur.label} (${cur.src}:${cur.img}) -> HTTP ${code}`);
      }
    }
  }

  await Promise.all(Array.from({ length: CONC }, () => worker()));
  const pct = sample.length ? (ok / sample.length) * 100 : 0;
  console.log(`[images] Checked ${sample.length} dual-CDN sprites: ${ok}/${sample.length} HTTP 200 (${pct.toFixed(1)}%)`);
  if (failures.length) {
    console.log(`  Sample failures (up to 10):`, failures.slice(0, 10));
  }
  if (pct < 99.0) {
    err("images", `Dual-CDN HTTP 200 rate ${pct.toFixed(1)}% < 99.0% (${failures.length} failed out of ${sample.length})`);
  }
}

async function main() {
  // 1. Parse & Bundle Size
  if (!fs.existsSync(JS_PATH)) {
    err("bundle", `Missing ${JS_PATH}`);
    finish();
    return;
  }
  const raw = fs.readFileSync(JS_PATH, "utf8").trim();
  const bytes = Buffer.byteLength(raw, "utf8");
  const mib = bytes / (1024 * 1024);
  if (!raw.startsWith("window.CALAMITY_DATA=")) {
    err("bundle", "File does not start with window.CALAMITY_DATA=");
  }
  if (mib > MAX_MIB) {
    err("bundle", `Raw bundle size ${mib.toFixed(2)} MiB exceeds ${MAX_MIB.toFixed(2)} MiB ceiling`);
  }

  let data;
  try {
    const jsonText = raw.replace(/^window\.CALAMITY_DATA\s*=\s*/, "").replace(/;\s*$/, "");
    data = JSON.parse(jsonText);
  } catch (e) {
    err("bundle", `Invalid JSON inside calamity-data.js: ${e.message}`);
    finish();
    return;
  }

  // Check exact 21 top-level keys
  const actualKeys = Object.keys(data);
  for (const k of EXPECTED_ROOT_KEYS) {
    if (!(k in data)) err("schema", `Missing top-level key: ${k}`);
  }
  if (actualKeys.length !== EXPECTED_ROOT_KEYS.length) {
    err("schema", `Expected ${EXPECTED_ROOT_KEYS.length} top-level keys, found ${actualKeys.length}: ${actualKeys.join(", ")}`);
  }

  // Check for raw unparsed MediaWiki templates anywhere in the serialized payload
  const unparsedTmpl = raw.match(/\{\{(?:dv|value|color|kbauto|life regen|gc|pc|sc|cc|rare)\|/i);
  if (unparsedTmpl) {
    err("wikitext", `Found unparsed wikitext template in bundle: ${unparsedTmpl[0]}`);
  }

  // 2. ID Namespace, Name Uniqueness & Taxonomy Integrity (Pass 1)
  const byName = new Map();
  const byNameLower = new Map();
  const seenIds = new Set();
  const subCounts = new Map();
  const slugToCats = new Map();

  // Check global uniqueness of all 102 declared 3-char sub slugs
  for (const [cat, subs] of Object.entries(VALID_SUBS_BY_CAT)) {
    for (const s of subs) {
      if (s.length !== 3) err("taxonomy", `Declared sub slug "${s}" in ${cat} is not 3 chars`);
      if (!slugToCats.has(s)) slugToCats.set(s, new Set());
      slugToCats.get(s).add(cat);
    }
  }
  for (const [s, cats] of slugToCats.entries()) {
    if (cats.size > 1) err("taxonomy", `Cross-category sub slug collision on "${s}": ${[...cats].join(", ")}`);
  }
  if (slugToCats.size !== 102) {
    err("taxonomy", `Expected 102 unique live 3-char sub slugs, found ${slugToCats.size}`);
  }

  for (const it of data.items || []) {
    if (typeof it.id !== "number" || !Number.isInteger(it.id)) {
      err("id", `Item ${it.name} has non-integer id: ${it.id}`);
    } else {
      if (seenIds.has(it.id)) err("id", `Duplicate item id ${it.id} (${it.name})`);
      seenIds.add(it.id);
      if (it.mod === "calamity" && it.id < 10000) err("id", `Calamity item ${it.name} has id ${it.id} < 10000`);
      if (it.mod !== "calamity" && (it.id < 1 || it.id >= 10000)) err("id", `Vanilla/Modified item ${it.name} has id ${it.id} outside 1..9999`);
    }

    const low = (it.name || "").toLowerCase();
    if (!low) err("name", `Empty item name on id ${it.id}`);
    if (byNameLower.has(low)) err("name", `Duplicate item name (case-insensitive): ${it.name}`);
    byName.set(it.name, it);
    byNameLower.set(low, it);

    if (FORBIDDEN_ENTITIES.has(low)) err("blacklist", `Forbidden historical/addon item present: ${it.name}`);
    if (it.mod !== "calamity" && it.id > 5455) err("1.4.4.9", `Vanilla/Modified item ${it.name} has id ${it.id} > 5455 (1.4.5+ leak)`);
    if (/\(vcmm\)|workshop - tier |hardmode interlude|false epilogue/i.test(it.name)) {
      err("vcmm", `VCMM addon item leaked into base Calamity: ${it.name}`);
    }
    if (it.demo === "Stratus_Sphere_(demo).gif") err("demo", `Removed demo GIF attached to ${it.name}`);
    if (!it.img || !["v", "c"].includes(it.imgSrc) || !["vanilla", "calamity", "modified"].includes(it.mod) || !["v", "c", "both"].includes(it.wiki)) {
      err("meta", `Item ${it.name} missing required img/imgSrc/mod/wiki metadata`);
    }
    if (![0, 1, 2].includes(it.hm)) err("meta", `Item ${it.name} invalid hm=${it.hm}`);
    const validR = it.r === "da" || (typeof it.r === "number" && ([-13, -12, -11, -1].includes(it.r) || (it.r >= 0 && it.r <= 18)));
    if (!validR) err("meta", `Item ${it.name} invalid rarity r=${it.r}`);

    // v2.2.4 strict guardrails: 0 vanilla weapons converted to Rogue, never st.cls === "True Melee"
    if (it.mod !== "calamity" && it.st?.cls === "Rogue") {
      err("v2.2.4", `Vanilla item ${it.name} must NOT be converted to Rogue in base v2.2.4`);
    }
    if (it.st?.cls === "True Melee") {
      err("schema", `Item ${it.name} has st.cls="True Melee" (must use st.cls="Melee" + st.trueMelee=1)`);
    }
    if ((it.st?.debuffs || []).some((d) => /\s*\(debuff\)$/i.test(d))) {
      err("schema", `Item ${it.name} has unstripped " (debuff)" suffix in st.debuffs: ${JSON.stringify(it.st.debuffs)}`);
    }

    // Source completeness & placeholder check
    const hasSrc = Boolean(
      (it.rec && it.rec.length) ||
        (it.buy && (it.buy.cost || (it.buy.npcs && it.buy.npcs.length))) ||
        (it.drops && it.drops.length) ||
        (it.loot && it.loot.length) ||
        (it.src && it.src.length)
    );
    if (!hasSrc) err("source", `Item ${it.name} (${it.mod}) has no acquisition source (rec/buy/drops/loot/src)`);
    if (it.mod === "calamity" && (it.src || []).some((s) => /check wiki/i.test(s))) {
      err("source", `Calamity item ${it.name} contains placeholder "check Wiki" source`);
    }
    if ((it.src || []).some((s) => /<[^>]+>/.test(s))) {
      err("source", `Item ${it.name} contains literal <...> placeholder in src: ${JSON.stringify(it.src)}`);
    }
    if (it.lore && (it.src || []).every((s) => /^\d+$/.test(String(s).trim()))) {
      err("source", `Lore item ${it.name} has corrupt bare-integer src: ${JSON.stringify(it.src)}`);
    }
    if ((it.fx || []).some((s) => /\b(?:OPEN to open|Press OPEN to|Double OPEN |Shift-OPEN )\b/.test(s))) {
      err("wikitext", `Item ${it.name} has raw OPEN keybind residue in fx`);
    }
    for (const d of it.drops || []) {
      if (d.note === "Post-" || /\(Post-\)$/i.test(d.note || "")) {
        err("drops", `Item ${it.name} has truncated "Post-" drop note (${d.src})`);
      }
    }
    for (const l of it.loot || []) {
      if (l.rate === "1") {
        err("loot", `Item ${it.name} has truncated loot rate="1" (${l.src})`);
      }
    }

    // Taxonomy assertions (12 canonical cats, 102 unique 3-char sub slugs, optional mat/ammo/aCls)
    if (!VALID_SUB_SETS[it.cat]) {
      err("taxonomy", `Item ${it.name} has invalid cat="${it.cat}"`);
    } else if (!VALID_SUB_SETS[it.cat].has(it.sub)) {
      err("taxonomy", `Item ${it.name} has invalid sub="${it.sub}" for cat="${it.cat}"`);
    } else {
      const k = `${it.cat}:${it.sub}`;
      subCounts.set(k, (subCounts.get(k) || 0) + 1);
    }
    if (it.mat !== undefined && it.mat !== 1) err("taxonomy", `Item ${it.name} invalid mat=${it.mat}`);
    if (it.ammo !== undefined && it.ammo !== 1) err("taxonomy", `Item ${it.name} invalid ammo=${it.ammo}`);
    if (it.aCls !== undefined && !VALID_ACLS.has(it.aCls)) err("taxonomy", `Item ${it.name} invalid aCls="${it.aCls}"`);
  }

  // Ensure 0 empty sub buckets and 0 sub buckets >= 1,000
  let maxSubCount = 0;
  let maxSubKey = "";
  for (const [cat, subs] of Object.entries(VALID_SUBS_BY_CAT)) {
    for (const s of subs) {
      const k = `${cat}:${s}`;
      const cnt = subCounts.get(k) || 0;
      if (cnt === 0) err("taxonomy", `Empty sub bucket: ${k}`);
      if (cnt >= 1000) err("taxonomy", `Oversized sub bucket (>=1000): ${k} = ${cnt}`);
      if (cnt > maxSubCount) {
        maxSubCount = cnt;
        maxSubKey = k;
      }
    }
  }
  const vanillaItemCount = data.items.filter((x) => x.id < 10000).length;
  if (vanillaItemCount !== 5406) {
    err("1.4.4.9", `Expected 5406 clean Terraria 1.4.4.9 vanilla/modified items, found ${vanillaItemCount}`);
  }
  if (data.stats && data.stats.items !== data.items.length) {
    err("stats", `DATA.stats.items (${data.stats.items}) !== items.length (${data.items.length})`);
  }

  // Phase 1 regression assertions
  const shadowOrb = byName.get("Shadow Orb");
  if (!shadowOrb || !(shadowOrb.rec || []).some((r) => r.cal)) {
    err("recipe", "Shadow Orb missing Calamity recipe");
  }
  const crimsonHeart = byName.get("Crimson Heart");
  if (!crimsonHeart || !(crimsonHeart.rec || []).some((r) => r.cal)) {
    err("recipe", "Crimson Heart missing Calamity recipe");
  }
  const evilFlesh = data.anyGroups?.["Any Evil Flesh"] || [];
  if (JSON.stringify(evilFlesh) !== JSON.stringify(["Shadow Scale", "Tissue Sample"])) {
    err("anyGroups", `Any Evil Flesh wrong members: ${JSON.stringify(evilFlesh)}`);
  }
  const rangedHasty = (data.modifiers || []).find((m) => m.name === "Hasty" && m.pool === "ranged");
  if (!rangedHasty || rangedHasty.mod !== "vanilla") {
    err("modifiers", `Ranged Hasty corrupted: ${JSON.stringify(rangedHasty)}`);
  }
  const yharonLootRefs = data.items.filter((it) => (it.loot || []).some((l) => l.src === "Treasure Cache (Yharon)")).length;
  if (yharonLootRefs === 0) {
    err("loot", "Treasure Cache (Yharon) has 0 reverse-loot links");
  }
  for (const it of data.items) {
    if (it.mod === "calamity" && it.cat === "tools" && it.sub === "tfh" && !it.st?.fish) {
      err("tools", `Calamity fishing pole ${it.name} missing st.fish`);
    }
    if (it.mod === "calamity" && it.cat === "weapons" && it.st?.dmg > 0 && it.st?.cls !== "Summon" && it.name !== "Coldheart Icicle" && it.st?.crit === undefined) {
      err("weapons", `Calamity weapon ${it.name} missing st.crit`);
    }
  }
  // Check non-Rogue helmets on multi-helmet Calamity armor sets do not leak st.stealth
  for (const [setName, aset] of Object.entries(data.armorSets || {})) {
    if (aset.mod !== "calamity" || !aset.helmetBonuses?.length || !aset.stealthCap) continue;
    const rogueHelms = new Set(
      aset.helmetBonuses
        .filter((hb) => /rogue|stealth/i.test(`${hb.cls || ""} ${hb.class || ""} ${JSON.stringify(hb.bonus || hb.effect || "")}`))
        .map((hb) => (hb.helmet || hb.name || "").toLowerCase())
    );
    for (const hb of aset.helmetBonuses) {
      const hn = (hb.helmet || hb.name || "");
      if (rogueHelms.has(hn.toLowerCase())) continue;
      const hit = byName.get(hn);
      if (hit && hit.st?.stealth === `+${aset.stealthCap} max stealth`) {
        err("armor", `Non-Rogue helmet ${hn} (${setName}) leaks st.stealth`);
      }
    }
  }
  // Check bosses no longer use collided `resistances` key
  for (const b of data.bosses || []) {
    if ("resistances" in b) err("boss", `Boss ${b.name} still uses collided "resistances" key`);
  }

  // Name uniqueness & metadata on all other entity collections
  for (const col of ["bosses", "npcs", "events", "biomes", "enemies", "buffs"]) {
    const seen = new Set();
    for (const e of data[col] || []) {
      const low = (e.name || "").toLowerCase();
      if (!low) err("name", `Empty name in ${col}`);
      if (seen.has(low)) err("name", `Duplicate name in ${col}: ${e.name}`);
      seen.add(low);
      if (FORBIDDEN_ENTITIES.has(low)) err("blacklist", `Forbidden entity in ${col}: ${e.name}`);
      if (col === "enemies" && (low === "crawlers" || low === "lab turret")) {
        err("blacklist", `Bogus non-NPC enemy entry present: ${e.name}`);
      }
      if (!e.img || !["v", "c"].includes(e.imgSrc) || !["vanilla", "calamity", "modified"].includes(e.mod) || !["v", "c", "both"].includes(e.wiki)) {
        err("meta", `${col}:${e.name} missing required img/imgSrc/mod/wiki`);
      }
      if (![0, 1, 2].includes(e.hm)) err("meta", `${col}:${e.name} invalid hm=${e.hm}`);
      if (col === "enemies" && !VALID_ENEMY_KINDS.has(e.kind)) {
        err("meta", `enemies:${e.name} invalid kind="${e.kind}" (expected Enemy|Mini-Boss|Critter)`);
      }
    }
  }

  // Modifiers blacklist check
  for (const m of data.modifiers || []) {
    if (FORBIDDEN_MODIFIERS.has((m.name || "").toLowerCase())) {
      err("blacklist", `Removed stealth accessory modifier present: ${m.name}`);
    }
  }

  // 3. Recipe Ingredient & Station Resolution
  const anyGroups = data.anyGroups || {};
  const anyGroupsLower = new Set(Object.keys(anyGroups).map((k) => k.toLowerCase()));
  let totalRecipes = 0;
  const brokenIngs = new Map();
  const unknownStations = new Map();

  function checkRecipeList(itemName, recs, label) {
    for (const r of recs || []) {
      totalRecipes++;
      if (!r.st || !Array.isArray(r.ings) || r.ings.length === 0) {
        err("recipe", `Empty recipe/station on ${itemName} (${label})`);
        continue;
      }
      if (r.st.toLowerCase() === "heavy work bench" || r.st.toLowerCase() === "particle accelerator") {
        err("station", `Forbidden/unmapped station "${r.st}" on ${itemName}`);
      }
      const stKnown = KNOWN_STATIONS.has(r.st) || byName.has(r.st) || byNameLower.has(r.st.toLowerCase());
      if (!stKnown) {
        unknownStations.set(r.st, (unknownStations.get(r.st) || 0) + 1);
      }
      for (const pair of r.ings) {
        const ing = pair[0];
        if (!ing || ing.includes("\u2021") || ing.includes("^")) {
          err("recipe", `Malformed ingredient "${ing}" on ${itemName}`);
          continue;
        }
        const resolved = INGREDIENT_ALIASES[ing] || ing;
        if (!byName.has(resolved) && !byNameLower.has(resolved.toLowerCase()) && !anyGroups[resolved] && !anyGroupsLower.has(resolved.toLowerCase())) {
          brokenIngs.set(ing, (brokenIngs.get(ing) || 0) + 1);
        }
      }
    }
  }

  for (const it of data.items || []) {
    checkRecipeList(it.name, it.rec, "rec");
    if (it.calOverrides?.vanillaRec) checkRecipeList(it.name, it.calOverrides.vanillaRec, "vanillaRec");
  }
  for (const [ing, cnt] of brokenIngs.entries()) {
    err("ingredient", `Unresolved ingredient "${ing}" (${cnt} recipes)`);
  }
  for (const [st, cnt] of unknownStations.entries()) {
    err("station", `Unknown crafting station "${st}" (${cnt} recipes)`);
  }

  // 4. Cross-Link Referential Integrity
  const bossNames = new Set((data.bosses || []).map((b) => b.name.toLowerCase()));
  for (const [gname, members] of Object.entries(anyGroups)) {
    for (const mem of members || []) {
      if (!byName.has(mem)) err("xref", `anyGroups["${gname}"] member not found in items: "${mem}"`);
    }
  }
  for (const [setName, aset] of Object.entries(data.armorSets || {})) {
    const pieceSet = new Set(aset.pieces || []);
    for (const p of aset.pieces || []) {
      if (!byName.has(p)) err("xref", `armorSets["${setName}"] piece not found in items: "${p}"`);
    }
    for (const hb of aset.helmetBonuses || []) {
      const hn = hb.helmet || hb.name;
      if (!hn || !pieceSet.has(hn)) err("xref", `armorSets["${setName}"] helmetBonus "${hn}" missing from pieces[]`);
      if (hn && !byName.has(hn)) err("xref", `armorSets["${setName}"] helmetBonus "${hn}" not found in items`);
    }
  }
  for (const b of data.bosses || []) {
    for (const s of b.summonItems || []) {
      if (!byName.has(s)) err("xref", `boss "${b.name}" summonItem not found: "${s}"`);
    }
    if (b.bag && !byName.has(b.bag)) err("xref", `boss "${b.name}" bag not found: "${b.bag}"`);
    if (b.loreItem && !byName.has(b.loreItem)) err("xref", `boss "${b.name}" loreItem not found: "${b.loreItem}"`);
    if (b.relic) {
      for (const rel of Array.isArray(b.relic) ? b.relic : [b.relic]) {
        if (!byName.has(rel)) err("xref", `boss "${b.name}" relic not found: "${rel}"`);
      }
    }
    if (b.mask) {
      for (const msk of Array.isArray(b.mask) ? b.mask : [b.mask]) {
        if (!byName.has(msk)) err("xref", `boss "${b.name}" mask not found: "${msk}"`);
      }
    }
    if (b.trophy) {
      for (const tr of Array.isArray(b.trophy) ? b.trophy : [b.trophy]) {
        if (!byName.has(tr)) err("xref", `boss "${b.name}" trophy not found: "${tr}"`);
      }
    }
    for (const dn of b.drops || []) {
      if (!byName.has(dn)) err("xref", `boss "${b.name}" drop not found in items: "${dn}"`);
    }
  }
  for (const en of data.enemies || []) {
    if (en.banner && !byName.has(en.banner)) {
      err("xref", `enemy "${en.name}" banner not found in items: "${en.banner}"`);
    }
  }
  // Phase 2 entity completeness assertions
  for (const reqItem of [
    "Deep Sea Anchor", "Elden Diorama", "Astral Chest", "Shell Trim Brick Wall",
    "Music Box (Sulphurous Sea Rain)", "Cryonic Material Log", "Environmental Pollution Log",
    "Low Orbit Study Log", "Marine Biology Log", "Plague Nanomachine Log",
  ]) {
    if (!byName.has(reqItem)) err("phase2", `Missing required Calamity item: "${reqItem}"`);
  }
  if (data.items.filter((i) => i.mod === "calamity" && i.name.endsWith(" Relic")).length < 31) {
    err("phase2", "Expected >= 31 Calamity Relics");
  }
  if (data.items.filter((i) => i.mod === "calamity" && i.name.endsWith(" Mask")).length < 30) {
    err("phase2", "Expected >= 30 Calamity Boss Masks");
  }
  if (data.items.filter((i) => i.mod === "calamity" && i.name.endsWith(" Banner")).length < 120) {
    err("phase2", "Expected >= 120 Calamity Banners");
  }
  if (!bossNames.has("mechdusa")) err("phase2", "Missing Mechdusa in bosses[]");
  if (!(data.npcs || []).some((n) => n.name === "Old Man")) err("phase2", "Missing Old Man in npcs[]");
  for (const evName of ["Thunderstorm", "Starfall"]) {
    if (!(data.events || []).some((e) => e.name === evName)) err("phase2", `Missing event "${evName}"`);
  }
  for (const ev of data.events || []) {
    if ((ev.extraLootItems || []).includes("Frost Feather")) {
      err("phase2", `Event "${ev.name}" still references nonexistent "Frost Feather"`);
    }
  }
  if ((data.anyGroups?.["Any Evil Block"] || []).length < 10) err("phase2", "Any Evil Block should have 10 members");
  if ((data.anyGroups?.["Any Hallowed Helmet"] || []).length < 8) err("phase2", "Any Hallowed Helmet should have 8 members");
  if (!(data.fishingGuide?.fishingPoles || []).some((p) => p.name === "Trusty Old Rod")) {
    err("phase2", "Missing Trusty Old Rod in fishingGuide.fishingPoles");
  }
  if (!(data.mobility?.mounts || []).some((m) => m.name === "Flamsteed Ring")) {
    err("phase2", "Missing Flamsteed Ring in mobility.mounts");
  }

  // Phase 3 core + lazy chunk assertions
  if ((data.anyGroups?.["Any Food Item"] || []).length < 70) {
    err("phase3", `Expected Any Food Item >= 70, found ${(data.anyGroups?.["Any Food Item"] || []).length}`);
  }
  const vanTrueMeleeCount = data.items.filter((i) => i.id < 10000 && i.st?.trueMelee === 1).length;
  if (vanTrueMeleeCount < 60) {
    err("phase3", `Expected >= 60 Vanilla weapons tagged st.trueMelee=1, found ${vanTrueMeleeCount}`);
  }
  const vanBossHpCal = data.bosses.filter((b) => b.mod !== "calamity" && b.calOverrides?.hpCal).length;
  if (vanBossHpCal < 15) {
    err("phase3", `Expected >= 15 Vanilla bosses with calOverrides.hpCal, found ${vanBossHpCal}`);
  }
  for (const w of data.mobility?.wings || []) {
    if (w.calNote === "Augmented stats in Calamity.") {
      err("phase3", `Wing "${w.name}" still has placeholder calNote`);
    }
  }
  for (const lw of ["Solar Wings", "Nebula Mantle", "Vortex Booster", "Stardust Wings"]) {
    const found = (data.mobility?.wings || []).find((w) => w.name === lw);
    if (!found || found.mod !== "modified") err("phase3", `Lunar wing "${lw}" should be mod="modified"`);
  }
  for (const bn of ["Archery", "Magic Power", "Swiftness", "Mining", "Beetle Endurance"]) {
    const found = (data.buffs || []).find((b) => b.name === bn);
    if (!found || found.mod !== "modified") err("phase3", `Buff "${bn}" should be mod="modified"`);
  }
  for (const an of ["Molten armor", "Hallowed armor", "Shroomite armor", "Titanium armor"]) {
    if (data.armorSets?.[an]?.mod !== "modified") err("phase3", `Armor set "${an}" should be mod="modified"`);
  }

  // Validate Phase 3 lazy chunks
  const vm = require("vm");
  const chunksDir = path.join(ROOT, "data", "chunks");
  function loadChunkFile(file, key) {
    const fp = path.join(chunksDir, `${file}.js`);
    if (!fs.existsSync(fp)) {
      err("chunks", `Missing chunk file: ${fp}`);
      return null;
    }
    const ctx = { window: { CALAMITY_CHUNKS: {} } };
    vm.runInNewContext(fs.readFileSync(fp, "utf8"), ctx);
    return ctx.window.CALAMITY_CHUNKS[key] || null;
  }
  const vc = loadChunkFile("vanilla-changes", "vanillaChanges");
  if (vc) {
    if ((vc.weaponBalance || []).length < 250) err("chunks", `vanillaChanges.weaponBalance too small: ${(vc.weaponBalance || []).length}`);
    if ((vc.toolBalance || []).length < 80) err("chunks", `vanillaChanges.toolBalance too small: ${(vc.toolBalance || []).length}`);
    if ((vc.trueMeleeVanilla || []).length < 70) err("chunks", `vanillaChanges.trueMeleeVanilla too small: ${(vc.trueMeleeVanilla || []).length}`);
    if ((vc.shimmerExceptions || []).length < 90) err("chunks", `vanillaChanges.shimmerExceptions too small: ${(vc.shimmerExceptions || []).length}`);
    if ((vc.wingChanges || []).length < 20) err("chunks", `vanillaChanges.wingChanges too small: ${(vc.wingChanges || []).length}`);
    if (Object.keys(vc.enemyDr || {}).length < 45) err("chunks", `vanillaChanges.enemyDr too small: ${Object.keys(vc.enemyDr || {}).length}`);
  }
  const cs = loadChunkFile("class-setups", "classSetups");
  if (cs) {
    if ((cs.totalRows || 0) < 1900) err("chunks", `classSetups.totalRows too small: ${cs.totalRows}`);
    if (!(cs.stages || []).includes("pre-scal") || !(cs.stages || []).includes("pre-exo")) {
      err("chunks", "classSetups missing pre-scal / pre-exo stages");
    }
  }
  const mx = loadChunkFile("mobility-extended", "mobilityExtended");
  if (mx) {
    if ((mx.minecarts || []).length < 25) err("chunks", `mobilityExtended.minecarts too small: ${(mx.minecarts || []).length}`);
    if ((mx.dashes || []).length < 20) err("chunks", `mobilityExtended.dashes too small: ${(mx.dashes || []).length}`);
    if ((mx.boots || []).length < 18) err("chunks", `mobilityExtended.boots too small: ${(mx.boots || []).length}`);
  }
  // Phase 4 lazy chunks
  const ld = loadChunkFile("lore-dialogue", "loreDialogue");
  if (ld) {
    if ((ld.loreItems || []).length < 50) err("chunks", `loreDialogue.loreItems too small: ${(ld.loreItems || []).length}`);
    if ((ld.draedonLogs || []).length !== 5) err("chunks", `loreDialogue.draedonLogs expected 5, got ${(ld.draedonLogs || []).length}`);
    if (Object.keys(ld.bestiaryFlavor || {}).length < 200) err("chunks", `loreDialogue.bestiaryFlavor too small: ${Object.keys(ld.bestiaryFlavor || {}).length}`);
    if ((ld.statusMessages || []).length < 150) err("chunks", `loreDialogue.statusMessages too small: ${(ld.statusMessages || []).length}`);
  }
  const we = loadChunkFile("wiki-encyclopedia", "wikiEncyclopedia");
  if (we) {
    if ((we.configOptions || []).length < 60) err("chunks", `wikiEncyclopedia.configOptions too small: ${(we.configOptions || []).length}`);
    if ((we.music || []).length < 100) err("chunks", `wikiEncyclopedia.music too small: ${(we.music || []).length}`);
    if ((we.gameControls || []).length < 15) err("chunks", `wikiEncyclopedia.gameControls too small: ${(we.gameControls || []).length}`);
    if ((we.dedicatedContent || []).length < 150) err("chunks", `wikiEncyclopedia.dedicatedContent too small: ${(we.dedicatedContent || []).length}`);
    if ((we.communityMods || []).length < 10) err("chunks", `wikiEncyclopedia.communityMods too small: ${(we.communityMods || []).length}`);
  }
  const cm = loadChunkFile("combat-mechanics", "combatMechanics");
  if (cm) {
    if ((cm.cooldownRack || []).length < 50) err("chunks", `combatMechanics.cooldownRack too small: ${(cm.cooldownRack || []).length}`);
    if ((cm.lifesteal?.items || []).length < 25) err("chunks", `combatMechanics.lifesteal.items too small: ${(cm.lifesteal?.items || []).length}`);
    if ((cm.debuffDetails?.itemDebuffs || []).length < 700) err("chunks", `combatMechanics.debuffDetails.itemDebuffs too small`);
    if ((cm.debuffDetails?.itemImmunities || []).length < 60) err("chunks", `combatMechanics.debuffDetails.itemImmunities too small`);
  }
  const bg = loadChunkFile("boss-guides", "bossGuides");
  if (bg) {
    if ((bg.guides || []).length < 30) err("chunks", `bossGuides.guides too small: ${(bg.guides || []).length}`);
  }
  const wtl = loadChunkFile("weapon-tier-list", "weaponTierList");
  if (!wtl) {
    err("chunks", "weaponTierList chunk failed to load");
  } else {
    if (!Array.isArray(wtl.stages) || wtl.stages.length !== 19) {
      err("chunks", `weaponTierList.stages expected 19, got ${(wtl.stages || []).length}`);
    }
    const wtlEntries = Array.isArray(wtl.entries) ? wtl.entries : [];
    if (!wtlEntries.length) err("chunks", "weaponTierList.entries is empty");
    const validCls = new Set(["Melee", "Ranged", "Magic", "Summon", "Rogue", "Classless"]);
    const validTiers = new Set(["S", "A", "B", "C", "D"]);
    const weaponNames = new Set(data.items.filter((i) => i.cat === "weapons").map((i) => i.name));
    const seenWtl = new Set();
    for (const e of wtlEntries) {
      if (!weaponNames.has(e.n)) err("chunks", `weaponTierList unknown weapon: "${e.n}"`);
      if (seenWtl.has(e.n)) err("chunks", `weaponTierList duplicate weapon: "${e.n}"`);
      seenWtl.add(e.n);
      if (!validCls.has(e.c)) err("chunks", `weaponTierList invalid class "${e.c}" for "${e.n}"`);
      if (!Number.isInteger(e.s) || e.s < 0 || e.s > 18) err("chunks", `weaponTierList invalid stage ${e.s} for "${e.n}"`);
      if (!validTiers.has(e.t)) err("chunks", `weaponTierList invalid tier "${e.t}" for "${e.n}"`);
      if (!e.why || !String(e.why).trim()) err("chunks", `weaponTierList missing rationale for "${e.n}"`);
    }
    const missingWeapons = [...weaponNames].filter((n) => !seenWtl.has(n));
    if (missingWeapons.length) {
      err("chunks", `weaponTierList missing ${missingWeapons.length} weapon(s): ${missingWeapons.slice(0, 5).join(", ")}`);
    }
  }
  // Phase 5 media & demo assertions
  const bannerEnemies = (data.enemies || []).filter((e) => e.imgSrc === "v" && /_Banner\.png$/i.test(e.img || ""));
  if (bannerEnemies.length > 0) {
    err("media", `${bannerEnemies.length} Vanilla enemies still use *_Banner.png: ${bannerEnemies.slice(0, 5).map((e) => e.name).join(", ")}`);
  }
  const badVanBuffIcons = new Set(["Torch.png", "Stinger.png", "Ale.png", "Betsy's_Wrath.png", "Adhesive_Bandage.png", "Armor_Polish.png"]);
  const badBuffs = (data.buffs || []).filter((b) => b.imgSrc === "v" && badVanBuffIcons.has(b.img));
  if (badBuffs.length > 0) {
    err("media", `${badBuffs.length} Vanilla buffs still use item sprites: ${badBuffs.map((b) => `${b.name}(${b.img})`).join(", ")}`);
  }
  const totalDemos = data.items.filter((i) => i.demo).length;
  if (totalDemos < 1180) {
    err("demos", `Expected >= 1180 matched item demos, found ${totalDemos}`);
  }
  for (const dn of ["Dazzling Stabber Staff", "The Omnigun", "Prideful Hunter's Planar Ripper", "Stygian Shield", "The Pointer", "Odd Mushroom"]) {
    if (!byName.get(dn)?.demo) err("demos", `Expected demo GIF on "${dn}"`);
  }
  const armorDemos = Object.values(data.armorSets || {}).filter((a) => a.demo).length;
  if (armorDemos < 10) {
    err("demos", `Expected >= 10 armorSet demos, found ${armorDemos}`);
  }
  for (const ev of data.events || []) {
    for (const s of ev.summonItems || []) {
      if (!byName.has(s)) err("xref", `event "${ev.name}" summonItem not found: "${s}"`);
    }
    for (const bn of ev.bosses || []) {
      if (!bossNames.has(bn.toLowerCase())) err("xref", `event "${ev.name}" boss not found: "${bn}"`);
    }
  }
  for (const bf of data.buffs || []) {
    for (const ex of bf.extraItems || []) {
      if (!byName.has(ex)) err("xref", `buff "${bf.name}" extraItem not found: "${ex}"`);
    }
  }
  for (const sub of ["wings", "hooks", "mounts"]) {
    for (const m of data.mobility?.[sub] || []) {
      if (!byName.has(m.name) && !(data.armorSets && data.armorSets[m.name])) {
        err("xref", `mobility.${sub} entry not found in items/armorSets: "${m.name}"`);
      }
    }
  }
  for (const cp of data.fishingGuide?.cratePairs || []) {
    if (cp.pre && !byName.has(cp.pre)) err("xref", `fishingGuide cratePair pre not found: "${cp.pre}"`);
    if (cp.hm && !byName.has(cp.hm)) err("xref", `fishingGuide cratePair hm not found: "${cp.hm}"`);
  }
  for (const qf of data.fishingGuide?.questFish || []) {
    const it = byName.get(qf.name);
    if (!it) err("xref", `fishingGuide questFish not found in items: "${qf.name}"`);
    else if (!it.qf) err("xref", `fishingGuide questFish "${qf.name}" missing it.qf metadata`);
  }
  const totalQfItems = (data.items || []).filter((x) => Boolean(x.qf)).length;
  if (totalQfItems < 49) err("xref", `Expected >= 49 quest fish items with it.qf (41 vanilla + 8 Calamity), found ${totalQfItems}`);
  for (const stg of data.progressionGrid?.stages || []) {
    if (!Array.isArray(stg.bosses) || stg.bosses.length === 0) {
      err("xref", `progressionGrid stage ${stg.id} ("${stg.title || stg.label}") missing non-empty bosses[]`);
    } else {
      for (const bn of stg.bosses) {
        if (!bossNames.has(bn.toLowerCase())) {
          err("xref", `progressionGrid stage ${stg.id} boss not found in DATA.bosses: "${bn}"`);
        }
      }
    }
    for (const [col, list] of Object.entries(stg.curated || {})) {
      for (const entryName of list || []) {
        if (col === "Armor") {
          if (!data.armorSets?.[entryName] && !byName.has(entryName)) {
            err("xref", `progressionGrid stage ${stg.id} Armor not found: "${entryName}"`);
          }
        } else if (!byName.has(entryName)) {
          err("xref", `progressionGrid stage ${stg.id} ${col} not found: "${entryName}"`);
        }
      }
    }
  }

  // 5. Crafting Tree DFS Smoke Test (depth <= 16, nodes <= 800, 0 cycles)
  function pickPrimary(it) {
    if (!it || !it.rec || !it.rec.length) return null;
    const std = it.rec.filter((r) => !r.sh && !r.exhume && r.st !== "Chlorophyte Extractinator");
    const nonBloodOrb = std.filter((r) => !(r.st === "Alchemy Table" && r.ings.some(([n]) => n === "Blood Orb")));
    return nonBloodOrb[0] || std[0] || it.rec.find((r) => r.exhume) || it.rec[0];
  }

  function dfsSmoke(rootName) {
    const rootItem = byName.get(rootName);
    if (!rootItem) {
      err("dfs", `Smoke test target missing from items: "${rootName}"`);
      return null;
    }
    let maxDepth = 0;
    const budget = { nodes: 0, maxNodes: 800 };
    const leaves = new Map();

    function walk(name, qty, depth, pathSet) {
      if (depth > maxDepth) maxDepth = depth;
      if (depth >= 16 || budget.nodes >= budget.maxNodes) {
        leaves.set(name, (leaves.get(name) || 0) + qty);
        return;
      }
      const it = byName.get(INGREDIENT_ALIASES[name] || name);
      const rec = pickPrimary(it);
      if (!it || !rec || pathSet.has(name)) {
        leaves.set(name, (leaves.get(name) || 0) + qty);
        return;
      }
      budget.nodes++;
      const nextPath = new Set(pathSet);
      nextPath.add(name);
      const crafts = Math.ceil(qty / (rec.amt || 1));
      for (const [ing, iq] of rec.ings) {
        walk(ing, iq * crafts, depth + 1, nextPath);
      }
    }
    walk(rootName, 1, 0, new Set());
    if (leaves.size === 0) err("dfs", `Smoke test "${rootName}" produced 0 base materials`);
    if (maxDepth > 16) err("dfs", `Smoke test "${rootName}" exceeded depth 16 (${maxDepth})`);
    return { rootName, maxDepth, nodes: budget.nodes, uniqueLeaves: leaves.size };
  }

  const smokeTargets = [
    "Exoblade",
    "Ark of the Cosmos",
    "Miracle Matter",
    "Shadowspec Bar",
    "Auric Tesla Royal Helm",
    "Draedon's Forge",
    "Zenith",
  ];
  const dfsResults = smokeTargets.map(dfsSmoke).filter(Boolean);

  // 6. Optional Dual-CDN Image Check
  if (CHECK_IMAGES) {
    await runImageSampleCheck(data);
  }

  // Summary output
  console.log("=== CalamityDex Data Verification Summary ===");
  console.log(`Bundle: ${mib.toFixed(2)} MiB (limit ${MAX_MIB.toFixed(2)} MiB) | Root keys: ${actualKeys.length}`);
  console.log(
    `Taxonomy: ${CANONICAL_CATS.length} cats · ${slugToCats.size} unique 3-char subs · max bucket ${maxSubKey}=${maxSubCount} · ` +
      `mat=${data.items.filter((x) => x.mat).length} · ammo=${data.items.filter((x) => x.ammo).length} · aCls=${data.items.filter((x) => x.aCls).length}`
  );
  console.log(
    `Counts: items=${data.items.length} (cal=${data.items.filter((x) => x.mod === "calamity").length}, ` +
      `mod=${data.items.filter((x) => x.mod === "modified").length}), ` +
      `bosses=${data.bosses.length}, npcs=${data.npcs.length}, events=${data.events.length}, ` +
      `biomes=${data.biomes.length}, enemies=${data.enemies.length}, buffs=${data.buffs.length}, ` +
      `armorSets=${Object.keys(data.armorSets).length}, modifiers=${data.modifiers.length}, ` +
      `bestMod=${data.bestModifiers.length}, vouchers=${(data.tinkererVouchers || []).length}, ` +
      `gridStages=${(data.progressionGrid?.stages || []).length}, recipes=${totalRecipes}`
  );
  console.log("DFS Smoke:", dfsResults.map((r) => `${r.rootName}(d=${r.maxDepth},n=${r.nodes},l=${r.uniqueLeaves})`).join(" · "));

  finish();
}

function finish() {
  if (warnings.length) {
    console.log(`\nWarnings (${warnings.length}):`);
    for (const w of warnings.slice(0, 20)) console.log("  WARN:", w);
  }
  if (errors.length) {
    console.error(`\nFAILED with ${errors.length} error(s):`);
    for (const e of errors.slice(0, 60)) console.error("  ERR:", e);
    if (errors.length > 60) console.error(`  ... and ${errors.length - 60} more errors`);
    process.exit(1);
  }
  console.log("\nALL VERIFICATION CHECKS PASSED (0 errors)!");
  process.exit(0);
}

main().catch((e) => {
  console.error("Verifier crashed:", e);
  process.exit(1);
});
