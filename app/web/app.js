/* Padn1ty - View Router & Backend Bridge */
(() => {
  "use strict";

  const PRESET_MAP = {
    linear: "default",
    presisi: "fine",
    cepat: "quick",
    fps: "smooth",
  };

  const state = {
    route: "tes-controller",
    settings: {
      theme: "dark",
      language: "id",
      refresh_mode: "auto",
      config_mode: "simple",
      last_ble_address: "",
      last_ble_name: "",
      xinput_slot: 0,
    },
    snapshot: null,
    profiles: [],
    backups: [],
    keyOptions: [],
    curvePresets: {},
    appInfo: {
      name: "Padn1ty",
      version: "1.0.1",
      repo_url: "https://github.com/aVan1ty/Padn1ty",
      issues_url: "https://github.com/aVan1ty/Padn1ty/issues",
      releases_url: "https://github.com/aVan1ty/Padn1ty/releases",
    },
    live: {
      connected: false,
      slot: 0,
      connected_slots: [],
      transport: "none",
      bt_radio: "unknown",
      lx: 0, ly: 0, rx: 0, ry: 0, lt: 0, rt: 0,
      pressed: [],
      left_stats: { max_left: 0, max_right: 0, max_up: 0, max_down: 0, circularity_error_pct: 0, resting_jitter: 0, sector_max: [] },
      right_stats: { max_left: 0, max_right: 0, max_up: 0, max_down: 0, circularity_error_pct: 0, resting_jitter: 0, sector_max: [] },
    },
    testedButtons: new Set(),
    busyBle: false,
    infiniteRumble: false,
    curveTarget: "stik-kiri",
    localCurves: {
      "stik-kiri": { inner_deadzone: 5, outer_deadzone: 92, point1: [85, 85], point2: [170, 170], invert_x: false, invert_y: false, swap: false, max_progress: 100 },
      "stik-kanan": { inner_deadzone: 5, outer_deadzone: 92, point1: [85, 85], point2: [170, 170], invert_x: false, invert_y: false, swap: false, max_progress: 100 },
      "trigger-lt": { inner_deadzone: 4, outer_deadzone: 200, point1: [85, 85], point2: [170, 170], invert_x: false, invert_y: false, swap: false, max_progress: 200 },
      "trigger-rt": { inner_deadzone: 4, outer_deadzone: 200, point1: [85, 85], point2: [170, 170], invert_x: false, invert_y: false, swap: false, max_progress: 200 },
    },
    stickCal: null,
    trigCal: null,
  };

  const $ = (id) => document.getElementById(id);
  const api = () => window.pywebview && window.pywebview.api;
  const tr = (s) => (window.KL_I18N ? window.KL_I18N.t(s, state.settings.language) : s);
  // Escape untrusted text (profile fields, BLE device names, file paths)
  // before interpolating it into innerHTML templates.
  const escHtml = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
  const applyDomTranslation = (root = document.body) => {
    if (window.KL_I18N) window.KL_I18N.translateDom(root, state.settings.language);
  };

  function showToast(message, kind = "info") {
    const container = $("toast-container");
    if (!container) return;
    const el = document.createElement("div");
    const borderCls =
      kind === "error"
        ? "border-light-error dark:border-dark-error text-light-error dark:text-dark-error"
        : kind === "success"
        ? "border-emerald-verified text-light-success dark:text-dark-success"
        : "border-signal-teal text-light-on-surface dark:text-dark-on-surface";
    el.className = `pointer-events-auto px-4 py-3 rounded-md bg-light-surface-container dark:bg-dark-surface-container border ${borderCls} font-body text-body-sm shadow-lg`;
    el.textContent = tr(message);
    container.appendChild(el);
    setTimeout(() => el.remove(), 4200);
  }

  function showConfirm(title, body) {
    return new Promise((resolve) => {
      const modal = $("confirm-modal");
      $("modal-title").textContent = tr(title);
      $("modal-body").textContent = tr(body);
      modal.hidden = false;
      const cleanup = (res) => {
        modal.hidden = true;
        $("modal-ok-btn").onclick = null;
        $("modal-cancel-btn").onclick = null;
        resolve(res);
      };
      $("modal-ok-btn").onclick = () => cleanup(true);
      $("modal-cancel-btn").onclick = () => cleanup(false);
    });
  }

  async function runBleAction(title, desc, fn) {
    if (state.busyBle) return null;
    state.busyBle = true;
    const modal = $("ble-loading-modal");
    if ($("ble-loading-title")) $("ble-loading-title").textContent = tr(title);
    if ($("ble-loading-desc")) $("ble-loading-desc").textContent = tr(desc);
    if (modal) modal.hidden = false;
    try {
      return await fn();
    } finally {
      state.busyBle = false;
      if (modal) modal.hidden = true;
    }
  }

  function applyTheme(theme) {
    state.settings.theme = theme === "light" ? "light" : "dark";
    document.documentElement.classList.toggle("dark", state.settings.theme === "dark");
    if ($("theme-icon")) {
      $("theme-icon").textContent = state.settings.theme === "dark" ? "light_mode" : "dark_mode";
    }
    if (state.route === "setelan") syncSettingsPreferencesUI();
  }

  function applyLanguage(lang) {
    state.settings.language = lang === "en" ? "en" : "id";
    if ($("lang-label")) {
      $("lang-label").textContent = state.settings.language === "id" ? "ID / EN" : "EN / ID";
    }
    updateStatusPill();
    applyDomTranslation(document.body);
    if (state.route === "tes-controller") renderMonitorLive();
    else if (state.route === "kalibrasi-stik") renderStickCalUI();
    else if (state.route === "kalibrasi-trigger") renderTrigCalUI();
    else if (state.route === "setelan") syncSettingsPreferencesUI();
  }

  function updateStatusPill() {
    const dot = $("status-dot");
    const txt = $("status-text");
    const isEn = state.settings.language === "en";
    const devName = state.snapshot ? state.snapshot.device_name : "";
    if (state.live.connected) {
      dot.className = "w-2 h-2 rounded-full bg-emerald-verified shrink-0";
      const via =
        state.live.transport === "bluetooth"
          ? "Bluetooth"
          : state.live.transport === "usb_dongle"
          ? "USB / 2.4G"
          : "";
      if (devName) {
        txt.textContent = via ? `${devName} (${via})` : `${devName} (${isEn ? "Connected" : "Terhubung"})`;
      } else if (via) {
        txt.textContent = isEn ? `Controller: Connected (${via})` : `Controller: Terhubung (${via})`;
      } else {
        txt.textContent = isEn ? "Controller: Connected" : "Controller: Terhubung";
      }
    } else if (devName) {
      dot.className = "w-2 h-2 rounded-full bg-amber-warning shrink-0";
      txt.textContent = `${devName} (${isEn ? "Saved" : "Terbaca"})`;
    } else {
      dot.className = "w-2 h-2 rounded-full bg-light-on-surface-variant dark:bg-dark-on-surface-variant shrink-0";
      txt.textContent = isEn ? "Controller: Not detected" : "Controller: Belum terdeteksi";
    }
  }

  function hydrateLocalFromSnapshot(snap) {
    state.snapshot = snap;
    if (snap) {
      if (snap.sticks && snap.sticks.length === 2) {
        state.localCurves["stik-kiri"] = { ...snap.sticks[0] };
        state.localCurves["stik-kanan"] = { ...snap.sticks[1] };
      }
      if (snap.triggers && snap.triggers.length === 2) {
        state.localCurves["trigger-lt"] = { ...snap.triggers[0] };
        state.localCurves["trigger-rt"] = { ...snap.triggers[1] };
      }
    }
    updateStatusPill();
    if (state.route === "stik-trigger") mountCurveEditor();
    else if (state.route === "getaran-tidur") mountMotorSleep();
    else if (state.route === "tombol-makro") mountRemapMacro();
    else if (state.route === "profil") mountProfiles();
    else if (state.route === "setelan") mountSettings();
  }

  function setRoute(route) {
    if (state.infiniteRumble && route !== "tes-controller") {
      state.infiniteRumble = false;
      if (api()) api().set_rumble_continuous(false);
    }
    state.route = route;
    document.querySelectorAll(".nav-link").forEach((link) => {
      const active = link.dataset.route === route;
      const bar = link.querySelector(".nav-bar");
      const icon = link.querySelector(".nav-icon");
      link.classList.toggle("bg-light-surface-container-high", active);
      link.classList.toggle("dark:bg-dark-surface-container-high", active);
      link.classList.toggle("border", active);
      link.classList.toggle("border-light-outline", active);
      link.classList.toggle("dark:border-dark-outline", active);
      link.classList.toggle("text-light-on-surface", active);
      link.classList.toggle("dark:text-dark-on-surface", active);
      link.classList.toggle("text-light-on-surface-variant", !active);
      link.classList.toggle("dark:text-dark-on-surface-variant", !active);
      if (bar) bar.classList.toggle("hidden", !active);
      if (icon) {
        icon.classList.toggle("text-light-primary", active);
        icon.classList.toggle("dark:text-dark-primary", active);
      }
    });

    const mount = $("view-mount");
    mount.innerHTML = (window.APP_VIEWS && window.APP_VIEWS[route]) || "";
    mount.scrollTop = 0;

    if (route === "tes-controller") mountMonitor();
    else if (route === "kalibrasi-stik") mountStickCal();
    else if (route === "kalibrasi-trigger") mountTriggerCal();
    else if (route === "stik-trigger") mountCurveEditor();
    else if (route === "getaran-tidur") mountMotorSleep();
    else if (route === "tombol-makro") mountRemapMacro();
    else if (route === "profil") mountProfiles();
    else if (route === "setelan") mountSettings();
    applyDomTranslation(mount);
  }

  // ------------------------------------------------------------------ //
  // VIEW 1: Tes & Kalibrasi Controller
  // ------------------------------------------------------------------ //
  function syncSlotSelectorOptions() {
    const sel = $("slot-selector");
    if (!sel) return;
    const connected = Array.isArray(state.live.connected_slots) ? state.live.connected_slots : [];
    const slots = connected.length > 0 ? connected : [state.settings.xinput_slot || 0];
    const key = slots.join(",");
    if (sel.dataset.slotsKey !== key) {
      sel.dataset.slotsKey = key;
      sel.innerHTML = slots
        .map((s) => `<option value="${s}">Controller ${s + 1}</option>`)
        .join("");
    }
    if (connected.length > 0 && !connected.includes(state.settings.xinput_slot)) {
      const next = connected[0];
      state.settings.xinput_slot = next;
      if (api()) api().set_slot(next);
      if ($("sidebar-slot-badge")) $("sidebar-slot-badge").textContent = `Controller ${next + 1}`;
    }
    sel.value = String(state.settings.xinput_slot || 0);
  }

  function mountMonitor() {
    syncSlotSelectorOptions();
    const slotSel = $("slot-selector");
    if (slotSel) {
      slotSel.value = String(state.settings.xinput_slot || 0);
      slotSel.onchange = async (e) => {
        const slot = Number(e.target.value);
        await api().set_slot(slot);
        state.settings.xinput_slot = slot;
        $("sidebar-slot-badge").textContent = `Controller ${slot + 1}`;
      };
    }
    const resetBtn = $("reset-test-btn");
    if (resetBtn) {
      resetBtn.onclick = async () => {
        state.testedButtons.clear();
        await api().reset_monitor_stats();
        renderMonitorLive();
      };
    }

    if (resetBtn && resetBtn.parentElement && !$("test-rumble-1s-btn")) {
      resetBtn.parentElement.classList.add("flex-wrap");
      resetBtn.insertAdjacentHTML(
        "afterend",
        `
        <button id="test-rumble-1s-btn" type="button" class="inline-flex items-center justify-center gap-gutter-xs px-gutter-md h-9 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline font-label text-label-md transition-colors duration-state-change hover:border-signal-teal whitespace-nowrap">
          <span class="material-symbols-outlined text-[16px]" aria-hidden="true">vibration</span>
          <span>Getar 1 dtk</span>
        </button>
        <button id="test-rumble-inf-btn" type="button" class="inline-flex items-center justify-center gap-gutter-xs px-gutter-md h-9 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline font-label text-label-md transition-colors duration-state-change hover:border-signal-teal whitespace-nowrap">
          <span class="material-symbols-outlined text-[16px]" aria-hidden="true">all_inclusive</span>
          <span id="test-rumble-inf-label">Getar Terus</span>
        </button>`
      );
    }

    const syncInfiniteRumbleBtn = () => {
      const infBtn = $("test-rumble-inf-btn");
      const infLbl = $("test-rumble-inf-label");
      if (!infBtn || !infLbl) return;
      const on = state.infiniteRumble;
      infLbl.textContent = tr(on ? "Hentikan Getar" : "Getar Terus");
      infBtn.className = on
        ? "inline-flex items-center justify-center gap-gutter-xs px-gutter-md h-9 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md transition-colors duration-state-change whitespace-nowrap"
        : "inline-flex items-center justify-center gap-gutter-xs px-gutter-md h-9 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline font-label text-label-md transition-colors duration-state-change hover:border-signal-teal whitespace-nowrap";
    };

    const rumble1sBtn = $("test-rumble-1s-btn");
    if (rumble1sBtn) {
      rumble1sBtn.onclick = async () => {
        if (!state.live.connected) {
          showToast(tr("Hubungkan controller terlebih dahulu untuk mengetes getaran."), "error");
          return;
        }
        state.infiniteRumble = false;
        syncInfiniteRumbleBtn();
        await api().test_rumble(80, 80, 1000);
        rumble1sBtn.classList.add("border-signal-teal", "text-signal-teal");
        setTimeout(() => rumble1sBtn.classList.remove("border-signal-teal", "text-signal-teal"), 1000);
      };
    }

    const rumbleInfBtn = $("test-rumble-inf-btn");
    if (rumbleInfBtn) {
      rumbleInfBtn.onclick = async () => {
        if (!state.live.connected && !state.infiniteRumble) {
          showToast(tr("Hubungkan controller terlebih dahulu untuk mengetes getaran."), "error");
          return;
        }
        state.infiniteRumble = !state.infiniteRumble;
        syncInfiniteRumbleBtn();
        await api().set_rumble_continuous(state.infiniteRumble, 80, 80);
      };
    }
    syncInfiniteRumbleBtn();

    const hTrigRow = $("lt-bar")?.closest(".grid.grid-cols-2");
    if (hTrigRow) hTrigRow.hidden = true;

    const gamepadSlot = document.querySelector("#view-mount .grid.grid-cols-12.gap-gutter-lg.items-center.pt-gutter-sm");
    if (gamepadSlot) {
      gamepadSlot.className = "pt-gutter-xs flex items-center justify-center";
      gamepadSlot.innerHTML = `
        <svg id="kl-gamepad-svg" viewBox="0 0 520 380" class="w-full max-w-[460px] mx-auto select-none" aria-label="Visualisasi bentuk gamepad">
          <defs>
            <clipPath id="gp-lt-clip"><rect x="122" y="10" width="44" height="54" rx="16" /></clipPath>
            <clipPath id="gp-rt-clip"><rect x="354" y="10" width="44" height="54" rx="16" /></clipPath>
          </defs>

          <!-- LT & RT Analog Capsules -->
          <rect x="122" y="10" width="44" height="54" rx="16" class="gp-trigger-track" />
          <g clip-path="url(#gp-lt-clip)">
            <rect id="gp-lt-fill" x="122" y="64" width="44" height="0" fill="#14B8A6" />
          </g>
          <text x="144" y="31" text-anchor="middle" class="font-mono text-[11px] font-semibold gp-label">LT</text>
          <text id="gp-lt-pct" x="144" y="49" text-anchor="middle" class="font-mono text-[10px] gp-label">0%</text>

          <rect x="354" y="10" width="44" height="54" rx="16" class="gp-trigger-track" />
          <g clip-path="url(#gp-rt-clip)">
            <rect id="gp-rt-fill" x="354" y="64" width="44" height="0" fill="#14B8A6" />
          </g>
          <text x="376" y="31" text-anchor="middle" class="font-mono text-[11px] font-semibold gp-label">RT</text>
          <text id="gp-rt-pct" x="376" y="49" text-anchor="middle" class="font-mono text-[10px] gp-label">0%</text>

          <!-- LB & RB Bumpers -->
          <g class="gp-group" data-gp-btn="LB" data-state="untested">
            <rect x="108" y="74" width="72" height="22" rx="11" class="gp-btn" data-gp-btn="LB" data-state="untested" />
            <text x="144" y="89" text-anchor="middle" class="font-mono text-[11px] font-semibold gp-label">LB</text>
          </g>
          <g class="gp-group" data-gp-btn="RB" data-state="untested">
            <rect x="340" y="74" width="72" height="22" rx="11" class="gp-btn" data-gp-btn="RB" data-state="untested" />
            <text x="376" y="89" text-anchor="middle" class="font-mono text-[11px] font-semibold gp-label">RB</text>
          </g>

          <!-- Ergonomic Xbox-Style Gamepad Body -->
          <path class="gp-shell" d="M 152,106 L 368,106 C 414,106 434,136 446,216 L 456,296 C 460,336 438,364 406,362 C 378,360 362,334 344,298 C 336,284 328,282 314,282 L 206,282 C 192,282 184,284 176,298 C 158,334 142,360 114,362 C 82,364 60,336 64,296 L 74,216 C 86,136 106,106 152,106 Z" />
          <path d="M 80,224 L 154,280" class="gp-seam" />
          <path d="M 440,224 L 366,280" class="gp-seam" />

          <!-- Subtle Center Guide Emblem -->
          <circle cx="260" cy="142" r="10" class="gp-socket" />
          <circle cx="260" cy="142" r="3.5" fill="#14B8A6" opacity="0.45" />

          <!-- Left Stick (L3) -->
          <circle cx="148" cy="174" r="36" class="gp-socket" />
          <g id="gp-lstick" class="gp-group" data-gp-btn="L3" data-state="untested" transform="translate(0, 0)">
            <circle cx="148" cy="174" r="24" class="gp-btn" data-gp-btn="L3" data-state="untested" />
            <text x="148" y="178" text-anchor="middle" class="font-mono text-[11px] font-semibold gp-label">L3</text>
          </g>

          <!-- Center Menu Buttons: BACK & START -->
          <g class="gp-group" data-gp-btn="BACK" data-state="untested">
            <rect x="200" y="162" width="44" height="24" rx="12" class="gp-btn" data-gp-btn="BACK" data-state="untested" />
            <text x="222" y="178" text-anchor="middle" class="font-mono text-[10px] font-semibold gp-label">BACK</text>
          </g>
          <g class="gp-group" data-gp-btn="START" data-state="untested">
            <rect x="276" y="162" width="44" height="24" rx="12" class="gp-btn" data-gp-btn="START" data-state="untested" />
            <text x="298" y="178" text-anchor="middle" class="font-mono text-[10px] font-semibold gp-label">START</text>
          </g>

          <!-- ABXY Diamond -->
          <g class="gp-group" data-gp-btn="Y" data-state="untested">
            <circle cx="372" cy="144" r="15" class="gp-btn" data-gp-btn="Y" data-state="untested" />
            <text x="372" y="148" text-anchor="middle" class="font-mono text-[12px] font-semibold gp-label">Y</text>
          </g>
          <g class="gp-group" data-gp-btn="X" data-state="untested">
            <circle cx="342" cy="174" r="15" class="gp-btn" data-gp-btn="X" data-state="untested" />
            <text x="342" y="178" text-anchor="middle" class="font-mono text-[12px] font-semibold gp-label">X</text>
          </g>
          <g class="gp-group" data-gp-btn="B" data-state="untested">
            <circle cx="402" cy="174" r="15" class="gp-btn" data-gp-btn="B" data-state="untested" />
            <text x="402" y="178" text-anchor="middle" class="font-mono text-[12px] font-semibold gp-label">B</text>
          </g>
          <g class="gp-group" data-gp-btn="A" data-state="untested">
            <circle cx="372" cy="204" r="15" class="gp-btn" data-gp-btn="A" data-state="untested" />
            <text x="372" y="208" text-anchor="middle" class="font-mono text-[12px] font-semibold gp-label">A</text>
          </g>

          <!-- D-Pad -->
          <circle cx="202" cy="236" r="34" class="gp-socket" />
          <g class="gp-group" data-gp-btn="UP" data-state="untested">
            <rect x="191" y="207" width="22" height="22" rx="5" class="gp-btn" data-gp-btn="UP" data-state="untested" />
            <polygon points="202,212 197,222 207,222" class="gp-label" />
          </g>
          <g class="gp-group" data-gp-btn="DOWN" data-state="untested">
            <rect x="191" y="243" width="22" height="22" rx="5" class="gp-btn" data-gp-btn="DOWN" data-state="untested" />
            <polygon points="202,260 197,250 207,250" class="gp-label" />
          </g>
          <g class="gp-group" data-gp-btn="LEFT" data-state="untested">
            <rect x="173" y="225" width="22" height="22" rx="5" class="gp-btn" data-gp-btn="LEFT" data-state="untested" />
            <polygon points="178,236 188,231 188,241" class="gp-label" />
          </g>
          <g class="gp-group" data-gp-btn="RIGHT" data-state="untested">
            <rect x="209" y="225" width="22" height="22" rx="5" class="gp-btn" data-gp-btn="RIGHT" data-state="untested" />
            <polygon points="226,236 216,231 216,241" class="gp-label" />
          </g>

          <!-- Right Stick (R3) -->
          <circle cx="318" cy="236" r="34" class="gp-socket" />
          <g id="gp-rstick" class="gp-group" data-gp-btn="R3" data-state="untested" transform="translate(0, 0)">
            <circle cx="318" cy="236" r="23" class="gp-btn" data-gp-btn="R3" data-state="untested" />
            <text x="318" y="240" text-anchor="middle" class="font-mono text-[11px] font-semibold gp-label">R3</text>
          </g>
        </svg>`;
    }

    // Hide preview sliders so bars reflect live XInput
    ["lt-slider", "rt-slider"].forEach((id) => {
      const el = $(id);
      if (el) el.hidden = true;
    });
    renderMonitorLive();
  }

  function updateSvgStick(wellId, x, y, sectorMax) {
    const well = $(wellId);
    if (!well) return;
    const cx = 90, cy = 90, rad = 78;
    const sx = cx + Math.max(-1.05, Math.min(1.05, x)) * rad;
    const sy = cy - Math.max(-1.05, Math.min(1.05, y)) * rad;
    const line = well.querySelector("line:nth-of-type(3)");
    const dot = well.querySelector("circle:last-of-type");
    if (line) {
      line.setAttribute("x2", sx.toFixed(1));
      line.setAttribute("y2", sy.toFixed(1));
    }
    if (dot) {
      dot.setAttribute("cx", sx.toFixed(1));
      dot.setAttribute("cy", sy.toFixed(1));
    }
    const poly = well.querySelector("polygon");
    if (poly && Array.isArray(sectorMax) && sectorMax.length === 36) {
      const pts = [];
      for (let i = 0; i < 36; i++) {
        const ang = ((i + 0.5) / 36) * Math.PI * 2;
        const r = Math.min(1.05, sectorMax[i] || 0) * rad;
        pts.push(`${(cx + Math.cos(ang) * r).toFixed(1)},${(cy - Math.sin(ang) * r).toFixed(1)}`);
      }
      poly.setAttribute("points", pts.join(" "));
    }
  }

  function updateReachChips(wellId, st) {
    const well = $(wellId);
    if (!well) return;
    const card = well.closest("article");
    if (!card) return;
    const chips = card.querySelectorAll(".grid.grid-cols-4 .tabular-nums");
    if (chips.length === 4) {
      chips[0].textContent = `${Math.round(st.max_left * 100)}%`;
      chips[1].textContent = `${Math.round(st.max_right * 100)}%`;
      chips[2].textContent = `${Math.round(st.max_up * 100)}%`;
      chips[3].textContent = `${Math.round(st.max_down * 100)}%`;
    }
  }

  function applyKeycapStyle(btn, mode) {
    const baseUntested = [
      "bg-light-surface-container-high", "dark:bg-dark-surface-container-high",
      "border", "border-light-outline", "dark:border-dark-outline",
      "text-light-on-surface-variant", "dark:text-dark-on-surface-variant",
    ];
    const baseTested = [
      "bg-light-success-container", "dark:bg-dark-success-container",
      "border", "border-emerald-verified",
      "text-light-on-success-container", "dark:text-dark-on-success-container",
    ];
    const baseHolding = [
      "bg-light-primary", "dark:bg-dark-primary",
      "text-light-on-primary", "dark:text-dark-on-primary",
    ];
    [...baseUntested, ...baseTested, ...baseHolding].forEach((c) => btn.classList.remove(c));
    const target = mode === "holding" ? baseHolding : mode === "tested" ? baseTested : baseUntested;
    target.forEach((c) => btn.classList.add(c));
  }

  function renderMonitorLive() {
    syncSlotSelectorOptions();
    const l = state.live;
    const fmt = (n) => (n >= 0 ? "+" : "") + n.toFixed(2);
    updateSvgStick("left-stick-well", l.lx, l.ly, l.left_stats.sector_max);
    updateSvgStick("right-stick-well", l.rx, l.ry, l.right_stats.sector_max);
    updateReachChips("left-stick-well", l.left_stats);
    updateReachChips("right-stick-well", l.right_stats);

    if ($("left-xy")) $("left-xy").textContent = `${fmt(l.lx)}, ${fmt(l.ly)}`;
    if ($("left-circ")) $("left-circ").textContent = `${l.left_stats.circularity_error_pct.toFixed(1)}%`;
    if ($("left-jitter")) $("left-jitter").textContent = l.left_stats.resting_jitter.toFixed(3);
    if ($("right-xy")) $("right-xy").textContent = `${fmt(l.rx)}, ${fmt(l.ry)}`;
    if ($("right-circ")) $("right-circ").textContent = `${l.right_stats.circularity_error_pct.toFixed(1)}%`;
    if ($("right-jitter")) $("right-jitter").textContent = l.right_stats.resting_jitter.toFixed(3);

    const ltPct = Math.round(l.lt * 100);
    const rtPct = Math.round(l.rt * 100);
    if ($("lt-val")) $("lt-val").textContent = `${ltPct}%`;
    if ($("rt-val")) $("rt-val").textContent = `${rtPct}%`;
    if ($("lt-bar")) $("lt-bar").style.width = `${ltPct}%`;
    if ($("rt-bar")) $("rt-bar").style.width = `${rtPct}%`;

    const ltH = Math.max(0, Math.min(54, l.lt * 54));
    const rtH = Math.max(0, Math.min(54, l.rt * 54));
    if ($("gp-lt-fill")) {
      $("gp-lt-fill").setAttribute("y", (10 + (54 - ltH)).toFixed(1));
      $("gp-lt-fill").setAttribute("height", ltH.toFixed(1));
    }
    if ($("gp-rt-fill")) {
      $("gp-rt-fill").setAttribute("y", (10 + (54 - rtH)).toFixed(1));
      $("gp-rt-fill").setAttribute("height", rtH.toFixed(1));
    }
    if ($("gp-lt-pct")) $("gp-lt-pct").textContent = `${ltPct}%`;
    if ($("gp-rt-pct")) $("gp-rt-pct").textContent = `${rtPct}%`;
    if ($("gp-lstick")) {
      $("gp-lstick").setAttribute("transform", `translate(${(l.lx * 10).toFixed(1)}, ${(-l.ly * 10).toFixed(1)})`);
    }
    if ($("gp-rstick")) {
      $("gp-rstick").setAttribute("transform", `translate(${(l.rx * 10).toFixed(1)}, ${(-l.ry * 10).toFixed(1)})`);
    }

    const pressedSet = new Set(l.pressed || []);
    pressedSet.forEach((b) => state.testedButtons.add(b));
    document.querySelectorAll("#kl-gamepad-svg [data-gp-btn]").forEach((el) => {
      const name = el.dataset.gpBtn;
      const st = pressedSet.has(name) ? "holding" : state.testedButtons.has(name) ? "tested" : "untested";
      el.setAttribute("data-state", st);
    });
    document.querySelectorAll("#view-mount button.keycap-btn[data-btn]").forEach((btn) => {
      const name = btn.dataset.btn;
      if (pressedSet.has(name)) applyKeycapStyle(btn, "holding");
      else if (state.testedButtons.has(name)) applyKeycapStyle(btn, "tested");
      else applyKeycapStyle(btn, "untested");
    });

    if ($("tested-count-text")) $("tested-count-text").textContent = `${state.testedButtons.size}/14`;
    if ($("pressed-stat-text")) {
      $("pressed-stat-text").textContent = l.pressed && l.pressed.length ? l.pressed.join(", ") : tr("Tidak ada");
    }

    const updateStickBadge = (wellId, x, y) => {
      const card = $(wellId)?.closest("article");
      const badge = card?.querySelector('header span[role="status"]');
      if (!badge) return;
      const lbl = badge.querySelector("span") || badge;
      const r = Math.hypot(x, y);
      if (!l.connected) {
        lbl.textContent = tr("Belum aktif");
        badge.className = "inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-md";
      } else if (r < 0.15) {
        lbl.textContent = tr("Terpusat");
        badge.className = "inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container font-label text-label-md";
      } else {
        lbl.textContent = tr("Bergerak");
        badge.className = "inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-md";
      }
    };
    updateStickBadge("left-stick-well", l.lx, l.ly);
    updateStickBadge("right-stick-well", l.rx, l.ry);
  }

  // ------------------------------------------------------------------ //
  // VIEW 2: Kalibrasi Stik Otomatis
  // ------------------------------------------------------------------ //
  function createStickCalState() {
    return {
      step: "prep",
      restEndAt: 0,
      leftRest: [],
      rightRest: [],
      leftRot: { prevAng: null, accRad: 0, samples: [], turns: 0, sectorMax: new Array(36).fill(0), maxReach: 0 },
      rightRot: { prevAng: null, accRad: 0, samples: [], turns: 0, sectorMax: new Array(36).fill(0), maxReach: 0 },
      result: null,
    };
  }

  function startStickCalibration() {
    state.stickCal = createStickCalState();
    setRoute("kalibrasi-stik");
  }

  function updateRotationTracker(tracker, x, y) {
    tracker.samples.push([x, y]);
    const r = Math.hypot(x, y);
    if (r > tracker.maxReach) tracker.maxReach = r;
    if (r >= 0.45) {
      let ang = Math.atan2(y, x);
      if (ang < 0) ang += Math.PI * 2;
      const idx = Math.floor((ang / (Math.PI * 2)) * 36) % 36;
      if (r > tracker.sectorMax[idx]) tracker.sectorMax[idx] = r;
      if (tracker.prevAng !== null) {
        let delta = ang - tracker.prevAng;
        while (delta > Math.PI) delta -= Math.PI * 2;
        while (delta < -Math.PI) delta += Math.PI * 2;
        tracker.accRad += delta;
      }
      tracker.prevAng = ang;
    } else {
      tracker.prevAng = null;
    }
    tracker.turns = Math.abs(tracker.accRad) / (Math.PI * 2);
  }

  function highlightWizardStepper(activeStepNum) {
    const clsDone = "step-tab flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container border border-emerald-verified/40 transition-colors duration-state-change";
    const clsActive = "step-tab flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container border border-signal-teal transition-colors duration-state-change";
    const clsPending = "step-tab flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant border border-light-outline dark:border-dark-outline transition-colors duration-state-change";

    document.querySelectorAll("#view-mount [data-step]").forEach((el) => {
      const n = Number(el.dataset.step);
      const textSpan = el.querySelector("span:last-child");
      const label = textSpan ? textSpan.textContent : el.textContent.trim();
      if (n < activeStepNum) {
        el.className = clsDone;
        el.innerHTML = `<span class="material-symbols-outlined text-[16px] shrink-0" aria-hidden="true">check_circle</span><span class="font-label text-label-md">${escHtml(label)}</span>`;
      } else if (n === activeStepNum) {
        el.className = clsActive;
        el.innerHTML = `<span class="w-2 h-2 rounded-full bg-signal-teal shrink-0" aria-hidden="true"></span><span class="font-label text-label-md">${escHtml(label)}</span>`;
      } else {
        el.className = clsPending;
        el.innerHTML = `<span class="w-2 h-2 rounded-full bg-light-outline-strong dark:bg-dark-outline-strong shrink-0" aria-hidden="true"></span><span class="font-label text-label-md">${escHtml(label)}</span>`;
      }
    });
  }

  function buildWizardPrepHtml(stageId, prefix, steps) {
    const cards = steps
      .map(
        (s, idx) => `
        <div class="p-gutter-lg rounded-sm bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline flex flex-col gap-gutter-sm">
          <div class="flex items-center gap-gutter-sm">
            <span class="w-6 h-6 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-mono text-mono-sm font-medium inline-flex items-center justify-center shrink-0">${idx + 1}</span>
            <h3 class="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">${s.title}</h3>
          </div>
          <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">${s.desc}</p>
        </div>`
      )
      .join("");

    return `
      <section id="${stageId}" class="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-md p-gutter-xl flex flex-col gap-gutter-lg">
        <div class="flex flex-col gap-gutter-sm">
          <h2 class="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">Alur Kalibrasi</h2>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
            ${cards}
          </div>
        </div>
        <div class="rounded-sm bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline p-gutter-lg flex flex-col gap-gutter-sm">
          <h3 class="font-label text-label-md uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">Status Koneksi</h3>
          <div class="flex items-center justify-between gap-gutter-md py-1">
            <div>
              <p class="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">Koneksi Controller</p>
              <p id="${prefix}-conn-desc" class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Hubungkan controller ke PC via kabel USB, dongle 2.4G, atau Bluetooth.</p>
            </div>
            <span id="${prefix}-conn-badge" class="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-md shrink-0">Belum Terdeteksi</span>
          </div>
          <div class="border-t border-light-outline dark:border-dark-outline pt-gutter-sm flex items-center justify-between gap-gutter-md">
            <div>
              <p class="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">Bluetooth PC (Untuk Menyimpan)</p>
              <p id="${prefix}-bt-desc" class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Mengecek status Bluetooth PC untuk menyimpan hasil kalibrasi...</p>
            </div>
            <span id="${prefix}-bt-badge" class="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-md shrink-0">Mengecek...</span>
          </div>
          <div class="pt-gutter-sm border-t border-light-outline dark:border-dark-outline flex flex-wrap items-center justify-between gap-gutter-md">
            <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant min-w-0 flex-1">Ingin mengukur ulang sensor mentah dari awal?</p>
            <button id="${prefix}-raw-reset-btn" type="button" class="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-sm bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline hover:border-signal-teal font-label text-label-md text-light-on-surface dark:text-dark-on-surface shrink-0 whitespace-nowrap transition-colors">
              <span class="material-symbols-outlined text-[16px]" aria-hidden="true">restart_alt</span>
              <span>Kalibrasi dari Nol</span>
            </button>
          </div>
        </div>
      </section>`;
  }

  function checkBtReadyForCalibration() {
    if (!state.live.connected) {
      showToast("Hubungkan controller ke PC terlebih dahulu.", "error");
      return false;
    }
    if (state.live.bt_radio === "off" || state.live.bt_radio === "unsupported") {
      showToast("Nyalakan Bluetooth PC terlebih dahulu agar aplikasi bisa membaca dan menyimpan setelan controller.", "error");
      return false;
    }
    return true;
  }

  async function ensureReadyForCalibration() {
    if (!checkBtReadyForCalibration()) return false;
    if (!state.snapshot) {
      const res = await runBleAction(
        "Membaca Setelan Controller...",
        "Menyelaraskan data chip controller sebelum memulai kalibrasi.",
        () => api().read_controller()
      );
      if (!res || !res.ok) {
        showToast(
          (res && res.error) || "Gagal membaca controller. Pastikan Bluetooth PC menyala dan controller aktif.",
          "error"
        );
        return false;
      }
      state.snapshot = res.snapshot;
    }
    return true;
  }

  async function triggerRawCalibrationReset(target, onReady) {
    if (!checkBtReadyForCalibration()) return;
    const isSticks = target === "sticks";
    showConfirm(
      isSticks ? "Kalibrasi Stik dari Nol?" : "Kalibrasi Trigger dari Nol?",
      isSticks
        ? "Aplikasi akan mengembalikan kurva stik ke standar 100% terlebih dahulu agar jangkauan fisik asli terbaca murni. Setelan sebelumnya dicadangkan otomatis."
        : "Aplikasi akan mengembalikan kurva trigger ke standar 100% terlebih dahulu agar tarikan fisik asli terbaca murni. Setelan sebelumnya dicadangkan otomatis.",
      async () => {
        const res = await runBleAction(
          "Mereset Kurva ke Standar...",
          "Mengembalikan kurva ke 100% agar sensor fisik asli terbaca murni.",
          () => api().reset_curves_for_raw_cal(target)
        );
        if (!res) return;
        if (!res.ok) {
          showToast(res.error || "Gagal mereset kurva ke standar.", "error");
          return;
        }
        if (res.snapshot) state.snapshot = res.snapshot;
        showToast("Kurva standar diterapkan. Silakan lanjutkan kalibrasi.", "success");
        onReady();
      }
    );
  }

  function updateWizardPrepStatus(prefix) {
    const connBadge = $(`${prefix}-conn-badge`);
    const connDesc = $(`${prefix}-conn-desc`);
    if (connBadge && connDesc) {
      if (state.live.connected) {
        const label =
          state.live.transport === "bluetooth"
            ? "Terhubung via Bluetooth"
            : state.live.transport === "usb_dongle"
            ? "Terhubung via USB / 2.4G"
            : "Terhubung";
        connBadge.className = "inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container font-label text-label-md shrink-0";
        connBadge.textContent = tr(label);
        connDesc.textContent = tr("Input controller sudah terbaca dan siap dikalibrasi.");
      } else {
        connBadge.className = "inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-md shrink-0";
        connBadge.textContent = tr("Belum Terdeteksi");
        connDesc.textContent = tr("Hubungkan controller ke PC via kabel USB, dongle 2.4G, atau Bluetooth.");
      }
    }

    const btBadge = $(`${prefix}-bt-badge`);
    const btDesc = $(`${prefix}-bt-desc`);
    if (btBadge && btDesc) {
      const bt = state.live.bt_radio || "unknown";
      if (bt === "on") {
        btBadge.className = "inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container font-label text-label-md shrink-0";
        btBadge.textContent = tr("Aktif");
        btDesc.textContent = tr("Bluetooth PC aktif. Hasil kalibrasi siap disimpan ke memori controller di langkah akhir.");
      } else if (bt === "off") {
        btBadge.className = "inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-amber-warning/15 text-amber-warning border border-amber-warning/30 font-label text-label-md shrink-0";
        btBadge.textContent = tr("Mati");
        btDesc.textContent = tr("Bluetooth PC sedang mati. Nyalakan Bluetooth di Windows agar hasil kalibrasi bisa disimpan ke controller.");
      } else if (bt === "unsupported") {
        btBadge.className = "inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container font-label text-label-md shrink-0";
        btBadge.textContent = tr("Tidak Didukung");
        btDesc.textContent = tr("Adapter Bluetooth tidak ditemukan di PC ini. Pengukuran tetap bisa dilakukan, tapi belum bisa disimpan ke controller.");
      } else {
        btBadge.className = "inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-md shrink-0";
        btBadge.textContent = tr("Mengecek...");
        btDesc.textContent = tr("Mengecek status Bluetooth PC untuk menyimpan hasil kalibrasi...");
      }
    }
  }

  function renderWizardReadyCard(stageId, config) {
    const el = $(stageId);
    if (!el) return;
    el.className = "border border-signal-teal/50 bg-light-surface-container dark:bg-dark-surface-container rounded-md p-gutter-xl flex flex-col gap-gutter-lg";
    const items = config.points
      .map(
        (pt, idx) => `
        <li class="flex items-start gap-gutter-sm">
          <span class="w-6 h-6 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-mono text-mono-sm font-medium inline-flex items-center justify-center shrink-0 mt-0.5">${idx + 1}</span>
          <span class="font-body text-body-md text-light-on-surface dark:text-dark-on-surface leading-relaxed">${pt}</span>
        </li>`
      )
      .join("");
    el.innerHTML = `
      <div class="flex items-start justify-between gap-gutter-md">
        <div class="flex items-start gap-gutter-md">
          <div class="w-12 h-12 rounded-md bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container flex items-center justify-center shrink-0">
            <span class="material-symbols-outlined text-[28px]" aria-hidden="true">${config.icon}</span>
          </div>
          <div class="flex flex-col gap-gutter-xs">
            <span class="font-label text-label-sm uppercase tracking-wider text-signal-teal">${config.badge}</span>
            <h2 class="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">${config.title}</h2>
            <p class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">${config.subtitle}</p>
          </div>
        </div>
        <span class="inline-flex items-center px-gutter-md py-gutter-xs rounded-sm bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-md shrink-0">Siap Mulai</span>
      </div>
      <ol class="rounded-sm bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline p-gutter-lg flex flex-col gap-gutter-sm">
        ${items}
      </ol>`;
  }

  function renderWizardTimerCard(stageId, config) {
    const el = $(stageId);
    if (!el) return;
    const circ = 439.8;
    const frac = config.totalSec > 0 ? Math.max(0, Math.min(1, config.remSec / config.totalSec)) : 0;
    const offset = config.active ? circ * (1 - frac) : 0;
    el.className = config.active
      ? "border-2 border-signal-teal bg-light-surface-container dark:bg-dark-surface-container rounded-md p-gutter-xl flex flex-col items-center text-center gap-gutter-lg"
      : "border border-signal-teal/50 bg-light-surface-container dark:bg-dark-surface-container rounded-md p-gutter-xl flex flex-col items-center text-center gap-gutter-lg";
    const statusPill = config.active
      ? `<span class="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-sm bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-md"><span class="w-2 h-2 rounded-full bg-signal-teal animate-pulse" aria-hidden="true"></span><span>Sedang Mengukur...</span></span>`
      : `<span class="inline-flex items-center px-gutter-md py-gutter-xs rounded-sm bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-md">Siap Mulai</span>`;
    el.innerHTML = `
      <div class="w-full flex items-center justify-between gap-gutter-md">
        <span class="font-label text-label-sm uppercase tracking-wider text-signal-teal">${config.badge}</span>
        ${statusPill}
      </div>
      <div class="relative w-48 h-48 flex items-center justify-center">
        <svg viewBox="0 0 160 160" class="w-full h-full" aria-hidden="true">
          <circle cx="80" cy="80" r="70" fill="none" stroke="currentColor" stroke-width="7" class="text-light-outline dark:text-dark-outline"></circle>
          <circle id="${stageId}-ring" cx="80" cy="80" r="70" fill="none" stroke="#14B8A6" stroke-width="7" stroke-linecap="round" stroke-dasharray="${circ}" stroke-dashoffset="${offset.toFixed(1)}" transform="rotate(-90 80 80)"></circle>
        </svg>
        <div class="absolute inset-0 flex flex-col items-center justify-center px-4">
          <span id="${stageId}-time" class="font-mono text-2xl leading-none font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums">${tr(`${config.remSec.toFixed(1)} dtk`)}</span>
          <span id="${stageId}-sub" class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1.5">${tr(config.active ? "Jangan disentuh" : "Siap")}</span>
        </div>
      </div>
      <div class="flex flex-col gap-gutter-xs max-w-xl">
        <h2 class="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">${config.title}</h2>
        <p class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">${config.subtitle}</p>
      </div>`;
  }

  function updateWizardTimerCard(stageId, remSec, totalSec) {
    const timeEl = $(`${stageId}-time`);
    if (timeEl) timeEl.textContent = tr(`${Math.max(0, remSec).toFixed(1)} dtk`);
    const ringEl = $(`${stageId}-ring`);
    if (ringEl) {
      const circ = 439.8;
      const frac = totalSec > 0 ? Math.max(0, Math.min(1, remSec / totalSec)) : 0;
      ringEl.setAttribute("stroke-dashoffset", (circ * (1 - frac)).toFixed(1));
    }
  }

  function buildCalStickSvg(side) {
    return `
      <svg viewBox="0 0 220 220" class="w-full h-full">
        <circle cx="110" cy="110" r="98" fill="none" stroke="currentColor" stroke-width="6" class="text-light-outline dark:text-dark-outline"></circle>
        <circle id="cal-${side}-sweep" cx="110" cy="110" r="98" fill="none" stroke="#14B8A6" stroke-width="6" stroke-linecap="round" stroke-dasharray="616" stroke-dashoffset="616" transform="rotate(-90 110 110)"></circle>
        <circle cx="110" cy="110" r="70" fill="none" stroke="currentColor" stroke-width="1" class="text-light-outline dark:text-dark-outline" stroke-dasharray="3 3"></circle>
        <circle cx="110" cy="110" r="35" fill="none" stroke="currentColor" stroke-width="1" class="text-light-outline dark:text-dark-outline"></circle>
        <line x1="20" y1="110" x2="200" y2="110" stroke="currentColor" stroke-width="1" class="text-light-outline dark:text-dark-outline"></line>
        <line x1="110" y1="20" x2="110" y2="200" stroke="currentColor" stroke-width="1" class="text-light-outline dark:text-dark-outline"></line>
        <polygon id="cal-${side}-poly" points="" fill="rgba(20,184,166,0.14)" stroke="#14B8A6" stroke-width="1.5" stroke-linejoin="round"></polygon>
        <circle cx="110" cy="110" r="2.5" fill="currentColor" class="text-light-on-surface-variant dark:text-dark-on-surface-variant" opacity="0.6"></circle>
        <line id="cal-${side}-line" x1="110" y1="110" x2="110" y2="110" stroke="#14B8A6" stroke-width="2.5"></line>
        <circle id="cal-${side}-dot" cx="110" cy="110" r="6.5" fill="#14B8A6"></circle>
      </svg>`;
  }

  function mountStickCal() {
    if (!state.stickCal) state.stickCal = createStickCalState();
    const sticksStage = $("wizard-sticks-stage");
    if (sticksStage && !$("wizard-prep-stage")) {
      sticksStage.insertAdjacentHTML(
        "beforebegin",
        buildWizardPrepHtml("wizard-prep-stage", "wizard-prep", [
          {
            title: "Diamkan Stik (2.5 Detik)",
            desc: "Lepaskan kedua stik di posisi tengah agar aplikasi mengukur titik nol dan drift bawaan.",
          },
          {
            title: "Putar Penuh 5x (Kiri lalu Kanan)",
            desc: "Putar Stik Kiri 5 putaran penuh menyentuh tepi lingkaran, lalu otomatis lanjut Stik Kanan 5 putaran penuh.",
          },
          {
            title: "Tinjau & Terapkan",
            desc: "Aplikasi menghitung deadzone dan kurva paling seimbang, lalu menyimpan dan memverifikasinya ke memori controller.",
          },
        ])
      );
    }
    if (sticksStage && !$("wizard-ready-stage")) {
      sticksStage.insertAdjacentHTML("beforebegin", `<section id="wizard-ready-stage" hidden></section>`);
    }
    const leftSvgWrap = $("left-stick-card")?.querySelector(".relative");
    const rightSvgWrap = $("right-stick-card")?.querySelector(".relative");
    if (leftSvgWrap) leftSvgWrap.innerHTML = buildCalStickSvg("left");
    if (rightSvgWrap) rightSvgWrap.innerHTML = buildCalStickSvg("right");

    const cancelBtn = $("cancel-wizard-btn");
    if (cancelBtn) {
      cancelBtn.onclick = () => {
        state.stickCal = null;
        setRoute("tes-controller");
      };
    }
    const prevBtn = $("prev-step-btn");
    if (prevBtn) prevBtn.hidden = true;
    const stickRawBtn = $("wizard-prep-raw-reset-btn");
    if (stickRawBtn) {
      stickRawBtn.onclick = () => {
        const c = state.stickCal;
        if (!c) return;
        triggerRawCalibrationReset("sticks", () => {
          c.step = "rest_ready";
          renderStickCalUI();
        });
      };
    }
    const primaryBtn = $("primary-wizard-btn");
    if (primaryBtn) {
      primaryBtn.onclick = async () => {
        const c = state.stickCal;
        if (!c) return;
        if (c.step === "prep") {
          primaryBtn.disabled = true;
          const ready = await ensureReadyForCalibration();
          primaryBtn.disabled = false;
          if (!ready) return;
          c.step = "rest_ready";
        } else if (c.step === "rest_ready") {
          c.leftRest = [];
          c.rightRest = [];
          c.restEndAt = performance.now() + 2500;
          c.step = "rest";
        } else if (c.step === "left_ready") {
          c.leftRot = { prevAng: null, accRad: 0, samples: [], turns: 0, sectorMax: new Array(36).fill(0), maxReach: 0 };
          c.step = "left";
        } else if (c.step === "right_ready") {
          c.rightRot = { prevAng: null, accRad: 0, samples: [], turns: 0, sectorMax: new Array(36).fill(0), maxReach: 0 };
          c.step = "right";
        } else if (c.step === "done") {
          primaryBtn.disabled = true;
          const res = await runBleAction(
            "Menerapkan Kalibrasi Stik...",
            "Sedang menulis dan memverifikasi setelan ke memori controller. Mohon tunggu sebentar.",
            () => api().compute_and_apply_stick_cal(
              c.leftRest, c.leftRot.samples, c.rightRest, c.rightRot.samples, true
            )
          );
          primaryBtn.disabled = false;
          if (!res) return;
          if (!res.ok) {
            showToast(res.error || "Gagal menyimpan kalibrasi", "error");
            return;
          }
          if (res.snapshot) state.snapshot = res.snapshot;
          showToast("Kalibrasi stik berhasil diterapkan ke controller.", "success");
          state.stickCal = null;
          setRoute("tes-controller");
          return;
        }
        renderStickCalUI();
      };
    }
    renderStickCalUI();
  }

  function setCalCardStyle(cardId, mode, subtitle) {
    const card = $(cardId);
    if (!card) return;
    const isActive = mode === "active";
    card.className = isActive
      ? "col-span-6 h-full bg-light-surface-container dark:bg-dark-surface-container border-2 border-signal-teal rounded-md p-gutter-xl flex flex-col justify-between gap-gutter-md"
      : "col-span-6 h-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-md p-gutter-xl flex flex-col justify-between gap-gutter-md";
    const subEl = card.querySelector("header p");
    if (subEl) subEl.textContent = subtitle;
    const svg = card.querySelector("svg");
    if (svg) svg.classList.toggle("opacity-45", mode === "waiting");
    const badge = card.querySelector("header > span");
    if (badge) {
      if (mode === "active") {
        badge.className = "inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-md";
        badge.innerHTML = `<span class="w-2 h-2 rounded-full bg-signal-teal"></span><span>Aktif</span>`;
      } else if (mode === "done") {
        badge.className = "inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container font-label text-label-md";
        badge.textContent = "Selesai";
      } else {
        badge.className = "inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-md";
        badge.textContent = mode === "ready" ? "Siap" : "Menunggu";
      }
    }
  }

  function renderStickCalUI() {
    const c = state.stickCal;
    if (!c) return;
    const btn = $("primary-wizard-btn");
    const lbl = $("primary-wizard-label") || btn;
    const prepStage = $("wizard-prep-stage");
    const readyStage = $("wizard-ready-stage");
    const sticksStage = $("wizard-sticks-stage");
    const summaryStage = $("wizard-summary-stage");
    const banner = $("instruction-banner");
    const isTimerStage = c.step === "rest_ready" || c.step === "rest";
    const isCompact = isTimerStage || c.step === "left_ready";
    if (banner) banner.hidden = isCompact;
    if (prepStage) prepStage.hidden = c.step !== "prep";
    if (readyStage) readyStage.hidden = !isCompact;
    if (sticksStage) {
      sticksStage.hidden = c.step === "prep" || c.step === "done";
      sticksStage.classList.toggle("kl-cal-minimized", isCompact);
    }
    if (summaryStage) summaryStage.hidden = c.step !== "done";

    const setHint = (txt) => { if ($("bottom-hint")) $("bottom-hint").textContent = txt; };

    if (c.step === "prep") {
      highlightWizardStepper(1);
      updateWizardPrepStatus("wizard-prep");
      $("step-headline").textContent = "Persiapan Kalibrasi Stik";
      $("step-description").textContent = "Baca ringkasan langkah di bawah dan pastikan controller sudah terhubung sebelum memulai.";
      $("progress-counter-text").textContent = state.live.connected ? "Controller Siap" : "Menunggu Controller";
      setHint("Pastikan controller sudah terhubung ke PC, lalu klik Saya Siap, Lanjutkan.");
      lbl.textContent = "Saya Siap, Lanjutkan";
      btn.disabled = false;
    } else if (c.step === "rest_ready") {
      highlightWizardStepper(2);
      setCalCardStyle("left-stick-card", "ready", "Pratinjau langsung");
      setCalCardStyle("right-stick-card", "ready", "Pratinjau langsung");
      renderWizardTimerCard("wizard-ready-stage", {
        active: false,
        badge: "LANGKAH 2 DARI 5",
        totalSec: 2.5,
        remSec: 2.5,
        title: "Diamkan Kedua Stik (2.5 Detik)",
        subtitle: "Lepaskan kedua stik di posisi tengah dan jangan sentuh tombol apa pun. Setelah Anda klik Mulai Langkah Ini, hitung mundur 2.5 detik akan langsung berjalan.",
      });
      setHint("Lepaskan kedua stik di tengah, lalu klik Mulai Langkah Ini saat siap.");
      lbl.textContent = "Mulai Langkah Ini";
      btn.disabled = false;
    } else if (c.step === "rest") {
      highlightWizardStepper(2);
      setCalCardStyle("left-stick-card", "active", "Pratinjau langsung");
      setCalCardStyle("right-stick-card", "active", "Pratinjau langsung");
      const rem = Math.max(0, (c.restEndAt - performance.now()) / 1000);
      renderWizardTimerCard("wizard-ready-stage", {
        active: true,
        badge: "LANGKAH 2 DARI 5",
        totalSec: 2.5,
        remSec: rem,
        title: "Jangan Sentuh Kedua Stik!",
        subtitle: "Sedang mengukur titik tengah alami dan kestabilan stik. Tunggu sampai hitungan selesai.",
      });
      setHint("Jangan menyentuh stik selama pengukuran titik tengah berlangsung.");
      lbl.textContent = "Mengukur...";
      btn.disabled = true;
    } else if (c.step === "left_ready") {
      highlightWizardStepper(3);
      setCalCardStyle("left-stick-card", "ready", "Pratinjau langsung");
      setCalCardStyle("right-stick-card", "waiting", "Pratinjau langsung");
      renderWizardReadyCard("wizard-ready-stage", {
        icon: "rotate_right",
        badge: "LANGKAH 3 & 4 DARI 5",
        title: "Putar Stik Kiri 5x, Lalu Stik Kanan 5x",
        subtitle: "Aplikasi akan merekam jangkauan penuh kedua stik secara berurutan tanpa jeda.",
        points: [
          "Setelah klik Mulai Langkah Ini, dorong Stik Kiri sampai mentok pinggir dan putar penuh 5 kali.",
          "Begitu Stik Kiri selesai 5 putaran, otomatis lanjut ke Stik Kanan 5 putaran penuh.",
          "Putar perlahan dan stabil mengikuti seluruh tepi lingkaran luar.",
        ],
      });
      setHint("Klik Mulai Langkah Ini, lalu putar Stik Kiri 5x dan langsung lanjut Stik Kanan 5x.");
      lbl.textContent = "Mulai Langkah Ini";
      btn.disabled = false;
    } else if (c.step === "left") {
      highlightWizardStepper(3);
      setCalCardStyle("left-stick-card", "active", "Sedang merekam jangkauan penuh");
      setCalCardStyle("right-stick-card", "waiting", "Otomatis lanjut setelah stik kiri selesai");
      $("step-headline").textContent = "Putar Stik Kiri Penuh (5 Putaran)";
      $("step-description").textContent = "Dorong sampai pinggir dan putar penuh 5x. Setelah selesai, otomatis lanjut ke Stik Kanan.";
      $("progress-counter-text").textContent = `Putaran ${Math.min(5, Math.floor(c.leftRot.turns))} / 5`;
      setHint("Dorong Stik Kiri sampai mentok tepi lingkaran dan putar penuh 5 kali.");
      lbl.textContent = "Menunggu 5 Putaran...";
      btn.disabled = true;
    } else if (c.step === "right") {
      highlightWizardStepper(4);
      setCalCardStyle("left-stick-card", "done", "Pengukuran stik kiri selesai");
      setCalCardStyle("right-stick-card", "active", "Sedang merekam jangkauan penuh");
      $("step-headline").textContent = "Sekarang Putar Stik Kanan Penuh (5 Putaran)";
      $("step-description").textContent = "Stik Kiri selesai. Langsung dorong Stik Kanan sampai pinggir dan putar penuh 5x.";
      $("progress-counter-text").textContent = `Putaran ${Math.min(5, Math.floor(c.rightRot.turns))} / 5`;
      setHint("Stik Kiri selesai. Langsung putar Stik Kanan sampai mentok tepi lingkaran 5 kali.");
      lbl.textContent = "Menunggu 5 Putaran...";
      btn.disabled = true;
    } else if (c.step === "done") {
      highlightWizardStepper(5);
      $("step-headline").textContent = "Kalibrasi Stik Selesai";
      $("step-description").textContent = "Hasil pengukuran siap diterapkan ke controller Anda.";
      $("progress-counter-text").textContent = "Selesai";
      setHint("Periksa hasil kalibrasi di atas, lalu klik Terapkan ke Controller untuk menyimpan.");
      lbl.textContent = "Terapkan ke Controller";
      btn.disabled = false;
    }
    applyDomTranslation($("view-mount"));
  }

  async function tickStickCalibration() {
    const c = state.stickCal;
    if (!c) return;
    if (c.step === "prep") {
      updateWizardPrepStatus("wizard-prep");
      if ($("progress-counter-text")) {
        $("progress-counter-text").textContent = tr(state.live.connected ? "Controller Siap" : "Menunggu Controller");
      }
      return;
    }
    const l = state.live;
    const fmt = (n) => (n >= 0 ? "+" : "") + n.toFixed(2);

    const updateStickCard = (side, cardId, x, y, rot) => {
      const sx = 110 + Math.max(-1.05, Math.min(1.05, x)) * 84;
      const sy = 110 - Math.max(-1.05, Math.min(1.05, y)) * 84;
      const line = $(`cal-${side}-line`);
      const dot = $(`cal-${side}-dot`);
      const sweep = $(`cal-${side}-sweep`);
      const poly = $(`cal-${side}-poly`);
      if (line) { line.setAttribute("x2", sx.toFixed(1)); line.setAttribute("y2", sy.toFixed(1)); }
      if (dot) { dot.setAttribute("cx", sx.toFixed(1)); dot.setAttribute("cy", sy.toFixed(1)); }
      if (sweep) {
        const frac = Math.min(1, rot.turns / 5.0);
        sweep.setAttribute("stroke-dashoffset", (616 * (1 - frac)).toFixed(1));
      }
      if (poly) {
        if (rot.turns > 0.05) {
          const pts = [];
          for (let i = 0; i < 36; i++) {
            const ang = ((i + 0.5) / 36) * Math.PI * 2;
            const r = Math.min(1.05, rot.sectorMax[i] || 0) * 84;
            pts.push(`${(110 + Math.cos(ang) * r).toFixed(1)},${(110 - Math.sin(ang) * r).toFixed(1)}`);
          }
          poly.setAttribute("points", pts.join(" "));
        } else {
          poly.setAttribute("points", "");
        }
      }
      const card = $(cardId);
      const nums = card ? card.querySelectorAll("footer .tabular-nums") : [];
      if (nums.length === 3) {
        nums[0].textContent = `${fmt(x)}, ${fmt(y)}`;
        nums[1].textContent = `${Math.min(100, Math.round((rot.turns / 5.0) * 100))}%`;
        nums[2].textContent = rot.maxReach > 0.05 ? `${Math.round(rot.maxReach * 100)}%` : "-";
      }
    };

    updateStickCard("left", "left-stick-card", l.lx, l.ly, c.leftRot);
    updateStickCard("right", "right-stick-card", l.rx, l.ry, c.rightRot);

    if (c.step === "rest") {
      c.leftRest.push([l.lx, l.ly]);
      c.rightRest.push([l.rx, l.ry]);
      const rem = Math.max(0, (c.restEndAt - performance.now()) / 1000);
      updateWizardTimerCard("wizard-ready-stage", rem, 2.5);
      if (performance.now() >= c.restEndAt) {
        c.step = "left_ready";
        renderStickCalUI();
      }
    } else if (c.step === "left") {
      updateRotationTracker(c.leftRot, l.lx, l.ly);
      renderStickCalUI();
      if (c.leftRot.turns >= 5.0) {
        c.rightRot = { prevAng: null, accRad: 0, samples: [], turns: 0, sectorMax: new Array(36).fill(0), maxReach: 0 };
        c.step = "right";
        renderStickCalUI();
      }
    } else if (c.step === "right") {
      updateRotationTracker(c.rightRot, l.rx, l.ry);
      renderStickCalUI();
      if (c.rightRot.turns >= 5.0) {
        const res = await api().compute_and_apply_stick_cal(
          c.leftRest, c.leftRot.samples, c.rightRest, c.rightRot.samples, false
        );
        if (!res.ok) {
          showToast(res.error || "Kalibrasi gagal dihitung", "error");
          c.step = "prep";
          renderStickCalUI();
          return;
        }
        c.result = res;
        c.step = "done";
        const sum = $("wizard-summary-stage");
        if (sum) {
          sum.innerHTML = ["left", "right"].map((side) => {
            const d = res[side];
            const badge = d.outer_preserved
              ? `<span class="inline-flex items-center px-2 py-0.5 rounded-sm bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container font-label text-label-sm whitespace-nowrap shrink-0">Batas Luar Optimal</span>`
              : "";
            const note = d.outer_preserved
              ? `<p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-snug pt-1 border-t border-light-outline/60 dark:border-dark-outline/60">Batas luar sudah bulat optimal dan dipertahankan. Hanya deadzone tengah yang diperbarui.</p>`
              : "";
            return `
              <div class="col-span-12 md:col-span-6 p-gutter-lg rounded-md bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline flex flex-col gap-2">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <h3 class="font-title text-title-md">${side === "left" ? "Stik Kiri" : "Stik Kanan"}</h3>
                  ${badge}
                </div>
                <div class="font-mono text-mono-sm flex items-center justify-between gap-3 tabular-nums"><span>Deadzone Dalam:</span><span>${d.curve.inner_deadzone}%</span></div>
                <div class="font-mono text-mono-sm flex items-center justify-between gap-3 tabular-nums"><span>Batas Luar:</span><span>${d.curve.outer_deadzone}%</span></div>
                <div class="font-mono text-mono-sm flex items-center justify-between gap-3 tabular-nums"><span>Circularity Error:</span><span>${d.circularity_error_pct}%</span></div>
                ${note}
              </div>`;
          }).join("");
        }
        renderStickCalUI();
      }
    }
  }

  // ------------------------------------------------------------------ //
  // VIEW 3: Kalibrasi Trigger (LT & RT)
  // ------------------------------------------------------------------ //
  function createTriggerCalState() {
    return {
      step: "prep",
      restEndAt: 0,
      ltRest: [],
      rtRest: [],
      ltTracker: { armed: true, curPeak: 0, peaks: [] },
      rtTracker: { armed: true, curPeak: 0, peaks: [] },
      result: null,
    };
  }

  function startTriggerCalibration() {
    state.trigCal = createTriggerCalState();
    setRoute("kalibrasi-trigger");
  }

  function updateTriggerTracker(tr, val) {
    if (tr.armed) {
      if (val >= 0.7 && val > tr.curPeak) tr.curPeak = val;
      if (tr.curPeak >= 0.7 && val <= 0.1) {
        tr.peaks.push(tr.curPeak);
        tr.curPeak = 0;
        tr.armed = false;
      }
    } else if (val <= 0.1) {
      tr.armed = true;
    }
  }

  function mountTriggerCal() {
    if (!state.trigCal) state.trigCal = createTriggerCalState();
    const trigStage = $("wizard-triggers-stage");
    if (trigStage && !$("wizard-trig-prep-stage")) {
      trigStage.insertAdjacentHTML(
        "beforebegin",
        buildWizardPrepHtml("wizard-trig-prep-stage", "wizard-trig-prep", [
          {
            title: "Lepas Kedua Trigger (2 Detik)",
            desc: "Jangan sentuh LT maupun RT agar aplikasi mengukur titik lepas (0%) secara akurat.",
          },
          {
            title: "Tarik Penuh 3x (LT lalu RT)",
            desc: "Tarik trigger kiri (LT) sampai mentok dan lepas 3 kali, lalu otomatis lanjut trigger kanan (RT) 3 kali.",
          },
          {
            title: "Tinjau & Terapkan",
            desc: "Aplikasi menghitung deadzone bawah dan batas puncak trigger, lalu menyimpan dan memverifikasinya ke memori controller.",
          },
        ])
      );
    }
    if (trigStage && !$("wizard-trig-ready-stage")) {
      trigStage.insertAdjacentHTML("beforebegin", `<section id="wizard-trig-ready-stage" hidden></section>`);
    }
    if ($("cancel-wizard-btn")) {
      $("cancel-wizard-btn").onclick = () => {
        state.trigCal = null;
        setRoute("tes-controller");
      };
    }
    if ($("prev-step-btn")) $("prev-step-btn").hidden = true;
    const ltFooter = document.querySelectorAll("#wizard-triggers-stage article")[0]?.querySelector("footer");
    if (ltFooter) ltFooter.hidden = true;
    const trigRawBtn = $("wizard-trig-prep-raw-reset-btn");
    if (trigRawBtn) {
      trigRawBtn.onclick = () => {
        const c = state.trigCal;
        if (!c) return;
        triggerRawCalibrationReset("triggers", () => {
          c.step = "rest_ready";
          renderTrigCalUI();
        });
      };
    }
    const primaryBtn = $("primary-wizard-btn");
    if (primaryBtn) {
      primaryBtn.onclick = async () => {
        const c = state.trigCal;
        if (!c) return;
        if (c.step === "prep") {
          primaryBtn.disabled = true;
          const ready = await ensureReadyForCalibration();
          primaryBtn.disabled = false;
          if (!ready) return;
          c.step = "rest_ready";
        } else if (c.step === "rest_ready") {
          c.ltRest = [];
          c.rtRest = [];
          c.restEndAt = performance.now() + 2000;
          c.step = "rest";
        } else if (c.step === "lt_ready") {
          c.ltTracker = { armed: true, curPeak: 0, peaks: [] };
          c.step = "lt";
        } else if (c.step === "rt_ready") {
          c.rtTracker = { armed: true, curPeak: 0, peaks: [] };
          c.step = "rt";
        } else if (c.step === "done") {
          primaryBtn.disabled = true;
          const res = await runBleAction(
            "Menerapkan Kalibrasi Trigger...",
            "Sedang menulis dan memverifikasi setelan trigger ke memori controller. Mohon tunggu sebentar.",
            () => api().compute_and_apply_trigger_cal(
              c.ltRest, c.ltTracker.peaks, c.rtRest, c.rtTracker.peaks, true
            )
          );
          primaryBtn.disabled = false;
          if (!res) return;
          if (!res.ok) {
            showToast(res.error || "Gagal menyimpan kalibrasi trigger", "error");
            return;
          }
          if (res.snapshot) state.snapshot = res.snapshot;
          showToast("Kalibrasi trigger berhasil diterapkan ke controller.", "success");
          state.trigCal = null;
          setRoute("tes-controller");
          return;
        }
        renderTrigCalUI();
      };
    }
    renderTrigCalUI();
  }

  function setTriggerCardStyle(idx, mode, subtitle) {
    const card = document.querySelectorAll("#wizard-triggers-stage article")[idx];
    if (!card) return;
    card.className = mode === "active"
      ? "col-span-6 h-full bg-light-surface-container dark:bg-dark-surface-container border-2 border-signal-teal rounded-md p-gutter-xl flex flex-col justify-between gap-gutter-md"
      : "col-span-6 h-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-md p-gutter-xl flex flex-col justify-between gap-gutter-md";
    const subEl = card.querySelector("header p");
    if (subEl) subEl.textContent = subtitle;
    const badge = card.querySelector("header > span");
    if (badge) {
      if (mode === "active") {
        badge.className = "inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-md";
        badge.innerHTML = `<span class="w-2 h-2 rounded-full bg-signal-teal"></span><span>Aktif</span>`;
      } else if (mode === "done") {
        badge.className = "inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container font-label text-label-md";
        badge.textContent = "Selesai";
      } else {
        badge.className = "inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-md";
        badge.textContent = mode === "ready" ? "Siap" : "Menunggu";
      }
    }
  }

  function renderTrigCalUI() {
    const c = state.trigCal;
    if (!c) return;
    const btn = $("primary-wizard-btn");
    const lbl = $("primary-wizard-label") || btn;
    const prepStage = $("wizard-trig-prep-stage");
    const readyStage = $("wizard-trig-ready-stage");
    const trigStage = $("wizard-triggers-stage");
    const banner = $("instruction-banner");
    const isTimerStage = c.step === "rest_ready" || c.step === "rest";
    const isCompact = isTimerStage || c.step === "lt_ready";
    if (banner) banner.hidden = isCompact;
    if (prepStage) prepStage.hidden = c.step !== "prep";
    if (readyStage) readyStage.hidden = !isCompact;
    if (trigStage) {
      trigStage.hidden = c.step === "prep" || c.step === "done";
      trigStage.classList.toggle("kl-cal-minimized", isCompact);
    }
    if ($("wizard-summary-stage")) $("wizard-summary-stage").hidden = c.step !== "done";

    const setHint = (txt) => { if ($("bottom-hint")) $("bottom-hint").textContent = txt; };

    if (c.step === "prep") {
      highlightWizardStepper(1);
      updateWizardPrepStatus("wizard-trig-prep");
      $("step-headline").textContent = "Persiapan Kalibrasi Trigger";
      $("step-description").textContent = "Baca ringkasan langkah di bawah dan pastikan controller sudah terhubung sebelum memulai.";
      $("progress-counter-text").textContent = state.live.connected ? "Controller Siap" : "Menunggu Controller";
      setHint("Pastikan controller sudah terhubung ke PC, lalu klik Saya Siap, Lanjutkan.");
      lbl.textContent = "Saya Siap, Lanjutkan";
      btn.disabled = false;
    } else if (c.step === "rest_ready") {
      highlightWizardStepper(2);
      setTriggerCardStyle(0, "ready", "Pratinjau langsung");
      setTriggerCardStyle(1, "ready", "Pratinjau langsung");
      renderWizardTimerCard("wizard-trig-ready-stage", {
        active: false,
        badge: "LANGKAH 2 DARI 5",
        totalSec: 2.0,
        remSec: 2.0,
        title: "Lepas Kedua Trigger (2.0 Detik)",
        subtitle: "Lepaskan jari dari LT dan RT. Setelah Anda klik Mulai Langkah Ini, hitung mundur 2.0 detik akan langsung berjalan.",
      });
      setHint("Lepaskan LT & RT sepenuhnya, lalu klik Mulai Langkah Ini saat siap.");
      lbl.textContent = "Mulai Langkah Ini";
      btn.disabled = false;
    } else if (c.step === "rest") {
      highlightWizardStepper(2);
      setTriggerCardStyle(0, "active", "Pratinjau langsung");
      setTriggerCardStyle(1, "active", "Pratinjau langsung");
      const rem = Math.max(0, (c.restEndAt - performance.now()) / 1000);
      renderWizardTimerCard("wizard-trig-ready-stage", {
        active: true,
        badge: "LANGKAH 2 DARI 5",
        totalSec: 2.0,
        remSec: rem,
        title: "Jangan Sentuh LT & RT!",
        subtitle: "Sedang mengukur titik istirahat (0%) agar trigger tidak mudah terpencet sendiri. Tunggu sampai hitungan selesai.",
      });
      setHint("Jangan menyentuh LT maupun RT selama pengukuran titik lepas.");
      lbl.textContent = "Mengukur...";
      btn.disabled = true;
    } else if (c.step === "lt_ready") {
      highlightWizardStepper(3);
      setTriggerCardStyle(0, "ready", "Pratinjau langsung");
      setTriggerCardStyle(1, "waiting", "Pratinjau langsung");
      renderWizardReadyCard("wizard-trig-ready-stage", {
        icon: "tune",
        badge: "LANGKAH 3 & 4 DARI 5",
        title: "Tarik Penuh LT 3x, Lalu RT 3x",
        subtitle: "Aplikasi akan merekam tarikan penuh kedua trigger secara berurutan tanpa jeda.",
        points: [
          "Setelah klik Mulai Langkah Ini, tarik LT sampai mentok lalu lepas penuh sebanyak 3 kali.",
          "Begitu LT selesai 3 kali, langsung lanjut tarik RT sampai mentok lalu lepas penuh 3 kali.",
          "Tarik dengan tekanan penuh dan lepas sampai benar-benar kembali ke posisi awal.",
        ],
      });
      setHint("Klik Mulai Langkah Ini, lalu tarik LT penuh 3x dan langsung lanjut RT 3x.");
      lbl.textContent = "Mulai Langkah Ini";
      btn.disabled = false;
    } else if (c.step === "lt") {
      highlightWizardStepper(3);
      setTriggerCardStyle(0, "active", "Mengukur titik lepas (0%) dan tarikan penuh (100%)");
      setTriggerCardStyle(1, "waiting", "Otomatis lanjut setelah LT selesai");
      $("step-headline").textContent = "Tarik Penuh LT & Lepas (3 Kali)";
      $("step-description").textContent = "Tarik sampai 100% lalu lepas penuh 3x. Setelah selesai, otomatis lanjut ke RT.";
      $("progress-counter-text").textContent = `Tarikan ${c.ltTracker.peaks.length} / 3`;
      setHint("Tarik trigger kiri (LT) sampai mentok lalu lepas penuh sebanyak 3 kali.");
      lbl.textContent = "Menunggu 3 Tarikan...";
      btn.disabled = true;
    } else if (c.step === "rt") {
      highlightWizardStepper(4);
      setTriggerCardStyle(0, "done", "Pengukuran LT selesai");
      setTriggerCardStyle(1, "active", "Mengukur titik lepas (0%) dan tarikan penuh (100%)");
      $("step-headline").textContent = "Sekarang Tarik Penuh RT & Lepas (3 Kali)";
      $("step-description").textContent = "LT selesai. Langsung tarik trigger kanan (RT) sampai 100% lalu lepas penuh 3x.";
      $("progress-counter-text").textContent = `Tarikan ${c.rtTracker.peaks.length} / 3`;
      setHint("LT selesai. Langsung tarik trigger kanan (RT) sampai mentok lalu lepas penuh 3 kali.");
      lbl.textContent = "Menunggu 3 Tarikan...";
      btn.disabled = true;
    } else if (c.step === "done") {
      highlightWizardStepper(5);
      $("step-headline").textContent = "Kalibrasi Trigger Selesai";
      $("step-description").textContent = "Hasil pengukuran LT & RT siap diterapkan ke controller.";
      $("progress-counter-text").textContent = "Selesai";
      setHint("Periksa hasil kalibrasi trigger di atas, lalu klik Terapkan ke Controller.");
      lbl.textContent = "Terapkan ke Controller";
      btn.disabled = false;
    }
    applyDomTranslation($("view-mount"));
  }

  async function tickTriggerCalibration() {
    const c = state.trigCal;
    if (!c) return;
    if (c.step === "prep") {
      updateWizardPrepStatus("wizard-trig-prep");
      if ($("progress-counter-text")) {
        $("progress-counter-text").textContent = tr(state.live.connected ? "Controller Siap" : "Menunggu Controller");
      }
      return;
    }
    const l = state.live;
    const updateTrigCard = (idx, val, tracker) => {
      const card = document.querySelectorAll("#wizard-triggers-stage article")[idx];
      if (!card) return;
      const pct = Math.round(val * 100);
      const fill = idx === 0 ? $("lt-gauge-fill") : card.querySelector("[style*='height']");
      if (fill) fill.style.height = `${pct}%`;
      const nums = card.querySelectorAll(".flex.flex-col.gap-gutter-md .tabular-nums");
      if (nums.length >= 3) {
        nums[0].textContent = `${pct}%`;
        const maxPeak = Math.max(tracker.curPeak, ...(tracker.peaks.length ? tracker.peaks : [0]));
        nums[1].textContent = maxPeak > 0.05 ? `${Math.round(maxPeak * 100)}%` : "-";
        nums[2].textContent = `${tracker.peaks.length} / 3`;
      }
    };
    updateTrigCard(0, l.lt, c.ltTracker);
    updateTrigCard(1, l.rt, c.rtTracker);

    if (c.step === "rest") {
      c.ltRest.push(l.lt);
      c.rtRest.push(l.rt);
      const rem = Math.max(0, (c.restEndAt - performance.now()) / 1000);
      updateWizardTimerCard("wizard-trig-ready-stage", rem, 2.0);
      if (performance.now() >= c.restEndAt) {
        c.step = "lt_ready";
        renderTrigCalUI();
      }
    } else if (c.step === "lt") {
      updateTriggerTracker(c.ltTracker, l.lt);
      renderTrigCalUI();
      if (c.ltTracker.peaks.length >= 3) {
        c.rtTracker = { armed: true, curPeak: 0, peaks: [] };
        c.step = "rt";
        renderTrigCalUI();
      }
    } else if (c.step === "rt") {
      updateTriggerTracker(c.rtTracker, l.rt);
      renderTrigCalUI();
      if (c.rtTracker.peaks.length >= 3) {
        const res = await api().compute_and_apply_trigger_cal(
          c.ltRest, c.ltTracker.peaks, c.rtRest, c.rtTracker.peaks, false
        );
        if (!res.ok) {
          showToast(res.error || "Kalibrasi trigger gagal", "error");
          c.step = "prep";
          renderTrigCalUI();
          return;
        }
        c.result = res;
        c.step = "done";
        const sum = $("wizard-summary-stage");
        if (sum) {
          sum.innerHTML = ["lt", "rt"].map((side) => {
            const d = res[side];
            const badge = d.outer_preserved
              ? `<span class="inline-flex items-center px-2 py-0.5 rounded-sm bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container font-label text-label-sm whitespace-nowrap shrink-0">Batas Luar Optimal</span>`
              : "";
            const note = d.outer_preserved
              ? `<p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-snug pt-1 border-t border-light-outline/60 dark:border-dark-outline/60">Batas luar trigger sudah optimal dan dipertahankan. Hanya deadzone bawah yang diperbarui.</p>`
              : "";
            return `
              <div class="col-span-12 md:col-span-6 p-gutter-lg rounded-md bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline flex flex-col gap-2">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <h3 class="font-title text-title-md">${side === "lt" ? "Trigger Kiri (LT)" : "Trigger Kanan (RT)"}</h3>
                  ${badge}
                </div>
                <div class="font-mono text-mono-sm flex items-center justify-between gap-3 tabular-nums"><span>Deadzone Dalam:</span><span>${d.curve.inner_deadzone} / 200</span></div>
                <div class="font-mono text-mono-sm flex items-center justify-between gap-3 tabular-nums"><span>Batas Luar:</span><span>${d.curve.outer_deadzone} / 200</span></div>
                <div class="font-mono text-mono-sm flex items-center justify-between gap-3 tabular-nums"><span>Tarikan Maks:</span><span>${Math.round(d.max_pull * 100)}%</span></div>
                ${note}
              </div>`;
          }).join("");
        }
        renderTrigCalUI();
      }
    }
  }

  // ------------------------------------------------------------------ //
  // Shared Simple / Advance Mode Shell for ATUR CONTROLLER
  // ------------------------------------------------------------------ //
  function getConfigMode() {
    return state.settings.config_mode === "advance" ? "advance" : "simple";
  }

  function applyConfigModeUI() {
    const mode = getConfigMode();
    const isSimple = mode === "simple";
    const simplePanel = $("kl-simple-panel");
    const advPanel = $("kl-advance-panel");
    if (simplePanel) simplePanel.hidden = !isSimple;
    if (advPanel) advPanel.hidden = isSimple;
    const advTabs = document.querySelector('#view-mount [role="tablist"]');
    if (advTabs) advTabs.hidden = isSimple;
    document.querySelectorAll("#kl-mode-toggle [data-config-mode]").forEach((btn) => {
      const active = btn.dataset.configMode === mode;
      btn.className = active
        ? "px-3 h-8 rounded-sm font-label text-label-md whitespace-nowrap transition-colors bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container"
        : "px-3 h-8 rounded-sm font-label text-label-md whitespace-nowrap transition-colors text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface";
    });
    applyDomTranslation($("view-mount"));
  }

  function setupConfigModeShell(simpleHtml) {
    const main = $("view-mount")?.querySelector("main");
    if (!main) return;
    const children = Array.from(main.children);
    const header = children[0];
    if (!header) return;

    const advWrap = document.createElement("div");
    advWrap.id = "kl-advance-panel";
    advWrap.className = "flex flex-col gap-gutter-lg";

    let footerAnchor = null;
    for (const el of children.slice(1)) {
      if (el.querySelector && el.querySelector("#save-controller-btn")) {
        footerAnchor = el;
      } else {
        advWrap.appendChild(el);
      }
    }

    const simpleWrap = document.createElement("section");
    simpleWrap.id = "kl-simple-panel";
    simpleWrap.className = "flex flex-col gap-gutter-lg";
    simpleWrap.innerHTML = simpleHtml;

    if (footerAnchor) {
      main.insertBefore(simpleWrap, footerAnchor);
      main.insertBefore(advWrap, footerAnchor);
    } else {
      main.appendChild(simpleWrap);
      main.appendChild(advWrap);
    }

    const toggleHtml = `
      <div id="kl-mode-toggle" class="inline-flex items-center p-0.5 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline shrink-0" role="group" aria-label="Mode konfigurasi">
        <button type="button" data-config-mode="simple" class="px-3 h-8 rounded-sm font-label text-label-md whitespace-nowrap transition-colors">Sederhana</button>
        <button type="button" data-config-mode="advance" class="px-3 h-8 rounded-sm font-label text-label-md whitespace-nowrap transition-colors">Lanjutan</button>
      </div>`;

    const saveBtn = header.querySelector("#save-controller-btn");
    if (saveBtn) {
      saveBtn.insertAdjacentHTML("beforebegin", toggleHtml);
      if (saveBtn.parentElement) {
        saveBtn.parentElement.classList.add("flex-wrap");
      }
    } else {
      const leftDiv = document.createElement("div");
      leftDiv.className = "flex flex-col gap-gutter-xs";
      while (header.firstChild) leftDiv.appendChild(header.firstChild);
      header.className = "flex flex-wrap items-center justify-between gap-gutter-lg";
      header.appendChild(leftDiv);
      header.insertAdjacentHTML("beforeend", toggleHtml);
    }

    document.querySelectorAll("#kl-mode-toggle [data-config-mode]").forEach((btn) => {
      btn.onclick = async () => {
        const nextMode = btn.dataset.configMode === "advance" ? "advance" : "simple";
        state.settings.config_mode = nextMode;
        applyConfigModeUI();
        if (api()) await api().update_settings({ config_mode: nextMode });
      };
    });
    applyConfigModeUI();
  }

  // ------------------------------------------------------------------ //
  // VIEW 4: Stik & Trigger (Curve Editor)
  // ------------------------------------------------------------------ //
  function mountCurveEditor() {
    setupConfigModeShell(`
      <article class="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-md p-gutter-xl flex flex-col gap-gutter-md">
        <header class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 class="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">Preset Gaya Stik</h2>
            <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Pilih karakter respons stik kiri dan kanan tanpa perlu mengatur grafik kurva secara manual.</p>
          </div>
          <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Hasil kalibrasi batas luar stik tetap dipertahankan saat memilih preset.</span>
        </header>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          <button type="button" data-simple-stick="balanced" class="text-left p-gutter-lg rounded-md bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline hover:border-signal-teal flex flex-col gap-1 transition-colors">
            <span class="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">Seimbang / Standar</span>
            <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Gerakan mulus 1:1, cocok untuk semua genre game.</span>
          </button>
          <button type="button" data-simple-stick="fps" class="text-left p-gutter-lg rounded-md bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline hover:border-signal-teal flex flex-col gap-1 transition-colors">
            <span class="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">FPS / Bidik Presisi</span>
            <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Lebih halus di gerakan kecil agar bidikan lebih stabil.</span>
          </button>
          <button type="button" data-simple-stick="fast" class="text-left p-gutter-lg rounded-md bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline hover:border-signal-teal flex flex-col gap-1 transition-colors">
            <span class="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">Responsif / Agresif</span>
            <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Lebih cepat berakselerasi saat stik sedikit didorong.</span>
          </button>
          <button type="button" data-simple-stick="antidrift" class="text-left p-gutter-lg rounded-md bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline hover:border-signal-teal flex flex-col gap-1 transition-colors">
            <span class="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">Anti-Drift Aman</span>
            <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Menambah deadzone tengah ke 10% untuk meredam stik goyang.</span>
          </button>
        </div>
      </article>
      <article class="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-md p-gutter-xl flex flex-col gap-gutter-md">
        <header>
          <h2 class="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">Preset Trigger (LT &amp; RT)</h2>
          <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Atur sensitivitas tarikan trigger kiri dan kanan sesuai gaya bermain.</p>
        </header>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
          <button type="button" data-simple-trig="normal" class="text-left p-gutter-lg rounded-md bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline hover:border-signal-teal flex flex-col gap-1 transition-colors">
            <span class="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">Standar / Balapan</span>
            <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Tarikan penuh bertahap, cocok untuk gas dan rem.</span>
          </button>
          <button type="button" data-simple-trig="hair" class="text-left p-gutter-lg rounded-md bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline hover:border-signal-teal flex flex-col gap-1 transition-colors">
            <span class="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">Hair Trigger / FPS</span>
            <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Sentuh sedikit langsung menembak penuh 100%.</span>
          </button>
          <button type="button" data-simple-trig="safe" class="text-left p-gutter-lg rounded-md bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline hover:border-signal-teal flex flex-col gap-1 transition-colors">
            <span class="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">Anti Salah Pencet</span>
            <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Butuh tarikan lebih dalam agar tidak mudah terpencet.</span>
          </button>
        </div>
      </article>
    `);

    const highlightSimpleCard = (attr, val) => {
      document.querySelectorAll(`#kl-simple-panel [${attr}]`).forEach((b) => {
        const active = b.getAttribute(attr) === val;
        b.classList.toggle("border-2", active);
        b.classList.toggle("border-signal-teal", active);
        b.classList.toggle("border", !active);
        b.classList.toggle("border-light-outline", !active);
        b.classList.toggle("dark:border-dark-outline", !active);
      });
    };

    document.querySelectorAll("#kl-simple-panel [data-simple-stick]").forEach((btn) => {
      btn.onclick = () => {
        const key = btn.dataset.simpleStick;
        const fpsPreset = state.curvePresets.delay || { point1: [95, 65], point2: [180, 155] };
        const fastPreset = state.curvePresets.fast || { point1: [65, 105], point2: [145, 195] };
        ["stik-kiri", "stik-kanan"].forEach((t) => {
          const ch = state.localCurves[t];
          if (key === "balanced") {
            ch.point1 = [85, 85];
            ch.point2 = [170, 170];
          } else if (key === "fps") {
            ch.point1 = [...fpsPreset.point1];
            ch.point2 = [...fpsPreset.point2];
          } else if (key === "fast") {
            ch.point1 = [...fastPreset.point1];
            ch.point2 = [...fastPreset.point2];
          } else if (key === "antidrift") {
            ch.inner_deadzone = 10;
            ch.point1 = [85, 85];
            ch.point2 = [170, 170];
          }
        });
        highlightSimpleCard("data-simple-stick", key);
        syncCurveUI();
      };
    });

    document.querySelectorAll("#kl-simple-panel [data-simple-trig]").forEach((btn) => {
      btn.onclick = () => {
        const key = btn.dataset.simpleTrig;
        ["trigger-lt", "trigger-rt"].forEach((t) => {
          const ch = state.localCurves[t];
          if (key === "normal") {
            ch.inner_deadzone = 4;
            ch.point1 = [85, 85];
            ch.point2 = [170, 170];
          } else if (key === "hair") {
            ch.inner_deadzone = 2;
            ch.outer_deadzone = 120;
            ch.point1 = [40, 140];
            ch.point2 = [100, 235];
          } else if (key === "safe") {
            ch.inner_deadzone = 20;
            ch.point1 = [85, 85];
            ch.point2 = [170, 170];
          }
        });
        highlightSimpleCard("data-simple-trig", key);
        syncCurveUI();
      };
    });

    document.querySelectorAll("#view-mount [data-target]").forEach((btn) => {
      btn.onclick = () => {
        state.curveTarget = btn.dataset.target;
        syncCurveUI();
      };
    });
    document.querySelectorAll("#view-mount [data-preset]").forEach((btn) => {
      btn.onclick = () => {
        const key = PRESET_MAP[btn.dataset.preset] || "default";
        const preset = state.curvePresets[key];
        if (!preset) return;
        const ch = state.localCurves[state.curveTarget];
        ch.point1 = [...preset.point1];
        ch.point2 = [...preset.point2];
        syncCurveUI();
      };
    });
    if ($("deadzone-slider")) {
      $("deadzone-slider").oninput = (e) => {
        const ch = state.localCurves[state.curveTarget];
        ch.inner_deadzone = Math.min(Number(e.target.value), ch.outer_deadzone - 5);
        syncCurveUI();
      };
    }
    if ($("outer-slider")) {
      $("outer-slider").oninput = (e) => {
        const ch = state.localCurves[state.curveTarget];
        ch.outer_deadzone = Math.max(Number(e.target.value), ch.inner_deadzone + 5);
        syncCurveUI();
      };
    }
    const flags = document.querySelectorAll('#view-mount input[type="checkbox"]');
    if (flags[0]) flags[0].onchange = (e) => { state.localCurves[state.curveTarget].invert_x = e.target.checked; };
    if (flags[1]) flags[1].onchange = (e) => { state.localCurves[state.curveTarget].invert_y = e.target.checked; };
    if (flags[2]) flags[2].onchange = (e) => { state.localCurves[state.curveTarget].swap = e.target.checked; };

    if ($("save-controller-btn")) {
      $("save-controller-btn").onclick = async () => {
        if (getConfigMode() === "simple") {
          const res = await runBleAction(
            "Menyimpan Kurva ke Controller...",
            "Sedang menulis dan memverifikasi kurva respons. Mohon tunggu sebentar.",
            async () => {
              const sRes = await api().write_sticks([state.localCurves["stik-kiri"], state.localCurves["stik-kanan"]]);
              if (!sRes || !sRes.ok) return sRes;
              return await api().write_triggers([state.localCurves["trigger-lt"], state.localCurves["trigger-rt"]]);
            }
          );
          if (!res) return;
          if (res.ok) showToast("Preset stik & trigger berhasil disimpan ke controller.", "success");
          else showToast(res.error || "Gagal menyimpan kurva", "error");
          return;
        }
        const isStick = state.curveTarget.startsWith("stik");
        const res = await runBleAction(
          "Menyimpan Kurva ke Controller...",
          "Sedang menulis dan memverifikasi kurva respons. Mohon tunggu sebentar.",
          () => isStick
            ? api().write_sticks([state.localCurves["stik-kiri"], state.localCurves["stik-kanan"]])
            : api().write_triggers([state.localCurves["trigger-lt"], state.localCurves["trigger-rt"]])
        );
        if (!res) return;
        if (res.ok) showToast("Kurva berhasil disimpan & diverifikasi.", "success");
        else showToast(res.error || "Gagal menyimpan kurva", "error");
      };
    }
    setupSvgCurveDrag();
    syncCurveUI();
  }

  function syncCurveUI() {
    const ch = state.localCurves[state.curveTarget];
    const isStick = state.curveTarget.startsWith("stik");
    const maxP = isStick ? 100 : 200;
    const names = { "stik-kiri": "Stik Kiri", "stik-kanan": "Stik Kanan", "trigger-lt": "Trigger LT", "trigger-rt": "Trigger RT" };

    document.querySelectorAll("#view-mount [data-target]").forEach((btn) => {
      const active = btn.dataset.target === state.curveTarget;
      btn.classList.toggle("bg-light-primary", active);
      btn.classList.toggle("dark:bg-dark-primary", active);
      btn.classList.toggle("text-light-on-primary", active);
      btn.classList.toggle("dark:text-dark-on-primary", active);
    });
    if ($("curve-target-name")) $("curve-target-name").textContent = names[state.curveTarget];
    if ($("curve-coords")) $("curve-coords").textContent = `P1: (${ch.point1[0]}, ${ch.point1[1]}) | P2: (${ch.point2[0]}, ${ch.point2[1]})`;

    if ($("deadzone-slider")) {
      $("deadzone-slider").max = String(isStick ? 40 : 80);
      $("deadzone-slider").value = String(ch.inner_deadzone);
    }
    if ($("outer-slider")) {
      $("outer-slider").min = String(isStick ? 50 : 100);
      $("outer-slider").max = String(maxP);
      $("outer-slider").value = String(ch.outer_deadzone);
    }
    if ($("deadzone-val")) $("deadzone-val").textContent = isStick ? `${ch.inner_deadzone}%` : `${ch.inner_deadzone} / 200`;
    if ($("outer-val")) $("outer-val").textContent = isStick ? `${ch.outer_deadzone}%` : `${ch.outer_deadzone} / 200`;

    const flags = document.querySelectorAll('#view-mount input[type="checkbox"]');
    if (flags[0]) { flags[0].checked = Boolean(ch.invert_x); flags[0].disabled = !isStick; }
    if (flags[1]) { flags[1].checked = Boolean(ch.invert_y); flags[1].disabled = !isStick; }
    if (flags[2]) { flags[2].checked = Boolean(ch.swap); flags[2].disabled = !isStick; }

    // Update SVG curve (viewBox 0 0 360 280, plot area x: 36..340, y: 248..20)
    const toSvgX = (v) => 36 + (v / 255) * 304;
    const toSvgY = (v) => 248 - (v / 255) * 228;
    const p1x = toSvgX(ch.point1[0]), p1y = toSvgY(ch.point1[1]);
    const p2x = toSvgX(ch.point2[0]), p2y = toSvgY(ch.point2[1]);
    if ($("curve-path")) $("curve-path").setAttribute("d", `M 36,248 L ${p1x.toFixed(1)},${p1y.toFixed(1)} L ${p2x.toFixed(1)},${p2y.toFixed(1)} L 340,20`);
    if ($("handle-1")) { $("handle-1").setAttribute("cx", p1x.toFixed(1)); $("handle-1").setAttribute("cy", p1y.toFixed(1)); }
    if ($("handle-2")) { $("handle-2").setAttribute("cx", p2x.toFixed(1)); $("handle-2").setAttribute("cy", p2y.toFixed(1)); }
    const dzW = (ch.inner_deadzone / ch.max_progress) * 304;
    if ($("deadzone-shade")) $("deadzone-shade").setAttribute("width", dzW.toFixed(1));
    if ($("deadzone-line")) {
      $("deadzone-line").setAttribute("x1", (36 + dzW).toFixed(1));
      $("deadzone-line").setAttribute("x2", (36 + dzW).toFixed(1));
    }
  }

  function setupSvgCurveDrag() {
    const svg = $("curve-svg");
    if (!svg) return;
    let dragging = 0;
    const toVal = (e) => {
      const rect = svg.getBoundingClientRect();
      const sx = ((e.clientX - rect.left) / rect.width) * 360;
      const sy = ((e.clientY - rect.top) / rect.height) * 280;
      const vx = Math.round(((sx - 36) / 304) * 255);
      const vy = Math.round(((248 - sy) / 228) * 255);
      return [Math.max(10, Math.min(245, vx)), Math.max(10, Math.min(245, vy))];
    };
    if ($("handle-1")) $("handle-1").onmousedown = () => { dragging = 1; };
    if ($("handle-2")) $("handle-2").onmousedown = () => { dragging = 2; };
    svg.onmousemove = (e) => {
      if (!dragging) return;
      const [vx, vy] = toVal(e);
      const ch = state.localCurves[state.curveTarget];
      if (dragging === 1) ch.point1 = [Math.min(vx, ch.point2[0] - 10), Math.min(vy, ch.point2[1] - 10)];
      else ch.point2 = [Math.max(vx, ch.point1[0] + 10), Math.max(vy, ch.point1[1] + 10)];
      syncCurveUI();
    };
    window.addEventListener("mouseup", () => { dragging = 0; });
  }

  // ------------------------------------------------------------------ //
  // VIEW 5: Getaran & Tidur
  // ------------------------------------------------------------------ //
  function mountMotorSleep() {
    setupConfigModeShell(`
      <article class="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-md p-gutter-xl flex flex-col gap-gutter-md">
        <header class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 class="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">Preset Kekuatan Getaran</h2>
            <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Pilih tingkat getaran motor kiri dan kanan dengan satu klik.</p>
          </div>
          <button id="kl-simple-rumble-btn" type="button" class="inline-flex items-center gap-gutter-xs px-gutter-md h-8 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline hover:border-signal-teal font-label text-label-md shrink-0 whitespace-nowrap transition-colors">
            <span class="material-symbols-outlined text-[16px]" aria-hidden="true">vibration</span>
            <span>Tes Getar</span>
          </button>
        </header>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
          <button type="button" data-simple-vib="0" class="text-left p-gutter-lg rounded-md bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline hover:border-signal-teal flex flex-col gap-1 transition-colors">
            <span class="font-title text-title-sm">Mati</span>
            <span class="font-mono text-mono-sm text-signal-teal">0%</span>
            <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Tanpa getaran, baterai paling awet.</span>
          </button>
          <button type="button" data-simple-vib="35" class="text-left p-gutter-lg rounded-md bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline hover:border-signal-teal flex flex-col gap-1 transition-colors">
            <span class="font-title text-title-sm">Lembut</span>
            <span class="font-mono text-mono-sm text-signal-teal">35%</span>
            <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Getaran ringan dan nyaman.</span>
          </button>
          <button type="button" data-simple-vib="70" class="text-left p-gutter-lg rounded-md bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline hover:border-signal-teal flex flex-col gap-1 transition-colors">
            <span class="font-title text-title-sm">Standar</span>
            <span class="font-mono text-mono-sm text-signal-teal">70%</span>
            <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Seimbang seperti bawaan konsol.</span>
          </button>
          <button type="button" data-simple-vib="100" class="text-left p-gutter-lg rounded-md bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline hover:border-signal-teal flex flex-col gap-1 transition-colors">
            <span class="font-title text-title-sm">Maksimal</span>
            <span class="font-mono text-mono-sm text-signal-teal">100%</span>
            <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Tenaga getar penuh untuk efek berat.</span>
          </button>
        </div>
      </article>
      <article class="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-md p-gutter-xl flex flex-col gap-gutter-md">
        <header>
          <h2 class="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">Preset Tidur Otomatis</h2>
          <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Tentukan berapa lama controller mati otomatis saat tidak dipakai.</p>
        </header>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
          <button type="button" data-simple-sleep="5" class="text-left p-gutter-lg rounded-md bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline hover:border-signal-teal flex flex-col gap-1 transition-colors">
            <span class="font-title text-title-sm">Hemat Baterai</span>
            <span class="font-mono text-mono-sm text-signal-teal">5 menit</span>
            <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Cepat mati saat idle untuk hemat daya.</span>
          </button>
          <button type="button" data-simple-sleep="10" class="text-left p-gutter-lg rounded-md bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline hover:border-signal-teal flex flex-col gap-1 transition-colors">
            <span class="font-title text-title-sm">Seimbang</span>
            <span class="font-mono text-mono-sm text-signal-teal">10 menit</span>
            <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Durasi jeda aman untuk main santai.</span>
          </button>
          <button type="button" data-simple-sleep="20" class="text-left p-gutter-lg rounded-md bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline hover:border-signal-teal flex flex-col gap-1 transition-colors">
            <span class="font-title text-title-sm">Sesi Panjang</span>
            <span class="font-mono text-mono-sm text-signal-teal">20 menit</span>
            <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Tidak mudah putus saat jeda cutscene.</span>
          </button>
          <button type="button" data-simple-sleep="never" class="text-left p-gutter-lg rounded-md bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline hover:border-signal-teal flex flex-col gap-1 transition-colors">
            <span class="font-title text-title-sm">Selalu Aktif</span>
            <span class="font-mono text-mono-sm text-signal-teal">Tidak Pernah</span>
            <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Controller tidak pernah tidur otomatis.</span>
          </button>
        </div>
      </article>
    `);

    const lSlider = $("motor-left-slider");
    const rSlider = $("motor-right-slider");
    const sToggle = $("autosleep-toggle");
    const sSlider = $("sleep-slider");

    const highlightCard = (attr, val) => {
      document.querySelectorAll(`#kl-simple-panel [${attr}]`).forEach((b) => {
        const active = b.getAttribute(attr) === String(val);
        b.classList.toggle("border-2", active);
        b.classList.toggle("border-signal-teal", active);
        b.classList.toggle("border", !active);
        b.classList.toggle("border-light-outline", !active);
        b.classList.toggle("dark:border-dark-outline", !active);
      });
    };

    if (state.snapshot) {
      if (lSlider) lSlider.value = String(state.snapshot.motor_left_pct);
      if ($("motor-left-val")) $("motor-left-val").textContent = `${state.snapshot.motor_left_pct}%`;
      if (rSlider) rSlider.value = String(state.snapshot.motor_right_pct);
      if ($("motor-right-val")) $("motor-right-val").textContent = `${state.snapshot.motor_right_pct}%`;
      const on = state.snapshot.shutdown_minutes !== null && state.snapshot.shutdown_minutes !== undefined;
      if (sToggle) sToggle.checked = on;
      const mins = on ? state.snapshot.shutdown_minutes : 10;
      if (sSlider) sSlider.value = String(mins);
      if ($("sleep-val")) $("sleep-val").textContent = on ? `${mins} menit` : "Tidak Pernah";
      if (state.snapshot.motor_left_pct === state.snapshot.motor_right_pct) {
        highlightCard("data-simple-vib", state.snapshot.motor_left_pct);
      }
      highlightCard("data-simple-sleep", on ? mins : "never");
    }

    document.querySelectorAll("#kl-simple-panel [data-simple-vib]").forEach((btn) => {
      btn.onclick = () => {
        const v = Number(btn.dataset.simpleVib);
        if (lSlider) lSlider.value = String(v);
        if (rSlider) rSlider.value = String(v);
        if ($("motor-left-val")) $("motor-left-val").textContent = `${v}%`;
        if ($("motor-right-val")) $("motor-right-val").textContent = `${v}%`;
        highlightCard("data-simple-vib", v);
      };
    });
    document.querySelectorAll("#kl-simple-panel [data-simple-sleep]").forEach((btn) => {
      btn.onclick = () => {
        const v = btn.dataset.simpleSleep;
        if (v === "never") {
          if (sToggle) sToggle.checked = false;
          if ($("sleep-val")) $("sleep-val").textContent = "Tidak Pernah";
        } else {
          if (sToggle) sToggle.checked = true;
          if (sSlider) sSlider.value = v;
          if ($("sleep-val")) $("sleep-val").textContent = `${v} menit`;
        }
        highlightCard("data-simple-sleep", v);
      };
    });
    if ($("kl-simple-rumble-btn")) {
      $("kl-simple-rumble-btn").onclick = async () => {
        await api().test_rumble(Number(lSlider ? lSlider.value : 70), Number(rSlider ? rSlider.value : 70), 600);
      };
    }

    if (lSlider) lSlider.oninput = (e) => { if ($("motor-left-val")) $("motor-left-val").textContent = `${e.target.value}%`; };
    if (rSlider) rSlider.oninput = (e) => { if ($("motor-right-val")) $("motor-right-val").textContent = `${e.target.value}%`; };
    if ($("test-rumble-btn")) {
      $("test-rumble-btn").onclick = async () => {
        if ($("pulse-label")) $("pulse-label").textContent = "Bergetar...";
        await api().test_rumble(Number(lSlider.value), Number(rSlider.value), 600);
        setTimeout(() => { if ($("pulse-label")) $("pulse-label").textContent = "Siap"; }, 650);
      };
    }
    if (sToggle) {
      sToggle.onchange = (e) => {
        if ($("sleep-val")) $("sleep-val").textContent = e.target.checked ? `${sSlider.value} menit` : "Tidak Pernah";
      };
    }
    if (sSlider) {
      sSlider.oninput = (e) => {
        if (sToggle) sToggle.checked = true;
        if ($("sleep-val")) $("sleep-val").textContent = `${e.target.value} menit`;
      };
    }
    document.querySelectorAll("#view-mount [data-sleep]").forEach((btn) => {
      btn.onclick = () => {
        const v = btn.dataset.sleep;
        if (v === "never") {
          if (sToggle) sToggle.checked = false;
          if ($("sleep-val")) $("sleep-val").textContent = "Tidak Pernah";
        } else {
          if (sToggle) sToggle.checked = true;
          if (sSlider) sSlider.value = v;
          if ($("sleep-val")) $("sleep-val").textContent = `${v} menit`;
        }
      };
    });
    if ($("save-controller-btn")) {
      $("save-controller-btn").onclick = async () => {
        const shut = sToggle && sToggle.checked ? Number(sSlider.value) : null;
        const res = await runBleAction(
          "Menyimpan Getaran & Tidur...",
          "Sedang menulis dan memverifikasi setelan motor & auto-sleep. Mohon tunggu sebentar.",
          () => api().write_motor_and_sleep(Number(lSlider.value), Number(rSlider.value), shut)
        );
        if (!res) return;
        if (res.ok) showToast("Setelan getaran & tidur otomatis disimpan.", "success");
        else showToast(res.error || "Gagal menyimpan setelan", "error");
      };
    }
  }

  // ------------------------------------------------------------------ //
  // VIEW 6: Tombol & Makro
  // ------------------------------------------------------------------ //
  function mountRemapMacro() {
    setupConfigModeShell(`
      <article class="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-md p-gutter-xl flex flex-col gap-gutter-md">
        <header>
          <h2 class="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">Preset Tata Letak Tombol</h2>
          <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Pilih tata letak tombol populer lalu klik Simpan ke Controller.</p>
        </header>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          <button type="button" data-simple-layout="xbox" class="text-left p-gutter-lg rounded-md bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline hover:border-signal-teal flex flex-col gap-1 transition-colors">
            <span class="font-title text-title-sm">Standar Xbox</span>
            <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Semua tombol kembali ke posisi bawaan pabrik.</span>
          </button>
          <button type="button" data-simple-layout="switch" class="text-left p-gutter-lg rounded-md bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline hover:border-signal-teal flex flex-col gap-1 transition-colors">
            <span class="font-title text-title-sm">Gaya Nintendo Switch</span>
            <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Menukar posisi A dengan B, serta X dengan Y.</span>
          </button>
          <button type="button" data-simple-layout="fps-jump" class="text-left p-gutter-lg rounded-md bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline hover:border-signal-teal flex flex-col gap-1 transition-colors">
            <span class="font-title text-title-sm">FPS Bumper Jump</span>
            <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Menukar A dengan LB dan B dengan RB agar jempol tetap di stik.</span>
          </button>
          <button type="button" data-simple-layout="bump-trig" class="text-left p-gutter-lg rounded-md bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline hover:border-signal-teal flex flex-col gap-1 transition-colors">
            <span class="font-title text-title-sm">Bumper &amp; Trigger Ditukar</span>
            <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Menukar LB dengan LT dan RB dengan RT.</span>
          </button>
        </div>
      </article>
      <article class="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-md p-gutter-xl flex flex-col gap-gutter-md">
        <header class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 class="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">Preset Makro Cepat (Slot M1)</h2>
            <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Terapkan makro siap pakai ke tombol M1 dengan satu klik.</p>
          </div>
          <button id="kl-simple-macro-clear" type="button" class="inline-flex items-center gap-gutter-xs px-gutter-md h-8 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline hover:border-signal-teal font-label text-label-md shrink-0 whitespace-nowrap transition-colors">
            <span>Hapus M1</span>
          </button>
        </header>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
          <div class="p-gutter-lg rounded-md bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline flex flex-col justify-between gap-3">
            <div class="flex flex-col gap-1">
              <span class="font-title text-title-sm">Rapid Fire A</span>
              <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Tekan tombol A berulang otomatis saat M1 ditahan.</span>
            </div>
            <button type="button" data-simple-macro="A:40, WAIT:40" data-loop="80" class="w-full h-8 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md">Terapkan ke M1</button>
          </div>
          <div class="p-gutter-lg rounded-md bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline flex flex-col justify-between gap-3">
            <div class="flex flex-col gap-1">
              <span class="font-title text-title-sm">Rapid Fire RT</span>
              <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Tembak semi-otomatis cepat lewat tombol M1.</span>
            </div>
            <button type="button" data-simple-macro="RT:40, WAIT:40" data-loop="80" class="w-full h-8 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md">Terapkan ke M1</button>
          </div>
          <div class="p-gutter-lg rounded-md bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline flex flex-col justify-between gap-3">
            <div class="flex flex-col gap-1">
              <span class="font-title text-title-sm">Combo Cepat A + B</span>
              <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Urutan A lalu B otomatis dalam satu kali tekan.</span>
            </div>
            <button type="button" data-simple-macro="A:50, WAIT:30, B:50" data-loop="0" class="w-full h-8 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md">Terapkan ke M1</button>
          </div>
        </div>
      </article>
    `);

    const tabBtns = document.querySelectorAll("#view-mount [data-tab]");
    const setTabStyle = (activeTab) => {
      tabBtns.forEach((b) => {
        const active = b.dataset.tab === activeTab;
        b.classList.toggle("bg-light-primary-container", active);
        b.classList.toggle("dark:bg-dark-primary-container", active);
        b.classList.toggle("text-light-on-primary-container", active);
        b.classList.toggle("dark:text-dark-on-primary-container", active);
        b.classList.toggle("text-light-on-surface-variant", !active);
        b.classList.toggle("dark:text-dark-on-surface-variant", !active);
      });
    };
    tabBtns.forEach((btn) => {
      btn.onclick = () => {
        const isMacro = btn.dataset.tab === "makro";
        if ($("panel-ubah-tombol")) $("panel-ubah-tombol").hidden = isMacro;
        if ($("panel-makro")) $("panel-makro").hidden = !isMacro;
        setTabStyle(btn.dataset.tab);
      };
    });
    setTabStyle("ubah-tombol");

    const selects = document.querySelectorAll("#panel-ubah-tombol select[data-default]");
    const nameToCode = new Map(state.keyOptions.map((k) => [k.name, k.code]));
    const codeToName = new Map(state.keyOptions.map((k) => [k.code, k.name]));

    if (state.snapshot && state.snapshot.remappings) {
      selects.forEach((sel) => {
        const defName = sel.dataset.default;
        const srcCode = nameToCode.get(defName);
        if (srcCode !== undefined) {
          const targetCode = state.snapshot.remappings[String(srcCode)] ?? srcCode;
          const targetName = codeToName.get(targetCode);
          if (targetName) sel.value = targetName;
        }
      });
    }

    if ($("reset-default-btn")) {
      $("reset-default-btn").onclick = () => {
        selects.forEach((sel) => { sel.value = sel.dataset.default; });
      };
    }

    const applySimpleLayout = (layoutKey) => {
      const swapMaps = {
        xbox: {},
        switch: { A: "B", B: "A", X: "Y", Y: "X" },
        "fps-jump": { A: "LB", LB: "A", B: "RB", RB: "B" },
        "bump-trig": { LB: "LT", LT: "LB", RB: "RT", RT: "RB" },
      };
      const map = swapMaps[layoutKey] || {};
      selects.forEach((sel) => {
        const defName = sel.dataset.default;
        sel.value = map[defName] || defName;
      });
      document.querySelectorAll("#kl-simple-panel [data-simple-layout]").forEach((b) => {
        const active = b.dataset.simpleLayout === layoutKey;
        b.classList.toggle("border-2", active);
        b.classList.toggle("border-signal-teal", active);
        b.classList.toggle("border", !active);
        b.classList.toggle("border-light-outline", !active);
        b.classList.toggle("dark:border-dark-outline", !active);
      });
    };
    document.querySelectorAll("#kl-simple-panel [data-simple-layout]").forEach((btn) => {
      btn.onclick = () => applySimpleLayout(btn.dataset.simpleLayout);
    });
    document.querySelectorAll("#kl-simple-panel [data-simple-macro]").forEach((btn) => {
      btn.onclick = async () => {
        const seq = btn.dataset.simpleMacro || "";
        const loopMs = Number(btn.dataset.loop || 0);
        const res = await runBleAction(
          "Menyimpan Makro M1...",
          "Sedang menulis rangkaian makro ke controller. Mohon tunggu sebentar.",
          () => api().write_macro(1, seq, loopMs)
        );
        if (!res) return;
        if (res.ok) {
          if ($("kl-macro-slot") && $("kl-macro-slot").value === "1") {
            if ($("kl-macro-seq")) $("kl-macro-seq").value = seq;
            if ($("kl-macro-loop")) $("kl-macro-loop").value = String(loopMs);
          }
          showToast("Makro M1 tersimpan.", "success");
        } else {
          showToast(res.error || "Gagal menyimpan makro", "error");
        }
      };
    });
    if ($("kl-simple-macro-clear")) {
      $("kl-simple-macro-clear").onclick = async () => {
        const res = await runBleAction(
          "Menghapus Makro M1...",
          "Sedang menghapus slot makro di controller. Mohon tunggu sebentar.",
          () => api().clear_macro(1)
        );
        if (!res) return;
        if (res.ok) {
          if ($("kl-macro-slot") && $("kl-macro-slot").value === "1" && $("kl-macro-seq")) {
            $("kl-macro-seq").value = "";
          }
          showToast("Makro M1 dihapus.", "success");
        } else {
          showToast(res.error || "Gagal menghapus makro", "error");
        }
      };
    }
    if ($("save-controller-btn")) {
      $("save-controller-btn").onclick = async () => {
        const changes = {};
        selects.forEach((sel) => {
          const srcCode = nameToCode.get(sel.dataset.default);
          const dstCode = nameToCode.get(sel.value);
          if (srcCode !== undefined && dstCode !== undefined) {
            changes[String(srcCode)] = dstCode;
          }
        });
        const res = await runBleAction(
          "Menyimpan Pemetaan Tombol...",
          "Sedang menulis pemetaan tombol ke controller. Mohon tunggu sebentar.",
          () => api().write_remappings(changes)
        );
        if (!res) return;
        if (res.ok) showToast("Pemetaan tombol disimpan ke controller.", "success");
        else showToast(res.error || "Gagal menyimpan pemetaan tombol", "error");
      };
    }

    // Replace template macro card with live functional Macro Editor
    const macroPanel = $("panel-makro");
    if (macroPanel) {
      macroPanel.innerHTML = `
        <article class="col-span-12 p-gutter-xl rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline flex flex-col gap-gutter-lg">
          <header class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 class="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">Editor Rangkaian Makro</h2>
              <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Susun urutan tombol dan jeda waktu (ms) untuk setiap slot makro controller.</p>
            </div>
          </header>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
            <div class="flex flex-col gap-1">
              <label class="font-label text-label-md">Slot Makro</label>
              <select id="kl-macro-slot" class="h-9 px-3 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline font-mono text-mono-md">
                <option value="1">Slot M1</option>
                <option value="2">Slot M2</option>
              </select>
            </div>
            <div class="flex flex-col gap-1">
              <label class="font-label text-label-md">Jeda Loop (ms, 0 = sekali)</label>
              <input id="kl-macro-loop" type="number" min="0" max="60000" value="0" class="h-9 px-3 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline font-mono text-mono-md" />
            </div>
          </div>
          <div class="flex flex-col gap-1">
            <label class="font-label text-label-md">Urutan Makro (contoh: A:50, WAIT:30, B+X:80)</label>
            <input id="kl-macro-seq" type="text" placeholder="A:50, WAIT:40, B:50" class="h-9 px-3 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline font-mono text-mono-md" />
          </div>
          <div class="flex justify-end gap-2">
            <button id="kl-macro-clear" type="button" class="px-4 h-9 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline font-label text-label-md">Hapus</button>
            <button id="kl-macro-save" type="button" class="px-4 h-9 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md">Simpan Makro</button>
          </div>
        </article>`;
      const syncSlot = () => {
        const slot = $("kl-macro-slot").value;
        const m = state.snapshot && state.snapshot.macros && state.snapshot.macros[slot];
        $("kl-macro-seq").value = m ? m.sequence : "";
        $("kl-macro-loop").value = m ? String(m.loop_ms || 0) : "0";
      };
      syncSlot();
      $("kl-macro-slot").onchange = syncSlot;
      $("kl-macro-save").onclick = async () => {
        const slot = Number($("kl-macro-slot").value);
        const res = await runBleAction(
          `Menyimpan Makro M${slot}...`,
          "Sedang menulis rangkaian makro ke controller. Mohon tunggu sebentar.",
          () => api().write_macro(slot, $("kl-macro-seq").value, Number($("kl-macro-loop").value || 0))
        );
        if (!res) return;
        if (res.ok) showToast(`Makro M${slot} tersimpan.`, "success");
        else showToast(res.error || "Gagal menyimpan makro", "error");
      };
      $("kl-macro-clear").onclick = async () => {
        const slot = Number($("kl-macro-slot").value);
        const res = await runBleAction(
          `Menghapus Makro M${slot}...`,
          "Sedang menghapus slot makro di controller. Mohon tunggu sebentar.",
          () => api().clear_macro(slot)
        );
        if (!res) return;
        if (res.ok) { $("kl-macro-seq").value = ""; showToast(`Makro M${slot} dihapus.`, "success"); }
        else showToast(res.error || "Gagal menghapus makro", "error");
      };
    }
  }

  // ------------------------------------------------------------------ //
  // VIEW 7: Profil & Cadangan
  // ------------------------------------------------------------------ //
  function mountProfiles() {
    if ($("save-profile-form")) {
      $("save-profile-form").onsubmit = async (e) => {
        e.preventDefault();
        const name = $("profile-name-input").value.trim();
        const res = await api().save_current_profile(name, "");
        if (!res.ok) { showToast(res.error || "Gagal menyimpan profil", "error"); return; }
        $("profile-name-input").value = "";
        const listRes = await api().list_all_profiles();
        if (listRes.ok) { state.profiles = listRes.profiles; state.backups = listRes.backups; }
        renderProfilesLists();
        showToast("Profil berhasil disimpan.", "success");
      };
    }
    if ($("import-json-btn")) {
      $("import-json-btn").onclick = async () => {
        const res = await api().import_profile_dialog();
        if (res.ok && !res.cancelled) {
          const listRes = await api().list_all_profiles();
          if (listRes.ok) { state.profiles = listRes.profiles; renderProfilesLists(); }
          showToast("Profil berhasil diimpor.", "success");
        } else if (!res.ok) showToast(res.error || "Gagal mengimpor profil", "error");
      };
    }
    if ($("factory-reset-btn")) {
      $("factory-reset-btn").onclick = async () => {
        const ok = await showConfirm("Reset Pabrik Controller", "Semua pengaturan di dalam controller akan dikembalikan ke bawaan pabrik. Lanjutkan?");
        if (!ok) return;
        const res = await runBleAction(
          "Mereset Controller ke Pabrik...",
          "Mohon tunggu, sedang mengembalikan setelan bawaan pabrik.",
          () => api().factory_reset_controller()
        );
        if (!res) return;
        if (res.ok) showToast("Controller berhasil di-reset ke setelan pabrik.", "success");
        else showToast(res.error || "Gagal melakukan factory reset", "error");
      };
    }
    renderProfilesLists();
  }

  function renderProfilesLists() {
    const pList = $("profiles-list");
    if ($("profile-count-badge")) $("profile-count-badge").textContent = tr(`${state.profiles.length} profil`);
    if (pList) {
      pList.innerHTML = "";
      if (!state.profiles.length) {
        pList.innerHTML = `<div class="p-gutter-md rounded bg-light-surface-container-high dark:bg-dark-surface-container-high font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">${tr("Belum ada profil tersimpan.")}</div>`;
      } else {
        state.profiles.forEach((p) => {
          const row = document.createElement("div");
          row.className = "p-gutter-md rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline flex flex-wrap items-center justify-between gap-gutter-md";
          row.innerHTML = `
            <div class="flex flex-col">
              <span class="font-title text-title-md">${escHtml(p.profile_name)}</span>
              <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">${escHtml(p.description || p.filename)}</span>
            </div>
            <div class="flex items-center gap-gutter-xs">
              <button type="button" data-prof-apply="${escHtml(p.path)}" class="px-3 h-8 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md">${tr("Terapkan")}</button>
              <button type="button" data-prof-export="${escHtml(p.path)}" class="px-3 h-8 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline font-label text-label-md">${tr("Ekspor")}</button>
              <button type="button" data-prof-del="${escHtml(p.path)}" class="px-3 h-8 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline font-label text-label-md text-light-error dark:text-dark-error">${tr("Hapus")}</button>
            </div>`;
          pList.appendChild(row);
        });
      }
    }

    const backupHeading = $("auto-backup-heading");
    if (backupHeading) {
      const card = backupHeading.closest("article");
      const listContainer = card && card.querySelector(".flex.flex-col.gap-gutter-sm");
      if (listContainer) {
        listContainer.innerHTML = "";
        if (!state.backups.length) {
          listContainer.innerHTML = `<div class="p-gutter-md rounded bg-light-surface-container-high dark:bg-dark-surface-container-high font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">${tr("Cadangan otomatis dibuat sebelum perubahan pertama ditulis ke controller.")}</div>`;
        } else {
          state.backups.slice(0, 6).forEach((b) => {
            const row = document.createElement("div");
            row.className = "p-gutter-md rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline flex items-center justify-between gap-gutter-md";
            row.innerHTML = `
              <span class="font-mono text-mono-sm">${escHtml(b.filename)}</span>
              <button type="button" data-prof-apply="${escHtml(b.path)}" class="px-3 h-8 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline font-label text-label-md hover:border-signal-teal">${tr("Pulihkan")}</button>`;
            listContainer.appendChild(row);
          });
        }
      }
    }
  }

  // ------------------------------------------------------------------ //
  // VIEW 8: Setelan & Perangkat
  // ------------------------------------------------------------------ //
  function syncSettingsPreferencesUI() {
    document.querySelectorAll("#view-mount [data-theme-choice]").forEach((btn) => {
      const active = btn.dataset.themeChoice === state.settings.theme;
      btn.classList.toggle("bg-light-primary-container", active);
      btn.classList.toggle("dark:bg-dark-primary-container", active);
      btn.classList.toggle("text-light-on-primary-container", active);
      btn.classList.toggle("dark:text-dark-on-primary-container", active);
    });
    document.querySelectorAll("#view-mount .lang-seg-btn").forEach((btn, idx) => {
      const lang = idx === 0 ? "id" : "en";
      const active = lang === state.settings.language;
      btn.classList.toggle("bg-light-primary-container", active);
      btn.classList.toggle("dark:bg-dark-primary-container", active);
      btn.classList.toggle("text-light-on-primary-container", active);
      btn.classList.toggle("dark:text-dark-on-primary-container", active);
    });
    const hzKeys = ["auto", "60", "120"];
    document.querySelectorAll("#view-mount .hz-seg-btn").forEach((btn, idx) => {
      const active = hzKeys[idx] === state.settings.refresh_mode;
      btn.classList.toggle("bg-light-primary-container", active);
      btn.classList.toggle("dark:bg-dark-primary-container", active);
      btn.classList.toggle("text-light-on-primary-container", active);
      btn.classList.toggle("dark:text-dark-on-primary-container", active);
    });
  }

  function mountSettings() {
    const scanBtn = $("scan-device-btn");
    if (scanBtn && !$("read-settings-btn")) {
      const actionsWrap = document.createElement("div");
      actionsWrap.className = "flex items-center gap-gutter-sm shrink-0";
      scanBtn.parentNode.insertBefore(actionsWrap, scanBtn);
      actionsWrap.appendChild(scanBtn);
      actionsWrap.insertAdjacentHTML(
        "beforeend",
        `<button id="read-settings-btn" type="button" class="inline-flex items-center justify-center gap-gutter-sm px-gutter-md h-9 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md transition-colors duration-state-change hover:opacity-90 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal-teal disabled:opacity-50 shrink-0">
          <span id="read-settings-icon" class="material-symbols-outlined text-[16px]" aria-hidden="true">sync</span>
          <span id="read-settings-label">Baca Perangkat</span>
        </button>`
      );
      if ($("read-settings-btn")) {
        $("read-settings-btn").onclick = () => handleReadController();
      }
    }
    const deviceCard = scanBtn && (scanBtn.closest("section") || scanBtn.closest("article"));
    if (deviceCard) {
      // Populate device list with live state
      const listWrap = deviceCard.querySelector(".flex.flex-col.gap-gutter-sm");
      if (listWrap) {
        listWrap.id = "kl-devices-list";
        if (state.snapshot) {
          listWrap.innerHTML = `
            <div class="p-3 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-emerald-verified/50 flex items-center justify-between gap-2">
              <div class="flex flex-col">
                <span class="font-title text-title-md">${state.snapshot.device_name}</span>
                <span class="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">${state.snapshot.address}</span>
              </div>
              <span class="px-2.5 py-1 rounded-sm bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container font-label text-label-md">Terbaca</span>
            </div>`;
        } else {
          listWrap.innerHTML = `<div class="p-3 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Belum ada perangkat dipindai. Klik "Cari Controller" untuk memulai.</div>`;
        }
      }

      // Populate hardware info with live state
      const hwVals = deviceCard.querySelectorAll(".grid.grid-cols-3 .font-mono");
      if (hwVals.length >= 3) {
        hwVals[0].textContent = state.snapshot ? (state.snapshot.product_name || state.snapshot.device_name || "-") : "-";
        hwVals[1].textContent = state.snapshot ? (state.snapshot.firmware || "-") : "-";
        hwVals[2].textContent = state.live.connected ? "XInput" : "-";
      }
    }

    if (scanBtn) {
      scanBtn.onclick = async () => {
        const list = $("kl-devices-list");
        if (list) list.innerHTML = `<div class="p-3 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high font-body text-body-sm">Mencari controller...</div>`;
        const res = await api().scan_devices(5.0);
        if (!res.ok) { showToast(res.error || "Gagal mencari controller", "error"); return; }
        if (!list) return;
        list.innerHTML = "";
        if (!res.devices.length) {
          list.innerHTML = `<div class="p-3 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high font-body text-body-sm">Tidak ada controller KeyLinker terdeteksi.</div>`;
          return;
        }
        res.devices.forEach((d) => {
          const row = document.createElement("div");
          row.className = "p-3 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline flex items-center justify-between gap-2";
          row.innerHTML = `
            <div class="flex flex-col">
              <span class="font-title text-title-md">${escHtml(d.name)}</span>
              <span class="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">${escHtml(d.address)}${d.rssi !== null ? ` (${escHtml(d.rssi)} dBm)` : ""}</span>
            </div>
            <button type="button" class="px-3 h-8 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md">Pilih &amp; Baca</button>`;
          row.querySelector("button").onclick = () => handleReadController(d.address, d.name);
          list.appendChild(row);
        });
        applyDomTranslation(list);
      };
    }

    document.querySelectorAll("#view-mount [data-theme-choice]").forEach((btn) => {
      btn.onclick = async () => {
        applyTheme(btn.dataset.themeChoice);
        await api().update_settings({ theme: btn.dataset.themeChoice });
      };
    });
    document.querySelectorAll("#view-mount .lang-seg-btn").forEach((btn, idx) => {
      btn.onclick = async () => {
        const lang = idx === 0 ? "id" : "en";
        applyLanguage(lang);
        await api().update_settings({ language: lang });
      };
    });
    const hzGroup = document.querySelector("#view-mount .hz-seg-btn")?.parentElement?.parentElement;
    if (hzGroup) hzGroup.remove();

    const viewMain = document.querySelector("#view-mount main");
    if (viewMain && !$("padn1ty-about-card")) {
      const info = state.appInfo || {};
      const ver = info.version || "1.0.0";
      viewMain.insertAdjacentHTML(
        "beforeend",
        `
        <section id="padn1ty-about-card" class="rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline p-gutter-lg flex flex-col gap-gutter-md">
          <div class="flex flex-wrap items-center justify-between gap-gutter-md">
            <div class="flex items-center gap-gutter-md min-w-0">
              <img src="icon.png" alt="Padn1ty" class="w-10 h-10 rounded-md shrink-0 select-none" />
              <div class="flex flex-col min-w-0">
                <div class="flex items-center gap-gutter-sm flex-wrap">
                  <span class="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">Padn1ty</span>
                  <span class="px-2 py-0.5 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-mono text-mono-sm">v${ver}</span>
                </div>
                <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Utilitas kalibrasi &amp; konfigurasi independen untuk gamepad chip KeyLinker / ZhiXu.</p>
              </div>
            </div>
            <div class="flex flex-wrap items-center gap-gutter-sm shrink-0">
              <button id="check-update-btn" type="button" class="inline-flex items-center justify-center gap-gutter-sm px-gutter-md h-9 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface font-label text-label-md hover:border-light-primary dark:hover:border-dark-primary transition-colors duration-state-change">
                <span class="material-symbols-outlined text-[16px]" aria-hidden="true">update</span>
                <span>Cek Update</span>
              </button>
              <button id="report-bug-btn" type="button" class="inline-flex items-center justify-center gap-gutter-sm px-gutter-md h-9 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface font-label text-label-md hover:border-light-primary dark:hover:border-dark-primary transition-colors duration-state-change">
                <span class="material-symbols-outlined text-[16px]" aria-hidden="true">bug_report</span>
                <span>Laporkan Bug</span>
              </button>
              <button id="open-release-btn" type="button" class="hidden inline-flex items-center justify-center gap-gutter-sm px-gutter-md h-9 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md hover:opacity-90 transition-colors duration-state-change">
                <span class="material-symbols-outlined text-[16px]" aria-hidden="true">download</span>
                <span>Unduh Versi Baru</span>
              </button>
            </div>
          </div>
          <p id="update-status-text" class="hidden font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"></p>
          <p class="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Copyright (c) 2026 aVan1ty. Licensed under GNU GPLv3.</p>
        </section>`
      );

      let latestReleaseUrl = info.releases_url || "https://github.com/aVan1ty/Padn1ty/releases";
      const checkBtn = $("check-update-btn");
      const reportBtn = $("report-bug-btn");
      const dlBtn = $("open-release-btn");
      const statusTxt = $("update-status-text");

      if (checkBtn) {
        checkBtn.onclick = async () => {
          checkBtn.disabled = true;
          if (statusTxt) {
            statusTxt.classList.remove("hidden", "text-emerald-verified", "text-amber-warning", "text-dark-error", "text-light-error");
            statusTxt.textContent = tr("Memeriksa pembaruan di GitHub...");
          }
          try {
            const res = await api().check_for_updates();
            if (!res || !res.ok) {
              const errMsg = (res && res.error) || tr("Tidak dapat menghubungi GitHub. Periksa koneksi internet Anda.");
              if (statusTxt) {
                statusTxt.classList.add("text-amber-warning");
                statusTxt.textContent = errMsg;
              }
              showToast(errMsg, "error");
              return;
            }
            if (res.has_update) {
              latestReleaseUrl = res.release_url || latestReleaseUrl;
              if (dlBtn) dlBtn.classList.remove("hidden");
              if (statusTxt) {
                statusTxt.classList.add("text-emerald-verified");
                statusTxt.textContent = state.settings.language === "en"
                  ? `Update available: ${res.latest} (current v${res.current}).`
                  : `Tersedia versi baru: ${res.latest} (saat ini v${res.current}).`;
              }
            } else {
              if (dlBtn) dlBtn.classList.add("hidden");
              if (statusTxt) {
                statusTxt.classList.add("text-emerald-verified");
                statusTxt.textContent = state.settings.language === "en"
                  ? `Padn1ty v${res.current} is already the latest version.`
                  : `Padn1ty v${res.current} sudah versi terbaru.`;
              }
            }
          } finally {
            checkBtn.disabled = false;
          }
        };
      }
      if (reportBtn) {
        reportBtn.onclick = async () => {
          const url = info.issues_url || "https://github.com/aVan1ty/Padn1ty/issues";
          const res = await api().open_external_url(url);
          if (res && !res.ok) showToast(res.error || "Gagal membuka tautan", "error");
        };
      }
      if (dlBtn) {
        dlBtn.onclick = async () => {
          const res = await api().open_external_url(latestReleaseUrl);
          if (res && !res.ok) showToast(res.error || "Gagal membuka tautan", "error");
        };
      }
    }
    syncSettingsPreferencesUI();
    applyDomTranslation($("view-mount"));
  }

  // ------------------------------------------------------------------ //
  // Global Shell Actions & Render Loop
  // ------------------------------------------------------------------ //
  async function handleReadController(address = "", advName = "") {
    if (state.busyBle) return;
    state.busyBle = true;
    const btn = $("read-settings-btn");
    const icon = $("read-settings-icon");
    const lbl = $("read-settings-label");
    if (btn) btn.disabled = true;
    if (icon) icon.classList.add("kl-spin");
    if (lbl) lbl.textContent = tr("Membaca...");
    try {
      const res = await api().read_controller(address, advName);
      if (!res.ok) {
        showToast(res.error || "Gagal membaca controller", "error");
      } else {
        hydrateLocalFromSnapshot(res.snapshot);
        const listRes = await api().list_all_profiles();
        if (listRes.ok) { state.profiles = listRes.profiles; state.backups = listRes.backups; }
        showToast(`Setelan ${res.snapshot.device_name} berhasil dibaca.`, "success");
      }
    } finally {
      state.busyBle = false;
      if (btn) btn.disabled = false;
      if (icon) icon.classList.remove("kl-spin");
      if (lbl) lbl.textContent = tr("Baca Perangkat");
    }
  }

  function wireShellEvents() {
    if ($("collapse-btn")) {
      $("collapse-btn").onclick = () => $("sidebar").classList.toggle("collapsed");
    }
    document.querySelectorAll(".nav-link").forEach((link) => {
      link.onclick = (e) => {
        e.preventDefault();
        setRoute(link.dataset.route);
      };
    });
    if ($("theme-toggle")) {
      $("theme-toggle").onclick = async () => {
        const next = state.settings.theme === "dark" ? "light" : "dark";
        applyTheme(next);
        await api().update_settings({ theme: next });
      };
    }
    if ($("lang-toggle")) {
      $("lang-toggle").onclick = async () => {
        const next = state.settings.language === "id" ? "en" : "id";
        applyLanguage(next);
        await api().update_settings({ language: next });
      };
    }
    if ($("read-settings-btn")) {
      $("read-settings-btn").onclick = () => handleReadController();
    }

    document.addEventListener("click", async (e) => {
      const applyPath = e.target.closest("[data-prof-apply]")?.dataset.profApply;
      if (applyPath) {
        const res = await runBleAction(
          "Menerapkan Profil ke Controller...",
          "Sedang menulis seluruh setelan profil dan memverifikasi. Mohon tunggu sebentar.",
          () => api().apply_saved_profile(applyPath)
        );
        if (!res) return;
        if (res.ok) { hydrateLocalFromSnapshot(res.snapshot); showToast("Profil diterapkan ke controller.", "success"); }
        else showToast(res.error || "Gagal menerapkan profil", "error");
        return;
      }
      const expPath = e.target.closest("[data-prof-export]")?.dataset.profExport;
      if (expPath) {
        const res = await api().export_profile_dialog(expPath);
        if (res.ok && !res.cancelled) showToast("Profil berhasil diekspor.", "success");
        else if (!res.ok) showToast(res.error || "Gagal mengekspor profil", "error");
        return;
      }
      const delPath = e.target.closest("[data-prof-del]")?.dataset.profDel;
      if (delPath) {
        const ok = await showConfirm("Hapus Profil", "Yakin ingin menghapus file profil ini?");
        if (!ok) return;
        const res = await api().delete_saved_profile(delPath);
        if (res.ok) {
          const listRes = await api().list_all_profiles();
          if (listRes.ok) { state.profiles = listRes.profiles; renderProfilesLists(); }
          showToast("Profil dihapus.", "success");
        } else showToast(res.error || "Gagal menghapus profil", "error");
      }
    });
  }

  let pollingInFlight = false;

  function startRenderLoop() {
    const loop = async () => {
      requestAnimationFrame(loop);
      if (!pollingInFlight && api()) {
        pollingInFlight = true;
        try {
          state.live = await api().get_live_state();
          updateStatusPill();
          if (state.route === "tes-controller") renderMonitorLive();
          else if (state.route === "kalibrasi-stik") await tickStickCalibration();
          else if (state.route === "kalibrasi-trigger") await tickTriggerCalibration();
        } catch (_err) {
          // Ignore transient shutdown errors
        } finally {
          pollingInFlight = false;
        }
      }
    };
    requestAnimationFrame(loop);
  }

  async function initApp() {
    wireShellEvents();
    const init = await api().get_init_state();
    if (init && init.ok) {
      state.settings = init.settings;
      state.profiles = init.profiles || [];
      state.backups = init.backups || [];
      state.keyOptions = init.key_options || [];
      state.curvePresets = init.curve_presets || {};
      if (init.app_info) state.appInfo = init.app_info;
      $("sidebar-slot-badge").textContent = `Controller ${(state.settings.xinput_slot || 0) + 1}`;
      applyTheme(state.settings.theme);
      applyLanguage(state.settings.language);
      hydrateLocalFromSnapshot(init.snapshot);
    }
    setRoute("tes-controller");
    startRenderLoop();
  }

  if (window.pywebview && window.pywebview.api) initApp();
  else window.addEventListener("pywebviewready", initApp, { once: true });
})();
