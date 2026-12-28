# 01 — CalamityDex Architecture, Scraper Pipeline & UI Extension Blueprint

> **Target Site:** `C:\Users\STEVEN\Documents\[99] Others\GitHub\calamity-dex\` · Live URL: `https://steveharianto.github.io/calamity-dex/`
> **Reference Baseline:** `C:\Users\STEVEN\Documents\[99] Others\GitHub\terraria-dex\` (Zero-build static Vanilla HTML/CSS/JS)
> **Target Versions (Verified Live 2026-12-27):** **Vanilla Terraria `1.4.4.9`** + **Calamity Mod `v2.2.4`** (*"Maintenance's Harbinger"*, released `2026-08-09`; incorporates `2.0.5`, `2.1.0` *"The Brainstorm"*, and `2.2.0` *"Hog Wild"*).
> **Status:** Implementation-ready technical specification for the future build swarm.

---

## 1. Live `calamitymod.wiki.gg` API & Baseline Audit Summary

Before designing the pipeline, both `terraria-dex` (actual codebase on disk) and `https://calamitymod.wiki.gg/api.php` (live MediaWiki `1.43.6` + Cargo API) were audited directly.

### 1.1 `terraria-dex` Verified Baseline Inventory

Measured directly from `C:\Users\STEVEN\Documents\[99] Others\GitHub\terraria-dex\data\terraria-data.js` (`1,883,286` bytes = `1.80 MiB` raw):

| Top-Level Key | Verified Count | Notes |
| --- | ---: | --- |
| `items` | **6,138** | IDs `1..6195`; 12 categories (`blocks` 2,290, `materials` 905, `vanity` 675, `weapons` 471, `accessories` 351, `armor` 256, `tools` 250, `misc` 244, `stations` 232, `summons` 172, `potions` 166, `ammo` 126); 519 `demo` animations; 41 `qf` quest fish; rarities `-13, -12, -1, 0..10` (`0` items use `r=11, 12, 13`). |
| `bosses` | **34** | 8 Pre-HM, 10 Hardmode, 12 Event, 4 Lunar; multi-part `parts[]` on 11 bosses. |
| `npcs` | **39** | Town NPCs, Town Pets, Town Slimes. |
| `events` | **19** | Pre-HM, Weather, Hardmode, Seasonal. |
| `biomes` | **19** | 18 biomes + 1 synthetic `Fishing & Crates` hub (`isFishingHub: 1`). |
| `enemies` | **359** | Combat enemies, Mini-Bosses, and 89 Critters (`data/enemies.json` = `131,702` bytes). |
| `buffs` | **173** | Buffs, Debuffs, Flasks, Station buffs. |
| `modifiers` / `bestModifiers` | **83 / 6** | Accessory, Melee, Ranged, Magic, Universal, Common pools. |
| `armorSets` | **71** | Set name -> `{ def, bonus[], pieces[] }`. |
| `anyGroups` | **42** | Vanilla recipe substitute groups (`Any Wood`, `Any Iron Bar`, etc.). |
| `mobility` | **98** | `44` wings, `27` hooks, `27` mounts. |
| `fishingGuide` | **3 keys** | `powerFactors[]`, `cratePairs[]` (13 pairs = 26 crates), `anglerMilestones[]`. |
| `guides` | **4 keys** | `shimmer`, `housing`, `alchemy`, `mechanics` (`fishing` renders via `renderFishingHub`). |

### 1.2 Live `calamitymod.wiki.gg/api.php` Probe Findings (CRITICAL)

All probes returned **HTTP 200** cleanly with standard `User-Agent` headers (no Cloudflare/Turnstile block on the MediaWiki API; polite `0.18s–0.25s` throttle + retry backoff handles occasional TCP resets).

1. **NO `Items` or `NPCs` Cargo Table Exists on `calamitymod.wiki.gg`!**
   Querying `action=cargoquery&tables=Items` returns `MWException`. `action=cargotables` confirmed **exactly 11 Cargo tables**:

   | Cargo Table | Verified Rows | Verified Exact Field Names | Pipeline Role |
   | --- | ---: | --- | --- |
   | `Recipes` | **2,775** (2,311 active, 464 historical) | `result`, `resultimage`, `resulttext`, `amount`, `historical`, `version`, `station`, `ingredients`, `ings`, `args` | Primary recipe source (includes 366 recipes targeting 227 Vanilla items, 248 Shimmer transmutations, 5 `Exhume` recipes, 67 `Alchemy Table only` Blood Orb recipes). **CRITICAL:** Uses `‡` (`\u2021`) between ingredient name and quantity (NOT `¦` like `terraria.wiki.gg`) and `historical=""` (NOT `legacy="0"`). |
   | `Drops` | **893** | `Item`, `Npc`, `Amount`, `Chance` | Primary Calamity drop source (note capitalized field names; `Npc` contains wikitext links/post-boss annotations; `Chance` contains `<abbr class="expert_value">` HTML). |
   | `ClassSetups` | **2,010** | `class`, `progression`, `type`, `item` | Official `Guide:Class setups` matrix across 21 progression keys (`pre-boss` through `endgame`), 5 classes (`melee`, `ranged`, `magic`, `summon`, `rogue`, `all*`), and 22 equipment/buff slots. Used to seed/cross-check `DATA.progressionGrid`. |
   | `Debuffs` | **743** | `Item`, `Image`, `Debuff`, `Chance`, `Duration` | Maps every Calamity item/weapon -> inflicted debuffs (populates `item.st.debuffs` & `buffSourcesMap`). |
   | `NpcDebuffs` | **291** | `Npc`, `Image`, `Imagealt`, `Debuff`, `Chance`, `Duration` | Maps bosses/enemies -> inflicted debuffs. |
   | `Immunities` | **267** | `Npc`, `Link`, `Image`, `Imagealt`, `Vulnerability`, `Debuffs` | Populates `bossImmunities[]` on Calamity & Vanilla debuffs. |
   | `ItemImmunities` | **70** | `Item`, `Image`, `Imagealt`, `Debuff`, `Immunity` | Accessory/armor debuff immunities. |
   | `DebuffResistances` | **635** | `Id`, `Npc`, `Image`, `Imagealt`, `Cold`, `Water`, `Sickness`, `Electricity`, `Heat` | Elemental debuff vulnerability/resistance system on bosses & enemies. |
   | `Dedicated` | **185** | `Page`, `Dedicatee`, `Reason`, `Historical` | Tags Donor/Developer/Dedicated items (`dedicated` metadata, filter `Historical="0"`). |
   | `Summoned` | **171** | `Item`, `Summon`, `Type`, `Buff` | Maps minion/sentry/pet/mount items -> buff name (`item.st.buffs`). |
   | `Imageinfo` | **2,409** | `image`, `width`, `height`, `cached` | Verified sprite filename cache (contains 300 animated `.gif` sprites, NOT demo GIFs). |

2. **How Items, NPCs/Bosses, Armor Sets, and Buffs MUST Be Scraped:**
   Because there is no `Items`/`NPCs` Cargo table, enumerate pages via `action=query&list=embeddedin&einamespace=0&eilimit=500`, subtract `Category:Historical content` (`272` pages) and `Category:Unobtainable items` (`20` pages), then batch-fetch raw wikitext **50 pages per call** via `action=query&prop=revisions&rvprop=content&rvslots=main` (never `action=parse` for bulk harvesting — `action=parse` times out on large pages like `Version history`, whereas batched `prop=revisions` reads all ~1,960 active pages in ~40 HTTP calls / ~15 seconds):
   - `Template:Item infobox` -> `1,899` total -> **`1,690` active pages** (plus expanding the `31` `Category:Armor sets` pages whose individual piece names redirect to the set page, e.g., `Auric Tesla Royal Helm` -> `#REDIRECT [[Auric Tesla armor]]`, plus multi-item tables yielding **~2,200–2,450 individual Calamity items**).
   - `Template:Npc infobox` -> `227` total -> **`195` active pages** (18 are Vanilla boss rework pages; ~177 are Calamity bosses, Town NPCs, mini-bosses, enemies, and critters).
   - `Template:Buff infobox` -> `95` total -> **`75` active pages** (22 are Vanilla debuff rework pages; 53 are Calamity-native buffs/debuffs, plus minion/pet/alcohol/candle buffs from `Summoned` & `Buffs`).

3. **Verified Image & Demo Animation URL Conventions:**
   - **Direct sprite CDN:** `https://calamitymod.wiki.gg/images/<encodeWikiFile(img)>` returns **HTTP 200** directly (`image/png` or `image/gif`).
   - **Fallback redirect:** `https://calamitymod.wiki.gg/wiki/Special:FilePath/<encodeWikiFile(img)>` returns **HTTP 200** redirecting to `https://calamitymod.wiki.gg/images/<encodeWikiFile(img)>?<hash>`.
   - **URL Encoding:** `encodeURIComponent(img).replace(/\(/g,"%28").replace(/\)/g,"%29").replace(/'/g,"%27")` matches Wiki.gg's exact canonical URLs (e.g., `Supreme_Witch%2C_Calamitas.png`, `Murasama_%28demo%29.gif`).
   - **Demo Animations:** `action=query&list=search&srnamespace=6&srsearch=intitle:demo` (or `list=allimages` filtered for `_(demo).gif` / `_(demo).mp4`) yields **567 official Calamity demo GIFs** (e.g., `Murasama_(demo).gif`, `Scarlet_Devil_(demo).gif`, `Apotheosis_(demo).gif`).

4. **Verified Exact Name Collisions Between Vanilla and Calamity (Live Check):**
   - **Reworked Vanilla Items (`Category:Vanilla items`, 3 pages with `Item infobox`):** `Fairy Boots`, `Flame Waker Boots`, `Hellfire Treads`. These MUST merge onto their Vanilla IDs with `mod: "modified"`, NOT create duplicate items.
   - **True Distinct Calamity Items Sharing an In-Game Name (2 pages):** `Pineapple (calamity)` (Pet Summon vs Vanilla food `Pineapple`) and `Trash Can (pet)` (Pet Summon vs Vanilla furniture `Trash Can`). Canonicalized as `"Pineapple (Calamity)"` and `"Trash Can (Pet)"` with `id >= 10000` and `wikiPage` pointing to exact wiki title.
   - **Reworked Vanilla Bosses (`18` exact `Npc infobox` title collisions):** All 18 main Vanilla bosses (`King Slime` through `Moon Lord`) merge onto Vanilla boss entries with `mod: "modified"` and `calOverrides`.
   - **Reworked Vanilla Debuffs (`22` exact `Buff infobox` title collisions):** `Acid Venom`, `Bleeding`, `Burning`, `Chaos State`, `Chilled`, `Confused`, `Cursed Inferno`, `Darkness`, `Daybroken`, `Electrified`, `Frostbite`, `Frostburn`, `Frozen`, `Hellfire`, `Oiled`, `On Fire!`, `Poisoned`, `Shadowflame`, `Slow`, `Weak`, `Webbed`, `Wet` merge onto Vanilla buff entries with `mod: "modified"` and `calOverrides`.

---

## 2. Exact Directory & File Structure (`calamity-dex\`)

`calamity-dex\` mirrors `terraria-dex\` 1:1 — zero bundler, zero npm runtime dependencies, works directly via `index.html` (`file://`), local `python -m http.server 8765`, and GitHub Pages (`https://steveharianto.github.io/calamity-dex/`).

```text
C:\Users\STEVEN\Documents\[99] Others\GitHub\calamity-dex\
├── .gitignore                              # Ignores __pycache__/, *.pyc, data/raw/, data/calamity-data.json
├── .nojekyll                               # 0-byte file disabling Jekyll on GitHub Pages
├── README.md                               # Project docs, features, shortcuts, data attribution (both wikis)
├── index.html                              # Zero-build SPA shell (same 3 views + Spotlight + Modals)
├── spec/                                   # Architecture & content blueprints (00..06, already present)
│   ├── 00-MASTER-BLUEPRINT.md
│   ├── 01-architecture-and-pipeline.md     # (This document)
│   ├── 02-items-stations-and-vanilla-changes.md
│   ├── 03-bosses-and-progression.md
│   ├── 04-world-npcs-events-bestiary.md
│   ├── 05-mechanics-buffs-modifiers-guides.md
│   └── 06-implementation-swarm-playbook.md
├── css/
│   ├── base.css                            # Terraria bevel tokens + Calamity accents, --c-rogue, r-12..r-18, r-da
│   ├── wiki.css                            # Wiki Explorer, 2-tier sidebar, mod/prog filters, Vanilla-Diff cards
│   ├── grid.css                            # 5-Class Progression Grid (8 cols desktop, Rogue mobile pill)
│   ├── graph.css                           # 3-column SVG cubic-bezier crafting graph + mod/exhume edge styles
│   └── spotlight.css                       # Spotlight overlay modal + Calamity operator chips
├── js/
│   ├── store.js                            # window.CalamityDex: O(1) indexes, mod/tier/Rogue filters, tree engine
│   ├── ui.js                               # Dual-CDN spriteUrl/wikiUrl, 4-stage __cdImgErr, tooltips, watchlist
│   ├── graph.js                            # Cycle-safe, budget-guarded 3-column SVG Crafting Graph controller
│   ├── grid.js                             # Hybrid ClassSetups + rarity 5-Class Progression Grid & drawer
│   ├── spotlight.js                        # Instant search with @bench, #rogue, mod:, tier:, !boss, $npc, ~event
│   ├── guides.js                           # 8 Reference guide renderers (5 upgraded vanilla + 3 new Calamity)
│   ├── wiki.js                             # Wiki list, Home Hub, item/boss/NPC/event/biome/buff/enemy/mod/mob pages
│   └── main.js                             # View router, hash deep-links, keyboard shortcuts, bootstrap
├── data/
│   ├── calamity-data.js                    # Single pre-merged browser bundle: window.CALAMITY_DATA={...};
│   ├── calamity-id-map.json                # Committed stable Calamity item ID registry (10000..12999)
│   ├── demo-files.json                     # Merged Vanilla (519) + Calamity (567) verified demo filenames
│   ├── enemies.json                        # Merged Vanilla (359) + Calamity (~220) Bestiary JSON
│   └── raw/                                # Gitignored intermediate build caches (generated by scripts/)
│       ├── vanilla-baseline.json
│       ├── calamity-scraped.json
│       ├── calamity-enemies.json
│       └── calamity-merged.json
└── scripts/
    ├── import_vanilla_baseline.py          # Step 1: Extracts & tags Vanilla 1.4.4.9 baseline from terraria-dex
    ├── scrape_calamity.py                  # Step 2: Live MediaWiki/Cargo + revisions scraper for calamitymod.wiki.gg
    ├── scrape_calamity_enemies.py          # Step 3: Builds Calamity Bestiary entries + merges enemies.json
    ├── merge_vanilla_and_calamity.py       # Step 4: Deterministic ID assignment, collision handling & Vanilla overrides
    ├── enrich_calamity.py                  # Step 5: Injects curated v2.2.4 bosses/NPCs/events/biomes/buffs/guides/grid
    ├── apply_calamity_demos.js             # Step 6: Matches Vanilla + Calamity demo GIFs onto data/calamity-data.js
    └── verify_calamity_data.js             # Step 7: Zero-tolerance integrity validator (IDs, recipes, links, sprites)
```

### 2.1 Same-Origin Isolation From `terraria-dex` (CRITICAL)

Both sites deploy under the **same GitHub Pages origin** (`https://steveharianto.github.io`), which means they **share `window.localStorage`**. To guarantee zero state corruption between the two wikis:

| Identifier | `terraria-dex` | `calamity-dex` |
| --- | --- | --- |
| Global Data Object | `window.TERRARIA_DATA` | `window.CALAMITY_DATA` |
| Global App Namespace | `window.TerrariaDex` (`TD`) | `window.CalamityDex` (`CD`) |
| Watchlist `localStorage` key | `terrariadex_watchlist` | `calamitydex_watchlist` |
| Recent Queries `localStorage` key | `td_recent_queries` | `cd_recent_queries` |
| Inline Image/Demo Error Hooks | `window.__tdImgErr` / `window.__tdDemoErr` | `window.__cdImgErr` / `window.__cdDemoErr` |
| `<link rel="preconnect">` | `https://terraria.wiki.gg` | BOTH `https://terraria.wiki.gg` AND `https://calamitymod.wiki.gg` |

---

## 3. Unified Data Schema (`data/calamity-data.js` -> `window.CALAMITY_DATA`)

### 3.1 Top-Level Root Contract

`data/calamity-data.js` is a single minified JS assignment `window.CALAMITY_DATA={...};` containing **20 top-level keys** (16 carried over & extended from `terraria-dex`, plus 4 new keys: `versions`, `enchantments`, `reforgeTiers`, and `progressionGrid`):

```ts
interface CalamityDexRoot {
  generatedAt: string;                      // ISO-8601 UTC timestamp
  versions: {
    terraria: "1.4.4.9";
    calamity: "2.2.4";
  };
  stats: {
    items: number;                          // ~8,887 total (6,138 vanilla/modified + ~2,749 calamity)
    vanillaItems: number;                   // 6,138 (includes modified vanilla)
    calamityItems: number;                  // ~2,749
    modifiedVanillaItems: number;           // ~350–450
    recipes: number;                        // ~6,200+
    drops: number;                          // ~4,100+
    bosses: number;                         // 69 (34 vanilla + 26 main Calamity + 4 Hidden + 5 official Mini-Bosses)
    npcs: number;                           // 45 (39 vanilla + 5 Calamity Town NPCs + 1 Town Piggy)
    events: number;                         // 21 (19 vanilla + 2 Calamity)
    biomes: number;                         // ~27 (18 vanilla + 8 Calamity/structures + 1 Fishing Hub)
    enemies: number;                        // ~535 (359 vanilla + ~176 Calamity non-boss enemies/mini-bosses/critters)
    buffs: number;                          // ~265 (173 vanilla/modified + ~92 Calamity)
    armorSets: number;                      // 102 (71 vanilla + 31 Calamity)
  };
  anyGroups: Record<string, string[]>;      // ~60 groups (42 vanilla + augmented + Calamity)
  armorSets: Record<string, ArmorSet>;      // 102 sets
  bosses: BossEntry[];                      // 69 bosses/mini-bosses in unified progression order
  items: ItemEntry[];                       // ~8,887 items sorted alphabetically by name
  npcs: NpcEntry[];                         // 45 Town NPCs/Pets/Slimes
  events: EventEntry[];                     // 21 events & invasions
  bestModifiers: BestModifierCard[];        // 7 class cards (adds Rogue)
  modifiers: ModifierEntry[];               // ~115+ prefixes (adds Rogue + Calamity Accessory pools)
  enchantments: EnchantmentEntry[];         // Brimstone Witch Enchantments & Exhumed table
  reforgeTiers: ReforgeTierSpec;            // Calamity deterministic Goblin Tinkerer tier table + 5 Tinkerer Vouchers
  buffs: BuffEntry[];                       // ~265 buffs/debuffs/flasks/alcohols/candles
  fishingGuide: FishingGuideData;           // Vanilla 13 + Calamity 4 = 17 crate pairs + 9 fishing accessories + Calamity gear
  biomes: BiomeEntry[];                     // Vanilla + Calamity biomes, Abyss 4 layers, 6 Labs, 11 Shrines
  enemies: EnemyEntry[];                    // Full merged Bestiary
  mobility: MobilityTables;                 // { wings[], hooks[], mounts[] } incl. Calamity Tracers
  guides: GuidesData;                       // 7 structured guides (4 upgraded vanilla + 3 new Calamity)
  progressionGrid: ProgressionGridData;     // 19 stages (id 0..18) × 7 item cols (Melee..Rogue, Armor, Acc)
}
```

---

### 3.2 ID Namespace, Mod Source Tagging & Name Disambiguation Rules

| Entity / Case | `id` Strategy | `name` (Canonical Key in `byName`) | `mod` | `imgSrc` | `wiki` | `wikiPage` (Optional) |
| --- | --- | --- | --- | --- | --- | --- |
| Pure Vanilla Item | Original Terraria ID (`1..6195`) | Exact Vanilla name (e.g. `"Copper Shortsword"`) | `"vanilla"` | `"v"` | `"v"` | *(omitted)* |
| Modified Vanilla Item (recipe, drop, stat, class, or rework) | Original Terraria ID (`1..6195`) | Exact Vanilla name (e.g. `"Zenith"`, `"Fairy Boots"`, `"Hellfire Treads"`, `"Bone Glove"`) | `"modified"` | `"v"` (or `"c"` if resprited override) | `"both"` | Only if Calamity page differs (e.g. `"Vanilla_item_recipes#Accessories"` or `"Fairy_Boots"`) |
| Brand-New Calamity Item | Stable deterministic int **`>= 10000`** (`10000..12999`) persisted in `data/calamity-id-map.json` | Exact Calamity name (e.g. `"Murasama"`, `"Miracle Matter"`) | `"calamity"` | `"c"` | `"c"` | Only if wiki title differs from `name` |
| Calamity Item Colliding with Vanilla Name (Verified Live: 2 items) | Stable int **`>= 10000`** | Disambiguated unique name: `"Pineapple (Calamity)"`, `"Trash Can (Pet)"` | `"calamity"` | `"c"` | `"c"` | `"Pineapple_(calamity)"`, `"Trash_Can_(pet)"` |
| Armor Set Individual Pieces (Redirects on Wiki) | Stable int **`>= 10000`** per piece | Exact piece name (e.g. `"Auric Tesla Royal Helm"`) | `"calamity"` | `"c"` | `"c"` | `"Auric_Tesla_armor"` (set page anchor or piece redirect) |

**Invariants enforced by `verify_calamity_data.js`:**
1. Every Vanilla item strictly satisfies `1 <= id < 10000`; every Calamity item strictly satisfies `id >= 10000`.
2. `calamity-id-map.json` stores `{ "<canonicalName>": <id> }`. Re-runs preserve existing IDs and allocate `max(existing) + 1` for newly discovered items.
3. `name.toLowerCase()` is globally unique within `items[]`, within `bosses[]`, within `npcs[]`, within `events[]`, within `biomes[]`, within `enemies[]`, and within `buffs[]`.

---

### 3.3 Dual Image CDN & Dual Wiki Link Resolution Contract

Every renderable record carries `img`, `imgSrc` (`"v"` | `"c"`), and `wiki` (`"v"` | `"c"` | `"both"`), plus optional `wikiPage` and `demoSrc` (`"v"` | `"c"`).

```js
// js/ui.js — Host map & URL builders
const WIKI_HOSTS = {
  v: "https://terraria.wiki.gg",
  c: "https://calamitymod.wiki.gg",
};

function spriteUrl(img, imgSrc = "v") {
  if (!img) return "";
  const host = WIKI_HOSTS[imgSrc === "c" ? "c" : "v"];
  return `${host}/images/${encodeWikiFile(img)}`;
}

function demoUrl(demo, demoSrc = "v") {
  return spriteUrl(demo, demoSrc);
}

function wikiUrl(entry, target = "primary") {
  // target: "primary" | "v" | "c"
  const src = target === "v" || target === "c"
    ? target
    : (entry.wiki === "c" ? "c" : "v");
  const slug = (src === "c" && entry.calWikiPage)
    ? entry.calWikiPage
    : (entry.wikiPage && entry.wiki === src)
      ? entry.wikiPage
      : entry.name.replace(/ /g, "_");
  return `${WIKI_HOSTS[src]}/wiki/${encodeURIComponent(slug).replace(/%2F/g, "/").replace(/%23/g, "#")}`;
}
```

**4-Stage Resilient Sprite Loader (`window.__cdImgErr`):**
Every `<img>` carries `data-img="<file>"`, `data-src="<v|c>"`, `data-alt-src="<c|v or empty>"`, `data-init="<2-char>"`, `data-stage="0"`:
- **Stage 0 (Initial):** `<primaryHost>/images/<enc>`
- **Stage 1 (+250 ms):** `<primaryHost>/wiki/Special:FilePath/<enc>` (resolves MediaWiki file redirects & hash paths automatically)
- **Stage 2 (+800 ms):** `<primaryHost>/images/<enc>?r=1` (recovers transient Wiki.gg CDN 429/timeout)
- **Stage 3 (+1100 ms, only if `data-alt-src` is set, e.g., `mod === "modified"` or cross-wiki ingredient):** `<altHost>/wiki/Special:FilePath/<enc>`
- **Final Fallback:** Replaces `<img>` with `<span class="sprite-fallback">${init}</span>` (never leaves a broken browser image icon).

**Dual External Wiki Action Buttons (`updateNavUi` in `js/wiki.js`):**
- `wiki === "v"`: single button `Terraria Wiki ↗` -> `terraria.wiki.gg`
- `wiki === "c"`: single button `Calamity Wiki ↗` -> `calamitymod.wiki.gg`
- `wiki === "both"` (all `mod === "modified"` items, 18 modified Vanilla bosses, 22 modified Vanilla debuffs, modified events): renders **both** `Vanilla ↗` and `Calamity ↗` pills side-by-side!
  - **CRITICAL Redirect-Avoidance Rule (Verified Live):** On `calamitymod.wiki.gg`, most Vanilla item titles (e.g., `Zenith`, `Aglet`, `Ironskin Potion`, `Rod of Discord`) are interwiki redirects `#REDIRECT [[tgc:<Name>]]` that bounce straight back to `terraria.wiki.gg`. Only reworked Vanilla items with native pages (`Fairy Boots`, `Flame Waker Boots`, `Hellfire Treads`), the 18 Vanilla Boss rework pages, and the 22 Vanilla Debuff rework pages host real Calamity content at `/wiki/<Name>`. Therefore `merge_vanilla_and_calamity.py` MUST populate `calWikiPage` explicitly:
    - Native non-redirect page on `calamitymod.wiki.gg` -> `calWikiPage: "<Page_Slug>"` (e.g. `"Fairy_Boots"`, `"Eye_of_Cthulhu"`, `"Ichor"`).
    - Recipe-only Vanilla modification -> `calWikiPage: "Vanilla_item_recipes"`.
    - Stat/mechanic/drop-only Vanilla modification -> `calWikiPage: "Vanilla_changes"`.

---

### 3.4 Exact Schema for Every Entity Collection

#### A. `DATA.items[]` — Unified Item Record + `calOverrides`

```ts
interface ItemEntry {
  id: number;                         // 1..6195 (vanilla/modified) | >=10000 (calamity)
  name: string;                       // Globally unique canonical name
  aliases?: string[];                 // Optional search aliases (e.g. legacy v2.0 names: "Blood Orange", "Elderberry", "Dragonfruit", "Drew's Wings", "Fabsol's Vodka") indexed into searchMeta.extraLower
  mod: "vanilla" | "calamity" | "modified";
  img: string;                        // Exact filename (spaces -> underscores), e.g. "Murasama.png" or "Shadowspec_Bar.gif"
  imgSrc: "v" | "c";                  // CDN host for img
  wiki: "v" | "c" | "both";           // External wiki link target(s)
  wikiPage?: string;                  // Explicit page slug when != name (e.g. "Pineapple_(calamity)", "Auric_Tesla_armor")
  calWikiPage?: string;               // For mod:"modified" items linking to a specific Calamity page/section
  cat: "weapons" | "armor" | "accessories" | "tools" | "potions" | "ammo"
     | "materials" | "stations" | "summons" | "blocks" | "vanity" | "misc";
  r: number | "da";                   // -13 (Master), -12 (Expert), -1..11 (Vanilla), 12..18 (Calamity), "da" (Draedon's Arsenal)
  customColor?: string | string[];    // Optional unique vanity hex (e.g. "#CF1175" Contagion) or cycling hex array (e.g. ["#FFC437","#FFE76B","#FFFEF3"] Angelic Alliance)
  hm?: 0 | 1 | 2;                     // 0/omitted = Pre-HM, 1 = Hardmode, 2 = Post-Moon Lord (NEW!)
  dedicated?: {                       // From Cargo `Dedicated` table (Historical=0)
    by: string;                       // Dedicatee name
    reason: string;                   // "Developer" | "Patreon Donator" | "Contributor" | etc.
  };
  lore?: 1;                           // 1 for Calamity Lore items (v2.0.2+: purely lore/vanity/crafting)
  st?: {
    dmg?: number;
    cls?: "Melee" | "Ranged" | "Magic" | "Summon" | "Rogue" | "Classless";
    trueMelee?: 1;                    // NEW: 1 for True Melee weapons (keeps st.cls="Melee" so grid.js, #clsFilters, & getBestModifierForItem work seamlessly!)
    crit?: number;
    spd?: number;                     // Use time
    kb?: number;
    auto?: 1;
    mana?: number;
    vel?: number;
    def?: number;
    slot?: "Head" | "Body" | "Legs";
    pick?: string;                    // e.g. "275%"
    pickReq?: string;                 // Required pickaxe power to mine ore/block (e.g. "210%")
    axe?: string;
    hammer?: string;
    fish?: string;
    tspd?: number;
    rng?: number;
    hp?: number;
    mp?: number;
    bait?: string;
    stealth?: string;                 // NEW: Rogue stealth strike summary or armor stealth cap (e.g. "+110 max stealth")
    consumableRogue?: 1;              // NEW: 1 if consumable/stackable Rogue weapon (legacy/consumable type)
    charge?: number;                  // NEW: Max Draedon's Arsenal charge capacity
    buffs?: string[];
    debuffs?: string[];
  };
  fx?: string[];                      // Functional tooltip lines (flavor quotes stripped)
  rec?: Array<{
    st: string;                       // Canonical crafting station (e.g. "Cosmic Anvil", "Draedon's Forge", "Shimmer", "Exhume")
    amt: number;                      // Output yield (>=1)
    ings: Array<[string, number]>;    // [canonicalItemOrAnyGroup, qty]
    sh?: 1;                           // 1 for Shimmer Transmutation
    exhume?: 1;                       // NEW: 1 for Brimstone Witch Exhumed transformation
    cal?: 1;                          // NEW: 1 if recipe was ADDED by Calamity Mod (shown with Calamity badge)
    calMod?: 1;                       // NEW: 1 if recipe REPLACES/MODIFIES the original vanilla recipe
  }>;
  drops?: Array<{
    src: string;                      // Boss, Mini-Boss, Enemy, or NPC name
    rate: string;                     // e.g. "10%" or "25% / 33.33% Exp"
    qty: string;                      // e.g. "1" or "20–30"
    env?: string;                     // Biome / Event environment
    note?: string;                    // e.g. "Post-Astrum Aureus", "Revengeance+", "Death Mode"
    mode?: "Expert" | "Master" | "Revengeance" | "Death";
    cal?: 1;                          // 1 if drop source was added by Calamity
  }>;
  loot?: Array<{
    src: string;                      // Crate, Treasure Bag, Bio-center Security Chest, Ancient Treasure Chest, Void Chest, Shrine
    rate: string;
    qty: string;
    note?: string;
    cal?: 1;
  }>;
  buy?: {
    cost?: string;                    // e.g. "10g"
    copper?: number;
    npcs?: string[];
    cond?: string;                    // NEW: Unlock condition (e.g. "After defeating Plantera")
  };
  src?: string[];                     // Non-recipe/drop/buy acquisition lines (Shrines, Arsenal Labs, Planetoids, etc.)
  set?: string;                       // Key in DATA.armorSets
  qf?: { biome: string; depth: string; liquid: string };
  sell?: string;
  stack: number;
  res: number;
  demo?: string;                      // Exact demo filename (e.g. "Murasama_(demo).gif")
  demoSrc?: "v" | "c";                // CDN host for demo animation
  calOverrides?: VanillaItemOverride; // Present ONLY when mod === "modified"
}
```

#### B. `VanillaItemOverride` (`item.calOverrides`) — Showing BOTH Vanilla & Calamity Cleanly

**Design Rule (Zero Runtime Ambiguity):**
When `item.mod === "modified"`, the primary fields (`item.st`, `item.rec`, `item.drops`, `item.buy`, `item.fx`, `item.hm`, `item.r`) ALWAYS hold the **active Calamity Mod values** so that:
- Crafting Graph, Base Materials, Station Recipes, and `Used In` compute accurate Calamity recipes (`Zenith` includes `5× Auric Bar @ Cosmic Anvil`, `Ironskin Potion` includes `5× Blood Orb @ Alchemy Table`).
- Sorting by Damage/Defense, Rogue armor/flask extensions (note: base Calamity v2.2.4 converts 0 Vanilla weapons to Rogue, instead extending 4 Vanilla armor sets + `Forbidden Circlet` + 7 Vanilla flasks to support Rogue), and Progression Grid reflect real in-game Calamity behavior.
- Simultaneously, `item.calOverrides` preserves the **exact Vanilla baseline delta** so `js/wiki.js` renders a crisp **"Calamity Mod Changes (vs. Vanilla)"** callout card + collapsible **"Original Vanilla Recipe"** box!

```ts
interface VanillaItemOverride {
  summary: string;                    // Concise 1-line summary (e.g. "Recipe moved to Cosmic Anvil + 5× Auric Bar")
  recipeMode?: "added" | "modified" | "replaced" | "shimmer-changed" | "none";
  vanillaRec?: Array<{                // Preserved original Vanilla recipe(s) whenever replaced/modified
    st: string;
    amt: number;
    ings: Array<[string, number]>;
    sh?: 1;
  }>;
  statChanges?: Array<{               // Exact before -> after stat/class/tier diffs
    field: "dmg" | "cls" | "def" | "crit" | "spd" | "kb" | "r" | "hm" | "mana" | "other";
    label: string;                    // Display label, e.g. "Damage Class", "Base Damage", "Rarity"
    vanilla: string | number;
    calamity: string | number;
  }>;
  fxAdded?: string[];                 // New Calamity effects added to the item
  fxRemoved?: string[];               // Vanilla effects removed/nerfed by Calamity
  shimmerChanges?: string[];          // Disabled or post-boss-gated Shimmer behavior
  addedVendors?: Array<{ npc: string; cost: string; cond?: string }>;
  notes?: string[];                   // Non-consumable summon note, Hardmode Ore rework gate, etc.
}
```

#### C. `DATA.bosses[]` — Extended Unified Boss Schema

Supports all 34 Vanilla bosses (18 main with `mod: "modified"` + `calOverrides`, 12 Event, 4 Lunar Pillars) + **26** main Calamity bosses (5 Pre-HM, 9 HM, 12 Post-ML) + **4** Hidden/Superbosses (`Primordial Wyrm`, `XB-∞ Hekate`, `Supreme Ultramage, Permafrost`, `THE LORDE`) + **5** official Calamity Mini-Bosses (`Giant Clam`, `Cragmaw Mire`, `Great Sand Shark`, `Mauler`, `Nuclear Terror`) = **69 total `DATA.bosses` entries**.

```ts
interface BossEntry {
  name: string;
  mod: "vanilla" | "calamity" | "modified";
  tier: "Pre-HM" | "Hardmode" | "Post-ML" | "Endgame" | "Mini-Boss" | "Event" | "Lunar" | "Hidden";
  order: number;                      // 1..69 unified progression sequence (ordered by Boss Checklist value)
  bcValue?: number;                   // NEW: Official Boss Checklist progression number (aligns with spec/03)
  hm: 0 | 1 | 2;                      // 0 = Pre-HM, 1 = Hardmode, 2 = Post-Moon Lord
  img: string;
  imgSrc: "v" | "c";
  wiki: "v" | "c" | "both";
  wikiPage?: string;
  aliases?: string[];                 // Drop-table aliases (e.g. ["Retinazer", "Spazmatism"], ["XF-09 Ares", "XS-01 Artemis", "XS-03 Apollo", "XM-05 Thanatos"])
  hp: string;                         // Classic / Expert / Revengeance / Master / Death (note v2.1+: Rev=Expert-only, Death=Master-only)
  dmg: string;
  def: string;
  dr?: string;                        // NEW: Calamity Damage Reduction % (e.g. "25%", "15% → 35%")
  resistances?: {                     // NEW: Elemental debuff resistances/vulnerabilities from Cargo `DebuffResistances`
    cold?: string;
    water?: string;
    sickness?: string;
    electricity?: string;
    heat?: string;
  };
  enrage?: string;                    // NEW: Enrage condition & behavior summary (e.g. "Outside biome / Nighttime")
  biome: string;
  time: string;
  prereq: string;
  summonItems: string[];
  nonConsumableSummon?: 1;            // NEW: 1 (all Calamity & Vanilla boss summons in Calamity v2.x!)
  shortSpawn: string;
  methods: string[];
  bag?: string;                       // Treasure Bag item name
  relic?: string;                     // Master / Revengeance Relic item name
  trophy?: string;                    // Boss Trophy item name
  mask?: string;                      // Boss Mask item name
  loreItem?: string;                  // NEW: Linked Calamity Lore item (e.g. "Lore (Calamitas)")
  unlocks?: string[];                 // NEW: First-kill world unlocks (ores, NPCs, events, enemy buffs, biomes)
  parts?: Array<{
    name: string;
    hp: string;
    dmg: string;
    def: string;
    dr?: string;
    note?: string;
  }>;
  calOverrides?: {                    // Present on the 18 modified Vanilla bosses
    summary: string;
    hpCal?: string;                   // Calamity Revengeance/Death HP
    dr?: string;
    unlockChanges?: string[];         // e.g. Mech Boss Hardmode Ore progression rework!
    aiNotes?: string[];               // 1–2 concise bullets on Revengeance/Death AI changes
    addedDrops?: string[];            // Highlighted Calamity drops added to this Vanilla boss
  };
}
```

#### D. `DATA.armorSets{}`, `DATA.npcs[]`, `DATA.events[]`, `DATA.biomes[]`, `DATA.enemies[]`, `DATA.buffs[]`

- **`DATA.armorSets[setName]`:**
  ```ts
  interface ArmorSet {
    mod: "vanilla" | "calamity" | "modified";
    hm: 0 | 1 | 2;
    cls?: string;                     // "Melee" | "Ranged" | "Magic" | "Summon" | "Rogue" | "Multi-class" | "Classless"
    def: string;                      // e.g. "140 / 125 / 110 / 104 / 120"
    stealthCap?: number;              // NEW: Max Rogue Stealth granted by Rogue set/helmet (e.g. 130)
    station?: string;                 // Primary crafting station (e.g. "Cosmic Anvil")
    bonus: string[];                  // Shared set bonus lines
    helmetBonuses?: Array<{           // NEW: Per-class helmet breakdown for multi-helmet Calamity sets
      helmet: string;                 // Exact helmet item name
      cls: "Melee" | "Ranged" | "Magic" | "Summon" | "Rogue";
      def: number;
      stealthCap?: number;
      bonus: string[];
    }>;
    pieces: string[];                 // All piece item names (ordered Head -> Body -> Legs)
  }
  ```
- **`DATA.npcs[]`:** Existing fields (`name`, `order`, `tier`, `hm`, `img`, `role`, `shortUnlock`, `unlock[]`, `services[]`, `prefs`, `bestSetup`) + `mod`, `imgSrc`, `wiki`, `hm: 0 | 1 | 2`, and `calShopAdditions?: Array<{ item: string; cost: string; cond?: string }>` on Vanilla NPCs (e.g., Wizard selling the 4 permanent-buff Candles post-ML, Merchant/Dryad/Goblin/Steampunker/Cyborg/etc. Calamity items, plus `Shady Salesman` Tinkerer Vouchers).
- **`DATA.events[]`:** Existing fields + `mod`, `imgSrc`, `wiki`, `hm: 0 | 1 | 2`, `tiers?: Array<{ name: string; prereq: string; enemies: string[]; miniBosses: string[]; highlights: string[] }>` (used by 3-tier **Acid Rain** and multi-tier **Boss Rush**), and `calOverrides?: { summary: string; postDogBuff?: string; addedDrops?: string[] }` (for post-DoG buffed `Pumpkin Moon`, `Frost Moon`, `Solar Eclipse`, and `Blood Moon` Blood Orbs).
- **`DATA.biomes[]`:** Existing fields + `mod`, `imgSrc`, `wiki`, `hm: 0 | 1 | 2`, `layers?: Array<{ name: string; depth: string; hazards: string; loot: string[]; enemies: string[] }>` (for the 4 **Abyss** layers), `labs?: Array<{ biome: string; schematic?: string; log?: string; uniqueLoot: string[] }>` (for all **6 Arsenal Bio-center Labs**, incl. Cavern Lab with `Onyx Excavator Key`, housing 5 Encrypted Schematics), and `shrines?: Array<{ biome: string; item: string; note: string }>` (for all **11 Dedicated World Shrines**).
- **`DATA.enemies[]`:** Existing fields (`name`, `order`, `kind`, `hm`, `img`, `hp`, `dmg`, `def`, `kb`, `env`, `banner`, `critterItem`, `bait`, `note`) + `mod`, `imgSrc`, `wiki`, `hm: 0 | 1 | 2`, `dr?: string`.
- **`DATA.buffs[]`:** Existing fields (`name`, `order`, `kind`, `hm`, `img`, `shortEffect`, `effect`, `duration`, `stacking`, `bossImmunities[]`, `extraItems[]`) + `mod`, `imgSrc`, `wiki`, `hm: 0 | 1 | 2`, expanded `kind: "Buff" | "Debuff" | "Flask" | "Station" | "Alcohol" | "Candle"`, `element?: "Heat" | "Cold" | "Water" | "Sickness" | "Electricity"`, and `calOverrides?: { summary: string; vanillaEffect: string; calamityEffect: string }` for the 22 modified Vanilla debuffs.

#### E. `DATA.modifiers[]`, `DATA.bestModifiers[]`, `DATA.enchantments[]`, `DATA.reforgeTiers`

- **`DATA.modifiers[]`:** Extends `pool` union to `"accessory" | "melee" | "ranged" | "magic" | "rogue" | "universal" | "common" | "calamity-acc"`. Adds `mod: "vanilla" | "calamity" | "modified"`, `reforgeTier?: 0 | 1 | 2 | 3 | 4 | 5` (for Calamity's 6-tier deterministic Goblin Tinkerer reforging), and expanded stat keys inside `stats` matching `spec/05`: `dmg`, `spd`, `crit`, `kb`, `size`, `vel`, `mana`, `def`, `mspd`, `aspd`, `maxMana`, `stealthDmg` (e.g. Rogue `Flawless`: `{ dmg: 15, spd: 10, crit: 5, vel: 10, stealthDmg: 15 }`), `stealthGen` (`Silent`), `maxLife` (`Dauntless` / `Invigorating`), `regen`, `minions`, `ap` (armor penetration), `dr`, `luck`, `manaCost`, `magicDmg`, `special` (e.g. `Friendly` / `Horrible` from `Shady Salesman` Tinkerer Vouchers).
- **`DATA.bestModifiers[]`:** Expanded from 6 to **7** cards (`Melee Swords & Whips`, `Melee Non-Size`, `Ranged`, `Magic`, `Summoner`, **`Rogue`** [`Flawless`, accent `var(--c-rogue)`], `Accessories`).
- **`DATA.enchantments[]`:** Brimstone Witch (Calamitas) 12 Weapon Enchantments + 5 Exhumed transformations:
  ```ts
  interface EnchantmentEntry {
    name: string;                     // e.g. "Aflame", "Bloodthirsty", "Lecherous", "Persecuted", etc.
    cost: string;                     // Coin cost (10× weapon value)
    benefit: string;                  // Exact positive effect
    curse: string;                    // Exact negative drawback
    appliesTo: string;                // Eligible weapon types
  }
  ```
- **`DATA.reforgeTiers`:** Structured 6-tier progression table (`tiers[]` + rules + `tinkererVouchers[]` covering all 5 `Shady Salesman` Tinkerer Vouchers) rendered directly inside `#ref=modifiers`.

#### F. `DATA.mobility`, `DATA.fishingGuide`, `DATA.guides`, `DATA.progressionGrid`

- **`DATA.mobility`:** Each entry in `wings[]`, `hooks[]`, `mounts[]` adds `mod`, `hm: 0 | 1 | 2`. Wings additionally accept optional `isTracer?: 1` and `runSpeed?: number` (mph) for Calamity's Wing-Boot hybrid Tracers (`Seraph Tracers`, `Elysian Tracers`, `Celestial Tracers`, etc.).
- **`DATA.fishingGuide`:** Keeps Vanilla's 13 crate pairs and appends Calamity's 4 crate pairs (`Eutrophic`/`Prism`, `Sulphurous`/`Hydrothermal`, `Slag`/`Brimstone`, `Monolith`/`Astral` = **17 pairs / 34 crates**), plus `calamityRods[]` (9), `calamityBaits[]` (7), `fishingAccessories[]` (9 Calamity fishing accessories), and `calamityRules[]`.
- **`DATA.guides`:** Extends existing `shimmer`, `housing`, `alchemy`, `mechanics` objects with Calamity subsections (e.g., `alchemy.bloodOrbRecipes`, `mechanics.calamityFormulas`, `mechanics.difficultyMatrix` adding Revengeance [Expert-only] & Death [Master-only]) AND adds 3 new structured keys:
  - `guides.calamityModes` (`#ref=calamity-modes`): Revengeance, Death, Rage, Adrenaline, permanent meter upgrades, Boss Rush rules.
  - `guides.rogueStealth` (`#ref=rogue-stealth`): Stealth math, standing vs moving regen, Stealth Strike triggers, Rogue armor caps, stealth accessories, Enchantments summary.
  - `guides.arsenalAbyss` (`#ref=arsenal-abyss`): Draedon's Arsenal **6 Bio-center Labs** (5 Encrypted Schematics, 8,200 cells), Codebreaker decryption chain, Charging Station / Power Cell Factory, Abyss 4-layer survival table, and complete Calamity Permanent Character Upgrades checklist (`Sanguine Tangerine`, `Miracle Fruit`, `Tainted Cloudberry`, `Sacred Strawberry`, `Comet Shard`, `Ethereal Core`, `Phantom Heart`, `Celestial Onion`, Rage/Adrenaline upgrades).
- **`DATA.progressionGrid`:**
  ```ts
  interface ProgressionGridData {
    stages: ProgressionGridStage[];   // 19 stages (id: 0..18, Pre-Boss -> Endgame / Boss Rush)
  }

  interface ProgressionGridStage {
    id: number;                       // 0..18 (19 stages: Pre-HM -> HM -> Post-ML -> Endgame)
    phase: "pre" | "hm" | "postml";   // Enables phase filter / visual group dividers
    label: string;                    // e.g. "Pre-Boss", "Post-Desert Scourge / EoC", ..., "Post-Yharon", "Endgame"
    rule: string;                     // Display subtitle (e.g. "Pre-HM · r 0–1" or "Post-DoG · r 14")
    bosses: string[];                 // Clickable boss gate chips
    curated?: {                       // Curated ClassSetups / spec-03 top picks (rendered first!)
      Melee?: string[];
      Ranged?: string[];
      Magic?: string[];
      Summon?: string[];
      Rogue?: string[];
      Armor?: string[];               // Armor set names from DATA.armorSets
      Acc?: string[];
    };
    rarityRange?: [number, number];   // Optional fallback auto-fill bucket for "+N more" expansion
  }
  ```

---

## 4. Data-Size Budget & Runtime Performance Engineering

### 4.1 Bundle Architecture & Exact Size Budget

| Component | `terraria-dex` (Measured) | `calamity-dex` (Projected) | Notes |
| --- | ---: | ---: | --- |
| Vanilla Items (6,138) | `1.54 MiB` | `1.58 MiB` | +`mod`/`imgSrc`/`wiki` flags + ~380 `calOverrides` blocks (~140 KB) |
| Calamity Items (~2,749) | — | `0.94 MiB` | ~340 bytes/item avg (richer tooltips, recipes, drops) |
| Bosses / NPCs / Events / Biomes / Buffs / Enemies | `0.21 MiB` | `0.42 MiB` | 69 bosses, 45 NPCs, 21 events, 27 biomes, ~535 enemies, 265 buffs |
| ArmorSets / Modifiers / Enchantments / Mobility / Guides / Grid | `0.05 MiB` | `0.17 MiB` | 102 sets, 115 mods, enchantments, 145 mobility, 7 guides, 19-stage grid |
| **Total Raw `data/calamity-data.js`** | **`1.80 MiB`** | **`~3.11 MiB`** (hard ceiling: **`3.80 MiB`**) | Single `<script defer src="data/calamity-data.js">` |
| **Over-the-Wire (GitHub Pages Brotli/gzip)** | **`~410 KiB`** | **`~720–820 KiB`** | High repetition of keys & station names compresses ~4.2× |

**Why Single Pre-Merged `data/calamity-data.js` Beats Split Runtime Bundles:**
1. **Zero client-side merge latency:** Merging `calOverrides`, deduplicating recipes/drops, and validating cross-links runs **once** in `scripts/merge_vanilla_and_calamity.py` + `verify_calamity_data.js` instead of blocking every page load for 50–80 ms.
2. **Single HTTP/2 transfer & works offline on `file://`:** Identical ergonomics to `terraria-dex`; no `fetch()` CORS errors when opening `index.html` locally from disk.
3. **Cold-Boot Timing Budget (Desktop / Mid-Tier Mobile):**
   - JS parse of `3.0 MiB` minified object literal: **~35–55 ms** (desktop) / **~90–140 ms** (mobile).
   - Single-pass O(1) index build in `js/store.js` over ~8,887 items: **~22–38 ms** (desktop) / **~60–85 ms** (mobile).
   - Initial render (Home Hub + first 45 list items via `DocumentFragment`): **~12 ms**.
   - **Total time-to-interactive:** **< 120 ms desktop / < 250 ms mobile**.

### 4.2 List Rendering & Spotlight Search Performance (~8,500 Items)

1. **Chunked List Pane (Preserved & Verified):** `appendListChunk(45)` renders only 45 rows per scroll chunk via `DocumentFragment` with `loading="lazy"` on sprites; DOM stays small regardless of total item count.
2. **Fast-Path Pre-Filtering in `queryItemsAndBosses` (`js/store.js`):**
   - Check O(1) integer/enum filters **before** string matching: `modFilter` (`all | vanilla | calamity | modified`), `prog` (`all | pre | hm | postml` checked against `item.hm || 0`), `cat`, `src`, and `parsed.classes`.
   - Precompute `searchMeta` during boot with `{ nameLower, extraLower, stationsLower, clsLower, mod, hm }` so every keystroke executes zero `.toLowerCase()` allocations on item data.
   - Measured cost of scanning 8,500 pre-lowercased entries: **~6–9 ms** (well inside Spotlight's `45 ms` and Wiki search's `60 ms` debounce).
3. **Spotlight Result Cap:** Maintain `entries = results.slice(0, 36)` with the `"Showing 36 of N matches — type more to narrow"` bar; active-row arrow navigation remains O(1) DOM class toggle (`syncSpotlightActiveRow`).

### 4.3 Crafting Graph Depth, Cycle & Fan-Out Guards (CRITICAL FOR CALAMITY ENDGAME)

Live tree measurements from `calamitymod.wiki.gg` proved that endgame trees exceed `terraria-dex`'s existing limits:
- `Exoblade`: depth **7** (Calamity-only, 82 nodes) -> **depth 11 / ~145 nodes** when combined with Vanilla `Terra Blade` -> `True Night's Edge` -> `Night's Edge`!
- `Ark of the Cosmos`: depth **8** (Calamity-only, 62 nodes) -> **depth 11 / ~105 nodes** with Vanilla subtrees!
- `Thaumatic Chair` (81 nodes), `Vivid Clarity` (72), `Subsuming Vortex` (72), `Celestus` (66), `Zenith` (depth 10 / ~85 nodes), `Auric Tesla` armor (stacks `Tarragon` + `Bloodflare` + `God Slayer` + `Silva` + `Auric Bar`), `Miracle Matter` (10 direct ingredients).
- Base materials (`Auric Bar`, `Cosmilite Bar`, `Blood Orb`, `Ascendant Spirit Essence`, `Mysterious Circuitry`, `Dubious Plating`) have **80–160+ `usedIn` outputs**.

**Mandatory Guards in `js/store.js` & `js/graph.js`:**

| Guard | `terraria-dex` Current | `calamity-dex` Required Fix | Why |
| --- | --- | --- | --- |
| `buildCraftingTree` Max Depth (`store.js`) | `depth >= 9` | **`depth >= 16`** | Prevents silent truncation of leaf ingredients in `Exoblade`, `Ark of the Cosmos`, and `Zenith` Base Materials tab. |
| `buildCraftingTree` Node Budget & O(V+E) Base-Material Rollup (`store.js`) | None (exponential on shared DAG branches!) | Pass mutable `{ nodes: 0, maxNodes: 800, truncated: false }` counter in `buildCraftingTree`; compute the **"Base Materials"** tab via a memoized `getBaseMaterials(name, qty, visited)` DAG rollup (`unitLeafMap` cached per item, multiplied by `Math.ceil(qty / (rec.amt || 1))`) | Runs in **O(V + E)** time with zero exponential blowup and zero truncation even when `Auric Bar` / `Ascendant Spirit Essence` / `Miracle Matter` repeats across 4+ branches of one tree. |
| Ancestor Cycle Guard (`graph.js`) | Only checks `subName !== focusItem.name && subName !== pNode.name` (2-node check!) | Track **`ancestors: Set<string>` per node** (`!pNode.ancestors.has(subName)`) | Eliminates infinite expansion on 3+ node Shimmer swap loops & Extractinator/Ore-Bar cycles. |
| Interactive Left-Column Depth (`graph.js`) | `while (curDepth <= 4)` | `while (curDepth <= 5)` + tooltip/label `"Click node to recenter"` on craftable depth-6 leaves | Keeps SVG layout readable while letting players drill 6 tiers left before recentering. |
| Max Expanded Left Nodes (`graph.js`) | Unbounded | **`MAX_EXPANDED_NODES = 80`** (if expanding exceeds 80 visible left nodes, display `"Tree dense — click any node to recenter"` toast/hint or cap expansion) | Guarantees SVG cubic-bezier `drawWires()` stays `< 8 ms` per frame. |
| Right Column (`Used in`) Paging (`graph.js`) | Binary `MAX_RIGHT` -> ALL at once (`rightExpanded = true`) | **Incremental `rightLimit`** starting at `embedded ? 14 : 24`, stepping `+40` per click (`+40 more (112 left)`) with `Show fewer` reset | Prevents `Blood Orb` / `Auric Bar` / `Cosmilite Bar` from injecting 150 SVG Bezier curves + 150 nodes in one click. |
| Primary Recipe Selection (`pickPrimaryRecipe` in `store.js`) | Deprioritizes `Chlorophyte Extractinator` | Deprioritize `Chlorophyte Extractinator`, `Shimmer`, `Shimmer Transmutation`, AND **`Alchemy Table only` (Blood Orb)** when a standard non-Blood-Orb herb recipe exists (unless Blood Orb is the only recipe) | Keeps potion crafting trees showing true herb recipes by default while Blood Orb remains visible as Recipe Tab #2! |

---

## 5. End-to-End Scraper, Merger & Validation Pipeline Blueprint (`scripts/`)

All scripts are deterministic, idempotent, and runnable in sequence via PowerShell or Bash. Every script targeting `terraria-dex` uses safe path handling (`pathlib.Path` in Python / `path.join` in Node — never unescaped PowerShell wildcards on `[99]`).

```text
[terraria-dex/data/terraria-data.js]        [https://calamitymod.wiki.gg/api.php]
                │                                        │
   1. import_vanilla_baseline.py             2. scrape_calamity.py
                │                                        │
      data/raw/vanilla-baseline.json         data/raw/calamity-scraped.json
                │                                        │
                │                            3. scrape_calamity_enemies.py
                │                                        │
                │                            data/raw/calamity-enemies.json
                └──────────────────┬─────────────────────┘
                                   ▼
                     4. merge_vanilla_and_calamity.py
                       (reads/updates calamity-id-map.json)
                                   │
                       data/raw/calamity-merged.json
                                   ▼
                         5. enrich_calamity.py
                   (curated v2.2.4 data from specs 02–05)
                                   │
                         data/calamity-data.js + data/enemies.json
                                   ▼
                       6. apply_calamity_demos.js
                       (uses merged data/demo-files.json)
                                   │
                         data/calamity-data.js (FINAL)
                                   ▼
                       7. verify_calamity_data.js
                     (exit code 0 ONLY if 0 errors!)
```

### 5.1 Step 1 — `scripts/import_vanilla_baseline.py`

- **Input:** `../terraria-dex/data/terraria-data.js` (configurable via `--vanilla-path` CLI flag; default sibling `../terraria-dex/data/terraria-data.js`) and `../terraria-dex/data/demo-files.json`.
- **Operations:**
  1. Strips `window.TERRARIA_DATA=` prefix and trailing `;`, parses JSON cleanly.
  2. Tags EVERY Vanilla entity in `items`, `bosses`, `npcs`, `events`, `biomes`, `enemies`, `buffs`, `modifiers`, `mobility.*`, and `armorSets` with `mod: "vanilla"`, `imgSrc: "v"`, `wiki: "v"` (and `demoSrc: "v"` where `item.demo` is present).
  3. Normalizes `hm` explicitly (`0` or `1`) on all entities.
  4. Writes `data/raw/vanilla-baseline.json` (preserving the already-verified Vanilla 1.4.4.9 fixes from `terraria-dex`'s `fix_data_accuracy.js` & `add_player_guides_data.js`, eliminating unnecessary load on `terraria.wiki.gg`).

### 5.2 Step 2 — `scripts/scrape_calamity.py`

**Shared HTTP Client Requirements:**
- Base URL: `https://calamitymod.wiki.gg/api.php`
- `User-Agent: CalamityDexBuilder/1.0 (static-wiki-pipeline; polite-throttle)`
- Polite inter-request delay: `0.18s` between calls; exponential backoff (`1.5s`, `3.0s`, `6.0s`, `12.0s`) on `URLError`, `ConnectionResetError` (`WinError 10054`), `TimeoutError`, or HTTP `429`/`5xx`.
- Supports `--cache` flag saving raw API JSON under `data/raw/api_cache/` so subsequent parser iterations run offline in < 2 seconds.

**Exact API Queries & Parsing Rules:**

1. **Cargo Bulk Queries (`action=cargoquery`, `limit=500`, paginate `offset+=500` until `len(batch) < 500`):**
   - `Recipes`: `fields="_pageName,result,resultimage,resulttext,amount,station,args,historical,version"`, `where='(historical="" OR historical IS NULL) AND (version="" OR version IS NULL)'` (filtering BOTH empty `historical` AND empty `version` eliminates all legacy pre-2.2.4 rows cleanly! **Also skip blank `Module:Recipes` header rows:** `if not result or not args: continue`, verified live at offset 0!).
     - **Parse `args`:** Split entries by `^`, split each entry by **`‡` (`\u2021`)** into `(ing_name, qty)` (NOT `¦`!). Strip `[[...]]` / HTML tags / zero-width chars.
     - **Normalize `station`:** Apply `CALAMITY_STATION_ALIASES`:
       - `"Iron Anvil"` / `"Lead Anvil"` -> `"Iron / Lead Anvil"`
       - `"Mythril Anvil"` / `"Orichalcum Anvil"` -> `"Mythril / Orichalcum Anvil"`
       - `"Adamantite Forge"` / `"Titanium Forge"` -> `"Adamantite / Titanium Forge"`
       - `"Demon Altar"` / `"Crimson Altar"` -> `"Demon / Crimson Altar"`
       - `"Shimmer Transmutation"` -> `"Shimmer"` (set `rec.sh = 1`)
       - `"Alchemy Table only"` -> `"Alchemy Table"` (and tag `rec.cal = 1` when targeting a Vanilla potion with `Blood Orb`)
       - `"Exhume"` -> `"Altar of the Accursed (Exhume)"` (set `rec.exhume = 1`)
       - `"Heavy Work Bench"` -> `"Heavy Assembler"` and `"Heavy Work Bench and Ecto Mist"` -> `"Heavy Assembler and Ecto Mist"` (**Verified Live:** `terraria-dex` uses Terraria's `"Heavy Assembler"` item name, whereas Calamity's `Recipes` Cargo table uses `"Heavy Work Bench"` across 60 recipes — normalizing here prevents 60 dead station links; also alias `"Heavy Work Bench": ["Heavy Assembler"]` in `STATION_TO_ITEMS` as defense-in-depth!)
       - Empty `""` -> `"By Hand"`
   - `Drops`: `fields="_pageName,Item,Npc,Amount,Chance"`.
     - Clean `Npc` wikitext: strip `[[File:...]]`, extract primary NPC link name, capture post-boss parentheticals like `(Post-Astrum Aureus)` into `drop.note`.
     - Parse `Chance`: extract Classic vs `<abbr class="expert_value">` Expert vs Revengeance/Death annotations into clean `"8.33% / 14.29% Exp"` strings + `mode` badge when exclusive.
   - `Debuffs`: `fields="Item,Debuff,Chance,Duration"` -> attaches to `item.st.debuffs[]`.
   - `NpcDebuffs`: `fields="Npc,Debuff,Chance,Duration"` -> attaches to boss/enemy notes.
   - `Immunities`: `fields="Npc,Vulnerability,Debuffs"` -> populates `buff.bossImmunities[]`.
   - `ItemImmunities`: `fields="Item,Debuff,Immunity"` -> enriches item tooltip/notes.
   - `DebuffResistances`: `fields="Npc,Cold,Water,Sickness,Electricity,Heat"` -> enriches boss elemental notes.
   - `Dedicated`: `fields="Page,Dedicatee,Reason,Historical"`, `where='Historical="0" OR Historical=""'` -> populates `item.dedicated`.
   - `Summoned`: `fields="Item,Summon,Type,Buff"` -> maps summon items to buff names (`item.st.buffs[]`).
   - `ClassSetups`: `fields="class,progression,type,item"` -> parses item links per `(progression, class, type)` to cross-check & populate `progressionGrid`.
   - `Imageinfo`: `fields="image,width,height"` -> builds `valid_calamity_images: set[str]` for sprite verification!

2. **Page Enumeration & Exclusion Sets (`action=query`):**
   - Fetch exclusion sets: `Category:Historical content` (`272`), `Category:Unobtainable items` (`20`), plus `Category:Vanilla items` (`3`: `Fairy Boots`, `Flame Waker Boots`, `Hellfire Treads`) kept in a separate `vanilla_rework_pages` set.
   - Fetch active targets via `list=embeddedin&einamespace=0&eilimit=500`:
     - `Template:Item infobox` -> ~1,690 active pages
     - `Template:Npc infobox` -> ~195 active pages
     - `Template:Buff infobox` -> ~75 active pages
   - Fetch category membership sets for fast tagging (`Category:Armor sets`, `Category:Rogue weapons`, `Category:Items of rarity 12..18`, `Category:Items of rarity Dark Orange`, `Category:Post-Moon Lord only items`, `Category:Hardmode-only items`, `Category:Enemy NPCs`, `Category:Critter NPCs`).

3. **Batched Raw Wikitext Harvest (`action=query&prop=revisions&rvprop=content&rvslots=main`, 50 titles/request):**
   - **Item Infobox Parser (`{{item infobox ...}}`):**
     - Supports multiple infoboxes on one page (e.g., armor sets or item pairs) via balanced-brace template scanner (NEVER naive non-nested regex!).
     - Extracts: `name` (default page title), `image` / first `[[File:...]]` in `imagealt` (default `<name>.png`), `type`/`type2`, `damage`, `damagetype` (normalize: `True melee` -> `st.cls = "Melee"` + `st.trueMelee = 1` [never put `"True Melee"` in `st.cls`!], `rogue` -> `"Rogue"`, `typeless`/`classless` -> `"Classless"`), `critical`, `knockback`, `use`, `velocity`, `auto`, `mana`, `defense`, `pick`, `pickreq`, `axe`, `hammer`, `bait`, `fishing`, `heal`/`hheal`, `mheal`, `stack`, `research`, `rare` (`12..18`, `dark orange`/`draedon's arsenal` -> `"da"`), `sell` (`{{value|p|g|s|c}}` -> copper -> `format_coins`), `hardmode=yes` -> `hm=1`, `postml=yes` -> `hm=2`, `tooltip` (strip `{{color|text|#hex}}` -> `text`, strip flavor quotes, split `<br/>`), `setbonus`, `buff`/`debuff`, `charge`.
   - **Multi-Piece Armor Set Expansion (`type2 = Set` / `Category:Armor sets`):**
     - Every armor set page (`Victide armor`, `Auric Tesla armor`, etc.) has a `== Set ==` / `{{armor ...}}` or wikitable listing every individual Helmet/Breastplate/Greaves with its exact defense, piece tooltip, and sprite (`<Piece_Name>.png`).
     - Parser emits: (a) the `DATA.armorSets[setName]` entry with `helmetBonuses[]` & `pieces[]`, AND (b) an individual `ItemEntry` (`cat: "armor"`, `set: setName`, `wikiPage: "<Set_Page>"`, `st.slot: "Head" | "Body" | "Legs"`) for every piece so that **every armor piece in `Recipes` Cargo resolves cleanly to a real clickable item!**
   - **Multi-Item & Lore Pages Fallback:**
     - Parses `Lore items`, `Crates`, `Music Boxes`, and any `Recipes.result` or `Drops.Item` not yet in `calamity_items` by fetching its redirect target or `{{item}}` metadata, ensuring **0 recipe results or ingredients are orphaned**.
   - **Town NPC `{{inventory}}` Parser:**
     - Extracts shop items, `{{pc|...}}`/`{{gc|...}}`/`{{sc|...}}`/`{{cc|...}}` prices, and unlock conditions from the 5 Calamity Town NPC pages (`Sea King`, `Shady Salesman`, `Bandit`, `Archmage`, `Brimstone Witch`).
   - **Vanilla Override Pages Harvest:**
     - Fetches wikitext of `Vanilla item recipes` (explicitly distinguishes `=== New Recipes ===` -> `recipeMode: "added"` vs `=== Updated Recipes ===` -> `recipeMode: "modified"` / `"replaced"`!), `Vanilla changes`, `Alternative crafting ingredients`, and the 3 `Category:Vanilla items` pages (`Fairy Boots`, `Flame Waker Boots`, `Hellfire Treads`).
   - **Demo GIF Enumeration:**
     - Queries `action=query&list=search&srnamespace=6&srsearch=intitle:demo` (paginated `sroffset`) AND `list=allimages` pattern match for `_(demo).(gif|mp4)` to save all ~567 Calamity demo filenames into `data/demo-files.json` (structured as `{ "v": [...], "c": [...] }`).

### 5.3 Step 3 — `scripts/scrape_calamity_enemies.py`

- Reads `data/raw/calamity-scraped.json` (`Npc infobox` records from `Category:Enemy NPCs` and `Category:Critter NPCs`, excluding all 69 `DATA.bosses` entries & Town NPCs) plus `Drops` Cargo entries.
- Extracts exact `{{dv|classic|expert|rev|master|death}}` HP/DMG values, `defense`, `dr`, `knockback`, `environment`/`environment2`, `banner`, and critter `bait` power.
- **Mini-Boss Split (Aligning with `spec/03` & `spec/04`):** The **5 official Calamity Mini-Bosses** (`Giant Clam`, `Cragmaw Mire`, `Great Sand Shark`, `Mauler`, `Nuclear Terror`) live in `DATA.bosses` (`tier: "Mini-Boss"`, matching Vanilla `Dreadnautilus`/`Mothron`/`Ogre`/`Dark Mage`). Rare biome mini-bosses (`Cnidrion`, `Earth Elemental`, `Cloud Elemental`, `Plaguebringer`, `Colossal Squid`, `Reaper Shark`, `Eidolon Wyrm`, `Horrible Hog`) live in `DATA.enemies` tagged `kind: "Mini-Boss"`. Exclude **`Armored Digger`** (`{{historical content}}` / removed in v2.2.4).
- Resolves sprite filenames (`<Enemy_Name>.png` or banner fallback verified against `Imageinfo` / `action=query&prop=imageinfo` batch check).
- Outputs `data/raw/calamity-enemies.json` (`~176` non-boss enemies/rare mini-bosses/critters -> `~535` combined with Vanilla's 359).

### 5.4 Step 4 — `scripts/merge_vanilla_and_calamity.py`

Executes the deterministic merge with strict precedence rules:

1. **Load & Index Vanilla Baseline:** Loads `data/raw/vanilla-baseline.json` (`6,138` items, IDs `1..6195`).
2. **Assign Stable Calamity IDs:** Loads `data/calamity-id-map.json` (creating it on first run). For every non-Vanilla Calamity item sorted alphabetically by canonical `name`, reuses its existing ID or assigns `next_id` starting at `10000`, then writes back `data/calamity-id-map.json`.
3. **Apply Name Collision Rules:**
   - `Pineapple (calamity)` -> canonical `"Pineapple (Calamity)"`, `wikiPage: "Pineapple_(calamity)"`, `img: "Pineapple_(calamity).png"`.
   - `Trash Can (pet)` -> canonical `"Trash Can (Pet)"`, `wikiPage: "Trash_Can_(pet)"`, `img: "Trash_Can_(pet).png"`.
   - `Fairy Boots`, `Flame Waker Boots`, `Hellfire Treads` -> merged onto Vanilla IDs (`mod: "modified"`, `wiki: "both"`, `calWikiPage: "<Name>"`, original Vanilla tooltips/recipes saved in `calOverrides`).
4. **Apply `Recipes` Targeting Vanilla Items (`366` rows across `227` Vanilla items):**
   - Cross-reference `Vanilla item recipes` sections (`New Recipes` vs `Updated Recipes`) + explicit override map:
     - **If `New Recipe`** (e.g., `Ironskin Potion` via `Blood Orb`, `Rod of Discord` / `Aglet` / `Anklet of the Wind` / `Lava Charm` / `Hermes Boots` crafted in Calamity): keep existing Vanilla `item.rec`, **append** the new Calamity recipe with `cal: 1`, set `item.mod = "modified"`, `item.wiki = "both"`, and set `calOverrides.recipeMode = "added"`.
     - **If `Updated / Replaced Recipe`** (e.g., `Zenith`, `Angel Wings`, `Solar Wings`, `Fire Gauntlet`, `Fairy Boots`, `Hellfire Treads`, `Recon Scope`, `Warrior Emblem`): snapshot the original Vanilla `item.rec` into `calOverrides.vanillaRec`, replace active `item.rec` with the Calamity recipe tagged `calMod: 1`, set `item.mod = "modified"`, `item.wiki = "both"`, `calOverrides.recipeMode = "modified"`.
     - **Shimmer additions (`station === "Shimmer"`):** Append with `sh: 1, cal: 1` (deduplicated by `(st, amt, ings)`).
5. **Apply Calamity Drops & Vendors onto Vanilla Items:**
   - Append Calamity `Drops` entries (`cal: 1`) and Calamity vendor entries (`Bandit`, `Sea King`, `Shady Salesman`, `Archmage`, `Brimstone Witch`) onto matching Vanilla items, flipping `mod` to `"modified"` and `wiki` to `"both"`.
6. **Merge Vanilla Class/Stat Reworks (`spec/02` catalog):**
   - Apply structured `VANILLA_STAT_OVERRIDES` (4 Vanilla armor sets + `Forbidden Circlet` + 7 Vanilla flasks extended to support Rogue [0 vanilla weapons converted to Rogue in base v2.2.4], Hardmode Ore rework notes, non-consumable boss summons, progression-shifted/rebalanced accessories & weapons) updating active `item.st` and recording `{ field, label, vanilla, calamity }` diffs inside `item.calOverrides.statChanges`.
7. **Merge Bosses, Buffs, ArmorSets, `anyGroups`, Enemies:**
   - Merge 18 Vanilla boss rework summaries + 22 Vanilla debuff rework summaries onto existing Vanilla entries (`mod: "modified"`, `wiki: "both"`).
   - Merge augmented Vanilla `anyGroups` (`Any Wood` += `Acidwood`, `Driftwood`; `Any Sand` += Calamity sands; `Any Firefly` += `Twinkler`; `Any Pylon` += Calamity pylons) + all new Calamity `anyGroups` (`Any Evil Flesh`, `Any Hardmode Evil Component`, `Any Hardmode Anvil`, `Any Hardmode Forge`, `Any Lunar Pickaxe`, `Any Lunar Hamaxe`, `Any Food Item`, `Any Gold Crown`, `Any Mana Flower`, `Any Quiver`, `Any Wooden Sword`, `Any Hallowed Helmet/Plate Mail/Greaves`, `Any Tombstone`, `Any Evil Block`, `Any Evil Water`, `Any Ice Block`, `Any Snow Block`, `Any Silt Block`, `Any Stone Block`).
   - Verify all Calamity sprite filenames via batched `action=query&prop=imageinfo&redirects=1` (50 `File:` titles/call) to auto-resolve Wiki.gg file redirects (`File:A.png` -> `File:B.gif`) before shipping!

### 5.5 Step 5 & 6 — `scripts/enrich_calamity.py` & `scripts/apply_calamity_demos.js`

- **`scripts/enrich_calamity.py`** injects the verified structured v2.2.4 datasets specified in `spec/02`–`spec/05`:
  - Complete `bosses` (69 unified ordered entries: 34 Vanilla + 26 main Calamity + 4 Hidden + 5 official Mini-Bosses, with `bcValue`, `dr`, `resistances`, `enrage`, `loreItem`, `nonConsumableSummon`, `unlocks[]`, `parts[]`).
  - Complete `npcs` (45 entries: 39 Vanilla with `calShopAdditions[]` + 5 Calamity Town NPCs: `Sea King`, `Shady Salesman`, `Bandit`, `Archmage`, `Brimstone Witch` + 1 Town Pet `Town Piggy` — NO removed Drunk Princess!).
  - Complete `events` (21 entries: 19 Vanilla with post-DoG/Blood Moon `calOverrides` + `Acid Rain` [3 tiers] + `Boss Rush`).
  - Complete `biomes` (~27 entries: 18 Vanilla + `Sunken Sea`, `Sulphurous Sea`, `Abyss` [4 layers], `Brimstone Crag`, `Astral Infection`, `Planetoids`, `Arsenal Labs` [6 Bio-center Labs / 5 Schematics], `World Shrines` [11 Shrines] + `Fishing & Crates` hub).
  - Complete `modifiers`, `bestModifiers` (7 cards incl. Rogue `Flawless`), `enchantments`, `reforgeTiers`, `buffs` (~265 incl. Calamity Debuffs, Flasks, Alcohols, Wizard Candles), `mobility`, `fishingGuide` (incl. 9 `fishingAccessories`), `guides` (7 guides), and `progressionGrid` (19 stages × 5 classes + Armor + Acc).
  - **Calamity-Specific Source Fallback Rules (Zero Generic Placeholders):** Maps source-less Calamity items cleanly to: 11 Dedicated World Shrines, 6 Arsenal Bio-center Lab Security Chests / 5 Encrypted Schematics, Abyss Layer 2 `Ancient Treasure Chest`s & Layer 4 `Void Chest`, Blood Orb Alchemy, Brimstone Witch Enchantments/Exhumed, Bandit Stealing/Refunds, Planetoid loot, Calamity Crates (`Eutrophic`/`Prism`/`Sulphurous`/`Hydrothermal`/`Slag`/`Brimstone`/`Monolith`/`Astral`), Lore items (boss first-kill drops), and Permanent Stat Upgrades.
- **`scripts/apply_calamity_demos.js`** matches both Vanilla (`demoSrc: "v"`, 519 files) and Calamity (`demoSrc: "c"`, 567 files) demos onto Weapons, Tools, Hooks, Mounts, and special utilities, then writes the final minified `data/calamity-data.js`.

### 5.6 Step 7 — `scripts/verify_calamity_data.js` (Automated Integrity Gate)

Run `node scripts/verify_calamity_data.js` (and optionally `--check-images` to HEAD-sample 200 random sprites across both CDNs). Exits **non-zero** if ANY assertion fails:

| # | Automated Check | Failure Condition |
| --- | --- | --- |
| 1 | **JSON & Bundle Size** | `window.CALAMITY_DATA=` parses cleanly; raw size `<= 3.80 MiB`. |
| 2 | **ID Namespace & Uniqueness** | `0` duplicate IDs; all `mod !== "calamity"` have `1 <= id < 10000`; all `mod === "calamity"` have `id >= 10000`. |
| 3 | **Canonical Name Uniqueness** | `0` case-insensitive duplicate names in `items`, `bosses`, `npcs`, `events`, `biomes`, `enemies`, `buffs`. |
| 4 | **Recipe Ingredient Resolution** | Every `[ingName, qty]` across all ~6,200 recipes resolves to `byName`, `anyGroups`, or `INGREDIENT_ALIASES` (`0` broken ingredients). |
| 5 | **Station Resolution** | Every `rec.st` resolves to `byName`, `STATION_TO_ITEMS`, or known special stations (`By Hand`, `Shimmer`, `Demon / Crimson Altar`, `Water`, `Honey`, `Lava`, `Altar of the Accursed (Exhume)`) (`0` unknown stations). |
| 6 | **Cross-Link Referential Integrity** | `0` dead references across `armorSets.*.pieces`, `bosses.*.summonItems`/`bag`/`loreItem`, `events.*.summonItems`/`bosses`, `buffs.*.extraItems`, `items.*.st.buffs`/`st.debuffs`, `mobility.*`, `fishingGuide.cratePairs`, `progressionGrid.*.curated`. |
| 7 | **Crafting Tree Cycle & Depth Smoke Test** | Primary recipe DFS has `0` cycles; `Exoblade`, `Ark of the Cosmos`, `Miracle Matter`, `Shadowspec Bar`, `Auric Tesla Royal Helm`, `Draedon's Forge`, and `Zenith` all resolve to non-empty raw base materials within `depth <= 16` and `nodes <= 800`. |
| 8 | **Source Completeness** | `0` items lack all of `(rec, buy, drops, loot, src)`; `0` Calamity items contain placeholder `"check Wiki"` strings. |
| 9 | **Sprite & Mod Metadata** | `0` entities missing `img`, `imgSrc` (`"v"|"c"`), `mod`, or `wiki`; `r` strictly in `{-13,-12,-1..18,"da"}`; `hm` strictly in `{0,1,2}`. Optional `--check-images` asserts `>= 99%` HTTP 200 on live CDN sample. |

---

## 6. Exact UI, Layout, Theme & Component Extensions

CalamityDex preserves **100% of `terraria-dex`'s visual identity** (in-game Terraria navy bevel panels, crisp gold outlines, dark inventory slots, high-density zero-fluff layout, responsive desktop focus mode & mobile bottom sheets) while adding subtle Calamity accents and full 5-class / Post-Moon Lord ergonomics.

### 6.1 Visual Theme, Rarity Tiers & CSS Token Extensions (`css/base.css`)

Keep all existing navy/gold palette tokens (`--bg: #0b1024`, `--panel`, `--slot`, `--gold: #facc15`, etc.), **overwrite** `terraria-dex`'s unused `--r-12` (`#ff3cc7`) and `--r-13` (`#38e5ff`) values with Calamity's verified hexes, and **add**:

```css
:root {
  /* Subtle Calamity Mod Branding & Source Badges */
  --cal: #fb7185;                          /* Brimstone rose-red accent for Calamity badges */
  --cal-bg: rgba(225, 29, 72, 0.22);
  --cal-bd: rgba(251, 113, 133, 0.55);
  --mod-v: #fbbf24;                        /* Amber badge for Modified Vanilla items */
  --mod-v-bg: rgba(245, 158, 11, 0.20);
  --mod-v-bd: rgba(251, 191, 36, 0.52);
  --postml: #e879f9;                       /* Magenta-violet badge for Post-Moon Lord tier */
  --postml-bg: rgba(192, 38, 211, 0.22);
  --postml-bd: rgba(232, 121, 249, 0.52);

  /* 5th Class Accent (Rogue) */
  --c-rogue: #f472b6;                      /* High-contrast vibrant rose-pink (distinct from orange/green/blue/purple) */

  /* Verified Calamity Mod v2.2.4 Rarity Colors (Zero Vanilla Collision) */
  --r-12: #00ffc8;                         /* Turquoise — Post-Providence */
  --r-13: #00ff00;                         /* Pure Green — Post-Polterghast */
  --r-14: #ce84ff;                         /* Violet — Post-Devourer of Gods */
  --r-15: #ffdc16;                         /* Gold — Post-Yharon */
  --r-16: #ff00ff;                         /* Hot Pink — Shadowspec / Dedicated */
  --r-17: #ff3636;                         /* Calamity Red — Supreme Witch, Calamitas / Exhumed */
  --r-18: #d3eb6c;                         /* Exo Cycling (#D3EB6C -> #FF6B6B -> #7DC4E1) */
  --r-da: #cc4723;                         /* Dark Orange — Draedon's Arsenal */
}

@keyframes exo-rarity {
  0%   { color: #d3eb6c; }
  33%  { color: #ff6b6b; }
  66%  { color: #7dc4e1; }
  100% { color: #d3eb6c; }
}
@keyframes custom-rarity-cycle {
  0%, 100% { color: var(--cc1); }
  50%      { color: var(--cc2); }
}
.r-12 { color: var(--r-12); }
.r-13 { color: var(--r-13); }
.r-14 { color: var(--r-14); }
.r-15 { color: var(--r-15); }
.r-16 { color: var(--r-16); }
.r-17 { color: var(--r-17); }
.r-18 { color: var(--r-18); animation: exo-rarity 3.6s linear infinite; }
.r-da { color: var(--r-da); }
.r-custom-cycle { color: var(--cc1); animation: custom-rarity-cycle 3.2s linear infinite; }
```

- **Rarity Clamp, Sort Rank & `customColor` Contract (`js/store.js` & `js/ui.js`):**
  - Raise `rarityClass(r)` and `rarityHex(r, customColor)` upper clamp from `13` to **`18`** and explicitly handle `r === "da"` (`"r-da"` / `"#cc4723"`).
  - Exact `raritySortRank(r)` ordering: `12..18` -> `12..18`; Master `-13` -> `11.6`; Expert `-12` -> `11.5`; `"da"` (Draedon's Arsenal) -> **`11.2`**; `-1..11` -> numeric value.
  - Unique vanity `customColor` (22 Calamity items): `rarityHex(r, customColor)` returns `Array.isArray(customColor) ? customColor[0] : customColor` when set; add helper `rarityStyleAttr(item)` returning `style="color:#HEX"` for single-hex `customColor` or `style="--cc1:#A;--cc2:#B"` + class `r-custom-cycle` for multi-hex cycling items (e.g., `Angelic Alliance`, `Demonshade armor`, `Draconic Destruction`).
- **Subtle Brand Mark Update (`index.html` + `css/base.css`):** Brand title reads **`CalamityDex`** with subtle crimson-gold diamond mark (`◈` styled with crimson outer glow) and `<span class="brand-count">` showing `8,887 items · 69 bosses · 45 NPCs`. Favicon SVG uses `#2c3b78` frame with crimson-gold inner diamond (`#fb7185` + `#facc15`).

### 6.2 Filter Bar Extensions (`index.html`, `css/wiki.css`, `js/store.js`, `js/wiki.js`)

Inside `#filterControls` (left sidebar of Wiki Explorer):
1. **NEW Mod Source Filter (`#modFilters`):**
   `[ All | Vanilla | Calamity | Modified ]` (`data-mod="all | vanilla | calamity | modified"`).
   - Applies across Items AND Encyclopedia sections (`Bosses`, `NPCs`, `Events`, `Bestiary`, `Biomes`, `Buffs`) so players can isolate pure Calamity content, pure Vanilla, or Vanilla items changed by Calamity in 1 click!
2. **Extended Progression Filter (`#progFilters`):**
   `[ All | Pre-HM | Hardmode | Post-ML ]` (`data-prog="all | pre | hm | postml"`, matching `hm === 0`, `hm === 1`, `hm === 2`).
3. **NEW Weapon Class Quick-Filter Strip (`#clsFilters`, shown automatically when `state.cat === "weapons"`):**
   `[ All | Melee | Ranged | Magic | Summon | Rogue ]` (`data-cls="all | melee | ranged | magic | summon | rogue"`), with Rogue tinted `--c-rogue`.
4. **Updated `SECTION_SUBFILTERS` (`js/store.js`):**
   - `bosses`: `All | Pre-HM | Hardmode | Post-ML | Mini-Boss | Event | Hidden`
   - `buffs`: `All | Debuffs | Flasks | Buffs | Stations | Alcohols | Candles`
   - `npcs`, `events`, `biomes`, `enemies`: unchanged + respect `#modFilters` and `#progFilters`.
5. **List-Row & Hero Badges (`css/wiki.css`, `js/wiki.js`):**
   - Subtle compact pills in list rows & item/boss heroes:
     - `CAL` (`mod-pill cal`) on Calamity-native entries
     - `MOD` (`mod-pill modified`, tooltip `"Vanilla item modified by Calamity Mod"`) on Modified Vanilla entries
     - `Post-ML` (`tag-badge postml`) alongside `Pre-HM` and `Hardmode`
     - `ROGUE` (`cls-pill rogue`) + `DEDICATED` badge when `item.dedicated` is present
   - **Vanilla vs. Calamity Diff Card (`renderCalamityChanges(item)` in `js/wiki.js`):**
     Rendered immediately below `Overview` whenever `item.mod === "modified" && item.calOverrides`:
     - Displays `calOverrides.summary` with crimson/amber left border.
     - Table of `statChanges` (`Stat | Vanilla | Calamity`) with highlighted deltas.
     - Bullet list of `fxAdded`, `fxRemoved`, `shimmerChanges`, `notes`.
     - If `calOverrides.vanillaRec` exists, renders a collapsible `<details>` block inside the Recipe section: `"View Original Vanilla Recipe (replaced by Calamity)"` with full clickable ingredient rows!

### 6.3 5-Class Progression Grid (`index.html`, `css/grid.css`, `js/grid.js`)

- **Columns (`PG_COLS` = 7 gear columns + 1 sticky Stage column = 8 total):**
  `Stage / Boss Gates | Melee | Ranged | Magic | Summon | Rogue | Armor Sets | Accessories`
- **Desktop CSS (`css/grid.css`):**
  - `table.pg-matrix { min-width: 1220px; }`
  - Add `.pg-col-rogue { border-top-color: var(--c-rogue) !important; }` and `.pg-col-rogue .pg-col-title { color: var(--c-rogue); }`.
  - Add `.pg-phase-divider` band rows (`Pre-Hardmode`, `Hardmode`, `Post-Moon Lord / Endgame`) plus a quick Phase Jump / Mod Toggle in `.pg-topbar` (`All Gear | Calamity Only`).
- **Mobile CSS (`css/grid.css`):**
  - Add `"Rogue"` pill to `#pgMobileClassBar` (`[data-pg-filter="Rogue"].active { color: var(--c-rogue); border-color: var(--c-rogue); }`) and single-column display rule `table.pg-matrix[data-pg-col="Rogue"] ...`.
- **Hybrid Population Logic (`js/grid.js`):**
  - Renders stages from `DATA.progressionGrid.stages` (~19 stages from Pre-Boss through Endgame / Boss Rush, matching `spec/03-bosses-and-progression.md`).
  - For each `(stage, col)` cell: places `stage.curated[col]` items FIRST (exact optimal Vanilla + Calamity picks), then appends remaining items from `stage.rarityRange` (deduplicated, sorted by DMG/DEF) behind the `+N` tile expander! This preserves the familiar tile grid & quick-detail slide-over drawer while guaranteeing 100% meta-accurate Calamity class setups!

### 6.4 2-Tier Sidebar, Home Hub, Reference Switcher & Spotlight Operators

1. **2-Tier Sidebar (`Items | Encyclopedia | Reference`):** Preserved 1:1 from `terraria-dex`.
2. **Reference Switcher & `REFERENCE_PAGES` (`10` pages total):**
   - **7 Upgraded Vanilla+Calamity Pages:**
     1. `#ref=shimmer` — Shimmer Encyclopedia & Permanent Upgrades (adds Calamity transmutations & Calamity permanent HP/Mana/Rage/Adrenaline/Onion upgrades)
     2. `#ref=housing` — Housing, Happiness & Pylons (adds 5 Calamity NPCs & Calamity biome Pylons)
     3. `#ref=alchemy` — Alchemy, Herbs & Blood Orb Brewing (adds Blood Orb recipe lookup table, Alcohols, Wizard Candles, Calamity potions)
     4. `#ref=fishing` — Fishing & Crates (17 pairs = 34 crates, Calamity rods/baits/quest fish)
     5. `#ref=modifiers` — Modifiers, Reforging & Enchantments (adds Rogue pool, Calamity Accessory prefixes, deterministic Reforge Tiers, Brimstone Witch Enchantments & Exhumed table!)
     6. `#ref=mobility` — Wings, Tracers, Hooks & Mounts (adds Calamity Wings/Tracers with `runSpeed` badge, Hooks, Mounts)
     7. `#ref=mechanics` — Core Formulas & Difficulty Modes (adds Defense Damage, Hyperbolic DR `1 - 1/(1+DR)`, Hardmode Ore rework, Vanilla nerfs, Classic/Expert/Master/Revengeance/Death matrix)
   - **3 NEW Calamity-Dedicated Reference Pages:**
     8. `#ref=calamity-modes` — **Revengeance, Death, Rage & Adrenaline** (`icon: "🔥"`, `color: "var(--cal)"`)
     9. `#ref=rogue-stealth` — **Rogue Class, Stealth Strikes & Enchantments** (`icon: "❖"`, `color: "var(--c-rogue)"`)
     10. `#ref=arsenal-abyss` — **Draedon's Arsenal, Codebreaker & Abyss Survival** (`icon: "⚙"`, `color: "var(--r-da)"`)
3. **Home Hub (`renderLanding` in `js/wiki.js`):**
   - Hero stats banner (`8,887 items · 69 bosses · 45 NPCs · 21 events · 535 bestiary · 27 biomes · 265 buffs · 10 guides`).
   - Encyclopedia 6-card grid (with Calamity-iconic sprites like `Supreme Witch, Calamitas` / `Eye of Cthulhu`, `Bandit` / `Guide`, etc.).
   - Reference & Systems 10-card grid (7 upgraded + 3 new Calamity guides).
   - Quick Mod Jump chips (`Calamity-Only Items`, `Modified Vanilla Items`, `Post-Moon Lord Gear`, `Rogue Weapons`) + Items by Category chips.
4. **Spotlight Search Operators (`parseQueryOperators` in `js/store.js` & chips in `index.html` + `js/spotlight.js`):**
   Supports ALL existing `terraria-dex` operators PLUS new Calamity operators:

   | Operator | Aliases / Syntax | Behavior |
   | --- | --- | --- |
   | `@station` / `@"multi word"` | `@cosmic`, `@"draedon's forge"`, `@anvil`, `@bench` | Filters craftable items matching crafting station (existing, expanded station aliases). |
   | `#class` / `class:<val>` | `#melee`, `#ranged`, `#magic`, `#summon`, **`#rogue`**, `class:rogue` | Filters weapons by damage class (`#rogue` and `class:rogue` are exact aliases). |
   | **`mod:<val>`** | `mod:calamity` (`mod:cal`), `mod:vanilla` (`mod:v`), `mod:modified` (`mod:mod`) | Filters any entity by `mod` source! |
   | **`tier:<val>`** | `tier:pre`, `tier:hm`, `tier:postml` (`tier:pml`) | Filters any entity by progression tier (`hm === 0 | 1 | 2`). |
   | `!boss`, `$npc`, `~event` | `!calamitas`, `$bandit`, `~acid` | Direct Boss, Town NPC, or Event scope (existing). |

   Default empty-query Spotlight list shows top Reference Guides + iconic Vanilla/Calamity items (`Exoblade`, `Zenith`, `Murasama`, `Auric Tesla Royal Helm`, `Scarlet Devil`, `Miracle Matter`) + key bosses (`Supreme Witch, Calamitas`, `Exo Mechs`, `The Devourer of Gods`, `Moon Lord`).

---

### 6.5 Exhaustive File-by-File Modification Matrix

Every single frontend file and the exact functions/constants to clone & extend:

| File | Action | Exact Symbols, Constants & Functions to Update / Add |
| --- | --- | --- |
| **`index.html`** | Extend | Title/OG URL (`steveharianto.github.io/calamity-dex/`), dual `<link rel="preconnect">` (both wikis), crimson-gold SVG favicon, brand `CalamityDex`, add `#modFilters` + `#clsFilters` + `Post-ML` button in `#progFilters`, add `Rogue` `<th>` (`pg-col-rogue`) to `.pg-matrix`, add `<span class="leg-item"><span class="leg-line exhume"></span>Exhume</span>` to `.graph-legend`, add `Rogue` / `mod:calamity` / `tier:postml` Spotlight `.op-chip` buttons, load `data/calamity-data.js`. |
| **`css/base.css`** | Extend | Add `--cal*`, `--mod-v*`, `--postml*`, `--c-rogue`, overwrite `--r-12`/`--r-13`, add `--r-14..--r-18`, `--r-da`, `@keyframes exo-rarity`, `@keyframes custom-rarity-cycle`, `.r-12..r-18`, `.r-da`, `.r-custom-cycle`. |
| **`css/wiki.css`** | Extend | Add `.mod-pill.cal`, `.mod-pill.modified`, `.tag-badge.postml`, `.tag-badge.dedicated`, `.cls-pill.rogue`, `.cal-diff-card`, `.cal-diff-table`, `.vanilla-rec-details`, `.exhume-card`, `.helmet-bonus-grid`, `.abyss-layer-card`, `.enchant-table`, update `.mod-bis-grid.bis-6` -> `.mod-bis-grid.bis-7`, `#modFilters` / `#clsFilters` responsive rules. |
| **`css/grid.css`** | Extend | Bump desktop `table.pg-matrix` `min-width` to `1220px`, add `.pg-col-rogue`, `.pg-phase-row`, mobile `.pg-cls-pill[data-pg-filter="Rogue"]` and `table.pg-matrix[data-pg-col="Rogue"]` selector rules. |
| **`css/graph.css`** | Extend | Add `.wire-path.exhume` / `.node-card.exhume` (crimson-violet dashed line for Exhume), `.leg-line.exhume`, `.rec-tab.cal` subtle Calamity dot indicator. |
| **`css/spotlight.css`** | Extend | Add `.op-chip.rogue code { color: var(--c-rogue); }` and `.op-chip.cal code { color: var(--cal); }`. |
| **`js/store.js`** | Extend | Read `window.CALAMITY_DATA`, expose `window.CalamityDex`. Add `ENCHANTMENTS`, `REFORGE_TIERS`, `PROGRESSION_GRID`, and shared **`GUIDE_IDS`** Set (`shimmer`, `housing`, `alchemy`, `fishing`, `mechanics`, `calamity-modes`, `rogue-stealth`, `arsenal-abyss`). Extend `PG_COLS` (insert `"Rogue"`). Keep `STATION_TO_ITEMS` strictly for equivalent aliases (`Heavy Work Bench -> ["Heavy Assembler"]`, `Altar of the Accursed (Exhume) -> ["Altar of the Accursed"]`, 7 Calamity stations) and add a **separate `STATION_SUBSUMES` map** (`Draedon's Forge`, `Cosmic Anvil`) so Pre-HM/HM recipe pills & `Crafted at This Bench` are never polluted! Extend `SECTION_SUBFILTERS` (`Post-ML`, `Mini-Boss`, `Hidden`, `Alcohols`, `Candles`), `REFERENCE_PAGES` (10 pages), `ICONIC_ITEMS`, `KEY_BOSSES`. Extend `state` with `modFilter: "all"`, `clsFilter: "all"`, `prog` supporting `"postml"`. Index `item.aliases` into `searchMeta.extraLower`. Fix `watchlist` sanitizer to allow `ref:` keys and use `calamitydex_watchlist` / `cd_recent_queries`. Update `raritySortRank` (`12..18`, `"da" -> 11.2`). Add `exhumeRecipes(item)`, exclude `r.exhume` from `standardRecipes(item)`, upgrade `pickPrimaryRecipe` (deprioritize Blood Orb when standard exists; fall back to `exhumeRecipes(item)[0]` for the 5 Exhumed-only weapons), upgrade `buildCraftingTree` (`depth >= 16`, `maxNodes = 800`), export memoized O(V+E) **`getBaseMaterials(name, qty)`**, upgrade `parseQueryOperators` (`mod:`, `tier:`, `class:`, `#rogue`), apply `parsed.mod` & `parsed.tier` across both items & all 6 Encyclopedia types in `queryItemsAndBosses`, make `searchModifiers`/`searchMobility`/`searchGuides` skip queries containing `mod:`/`tier:`/`class:`, update `getBestModifierForItem` (add Rogue -> `Flawless`, keep `st.cls === "Melee"` working for `st.trueMelee`), update `searchGuides` (add 3 new guides). |
| **`js/ui.js`** | Extend | Switch `TD` -> `CD` (`window.CalamityDex`). Extend `RARITY_HEX`, `rarityClass(r)`, `rarityHex(r, customColor)` (raise clamp to `18` + `"da"`), add `rarityStyleAttr(item)`. Implement dual-host `spriteUrl(img, imgSrc)`, `demoUrl(demo, demoSrc)`, `wikiUrl(entry, target)`, 4-stage `window.__cdImgErr`, dual-host `window.__cdDemoErr` (reads `data-demo-src`), and update `openDemoModal(itemName, demoFile, demoSrc)` to call `demoUrl`. Update `spriteHtml` to pass `resolvedObj.imgSrc` & `data-alt-src`. Add `modBadgeHtml(entry)` & `progBadgeHtml(hm)`. Update `saveWatchlist` key to `calamitydex_watchlist`. |
| **`js/graph.js`** | Extend | Add ancestor-`Set` cycle prevention, `curDepth <= 5`, `MAX_EXPANDED_NODES = 80`, incremental `rightLimit` (`+40` paging instead of boolean expand-all), `exhume` edge styling, default focus `"Exoblade"` (or `"Zenith"`). |
| **`js/grid.js`** | Extend | Consume `DATA.progressionGrid.stages` (hybrid `curated` + `rarityRange` fallback), render 7 gear columns incl. `Rogue`, add Phase group headers + `All / Calamity Only` toggle in `.pg-topbar`, add `Rogue` pill to mobile bar, display Calamity/Mod badges in quick-detail drawer. |
| **`js/spotlight.js`** | Extend | Replace all hardcoded 5-guide checks (L161/352/654) with `CD.GUIDE_IDS.has(...)`, update default empty-state guides (10 pages) & iconic Calamity+Vanilla picks, handle `mod:`/`tier:`/`class:` operator chips, show `CAL`/`MOD` pills and Rogue stat chips in rows & split preview, route new guide IDs (`calamity-modes`, `rogue-stealth`, `arsenal-abyss`). |
| **`js/guides.js`** | Extend | Extend `GUIDE_META` with 3 new guides (`calamity-modes`, `rogue-stealth`, `arsenal-abyss`) and dual wiki links. Upgrade `renderShimmerGuide`, `renderHousingGuide`, `renderAlchemyGuide` (add Blood Orb searchable table + Alcohols + Candles), `renderMechanicsGuide` (add Calamity Defense Damage, Hyperbolic DR, Hardmode Ore rework, Revengeance/Death columns). Add `renderCalamityModesGuide`, `renderRogueStealthGuide`, `renderArsenalAbyssGuide`. |
| **`js/wiki.js`** | Extend | Replace hardcoded 5-guide check (L450) with `CD.GUIDE_IDS.has(...)`. Bind `#modFilters` & `#clsFilters` + `postml` prog pill. Add `renderCalamityChanges(item)` & collapsible Vanilla original recipe block. In `renderItemOverview`, emit `data-demo-src` on `.demo-frame` and pass it to `openDemoModal(name, demo, demoSrc)`. In `renderRecipesBlock`, replace eager `buildCraftingTree` for `hasNested` with O(k) `primaryRec.ings.some(([n]) => !!pickPrimaryRecipe(resolveItemByName(n)))`, use `CD.getBaseMaterials` on the `"base"` tab, and render crimson-violet **`Exhume`** cards via `exhumeRecipes(item)`. Render `STATION_SUBSUMES` callout on `Draedon's Forge`/`Cosmic Anvil` detail pages. Extend `renderHeroStats` (`trueMelee` badge, `stealth`, `charge`, `pickReq`, `dedicated`). Extend `renderEffectsAndSet` with multi-helmet `helmetBonuses[]` & `stealthCap` display. Extend `renderBossDetail` (`bcValue`, `dr`, `resistances`, `enrage`, `nonConsumableSummon`, `loreItem`, `unlocks[]`, Revengeance/Death HP, `calOverrides`, unified **44-boss** `MAIN_BOSS_CHAIN`). Extend `renderNpcDetail` (`calShopAdditions`), `renderEventDetail` (multi-tier Acid Rain & Boss Rush), `renderBiomeDetail` (Abyss 4 layers, 6 Arsenal Labs, 11 Shrines), `renderBuffDetail` (`element`, `calOverrides`), `renderModifiersPage` (`.bis-7` grid + Rogue pool + 6-tier Reforge Tiers + 5 Tinkerer Vouchers + 12 Brimstone Witch Enchantments), `renderMobilityPage` (Tracers `runSpeed` badge), `renderFishingHub` (dynamic `${cratePairs.length * 2} (${cratePairs.length} pairs)` = 34/17 + 9 `fishingAccessories`), `updateNavUi` (dual Vanilla + Calamity wiki links), and `renderLanding` (CalamityDex Home Hub). |
| **`js/main.js`** | Extend | Update `DEFAULT_TITLE` (`CalamityDex — Vanilla Terraria & Calamity Mod Wiki`), replace hardcoded `#ref=` guide regex (L183) with `CD.GUIDE_IDS.has(...)`, default graph item `"Exoblade"`, total badge counts (`8,887 items · 69 bosses · 45 NPCs`). |

---

## 7. Open Interfaces & Cross-Spec Dependencies

This architecture spec locks all technical contracts consumed by specs `02`–`06`:
- **`02-items-stations-and-vanilla-changes.md`** supplies the exact curated lists for `CALAMITY_STATION_ALIASES`, `STATION_TO_ITEMS`, `STATION_SUBSUMES`, `VANILLA_STAT_OVERRIDES`, Calamity `armorSets`, Permanent Upgrades, `mobility`, and source-less fallback rules (`enrich_calamity.py`).
- **`03-bosses-and-progression.md`** supplies all 69 ordered `DATA.bosses` entries (34 vanilla + 26 main Calamity + 4 hidden + 5 official mini-bosses, with `bcValue`, `dr`, `resistances`, `enrage`, `loreItem`, `unlocks`, Vanilla boss `calOverrides`) and the exact 5-class curated `DATA.progressionGrid.stages` table (19 stages × 7 item columns).
- **`04-world-npcs-events-bestiary.md`** supplies the 5 Calamity Town NPCs + `Town Piggy` + Vanilla NPC `calShopAdditions`, `Acid Rain`/`Boss Rush` + Vanilla event `calOverrides`, Calamity Biomes/Abyss/6 Arsenal Labs/11 Shrines, 4 Calamity crate pairs + 9 `fishingAccessories`, and Calamity Bestiary/rare Mini-Boss data.
- **`05-mechanics-buffs-modifiers-guides.md`** supplies Rogue & Calamity Accessory modifiers, 6-tier `reforgeTiers` + 5 Tinkerer Vouchers, 12 Brimstone Witch `enchantments`, Calamity `buffs`/`debuffs`/`alcohols`/`candles` + Vanilla debuff `calOverrides`, and the structured content for all 7 `DATA.guides` entries.
