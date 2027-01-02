/* CalamityDex — Player Guides & Calamity Systems Reference
 * Renders Shimmer & Upgrades, Housing & Pylons, Alchemy & Blood Orbs,
 * Fishing delegation, Mechanics & DR Calculator, Revengeance/Death/Rage/Adrenaline,
 * Rogue Stealth Calculator & Enchantments, and Draedon's Arsenal / Abyss /
 * Persistent 28-Item Permanent Upgrades Checklist.
 */
(() => {
  "use strict";

  const CD = window.CalamityDex;
  if (!CD) return;

  const {
    ITEMS = [],
    GUIDES = {},
    REFERENCE_PAGES = [],
    REFERENCE_GROUPS = [],
    ENCHANTMENTS = {},
    ARMOR_SETS = {},
    byName = new Map(),
    el = {},
    esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])),
    highlightNumbersHtml = (s) => esc(s),
    spriteHtml = () => "",
    rarityClass = () => "",
    rarityStyleAttr = () => "",
    resolveItemByName = (n) => byName.get(n),
    modBadgeHtml = () => "",
  } = CD;

  const PERM_STORAGE_KEY = "cd_perm_upgrades";

  const DEFAULT_REFERENCE_PAGES = [
    { id: "shimmer", short: "Shimmer & Upgrades", icon: "✦", color: "var(--shimmer)" },
    { id: "housing", short: "Housing & Pylons", icon: "⌂", color: "var(--npc)" },
    { id: "alchemy", short: "Alchemy & Blood Orbs", icon: "⚗", color: "var(--buff)" },
    { id: "fishing", short: "Fishing & Crates", icon: "🎣", color: "var(--biome)" },
    { id: "modifiers", short: "Modifiers & Enchants", icon: "⚒", color: "var(--accent)" },
    { id: "mobility", short: "Wings, Tracers & Mounts", icon: "🪽", color: "var(--biome)" },
    { id: "mechanics", short: "Formulas, DR & Nerfs", icon: "∑", color: "var(--accent)" },
    { id: "calamity-modes", short: "Rage & Adrenaline", icon: "⚡", color: "var(--cal, #ef4444)" },
    { id: "rogue-stealth", short: "Rogue & Stealth", icon: "🗡", color: "var(--c-rogue, #f472b6)" },
    { id: "tier-list", short: "Weapon Tier List", icon: "🏆", color: "var(--gold)" },
    { id: "arsenal-abyss", short: "Labs, Abyss & Upgrades", icon: "⬡", color: "var(--r-12, #00ffc8)" },
    { id: "vanilla-changes", short: "Vanilla Changes", icon: "⚖", color: "var(--gold)" },
    { id: "combat-mechanics", short: "Combat & Cooldowns", icon: "🛡", color: "var(--cal, #ef4444)" },
    { id: "wiki-encyclopedia", short: "Config, Seeds & OST", icon: "♪", color: "var(--accent)" },
    { id: "lore-archive", short: "Lore & Messages", icon: "📜", color: "var(--r-14, #a78bfa)" },
  ];

  const GUIDE_META = {
    shimmer: {
      id: "shimmer",
      title: "Shimmer Encyclopedia & Transmutations",
      short: "Shimmer & Upgrades",
      icon: "✦",
      color: "var(--shimmer)",
      heroItem: "Bottomless Shimmer Bucket",
      wikiUrl: "https://calamitymod.wiki.gg/wiki/Shimmer",
      sub: "23-ore downgrade ladder, Calamity transmutations, post-SCal/Exo locks & decrafting",
    },
    housing: {
      id: "housing",
      title: "Housing, Happiness & 12-Pylon Network",
      short: "Housing & Pylons",
      icon: "⌂",
      color: "var(--npc)",
      heroItem: "Crags Pylon",
      wikiUrl: "https://calamitymod.wiki.gg/wiki/Town_NPCs",
      sub: "5 Calamity Town NPCs, Town Piggy, 4 Calamity Pylons (Crags = 0 NPCs) & progression buffs",
    },
    alchemy: {
      id: "alchemy",
      title: "Alchemy, Blood Orbs, Alcohols & Candles",
      short: "Alchemy & Blood Orbs",
      icon: "⚗",
      color: "var(--buff)",
      heroItem: "Blood Orb",
      wikiUrl: "https://calamitymod.wiki.gg/wiki/Potions",
      sub: "Blood Orb Alchemy Table brewing, 3 Rogue-friendly Flasks, 23 Keg Alcohols & 4 Wizard Candles",
    },
    fishing: {
      id: "fishing",
      title: "Fishing & Crates",
      short: "Fishing & Crates",
      icon: "🎣",
      color: "var(--biome)",
      heroItem: "Golden Fishing Rod",
      wikiUrl: "https://calamitymod.wiki.gg/wiki/Fishing",
      sub: "Fishing Power formula, 17 crate pairs (34 crates), 9 fishing accessories & 49 quest fish",
    },
    mechanics: {
      id: "mechanics",
      title: "Core Formulas, Hyperbolic DR & Calamity Reworks",
      short: "Formulas, DR & Nerfs",
      icon: "∑",
      color: "var(--accent)",
      heroItem: "Celestial Shell",
      wikiUrl: "https://calamitymod.wiki.gg/wiki/Damage_reduction",
      sub: "Hyperbolic DR calculator, Defense Damage floors, Mana Regen, HM Ore rework, Nurse ×5 & QoL",
    },
    "calamity-modes": {
      id: "calamity-modes",
      title: "Revengeance, Death, Rage & Adrenaline",
      short: "Rage & Adrenaline",
      icon: "⚡",
      color: "var(--cal, #ef4444)",
      heroItem: "Shattered Community",
      wikiUrl: "https://calamitymod.wiki.gg/wiki/Revengeance_Mode",
      sub: "Expert-only Revengeance, Master-only Death, Legendary Malice indicator, Rage (9s→12s) & Adrenaline (2.5×→3.1×)",
    },
    "rogue-stealth": {
      id: "rogue-stealth",
      title: "Rogue Class, Stealth Strikes & Enchantments",
      short: "Rogue & Stealth",
      icon: "🗡",
      color: "var(--c-rogue, #f472b6)",
      heroItem: "Eclipse Mirror",
      wikiUrl: "https://calamitymod.wiki.gg/wiki/Stealth",
      sub: "Live Stealth Strike calculator, standing/moving regen, armor caps, threshold gear & Brimstone Enchantments",
    },
    "arsenal-abyss": {
      id: "arsenal-abyss",
      title: "Draedon's Arsenal, Codebreaker & Abyss Survival",
      short: "Labs, Abyss & Upgrades",
      icon: "⬡",
      color: "var(--r-12, #00ffc8)",
      heroItem: "The Codebreaker",
      wikiUrl: "https://calamitymod.wiki.gg/wiki/Arsenal_Labs",
      sub: "6 Bio-center Labs (8,200 Power Cells), 4-layer Abyss survival & persistent 28-item Upgrades checklist",
    },
  };

  const DEFAULT_REFERENCE_GROUPS = [
    { id: "combat", label: "Combat & Mechanics", ids: ["tier-list", "calamity-modes", "rogue-stealth", "modifiers", "mechanics"] },
    { id: "world", label: "World & Progression", ids: ["arsenal-abyss", "housing", "shimmer"] },
    { id: "gear", label: "Gear, Brewing & Fishing", ids: ["mobility", "alchemy", "fishing"] },
  ];

  function getRefPages() {
    return Array.isArray(REFERENCE_PAGES) && REFERENCE_PAGES.length ? REFERENCE_PAGES : DEFAULT_REFERENCE_PAGES;
  }

  function renderRefSwitcherHtml(activeId) {
    const pages = getRefPages();
    if (!pages.length) return "";
    const byId = new Map(pages.map((p) => [p.id, p]));
    const groups = Array.isArray(REFERENCE_GROUPS) && REFERENCE_GROUPS.length ? REFERENCE_GROUPS : DEFAULT_REFERENCE_GROUPS;
    const used = new Set();
    const clusterHtml = groups
      .map((grp) => {
        const items = (grp.ids || []).map((id) => byId.get(id)).filter(Boolean);
        if (!items.length) return "";
        items.forEach((it) => used.add(it.id));
        return `
          <div class="ref-cluster-group">
            <span class="ref-cluster-hdr">${esc(grp.label)}</span>
            <div class="ref-cluster-pills">
              ${items
                .map(
                  (p) =>
                    `<button type="button" class="ref-switch-pill${p.id === activeId ? " active" : ""}" data-ref-switch="${esc(p.id)}" style="--ref-clr:${esc(p.color || "var(--accent)")};"><span aria-hidden="true">${esc(p.icon || "•")}</span><span>${esc(p.short || p.id)}</span></button>`
                )
                .join("")}
            </div>
          </div>`;
      })
      .join("");
    const extras = pages.filter((p) => !used.has(p.id));
    const extrasHtml = extras.length
      ? `<div class="ref-cluster-group"><span class="ref-cluster-hdr">More Guides</span><div class="ref-cluster-pills">${extras
          .map(
            (p) =>
              `<button type="button" class="ref-switch-pill${p.id === activeId ? " active" : ""}" data-ref-switch="${esc(p.id)}" style="--ref-clr:${esc(p.color || "var(--accent)")};"><span aria-hidden="true">${esc(p.icon || "•")}</span><span>${esc(p.short || p.id)}</span></button>`
          )
          .join("")}</div></div>`
      : "";
    return `
      <nav class="ref-switcher" aria-label="Reference &amp; Systems pages">
        ${clusterHtml}${extrasHtml}
      </nav>
    `;
  }

  function getItem(name) {
    if (!name) return null;
    return resolveItemByName(name) || byName.get(name) || null;
  }

  function itemChipHtml(name, opts = {}) {
    const it = getItem(name);
    if (!it) return `<span class="ov-inline-chip">${esc(name)}${opts.qty && opts.qty > 1 ? ` ×${opts.qty}` : ""}</span>`;
    const sub = opts.qty && opts.qty > 1 ? ` ×${opts.qty}` : "";
    const style = typeof rarityStyleAttr === "function" ? rarityStyleAttr(it) : "";
    return `<button type="button" class="ov-inline-chip" data-open="${esc(it.name)}"><span class="sprite-box" style="width:18px;height:18px;">${spriteHtml(it)}</span><span class="${rarityClass(it.r)}"${style ? ` style="${esc(style)}"` : ""}>${esc(it.name)}${sub}</span></button>`;
  }

  function modPillMini(mod) {
    if (mod === "calamity") return `<span class="mod-pill cal">CAL</span>`;
    if (mod === "modified") return `<span class="mod-pill modified">MOD</span>`;
    if (mod === "vanilla") return `<span class="mod-pill vanilla">VAN</span>`;
    return "";
  }

  function renderHero(meta, badgesHtml, statsHtml) {
    const heroIt = getItem(meta.heroItem);
    const sprite = heroIt
      ? spriteHtml(heroIt, meta.title, true)
      : `<span style="font-size:26px;color:${meta.color};">${esc(meta.icon)}</span>`;
    const wikiLink = meta.wikiUrl
      ? `<a class="tag-badge" href="${esc(meta.wikiUrl)}" target="_blank" rel="noopener noreferrer" style="text-decoration:none;align-self:center;">Wiki ↗</a>`
      : "";
    return `
      <div class="hero">
        <div class="hero-sprite">${sprite}</div>
        <div class="hero-info">
          <div class="hero-title-row">
            <h1 class="hero-name" style="color:${meta.color};">${esc(meta.title)}</h1>
            ${badgesHtml || ""}
          </div>
          ${meta.sub ? `<div class="overview-lead" style="margin:4px 0 8px;">${esc(meta.sub)}</div>` : ""}
          ${statsHtml || wikiLink ? `<div class="hero-stats">${statsHtml || ""}${wikiLink}</div>` : ""}
        </div>
      </div>
    `;
  }

  function bindJumpChips() {
    if (!el.detailBody) return;
    el.detailBody.querySelectorAll("[data-jump-sec]").forEach((btn) => {
      if (btn.dataset.jumpBound) return;
      btn.dataset.jumpBound = "1";
      btn.addEventListener("click", () => {
        const target = document.getElementById(btn.dataset.jumpSec);
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
        const focusId = btn.dataset.focusId;
        if (focusId) {
          const inp = document.getElementById(focusId);
          if (inp) setTimeout(() => inp.focus(), 180);
        }
      });
    });
  }

  function fmtNum(n, digits = 2) {
    if (!Number.isFinite(n)) return "0";
    return n.toFixed(digits).replace(/\.?0+$/, "");
  }

  /* =====================================================================
   * 1. SHIMMER ENCYCLOPEDIA (23-ore ladder, Calamity transmutations, locks)
   * ===================================================================== */
  function renderShimmerGuide(opts = {}) {
    const g = GUIDES.shimmer || {};
    const upgrades = g.permanentUpgrades || [];
    const ladder23 = g.oreLadder23 || g.oreLadder || [];
    const calTrans = g.calamityTransmutations || [];
    const loops = g.swapLoops || [];
    const locks = g.progressionLocks || [];
    const decraftEx = g.decraftExceptions || [];
    const rules = g.rules || [];

    const shimmerEntries = [];
    for (const it of ITEMS) {
      for (const r of it.rec || []) {
        if (!r.sh) continue;
        shimmerEntries.push({
          output: it,
          amt: r.amt || 1,
          ings: r.ings || [],
        });
      }
    }
    shimmerEntries.sort((a, b) => a.output.name.localeCompare(b.output.name));

    const heroHtml = renderHero(
      GUIDE_META.shimmer,
      '<span class="tag-badge" style="color:var(--shimmer);border-color:rgba(192,132,252,0.45);">Aether Liquid</span><span class="mod-pill cal">v2.2.4</span>',
      `
        <div class="hero-stat"><span class="hero-stat-lbl">Transmutations</span><span class="hero-stat-val" style="color:var(--shimmer);">${shimmerEntries.length}</span></div>
        <div class="hero-stat"><span class="hero-stat-lbl">Ore Ladder</span><span class="hero-stat-val">${ladder23.length} tiers</span></div>
        <div class="hero-stat"><span class="hero-stat-lbl">Calamity Swaps</span><span class="hero-stat-val" style="color:var(--cal,#ef4444);">${calTrans.length}</span></div>
        <div class="hero-stat"><span class="hero-stat-lbl">Debuff</span><button type="button" class="ov-inline-chip" data-buff="Shimmering" style="margin:0;"><span style="color:var(--shimmer);">Shimmering →</span></button></div>
        <button type="button" class="ov-inline-chip" data-biome="Aether (Shimmer)" style="align-self:center;"><span style="color:var(--biome);">Aether Biome →</span></button>
      `
    );

    const jumpBarHtml = `
      <div class="guide-jump-bar">
        <span class="spot-hint-lbl" style="padding-left:0;">Jump to</span>
        <button type="button" class="op-chip" data-jump-sec="shimmerLadderSec">23-Ore Ladder</button>
        <button type="button" class="op-chip" data-jump-sec="shimmerCalTransSec">Calamity Transmutations (${calTrans.length})</button>
        <button type="button" class="op-chip" data-jump-sec="shimmerLocksSec">Locks &amp; Exceptions</button>
        <button type="button" class="op-chip" data-jump-sec="shimmerUpgradesSec">Vanilla Upgrades (${upgrades.length})</button>
        <button type="button" class="op-chip" data-jump-sec="shimmerLoopsSec">Swap Loops</button>
        <button type="button" class="op-chip" data-jump-sec="shimmerTransmutationsSec" data-focus-id="shimmerFilterInput" style="color:var(--shimmer);border-color:rgba(192,132,252,0.45);">All ${shimmerEntries.length} Transmutations ↓</button>
      </div>
    `;

    const ladderHtml = `
      <div class="section" id="shimmerLadderSec">
        <div class="section-head"><span class="section-title">Calamity 23-Ore Downgrade Ladder (Top → Bottom Only)</span></div>
        <div class="card">
          <p class="overview-lead" style="margin-bottom:10px;">
            Tossing any mined ore on the ladder into Shimmer downgrades it one tier (never upgrades). Smelted Bars do not downgrade.
            ${g.oreLadderNote ? `<br><strong style="color:var(--accent);">Note:</strong> ${esc(g.oreLadderNote)}` : ""}
          </p>
          <div class="guide-ladder">
            ${ladder23
              .map(
                (ore, idx) =>
                  `${itemChipHtml(ore)}${idx < ladder23.length - 1 ? '<span class="guide-arrow">→</span>' : ""}`
              )
              .join("")}
          </div>
        </div>
      </div>
    `;

    const calTransHtml = calTrans.length
      ? `
      <div class="section" id="shimmerCalTransSec">
        <div class="section-head"><span class="section-title">Calamity Transmutations, Exhume Reverts &amp; Shimmer Crafting (${calTrans.length})</span></div>
        <div class="card">
          ${g.stationRecipesNote ? `<p class="overview-lead" style="margin-bottom:8px;">${esc(g.stationRecipesNote)}</p>` : ""}
          <div class="table-wrap">
            <table class="data-table guide-table">
              <thead><tr><th>Input / Requirement</th><th>Result</th><th>Type / Lock</th></tr></thead>
              <tbody>
                ${calTrans
                  .map((t) => {
                    const arrow = t.bidirectional ? "⇄" : "→";
                    const kindBadge =
                      t.kind === "proximity"
                        ? `<span class="tag-badge" style="color:var(--shimmer);border-color:rgba(192,132,252,0.45);">Shimmer Station</span>`
                        : t.bidirectional
                          ? `<span class="tag-badge">2-Way Swap</span>`
                          : `<span class="tag-badge">Transmute</span>`;
                    const lockBadge = t.lock ? `<span class="tag-badge postml">${esc(t.lock)}</span>` : "";
                    const noteTxt = t.note ? `<div style="font-size:11px;color:var(--muted);margin-top:2px;">${esc(t.note)}</div>` : "";
                    return `<tr>
                      <td>${itemChipHtml(t.from)}</td>
                      <td><span class="guide-arrow" style="margin-right:6px;">${arrow}</span>${itemChipHtml(t.to)}</td>
                      <td><div style="display:flex;flex-wrap:wrap;gap:4px;align-items:center;">${kindBadge}${lockBadge}</div>${noteTxt}</td>
                    </tr>`;
                  })
                  .join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>`
      : "";

    const locksHtml = `
      <div class="section" id="shimmerLocksSec">
        <div class="section-head"><span class="section-title">Progression Locks, Decraft Exceptions &amp; Exhume Reverts</span></div>
        <div class="guide-formula-grid" style="margin-bottom:10px;">
          <div class="guide-formula-card" style="border-color:rgba(244,114,182,0.35);">
            <div class="guide-formula-title" style="color:var(--postml, #f472b6);">Boss-Gated Shimmer Locks (${locks.length})</div>
            <div class="guide-formula-body">
              <div style="display:flex;flex-direction:column;gap:6px;margin-top:6px;">
                ${locks
                  .map(
                    (lk) => `<div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px;padding:6px 8px;background:rgba(255,255,255,0.03);border-radius:6px;">
                      <strong>${esc(lk.item)}</strong>
                      <span style="color:var(--accent);font-size:12px;">${esc(lk.lock)}</span>
                    </div>`
                  )
                  .join("")}
              </div>
            </div>
          </div>
          <div class="guide-formula-card" style="border-color:rgba(239,68,68,0.35);">
            <div class="guide-formula-title" style="color:var(--cal, #ef4444);">Decrafting Exceptions (${decraftEx.length})</div>
            <div class="guide-formula-body">
              <p style="margin-bottom:8px;color:var(--muted);">These items cannot be decrafted back into ingredients in Shimmer:</p>
              <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;">
                ${decraftEx.map((name) => itemChipHtml(name)).join("")}
              </div>
              ${g.exhumeRevertNote ? `<div class="best-setup-box" style="margin-top:6px;"><strong>Exhume Revert:</strong> ${esc(g.exhumeRevertNote)}</div>` : ""}
            </div>
          </div>
        </div>
      </div>
    `;

    const upgradesHtml = `
      <div class="section" id="shimmerUpgradesSec">
        <div class="section-head">
          <span class="section-title">Vanilla Shimmer &amp; Permanent Upgrades (${upgrades.length})</span>
          <button type="button" class="op-chip" data-ref-switch="arsenal-abyss" style="color:var(--r-12,#00ffc8);">Canonical 28-Item Checklist →</button>
        </div>
        <div class="card">
          <p class="overview-lead" style="margin-bottom:8px;font-size:12px;">Shimmer-obtained Vanilla upgrades are summarized here; track all <strong>28</strong> Vanilla + Calamity Permanent Upgrades persistently in the <button type="button" class="text-btn" data-ref-switch="arsenal-abyss" style="color:var(--r-12,#00ffc8);">Labs, Abyss &amp; Upgrades guide</button>.</p>
          <div class="table-wrap">
            <table class="data-table guide-table">
              <thead><tr><th>Upgrade Item</th><th>How to Obtain</th><th>Permanent Bonus</th><th>Limit</th></tr></thead>
              <tbody>
                ${upgrades
                  .map(
                    (u) => `<tr>
                      <td>${itemChipHtml(u.item)}</td>
                      <td style="color:var(--muted);">${esc(u.source)}</td>
                      <td>${highlightNumbersHtml(u.bonus)}</td>
                      <td><span class="tag-badge">${esc(u.limit)}</span></td>
                    </tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    const loopsHtml = `
      <div class="section" id="shimmerLoopsSec">
        <div class="section-head"><span class="section-title">Accessory Swap Loops &amp; Key Vanilla Upgrades</span></div>
        <div class="guide-loop-grid">
          ${loops
            .map(
              (lp) => `
              <div class="card" style="margin:0;">
                <div class="cond-lbl" style="margin-bottom:8px;color:var(--shimmer);">${esc(lp.title)}</div>
                <div style="display:flex;flex-direction:column;gap:6px;margin-bottom:8px;">
                  ${lp.items
                    .map(
                      (row) => `<div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;">
                        ${row.map((n, idx) => `${itemChipHtml(n)}${idx < row.length - 1 ? '<span class="guide-arrow">⇄</span>' : ""}`).join("")}
                      </div>`
                    )
                    .join("")}
                </div>
                <div style="font-size:12px;color:var(--muted);line-height:1.4;">${esc(lp.note)}</div>
              </div>`
            )
            .join("")}
        </div>
      </div>
    `;

    const rulesHtml = `
      <div class="section" id="shimmerRulesSec">
        <div class="section-head"><span class="section-title">Decrafting Rules, Coin Luck &amp; Liquid Physics</span></div>
        <div class="guide-formula-grid">
          ${rules
            .map(
              (r) => `
              <div class="guide-formula-card">
                <div class="guide-formula-title">${esc(r.title)}</div>
                <div class="guide-formula-body">${highlightNumbersHtml(r.body)}</div>
              </div>`
            )
            .join("")}
        </div>
      </div>
    `;

    const filterText = opts.q || "";
    const renderRows = (q) => {
      const f = q.trim().toLowerCase();
      const shown = f
        ? shimmerEntries.filter(
            (e) =>
              e.output.name.toLowerCase().includes(f) ||
              e.ings.some(([n]) => n.toLowerCase().includes(f))
          )
        : shimmerEntries;
      if (!shown.length) return '<tr><td colspan="3" class="empty-note">No matching Shimmer transmutations.</td></tr>';
      return shown
        .map(
          (e) => `<tr>
            <td>${e.ings.map(([n, qty]) => itemChipHtml(n, { qty })).join(" + ")}</td>
            <td><span class="guide-arrow" style="margin-right:6px;">→</span>${itemChipHtml(e.output.name, { qty: e.amt })}</td>
            <td>${modPillMini(e.output.mod || "vanilla")}</td>
          </tr>`
        )
        .join("");
    };

    const allTableHtml = `
      <div class="section" id="shimmerTransmutationsSec">
        <div class="section-head">
          <span class="section-title">All Shimmer Transmutations (${shimmerEntries.length})</span>
          <div class="used-controls">
            <input type="search" id="shimmerFilterInput" class="used-filter" placeholder="Filter input or output item..." value="${esc(filterText)}">
          </div>
        </div>
        <div class="card">
          <div class="table-wrap">
            <table class="data-table guide-table">
              <thead><tr><th>Throw Into Shimmer</th><th>Transmutes To</th><th>Mod</th></tr></thead>
              <tbody id="shimmerTableBody">${renderRows(filterText)}</tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    el.detailBody.innerHTML =
      renderRefSwitcherHtml("shimmer") +
      heroHtml +
      jumpBarHtml +
      ladderHtml +
      calTransHtml +
      locksHtml +
      upgradesHtml +
      loopsHtml +
      rulesHtml +
      allTableHtml;
    el.detailBody.scrollTop = 0;

    bindJumpChips();
    const inp = document.getElementById("shimmerFilterInput");
    if (inp) {
      inp.addEventListener("input", (e) => {
        const tbody = document.getElementById("shimmerTableBody");
        if (tbody) tbody.innerHTML = renderRows(e.target.value);
      });
    }
  }

  /* =====================================================================
   * 2. HOUSING, HAPPINESS & 12-PYLON NETWORK (5 Cal NPCs + Town Piggy)
   * ===================================================================== */
  function renderHousingGuide() {
    const g = GUIDES.housing || {};
    const houseRules = g.houseRules || [];
    const happy = g.happinessFactors || [];
    const pylonRules = g.pylonRules || [];
    const optimal = g.optimalPylons || [];
    const calNpcs = g.calamityNpcs || [];
    const calPylons = g.calamityPylons || [];
    const npcBuffs = g.npcProgressionBuffs || [];

    const heroHtml = renderHero(
      GUIDE_META.housing,
      '<span class="tag-badge npc">Town &amp; Pylons</span><span class="mod-pill cal">5 NPCs + Piggy</span>',
      `
        <div class="hero-stat"><span class="hero-stat-lbl">House Size</span><span class="hero-stat-val">60 – 749 tiles</span></div>
        <div class="hero-stat"><span class="hero-stat-lbl">Price Range</span><span class="hero-stat-val def">75% – 150%</span></div>
        <div class="hero-stat"><span class="hero-stat-lbl">Calamity Pylons</span><span class="hero-stat-val" style="color:#FF4500;">4 (Crags: 0 NPC!)</span></div>
        <div class="hero-stat"><span class="hero-stat-lbl">Buy Pylon At</span><span class="hero-stat-val">≤ 90% Price</span></div>
      `
    );

    const removedBanner = g.removedNotice
      ? `<div class="cal-diff-card" style="margin-bottom:14px;border-color:rgba(245,158,11,0.45);">
          <div class="cond-lbl" style="color:var(--accent);margin-bottom:4px;">v2.0.5+ Roster Change</div>
          <div style="font-size:13px;color:var(--text);line-height:1.45;">${esc(g.removedNotice)}</div>
        </div>`
      : "";

    const calNpcsHtml = calNpcs.length
      ? `
      <div class="section">
        <div class="section-head"><span class="section-title">Calamity Town NPCs (5) &amp; Town Pet (Town Piggy)</span></div>
        <div class="card">
          <div class="table-wrap">
            <table class="data-table guide-table">
              <thead><tr><th>NPC</th><th>Unlock Requirement</th><th>Biome &amp; Neighbor Prefs</th><th>Key Services</th></tr></thead>
              <tbody>
                ${calNpcs
                  .map(
                    (n) => `<tr>
                      <td><button type="button" class="ov-inline-chip" data-npc="${esc(n.name)}" style="color:var(--npc);">${esc(n.name)}</button></td>
                      <td style="color:var(--accent);">${esc(n.unlock)}</td>
                      <td style="color:var(--muted);">${esc(n.prefs)}</td>
                      <td>${highlightNumbersHtml(n.role)}</td>
                    </tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>`
      : "";

    const calPylonsHtml = calPylons.length
      ? `
      <div class="section">
        <div class="section-head"><span class="section-title">4 Calamity Pylons (Only 100 Biome Tiles Needed!)</span></div>
        <div class="guide-loop-grid">
          ${calPylons
            .map(
              (p) => `
              <div class="card" style="margin:0;border-left:3px solid ${esc(p.color || "var(--biome)")};">
                <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px;margin-bottom:8px;">
                  ${itemChipHtml(p.pylon)}
                  <span class="tag-badge" style="color:${esc(p.color || "var(--text)")};border-color:${esc(p.color || "var(--border)")};">${p.villagersRequired === 0 ? "0 Villagers Needed!" : `${p.villagersRequired} Villagers Req.`}</span>
                </div>
                <div style="margin-bottom:6px;"><button type="button" class="ov-inline-chip" data-biome="${esc(p.biome)}" style="color:var(--biome);">${esc(p.biome)} →</button></div>
                <div style="font-size:12px;color:var(--muted);line-height:1.4;">${highlightNumbersHtml(p.note)}</div>
              </div>`
            )
            .join("")}
        </div>
      </div>`
      : "";

    const npcBuffsHtml = npcBuffs.length
      ? `
      <div class="section">
        <div class="section-head"><span class="section-title">Calamity Town NPC Progression Buffs</span></div>
        <div class="card">
          <div style="display:flex;flex-wrap:wrap;gap:8px;">
            ${npcBuffs
              .map(
                (b) => `<div class="guide-formula-card" style="padding:8px 12px;min-width:165px;flex:1 1 165px;">
                  <div style="font-size:12px;font-weight:700;margin-bottom:2px;">${esc(b.boss)}</div>
                  <div style="font-size:12px;color:var(--muted);"><span style="color:var(--def);">${esc(b.defBonus)} DEF</span> · <span style="color:var(--accent);">${esc(b.dmgBonus)} DMG</span></div>
                </div>`
              )
              .join("")}
          </div>
        </div>
      </div>`
      : "";

    const rulesHtml = `
      <div class="section">
        <div class="section-head"><span class="section-title">Valid House Requirements &amp; Evil Biome Limits</span></div>
        <div class="guide-formula-grid">
          ${houseRules
            .map(
              (r) => `
              <div class="guide-formula-card">
                <div class="guide-formula-title">${esc(r.label)}</div>
                <div class="guide-formula-body">${highlightNumbersHtml(r.val)}</div>
              </div>`
            )
            .join("")}
        </div>
      </div>
    `;

    const happyHtml = `
      <div class="section">
        <div class="section-head"><span class="section-title">Happiness Formula &amp; Crowding Rules</span></div>
        <div class="card">
          <div class="table-wrap">
            <table class="data-table guide-table">
              <thead><tr><th>Factor</th><th>Modifier</th><th>Exact Rule</th></tr></thead>
              <tbody>
                ${happy
                  .map(
                    (h) => `<tr>
                      <td><strong>${esc(h.factor)}</strong></td>
                      <td><span class="stat-chip">${esc(h.impact)}</span></td>
                      <td style="color:var(--muted);">${highlightNumbersHtml(h.detail)}</td>
                    </tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    const optimalCombined = [
      ...optimal.map((row) => ({ ...row, mod: "vanilla" })),
      {
        biome: "Astral Infection",
        pylon: "Astral Pylon",
        npcs: ["Cyborg", "Steampunker"],
        reason: "Overlays underlying vanilla biome — keep 2 friendly NPCs (100 Astral tiles).",
        mod: "calamity",
      },
      {
        biome: "Brimstone Crag",
        pylon: "Crags Pylon",
        npcs: [],
        reason: "UNIQUE: Works permanently with 0 villagers nearby once placed!",
        mod: "calamity",
      },
      {
        biome: "Sulphurous Sea",
        pylon: "Sulphur Pylon",
        npcs: ["Sea King", "Pirate"],
        reason: "Counts as Ocean biome — Sea King & Pirate love Ocean and each other.",
        mod: "calamity",
      },
      {
        biome: "Sunken Sea",
        pylon: "Sunken Pylon",
        npcs: ["Arms Dealer", "Nurse"],
        reason: "Keep room unflooded; Arms Dealer & Nurse love each other for cheap heals.",
        mod: "calamity",
      },
    ];

    const pylonSetupHtml = `
      <div class="section">
        <div class="section-head"><span class="section-title">Pylon Network Rules &amp; Optimal 12-Pylon Setup (Vanilla + Calamity)</span></div>
        <div class="card" style="margin-bottom:10px;">
          <ul class="spawn-list">${pylonRules.map((r) => `<li>${highlightNumbersHtml(r)}</li>`).join("")}</ul>
        </div>
        <div class="card">
          <div class="table-wrap">
            <table class="data-table guide-table">
              <thead><tr><th>Biome</th><th>Pylon</th><th>Recommended Neighbors</th><th>Why It Works</th></tr></thead>
              <tbody>
                ${optimalCombined
                  .map(
                    (row) => `<tr>
                      <td><div style="display:flex;align-items:center;gap:4px;flex-wrap:wrap;"><button type="button" class="ov-inline-chip" data-biome="${esc(row.biome)}" style="color:var(--biome);">${esc(row.biome)}</button>${row.mod === "calamity" ? modPillMini("calamity") : ""}</div></td>
                      <td>${itemChipHtml(row.pylon)}</td>
                      <td>${row.npcs.length ? `<div style="display:flex;flex-wrap:wrap;gap:4px;">${row.npcs.map((n) => `<button type="button" class="ov-inline-chip" data-npc="${esc(n)}" style="color:var(--npc);">${esc(n)}</button>`).join("")}</div>` : `<span class="tag-badge" style="color:#FF4500;border-color:rgba(255,69,0,0.45);">0 NPCs Required</span>`}</td>
                      <td style="color:var(--muted);">${esc(row.reason)}</td>
                    </tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    el.detailBody.innerHTML =
      renderRefSwitcherHtml("housing") +
      heroHtml +
      removedBanner +
      calNpcsHtml +
      calPylonsHtml +
      pylonSetupHtml +
      npcBuffsHtml +
      rulesHtml +
      happyHtml;
    el.detailBody.scrollTop = 0;
  }

  /* =====================================================================
   * 3. ALCHEMY, BLOOD ORBS, FLASKS, 23 KEG ALCOHOLS & 4 WIZARD CANDLES
   * ===================================================================== */
  function renderAlchemyGuide(opts = {}) {
    const g = GUIDES.alchemy || {};
    const herbs = g.herbs || [];
    const farming = g.farmingRules || [];
    const roleGroups = g.potionRoles || [];
    const bloodOrbs = g.bloodOrbs || {};
    const flasks = g.flasks || [];
    const alcohols = g.alcohols || {};
    const candles = g.candles || [];
    let activeTab = opts.tab || "all";

    const heroHtml = renderHero(
      GUIDE_META.alchemy,
      '<span class="tag-badge buff">33% Alchemy Save</span><span class="mod-pill cal">Blood Orbs</span>',
      `
        <div class="hero-stat"><span class="hero-stat-lbl">Herbs</span><span class="hero-stat-val buff">${herbs.length}</span></div>
        <div class="hero-stat"><span class="hero-stat-lbl">Keg Alcohols</span><span class="hero-stat-val">${alcohols.count || (alcohols.list || []).length}</span></div>
        <div class="hero-stat"><span class="hero-stat-lbl">Wizard Candles</span><span class="hero-stat-val">${candles.length} (25g)</span></div>
        <div class="hero-stat"><span class="hero-stat-lbl">Calamity Flasks</span><span class="hero-stat-val" style="color:var(--c-rogue,#f472b6);">${flasks.length} (Rogue OK)</span></div>
      `
    );

    const bloodOrbHtml = `
      <div class="section" id="alchemyBloodOrbsSec">
        <div class="section-head"><span class="section-title">Blood Orb Brewing (Calamity Shortcut)</span></div>
        <div class="cal-diff-card">
          <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:8px;">
            ${itemChipHtml("Blood Orb")}
            <span class="tag-badge" style="color:var(--cal,#ef4444);border-color:rgba(239,68,68,0.45);">${esc(bloodOrbs.station || "Alchemy Table ONLY")}</span>
            ${itemChipHtml("Alchemy Table")}
          </div>
          ${bloodOrbs.highlight ? `<p class="overview-lead" style="margin-bottom:8px;color:var(--text);"><strong>Key Unlock:</strong> ${highlightNumbersHtml(bloodOrbs.highlight)}</p>` : ""}
          ${(bloodOrbs.sources || []).length ? `<ul class="spawn-list" style="margin-bottom:8px;">${bloodOrbs.sources.map((s) => `<li>${highlightNumbersHtml(s)}</li>`).join("")}</ul>` : ""}
          ${bloodOrbs.farmTip ? `<div class="best-setup-box"><strong>500–700 / Night Farm Tip:</strong> ${highlightNumbersHtml(bloodOrbs.farmTip)}</div>` : ""}
        </div>
      </div>
    `;

    const flasksHtml = flasks.length
      ? `
      <div class="section" id="alchemyFlasksSec">
        <div class="section-head"><span class="section-title">3 Calamity Weapon Flasks (Melee, Whips &amp; Rogue!)</span></div>
        <div class="guide-loop-grid">
          ${flasks
            .map(
              (f) => `<div class="card" style="margin:0;border-left:3px solid var(--c-rogue, #f472b6);">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:6px;flex-wrap:wrap;">
                  ${itemChipHtml(f.item)}
                  <span class="cls-pill rogue">Rogue + Melee</span>
                </div>
                <div style="font-size:12px;color:var(--muted);line-height:1.4;">${highlightNumbersHtml(f.note)}</div>
              </div>`
            )
            .join("")}
        </div>
        <p class="overview-lead" style="margin-top:8px;">All 7 vanilla flasks are also extended to work with <strong>Rogue</strong> weapons in Calamity v2.2.4. Flask buffs persist after death and are mutually exclusive with one another.</p>
      </div>`
      : "";

    const alcoholList = alcohols.list || [];
    const alcoholsHtml = alcoholList.length
      ? `
      <div class="section" id="alchemyAlcoholsSec">
        <div class="section-head">
          <span class="section-title">${alcohols.count || alcoholList.length} Keg Alcohols (Max ${alcohols.safeCap || 3} Safe / ${alcohols.malnourishedCap || 5} w/ Malnourished)</span>
          ${itemChipHtml(alcohols.station || "Keg")}
        </div>
        <div class="card">
          ${alcohols.poisoningNote ? `<p class="overview-lead" style="margin-bottom:6px;">${highlightNumbersHtml(alcohols.poisoningNote)}</p>` : ""}
          ${alcohols.renameNote ? `<div class="best-setup-box" style="margin-bottom:10px;"><strong>Rename:</strong> ${esc(alcohols.renameNote)}</div>` : ""}
          <div style="display:flex;flex-wrap:wrap;gap:6px;">
            ${alcoholList.map((name) => itemChipHtml(name)).join("")}
          </div>
        </div>
      </div>`
      : "";

    const candlesHtml = candles.length
      ? `
      <div class="section" id="alchemyCandlesSec">
        <div class="section-head"><span class="section-title">4 Permanent Post-Moon Lord Wizard Candles (Mutually Exclusive)</span></div>
        <div class="card">
          <div class="table-wrap">
            <table class="data-table guide-table">
              <thead><tr><th>Candle</th><th>Buff</th><th>Vendor &amp; Cost</th><th>Permanent Effect</th></tr></thead>
              <tbody>
                ${candles
                  .map(
                    (c) => `<tr>
                      <td>${itemChipHtml(c.item)}</td>
                      <td><button type="button" class="ov-inline-chip" data-buff="${esc(c.buff)}" style="color:var(--buff);">${esc(c.buff)}</button></td>
                      <td style="color:var(--muted);">${esc(c.vendor)} · <strong style="color:var(--accent);">${esc(c.price)}</strong></td>
                      <td>${highlightNumbersHtml(c.effect)}</td>
                    </tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
          ${g.extraCandlesNote ? `<p class="overview-lead" style="margin-top:8px;">${esc(g.extraCandlesNote)}</p>` : ""}
        </div>
      </div>`
      : "";

    const herbsHtml = `
      <div class="section">
        <div class="section-head"><span class="section-title">All 7 Herbs — Bloom Conditions &amp; Planter Boxes</span></div>
        <div class="card">
          <div class="table-wrap">
            <table class="data-table guide-table" id="alchemyHerbsTable">
              <thead><tr><th>Herb</th><th>Natural Soil</th><th>Exact Bloom Trigger</th><th>Seed / Planter Box</th><th class="herb-potions-col">Key Potions</th></tr></thead>
              <tbody>
                ${herbs
                  .map(
                    (h) => `<tr>
                      <td>${itemChipHtml(h.herb)}</td>
                      <td style="color:var(--muted);">${esc(h.soil)}</td>
                      <td><strong>${highlightNumbersHtml(h.bloom)}</strong></td>
                      <td><div style="display:flex;flex-wrap:wrap;gap:4px;">${itemChipHtml(h.seed)}${itemChipHtml(h.planter)}</div></td>
                      <td class="herb-potions-col"><div style="display:flex;flex-wrap:wrap;gap:4px;">${(h.keyPotions || []).map((p) => itemChipHtml(p)).join("")}</div></td>
                    </tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
          ${g.notes ? `<p class="overview-lead" style="margin-top:8px;">${esc(g.notes)}</p>` : ""}
        </div>
      </div>
    `;

    const farmHtml = `
      <div class="section">
        <div class="section-head"><span class="section-title">Herb Farming &amp; Alchemy Table Rules</span></div>
        <div class="guide-formula-grid">
          ${farming
            .map(
              (f) => `
              <div class="guide-formula-card">
                <div class="guide-formula-title" style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">
                  ${itemChipHtml(f.item)}${f.alt ? itemChipHtml(f.alt) : ""}
                </div>
                <div class="guide-formula-body">${highlightNumbersHtml(f.body)}</div>
              </div>`
            )
            .join("")}
        </div>
      </div>
    `;

    const tabs = [
      ["all", "All Roles"],
      ["boss", "Boss Combat"],
      ["explore", "Mining & Explore"],
      ["fishing", "Fishing"],
      ["build", "Building & Farm"],
    ];

    const renderPotions = (tab) => {
      const shown = tab === "all" ? roleGroups : roleGroups.filter((rg) => rg.tab === tab);
      return shown
        .map(
          (rg) => `
          <div class="card" style="margin-bottom:10px;">
            <div class="cond-lbl" style="margin-bottom:8px;color:var(--buff);">${esc(rg.role)} (${(rg.potions || []).length})</div>
            <div class="used-grid">
              ${(rg.potions || [])
                .map((p) => {
                  const it = getItem(p.item);
                  return `
                    <button type="button" class="used-card" data-open="${esc(it ? it.name : p.item)}">
                      <span class="sprite-box">${spriteHtml(it, p.item)}</span>
                      <span class="row-main">
                        <div class="row-title ${it ? rarityClass(it.r) : ""}">${esc(p.item)}</div>
                        <div class="used-meta">${esc(p.note)}</div>
                      </span>
                    </button>`;
                })
                .join("")}
            </div>
          </div>`
        )
        .join("");
    };

    const potionsSectionHtml = `
      <div class="section">
        <div class="section-head"><span class="section-title">Potion-by-Role Loadout Cheat Sheet</span></div>
        <div class="subtabs" id="alchemyRoleTabs" style="margin-bottom:10px;">
          ${tabs
            .map(
              ([id, lbl]) =>
                `<button type="button" class="subtab${activeTab === id ? " active" : ""}" data-alchemy-tab="${id}">${esc(lbl)}</button>`
            )
            .join("")}
        </div>
        <div id="alchemyPotionsBody">${renderPotions(activeTab)}</div>
      </div>
    `;

    // Phase 6: Dynamic Blood Orb Recipes & Calamity Potions catalog
    const bloodOrbItems = ITEMS.filter((it) => (it.rec || []).some((r) => (r.ings || []).some(([n]) => n === "Blood Orb")))
      .sort((a, b) => a.name.localeCompare(b.name));
    const calPotions = ITEMS.filter((it) => it.mod === "calamity" && it.cat === "consumables" && ["cbf", "ubf", "hel", "flk"].includes(it.sub))
      .sort((a, b) => a.name.localeCompare(b.name));
    const bloodOrbTableHtml = `
      <div class="section">
        <div class="section-head"><span class="section-title">Blood Orb Brewable Potions (${bloodOrbItems.length})</span></div>
        <div class="card"><div class="chip-wrap">${bloodOrbItems.map((it) => `<button type="button" class="chip" data-open="${esc(it.name)}">${esc(it.name)}</button>`).join("")}</div></div>
      </div>
      <div class="section">
        <div class="section-head"><span class="section-title">Calamity Exclusive Potions &amp; Flasks (${calPotions.length})</span></div>
        <div class="card"><div class="chip-wrap">${calPotions.map((it) => `<button type="button" class="chip" data-open="${esc(it.name)}">${esc(it.name)}</button>`).join("")}</div></div>
      </div>
    `;

    el.detailBody.innerHTML =
      renderRefSwitcherHtml("alchemy") +
      heroHtml +
      bloodOrbHtml +
      bloodOrbTableHtml +
      flasksHtml +
      alcoholsHtml +
      candlesHtml +
      herbsHtml +
      farmHtml +
      potionsSectionHtml;
    el.detailBody.scrollTop = 0;

    const tabsEl = document.getElementById("alchemyRoleTabs");
    if (tabsEl) {
      tabsEl.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-alchemy-tab]");
        if (!btn) return;
        activeTab = btn.dataset.alchemyTab;
        for (const b of tabsEl.querySelectorAll(".subtab")) {
          b.classList.toggle("active", b.dataset.alchemyTab === activeTab);
        }
        const body = document.getElementById("alchemyPotionsBody");
        if (body) body.innerHTML = renderPotions(activeTab);
      });
    }
  }

  /* =====================================================================
   * 4. MECHANICS, HYPERBOLIC DR, DEFENSE DAMAGE, MANA & EARLY HM REWORK
   * ===================================================================== */
  function renderMechanicsGuide() {
    const g = GUIDES.mechanics || {};
    const diffs = g.difficulties || [];
    const drOrder = g.drOrder || [];
    const luckSources = g.luckSources || [];
    const formulas = g.formulas || [];
    const hyp = g.hyperbolicDR || {};
    const defDmg = g.defenseDamage || {};
    const mana = g.manaRegen || {};
    const hmOres = g.earlyHmOreRework || [];
    const nurse = g.nurseScaling || {};
    const tax = g.taxCollectorScaling || [];
    const qol = g.combatQol || [];

    const heroHtml = renderHero(
      GUIDE_META.mechanics,
      '<span class="tag-badge">1.4.4.9 + v2.2.4</span>',
      `
        <div class="hero-stat"><span class="hero-stat-lbl">DR Formula</span><span class="hero-stat-val" style="color:var(--cal,#ef4444);">Hyperbolic</span></div>
        <div class="hero-stat"><span class="hero-stat-lbl">Mana Cap</span><span class="hero-stat-val" style="color:var(--c-magic,#38bdf8);">${mana.baseMaxMana || 380} / ${mana.maxManaCap || 580}</span></div>
        <div class="hero-stat"><span class="hero-stat-lbl">Damage Variance</span><span class="hero-stat-val">±5%</span></div>
        <div class="hero-stat"><span class="hero-stat-lbl">Nurse (Boss)</span><span class="hero-stat-val" style="color:var(--boss);">×5 price</span></div>
      `
    );

    const hypDrHtml = `
      <div class="section" id="mechHyperbolicDrSec">
        <div class="section-head"><span class="section-title">Calamity Hyperbolic DR Formula &amp; Live Calculator</span></div>
        <div class="cal-diff-card">
          <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px;">
            <div>
              <div class="cond-lbl" style="color:var(--cal,#ef4444);margin-bottom:2px;">Formula (Player Only)</div>
              <code style="font-size:15px;font-weight:700;color:var(--accent);">${esc(hyp.formula || "DR_effective = 1 - 1 / (1 + dr)")}</code>
              <div style="font-size:12px;color:var(--muted);margin-top:3px;">${esc(hyp.appliesTo || "Player only (NPC DR is NOT hyperbolic!).")}</div>
            </div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <label for="drCalcInput" style="font-size:12px;color:var(--muted);">Raw DR %:</label>
              <input id="drCalcInput" type="number" min="0" max="500" step="1" value="35" class="used-filter" style="width:76px;">
              <input id="drCalcRange" type="range" min="0" max="200" step="1" value="35" style="width:130px;accent-color:var(--cal,#ef4444);">
            </div>
          </div>
          <div class="guide-formula-grid" style="margin-bottom:10px;">
            <div class="guide-formula-card" style="padding:10px 12px;">
              <div class="guide-formula-title">Effective DR%</div>
              <div id="drCalcEffOut" style="font-size:20px;font-weight:800;color:var(--def);">25.93%</div>
            </div>
            <div class="guide-formula-card" style="padding:10px 12px;">
              <div class="guide-formula-title">Damage Taken Multiplier</div>
              <div id="drCalcMultOut" style="font-size:20px;font-weight:800;color:var(--accent);">0.7407×</div>
            </div>
            <div class="guide-formula-card" style="padding:10px 12px;">
              <div class="guide-formula-title">On 200-DMG Hit (Post-DEF)</div>
              <div id="drCalcHitOut" style="font-size:20px;font-weight:800;color:var(--text);">148 dmg</div>
            </div>
          </div>
          ${(hyp.enemyShred || []).length ? `<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:6px;"><span style="font-size:12px;color:var(--muted);font-weight:600;">Enemy DR Shred:</span>${hyp.enemyShred.map((s) => `<button type="button" class="ov-inline-chip" data-buff="${esc(s.debuff)}"><strong>${esc(s.debuff)}</strong> <span style="color:var(--cal,#ef4444);">${esc(s.mult)}</span></button>`).join("")}</div>` : ""}
          ${hyp.specialDR ? `<div style="font-size:12px;color:var(--muted);line-height:1.4;">${esc(hyp.specialDR)}</div>` : ""}
        </div>
      </div>
    `;

    const defManaHtml = `
      <div class="section">
        <div class="section-head"><span class="section-title">Defense Damage &amp; Mana Regeneration Rework</span></div>
        <div class="guide-formula-grid">
          <div class="guide-formula-card">
            <div class="guide-formula-title" style="color:var(--def);">Defense Damage (Boss Anti-Tank Mechanic)</div>
            <div class="guide-formula-body">
              <div style="margin-bottom:4px;"><strong>Mitigated %:</strong> ${highlightNumbersHtml(defDmg.mitigatedPct || "33% of mitigated dmg (cap 25% max DEF)")}</div>
              <div style="margin-bottom:4px;"><strong>Boss Floors:</strong> ${highlightNumbersHtml(defDmg.bossFloors || "Classic 3/8/16 · Rev 4/10/20 · Death 5/12/24 · Boss Rush 25")}</div>
              <div style="margin-bottom:4px;"><strong>Recovery:</strong> ${highlightNumbersHtml(defDmg.recovery || "1/6s wait + 5/6s linear ramp")}</div>
              <div><strong>DR Penalty:</strong> <code>${esc(defDmg.drReduction || "DR × (DefDmg / Def)")}</code></div>
            </div>
          </div>
          <div class="guide-formula-card">
            <div class="guide-formula-title" style="color:var(--c-magic,#38bdf8);">Mana Regeneration Rework (${mana.baseMaxMana || 380} Base / ${mana.maxManaCap || 580} Cap)</div>
            <div class="guide-formula-body">
              <div style="margin-bottom:4px;"><strong>Delay:</strong> <code>${esc(mana.delayFormula || "0.2 × ((1 - cur/max) × 240 + 20) [4–52 ticks]")}</code></div>
              <div style="margin-bottom:4px;"><strong>Base Rate:</strong> <code>${esc(mana.baseRateFormula || "(cur/max × 0.25 + 0.75)")}</code></div>
              <div style="color:var(--muted);">${highlightNumbersHtml(mana.note || "")}</div>
            </div>
          </div>
        </div>
      </div>
    `;

    const hmOreHtml = hmOres.length
      ? `
      <div class="section">
        <div class="section-head"><span class="section-title">Early Hardmode Ore Rework (Altars Don't Spawn Ore!)</span></div>
        <div class="card">
          <div class="table-wrap">
            <table class="data-table guide-table">
              <thead><tr><th>Progression Milestone</th><th>Ore Unlocked / Change</th></tr></thead>
              <tbody>
                ${hmOres
                  .map(
                    (row) => `<tr>
                      <td><strong>${esc(row.milestone)}</strong></td>
                      <td>${highlightNumbersHtml(row.unlock)}</td>
                    </tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>`
      : "";

    const nurseTaxHtml = `
      <div class="section">
        <div class="section-head"><span class="section-title">Nurse ×5 Boss Scaling &amp; Tax Collector Scaling</span></div>
        <div class="guide-formula-grid">
          <div class="guide-formula-card">
            <div class="guide-formula-title" style="color:var(--boss);">Nurse Healing Price Scaling</div>
            <div class="guide-formula-body">
              <div style="margin-bottom:4px;"><strong>Boss Alive:</strong> ${highlightNumbersHtml(nurse.bossAliveMult || "5× while ANY boss is alive")}</div>
              <div style="margin-bottom:4px;"><strong>Difficulty:</strong> ${highlightNumbersHtml(nurse.difficultyMult || "×2 Expert, ×2 Death")}</div>
              <div style="color:var(--muted);font-size:12px;">${highlightNumbersHtml(nurse.progression || "")}</div>
            </div>
          </div>
          <div class="guide-formula-card">
            <div class="guide-formula-title" style="color:var(--accent);">Tax Collector Scaling</div>
            <div class="table-wrap" style="margin-top:6px;">
              <table class="data-table guide-table">
                <thead><tr><th>Stage</th><th>Rate</th><th>Cap</th></tr></thead>
                <tbody>
                  ${tax
                    .map(
                      (t) => `<tr>
                        <td><strong>${esc(t.stage)}</strong></td>
                        <td>${esc(t.rate)}</td>
                        <td style="color:var(--accent);">${esc(t.cap)}</td>
                      </tr>`
                    )
                    .join("")}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    `;

    const qolHtml = qol.length
      ? `
      <div class="section">
        <div class="section-head"><span class="section-title">Calamity Combat &amp; QoL Rule Changes</span></div>
        <div class="guide-formula-grid">
          ${qol
            .map(
              (item) => `
              <div class="guide-formula-card">
                <div class="guide-formula-title" style="color:var(--cal,#ef4444);">${esc(item.title)}</div>
                <div class="guide-formula-body">${highlightNumbersHtml(item.body)}</div>
              </div>`
            )
            .join("")}
        </div>
      </div>`
      : "";

    const diffHtml = `
      <div class="section">
        <div class="section-head"><span class="section-title">Vanilla Difficulty Baseline: Classic vs. Expert vs. Master</span></div>
        <div class="card">
          <div class="table-wrap">
            <table class="data-table guide-table">
              <thead><tr><th>Mechanic</th><th>Classic (1×)</th><th>Expert (2×)</th><th>Master (3×)</th></tr></thead>
              <tbody>
                ${diffs
                  .map(
                    (d) => `<tr>
                      <td><strong>${esc(d.stat)}</strong></td>
                      <td>${esc(d.classic)}</td>
                      <td style="color:var(--accent);">${esc(d.expert)}</td>
                      <td style="color:var(--boss);">${esc(d.master)}</td>
                    </tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
          <div class="best-setup-box">
            <strong>Calamity Difficulties:</strong> Looking for <strong>Revengeance</strong>, <strong>Death</strong>, <strong>Malice Indicator</strong>, <strong>Rage</strong>, or <strong>Adrenaline</strong>?
            <button type="button" class="ov-inline-chip" data-ref-switch="calamity-modes" style="margin-left:6px;color:var(--cal,#ef4444);">Open Rage &amp; Adrenaline Guide →</button>
          </div>
        </div>
      </div>
    `;

    const drHtml = `
      <div class="section">
        <div class="section-head"><span class="section-title">Defense &amp; Damage Reduction (DR) Order of Operations</span></div>
        <div class="card">
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${drOrder
              .map(
                (s) => `<div class="guide-formula-card" style="padding:9px 12px;">
                  <div class="guide-formula-title" style="color:var(--accent);">${esc(s.step)}</div>
                  <div class="guide-formula-body">${highlightNumbersHtml(s.detail)}</div>
                </div>`
              )
              .join("")}
          </div>
        </div>
      </div>
    `;

    const luckHtml = `
      <div class="section">
        <div class="section-head"><span class="section-title">Luck Formula &amp; All Luck Sources (Note: Luck Removed From DMG Rolls!)</span></div>
        <div class="card">
          <div class="table-wrap">
            <table class="data-table guide-table">
              <thead><tr><th>Luck Source</th><th>Bonus</th><th>How It Works</th></tr></thead>
              <tbody>
                ${luckSources
                  .map(
                    (l) => `<tr>
                      <td><strong>${esc(l.source)}</strong></td>
                      <td><span class="mod-delta mod-pos">${esc(l.val)}</span></td>
                      <td style="color:var(--muted);">${highlightNumbersHtml(l.note)}</td>
                    </tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    const formulasHtml = `
      <div class="section">
        <div class="section-head"><span class="section-title">Core Vanilla Combat, Mining, Regen &amp; Spawn Formulas</span></div>
        <div class="guide-formula-grid">
          ${formulas
            .map(
              (f) => `
              <div class="guide-formula-card">
                <div class="guide-formula-title">${esc(f.title)}</div>
                <div class="guide-formula-body">${highlightNumbersHtml(f.body)}</div>
              </div>`
            )
            .join("")}
        </div>
      </div>
    `;

    el.detailBody.innerHTML =
      renderRefSwitcherHtml("mechanics") +
      heroHtml +
      hypDrHtml +
      defManaHtml +
      hmOreHtml +
      nurseTaxHtml +
      qolHtml +
      diffHtml +
      drHtml +
      luckHtml +
      formulasHtml;
    el.detailBody.scrollTop = 0;

    // Live Hyperbolic DR calculator wiring
    const drNum = document.getElementById("drCalcInput");
    const drRng = document.getElementById("drCalcRange");
    const effOut = document.getElementById("drCalcEffOut");
    const multOut = document.getElementById("drCalcMultOut");
    const hitOut = document.getElementById("drCalcHitOut");
    const updateDr = (rawVal) => {
      const pct = Math.max(0, Math.min(500, Number(rawVal) || 0));
      const dr = pct / 100;
      const eff = 1 - 1 / (1 + dr);
      const mult = 1 - eff;
      if (drNum && Number(drNum.value) !== pct) drNum.value = String(pct);
      if (drRng) drRng.value = String(Math.min(200, pct));
      if (effOut) effOut.textContent = `${(eff * 100).toFixed(2)}%`;
      if (multOut) multOut.textContent = `${mult.toFixed(4)}×`;
      if (hitOut) hitOut.textContent = `${Math.max(1, Math.round(200 * mult))} dmg`;
    };
    if (drNum) drNum.addEventListener("input", (e) => updateDr(e.target.value));
    if (drRng) drRng.addEventListener("input", (e) => updateDr(e.target.value));
    updateDr(35);
  }

  /* =====================================================================
   * 5. NEW: REVENGEANCE, DEATH, RAGE & ADRENALINE (calamity-modes)
   * ===================================================================== */
  function renderCalamityModesGuide() {
    const g = GUIDES.calamityModes || {};
    const diffs = g.difficulties || [];
    const rage = g.rage || {};
    const adr = g.adrenaline || {};

    const heroHtml = renderHero(
      GUIDE_META["calamity-modes"],
      '<span class="mod-pill cal">Revengeance / Death</span><span class="tag-badge" style="color:#f08080;border-color:rgba(240,128,128,0.5);">Malice Indicator</span>',
      `
        <div class="hero-stat"><span class="hero-stat-lbl">Rage Duration</span><span class="hero-stat-val" style="color:#ef4444;">${rage.baseDuration || 9}s → ${rage.maxDuration || 12}s</span></div>
        <div class="hero-stat"><span class="hero-stat-lbl">Adrenaline DMG</span><span class="hero-stat-val" style="color:#a855f7;">${adr.baseMult || 2.5}× → ${adr.maxMult || 3.1}×</span></div>
        <div class="hero-stat"><span class="hero-stat-lbl">Combined Burst</span><span class="hero-stat-val" style="color:var(--accent);">+185% → +245%</span></div>
        <div class="hero-stat"><span class="hero-stat-lbl">Full-Bar Hit DR</span><span class="hero-stat-val" style="color:var(--def);">0.5× → 0.35×</span></div>
      `
    );

    const diffMatrixHtml = `
      <div class="section">
        <div class="section-head"><span class="section-title">Difficulty Matrix (v2.2.4 — Split Rev / Death &amp; Legendary Malice)</span></div>
        <div class="card">
          <div class="table-wrap">
            <table class="data-table guide-table">
              <thead><tr><th>Mode / Indicator</th><th>Eligibility</th><th>Key Calamity Behavior &amp; Scaling</th></tr></thead>
              <tbody>
                ${diffs
                  .map(
                    (d) => `<tr>
                      <td><strong style="color:${esc(d.color || "var(--text)")};">${esc(d.name)}</strong></td>
                      <td><span class="tag-badge" style="color:${esc(d.color || "var(--text)")};border-color:${esc(d.color || "var(--border)")};">${esc(d.base)}</span></td>
                      <td style="color:var(--muted);">${highlightNumbersHtml(d.notes)}</td>
                    </tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
          <div class="best-setup-box">
            <strong>v2.1.0+ Guardrail:</strong> <strong>Revengeance</strong> is <strong>Expert-only</strong>; <strong>Death</strong> is <strong>Master-only</strong>. <span style="color:#f08080;font-weight:700;">Malice Indicator (#f08080)</span> is active exclusively in <strong>Legendary Mode</strong> (FTW/GFB + Master). Standalone 1.5/2.0.0 Malice Mode was removed in v2.0.1.
          </div>
        </div>
      </div>
    `;

    const rageHtml = `
      <div class="section">
        <div class="section-head"><span class="section-title">Rage Meter (${esc(rage.range || "0–100")}) — ${rage.baseDuration || 9}s → ${rage.maxDuration || 12}s</span></div>
        <div class="cal-diff-card" style="border-color:rgba(239,68,68,0.45);">
          <div class="guide-formula-grid" style="margin-bottom:10px;">
            <div class="guide-formula-card">
              <div class="guide-formula-title" style="color:#ef4444;">Active Buff &amp; Charge</div>
              <div class="guide-formula-body">
                <div style="margin-bottom:4px;"><strong>Effect:</strong> ${highlightNumbersHtml(rage.buff || "+35% multiplicative DMG for 9s (-50% true melee).")}</div>
                <div style="color:var(--muted);">${highlightNumbersHtml(rage.charge || "")}</div>
              </div>
            </div>
            <div class="guide-formula-card">
              <div class="guide-formula-title">Proximity Charge Formula</div>
              <div class="guide-formula-body">
                <code style="display:block;font-size:12px;color:var(--accent);margin-bottom:6px;word-break:break-word;">${esc(rage.formula || "(1/(0.034d + 2) + (590.5 - d)/1181) × 1/27")}</code>
                <div style="font-size:12px;color:var(--muted);">Where <code>d</code> is pixel distance to the closest enemy (bosses grant 3× charge).</div>
              </div>
            </div>
          </div>
          <div class="cond-lbl" style="color:#ef4444;margin-bottom:6px;">Rage Upgrades (+1s each → ${rage.maxDuration || 12}s max)</div>
          <div class="guide-loop-grid" style="margin-bottom:10px;">
            ${(rage.upgrades || [])
              .map(
                (u) => `<div class="guide-formula-card" style="padding:8px 10px;">
                  <div style="margin-bottom:4px;">${itemChipHtml(u.item)}</div>
                  <div style="font-size:12px;color:var(--muted);">Boss: <strong style="color:var(--text);">${esc(u.source)}</strong> · <span style="color:#ef4444;">${esc(u.bonus)}</span></div>
                </div>`
              )
              .join("")}
          </div>
          <div class="cond-lbl" style="margin-bottom:6px;">Passive Rage Generation Gear</div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;">
            ${(rage.passiveGen || [])
              .map(
                (p) => `<div style="display:inline-flex;align-items:center;gap:4px;">${itemChipHtml(p.item)}<span class="tag-badge">${esc(p.rate)}</span></div>`
              )
              .join("")}
          </div>
        </div>
      </div>
    `;

    const adrHtml = `
      <div class="section">
        <div class="section-head"><span class="section-title">Adrenaline Meter (${esc(adr.range || "0–10,000")}) — ${adr.baseMult || 2.5}× → ${adr.maxMult || 3.1}×</span></div>
        <div class="cal-diff-card" style="border-color:rgba(168,85,247,0.45);">
          <div class="guide-formula-grid" style="margin-bottom:10px;">
            <div class="guide-formula-card">
              <div class="guide-formula-title" style="color:#c084fc;">Charge &amp; Hit Protection</div>
              <div class="guide-formula-body">
                <div style="margin-bottom:4px;"><strong>Fill Rate:</strong> ${highlightNumbersHtml(adr.fillRate || "")}</div>
                <div style="color:var(--muted);">${highlightNumbersHtml(adr.fullBarMitigation || "")}</div>
              </div>
            </div>
            <div class="guide-formula-card">
              <div class="guide-formula-title" style="color:var(--accent);">Stacking &amp; Duration (${adr.duration || 5}s)</div>
              <div class="guide-formula-body">
                <div style="margin-bottom:4px;">${highlightNumbersHtml(adr.stacking || "")}</div>
                <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;">${itemChipHtml("Stress Pills")}${itemChipHtml("Draedon's Heart")}</div>
              </div>
            </div>
          </div>
          <div class="cond-lbl" style="color:#c084fc;margin-bottom:6px;">Adrenaline Upgrades (+20% DMG / +5% DR each → 3.1× / 0.35× dmg taken)</div>
          <div class="guide-loop-grid" style="margin-bottom:8px;">
            ${(adr.upgrades || [])
              .map(
                (u) => `<div class="guide-formula-card" style="padding:8px 10px;">
                  <div style="margin-bottom:4px;">${itemChipHtml(u.item)}</div>
                  <div style="font-size:12px;color:var(--muted);">Boss: <strong style="color:var(--text);">${esc(u.source)}</strong> · <span style="color:#c084fc;">${esc(u.bonus)}</span></div>
                </div>`
              )
              .join("")}
          </div>
          ${adr.note ? `<div style="font-size:12px;color:var(--muted);">${esc(adr.note)}</div>` : ""}
        </div>
      </div>
    `;

    el.detailBody.innerHTML = renderRefSwitcherHtml("calamity-modes") + heroHtml + diffMatrixHtml + rageHtml + adrHtml;
    el.detailBody.scrollTop = 0;
  }

  /* =====================================================================
   * 6. NEW: ROGUE CLASS, STEALTH CALCULATOR & ENCHANTMENTS (rogue-stealth)
   * ===================================================================== */
  function renderRogueStealthGuide() {
    const g = GUIDES.rogueStealth || {};
    const f = g.formula || {};
    const thresholds = g.thresholds || [];
    const extSets = g.extendedVanillaSets || [];
    const enchList = ENCHANTMENTS.enchantments || [];
    const enchMeta = ENCHANTMENTS.meta || {};
    const exhumeList = ENCHANTMENTS.exhume || [];

    // Gather all Rogue-capable armor sets from ARMOR_SETS
    const rogueSets = Object.entries(ARMOR_SETS || {})
      .filter(([, s]) => s && (s.stealthCap > 0 || s.cls === "Rogue"))
      .map(([name, s]) => {
        const rogueHelm = Array.isArray(s.helmetBonuses) ? s.helmetBonuses.find((h) => h.cls === "Rogue") : null;
        return {
          name,
          stealthCap: s.stealthCap || (name === "Desert Prowler armor" ? 60 : 60),
          def: rogueHelm ? rogueHelm.totalDef : s.def || "—",
          tier: s.tier || "Vanilla Ext.",
          helmName: rogueHelm ? rogueHelm.helmet || rogueHelm.name : (s.pieces || [])[0] || name,
        };
      })
      .sort((a, b) => a.stealthCap - b.stealthCap || a.name.localeCompare(b.name));

    const heroHtml = renderHero(
      GUIDE_META["rogue-stealth"],
      '<span class="cls-pill rogue">Rogue Class</span><span class="mod-pill cal">Stealth Strikes</span>',
      `
        <div class="hero-stat"><span class="hero-stat-lbl">Stealth Range</span><span class="hero-stat-val" style="color:var(--c-rogue,#f472b6);">${esc(g.stealthRange || "60–130+")}</span></div>
        <div class="hero-stat"><span class="hero-stat-lbl">Base Recharge</span><span class="hero-stat-val">${esc(g.baseRecharge || "2s / 4s")}</span></div>
        <div class="hero-stat"><span class="hero-stat-lbl">Weapon BiS</span><span class="hero-stat-val" style="color:var(--r-16,#ff00ff);">Flawless</span></div>
        <div class="hero-stat"><span class="hero-stat-lbl">Acc BiS</span><span class="hero-stat-val">Silent (+8%)</span></div>
      `
    );

    const calcPresets = [
      ...rogueSets.map((s) => ({ label: `${s.name} (${s.stealthCap})`, cap: s.stealthCap })),
      { label: `Forbidden Circlet (${g.forbiddenCirclet || 105})`, cap: g.forbiddenCirclet || 105 },
      { label: "Custom Max Stealth", cap: 0 },
    ];

    const calcHtml = `
      <div class="section" id="stealthCalcSec">
        <div class="section-head"><span class="section-title">Interactive Live Stealth Strike Calculator</span></div>
        <div class="cal-diff-card" style="border-color:rgba(244,114,182,0.45);">
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:10px;margin-bottom:12px;">
            <label style="display:flex;flex-direction:column;gap:4px;font-size:12px;color:var(--muted);">
              Armor Set Preset
              <select id="scPreset" class="used-filter" style="width:100%;">
                ${calcPresets.map((p, idx) => `<option value="${p.cap}"${idx === 0 ? " selected" : ""}>${esc(p.label)}</option>`).join("")}
              </select>
            </label>
            <label style="display:flex;flex-direction:column;gap:4px;font-size:12px;color:var(--muted);">
              Max Stealth Cap
              <input id="scMaxStealth" type="number" min="10" max="300" step="1" value="${calcPresets[0] ? calcPresets[0].cap : 60}" class="used-filter" style="width:100%;">
            </label>
            <label style="display:flex;flex-direction:column;gap:4px;font-size:12px;color:var(--muted);">
              Movement Mode
              <select id="scMode" class="used-filter" style="width:100%;">
                <option value="mixed" selected>Blended (80% Move / 20% Stand)</option>
                <option value="standing">Standing Still Only</option>
                <option value="moving">Moving Only</option>
              </select>
            </label>
            <label style="display:flex;flex-direction:column;gap:4px;font-size:12px;color:var(--muted);">
              Weapon Use Time (ticks)
              <input id="scUseTime" type="number" min="1" max="120" step="1" value="20" class="used-filter" style="width:100%;">
            </label>
            <label style="display:flex;flex-direction:column;gap:4px;font-size:12px;color:var(--muted);">
              Silent Accessories (+8% ea)
              <input id="scSilentCount" type="number" min="0" max="7" step="1" value="5" class="used-filter" style="width:100%;">
            </label>
            <label style="display:flex;flex-direction:column;gap:4px;font-size:12px;color:var(--muted);">
              Extra Regen Bonus (%)
              <input id="scExtraBonus" type="number" min="0" max="250" step="1" value="0" class="used-filter" style="width:100%;">
            </label>
          </div>
          <div class="guide-formula-grid" style="margin-bottom:10px;">
            <div class="guide-formula-card" style="padding:10px 12px;">
              <div class="guide-formula-title">Time to Full Stealth</div>
              <div id="scTimeOut" style="font-size:20px;font-weight:800;color:var(--c-rogue,#f472b6);">—</div>
              <div id="scTimeSub" style="font-size:11px;color:var(--muted);margin-top:2px;">—</div>
            </div>
            <div class="guide-formula-card" style="padding:10px 12px;">
              <div class="guide-formula-title">Stealth Regen / sec</div>
              <div id="scRegenOut" style="font-size:20px;font-weight:800;color:var(--accent);">—</div>
              <div id="scRegenSub" style="font-size:11px;color:var(--muted);margin-top:2px;">—</div>
            </div>
            <div class="guide-formula-card" style="padding:10px 12px;">
              <div class="guide-formula-title">Stealth Strike Bonus DMG</div>
              <div id="scBonusDmgOut" style="font-size:20px;font-weight:800;color:var(--def);">—</div>
              <div id="scFactorSub" style="font-size:11px;color:var(--muted);margin-top:2px;">—</div>
            </div>
          </div>
          <div style="font-size:11.5px;color:var(--muted);line-height:1.45;">
            <strong>Formulas:</strong>
            <code>avgGen = ${esc(f.avgGen || "0.8 × movingGen + 0.2 × standingGen")}</code> ·
            <code>stealthGenFactor = ${esc(f.stealthGenFactor || "max(1.5, (4 / avgGen)^(2/3))")}</code> ·
            <code>useTimeFactor = ${esc(f.useTimeFactor || "0.75 + 0.75 × log₄(2 + useTime)")}</code> ·
            <code>bonusDMG% = ${esc(f.bonusDmgPct || "stealthGenFactor × useTimeFactor × (stealth / 100) × 0.42")}</code>
          </div>
        </div>
      </div>
    `;

    const mechanicsHtml = `
      <div class="section">
        <div class="section-head"><span class="section-title">Threshold Accessories, Prefixes &amp; Extended Vanilla Sets</span></div>
        <div class="guide-formula-grid" style="margin-bottom:10px;">
          <div class="guide-formula-card">
            <div class="guide-formula-title" style="color:var(--c-rogue,#f472b6);">Stealth Strike Threshold Gear</div>
            <div style="display:flex;flex-direction:column;gap:6px;margin-top:6px;">
              ${thresholds
                .map(
                  (t) => `<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
                    ${itemChipHtml(t.item)}
                    <span class="tag-badge" style="color:var(--c-rogue,#f472b6);border-color:rgba(244,114,182,0.45);">${esc(t.threshold)} threshold</span>
                  </div>`
                )
                .join("")}
            </div>
            <div style="font-size:11.5px;color:var(--muted);margin-top:8px;">${esc(g.procCap || "Max 3 accessory procs per stealth strike (lifesteal uncapped).")}</div>
          </div>
          <div class="guide-formula-card">
            <div class="guide-formula-title">BiS Prefixes &amp; Extended Vanilla Sets</div>
            <div class="guide-formula-body">
              <div style="margin-bottom:5px;"><strong>Weapon:</strong> ${esc(g.bisWeaponPrefix || "Flawless")}</div>
              <div style="margin-bottom:5px;"><strong>Accessory:</strong> ${esc(g.bisAccPrefix || "Silent (+8% stealth generation)")}</div>
              <div style="margin-bottom:6px;"><strong>Aggro:</strong> ${esc(g.aggro || "-3 aggro per stealth point")} · <strong>Lowest Set:</strong> ${esc(g.lowestSetNote || "60 (Gladiator / Victide)")}</div>
              <div style="display:flex;flex-wrap:wrap;gap:4px;">
                ${extSets.map((s) => `<span class="tag-badge">${esc(s)}</span>`).join("")}
              </div>
              ${g.note ? `<div style="font-size:11.5px;color:var(--muted);margin-top:6px;">${esc(g.note)}</div>` : ""}
            </div>
          </div>
        </div>
      </div>
    `;

    const armorTableHtml = rogueSets.length
      ? `
      <div class="section">
        <div class="section-head"><span class="section-title">Rogue Armor Set Stealth Progression (${rogueSets.length} Sets)</span></div>
        <div class="card">
          <div class="table-wrap">
            <table class="data-table guide-table">
              <thead><tr><th>Armor Set</th><th>Tier</th><th>Max Stealth</th><th>Defense</th><th>Rogue Headpiece</th></tr></thead>
              <tbody>
                ${rogueSets
                  .map(
                    (s) => `<tr>
                      <td><strong>${esc(s.name)}</strong></td>
                      <td><span class="tag-badge${s.tier === "Post-ML" || s.tier === "Endgame" ? " postml" : ""}">${esc(s.tier)}</span></td>
                      <td style="color:var(--c-rogue,#f472b6);font-weight:700;">${s.stealthCap}</td>
                      <td>${esc(String(s.def))}</td>
                      <td>${itemChipHtml(s.helmName)}</td>
                    </tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>`
      : "";

    const enchantHtml = `
      <div class="section" id="rogueEnchantsSec">
        <div class="section-head">
          <span class="section-title">Brimstone Witch Enchantments (${enchList.length}) &amp; Exhume (${exhumeList.length})</span>
          <div class="used-controls">
            <button type="button" class="op-chip" data-ref-switch="modifiers" style="color:var(--gold);">Canonical Reforge &amp; Enchants →</button>
            <input type="search" id="enchQuickFilter" class="used-filter" placeholder="Filter enchantment or class...">
          </div>
        </div>
        <div class="card" style="margin-bottom:10px;">
          <p class="overview-lead" style="margin-bottom:8px;font-size:12px;">Quick reference for Rogue &amp; weapon builds — full Enchantments, Exhume, Reforge RNG &amp; Voucher tables live canonically in <button type="button" class="text-btn" data-ref-switch="modifiers" style="color:var(--gold);">Modifiers &amp; Enchants</button>.</p>
          <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:8px;font-size:12px;color:var(--muted);">
            <button type="button" class="ov-inline-chip" data-npc="${esc(enchMeta.npc || "Brimstone Witch")}" style="color:var(--npc);">${esc(enchMeta.npc || "Brimstone Witch")}</button>
            <span class="tag-badge postml">${esc(enchMeta.unlock || "Post-SCal")}</span>
            <span>Standard: <strong>${esc(enchMeta.standardCost || "10× sell value")}</strong></span>
            <span>· Exhume: <strong>${esc(enchMeta.exhumeCost || "20× sell value (cap 10p)")}</strong></span>
          </div>
          <div class="table-wrap">
            <table class="data-table guide-table enchant-table">
              <thead><tr><th>Enchant</th><th>Classes</th><th>Upside</th><th>Curse / Drawback</th></tr></thead>
              <tbody id="enchQuickBody">
                ${enchList
                  .map(
                    (e) => `<tr data-ench-search="${esc((e.name + " " + (e.classes || []).join(" ") + " " + e.upside + " " + e.drawback).toLowerCase())}">
                      <td><strong style="color:#f87171;">${esc(e.name)}</strong>${e.tools ? ' <span class="tag-badge" style="font-size:10px;">Tools OK</span>' : ""}</td>
                      <td style="font-size:12px;color:var(--muted);">${esc((e.classes || []).join(", "))}</td>
                      <td style="font-size:12px;">${highlightNumbersHtml(e.upside)}</td>
                      <td style="font-size:12px;color:var(--muted);">${highlightNumbersHtml(e.drawback)}</td>
                    </tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
        </div>
        ${
          exhumeList.length
            ? `<div class="card">
                <div class="cond-lbl" style="color:var(--exhume,#e879f9);margin-bottom:8px;">All ${exhumeList.length} Exhume Transformations (Revertible Only via Shimmer!)</div>
                <div class="table-wrap">
                  <table class="data-table guide-table">
                    <thead><tr><th>Original Item</th><th>Exhumed Item</th><th>Notes</th></tr></thead>
                    <tbody>
                      ${exhumeList
                        .map(
                          (x) => `<tr>
                            <td>${itemChipHtml(x.input)}</td>
                            <td><span class="guide-arrow" style="margin-right:6px;color:var(--exhume,#e879f9);">→</span>${itemChipHtml(x.output)}</td>
                            <td style="color:var(--muted);font-size:12px;">${esc(x.note)}</td>
                          </tr>`
                        )
                        .join("")}
                    </tbody>
                  </table>
                </div>
              </div>`
            : ""
        }
      </div>
    `;

    el.detailBody.innerHTML =
      renderRefSwitcherHtml("rogue-stealth") +
      heroHtml +
      calcHtml +
      mechanicsHtml +
      armorTableHtml +
      enchantHtml;
    el.detailBody.scrollTop = 0;

    // Live Stealth Strike Calculator
    const presetEl = document.getElementById("scPreset");
    const maxEl = document.getElementById("scMaxStealth");
    const modeEl = document.getElementById("scMode");
    const useEl = document.getElementById("scUseTime");
    const silentEl = document.getElementById("scSilentCount");
    const extraEl = document.getElementById("scExtraBonus");
    const timeOut = document.getElementById("scTimeOut");
    const timeSub = document.getElementById("scTimeSub");
    const regenOut = document.getElementById("scRegenOut");
    const regenSub = document.getElementById("scRegenSub");
    const bonusOut = document.getElementById("scBonusDmgOut");
    const factorSub = document.getElementById("scFactorSub");

    const calcStealth = () => {
      const maxS = Math.max(10, Number(maxEl && maxEl.value) || 60);
      const useTime = Math.max(1, Number(useEl && useEl.value) || 20);
      const silentCnt = Math.max(0, Math.min(7, Number(silentEl && silentEl.value) || 0));
      const extraPct = Math.max(0, Number(extraEl && extraEl.value) || 0);
      const mode = modeEl ? modeEl.value : "mixed";

      const mult = 1 + (silentCnt * 8 + extraPct) / 100;
      // Base Calamity recharge times: 2s standing, 4s moving
      const standTime = 2 / mult;
      const moveTime = 4 / mult;
      const blendedTime = 0.8 * moveTime + 0.2 * standTime;
      const activeTime = mode === "standing" ? standTime : mode === "moving" ? moveTime : blendedTime;

      const standRegen = maxS / standTime;
      const moveRegen = maxS / moveTime;
      const activeRegen = maxS / activeTime;

      // Spec formula: avgGen = 0.8 * movingGen + 0.2 * standingGen
      const avgGen = 0.8 * moveTime + 0.2 * standTime;
      const stealthGenFactor = Math.max(1.5, Math.pow(4 / avgGen, 2 / 3));
      const useTimeFactor = 0.75 + 0.75 * (Math.log(2 + useTime) / Math.log(4));
      const bonusDmg = stealthGenFactor * useTimeFactor * (maxS / 100) * 0.42;

      if (timeOut) timeOut.textContent = `${fmtNum(activeTime, 2)}s`;
      if (timeSub) timeSub.textContent = `Stand ${fmtNum(standTime, 2)}s · Move ${fmtNum(moveTime, 2)}s (gen ×${fmtNum(mult, 2)})`;
      if (regenOut) regenOut.textContent = `${fmtNum(activeRegen, 1)} / s`;
      if (regenSub) regenSub.textContent = `Stand ${fmtNum(standRegen, 1)}/s · Move ${fmtNum(moveRegen, 1)}/s`;
      if (bonusOut) bonusOut.textContent = `+${fmtNum(bonusDmg * 100, 1)}%`;
      if (factorSub) factorSub.textContent = `genF ${fmtNum(stealthGenFactor, 2)} · useF ${fmtNum(useTimeFactor, 2)}`;
    };

    if (presetEl) {
      presetEl.addEventListener("change", () => {
        const val = Number(presetEl.value);
        if (val > 0 && maxEl) maxEl.value = String(val);
        calcStealth();
      });
    }
    [maxEl, modeEl, useEl, silentEl, extraEl].forEach((input) => {
      if (input) input.addEventListener("input", calcStealth);
    });
    calcStealth();

    // Quick enchant search
    const enchFilter = document.getElementById("enchQuickFilter");
    if (enchFilter) {
      enchFilter.addEventListener("input", (e) => {
        const q = e.target.value.trim().toLowerCase();
        document.querySelectorAll("#enchQuickBody tr").forEach((tr) => {
          const hay = tr.dataset.enchSearch || "";
          tr.style.display = !q || hay.includes(q) ? "" : "none";
        });
      });
    }
  }

  /* =====================================================================
   * 7. NEW: DRAEDON'S ARSENAL, ABYSS SURVIVAL & 28-ITEM PERM CHECKLIST
   * ===================================================================== */
  function loadPermChecked() {
    try {
      const raw = localStorage.getItem(PERM_STORAGE_KEY);
      if (!raw) return new Set();
      const arr = JSON.parse(raw);
      return new Set(Array.isArray(arr) ? arr.map(String) : []);
    } catch {
      return new Set();
    }
  }

  function savePermChecked(set) {
    try {
      localStorage.setItem(PERM_STORAGE_KEY, JSON.stringify([...set]));
    } catch {
      // Ignore storage quota/privacy errors
    }
  }

  function renderArsenalAbyssGuide() {
    const g = GUIDES.arsenalAbyss || {};
    const labs = g.labs || [];
    const totalCells = g.totalPowerCells || 8200;
    const layers = g.abyssLayers || [];
    const lightGear = g.lightGearCheatSheet || [];
    const permList = g.permanentUpgrades || [];

    const checkedSet = loadPermChecked();
    let permFilter = "all";

    const heroHtml = renderHero(
      GUIDE_META["arsenal-abyss"],
      '<span class="mod-pill cal">6 Bio-center Labs</span><span class="tag-badge" style="color:var(--r-12,#00ffc8);border-color:rgba(0,255,200,0.45);">4-Layer Abyss</span>',
      `
        <div class="hero-stat"><span class="hero-stat-lbl">Power Cells</span><span class="hero-stat-val" style="color:var(--accent);">${totalCells.toLocaleString()}</span></div>
        <div class="hero-stat"><span class="hero-stat-lbl">Schematics</span><span class="hero-stat-val">5 + Cavern Lab</span></div>
        <div class="hero-stat"><span class="hero-stat-lbl">Abyss Light</span><span class="hero-stat-val" style="color:var(--r-12,#00ffc8);">1 / 3 / 5 / 7</span></div>
        <div class="hero-stat"><span class="hero-stat-lbl">Perm Upgrades</span><span class="hero-stat-val" id="permHeroStat">${checkedSet.size} / ${permList.length}</span></div>
      `
    );

    const jumpBarHtml = `
      <div class="guide-jump-bar">
        <span class="spot-hint-lbl" style="padding-left:0;">Jump to</span>
        <button type="button" class="op-chip" data-jump-sec="labsSec">6 Bio-center Labs</button>
        <button type="button" class="op-chip" data-jump-sec="abyssSec">4-Layer Abyss Survival</button>
        <button type="button" class="op-chip" data-jump-sec="permChecklistSec" style="color:var(--r-12,#00ffc8);border-color:rgba(0,255,200,0.45);">28-Item Checklist ↓</button>
      </div>
    `;

    let cumCells = 0;
    const labsHtml = `
      <div class="section" id="labsSec">
        <div class="section-head">
          <span class="section-title">Draedon's Arsenal — 6 Bio-center Labs &amp; 5 Schematics (${totalCells.toLocaleString()} Power Cells)</span>
          <button type="button" class="ov-inline-chip" data-biome="Arsenal Labs (6 Bio-center Labs)" style="color:var(--biome);">Arsenal Labs Biome →</button>
        </div>
        <div class="card">
          <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:10px;">
            <span style="font-size:12px;color:var(--muted);">Core Arsenal Stations:</span>
            ${itemChipHtml("The Codebreaker")}
            ${itemChipHtml("Charging Station")}
            ${itemChipHtml("Power Cell Factory")}
            ${itemChipHtml("Draedon Power Cell")}
          </div>
          <div class="table-wrap">
            <table class="data-table guide-table">
              <thead><tr><th>#</th><th>Bio-center Lab</th><th>Schematic</th><th>Power Cells</th><th>Total</th><th>Unlocks / Log</th></tr></thead>
              <tbody>
                ${labs
                  .map((lab) => {
                    cumCells += Number(lab.cells) || 0;
                    return `<tr>
                      <td>${lab.id}</td>
                      <td><strong>${esc(lab.name)}</strong></td>
                      <td style="font-size:12px;color:var(--muted);">${esc(lab.schematic || "—")}</td>
                      <td style="color:var(--accent);font-weight:700;">${(lab.cells || 0).toLocaleString()}</td>
                      <td style="color:var(--muted);">${lab.cells > 0 ? cumCells.toLocaleString() : "—"}</td>
                      <td><div>${highlightNumbersHtml(lab.unlocks || "")}</div>${lab.log ? `<div style="font-size:11px;color:var(--muted);margin-top:2px;">Log: ${esc(lab.log)}</div>` : ""}</td>
                    </tr>`;
                  })
                  .join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    const abyssColors = ["#38bdf8", "#6366f1", "#f97316", "#a855f7"];
    const abyssHtml = `
      <div class="section" id="abyssSec">
        <div class="section-head">
          <span class="section-title">4-Layer Abyss Survival Table (Light Reqs: 1 / 3 / 5 / 7)</span>
          <button type="button" class="ov-inline-chip" data-biome="Abyss" style="color:var(--biome);">Abyss Biome →</button>
        </div>
        <div class="guide-loop-grid" style="margin-bottom:10px;">
          ${layers
            .map(
              (ly, idx) => `
              <div class="abyss-layer-card card" style="margin:0;border-left:3px solid ${abyssColors[idx] || "var(--biome)"};">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:6px;flex-wrap:wrap;">
                  <strong style="color:${abyssColors[idx] || "var(--text)"};font-size:14px;">Layer ${ly.layer}: ${esc(ly.name)}</strong>
                  <span class="tag-badge">Light ${ly.lightBlack != null ? `${ly.lightBlack} / ` : ""}${ly.lightDim}</span>
                </div>
                <div style="font-size:12px;color:var(--muted);margin-bottom:4px;"><strong>Blocks:</strong> ${esc(ly.blocks)}</div>
                <div style="font-size:12px;margin-bottom:4px;"><span style="color:#38bdf8;">Breath: <strong>${esc(ly.breathLoss)}</strong></span> · <span style="color:#f87171;">DEF Drain: <strong>${esc(ly.defLoss)}</strong></span></div>
                <div style="font-size:12px;color:var(--text);line-height:1.4;">${highlightNumbersHtml(ly.tier)}</div>
                ${ly.layer === 2 ? `<div style="margin-top:6px;">${itemChipHtml("Ancient Treasure Chest")}</div>` : ""}
                ${ly.layer === 4 ? `<div style="margin-top:6px;display:flex;flex-wrap:wrap;gap:4px;">${itemChipHtml("Void Chest")}${itemChipHtml("Terminus")}</div>` : ""}
              </div>`
            )
            .join("")}
        </div>
        ${
          lightGear.length
            ? `<div class="card">
                <div class="cond-lbl" style="color:var(--r-12,#00ffc8);margin-bottom:8px;">Cumulative Light Level Gear Cheat Sheet</div>
                <div class="table-wrap">
                  <table class="data-table guide-table">
                    <thead><tr><th>Light Bonus</th><th>Recommended Gear</th></tr></thead>
                    <tbody>
                      ${lightGear
                        .map(
                          (lg) => `<tr>
                            <td><strong style="color:var(--accent);">${esc(lg.bonus)}</strong></td>
                            <td style="color:var(--muted);">${esc(lg.items)}</td>
                          </tr>`
                        )
                        .join("")}
                    </tbody>
                  </table>
                </div>
              </div>`
            : ""
        }
      </div>
    `;

    const categories = ["all", "remaining", "done", "vanilla", "calamity", "HP", "Mana", "Rage", "Adrenaline", "Slot", "Stats", "Utility", "World"];
    const catLabels = { all: "All (28)", remaining: "Remaining", done: "Checked", vanilla: "Vanilla (13)", calamity: "Calamity (15)" };

    const checklistHtml = `
      <div class="section" id="permChecklistSec">
        <div class="section-head">
          <span class="section-title">Permanent Upgrades Checklist (13 Vanilla + 15 Calamity = ${permList.length})</span>
          <button type="button" id="permResetBtn" class="op-chip" style="color:var(--boss);border-color:rgba(248,113,113,0.4);">Reset Checklist</button>
        </div>
        <div class="card">
          <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px;">
            <div>
              <strong id="permProgressText" style="font-size:14px;"></strong>
              <span id="permBreakdownText" style="font-size:12px;color:var(--muted);margin-left:8px;"></span>
            </div>
            <span class="tag-badge" style="font-size:11px;">Saved to localStorage (<code>${PERM_STORAGE_KEY}</code>)</span>
          </div>
          <div style="width:100%;height:8px;border-radius:999px;background:rgba(255,255,255,0.08);overflow:hidden;margin-bottom:12px;">
            <div id="permProgressBar" style="height:100%;width:0%;background:linear-gradient(90deg,var(--r-12,#00ffc8),var(--cal,#ef4444));transition:width 180ms ease;"></div>
          </div>
          <div class="subtabs" id="permFilterTabs" style="margin-bottom:12px;flex-wrap:wrap;">
            ${categories
              .map(
                (cat) =>
                  `<button type="button" class="subtab${cat === permFilter ? " active" : ""}" data-perm-filter="${esc(cat)}">${esc(catLabels[cat] || cat)}</button>`
              )
              .join("")}
          </div>
          <div id="permRowsWrap" style="display:flex;flex-direction:column;gap:6px;"></div>
        </div>
      </div>
    `;

    el.detailBody.innerHTML =
      renderRefSwitcherHtml("arsenal-abyss") + heroHtml + jumpBarHtml + labsHtml + abyssHtml + checklistHtml;
    el.detailBody.scrollTop = 0;

    bindJumpChips();

    const updateProgressAndRender = () => {
      const doneTotal = permList.filter((u) => checkedSet.has(u.item)).length;
      const vanList = permList.filter((u) => u.mod === "vanilla");
      const calList = permList.filter((u) => u.mod === "calamity");
      const vanDone = vanList.filter((u) => checkedSet.has(u.item)).length;
      const calDone = calList.filter((u) => checkedSet.has(u.item)).length;
      const pct = permList.length ? Math.round((doneTotal / permList.length) * 100) : 0;

      const progText = document.getElementById("permProgressText");
      const brkText = document.getElementById("permBreakdownText");
      const bar = document.getElementById("permProgressBar");
      const heroStat = document.getElementById("permHeroStat");
      const rowsWrap = document.getElementById("permRowsWrap");

      if (progText) progText.textContent = `${doneTotal} / ${permList.length} Completed (${pct}%)`;
      if (brkText) brkText.textContent = `Vanilla ${vanDone}/${vanList.length} · Calamity ${calDone}/${calList.length}`;
      if (bar) bar.style.width = `${pct}%`;
      if (heroStat) heroStat.textContent = `${doneTotal} / ${permList.length}`;

      const shown = permList.filter((u) => {
        const isDone = checkedSet.has(u.item);
        if (permFilter === "all") return true;
        if (permFilter === "remaining") return !isDone;
        if (permFilter === "done") return isDone;
        if (permFilter === "vanilla" || permFilter === "calamity") return u.mod === permFilter;
        return u.category === permFilter;
      });

      if (rowsWrap) {
        if (!shown.length) {
          rowsWrap.innerHTML = `<div class="empty-note">No upgrades match this filter.</div>`;
        } else {
          rowsWrap.innerHTML = shown
            .map((u) => {
              const checked = checkedSet.has(u.item);
              return `
                <div class="perm-check-row${checked ? " checked" : ""}" style="display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:8px;border:1px solid var(--border,rgba(255,255,255,0.08));background:${checked ? "rgba(0,255,200,0.06)" : "rgba(255,255,255,0.02)"};">
                  <input type="checkbox" data-perm-check="${esc(u.item)}"${checked ? " checked" : ""} aria-label="Mark ${esc(u.item)} completed" style="width:18px;height:18px;accent-color:var(--r-12,#00ffc8);cursor:pointer;flex:0 0 auto;">
                  <div style="flex:1 1 auto;min-width:0;">
                    <div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-bottom:2px;">
                      ${itemChipHtml(u.item)}
                      ${modPillMini(u.mod)}
                      <span class="tag-badge" style="font-size:10px;">${esc(u.category || "Upgrade")}</span>
                    </div>
                    <div style="font-size:12px;color:${checked ? "var(--muted)" : "var(--text)"};${checked ? "text-decoration:line-through;" : ""}">${highlightNumbersHtml(u.bonus)}</div>
                    <div style="font-size:11px;color:var(--muted);">${esc(u.source)}</div>
                  </div>
                </div>`;
            })
            .join("");
        }
      }
    };

    const rowsWrap = document.getElementById("permRowsWrap");
    if (rowsWrap) {
      rowsWrap.addEventListener("change", (e) => {
        const cb = e.target.closest("[data-perm-check]");
        if (!cb) return;
        const name = cb.dataset.permCheck;
        if (cb.checked) checkedSet.add(name);
        else checkedSet.delete(name);
        savePermChecked(checkedSet);
        updateProgressAndRender();
      });
    }

    const filterTabs = document.getElementById("permFilterTabs");
    if (filterTabs) {
      filterTabs.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-perm-filter]");
        if (!btn) return;
        permFilter = btn.dataset.permFilter;
        filterTabs.querySelectorAll(".subtab").forEach((b) => {
          b.classList.toggle("active", b.dataset.permFilter === permFilter);
        });
        updateProgressAndRender();
      });
    }

    const resetBtn = document.getElementById("permResetBtn");
    if (resetBtn) {
      let armed = false;
      let timer = null;
      resetBtn.addEventListener("click", () => {
        if (!armed) {
          armed = true;
          resetBtn.textContent = "Confirm Reset?";
          clearTimeout(timer);
          timer = setTimeout(() => {
            armed = false;
            resetBtn.textContent = "Reset Checklist";
          }, 3000);
          return;
        }
        armed = false;
        clearTimeout(timer);
        resetBtn.textContent = "Reset Checklist";
        checkedSet.clear();
        savePermChecked(checkedSet);
        updateProgressAndRender();
      });
    }

    updateProgressAndRender();
  }

  /* =====================================================================
   * 8. DISPATCHER (All 8 guide IDs)
   * ===================================================================== */
  function renderPlayerGuide(guideId, opts = {}) {
    if (guideId === "shimmer") renderShimmerGuide(opts);
    else if (guideId === "housing") renderHousingGuide(opts);
    else if (guideId === "alchemy") renderAlchemyGuide(opts);
    else if (guideId === "fishing") {
      if (typeof CD.renderFishingHub === "function") {
        CD.renderFishingHub(opts);
      } else {
        el.detailBody.innerHTML =
          renderRefSwitcherHtml("fishing") +
          renderHero(
            GUIDE_META.fishing,
            '<span class="tag-badge biome">17 Crate Pairs</span>',
            `<div class="hero-stat"><span class="hero-stat-lbl">Quest Fish</span><span class="hero-stat-val">49 (41v + 8c)</span></div>`
          ) +
          `<div class="card"><div class="empty-note">Fishing &amp; Crates hub is the canonical home for all fishing mechanics &amp; crate loot (moved out of Biomes).</div></div>`;
        el.detailBody.scrollTop = 0;
      }
    } else if (guideId === "mechanics") renderMechanicsGuide(opts);
    else if (guideId === "calamity-modes") renderCalamityModesGuide(opts);
    else if (guideId === "rogue-stealth") renderRogueStealthGuide(opts);
    else if (guideId === "arsenal-abyss") renderArsenalAbyssGuide(opts);
    else if (guideId === "tier-list") renderWeaponTierListGuide(opts);
    else if (guideId === "vanilla-changes") renderLazyVanillaChangesGuide(opts);
    else if (guideId === "combat-mechanics") renderLazyCombatMechanicsGuide(opts);
    else if (guideId === "wiki-encyclopedia") renderLazyWikiEncyclopediaGuide(opts);
    else if (guideId === "lore-archive") renderLazyLoreArchiveGuide(opts);
  }

  /* =====================================================================
   * 9. LAZY-LOADED CHUNK REFERENCE GUIDES (Phase 4 & 6)
   * ===================================================================== */
  function _renderLazyShell(guideId, title, icon, sub, tabs) {
    el.detailBody.innerHTML =
      renderRefSwitcherHtml(guideId) +
      `<div class="hero"><div class="hero-sprite"><span style="font-size:24px;">${icon}</span></div>` +
      `<div class="hero-info"><div class="hero-title-row"><h1 class="hero-name">${esc(title)}</h1><span class="mod-pill cal">Lazy Chunk</span></div>` +
      `<div class="hero-sub">${esc(sub)}</div></div></div>` +
      `<div class="card" id="lazyGuideControls" style="margin-bottom:12px;">` +
      `<div class="filter-row" style="margin-bottom:8px;">${tabs.map((t, i) => `<button type="button" class="pill${i === 0 ? " active" : ""}" data-lazytab="${esc(t.id)}">${esc(t.label)}</button>`).join("")}</div>` +
      `<input type="search" id="lazyGuideFilter" class="inline-filter" placeholder="Filter entries..." aria-label="Filter entries" style="width:100%;max-width:360px;">` +
      `</div><div id="lazyGuideBody"><div class="card"><div class="empty-note">Loading data chunk…</div></div></div>`;
    el.detailBody.scrollTop = 0;
  }

  function _bindLazyTabs(tabs, renderTab) {
    let activeTab = tabs[0].id;
    let q = "";
    const draw = () => {
      const body = document.getElementById("lazyGuideBody");
      if (!body) return;
      body.innerHTML = renderTab(activeTab, q.trim().toLowerCase());
    };
    const controls = document.getElementById("lazyGuideControls");
    if (controls) {
      controls.addEventListener("click", (e) => {
        const b = e.target.closest("[data-lazytab]");
        if (!b) return;
        activeTab = b.dataset.lazytab;
        for (const x of controls.querySelectorAll("[data-lazytab]")) x.classList.toggle("active", x === b);
        draw();
      });
    }
    const fi = document.getElementById("lazyGuideFilter");
    if (fi) {
      fi.addEventListener("input", (e) => {
        q = e.target.value || "";
        draw();
      });
    }
    draw();
  }

  function _simpleTable(rows, headers) {
    if (!rows.length) return `<div class="card"><div class="empty-note">No matching entries.</div></div>`;
    return `<div class="card"><table class="data-table"><thead><tr>${headers.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>` +
      rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("") +
      `</tbody></table></div>`;
  }

  function renderLazyVanillaChangesGuide() {
    const tabs = [
      { id: "weapons", label: "Weapons (316)" },
      { id: "tools", label: "Tools (93)" },
      { id: "drops", label: "Drops (71)" },
      { id: "armor", label: "Armor & Wings" },
      { id: "buffs", label: "Buffs (15)" },
      { id: "shimmer", label: "Shimmer Exceptions (102)" },
      { id: "dr", label: "Enemy DR (84)" },
    ];
    _renderLazyShell("vanilla-changes", "Vanilla Changes & Rebalances", "⚖", "Complete Calamity v2.2.4 tables parsed from official Vanilla changes pages", tabs);
    CD.loadChunk("vanilla-changes", "vanillaChanges").then((vc) => {
      if (!vc || !document.getElementById("lazyGuideBody")) return;
      _bindLazyTabs(tabs, (tab, q) => {
        const hit = (s) => !q || String(s || "").toLowerCase().includes(q);
        if (tab === "weapons") {
          const rows = (vc.weaponBalance || []).filter((x) => hit(x.item) || hit((x.changes || []).join(" ")))
            .map((x) => [esc(x.item), esc((x.changes || []).join(" · "))]);
          return _simpleTable(rows, ["Weapon / Ammo", "Calamity Changes"]);
        }
        if (tab === "tools") {
          const rows = (vc.toolBalance || []).filter((x) => hit(x.item) || hit((x.changes || []).join(" ")))
            .map((x) => [esc(x.item), esc((x.changes || []).join(" · "))]);
          return _simpleTable(rows, ["Tool", "Calamity Changes"]);
        }
        if (tab === "drops") {
          const rows = (vc.dropChanges || []).filter((x) => hit(x.item) || hit(x.changes))
            .map((x) => [esc(x.item), esc(x.changes)]);
          return _simpleTable(rows, ["Item", "Updated Drop"]);
        }
        if (tab === "armor") {
          const rows = [
            ...(vc.armorChanges?.sets || []).map((x) => [esc(x.set), "Armor Set", esc(x.changes)]),
            ...(vc.wingChanges || []).map((x) => [esc(x.item), "Wing", esc(x.changes)]),
          ].filter((r) => hit(r[0]) || hit(r[2]));
          return _simpleTable(rows, ["Name", "Type", "Calamity Changes"]);
        }
        if (tab === "buffs") {
          const rows = (vc.buffChanges || []).filter((x) => hit(x.buff) || hit(x.changes))
            .map((x) => [esc(x.buff), esc(x.changes)]);
          return _simpleTable(rows, ["Buff", "Calamity Changes"]);
        }
        if (tab === "shimmer") {
          const list = (vc.shimmerExceptions || []).filter((n) => hit(n));
          return `<div class="card"><div class="chip-wrap">${list.map((n) => `<span class="chip">${esc(n)}</span>`).join("")}</div></div>`;
        }
        const rows = Object.entries(vc.enemyDr || {}).filter(([k, v]) => hit(k) || hit(v))
          .map(([k, v]) => [esc(k), esc(v)]);
        return _simpleTable(rows, ["Vanilla NPC", "Calamity DR"]);
      });
    });
  }

  function renderLazyCombatMechanicsGuide() {
    const tabs = [
      { id: "cooldowns", label: "Cooldown Rack (64)" },
      { id: "lifesteal", label: "Lifesteal (36)" },
      { id: "dodge", label: "Dodge & Death Prev" },
      { id: "pierce", label: "Pierce & Aggro" },
      { id: "rarity", label: "Rarity & HUD" },
      { id: "imm", label: "Item Immunities (70)" },
    ];
    _renderLazyShell("combat-mechanics", "Combat Sub-Mechanics & Cooldown Rack", "🛡", "Cooldown Rack, Dodge, Death Prevention, Lifesteal, Pierce Resist, i-Frames, Aggro, Rarity & HUD", tabs);
    CD.loadChunk("combat-mechanics", "combatMechanics").then((cm) => {
      if (!cm || !document.getElementById("lazyGuideBody")) return;
      _bindLazyTabs(tabs, (tab, q) => {
        const hit = (s) => !q || String(s || "").toLowerCase().includes(q);
        if (tab === "cooldowns") {
          const rows = (cm.cooldownRack || []).filter((x) => hit(x.name) || hit(x.group) || hit(x.detail))
            .map((x) => [esc(x.group), esc(x.name), esc(x.detail)]);
          return _simpleTable(rows, ["Category", "Cooldown", "Details"]);
        }
        if (tab === "lifesteal") {
          const rules = (cm.lifesteal?.rules || []).map((r) => `<li>${esc(r)}</li>`).join("");
          const rows = (cm.lifesteal?.items || []).filter((x) => hit(x.item) || hit(x.desc)).map((x) => [esc(x.item), esc(x.desc)]);
          return (rules ? `<div class="card" style="margin-bottom:10px;"><ul class="spawn-list">${rules}</ul></div>` : "") + _simpleTable(rows, ["Item", "Lifesteal"]);
        }
        if (tab === "dodge") {
          const dRows = (cm.dodge?.sources || []).filter((x) => hit(x.name) || hit(x.detail)).map((x) => [esc(x.name), "Dodge", esc(x.detail)]);
          const dpRows = (cm.deathPrevention?.sources || []).filter((x) => hit(x.name) || hit(x.detail)).map((x) => [esc(x.name), "Death Prev", esc(x.detail)]);
          const prio = (cm.deathPrevention?.priority || []).map(esc).join(" → ");
          return `<div class="card" style="margin-bottom:10px;"><strong>Death Prevention Priority:</strong> ${prio}</div>` + _simpleTable([...dpRows, ...dRows], ["Source", "Type", "Details"]);
        }
        if (tab === "pierce") {
          const pRows = (cm.pierceResistance?.rows || []).filter((x) => hit(x.name) || hit(x.detail)).map((x) => [esc(x.name), "Pierce Resist", esc(x.detail)]);
          const aRows = (cm.aggro?.items || []).filter((x) => hit(x.name) || hit(x.detail)).map((x) => [esc(x.name), "Aggro", esc(x.detail)]);
          return _simpleTable([...pRows, ...aRows], ["Entity / Item", "System", "Details"]);
        }
        if (tab === "rarity") {
          const rRows = (cm.rarityTable || []).filter((x) => hit(x.name) || hit(x.detail)).map((x) => [esc(x.group), esc(x.name), esc(x.detail)]);
          return _simpleTable(rRows, ["Section", "Tier / Item", "Details"]);
        }
        const iRows = (cm.debuffDetails?.itemImmunities || []).filter((x) => hit(x.item) || hit(x.debuff)).map((x) => [esc(x.item), esc(x.debuff)]);
        return _simpleTable(iRows, ["Item", "Grants Immunity To"]);
      });
    });
  }

  function renderLazyWikiEncyclopediaGuide() {
    const tabs = [
      { id: "config", label: "Config (77)" },
      { id: "music", label: "OST Music (132)" },
      { id: "controls", label: "Controls (18)" },
      { id: "seeds", label: "Secret Seeds" },
      { id: "worldgen", label: "World Gen (27)" },
      { id: "dedicated", label: "Dedicated (184)" },
      { id: "mods", label: "Add-ons (19)" },
      { id: "modcalls", label: "Mod Calls (90)" },
    ];
    _renderLazyShell("wiki-encyclopedia", "Config, Secret Seeds, Music OST & Encyclopedia", "♪", "Configuration options, FTW/GFB seeds, full soundtrack, keybinds, world generation, Dedicated content & mods", tabs);
    CD.loadChunk("wiki-encyclopedia", "wikiEncyclopedia").then((we) => {
      if (!we || !document.getElementById("lazyGuideBody")) return;
      _bindLazyTabs(tabs, (tab, q) => {
        const hit = (s) => !q || String(s || "").toLowerCase().includes(q);
        if (tab === "config") {
          const rows = (we.configOptions || []).filter((x) => hit(x.name) || hit(x.section) || hit(x.desc)).map((x) => [esc(x.section), esc(x.name), esc(x.desc)]);
          return _simpleTable(rows, ["Section", "Option", "Details"]);
        }
        if (tab === "music") {
          const rows = (we.music || []).filter((x) => hit(x.track) || hit(x.section) || hit(x.desc) || hit(x.pack)).map((x) => [esc(x.pack), esc(x.section), x.url ? `<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.track)}</a>` : esc(x.track), esc(x.desc)]);
          return _simpleTable(rows, ["Mod", "Tier", "Track", "Plays In / Notes"]);
        }
        if (tab === "controls") {
          const rows = (we.gameControls || []).filter((x) => hit(x.control) || hit(x.desc)).map((x) => [esc(x.control), esc(x.defaultKey), esc(x.desc)]);
          return _simpleTable(rows, ["Control", "Default Key", "Description"]);
        }
        if (tab === "seeds") {
          const fmt = (label, secs) => (secs || []).map((s) => ({ s: `${label} · ${s.section}`, p: (s.points || []).join(" · ") }))
            .filter((x) => hit(x.s) || hit(x.p)).map((x) => [esc(x.s), esc(x.p)]);
          return _simpleTable([...fmt("FTW", we.secretSeeds?.forTheWorthy), ...fmt("GFB", we.secretSeeds?.getFixedBoi)], ["Seed Section", "Changes"]);
        }
        if (tab === "worldgen") {
          const rows = (we.worldGeneration || []).filter((x) => hit(x.pass) || hit(x.desc)).map((x) => [esc(x.step), esc(x.pass), esc(x.desc)]);
          return _simpleTable(rows, ["#", "Generation Pass", "Notes"]);
        }
        if (tab === "dedicated") {
          const rows = (we.dedicatedContent || []).filter((x) => hit(x.item) || hit(x.by) || hit(x.reason)).map((x) => [esc(x.item), esc(x.by), esc(x.reason)]);
          return _simpleTable(rows, ["Item", "Dedicated To", "Reason"]);
        }
        if (tab === "mods") {
          const rows = (we.communityMods || []).filter((x) => hit(x.name) || hit(x.section) || hit(x.desc)).map((x) => [esc(x.section), esc(x.name), esc(x.desc)]);
          return _simpleTable(rows, ["Category", "Mod", "Description"]);
        }
        const rows = (we.modCalls || []).filter((x) => hit(x.call) || hit(x.category) || hit(x.desc)).map((x) => [esc(x.category), `<code>${esc(x.call)}</code>`, esc(x.desc)]);
        return _simpleTable(rows, ["Category", "Call", "Description"]);
      });
    });
  }

  function renderLazyLoreArchiveGuide() {
    const tabs = [
      { id: "lore", label: "Lore Items (54)" },
      { id: "logs", label: "Draedon's Logs (5)" },
      { id: "status", label: "Status Messages (265)" },
    ];
    _renderLazyShell("lore-archive", "Lore Corpus, Draedon's Logs & Status Messages", "📜", "Full Yharim Lore item texts, all 5 Draedon's Logs, and 265 progression/boss/event status messages", tabs);
    CD.loadChunk("lore-dialogue", "loreDialogue").then((ld) => {
      if (!ld || !document.getElementById("lazyGuideBody")) return;
      _bindLazyTabs(tabs, (tab, q) => {
        const hit = (s) => !q || String(s || "").toLowerCase().includes(q);
        if (tab === "lore") {
          const rows = (ld.loreItems || []).filter((x) => hit(x.item) || hit(x.text)).map((x) => [`<strong>${esc(x.item)}</strong>`, esc(x.text)]);
          return _simpleTable(rows, ["Lore Item", "Full Lore Text"]);
        }
        if (tab === "logs") {
          const items = (ld.draedonLogs || []).filter((x) => hit(x.item) || hit((x.pages || []).join(" ")));
          if (!items.length) return `<div class="card"><div class="empty-note">No matching logs.</div></div>`;
          return items.map((lg) => `<div class="card" style="margin-bottom:10px;"><h3 style="margin:0 0 6px;">${esc(lg.item)}</h3>${(lg.pages || []).map((p) => `<p style="margin:6px 0;font-size:13px;line-height:1.5;">${esc(p)}</p>`).join("")}</div>`).join("");
        }
        const rows = (ld.statusMessages || []).filter((x) => hit(x.section) || hit(x.message) || hit(x.trigger)).map((x) => [esc(x.section), esc(x.message), esc(x.trigger)]);
        return _simpleTable(rows, ["Category", "Message", "Trigger"]);
      });
    });
  }

  /* =====================================================================
   * 10. WEAPON TIER LIST (All 1,156 Weapons × 6 Classes × 19 Stages)
   * ===================================================================== */
  function renderWeaponTierListGuide(opts = {}) {
    const meta = {
      id: "tier-list",
      title: "Weapon Tier List (All Classes × 19 Stages)",
      short: "Weapon Tier List",
      icon: "🏆",
      color: "var(--gold)",
      heroItem: "Ark of the Cosmos",
      wikiUrl: "https://calamitymod.wiki.gg/wiki/Guide:Class_setups",
      sub: "Every Terraria 1.4.4.9 & Calamity v2.2.4 weapon ranked S–D across all 6 classes and 19 progression stages",
    };
    el.detailBody.innerHTML =
      renderRefSwitcherHtml("tier-list") +
      renderHero(
        meta,
        `<span class="mod-pill cal">Lazy Chunk</span><span class="tag-badge">1,156 Weapons</span>`,
        `<div class="hero-stat"><span class="hero-stat-lbl">Classes</span><span class="hero-stat-val">6</span></div>` +
          `<div class="hero-stat"><span class="hero-stat-lbl">Stages</span><span class="hero-stat-val">19</span></div>` +
          `<div class="hero-stat"><span class="hero-stat-lbl">Tiers</span><span class="hero-stat-val">S · A · B · C · D</span></div>`
      ) +
      `<div class="card tl-controls" id="tlControls">` +
      `<div class="tl-stage-bar">` +
      `<button type="button" class="t-btn nav-btn" id="tlPrevStage" title="Previous stage">◀</button>` +
      `<select id="tlStageSelect" class="tl-select" aria-label="Progression stage"><option value="all">Loading stages…</option></select>` +
      `<button type="button" class="t-btn nav-btn" id="tlNextStage" title="Next stage">▶</button>` +
      `<input type="search" id="tlSearch" class="inline-filter tl-search" placeholder="Filter weapon, tag, or rationale..." aria-label="Filter weapons">` +
      `</div>` +
      `<div class="filter-row" id="tlClassPills" aria-label="Class filter"></div>` +
      `<div class="tl-subrow">` +
      `<div class="seg-group" id="tlModPills" aria-label="Mod filter">` +
      `<button type="button" class="seg-btn active" data-tl-mod="all">All Mods</button>` +
      `<button type="button" class="seg-btn" data-tl-mod="calamity">Calamity</button>` +
      `<button type="button" class="seg-btn" data-tl-mod="vanilla">Vanilla</button>` +
      `<button type="button" class="seg-btn" data-tl-mod="modified">Modified</button>` +
      `</div>` +
      `<button type="button" class="seg-btn mat-toggle" id="tlCsToggle" aria-pressed="false" title="Show only official Guide:Class setups weapons">★ Class Setups Only</button>` +
      `</div>` +
      `</div>` +
      `<div id="tlSummary" class="tl-summary"></div>` +
      `<div id="tlBoard" class="tl-board"><div class="card"><div class="empty-note">Loading weapon tier list…</div></div></div>`;
    el.detailBody.scrollTop = 0;

    CD.loadChunk("weapon-tier-list", "weaponTierList").then((wtl) => {
      const board = document.getElementById("tlBoard");
      const summary = document.getElementById("tlSummary");
      const stageSel = document.getElementById("tlStageSelect");
      const classPills = document.getElementById("tlClassPills");
      const modPills = document.getElementById("tlModPills");
      const csToggle = document.getElementById("tlCsToggle");
      const searchInp = document.getElementById("tlSearch");
      const prevBtn = document.getElementById("tlPrevStage");
      const nextBtn = document.getElementById("tlNextStage");
      if (!wtl || !board || !stageSel) return;

      const stages = wtl.stages || [];
      const entries = wtl.entries || [];
      const stageById = new Map(stages.map((st) => [st.id, st]));
      const CLASSES = ["All", "Melee", "Ranged", "Magic", "Summon", "Rogue", "Classless"];
      const TIERS = ["S", "A", "B", "C", "D"];
      const TIER_DESC = {
        S: "Meta BiS & Carry",
        A: "Top Picks / Class Setups",
        B: "Solid & Viable",
        C: "Situational / Niche",
        D: "Outclassed / Novelty",
      };

      let selStage = opts.stage != null && String(opts.stage) !== "" ? String(opts.stage) : "all";
      if (selStage !== "all" && !stageById.has(Number(selStage))) selStage = "all";
      let selCls = opts.cls && CLASSES.includes(opts.cls) ? opts.cls : "Melee";
      let selMod = "all";
      let csOnly = false;
      let q = "";

      stageSel.innerHTML =
        `<option value="all">All Stages (0–18 · ${entries.length} weapons)</option>` +
        stages
          .map((st) => `<option value="${st.id}">${st.id}. ${esc(st.title)} (${esc(st.phase)})</option>`)
          .join("");
      stageSel.value = selStage;

      function updateClassPills() {
        const scoped = selStage === "all" ? entries : entries.filter((e) => e.s === Number(selStage));
        const counts = new Map();
        for (const e of scoped) counts.set(e.c, (counts.get(e.c) || 0) + 1);
        classPills.innerHTML = CLASSES.map((c) => {
          const n = c === "All" ? scoped.length : counts.get(c) || 0;
          const active = c === selCls ? " active" : "";
          return `<button type="button" class="pill${active}" data-tl-cls="${esc(c)}">${esc(c)} <span class="tl-pill-cnt">${n}</span></button>`;
        }).join("");
      }

      function updateSteppers() {
        if (!prevBtn || !nextBtn) return;
        if (selStage === "all") {
          prevBtn.disabled = false;
          nextBtn.disabled = false;
        } else {
          const idx = Number(selStage);
          prevBtn.disabled = idx <= 0;
          nextBtn.disabled = idx >= stages.length - 1;
        }
      }

      function draw() {
        updateClassPills();
        updateSteppers();
        const lowQ = q.trim().toLowerCase();
        const filtered = entries.filter((e) => {
          if (selStage !== "all" && e.s !== Number(selStage)) return false;
          if (selCls !== "All" && e.c !== selCls) return false;
          if (csOnly && !e.cs) return false;
          const it = getItem(e.n);
          const itemMod = it?.mod || "vanilla";
          if (selMod !== "all" && itemMod !== selMod) return false;
          if (lowQ) {
            const hay = `${e.n} ${e.tag} ${e.why} ${e.c}`.toLowerCase();
            if (!hay.includes(lowQ)) return false;
          }
          return true;
        });

        const byTier = { S: [], A: [], B: [], C: [], D: [] };
        for (const e of filtered) {
          if (byTier[e.t]) byTier[e.t].push(e);
        }

        // Summary bar
        const stObj = selStage === "all" ? null : stageById.get(Number(selStage));
        const bossHtml = stObj && stObj.bosses?.length
          ? `<div class="tl-boss-chips"><span class="tl-sum-lbl">Bosses:</span>${stObj.bosses
              .map((bn) => `<button type="button" class="tag-badge boss" data-boss="${esc(bn)}" style="cursor:pointer;">${esc(bn)}</button>`)
              .join("")}</div>`
          : `<div class="tl-boss-chips"><span class="tl-sum-lbl">Showing:</span><span class="tag-badge">${filtered.length} weapon${filtered.length === 1 ? "" : "s"}</span></div>`;
        const tierBadges = TIERS.map((t) => `<span class="tl-sum-badge tl-${t}">${t}: ${byTier[t].length}</span>`).join("");
        summary.innerHTML = `<div class="tl-summary-inner">${bossHtml}<div class="tl-sum-tiers">${tierBadges}</div></div>`;

        if (!filtered.length) {
          board.innerHTML = `<div class="card"><div class="empty-note">No weapons match the current filters.</div></div>`;
          return;
        }

        board.innerHTML = TIERS.map((t) => {
          const list = byTier[t];
          if (!list.length) return "";
          const tiles = list
            .map((e) => {
              const it = getItem(e.n);
              const spr = it ? spriteHtml(it) : "";
              const rCls = it ? rarityClass(it.r) : "";
              const rSty = it && typeof rarityStyleAttr === "function" ? rarityStyleAttr(it) : "";
              const dmg = it?.st?.dmg ? `${it.st.dmg} dmg` : "";
              const stageTag = selStage === "all" ? `<span class="tl-chip-stg">S${e.s}</span>` : "";
              const csStar = e.cs ? `<span class="tl-cs-star" title="Official Guide:Class setups pick">★</span>` : "";
              const modMini = modPillMini(it?.mod);
              return (
                `<button type="button" class="tl-item" data-open="${esc(e.n)}" title="${esc(e.why)}">` +
                `<span class="sprite-box tl-spr">${spr}</span>` +
                `<span class="tl-item-body">` +
                `<span class="tl-item-name ${rCls}"${rSty ? ` style="${esc(rSty)}"` : ""}>${csStar}${esc(e.n)}</span>` +
                `<span class="tl-meta">${stageTag}${modMini}<span class="tl-tag">${esc(e.tag)}</span>${dmg ? `<span class="tl-dmg">${esc(dmg)}</span>` : ""}</span>` +
                `</span>` +
                `</button>`
              );
            })
            .join("");
          return (
            `<div class="tl-row">` +
            `<div class="tl-label tl-${t}" title="${esc(TIER_DESC[t])}"><span class="tl-letter">${t}</span><span class="tl-cnt">${list.length}</span></div>` +
            `<div class="tl-items">${tiles}</div>` +
            `</div>`
          );
        }).join("");
      }

      stageSel.addEventListener("change", () => {
        selStage = stageSel.value;
        draw();
      });
      if (prevBtn) {
        prevBtn.addEventListener("click", () => {
          if (selStage === "all") selStage = String(stages.length - 1);
          else selStage = String(Math.max(0, Number(selStage) - 1));
          stageSel.value = selStage;
          draw();
        });
      }
      if (nextBtn) {
        nextBtn.addEventListener("click", () => {
          if (selStage === "all") selStage = "0";
          else selStage = String(Math.min(stages.length - 1, Number(selStage) + 1));
          stageSel.value = selStage;
          draw();
        });
      }
      classPills.addEventListener("click", (e) => {
        const b = e.target.closest("[data-tl-cls]");
        if (!b) return;
        selCls = b.dataset.tlCls;
        draw();
      });
      modPills.addEventListener("click", (e) => {
        const b = e.target.closest("[data-tl-mod]");
        if (!b) return;
        selMod = b.dataset.tlMod;
        for (const x of modPills.querySelectorAll("[data-tl-mod]")) {
          x.classList.toggle("active", x === b);
        }
        draw();
      });
      csToggle.addEventListener("click", () => {
        csOnly = !csOnly;
        csToggle.classList.toggle("active", csOnly);
        csToggle.setAttribute("aria-pressed", String(csOnly));
        draw();
      });
      searchInp.addEventListener("input", (e) => {
        q = e.target.value || "";
        draw();
      });

      draw();
    });
  }

  CD.GUIDE_META = GUIDE_META;
  CD.renderRefSwitcherHtml = renderRefSwitcherHtml;
  CD.renderPlayerGuide = renderPlayerGuide;
  CD.renderGuide = renderPlayerGuide;
  CD.openGuide = (guideId, opts) => {
    if (typeof CD.selectRefPage === "function") CD.selectRefPage(guideId, opts);
    else renderPlayerGuide(guideId, opts);
  };
})();
