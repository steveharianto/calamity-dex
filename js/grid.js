/* CalamityDex — 5-Class Progression Grid Matrix (19 stages × 7 item cols + Stage) */
(() => {
  "use strict";

  const CD = window.CalamityDex;
  if (!CD) return;

  const {
    PROGRESSION_GRID,
    PG_COLS,
    ITEMS,
    ARMOR_SETS,
    bossByName,
    bossByAlias,
    bagToBoss,
    el,
    resolveItemByName,
    pickPrimaryRecipe,
    getQuickHint,
    esc,
    highlightNumbersHtml,
    spriteHtml,
    rarityClass,
    rarityHex,
    rarityStyleAttr,
    modBadgeHtml,
    primaryStatChip,
    renderIngredientRow,
    showTooltip,
    positionTooltip,
    hideTooltip,
    openGroupModal,
  } = CD;

  const STAGES = (PROGRESSION_GRID && Array.isArray(PROGRESSION_GRID.stages) && PROGRESSION_GRID.stages) || CD.BANDS || [];
  const COLS = Array.isArray(PG_COLS) && PG_COLS.length
    ? PG_COLS
    : ["Melee", "Ranged", "Magic", "Summon", "Rogue", "Armor", "Acc"];
  const WEAPON_COLS = COLS.filter((c) => c !== "Armor" && c !== "Acc");
  const DEFAULT_CELL_LIMIT = 6;

  let pgBuilt = false;
  const pgLimits = new Map();
  const collapsedPhases = new Set();
  let pgGridData = null;
  let pgHighlightedBand = "";
  let pgModFilter = "all"; // "all" | "calamity"
  let pgActiveSel = null;
  let pgToggleEl = null;

  function numericRarity(r, hm) {
    if (r === "da") {
      if (hm >= 2) return 11;
      if (hm === 1) return 6;
      return 3;
    }
    const v = Number(r);
    return Number.isFinite(v) ? v : 0;
  }

  function maxNumInStr(s) {
    const m = String(s || "").match(/\d+/g);
    return m ? Math.max(...m.map(Number)) : 0;
  }

  function stageForRarity(r, hm) {
    const v = numericRarity(r, hm);
    if (v <= 1) return STAGES[0] ? STAGES[0].id : 0;
    if (v >= 16) return STAGES.length ? STAGES[STAGES.length - 1].id : 18;
    for (const st of STAGES) {
      if (Array.isArray(st.rarityRange) && v >= st.rarityRange[0] && v <= st.rarityRange[1]) {
        return st.id;
      }
    }
    // Fallback proportional clamp
    return Math.max(0, Math.min(STAGES.length - 1, Math.round(v)));
  }

  const bossStageMap = new Map();
  for (const st of STAGES) {
    for (const bn of st.bosses || []) {
      if (!bossStageMap.has(bn)) bossStageMap.set(bn, st.id);
    }
  }

  function fallbackStageOfItem(it) {
    const r = it.r;
    if (r === -12 || r === -13) {
      if (it.loot) {
        for (const l of it.loot) {
          const bn = bagToBoss.get(l.src);
          if (bn && bossStageMap.has(bn)) return bossStageMap.get(bn);
        }
      }
      if (it.drops) {
        for (const d of it.drops) {
          const b = bossByAlias.get(String(d.src || "").toLowerCase());
          if (b && bossStageMap.has(b.name)) return bossStageMap.get(b.name);
        }
      }
      if (it.hm >= 2) return Math.min(13, Math.max(0, STAGES.length - 1));
      if (it.hm === 1) return Math.min(8, Math.max(0, STAGES.length - 1));
      return Math.min(1, Math.max(0, STAGES.length - 1));
    }
    return stageForRarity(r, it.hm || 0);
  }

  function makeSetEntry(setName, setObj, curated) {
    const pieces = (setObj.pieces || []).map(resolveItemByName).filter(Boolean);
    const maxR = pieces.length
      ? Math.max(...pieces.map((p) => numericRarity(p.r, p.hm || 0)))
      : 0;
    const maxDef = maxNumInStr(setObj.def);
    const mod = setObj.mod || (pieces.some((p) => p.mod === "calamity") ? "calamity" : "vanilla");
    const rep = pieces[0] || null;
    return {
      kind: "set",
      name: setName,
      set: setObj,
      pieces,
      rep,
      maxR,
      r: rep ? rep.r : maxR,
      customColor: rep ? rep.customColor : null,
      maxDef,
      mod,
      curated: !!curated,
    };
  }

  function makeItemEntry(item, curated) {
    return {
      kind: "item",
      name: item.name,
      item,
      r: item.r,
      customColor: item.customColor,
      st: item.st,
      fx: item.fx,
      mod: item.mod || "vanilla",
      maxDef: item.st?.def || 0,
      curated: !!curated,
    };
  }

  function buildModToggleControl() {
    pgToggleEl = document.querySelector("#gridView .pg-mod-toggle") || document.querySelector(".pg-mod-toggle");
    if (!pgToggleEl) {
      const controls = document.querySelector("#gridView .pg-controls");
      if (!controls) return;
      pgToggleEl = document.createElement("div");
      pgToggleEl.className = "pg-mod-toggle seg-group";
      pgToggleEl.setAttribute("role", "group");
      pgToggleEl.setAttribute("aria-label", "Gear source filter");
      controls.prepend(pgToggleEl);
    }

    const existingBtns = pgToggleEl.querySelectorAll("[data-pg-mod]");
    if (!existingBtns.length) {
      pgToggleEl.innerHTML = [
        `<button type="button" class="seg-btn active" data-pg-mod="all" aria-pressed="true">All Gear</button>`,
        `<button type="button" class="seg-btn" data-pg-mod="calamity" aria-pressed="false">Calamity Only</button>`,
      ].join("");
    }

    pgToggleEl.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-pg-mod]");
      if (!btn) return;
      const val = btn.dataset.pgMod === "calamity" ? "calamity" : "all";
      if (val === pgModFilter) return;
      pgModFilter = val;
      for (const b of pgToggleEl.querySelectorAll("[data-pg-mod]")) {
        const on = b.dataset.pgMod === val;
        b.classList.toggle("active", on);
        b.setAttribute("aria-pressed", String(on));
      }
      renderPgMatrix();
    });

    const controls = pgToggleEl.parentElement;
    if (controls && !controls.querySelector("#pgTierListBtn")) {
      const tlBtn = document.createElement("button");
      tlBtn.type = "button";
      tlBtn.id = "pgTierListBtn";
      tlBtn.className = "t-btn nav-btn";
      tlBtn.title = "Open Weapon Tier List (all 1,156 weapons × 6 classes × 19 stages)";
      tlBtn.textContent = "🏆 Tier List";
      tlBtn.addEventListener("click", () => {
        if (typeof CD.openGuide === "function") CD.openGuide("tier-list");
        else location.hash = "#ref=tier-list";
      });
      controls.appendChild(tlBtn);
    }
  }

  function ensureProgressionGridBuilt() {
    if (pgBuilt) return;
    pgBuilt = true;

    const stageIdxById = new Map();
    STAGES.forEach((st, idx) => stageIdxById.set(st.id, idx));

    pgGridData = STAGES.map(() => {
      const row = {};
      for (const col of COLS) row[col] = [];
      return row;
    });

    const seenKeys = STAGES.map(() => {
      const row = {};
      for (const col of COLS) row[col] = new Set();
      return row;
    });

    // 1. Populate exact curated ClassSetups picks first (preserving wiki order)
    for (let sIdx = 0; sIdx < STAGES.length; sIdx++) {
      const st = STAGES[sIdx];
      const curated = st.curated || {};
      for (const col of COLS) {
        const list = curated[col];
        if (!Array.isArray(list)) continue;
        for (const rawName of list) {
          if (!rawName || seenKeys[sIdx][col].has(rawName)) continue;
          if (col === "Armor") {
            const setObj = ARMOR_SETS[rawName];
            if (setObj) {
              pgGridData[sIdx].Armor.push(makeSetEntry(rawName, setObj, true));
              seenKeys[sIdx].Armor.add(rawName);
            } else {
              const piece = resolveItemByName(rawName);
              if (piece) {
                pgGridData[sIdx].Armor.push(makeItemEntry(piece, true));
                seenKeys[sIdx].Armor.add(piece.name);
              }
            }
          } else {
            const it = resolveItemByName(rawName);
            if (it && !seenKeys[sIdx][col].has(it.name)) {
              pgGridData[sIdx][col].push(makeItemEntry(it, true));
              seenKeys[sIdx][col].add(it.name);
            }
          }
        }
      }
    }

    // 2. Fallback auto-fill from rarityRange / boss drops (appended behind curated picks)
    const fallbackBuckets = STAGES.map(() => {
      const row = {};
      for (const col of COLS) row[col] = [];
      return row;
    });

    for (const it of ITEMS) {
      const stageId = fallbackStageOfItem(it);
      const sIdx = stageIdxById.get(stageId);
      if (sIdx == null) continue;
      if (it.cat === "weapons" && it.st && it.st.cls && fallbackBuckets[sIdx][it.st.cls]) {
        if (!seenKeys[sIdx][it.st.cls].has(it.name)) {
          fallbackBuckets[sIdx][it.st.cls].push(makeItemEntry(it, false));
          seenKeys[sIdx][it.st.cls].add(it.name);
        }
      } else if (it.cat === "accessories" && fallbackBuckets[sIdx].Acc) {
        if (!seenKeys[sIdx].Acc.has(it.name)) {
          fallbackBuckets[sIdx].Acc.push(makeItemEntry(it, false));
          seenKeys[sIdx].Acc.add(it.name);
        }
      }
    }

    for (const [setName, setObj] of Object.entries(ARMOR_SETS)) {
      const entry = makeSetEntry(setName, setObj, false);
      const stageId = stageForRarity(entry.maxR, setObj.hm || 0);
      const sIdx = stageIdxById.get(stageId);
      if (sIdx == null || seenKeys[sIdx].Armor.has(setName)) continue;
      fallbackBuckets[sIdx].Armor.push(entry);
      seenKeys[sIdx].Armor.add(setName);
    }

    for (let sIdx = 0; sIdx < STAGES.length; sIdx++) {
      for (const cls of WEAPON_COLS) {
        fallbackBuckets[sIdx][cls].sort(
          (a, b) => ((b.st?.dmg || 0) - (a.st?.dmg || 0)) || a.name.localeCompare(b.name)
        );
        pgGridData[sIdx][cls].push(...fallbackBuckets[sIdx][cls]);
      }
      fallbackBuckets[sIdx].Armor.sort((a, b) => (b.maxDef - a.maxDef) || a.name.localeCompare(b.name));
      pgGridData[sIdx].Armor.push(...fallbackBuckets[sIdx].Armor);

      fallbackBuckets[sIdx].Acc.sort(
        (a, b) =>
          ((b.st?.def || 0) - (a.st?.def || 0)) ||
          ((b.fx?.length || 0) - (a.fx?.length || 0)) ||
          a.name.localeCompare(b.name)
      );
      pgGridData[sIdx].Acc.push(...fallbackBuckets[sIdx].Acc);
    }

    // 3. Stage selector grouped by phase
    if (el.pgStageSelect) {
      const phaseGroups = [];
      let curGroup = null;
      for (const st of STAGES) {
        const phaseName = st.phase || "Progression";
        if (!curGroup || curGroup.phase !== phaseName) {
          curGroup = { phase: phaseName, stages: [] };
          phaseGroups.push(curGroup);
        }
        curGroup.stages.push(st);
      }
      el.pgStageSelect.innerHTML =
        '<option value="">All stages (no highlight)</option>' +
        phaseGroups
          .map(
            (g) =>
              `<optgroup label="${esc(g.phase)}">` +
              g.stages
                .map((st) => {
                  const lbl = st.label || st.title || `Stage ${st.id}`;
                  const rule = st.rule || st.sub || "";
                  return `<option value="${st.id}">Stage ${st.id}: ${esc(lbl)}${rule ? ` (${esc(rule)})` : ""}</option>`;
                })
                .join("") +
              "</optgroup>"
          )
          .join("");
    }

    // 4. Mobile class filter bar (includes Rogue)
    if (el.pgMobileClassBar) {
      const mobileCols = [
        ["all", "All"],
        ...COLS.map((c) => [c, c === "Armor" ? "Armor" : c]),
      ];
      el.pgMobileClassBar.innerHTML = mobileCols
        .map(
          ([key, lbl]) =>
            `<button type="button" role="tab" aria-selected="${key === "all"}" class="pg-cls-pill${key === "all" ? " active" : ""}" data-pg-filter="${esc(key)}">${esc(lbl)}</button>`
        )
        .join("");
    }

    buildModToggleControl();
    renderPgMatrix();
  }

  function getFilteredList(stageIdx, col) {
    const raw = (pgGridData[stageIdx] && pgGridData[stageIdx][col]) || [];
    if (pgModFilter === "calamity") {
      return raw.filter((entry) => entry.mod === "calamity");
    }
    return raw;
  }

  function pgStatLabel(entry, col) {
    if (col === "Armor") return entry.maxDef ? `${entry.maxDef} DEF` : "SET";
    if (col === "Acc") {
      if (entry.st?.def) return `${entry.st.def} DEF`;
      if (entry.fx?.length) return `${entry.fx.length} FX`;
      return "ACC";
    }
    return entry.st?.dmg != null ? `${entry.st.dmg}` : "—";
  }

  function renderPgCell(stageIdx, col) {
    const st = STAGES[stageIdx];
    const list = getFilteredList(stageIdx, col);
    if (!list.length) return '<span style="color:var(--dim);font-size:12px;">—</span>';
    const key = `${st.id}:${col}`;
    const limit = pgLimits.get(key) || DEFAULT_CELL_LIMIT;
    const shown = list.slice(0, limit);
    const rem = list.length - shown.length;
    const lazy = stageIdx >= 2 || limit > DEFAULT_CELL_LIMIT;

    let html = '<div class="pg-cell-grid">';
    for (const entry of shown) {
      const isSet = entry.kind === "set";
      const sprItem = isSet ? (entry.rep || entry.pieces[0]) : entry.item;
      const type = isSet ? "set" : "item";
      const rCol = rarityHex(isSet ? entry.maxR : entry.r, entry.customColor);
      const sel = pgActiveSel && pgActiveSel.type === type && pgActiveSel.key === entry.name ? " active" : "";
      const calCls = entry.mod === "calamity" ? " is-cal" : entry.mod === "modified" ? " is-mod" : "";
      const titleSuffix = entry.curated ? " · ClassSetups pick" : "";
      html += `
        <button type="button" class="pg-tile${sel}${calCls}" data-pg-type="${type}" data-pg-key="${esc(entry.name)}" style="border-top:3px solid ${esc(rCol)}" aria-label="${esc(entry.name + titleSuffix)}">
          <div class="pg-tile-img">${spriteHtml(sprItem, entry.name, false, lazy)}</div>
          <span class="pg-tile-stat">${esc(pgStatLabel(entry, col))}</span>
        </button>
      `;
    }
    if (rem > 0) {
      const nextStep = limit === DEFAULT_CELL_LIMIT ? Math.min(28, list.length) : list.length;
      html += `<button type="button" class="pg-tile-more" data-pg-expand="${esc(key)}" data-pg-next="${nextStep}" title="Show more (${rem} remaining)">+${rem}</button>`;
    } else if (limit > DEFAULT_CELL_LIMIT && list.length > DEFAULT_CELL_LIMIT) {
      html += `<button type="button" class="pg-tile-more" data-pg-collapse="${esc(key)}" title="Collapse to top ${DEFAULT_CELL_LIMIT}">−</button>`;
    }
    html += "</div>";
    return html;
  }

  function phaseKeyOf(phase) {
    const p = String(phase || "").toLowerCase();
    if (p.includes("pre")) return "pre";
    if (p.includes("post-moon") || p.includes("postml") || p.includes("post-ml")) return "postml";
    if (p.includes("endgame") || p.includes("boss rush")) return "endgame";
    if (p.includes("hardmode") || p === "hm") return "hm";
    return "pre";
  }

  function renderPgMatrix() {
    if (!el.pgMatrixBody) return;
    const phaseCounts = new Map();
    for (const st of STAGES) {
      const ph = st.phase || "Progression";
      phaseCounts.set(ph, (phaseCounts.get(ph) || 0) + 1);
    }

    let html = "";
    let lastPhase = "";

    for (let sIdx = 0; sIdx < STAGES.length; sIdx++) {
      const st = STAGES[sIdx];
      const phase = st.phase || "Progression";
      const isCollapsed = collapsedPhases.has(phase);

      if (phase !== lastPhase) {
        lastPhase = phase;
        const count = phaseCounts.get(phase) || 0;
        const phaseKey = phaseKeyOf(phase);
        html += `<tr class="pg-phase-row${isCollapsed ? " is-collapsed" : ""}" data-phase="${phaseKey}" data-pg-phase="${esc(phase)}">
          <th colspan="${COLS.length + 1}" scope="colgroup">
            <button type="button" class="pg-phase-btn" data-pg-phase-toggle="${esc(phase)}" aria-expanded="${!isCollapsed}" style="all:unset;display:flex;align-items:center;gap:8px;width:100%;cursor:pointer;">
              <span class="pg-phase-chev" aria-hidden="true">${isCollapsed ? "▸" : "▾"}</span>
              <span class="pg-phase-title">${esc(phase)}</span>
              <span class="pg-phase-count" style="opacity:0.75;font-weight:700;">${count} stage${count === 1 ? "" : "s"}</span>
            </button>
          </th>
        </tr>`;
      }

      const isHl = pgHighlightedBand !== "" && Number(pgHighlightedBand) === st.id;
      const isDim = pgHighlightedBand !== "" && Number(pgHighlightedBand) !== st.id;
      const rowCls = [
        isHl ? "highlighted" : isDim ? "dimmed" : "",
        isCollapsed ? "hidden" : "",
      ].filter(Boolean).join(" ");

      const bossHtml = (st.bosses || [])
        .map((bn) => `<button type="button" class="pg-boss-chip" data-pg-type="boss" data-pg-key="${esc(bn)}">${esc(bn)}</button>`)
        .join("");
      const stageLabel = st.label || st.title || `Stage ${st.id}`;
      const stageRule = st.rule || st.sub || "";
      const rarityLbl = Array.isArray(st.rarityRange)
        ? `r ${st.rarityRange[0]}${st.rarityRange[1] !== st.rarityRange[0] ? `–${st.rarityRange[1]}` : ""}`
        : "";

      html += `<tr class="${rowCls}" data-band="${st.id}" data-phase="${esc(phase)}">
        <th class="pg-row-hdr" scope="row">
          <div class="pg-stage-num">Stage ${st.id}${rarityLbl ? ` · ${esc(rarityLbl)}` : ""}</div>
          <div class="pg-stage-name">${esc(stageLabel)}</div>
          ${stageRule ? `<div class="pg-stage-rule">${esc(stageRule)}</div>` : ""}
          ${bossHtml ? `<div class="pg-boss-chips">${bossHtml}</div>` : ""}
        </th>`;
      for (const col of COLS) {
        html += `<td data-pg-cell="${st.id}:${col}" data-pg-col-name="${esc(col)}">${renderPgCell(sIdx, col)}</td>`;
      }
      html += "</tr>";
    }
    el.pgMatrixBody.innerHTML = html;
  }

  function openPgDrawer(type, key) {
    pgActiveSel = { type, key };
    for (const tile of el.pgMatrixBody.querySelectorAll(".pg-tile")) {
      tile.classList.toggle("active", tile.dataset.pgType === type && tile.dataset.pgKey === key);
    }

    if (type === "boss") {
      const b = bossByName.get(key);
      if (!b) return;
      el.pgDrawerTitle.textContent = b.name;
      const badge = modBadgeHtml ? modBadgeHtml(b) : "";
      el.pgDrawerBody.innerHTML = `
        <div style="display:flex;align-items:center;gap:12px;">
          <div class="hero-sprite boss-sprite" style="width:56px;height:56px;">${spriteHtml(b, b.name, true)}</div>
          <div style="min-width:0;flex:1;">
            <div style="font-weight:800;font-size:16px;color:var(--boss);text-shadow:var(--outline);display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <span>${esc(b.name)}</span>${badge}
            </div>
            <div style="font-size:12px;color:var(--muted);margin-top:2px;">
              ${esc(b.tier || "Boss")}${b.hp ? ` · ${esc(b.hp)} HP` : ""}${b.dr ? ` · ${esc(b.dr)} DR` : ""}
            </div>
          </div>
        </div>
        <div class="card" style="margin:0;">
          <div class="cond-lbl">How to Spawn</div>
          <div style="font-size:13px;margin-bottom:8px;">${esc(b.shortSpawn || "")}</div>
          ${b.methods && b.methods.length ? `<ul class="spawn-list">${b.methods.map((m) => `<li>${highlightNumbersHtml(m)}</li>`).join("")}</ul>` : ""}
        </div>
        <button type="button" class="t-btn active" data-goto-boss="${esc(b.name)}" style="justify-content:center;">Open Full Boss Page →</button>
      `;
      el.pgDrawer.classList.remove("hidden");
      CD.syncDrawerBackdrop();
      return;
    }

    if (type === "set") {
      const s = ARMOR_SETS[key];
      if (!s) return;
      const firstPiece = s.pieces && s.pieces[0];
      const badge = modBadgeHtml ? modBadgeHtml(s) : "";
      el.pgDrawerTitle.textContent = key;
      el.pgDrawerBody.innerHTML = `
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <span class="stat-chip def">Total ${esc(s.def)} DEF</span>
          <span class="tag-badge">${(s.pieces || []).length} pieces</span>
          ${s.stealthCap ? `<span class="cls-pill rogue">+${esc(s.stealthCap)} Stealth</span>` : ""}
          ${badge}
        </div>
        ${s.bonus && s.bonus.length ? `<div class="fx-list">${s.bonus.map((b) => `<div class="fx-row">${highlightNumbersHtml(b)}</div>`).join("")}</div>` : ""}
        <div class="ing-list">
          ${(s.pieces || [])
            .map((pName) => {
              const pit = resolveItemByName(pName);
              const pStyle = pit && rarityStyleAttr ? rarityStyleAttr(pit) : "";
              return `
                <button type="button" class="ing-row" data-goto-item="${esc(pName)}">
                  <span class="ing-left">
                    <span class="sprite-box">${spriteHtml(pit, pName)}</span>
                    <span class="ing-name ${pit ? rarityClass(pit.r) : ""}" ${pStyle}>${esc(pName)}</span>
                  </span>
                  <span class="ing-hint">${pit && pit.st?.def !== undefined ? `${pit.st.def} DEF` : ""}</span>
                </button>
              `;
            })
            .join("")}
        </div>
        ${firstPiece ? `<button type="button" class="t-btn active" data-goto-item="${esc(firstPiece)}" style="justify-content:center;">Open Full Wiki Page →</button>` : ""}
      `;
      el.pgDrawer.classList.remove("hidden");
      CD.syncDrawerBackdrop();
      return;
    }

    const it = resolveItemByName(key);
    if (!it) return;
    const rec = pickPrimaryRecipe(it);
    const badge = modBadgeHtml ? modBadgeHtml(it) : "";
    const rStyle = rarityStyleAttr ? rarityStyleAttr(it) : "";
    el.pgDrawerTitle.textContent = it.name;
    el.pgDrawerBody.innerHTML = `
      <div style="display:flex;align-items:center;gap:12px;">
        <div class="hero-sprite" style="width:52px;height:52px;">${spriteHtml(it, it.name, true)}</div>
        <div style="min-width:0;flex:1;">
          <div style="font-size:16px;font-weight:800;text-shadow:var(--outline);display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <span class="${rarityClass(it.r)}" ${rStyle}>${esc(it.name)}</span>
            ${badge}
          </div>
          <div style="margin-top:4px;display:flex;flex-wrap:wrap;gap:5px;">
            ${primaryStatChip(it)}
            ${it.st && it.st.trueMelee ? '<span class="tag-badge true-melee">True Melee</span>' : ""}
          </div>
        </div>
      </div>
      ${it.fx && it.fx.length ? `<div class="fx-list">${it.fx.map((f) => `<div class="fx-row">${highlightNumbersHtml(f)}</div>`).join("")}</div>` : ""}
      ${
        rec
          ? `<div class="card" style="margin:0;">
              <div class="card-head"><span class="card-title">Craft</span><span class="station-pill">@ ${esc(rec.st)}</span></div>
              <div class="ing-list">${rec.ings.map(([n, q]) => renderIngredientRow(n, q)).join("")}</div>
            </div>`
          : `<div class="card" style="margin:0;"><div class="cond-lbl">How to Get</div><div>${esc(getQuickHint(it.name))}</div></div>`
      }
      <div style="display:flex;gap:8px;">
        <button type="button" class="t-btn active" data-goto-item="${esc(it.name)}" style="flex:1;justify-content:center;">Open in Wiki →</button>
        <button type="button" class="t-btn" data-goto-graph="${esc(it.name)}" style="flex:1;justify-content:center;">Crafting Graph →</button>
      </div>
    `;
    el.pgDrawer.classList.remove("hidden");
    CD.syncDrawerBackdrop();
  }

  function findStageIndexById(stageId) {
    return STAGES.findIndex((s) => s.id === stageId);
  }

  function initGrid() {
    if (el.pgStageSelect) {
      el.pgStageSelect.addEventListener("change", () => {
        pgHighlightedBand = el.pgStageSelect.value;
        if (pgHighlightedBand !== "") {
          const sIdx = findStageIndexById(Number(pgHighlightedBand));
          if (sIdx >= 0) {
            const ph = STAGES[sIdx].phase || "Progression";
            if (collapsedPhases.has(ph)) {
              collapsedPhases.delete(ph);
              renderPgMatrix();
            }
          }
        }
        for (const tr of el.pgMatrixBody.querySelectorAll("tr[data-band]")) {
          const bid = Number(tr.dataset.band);
          tr.classList.toggle("highlighted", pgHighlightedBand !== "" && bid === Number(pgHighlightedBand));
          tr.classList.toggle("dimmed", pgHighlightedBand !== "" && bid !== Number(pgHighlightedBand));
        }
        if (pgHighlightedBand !== "") {
          const target = el.pgMatrixBody.querySelector(`tr[data-band="${pgHighlightedBand}"]`);
          if (target) target.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      });
    }

    if (el.pgMatrixBody) {
      el.pgMatrixBody.addEventListener("click", (e) => {
        const phaseBtn = e.target.closest("[data-pg-phase-toggle]");
        if (phaseBtn) {
          const ph = phaseBtn.dataset.pgPhaseToggle;
          if (collapsedPhases.has(ph)) collapsedPhases.delete(ph);
          else collapsedPhases.add(ph);
          renderPgMatrix();
          return;
        }
        const exp = e.target.closest("[data-pg-expand]");
        if (exp) {
          const key = exp.dataset.pgExpand;
          pgLimits.set(key, Number(exp.dataset.pgNext));
          const [bidStr, col] = key.split(":");
          const sIdx = findStageIndexById(Number(bidStr));
          const td = el.pgMatrixBody.querySelector(`td[data-pg-cell="${key}"]`);
          if (td && sIdx >= 0) td.innerHTML = renderPgCell(sIdx, col);
          return;
        }
        const colBtn = e.target.closest("[data-pg-collapse]");
        if (colBtn) {
          const key = colBtn.dataset.pgCollapse;
          pgLimits.delete(key);
          const [bidStr, col] = key.split(":");
          const sIdx = findStageIndexById(Number(bidStr));
          const td = el.pgMatrixBody.querySelector(`td[data-pg-cell="${key}"]`);
          if (td && sIdx >= 0) td.innerHTML = renderPgCell(sIdx, col);
          return;
        }
        const tile = e.target.closest("[data-pg-type]");
        if (tile) {
          hideTooltip();
          openPgDrawer(tile.dataset.pgType, tile.dataset.pgKey);
        }
      });

      el.pgMatrixBody.addEventListener("mouseover", (e) => {
        const tile = e.target.closest("[data-pg-type]");
        if (tile) showTooltip(tile.dataset.pgType, tile.dataset.pgKey, e.clientX, e.clientY);
      });
      el.pgMatrixBody.addEventListener("mousemove", (e) => {
        if (e.target.closest("[data-pg-type]")) positionTooltip(e.clientX, e.clientY);
        else hideTooltip();
      });
      el.pgMatrixBody.addEventListener("mouseleave", hideTooltip);
    }

    if (el.pgMobileClassBar) {
      el.pgMobileClassBar.addEventListener("click", (e) => {
        const pill = e.target.closest("[data-pg-filter]");
        const matrixEl = el.pgMatrix || document.querySelector("#gridView table.pg-matrix");
        if (!pill || !matrixEl) return;
        const val = pill.dataset.pgFilter;
        for (const p of el.pgMobileClassBar.querySelectorAll(".pg-cls-pill")) {
          const on = p === pill;
          p.classList.toggle("active", on);
          p.setAttribute("aria-selected", String(on));
        }
        if (val === "all") matrixEl.removeAttribute("data-pg-col");
        else matrixEl.setAttribute("data-pg-col", val);
      });
    }

    if (el.pgDrawerClose) {
      el.pgDrawerClose.addEventListener("click", () => {
        el.pgDrawer.classList.add("hidden");
        CD.syncDrawerBackdrop();
      });
    }
    if (el.pgDrawerBody) {
      el.pgDrawerBody.addEventListener("click", (e) => {
        const gBoss = e.target.closest("[data-goto-boss]");
        if (gBoss) {
          el.pgDrawer.classList.add("hidden");
          CD.syncDrawerBackdrop();
          CD.setView("wiki", { skipHash: true });
          CD.selectBoss(gBoss.dataset.gotoBoss);
          return;
        }
        const gItem = e.target.closest("[data-goto-item]");
        if (gItem) {
          el.pgDrawer.classList.add("hidden");
          CD.syncDrawerBackdrop();
          CD.setView("wiki", { skipHash: true });
          CD.selectItem(gItem.dataset.gotoItem);
          return;
        }
        const gGraph = e.target.closest("[data-goto-graph]");
        if (gGraph) {
          el.pgDrawer.classList.add("hidden");
          CD.syncDrawerBackdrop();
          CD.setView("graph", { itemName: gGraph.dataset.gotoGraph });
          return;
        }
        const openBtn = e.target.closest("[data-open]");
        if (openBtn) openPgDrawer("item", openBtn.dataset.open);
        const grp = e.target.closest("[data-group]");
        if (grp) openGroupModal(grp.dataset.group);
      });
    }
  }

  Object.assign(CD, {
    ensureProgressionGridBuilt,
    openPgDrawer,
    initGrid,
  });
})();
