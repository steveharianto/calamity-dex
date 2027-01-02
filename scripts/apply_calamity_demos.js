/* Step 6: Match official terraria.wiki.gg (demoSrc="v") AND calamitymod.wiki.gg (demoSrc="c")
 * demo animations from data/demo-files.json onto Weapons, Tools, Hooks, Mounts & utility items
 * in data/calamity-data.js.
 */
"use strict";

const fs = require("fs");
const path = require("path");

const DATA_DIR = path.join(__dirname, "..", "data");
const demosRaw = JSON.parse(fs.readFileSync(path.join(DATA_DIR, "demo-files.json"), "utf8"));
const jsPath = path.join(DATA_DIR, "calamity-data.js");
const raw = fs.readFileSync(jsPath, "utf8").trim();
const jsonText = raw.replace(/^window\.CALAMITY_DATA\s*=\s*/, "").replace(/;\s*$/, "");
const data = JSON.parse(jsonText);

function buildDemoMap(fileList) {
  const map = new Map();
  for (const fname of fileList || []) {
    const m = fname.match(/^(.+?)_\(demo\)\.(gif|mp4)$/i);
    if (!m) continue;
    const key = m[1].replace(/_/g, " ").toLowerCase();
    // Prefer .gif over .mp4 unless only .mp4 exists
    if (!map.has(key) || (m[2].toLowerCase() === "gif" && !map.get(key).endsWith(".gif"))) {
      map.set(key, fname);
    }
  }
  return map;
}

const vDemos = Array.isArray(demosRaw) ? demosRaw : demosRaw.v || [];
const cDemos = Array.isArray(demosRaw) ? [] : demosRaw.c || [];
const vMap = buildDemoMap(vDemos);
const cMap = buildDemoMap(cDemos);

const VANILLA_ALIASES = {
  "Format:C": "Format_C_(demo).gif",
  "Anti-Gravity Hook": "Gravity_Hook_(demo).gif",
  "Ultra Absorbent Sponge": "Ultra_Absorbant_Sponge_(demo).gif",
  "Jack 'O Lantern Launcher": "Jack_O'_Lantern_Launcher_(demo).gif",
  "Bug Net": "Bug_Net_and_Golden_Bug_Net_(demo).gif",
  "Golden Bug Net": "Bug_Net_and_Golden_Bug_Net_(demo).gif",
  "Paper Airplane": "Paper_Airplanes_(demo).gif",
  "White Paper Airplane": "Paper_Airplanes_(demo).gif",
};

const EXTRA_ALLOWED_NAMES = new Set([
  "Magic Mirror", "Ice Mirror", "Cell Phone", "Shellphone",
  "Void Bag", "Drill Containment Unit", "Portal Gun",
  "Rod of Discord", "Rod of Harmony", "Clentaminator",
  "Actuation Rod", "The Grand Design", "Bottomless Water Bucket",
  "Ultra Absorbent Sponge", "Staff of Regrowth", "Axe of Regrowth",
  "Gravedigger's Shovel", "Dirt Rod", "Rubblemaker", "Lawn Mower",
  "Bug Net", "Golden Bug Net", "Breathing Reed", "Umbrella", "Tragic Umbrella",
  "Snake Charmer's Flute", "Step Stool", "Digging Molecart",
  "Lilith's Necklace", "Shield of Cthulhu", "Master Ninja Gear",
  "Yoyo Bag", "Magic Conch", "Demon Conch",
  "Normality Relocator", "Spectral Veil", "Statis' Void Sash",
  "Asgard's Valor", "Asgardian Aegis", "Elysian Aegis",
  "The Sponge", "Onyx Excavator Key", "Draedon's Remote",
]);

const mobSet = new Set([
  ...(data.mobility?.hooks || []).map((x) => x.name),
  ...(data.mobility?.mounts || []).map((x) => x.name),
  ...(data.mobility?.wings || []).map((x) => x.name),
]);

function lookupIn(map, name, aliasObj) {
  if (aliasObj && aliasObj[name]) return aliasObj[name];
  const low = name.toLowerCase();
  if (map.has(low)) return map.get(low);
  const norm = name.replace(/[:']/g, " ").replace(/\s+/g, " ").trim().toLowerCase();
  if (map.has(norm)) return map.get(norm);
  const noCol = name.replace(/:/g, "").replace(/\s+/g, " ").trim().toLowerCase();
  if (map.has(noCol)) return map.get(noCol);
  return null;
}

const CALAMITY_ALIASES = {
  "Dazzling Stabber Staff": "Dazzling_Stabber_(demo).gif",
  "The Omnigun": "Omnigun_(demo).gif",
  "Prideful Hunter's Planar Ripper": "Prideful_Hunter's_Plannar_Ripper_(demo).gif",
  "Broken Biome Blade": "Broken_Biome_Blade_Pure_Clarity_(demo).gif",
  "Biome Blade": "Biome_Blade_Arid_Grandeur_(demo).gif",
  "True Biome Blade": "True_Biome_Blade_Earthen_Tides_(demo).gif",
  "Galaxia": "Galaxia_Aries'_Wrath_(demo).gif",
};

const ARMOR_SET_ALIASES = {
  "Omega Blue armor": "Omega_Blue_armor_healing_tentacles_(demo).gif",
};

const counts = { v: 0, c: 0, weapons: 0, tools: 0, mounts_hooks: 0, other_special: 0, armorSets: 0 };
const cDemoSet = new Set(cDemos);
const vDemoSet = new Set(vDemos);

for (const it of data.items) {
  delete it.demo;
  delete it.demoSrc;

  let matched = null;
  let src = null;

  if (it.mod === "calamity") {
    matched = lookupIn(cMap, it.name, CALAMITY_ALIASES);
    if (matched && cDemoSet.has(matched)) src = "c";
  } else {
    matched = lookupIn(vMap, it.name, VANILLA_ALIASES);
    if (matched && vDemoSet.has(matched)) {
      src = "v";
    } else {
      matched = lookupIn(cMap, it.name, CALAMITY_ALIASES);
      if (matched && cDemoSet.has(matched)) src = "c";
    }
  }

  if (matched && src) {
    it.demo = matched;
    it.demoSrc = src;
    counts[src]++;
    if (it.cat === "weapons") counts.weapons++;
    else if (mobSet.has(it.name)) counts.mounts_hooks++;
    else if (it.cat === "tools") counts.tools++;
    else counts.other_special++;
  }
}

// Match Armor Set demos onto data.armorSets[setName]
for (const [setName, aset] of Object.entries(data.armorSets || {})) {
  delete aset.demo;
  delete aset.demoSrc;
  if (aset.mod === "calamity") {
    const m = lookupIn(cMap, setName, ARMOR_SET_ALIASES);
    if (m && cDemoSet.has(m)) {
      aset.demo = m;
      aset.demoSrc = "c";
      counts.armorSets++;
    }
  } else {
    const m = lookupIn(vMap, setName, null);
    if (m && vDemoSet.has(m)) {
      aset.demo = m;
      aset.demoSrc = "v";
      counts.armorSets++;
    }
  }
}

const outStr = "window.CALAMITY_DATA=" + JSON.stringify(data) + ";";
fs.writeFileSync(jsPath, outStr, "utf8");
const mib = (Buffer.byteLength(outStr, "utf8") / (1024 * 1024)).toFixed(2);
console.log(
  `[apply_calamity_demos] Matched ${counts.v + counts.c} item demos (v=${counts.v}, c=${counts.c}; ` +
    `weapons=${counts.weapons}, tools=${counts.tools}, mob=${counts.mounts_hooks}, special=${counts.other_special}) + ${counts.armorSets} armorSet demos ` +
    `-> data/calamity-data.js (${mib} MiB)`
);
