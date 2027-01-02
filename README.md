# CalamityDex

A fast, pure-static reference wiki uniting **Vanilla Terraria `1.4.4.9`** and **Calamity Mod `v2.2.4`** (*"Maintenance's Harbinger"*) — covering **8,143 items** (`5,406` Vanilla/Modified [`288` modified] + `2,737` Calamity across 12 canonical categories & 102 unique subcategories), **5,558 recipes**, **70 bosses & mini-bosses**, **46 Town NPCs & Pets**, **23 events**, **32 biomes & structures**, **582 Bestiary entries**, **486 buffs & debuffs**, **100 armor sets**, **104 modifiers**, **1,209 item demos + 16 armor set demos**, **14 reference guides** (incl. **7 zero-build lazy chunks** for full Lore, Draedon's Logs, Bestiary flavor, 36 Boss Guides, Vanilla Balance tables, Cooldown Rack, Config, Secret Seeds, 132 Music OST tracks, and Extended Mobility), a **5-class Progression Grid** (`19` stages × `7` gear columns), and a cycle-safe **Interactive Crafting Graph**.

**Live site:** [steveharianto.github.io/calamity-dex](https://steveharianto.github.io/calamity-dex/)

## Features

- **Unified Vanilla + Calamity Wiki Explorer** — Browse all Vanilla Terraria and Calamity Mod items, bosses, Town NPCs, events, biomes (including the 4-layer Abyss, 6 Arsenal Bio-center Labs, and 11 World Shrines), Bestiary entries, buffs/alcohols/candles, and modifiers in one instant interface.
- **Mod & Tier Filtering** — Filter by source (`All` / `Vanilla` / `Calamity` / `Modified`), progression (`Pre-HM` / `Hardmode` / `Post-ML`), and weapon class (`Melee` / `Ranged` / `Magic` / `Summon` / `Rogue`). Modified Vanilla items display active Calamity values alongside a **Calamity Mod Changes (vs. Vanilla)** diff card and collapsible original Vanilla recipe.
- **Spotlight Search (`Ctrl+K` or `/`)** — Keyboard-first instant search with split preview (`→`), recent queries, legacy v2.0→v2.2.4 alias resolution, and operators:
  - `@anvil`, `@"draedon's forge"`, `@cosmic` — filter by crafting station
  - `#melee`, `#ranged`, `#magic`, `#summon`, `#rogue` (or `class:rogue`) — filter by damage class
  - `mod:calamity`, `mod:vanilla`, `mod:modified` — filter by mod source
  - `tier:pre`, `tier:hm`, `tier:postml` — filter by progression tier
  - `!calamitas`, `$bandit`, `~acid` — jump directly to Bosses, Town NPCs, or Events
- **Interactive 3-Column SVG Crafting Graph** — Cycle-safe, depth-16 crafting tree viewer supporting deep Calamity endgame trees (`Exoblade`, `Ark of the Cosmos`, `Miracle Matter`, `Zenith`), Shimmer and Brimstone Witch `Exhume` edges, O(V+E) Base Materials rollup, and paged `Used in` outputs.
- **5-Class Progression Grid** — 19 boss-gate stages (`Pre-Boss` → `Endgame / Boss Rush`) × 7 gear columns (`Melee`, `Ranged`, `Magic`, `Summon`, `Rogue`, `Armor`, `Accessories`) with hybrid curated `ClassSetups` + rarity fill, phase dividers, and slide-over quick detail drawer.
- **14 Reference Guides** — Shimmer & Permanent Upgrades, Housing & Pylons, Alchemy & Blood Orbs, Fishing & Crates (`17` crate pairs / `34` crates, `9` fishing accessories, `49` quest fish), Modifiers / 6-Tier Reforging / `5` Tinkerer Vouchers / `12` Enchantments + `5` Exhume, Wings / Tracers / Hooks / Mounts / Minecarts / Dashes / Boots, Core Formulas & Difficulty Modes, Revengeance / Death / Rage & Adrenaline, Rogue Stealth & Calculator, Draedon's Arsenal & Abyss Survival, **Vanilla Changes** (316 Weapon Balance, 93 Tool Balance, 71 Drops, 102 Shimmer Exceptions, 84 Enemy DR), **Combat & Cooldowns** (64 Cooldown Rack, Dodge, Death Prevention, Lifesteal, Pierce Resist, Aggro, Rarity & HUD), **Config, Seeds & OST** (77 Config, FTW/GFB, 132 OST tracks, 18 Keybinds, World Gen, 184 Dedicated, 19 Mods, 90 Mod Calls), and **Lore & Messages** (54 Lore texts, 5 Draedon's Logs, 265 Status Messages).
- **Pure Static, Zero Build Step** — Vanilla HTML, CSS, and JavaScript. Works directly on GitHub Pages or locally via `index.html`.

## Keyboard Shortcuts

| Shortcut                     | Action                                     |
| ---------------------------- | ------------------------------------------ |
| `Ctrl+K` or `/`              | Open Spotlight Search                      |
| `↑` / `↓`                    | Navigate results (Spotlight or Wiki list)  |
| `→` (in Spotlight)           | Open split preview panel                   |
| `Tab` (in Spotlight preview) | Cycle clickable ingredient / output chips  |
| `Enter`                      | Open selected entry                        |
| `Alt+←`                      | Navigate back in Wiki history              |
| `Esc`                        | Clear query or close active modal / drawer |

## Project Structure

```text
calamity-dex/
├── index.html                        # Zero-build SPA shell
├── .nojekyll                         # Disables Jekyll on GitHub Pages
├── css/
│   ├── base.css                      # Theme tokens, Calamity accents, Rogue & rarities 12..18 + da
│   ├── wiki.css                      # Wiki explorer, mod/tier/class filters, Vanilla-Diff cards
│   ├── spotlight.css                 # Spotlight search modal & operator chips
│   ├── graph.css                     # SVG crafting graph + Exhume edge styles
│   └── grid.css                      # 5-class Progression Grid & mobile Rogue view
├── js/
│   ├── store.js                      # window.CalamityDex: O(1) indexes, recipe & query engine
│   ├── ui.js                         # Dual-CDN sprite/demo/wiki URLs, tooltips & watchlist
│   ├── graph.js                      # Cycle-safe 3-column SVG crafting graph controller
│   ├── grid.js                       # 19-stage × 7-col Progression Grid & slide-over drawer
│   ├── spotlight.js                  # Spotlight overlay search & keyboard navigation
│   ├── guides.js                     # Reference guide renderers + Stealth calc & checklist
│   ├── wiki.js                       # Wiki list, Home Hub & all entity detail renderers
│   └── main.js                       # View router, hash deep-links & global shortcuts
├── data/
│   ├── calamity-data.js              # Pre-merged Vanilla 1.4.4.9 + Calamity v2.2.4 dataset
│   ├── calamity-id-map.json          # Stable Calamity item ID registry (>= 10000)
│   ├── demo-files.json               # Dual-host verified demo animation filenames
│   └── enemies.json                  # Merged Vanilla + Calamity Bestiary JSON
└── scripts/
    ├── import_vanilla_baseline.py    # Step 1: Import Vanilla 1.4.4.9 baseline
    ├── scrape_calamity.py            # Step 2: Scrape calamitymod.wiki.gg MediaWiki/Cargo API
    ├── scrape_calamity_enemies.py    # Step 3: Build Calamity Bestiary entries
    ├── merge_vanilla_and_calamity.py # Step 4: Deterministic merge, IDs & Vanilla overrides
    ├── enrich_calamity.py            # Step 5: Inject curated v2.2.4 modules, classify & prune stubs
    ├── classify_items.py             # 24-step deterministic taxonomy classifier (12 cats / 102 subs)
    ├── apply_calamity_demos.js       # Step 6: Match Vanilla & Calamity demo animations
    ├── verify_calamity_data.js       # Step 7: Zero-tolerance integrity & CDN validator
    └── data_modules/                 # Curated v2.2.4 structured Python data modules
```

## Local Development

Open `index.html` directly in a browser, or run a local static HTTP server:

```bash
python -m http.server 8765
```

Then visit `http://localhost:8765/`.

### Rebuilding Data

```bash
python scripts/import_vanilla_baseline.py
python scripts/scrape_calamity.py --cache
python scripts/scrape_calamity_enemies.py --cache
python scripts/merge_vanilla_and_calamity.py
python scripts/enrich_calamity.py
node scripts/apply_calamity_demos.js
node scripts/verify_calamity_data.js --check-images
```

## Data Attribution

Game data, formulas, and sprites are sourced from the [Official Terraria Wiki (terraria.wiki.gg)](https://terraria.wiki.gg/) and the [Official Calamity Mod Wiki (calamitymod.wiki.gg)](https://calamitymod.wiki.gg/). Terraria is a registered trademark of Re-Logic; Calamity Mod is developed by the Calamity Mod Team.
