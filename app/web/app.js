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
    controllerMode: null,
    route: "tes-controller",
    settings: {
      theme: "dark",
      language: "id",
      refresh_mode: "auto",
      config_mode: "simple",
      last_ble_address: "",
      last_ble_name: "",
      xinput_slot: 0,
      last_controller_type: "",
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
      battery_level: "unknown",
      battery_pct: -1,
      bt_radio: "unknown",
      lx: 0, ly: 0, rx: 0, ry: 0, lt: 0, rt: 0,
      pressed: [],
      left_stats: { max_left: 0, max_right: 0, max_up: 0, max_down: 0, circularity_error_pct: 0, resting_jitter: 0, sector_max: [] },
      right_stats: { max_left: 0, max_right: 0, max_up: 0, max_down: 0, circularity_error_pct: 0, resting_jitter: 0, sector_max: [] },
    },
    ds4Config: {
      left_inner_deadzone: 0.05,
      left_outer_deadzone: 0.98,
      right_inner_deadzone: 0.05,
      right_outer_deadzone: 0.98,
      stick_curve: "linear",
      invert_lx: false,
      invert_ly: false,
      invert_rx: false,
      invert_ry: false,
      trigger_deadzone: 0.02,
      lightbar_hex: "#00439C",
      lightbar_brightness: 100,
      rumble_left_pct: 80,
      rumble_right_pct: 80,
      xinput_bridge_enabled: true,
      touchpad_mouse_enabled: false,
      touchpad_sensitivity: 1.2,
      touchpad_tap_click: true,
      touchpad_scroll_enabled: true,
      gyro_enabled: false,
      gyro_mode: "mouse",
      gyro_sensitivity: 1.0,
      gyro_activation: "l2",
      gyro_bias_x: 0,
      gyro_bias_y: 0,
      gyro_bias_z: 0,
      gyro_deadband: 35,
      gyro_pitch_offset: 0,
      gyro_roll_offset: 0,
      button_remaps: {},
      macros: [],
      rumble_passthrough_enabled: true,
      lightbar_mode: "static",
      lightbar_low_battery_flash: true,
      shortcuts_enabled: true,
      hair_trigger_enabled: false,
      hair_trigger_threshold: 0.15,
      turbo_enabled: false,
      turbo_buttons: [],
      turbo_rate_hz: 12,
      auto_profile_enabled: false,
      auto_profile_rules: [],
      auto_profile_default: "",
    },
    lastShortcutSeq: null,
    ds4Profiles: [],
    ds4StickCal: null,
    ds4TrigCal: null,
    ds4InfiniteRumble: false,
    ds4Live: {
      connected: false,
      connection_type: "none",
      battery_pct: 0,
      charging: false,
      vigembus_available: false,
      xinput_bridge_active: false,
      lx: 0, ly: 0, rx: 0, ry: 0, lt: 0, rt: 0,
      buttons: {},
      left_stats: { max_left: 0, max_right: 0, max_up: 0, max_down: 0, circularity_error_pct: 0, resting_jitter: 0, sector_max: [] },
      right_stats: { max_left: 0, max_right: 0, max_up: 0, max_down: 0, circularity_error_pct: 0, resting_jitter: 0, sector_max: [] },
    },
    ds4TestedButtons: new Set(),
    ds4TestedX360Buttons: new Set(),
    ds4VisMode: "x360",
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
    else if (state.route === "ds4-monitor") renderDs4MonitorLive();
    else if (state.route === "ds4-touchpad") renderDs4TouchpadLive();
    else if (state.route === "ds4-gyro") renderDs4GyroLive();
    else if (state.route === "kalibrasi-stik") renderStickCalUI();
    else if (state.route === "kalibrasi-trigger") renderTrigCalUI();
    else if (state.route === "setelan") syncSettingsPreferencesUI();
  }

  function formatKeylinkerBattery(level, isEn) {
    if (level === "full") return isEn ? "Full" : "Penuh";
    if (level === "medium") return isEn ? "Medium" : "Sedang";
    if (level === "low") return isEn ? "Low" : "Rendah";
    if (level === "empty") return isEn ? "Empty" : "Kosong";
    if (level === "wired") return isEn ? "Wired / 2.4G" : "Kabel / 2.4G";
    return "";
  }

  function updateStatusPill() {
    const dot = $("status-dot");
    const txt = $("status-text");
    if (!dot || !txt) return;
    const isEn = state.settings.language === "en";
    if (state.controllerMode === "ds4") {
      const l = state.ds4Live;
      if (l.connected) {
        dot.className = "w-2 h-2 rounded-full bg-emerald-verified shrink-0";
        const via = l.connection_type === "bluetooth" ? "BT" : l.connection_type === "usb" ? "USB" : "";
        const bat = typeof l.battery_pct === "number" && l.battery_pct >= 0 ? `${l.battery_pct}%` : "";
        const meta = [via, bat].filter(Boolean).join(" | ");
        txt.textContent = meta ? `DS4 (${meta})` : isEn ? "DS4: Connected" : "DS4: Terhubung";
      } else {
        dot.className = "w-2 h-2 rounded-full bg-light-on-surface-variant dark:bg-dark-on-surface-variant shrink-0";
        txt.textContent = isEn ? "DS4: Not detected" : "DS4: Belum terdeteksi";
      }
      return;
    }
    const devName = state.snapshot ? state.snapshot.device_name : "";
    if (state.live.connected) {
      dot.className = "w-2 h-2 rounded-full bg-emerald-verified shrink-0";
      const via =
        state.live.transport === "bluetooth"
          ? "BT"
          : state.live.transport === "usb_dongle"
          ? "USB / 2.4G"
          : "";
      const battText = formatKeylinkerBattery(state.live.battery_level, isEn);
      const showBatt = battText && state.live.battery_level !== "wired";
      const meta = [via, showBatt ? battText : ""].filter(Boolean).join(" | ");
      if (devName) {
        txt.textContent = meta ? `${devName} (${meta})` : `${devName} (${isEn ? "Connected" : "Terhubung"})`;
      } else if (meta) {
        txt.textContent = isEn ? `Controller: Connected (${meta})` : `Controller: Terhubung (${meta})`;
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
    if (state.ds4InfiniteRumble && route !== state.route) {
      state.ds4InfiniteRumble = false;
      if (api() && api().set_ds4_rumble_continuous) api().set_ds4_rumble_continuous(false, 0, 0);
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
    else if (route === "ds4-monitor") mountDs4Monitor();
    else if (route === "ds4-cal-stick") mountDs4StickCal();
    else if (route === "ds4-cal-trigger") mountDs4TrigCal();
    else if (route === "ds4-sticks") mountDs4Sticks();
    else if (route === "ds4-touchpad") mountDs4Touchpad();
    else if (route === "ds4-gyro") mountDs4Gyro();
    else if (route === "ds4-remap") mountDs4Remap();
    else if (route === "ds4-lightbar") mountDs4Lightbar();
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

  function renderMonitorBatteryBadge(l) {
    const sel = $("slot-selector");
    if (!sel || !sel.parentElement) return;
    let badge = $("kl-battery-badge");
    if (!badge) {
      badge = document.createElement("span");
      badge.id = "kl-battery-badge";
      badge.className = "ds4-badge font-mono tabular-nums";
      badge.style.display = "none";
      badge.innerHTML =
        '<svg width="18" height="12" viewBox="0 0 22 12" aria-hidden="true" style="display:inline-block;flex-shrink:0;">' +
        '<rect x="1" y="1.5" width="17" height="9" rx="2" fill="none" stroke="currentColor" stroke-width="1.5" />' +
        '<rect x="19" y="4" width="2" height="4" rx="1" fill="currentColor" />' +
        '<rect id="kl-battery-fill" x="3" y="3.5" width="0" height="5" rx="1" fill="#10b981" />' +
        '</svg><span id="kl-battery-text">-</span>';
      sel.parentElement.appendChild(badge);
    }
    const isEn = state.settings.language === "en";
    const lvl = l.battery_level || "unknown";
    const label = formatKeylinkerBattery(lvl, isEn);
    if (!l.connected || !label) {
      badge.style.display = "none";
      return;
    }
    badge.style.display = "inline-flex";
    const txt = $("kl-battery-text");
    const fill = $("kl-battery-fill");
    if (txt) txt.textContent = label;
    if (fill) {
      const pct = lvl === "wired" ? 100 : Math.max(0, Math.min(100, Number(l.battery_pct || 0)));
      fill.setAttribute("width", ((pct / 100) * 13).toFixed(1));
      fill.setAttribute(
        "fill",
        lvl === "wired"
          ? "#38bdf8"
          : lvl === "empty" || lvl === "low"
          ? "#ef4444"
          : lvl === "medium"
          ? "#f59e0b"
          : "#10b981"
      );
    }
  }

  function renderMonitorLive() {
    syncSlotSelectorOptions();
    const l = state.live;
    renderMonitorBatteryBadge(l);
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
    selects.forEach((sel) => {
      sel.dataset.prevVal = sel.value;
      sel.onchange = () => {
        const prevVal = sel.dataset.prevVal || sel.dataset.default;
        const newVal = sel.value;
        if (newVal !== prevVal) {
          const conflict = Array.from(selects).find((other) => other !== sel && other.value === newVal);
          if (conflict) {
            conflict.value = prevVal;
            conflict.dataset.prevVal = prevVal;
          }
          sel.dataset.prevVal = newVal;
        }
      };
    });

    if ($("reset-default-btn")) {
      $("reset-default-btn").onclick = () => {
        selects.forEach((sel) => {
          sel.value = sel.dataset.default;
          sel.dataset.prevVal = sel.value;
        });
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
        sel.dataset.prevVal = sel.value;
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
    const isDs4 = state.controllerMode === "ds4";
    if (isDs4) {
      const headerWrap = document.querySelector("#view-mount main > div:first-child");
      const headerTitle = headerWrap && headerWrap.querySelector("h1");
      const headerDesc = headerWrap && headerWrap.querySelector("p");
      if (headerTitle) headerTitle.textContent = tr("Profil DualShock 4");
      if (headerDesc) headerDesc.textContent = tr("Simpan konfigurasi DualShock 4 sebagai profil siap pakai, ekspor ke JSON, atau ganti cepat saat bermain.");
      const saveDesc = $("save-profile-heading")?.parentElement?.querySelector("p");
      if (saveDesc) saveDesc.textContent = tr("Beri nama profil untuk menyimpan setelan stik, trigger, tombol, makro, lightbar, touchpad, dan gyroscope DualShock 4 saat ini.");
    }
    const backupHeading = $("auto-backup-heading");
    const backupCard = backupHeading ? backupHeading.closest("article") : null;
    if (backupCard) backupCard.hidden = isDs4;

    const resetBtn = $("factory-reset-btn");
    if (resetBtn) {
      const resetCard = resetBtn.closest("article") || resetBtn.closest("section");
      const resetTitle = resetCard && resetCard.querySelector("h2, h3");
      const resetDesc = resetCard && resetCard.querySelector("p");
      if (isDs4) {
        if (resetTitle) resetTitle.textContent = tr("Reset Setelan DS4 ke Default");
        if (resetDesc) resetDesc.textContent = tr("Kembalikan deadzone, kurva, remap tombol, makro, lightbar, touchpad, dan gyroscope DS4 ke bawaan.");
        resetBtn.textContent = tr("Reset Default DS4");
      }
    }

    if ($("save-profile-form")) {
      $("save-profile-form").onsubmit = async (e) => {
        e.preventDefault();
        const name = $("profile-name-input").value.trim();
        if (isDs4) {
          const res = await api().save_ds4_profile(name, "");
          if (!res || !res.ok) { showToast((res && res.error) || "Gagal menyimpan profil DS4", "error"); return; }
          $("profile-name-input").value = "";
          const listRes = await api().list_ds4_profiles();
          if (listRes && listRes.ok) state.ds4Profiles = listRes.profiles || [];
          renderProfilesLists();
          showToast("Profil DS4 berhasil disimpan.", "success");
          return;
        }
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
        if (isDs4) {
          const res = await api().import_ds4_profile_dialog();
          if (res && res.ok && !res.cancelled) {
            const listRes = await api().list_ds4_profiles();
            if (listRes && listRes.ok) { state.ds4Profiles = listRes.profiles || []; renderProfilesLists(); }
            showToast("Profil DS4 berhasil diimpor.", "success");
          } else if (res && !res.ok) showToast(res.error || "Gagal mengimpor profil DS4", "error");
          return;
        }
        const res = await api().import_profile_dialog();
        if (res.ok && !res.cancelled) {
          const listRes = await api().list_all_profiles();
          if (listRes.ok) { state.profiles = listRes.profiles; renderProfilesLists(); }
          showToast("Profil berhasil diimpor.", "success");
        } else if (!res.ok) showToast(res.error || "Gagal mengimpor profil", "error");
      };
    }
    if (resetBtn) {
      resetBtn.onclick = async () => {
        if (isDs4) {
          const ok = await showConfirm("Reset Setelan DS4 ke Default", "Semua setelan DS4 (deadzone, remap, makro, lightbar, touchpad, gyro) akan dikembalikan ke default. Lanjutkan?");
          if (!ok) return;
          const res = await api().reset_ds4_config_defaults();
          if (res && res.ok) {
            state.ds4Config = { ...state.ds4Config, ...(res.config || {}) };
            showToast("Setelan DS4 berhasil direset ke default.", "success");
          } else showToast((res && res.error) || "Gagal mereset setelan DS4", "error");
          return;
        }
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
    if (isDs4 && api() && api().list_ds4_profiles) {
      api().list_ds4_profiles().then((res) => {
        if (res && res.ok) {
          state.ds4Profiles = res.profiles || [];
          if (state.route === "profil") {
            renderProfilesLists();
            renderDs4AutoProfileCard();
          }
        }
      }).catch(() => {});
    }
    if (isDs4) renderDs4AutoProfileCard();
    else if ($("ds4-autoprofile-card")) $("ds4-autoprofile-card").remove();
    renderProfilesLists();
  }

  function renderDs4AutoProfileCard() {
    const pList = $("profiles-list");
    const hostCard = pList ? (pList.closest("article") || pList.closest("section")) : null;
    if (!hostCard || !hostCard.parentNode) return;

    let card = $("ds4-autoprofile-card");
    if (!card) {
      card = document.createElement("article");
      card.id = "ds4-autoprofile-card";
      card.className = "ds4-card";
      card.innerHTML = `
        <div class="ds4-card-head">
          <div>
            <div class="ds4-title-row">
              <h2 class="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">Auto-Switch Profil per Game</h2>
              <span class="ds4-badge ds4-badge-warn font-mono">BETA / Uji Coba</span>
              <span class="ds4-shortcut-hint"><span>Shortcut:</span> <kbd class="ds4-kbd">L1</kbd> / <kbd class="ds4-kbd">R1</kbd> + <kbd class="ds4-kbd">PS</kbd></span>
            </div>
            <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Fitur uji coba (Beta): otomatis mengganti profil DS4 saat jendela game (.exe) yang cocok sedang aktif di layar.</p>
          </div>
          <label class="inline-flex items-center gap-gutter-sm cursor-pointer">
            <span class="kl-switch" aria-label="Auto-Switch Profil per Game">
              <input id="ds4-ap-enabled-toggle" type="checkbox" />
              <span class="kl-switch-track"></span>
              <span class="kl-switch-thumb"></span>
            </span>
            <span id="ds4-ap-enabled-state" class="font-label text-label-md">Nonaktif</span>
          </label>
        </div>
        <div class="flex flex-wrap items-center justify-between gap-gutter-sm">
          <div class="flex items-center gap-gutter-sm flex-wrap">
            <label for="ds4-ap-default-select" class="font-label text-label-md">Profil Bawaan (Saat Keluar Game)</label>
            <select id="ds4-ap-default-select" class="h-9 px-3 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline font-mono text-mono-sm"></select>
          </div>
          <span id="ds4-ap-status-badge" class="ds4-badge font-mono tabular-nums">-</span>
        </div>
        <div id="ds4-ap-rules-list" class="flex flex-col gap-gutter-xs"></div>
        <div class="ds4-divider flex flex-col gap-gutter-xs">
          <div class="ds4-ap-add-row">
            <input id="ds4-ap-exe-input" type="text" placeholder="Contoh: eldenring.exe" class="h-9 px-3 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline font-mono text-mono-sm" />
            <select id="ds4-ap-exe-select" class="h-9 px-3 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline font-mono text-mono-sm">
              <option value="">Pilih app berjalan...</option>
            </select>
            <button id="ds4-ap-scan-btn" type="button" class="ds4-btn-secondary">Scan App</button>
            <select id="ds4-ap-profile-select" class="h-9 px-3 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline font-mono text-mono-sm"></select>
            <button id="ds4-ap-add-btn" type="button" class="ds4-btn-primary">Tambah Aturan</button>
          </div>
        </div>`;
      hostCard.parentNode.insertBefore(card, hostCard.nextSibling);
    }

    const enToggle = $("ds4-ap-enabled-toggle");
    const enState = $("ds4-ap-enabled-state");
    const defSel = $("ds4-ap-default-select");
    const profSel = $("ds4-ap-profile-select");
    const rulesList = $("ds4-ap-rules-list");
    const exeInput = $("ds4-ap-exe-input");
    const exeSelect = $("ds4-ap-exe-select");
    const statusBadge = $("ds4-ap-status-badge");

    const profNames = (state.ds4Profiles || []).map((p) => String(p.profile_name || "")).filter(Boolean);
    if (defSel) {
      const curDef = String(state.ds4Config.auto_profile_default || "");
      defSel.innerHTML = `<option value="">${escHtml(tr("(Tetap)"))}</option>` +
        profNames.map((n) => `<option value="${escHtml(n)}">${escHtml(n)}</option>`).join("");
      defSel.value = profNames.includes(curDef) ? curDef : "";
      defSel.onchange = async (e) => {
        const val = String(e.target.value || "");
        const res = await api().update_ds4_config({ auto_profile_default: val });
        if (res && res.ok) state.ds4Config = { ...state.ds4Config, ...(res.config || {}) };
      };
    }
    if (profSel) {
      profSel.innerHTML = profNames.length
        ? profNames.map((n) => `<option value="${escHtml(n)}">${escHtml(n)}</option>`).join("")
        : `<option value="">-</option>`;
    }

    const enabled = Boolean(state.ds4Config.auto_profile_enabled);
    if (enToggle) {
      enToggle.checked = enabled;
      enToggle.onchange = async (e) => {
        const want = Boolean(e.target.checked);
        const res = await api().update_ds4_config({ auto_profile_enabled: want });
        if (res && res.ok) {
          state.ds4Config = { ...state.ds4Config, ...(res.config || {}) };
          if (enState) enState.textContent = tr(want ? "Aktif" : "Nonaktif");
        }
      };
    }
    if (enState) enState.textContent = tr(enabled ? "Aktif" : "Nonaktif");

    const renderRules = () => {
      if (!rulesList) return;
      const rules = Array.isArray(state.ds4Config.auto_profile_rules) ? state.ds4Config.auto_profile_rules : [];
      if (!rules.length) {
        rulesList.innerHTML = `<div class="p-3 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">${escHtml(tr("Belum ada aturan auto-switch."))}</div>`;
        return;
      }
      rulesList.innerHTML = rules.map((r, idx) => `
        <div class="ds4-ap-rule">
          <div class="flex flex-wrap items-center gap-gutter-sm">
            <span class="font-mono text-mono-sm text-signal-teal">${escHtml(r.exe || "")}</span>
            <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">-&gt;</span>
            <span class="font-label text-label-md">${escHtml(r.profile || "")}</span>
          </div>
          <button type="button" data-ds4-ap-del="${idx}" class="ds4-btn-secondary">${escHtml(tr("Hapus"))}</button>
        </div>`).join("");
      rulesList.querySelectorAll("[data-ds4-ap-del]").forEach((btn) => {
        btn.onclick = async () => {
          const idx = Number(btn.dataset.ds4ApDel);
          const nextRules = (Array.isArray(state.ds4Config.auto_profile_rules) ? state.ds4Config.auto_profile_rules : [])
            .filter((_r, i) => i !== idx);
          const res = await api().update_ds4_config({ auto_profile_rules: nextRules });
          if (res && res.ok) {
            state.ds4Config = { ...state.ds4Config, ...(res.config || {}) };
            renderRules();
            showToast("Aturan auto-switch dihapus.", "success");
          }
        };
      });
    };
    renderRules();

    if (exeSelect) {
      exeSelect.onchange = () => {
        if (exeSelect.value && exeInput) exeInput.value = exeSelect.value;
      };
    }

    const scanBtn = $("ds4-ap-scan-btn");
    if (scanBtn) {
      scanBtn.onclick = async () => {
        if (!api() || !api().list_running_apps) return;
        const res = await api().list_running_apps();
        if (!res || !res.ok || !exeSelect) return;
        const apps = Array.isArray(res.apps) ? res.apps : [];
        exeSelect.innerHTML = `<option value="">${escHtml(tr("Pilih app berjalan..."))}</option>` +
          apps.map((a) => `<option value="${escHtml(a)}">${escHtml(a)}</option>`).join("");
      };
    }

    const addBtn = $("ds4-ap-add-btn");
    if (addBtn) {
      addBtn.onclick = async () => {
        const exe = String(exeInput ? exeInput.value : "").trim();
        const profile = String(profSel ? profSel.value : "").trim();
        if (!exe || !profile) {
          showToast("Masukkan nama file .exe dan pilih profil terlebih dahulu.", "error");
          return;
        }
        const cur = Array.isArray(state.ds4Config.auto_profile_rules) ? state.ds4Config.auto_profile_rules : [];
        const nextRules = [...cur.filter((r) => String(r.exe || "").toLowerCase() !== exe.toLowerCase()), { exe, profile }];
        const res = await api().update_ds4_config({ auto_profile_rules: nextRules });
        if (res && res.ok) {
          state.ds4Config = { ...state.ds4Config, ...(res.config || {}) };
          if (exeInput) exeInput.value = "";
          renderRules();
          showToast("Aturan auto-switch disimpan.", "success");
        }
      };
    }

    if (statusBadge && api() && api().get_ds4_status) {
      api().get_ds4_status().then((st) => {
        if (!st || !st.ok) return;
        const fg = st.foreground_exe ? String(st.foreground_exe) : "";
        const ap = st.active_auto_profile ? String(st.active_auto_profile) : "";
        if (ap) {
          statusBadge.className = "ds4-badge ds4-badge-ok font-mono tabular-nums";
          statusBadge.textContent = `${ap}${fg ? ` (${fg})` : ""}`;
        } else if (fg) {
          statusBadge.className = "ds4-badge font-mono tabular-nums";
          statusBadge.textContent = fg;
        } else {
          statusBadge.className = "ds4-badge font-mono tabular-nums";
          statusBadge.textContent = "-";
        }
      }).catch(() => {});
    }
    applyDomTranslation(card);
  }

  function renderProfilesLists() {
    const isDs4 = state.controllerMode === "ds4";
    const items = isDs4 ? state.ds4Profiles : state.profiles;
    const applyAttr = isDs4 ? "data-ds4-prof-apply" : "data-prof-apply";
    const exportAttr = isDs4 ? "data-ds4-prof-export" : "data-prof-export";
    const delAttr = isDs4 ? "data-ds4-prof-del" : "data-prof-del";
    const pList = $("profiles-list");
    if ($("profile-count-badge")) $("profile-count-badge").textContent = tr(`${items.length} profil`);
    if (pList) {
      pList.innerHTML = "";
      if (!items.length) {
        pList.innerHTML = `<div class="p-gutter-md rounded bg-light-surface-container-high dark:bg-dark-surface-container-high font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">${tr("Belum ada profil tersimpan.")}</div>`;
      } else {
        items.forEach((p) => {
          const row = document.createElement("div");
          row.className = "p-gutter-md rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline flex flex-wrap items-center justify-between gap-gutter-md";
          row.innerHTML = `
            <div class="flex flex-col">
              <span class="font-title text-title-md">${escHtml(p.profile_name)}</span>
              <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">${escHtml(p.description || p.filename)}</span>
            </div>
            <div class="flex items-center gap-gutter-xs">
              <button type="button" ${applyAttr}="${escHtml(p.path)}" class="px-3 h-8 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md">${tr("Terapkan")}</button>
              <button type="button" ${exportAttr}="${escHtml(p.path)}" class="px-3 h-8 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline font-label text-label-md">${tr("Ekspor")}</button>
              <button type="button" ${delAttr}="${escHtml(p.path)}" class="px-3 h-8 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline font-label text-label-md text-light-error dark:text-dark-error">${tr("Hapus")}</button>
            </div>`;
          pList.appendChild(row);
        });
      }
    }

    if (isDs4) return;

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

  function renderDs4SettingsLive(force = false) {
    if (state.controllerMode !== "ds4" || state.route !== "setelan") return;
    const scanBtn = $("scan-device-btn");
    const deviceCard = scanBtn && (scanBtn.closest("section") || scanBtn.closest("article"));
    if (!deviceCard) return;
    deviceCard.hidden = false;

    const l = state.ds4Live || {};
    const isConnected = Boolean(l.connected);
    const heading = $("device-card-heading");
    if (heading) heading.textContent = tr("Perangkat DualShock 4");
    const subtitle = heading?.parentElement?.querySelector("p");
    if (subtitle) subtitle.textContent = tr("Status koneksi, baterai, dan perangkat DualShock 4 yang aktif.");

    const readBtn = $("read-settings-btn");
    const actionsWrap = readBtn ? readBtn.parentElement : (scanBtn ? scanBtn.parentElement : null);
    if (scanBtn) scanBtn.hidden = true;
    if (readBtn) readBtn.hidden = true;

    let statusBadge = $("ds4-settings-status-badge");
    if (!statusBadge && actionsWrap) {
      statusBadge = document.createElement("span");
      statusBadge.id = "ds4-settings-status-badge";
      statusBadge.className = "ds4-badge";
      actionsWrap.appendChild(statusBadge);
    }
    if (statusBadge) {
      statusBadge.className = isConnected ? "ds4-badge ds4-badge-ok" : "ds4-badge";
      statusBadge.textContent = tr(isConnected ? "Terhubung" : "Offline");
    }

    const hwBoxes = deviceCard.querySelectorAll(".grid.grid-cols-3 > div");
    if (hwBoxes.length >= 3) {
      const lbl0 = hwBoxes[0].querySelector(".font-label");
      const val0 = hwBoxes[0].querySelector(".font-mono");
      if (lbl0) lbl0.textContent = tr("Koneksi");
      if (val0) val0.textContent = isConnected ? (l.connection_type === "usb" ? "USB" : "Bluetooth") : "-";

      const lbl1 = hwBoxes[1].querySelector(".font-label");
      const val1 = hwBoxes[1].querySelector(".font-mono");
      if (lbl1) lbl1.textContent = tr("Baterai");
      if (val1) {
        val1.textContent = isConnected && typeof l.battery_pct === "number" && l.battery_pct >= 0
          ? `${l.battery_pct}%${l.charging ? ` (${tr("Cas")})` : ""}`
          : "-";
      }

      const lbl2 = hwBoxes[2].querySelector(".font-label");
      const val2 = hwBoxes[2].querySelector(".font-mono");
      if (lbl2) lbl2.textContent = tr("Virtual Xbox 360");
      if (val2) {
        val2.textContent = l.xinput_bridge_active
          ? tr("Aktif")
          : (l.vigembus_available ? tr("Nonaktif") : tr("ViGEmBus Belum Ada"));
      }
    }

    const listWrap = $("kl-devices-list") || deviceCard.querySelector(".flex.flex-col.gap-gutter-sm");
    if (!listWrap) return;
    listWrap.id = "kl-devices-list";

    const devs = Array.isArray(l.devices) && l.devices.length
      ? l.devices
      : (isConnected ? [{ id: l.selected_device_id || "ds4-0", name: "Sony DualShock 4", connection_type: l.connection_type || "bluetooth" }] : []);
    const devsKey = JSON.stringify({
      c: isConnected,
      t: l.connection_type || "",
      s: l.selected_device_id || "",
      d: devs.map((x) => `${x.id}:${x.connection_type}:${x.name || ""}`),
    });
    if (!force && listWrap.dataset.ds4RenderKey === devsKey) return;
    listWrap.dataset.ds4RenderKey = devsKey;

    if (!isConnected) {
      listWrap.innerHTML = `<div class="p-3 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">${escHtml(tr("DualShock 4 belum terdeteksi. Hubungkan controller via kabel USB atau Bluetooth Windows."))}</div>`;
      return;
    }

    listWrap.innerHTML = devs.map((d) => {
      const via = d.connection_type === "usb" ? "USB" : "Bluetooth";
      const isSelected = !l.selected_device_id || d.id === l.selected_device_id || devs.length === 1;
      const borderCls = isSelected ? "border-emerald-verified/50" : "border-light-outline dark:border-dark-outline";
      const actionHtml = devs.length > 1 && !isSelected
        ? `<button type="button" data-ds4-settings-select="${escHtml(d.id)}" class="px-3 h-8 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md shrink-0">${escHtml(tr("Pilih"))}</button>`
        : `<span class="px-2.5 py-1 rounded-sm bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container font-label text-label-md shrink-0">${escHtml(tr(isSelected ? "Aktif" : "Terhubung"))}</span>`;
      return `
        <div class="p-3 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border ${borderCls} flex items-center justify-between gap-2">
          <div class="flex flex-col min-w-0">
            <span class="font-title text-title-md">${escHtml(d.name || "Sony DualShock 4")}</span>
            <span class="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">${escHtml(via)}</span>
          </div>
          ${actionHtml}
        </div>`;
    }).join("");

    listWrap.querySelectorAll("[data-ds4-settings-select]").forEach((btn) => {
      btn.onclick = async () => {
        if (api() && api().select_ds4_device) {
          await api().select_ds4_device(btn.dataset.ds4SettingsSelect);
          renderDs4SettingsLive(true);
        }
      };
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
      deviceCard.hidden = false;
      const listWrap = deviceCard.querySelector(".flex.flex-col.gap-gutter-sm");
      if (state.controllerMode === "ds4") {
        if (listWrap) listWrap.id = "kl-devices-list";
        renderDs4SettingsLive(true);
      } else {
        if (scanBtn) scanBtn.hidden = false;
        const readBtn = $("read-settings-btn");
        if (readBtn) readBtn.hidden = false;
        const ds4Badge = $("ds4-settings-status-badge");
        if (ds4Badge) ds4Badge.remove();
        // Populate device list with live state
        if (listWrap) {
          listWrap.id = "kl-devices-list";
          delete listWrap.dataset.ds4RenderKey;
          if (state.snapshot) {
            listWrap.innerHTML = `
              <div class="p-3 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-emerald-verified/50 flex items-center justify-between gap-2">
                <div class="flex flex-col">
                  <span class="font-title text-title-md">${escHtml(state.snapshot.device_name)}</span>
                  <span class="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">${escHtml(state.snapshot.address)}</span>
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
    if (viewMain && !$("padn1ty-tray-card")) {
      const trayHtml = `
        <section id="padn1ty-tray-card" class="rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline p-gutter-lg flex items-center justify-between gap-gutter-md">
          <div class="flex flex-col gap-gutter-xs min-w-0">
            <span class="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">Perkecil ke System Tray saat ditutup</span>
            <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Saat tombol tutup (X) ditekan, tampilkan pilihan untuk memperkecil ke System Tray atau keluar sepenuhnya.</p>
          </div>
          <label class="kl-switch" aria-label="Perkecil ke System Tray saat ditutup">
            <input id="settings-tray-toggle" type="checkbox" ${state.settings.minimize_to_tray ? "checked" : ""} />
            <span class="kl-switch-track"></span>
            <span class="kl-switch-thumb"></span>
          </label>
        </section>`;
      const aboutEl = $("padn1ty-about-card");
      if (aboutEl) aboutEl.insertAdjacentHTML("beforebegin", trayHtml);
      else viewMain.insertAdjacentHTML("beforeend", trayHtml);
      if ($("settings-tray-toggle")) {
        $("settings-tray-toggle").onchange = async (e) => {
          const val = Boolean(e.target.checked);
          state.settings.minimize_to_tray = val;
          await api().update_settings({ minimize_to_tray: val });
        };
      }
    }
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
                <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Utilitas kalibrasi &amp; konfigurasi independen untuk controller KeyLinker / ZhiXu dan Sony DualShock 4.</p>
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
  // Controller Selector Gate & DualShock 4 Views
  // ------------------------------------------------------------------ //
  const DS4_BTN_LIST = [
    "cross", "circle", "square", "triangle",
    "l1", "r1", "l2_btn", "r2_btn",
    "l3", "r3", "share", "options", "ps", "touchpad",
    "dpad_up", "dpad_down", "dpad_left", "dpad_right",
  ];

  function applyControllerModeUI(mode) {
    state.controllerMode = mode;
    document.querySelectorAll("[data-mode-only]").forEach((el) => {
      el.hidden = el.dataset.modeOnly !== mode;
    });
    updateStatusPill();
  }

  let gateDetectTimer = null;
  let gateDetectInFlight = false;

  async function refreshGateDetection(quiet = false) {
    if (gateDetectInFlight) return;
    const bannerTxt = $("gate-detect-banner-text");
    const klBadge = $("gate-badge-keylinker");
    const ds4Badge = $("gate-badge-ds4");
    const klLine = $("gate-detect-keylinker");
    const ds4Line = $("gate-detect-ds4");
    const klCard = document.querySelector('[data-select-mode="keylinker"]');
    const ds4Card = document.querySelector('[data-select-mode="ds4"]');
    if (!api() || !api().detect_connected_controllers) return;
    gateDetectInFlight = true;
    if (!quiet && bannerTxt) bannerTxt.textContent = tr("Mendeteksi controller yang terhubung...");
    try {
      const res = await api().detect_connected_controllers();
      if (!res || !res.ok) return;
      const rec = res.recommended;
      const xiCount = Number(res.physical_xinput_count || 0);
      const ds4Count = Number(res.ds4_count || 0);

      if (klCard) klCard.classList.toggle("is-recommended", rec === "keylinker" || rec === "both");
      if (ds4Card) ds4Card.classList.toggle("is-recommended", rec === "ds4" || rec === "both");

      if (klBadge) {
        if (rec === "keylinker" || rec === "both") {
          klBadge.hidden = false;
          klBadge.textContent = tr(rec === "keylinker" ? "Direkomendasikan" : "Terdeteksi");
        } else {
          klBadge.hidden = true;
        }
      }
      if (ds4Badge) {
        if (rec === "ds4" || rec === "both") {
          ds4Badge.hidden = false;
          ds4Badge.textContent = tr(rec === "ds4" ? "Direkomendasikan" : "Terdeteksi");
        } else {
          ds4Badge.hidden = true;
        }
      }

      if (klLine) {
        klLine.textContent = xiCount > 0
          ? (state.settings.language === "en" ? `${xiCount} XInput controller(s) detected` : `${xiCount} controller XInput terdeteksi`)
          : tr("Belum terdeteksi");
      }
      if (ds4Line) {
        if (ds4Count > 0) {
          const first = res.ds4_devices && res.ds4_devices[0];
          const via = first ? (first.connection_type === "usb" ? "USB" : "BT") : "";
          ds4Line.textContent = state.settings.language === "en"
            ? `${ds4Count} DualShock 4 detected${via ? ` (${via})` : ""}`
            : `${ds4Count} DualShock 4 terdeteksi${via ? ` (${via})` : ""}`;
        } else {
          ds4Line.textContent = tr("Belum terdeteksi");
        }
      }

      if (bannerTxt) {
        if (rec === "ds4") bannerTxt.textContent = tr("DualShock 4 terdeteksi. Rekomendasi: pilih DualShock 4.");
        else if (rec === "keylinker") bannerTxt.textContent = tr("Controller XInput terdeteksi. Rekomendasi: pilih ZhiXu / KeyLinker.");
        else if (rec === "both") bannerTxt.textContent = tr("Keduanya terdeteksi (XInput & DualShock 4). Pilih controller yang ingin diatur.");
        else bannerTxt.textContent = tr("Belum ada controller terdeteksi. Hubungkan controller, deteksi berjalan otomatis.");
      }
    } catch (_err) {
      if (bannerTxt) bannerTxt.textContent = tr("Gagal mendeteksi controller.");
    } finally {
      gateDetectInFlight = false;
    }
  }

  function startGateAutoDetect() {
    stopGateAutoDetect();
    gateDetectTimer = setInterval(() => {
      const g = $("controller-gate");
      if (g && !g.hidden) {
        refreshGateDetection(true);
      }
    }, 2000);
  }

  function stopGateAutoDetect() {
    if (gateDetectTimer !== null) {
      clearInterval(gateDetectTimer);
      gateDetectTimer = null;
    }
  }

  function stopAllRumbleAndCals() {
    if (state.infiniteRumble) {
      state.infiniteRumble = false;
      if (api() && api().set_rumble_continuous) api().set_rumble_continuous(false);
    }
    if (state.ds4InfiniteRumble) {
      state.ds4InfiniteRumble = false;
      if (api() && api().set_ds4_rumble_continuous) api().set_ds4_rumble_continuous(false, 0, 0);
    }
    state.stickCal = null;
    state.trigCal = null;
    state.ds4StickCal = null;
    state.ds4TrigCal = null;
  }

  function openControllerGate() {
    stopAllRumbleAndCals();
    const gate = $("controller-gate");
    if (gate) {
      gate.hidden = false;
      applyDomTranslation(gate);
    }
    refreshGateDetection(false);
    startGateAutoDetect();
  }

  async function selectControllerMode(mode) {
    stopGateAutoDetect();
    stopAllRumbleAndCals();
    const targetMode = mode === "ds4" ? "ds4" : "keylinker";
    if (api() && api().select_controller_mode) {
      try {
        const res = await api().select_controller_mode(targetMode);
        if (res && res.ok === false) {
          showToast(res.error || "Gagal mengganti mode controller.", "error");
          return;
        }
      } catch (_err) {
        showToast("Gagal menghubungi backend controller.", "error");
        return;
      }
    }
    applyControllerModeUI(targetMode);
    const gate = $("controller-gate");
    if (gate) gate.hidden = true;

    if (targetMode === "ds4") {
      if (api() && api().get_ds4_config) {
        try {
          const cfgRes = await api().get_ds4_config();
          const c = cfgRes && (cfgRes.config || (cfgRes.ok !== false ? cfgRes : null));
          if (c && typeof c === "object") {
            state.ds4Config = { ...state.ds4Config, ...c };
          }
        } catch (_err) {
          // Keep defaults on error
        }
      }
      if (api() && api().list_ds4_profiles) {
        try {
          const pRes = await api().list_ds4_profiles();
          if (pRes && pRes.ok) state.ds4Profiles = pRes.profiles || [];
        } catch (_err) {
          state.ds4Profiles = [];
        }
      }
      setRoute("ds4-monitor");
    } else {
      setRoute("tes-controller");
    }
  }

  function updateDs4StickSvg(prefix, x, y, sectorMax) {
    const cx = 90, cy = 90, rad = 78;
    const sx = cx + Math.max(-1.05, Math.min(1.05, x)) * rad;
    const sy = cy - Math.max(-1.05, Math.min(1.05, y)) * rad;
    const line = $(`${prefix}-line`);
    const dot = $(`${prefix}-dot`);
    if (line) {
      line.setAttribute("x2", sx.toFixed(1));
      line.setAttribute("y2", sy.toFixed(1));
    }
    if (dot) {
      dot.setAttribute("cx", sx.toFixed(1));
      dot.setAttribute("cy", sy.toFixed(1));
    }
    const poly = $(`${prefix}-poly`);
    if (poly && Array.isArray(sectorMax) && sectorMax.length === 36) {
      const pts = [];
      for (let i = 0; i < 36; i++) {
        const ang = ((i + 0.5) / 36) * Math.PI * 2;
        const r = Math.min(1.05, sectorMax[i] || 0) * rad;
        pts.push(`${(cx + Math.cos(ang) * r).toFixed(1)},${(cy - Math.sin(ang) * r).toFixed(1)}`);
      }
      poly.setAttribute("points", pts.join(" "));
    } else if (poly) {
      poly.setAttribute("points", "");
    }
  }

  const DS4_X360_BTN_LIST = [
    "A", "B", "X", "Y", "LB", "RB", "LT", "RT",
    "BACK", "START", "L3", "R3", "GUIDE",
    "DPAD_UP", "DPAD_DOWN", "DPAD_LEFT", "DPAD_RIGHT",
  ];

  function applyDs4VisModeUI() {
    const mode = state.ds4VisMode || "x360";
    const ds4Pane = $("ds4-vis-ds4-pane");
    const x360Pane = $("ds4-vis-x360-pane");
    const stage = $("ds4-vis-stage");
    const ds4Cap = $("ds4-vis-ds4-caption");
    const x360Cap = $("ds4-vis-x360-caption");
    const titleEl = $("ds4-vis-card-title");

    if (ds4Pane) ds4Pane.hidden = mode === "x360";
    if (x360Pane) x360Pane.hidden = mode === "ds4";
    if (stage) stage.classList.toggle("ds4-grid-2", mode === "both");
    if (ds4Cap) ds4Cap.hidden = mode !== "both";
    if (x360Cap) x360Cap.hidden = mode !== "both";
    if (titleEl) {
      titleEl.textContent = tr(
        mode === "ds4"
          ? "Trigger & Tombol PlayStation"
          : mode === "both"
          ? "Perbandingan Input DS4 & Output Xbox 360"
          : "Visualisasi Output Xbox 360"
      );
    }
    document.querySelectorAll("#ds4-vis-toggle [data-ds4-vis]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.ds4Vis === mode);
    });
  }

  function wireDs4ConfigModeToggle(toggleId, simplePanelId, advancePanelId) {
    const applyMode = () => {
      const mode = getConfigMode();
      const isSimple = mode === "simple";
      if ($(simplePanelId)) $(simplePanelId).hidden = !isSimple;
      if ($(advancePanelId)) $(advancePanelId).hidden = isSimple;
      document.querySelectorAll(`#${toggleId} [data-ds4-config-mode]`).forEach((btn) => {
        const active = btn.dataset.ds4ConfigMode === mode;
        btn.className = active
          ? "px-3 h-8 rounded-sm font-label text-label-md whitespace-nowrap transition-colors bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container"
          : "px-3 h-8 rounded-sm font-label text-label-md whitespace-nowrap transition-colors text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface";
      });
    };
    document.querySelectorAll(`#${toggleId} [data-ds4-config-mode]`).forEach((btn) => {
      btn.onclick = async () => {
        const nextMode = btn.dataset.ds4ConfigMode === "advance" ? "advance" : "simple";
        state.settings.config_mode = nextMode;
        applyMode();
        applyDomTranslation($("view-mount"));
        if (api() && api().update_settings) await api().update_settings({ config_mode: nextMode });
      };
    });
    applyMode();
  }

  function mountDs4Monitor() {
    const resetBtn = $("ds4-reset-btn");
    if (resetBtn) {
      resetBtn.onclick = async () => {
        state.ds4TestedButtons.clear();
        state.ds4TestedX360Buttons.clear();
        if (api() && api().reset_ds4_stats) await api().reset_ds4_stats();
        renderDs4MonitorLive();
      };
    }
    const getTestRumblePct = () => [
      Number(state.ds4Config.rumble_left_pct ?? 80) || 80,
      Number(state.ds4Config.rumble_right_pct ?? 80) || 80,
    ];
    const syncDs4MonitorRumbleBtn = () => {
      const infBtn = $("ds4-monitor-rumble-inf-btn");
      const infLbl = $("ds4-monitor-rumble-inf-label");
      if (!infBtn) return;
      const on = Boolean(state.ds4InfiniteRumble);
      infBtn.classList.toggle("active", on);
      if (infLbl) infLbl.textContent = tr(on ? "Hentikan Getar" : "Getar Terus");
    };
    const rumble1sBtn = $("ds4-monitor-rumble-1s-btn");
    if (rumble1sBtn) {
      rumble1sBtn.onclick = async () => {
        if (!state.ds4Live.connected) {
          showToast(tr("Hubungkan DualShock 4 terlebih dahulu untuk mengetes getaran."), "error");
          return;
        }
        if (state.ds4InfiniteRumble) {
          state.ds4InfiniteRumble = false;
          syncDs4MonitorRumbleBtn();
          if (api() && api().set_ds4_rumble_continuous) await api().set_ds4_rumble_continuous(false, 0, 0);
        }
        const [lPct, rPct] = getTestRumblePct();
        if (api() && api().test_ds4_rumble) {
          await api().test_ds4_rumble(lPct, rPct, 1000);
          rumble1sBtn.classList.add("active");
          setTimeout(() => rumble1sBtn.classList.remove("active"), 1000);
        }
      };
    }
    const rumbleInfBtn = $("ds4-monitor-rumble-inf-btn");
    if (rumbleInfBtn) {
      rumbleInfBtn.onclick = async () => {
        if (!state.ds4Live.connected && !state.ds4InfiniteRumble) {
          showToast(tr("Hubungkan DualShock 4 terlebih dahulu untuk mengetes getaran."), "error");
          return;
        }
        const [lPct, rPct] = getTestRumblePct();
        state.ds4InfiniteRumble = !state.ds4InfiniteRumble;
        syncDs4MonitorRumbleBtn();
        if (api() && api().set_ds4_rumble_continuous) {
          await api().set_ds4_rumble_continuous(state.ds4InfiniteRumble, lPct, rPct);
        }
      };
    }
    syncDs4MonitorRumbleBtn();
    document.querySelectorAll("#ds4-vis-toggle [data-ds4-vis]").forEach((btn) => {
      btn.onclick = () => {
        state.ds4VisMode = btn.dataset.ds4Vis || "x360";
        applyDs4VisModeUI();
        renderDs4MonitorLive();
      };
    });
    applyDs4VisModeUI();
    const bridgeToggle = $("ds4-xinput-toggle");
    if (bridgeToggle) {
      bridgeToggle.checked = Boolean(state.ds4Config.xinput_bridge_enabled);
      bridgeToggle.onchange = async (e) => {
        const want = Boolean(e.target.checked);
        if (api() && api().toggle_ds4_xinput_bridge) {
          const res = await api().toggle_ds4_xinput_bridge(want);
          if (res && !res.ok) {
            e.target.checked = Boolean(res.xinput_bridge_active);
            showToast(res.error || "ViGEmBus belum tersedia.", "error");
            return;
          }
          state.ds4Config.xinput_bridge_enabled = want;
          if (res) {
            state.ds4Live.xinput_bridge_active = Boolean(res.xinput_bridge_active);
            state.ds4Live.vigembus_available = Boolean(res.vigembus_available);
          }
          renderDs4MonitorLive();
        }
      };
    }
    const svgLb = $("ds4-svg-lightbar");
    if (svgLb && state.ds4Config.lightbar_hex) {
      svgLb.setAttribute("fill", state.ds4Config.lightbar_hex);
    }
    renderDs4MonitorLive();
  }

  function renderDs4MonitorLive() {
    const l = state.ds4Live;
    const isEn = state.settings.language === "en";
    const fmt = (n) => (n >= 0 ? "+" : "") + Number(n || 0).toFixed(2);

    const connBadge = $("ds4-conn-badge");
    if (connBadge) {
      if (l.connected) {
        const via = l.connection_type === "bluetooth" ? "Bluetooth" : l.connection_type === "usb" ? "USB" : (isEn ? "Connected" : "Terhubung");
        connBadge.className = "ds4-badge ds4-badge-ok";
        connBadge.innerHTML = `<span class="w-2 h-2 rounded-full bg-emerald-verified" aria-hidden="true"></span><span>${escHtml(via)}</span>`;
      } else {
        connBadge.className = "ds4-badge";
        connBadge.innerHTML = `<span class="w-2 h-2 rounded-full bg-light-on-surface-variant dark:bg-dark-on-surface-variant" aria-hidden="true"></span><span>${escHtml(isEn ? "Offline" : "Offline")}</span>`;
      }
    }

    const batTxt = $("ds4-battery-text");
    const batFill = $("ds4-battery-fill");
    const batBolt = $("ds4-battery-bolt");
    if (l.connected && typeof l.battery_pct === "number" && l.battery_pct >= 0) {
      const pct = Math.max(0, Math.min(100, l.battery_pct));
      if (batTxt) batTxt.textContent = `${pct}%${l.charging ? (isEn ? " (Charging)" : " (Cas)") : ""}`;
      if (batFill) {
        batFill.setAttribute("width", ((pct / 100) * 13).toFixed(1));
        batFill.setAttribute("fill", l.charging ? "#38bdf8" : pct <= 20 ? "#ef4444" : pct <= 45 ? "#f59e0b" : "#10b981");
      }
      if (batBolt) batBolt.style.display = l.charging ? "inline" : "none";
    } else {
      if (batTxt) batTxt.textContent = "-";
      if (batFill) batFill.setAttribute("width", "0");
      if (batBolt) batBolt.style.display = "none";
    }

    const vigemBadge = $("ds4-vigem-badge");
    if (vigemBadge) {
      if (l.vigembus_available) {
        vigemBadge.className = "ds4-badge ds4-badge-ok";
        vigemBadge.textContent = isEn ? "ViGEmBus Ready" : "ViGEmBus Siap";
      } else {
        vigemBadge.className = "ds4-badge ds4-badge-warn";
        vigemBadge.textContent = isEn ? "ViGEmBus Missing" : "ViGEmBus Belum Ada";
      }
    }

    const bridgeToggle = $("ds4-xinput-toggle");
    if (bridgeToggle && document.activeElement !== bridgeToggle) {
      bridgeToggle.checked = Boolean(l.xinput_bridge_active);
    }
    const bridgeTxt = $("ds4-bridge-state-text");
    if (bridgeTxt) {
      bridgeTxt.textContent = l.xinput_bridge_active ? (isEn ? "Active" : "Aktif") : (isEn ? "Inactive" : "Nonaktif");
    }

    const devSel = $("ds4-device-selector");
    if (devSel) {
      const devs = Array.isArray(l.devices) ? l.devices : [];
      if (devs.length > 1) {
        const key = devs.map((d) => `${d.id}:${d.connection_type}`).join("|");
        if (devSel.dataset.devsKey !== key) {
          devSel.dataset.devsKey = key;
          devSel.innerHTML = devs.map((d, i) => {
            const via = d.connection_type === "usb" ? "USB" : "BT";
            return `<option value="${escHtml(d.id)}">DS4 #${i + 1} (${escHtml(via)})</option>`;
          }).join("");
        }
        if (l.selected_device_id && devSel.value !== l.selected_device_id && document.activeElement !== devSel) {
          devSel.value = l.selected_device_id;
        }
        devSel.onchange = async (e) => {
          if (api() && api().select_ds4_device) {
            await api().select_ds4_device(e.target.value);
          }
        };
        devSel.hidden = false;
      } else {
        devSel.hidden = true;
      }
    }

    const multiBanner = $("ds4-multi-banner");
    if (multiBanner) {
      multiBanner.hidden = !(Number(l.other_xinput_count || 0) > 0);
    }

    const ls = l.left_stats || { max_left: 0, max_right: 0, max_up: 0, max_down: 0, circularity_error_pct: 0, resting_jitter: 0, sector_max: [] };
    const rs = l.right_stats || { max_left: 0, max_right: 0, max_up: 0, max_down: 0, circularity_error_pct: 0, resting_jitter: 0, sector_max: [] };

    updateDs4StickSvg("ds4-left", l.lx || 0, l.ly || 0, ls.sector_max);
    updateDs4StickSvg("ds4-right", l.rx || 0, l.ry || 0, rs.sector_max);

    if ($("ds4-left-xy")) $("ds4-left-xy").textContent = `${fmt(l.lx)}, ${fmt(l.ly)}`;
    if ($("ds4-left-circ")) $("ds4-left-circ").textContent = `${Number(ls.circularity_error_pct || 0).toFixed(1)}%`;
    if ($("ds4-left-jitter")) $("ds4-left-jitter").textContent = Number(ls.resting_jitter || 0).toFixed(3);
    if ($("ds4-left-max-l")) $("ds4-left-max-l").textContent = `${Math.round((ls.max_left || 0) * 100)}%`;
    if ($("ds4-left-max-r")) $("ds4-left-max-r").textContent = `${Math.round((ls.max_right || 0) * 100)}%`;
    if ($("ds4-left-max-u")) $("ds4-left-max-u").textContent = `${Math.round((ls.max_up || 0) * 100)}%`;
    if ($("ds4-left-max-d")) $("ds4-left-max-d").textContent = `${Math.round((ls.max_down || 0) * 100)}%`;

    if ($("ds4-right-xy")) $("ds4-right-xy").textContent = `${fmt(l.rx)}, ${fmt(l.ry)}`;
    if ($("ds4-right-circ")) $("ds4-right-circ").textContent = `${Number(rs.circularity_error_pct || 0).toFixed(1)}%`;
    if ($("ds4-right-jitter")) $("ds4-right-jitter").textContent = Number(rs.resting_jitter || 0).toFixed(3);
    if ($("ds4-right-max-l")) $("ds4-right-max-l").textContent = `${Math.round((rs.max_left || 0) * 100)}%`;
    if ($("ds4-right-max-r")) $("ds4-right-max-r").textContent = `${Math.round((rs.max_right || 0) * 100)}%`;
    if ($("ds4-right-max-u")) $("ds4-right-max-u").textContent = `${Math.round((rs.max_up || 0) * 100)}%`;
    if ($("ds4-right-max-d")) $("ds4-right-max-d").textContent = `${Math.round((rs.max_down || 0) * 100)}%`;

    const setStickBadge = (id, x, y) => {
      const b = $(id);
      if (!b) return;
      if (!l.connected) {
        b.className = "ds4-badge";
        b.textContent = tr("Belum aktif");
      } else if (Math.hypot(x || 0, y || 0) < 0.15) {
        b.className = "ds4-badge ds4-badge-ok";
        b.textContent = tr("Terpusat");
      } else {
        b.className = "ds4-badge ds4-badge-teal";
        b.textContent = tr("Bergerak");
      }
    };
    setStickBadge("ds4-left-badge", l.lx, l.ly);
    setStickBadge("ds4-right-badge", l.rx, l.ry);

    const ltPct = Math.round((l.lt || 0) * 100);
    const rtPct = Math.round((l.rt || 0) * 100);
    const ltH = (ltPct / 100) * 54;
    const rtH = (rtPct / 100) * 54;
    if ($("ds4-svg-lt-fill")) {
      $("ds4-svg-lt-fill").setAttribute("y", (10 + (54 - ltH)).toFixed(1));
      $("ds4-svg-lt-fill").setAttribute("height", ltH.toFixed(1));
    }
    if ($("ds4-svg-rt-fill")) {
      $("ds4-svg-rt-fill").setAttribute("y", (10 + (54 - rtH)).toFixed(1));
      $("ds4-svg-rt-fill").setAttribute("height", rtH.toFixed(1));
    }
    if ($("ds4-svg-lt-pct")) $("ds4-svg-lt-pct").textContent = `${ltPct}%`;
    if ($("ds4-svg-rt-pct")) $("ds4-svg-rt-pct").textContent = `${rtPct}%`;
    if ($("ds4-lt-val")) $("ds4-lt-val").textContent = `${ltPct}%`;
    if ($("ds4-rt-val")) $("ds4-rt-val").textContent = `${rtPct}%`;
    if ($("ds4-lt-bar")) $("ds4-lt-bar").style.width = `${ltPct}%`;
    if ($("ds4-rt-bar")) $("ds4-rt-bar").style.width = `${rtPct}%`;

    if ($("ds4-svg-lstick")) {
      $("ds4-svg-lstick").setAttribute("transform", `translate(${((l.lx || 0) * 9).toFixed(1)}, ${(-(l.ly || 0) * 9).toFixed(1)})`);
    }
    if ($("ds4-svg-rstick")) {
      $("ds4-svg-rstick").setAttribute("transform", `translate(${((l.rx || 0) * 9).toFixed(1)}, ${(-(l.ry || 0) * 9).toFixed(1)})`);
    }

    const pressed = new Set();
    if (Array.isArray(l.buttons)) {
      l.buttons.forEach((b) => pressed.add(b));
    } else if (l.buttons && typeof l.buttons === "object") {
      Object.entries(l.buttons).forEach(([k, v]) => {
        if (v) pressed.add(k);
      });
    }
    pressed.forEach((b) => state.ds4TestedButtons.add(b));

    document.querySelectorAll("#ds4-gamepad-svg [data-ds4-btn]").forEach((el) => {
      const name = el.dataset.ds4Btn;
      const st = pressed.has(name) ? "holding" : state.ds4TestedButtons.has(name) ? "tested" : "untested";
      el.setAttribute("data-state", st);
    });
    document.querySelectorAll("[data-ds4-chip]").forEach((el) => {
      const name = el.dataset.ds4Chip;
      const st = pressed.has(name) ? "holding" : state.ds4TestedButtons.has(name) ? "tested" : "untested";
      el.setAttribute("data-state", st);
    });

    // Update Xbox 360 Virtual Output SVG
    const xLtVal = Math.max(0, Math.min(1, Number(l.x360_lt ?? l.lt ?? 0)));
    const xRtVal = Math.max(0, Math.min(1, Number(l.x360_rt ?? l.rt ?? 0)));
    const xLtPct = Math.round(xLtVal * 100);
    const xRtPct = Math.round(xRtVal * 100);
    const xLtH = (xLtPct / 100) * 54;
    const xRtH = (xRtPct / 100) * 54;
    if ($("ds4-x360-lt-fill")) {
      $("ds4-x360-lt-fill").setAttribute("y", (10 + (54 - xLtH)).toFixed(1));
      $("ds4-x360-lt-fill").setAttribute("height", xLtH.toFixed(1));
    }
    if ($("ds4-x360-rt-fill")) {
      $("ds4-x360-rt-fill").setAttribute("y", (10 + (54 - xRtH)).toFixed(1));
      $("ds4-x360-rt-fill").setAttribute("height", xRtH.toFixed(1));
    }
    if ($("ds4-x360-lt-pct")) $("ds4-x360-lt-pct").textContent = `${xLtPct}%`;
    if ($("ds4-x360-rt-pct")) $("ds4-x360-rt-pct").textContent = `${xRtPct}%`;
    if ($("ds4-x360-lstick")) {
      $("ds4-x360-lstick").setAttribute("transform", `translate(${((l.lx || 0) * 10).toFixed(1)}, ${(-(l.ly || 0) * 10).toFixed(1)})`);
    }
    if ($("ds4-x360-rstick")) {
      $("ds4-x360-rstick").setAttribute("transform", `translate(${((l.rx || 0) * 10).toFixed(1)}, ${(-(l.ry || 0) * 10).toFixed(1)})`);
    }

    const xPressed = new Set(Array.isArray(l.x360_buttons) ? l.x360_buttons : []);
    if (xLtVal >= 0.5) xPressed.add("LT");
    if (xRtVal >= 0.5) xPressed.add("RT");
    xPressed.forEach((b) => state.ds4TestedX360Buttons.add(b));

    document.querySelectorAll("#ds4-x360-gamepad-svg [data-x360-btn]").forEach((el) => {
      const name = el.dataset.x360Btn;
      const st = xPressed.has(name) ? "holding" : state.ds4TestedX360Buttons.has(name) ? "tested" : "untested";
      el.setAttribute("data-state", st);
    });

    const mSlot = Number(l.active_macro_slot || 0);
    if (state.ds4VisMode === "ds4") {
      if ($("ds4-tested-count")) {
        const knownTested = DS4_BTN_LIST.filter((k) => state.ds4TestedButtons.has(k)).length;
        $("ds4-tested-count").textContent = `${knownTested}/${DS4_BTN_LIST.length}`;
      }
      if ($("ds4-pressed-text")) {
        const list = Array.from(pressed).map((k) => k.replace("_btn", "").replace("dpad_", "").toUpperCase());
        $("ds4-pressed-text").textContent = list.length ? list.join(", ") : tr("Tidak ada");
      }
    } else {
      if ($("ds4-tested-count")) {
        const knownTested = DS4_X360_BTN_LIST.filter((k) => state.ds4TestedX360Buttons.has(k)).length;
        $("ds4-tested-count").textContent = `${knownTested}/${DS4_X360_BTN_LIST.length}`;
      }
      if ($("ds4-pressed-text")) {
        const list = Array.from(xPressed).map((k) => k.replace("DPAD_", ""));
        let txt = list.length ? list.join(", ") : tr("Tidak ada");
        if (mSlot > 0) txt = `${txt} [Makro #${mSlot}]`;
        $("ds4-pressed-text").textContent = txt;
      }
    }

    const macroBar = $("ds4-monitor-macro-bar");
    const outEl = $("ds4-monitor-x360-out");
    if (macroBar) macroBar.hidden = mSlot <= 0;
    if (outEl && mSlot > 0) {
      const xBtns = Array.isArray(l.x360_buttons) ? [...l.x360_buttons] : [];
      if (xLtVal >= 0.05) xBtns.push(`LT ${xLtPct}%`);
      if (xRtVal >= 0.05) xBtns.push(`RT ${xRtPct}%`);
      outEl.textContent = `${xBtns.length ? xBtns.join(", ") : tr("Tidak ada")} [Makro #${mSlot}]`;
    }
  }

  function renderDs4TouchpadLive() {
    const l = state.ds4Live;
    const isEn = state.settings.language === "en";
    const tp = l.touchpad || { clicked: Boolean(l.buttons && l.buttons.touchpad), fingers: [] };
    const fingers = Array.isArray(tp.fingers) ? tp.fingers : [];
    const activeCount = fingers.filter((f) => f && f.active).length;

    const tpFrame = $("ds4-tp-frame");
    if (tpFrame) tpFrame.classList.toggle("clicked", Boolean(tp.clicked));
    const tpCountBadge = $("ds4-tp-count-badge");
    if (tpCountBadge) {
      tpCountBadge.textContent = isEn
        ? `${activeCount} ${activeCount === 1 ? "Touch" : "Touches"}`
        : `${activeCount} Sentuhan`;
      tpCountBadge.className = activeCount > 0 ? "ds4-badge ds4-badge-teal font-mono tabular-nums" : "ds4-badge font-mono tabular-nums";
    }
    const tpClickBadge = $("ds4-tp-click-badge");
    if (tpClickBadge) {
      tpClickBadge.textContent = tp.clicked
        ? (isEn ? "Click: Pressed" : "Klik: Ditekan")
        : (isEn ? "Click: Released" : "Klik: Lepas");
      tpClickBadge.className = tp.clicked ? "ds4-badge ds4-badge-ok font-mono tabular-nums" : "ds4-badge font-mono tabular-nums";
    }
    const tpToggle = $("ds4-tp-enable-toggle");
    if (tpToggle && document.activeElement !== tpToggle) {
      tpToggle.checked = Boolean(state.ds4Config.touchpad_mouse_enabled);
    }
    const tpState = $("ds4-tp-enable-state");
    if (tpState) {
      const on = Boolean(state.ds4Config.touchpad_mouse_enabled);
      tpState.textContent = on ? (isEn ? "Active" : "Aktif") : (isEn ? "Inactive" : "Nonaktif");
      tpState.className = on ? "ds4-badge ds4-badge-ok font-mono tabular-nums" : "ds4-badge font-mono tabular-nums";
    }

    [0, 1].forEach((idx) => {
      const f = fingers[idx];
      const dotGroup = $(`ds4-tp-f${idx + 1}`);
      const coordEl = $(`ds4-tp-f${idx + 1}-coord`);
      if (f && f.active) {
        const sx = (Number(f.nx || 0) * 380 + 2).toFixed(1);
        const sy = (Number(f.ny || 0) * 184 + 2).toFixed(1);
        if (dotGroup) {
          dotGroup.style.display = "inline";
          dotGroup.setAttribute("transform", `translate(${sx}, ${sy})`);
        }
        if (coordEl) coordEl.textContent = `${f.x}, ${f.y}`;
      } else {
        if (dotGroup) dotGroup.style.display = "none";
        if (coordEl) coordEl.textContent = "-";
      }
    });
  }

  let lastGyroCalState = "idle";

  function renderDs4GyroLive() {
    const l = state.ds4Live;
    const isEn = state.settings.language === "en";
    const gyro = l.gyro || { x: 0, y: 0, z: 0 };
    const accel = l.accel || { x: 0, y: 0, z: 0 };
    const pitch = Number(l.pitch_deg || 0);
    const roll = Number(l.roll_deg || 0);

    const gToggle = $("ds4-gyro-enable-toggle");
    if (gToggle && document.activeElement !== gToggle) {
      gToggle.checked = Boolean(state.ds4Config.gyro_enabled);
    }
    const gState = $("ds4-gyro-enable-state");
    if (gState) {
      const on = Boolean(state.ds4Config.gyro_enabled);
      gState.textContent = on ? (isEn ? "Active" : "Aktif") : (isEn ? "Inactive" : "Nonaktif");
      gState.className = on ? "ds4-badge ds4-badge-ok font-mono tabular-nums" : "ds4-badge font-mono tabular-nums";
    }

    const cal = l.gyro_cal;
    if (cal) {
      const calBar = $("ds4-gyro-cal-bar");
      if (calBar) calBar.style.width = `${Math.round((cal.progress || 0) * 100)}%`;
      const calBadge = $("ds4-gyro-cal-status");
      if (calBadge) {
        if (cal.state === "sampling") {
          calBadge.textContent = isEn ? `Sampling ${Math.round((cal.progress || 0) * 100)}%` : `Mengukur ${Math.round((cal.progress || 0) * 100)}%`;
          calBadge.className = "ds4-badge ds4-badge-teal font-mono tabular-nums";
        } else if (cal.state === "done") {
          calBadge.textContent = isEn ? "Calibrated" : "Terkalibrasi";
          calBadge.className = "ds4-badge ds4-badge-ok font-mono tabular-nums";
        } else if (cal.state === "failed") {
          calBadge.textContent = isEn ? "Failed" : "Gagal";
          calBadge.className = "ds4-badge ds4-badge-warn font-mono tabular-nums";
        } else {
          calBadge.textContent = isEn ? "Ready" : "Siap";
          calBadge.className = "ds4-badge font-mono tabular-nums";
        }
      }
      const startBtn = $("ds4-gyro-cal-start-btn");
      if (startBtn) startBtn.disabled = cal.state === "sampling";
      const bias = Array.isArray(cal.bias) ? cal.bias : [0, 0, 0];
      if ($("ds4-gyro-cal-bias")) $("ds4-gyro-cal-bias").textContent = `${bias[0]}, ${bias[1]}, ${bias[2]}`;
      if ($("ds4-gyro-cal-deadband")) $("ds4-gyro-cal-deadband").textContent = `${cal.deadband ?? 35}`;
      if ($("ds4-gyro-cal-tilt")) $("ds4-gyro-cal-tilt").textContent = `${Number(cal.pitch_offset || 0).toFixed(1)}°, ${Number(cal.roll_offset || 0).toFixed(1)}°`;
      if ($("ds4-gyro-cal-samples")) $("ds4-gyro-cal-samples").textContent = `${cal.samples || 0} / ${Number(cal.noise || 0).toFixed(1)}`;

      if (lastGyroCalState === "sampling" && cal.state === "done") {
        showToast(tr("Kalibrasi gyroscope berhasil disimpan."), "success");
        if (api() && api().get_ds4_config) {
          api().get_ds4_config().then((res) => {
            if (res && res.ok && res.config) state.ds4Config = { ...state.ds4Config, ...res.config };
          });
        }
      } else if (lastGyroCalState === "sampling" && cal.state === "failed") {
        showToast(cal.error || tr("Gagal mengkalibrasi gyroscope."), "error");
      }
      lastGyroCalState = cal.state || "idle";
    }

    if ($("ds4-pitch-badge")) $("ds4-pitch-badge").textContent = `Pitch: ${pitch.toFixed(1)}°`;
    if ($("ds4-roll-badge")) $("ds4-roll-badge").textContent = `Roll: ${roll.toFixed(1)}°`;
    const tiltGroup = $("ds4-tilt-group");
    if (tiltGroup) {
      const clampPitch = Math.max(-24, Math.min(24, pitch * 0.35));
      const clampRoll = Math.max(-60, Math.min(60, roll));
      tiltGroup.setAttribute("transform", `translate(110, ${(50 + clampPitch).toFixed(1)}) rotate(${clampRoll.toFixed(1)})`);
    }

    const setBipolar = (barId, valId, value, maxScale, unit) => {
      const bar = $(barId);
      const val = $(valId);
      const norm = Math.max(-1, Math.min(1, value / maxScale));
      if (bar) {
        const pct = Math.abs(norm) * 50;
        bar.style.left = `${(norm < 0 ? 50 - pct : 50).toFixed(1)}%`;
        bar.style.width = `${pct.toFixed(1)}%`;
      }
      if (val) {
        val.textContent = unit === "g" ? `${value.toFixed(2)}g` : `${Math.round(value)}`;
      }
    };

    setBipolar("ds4-gx-bar", "ds4-gx-val", Number(gyro.x || 0), 8000, "raw");
    setBipolar("ds4-gy-bar", "ds4-gy-val", Number(gyro.y || 0), 8000, "raw");
    setBipolar("ds4-gz-bar", "ds4-gz-val", Number(gyro.z || 0), 8000, "raw");
    setBipolar("ds4-ax-bar", "ds4-ax-val", Number(accel.x || 0) / 8192, 1.5, "g");
    setBipolar("ds4-ay-bar", "ds4-ay-val", Number(accel.y || 0) / 8192, 1.5, "g");
    setBipolar("ds4-az-bar", "ds4-az-val", Number(accel.z || 0) / 8192, 1.5, "g");
  }

  function mountDs4Touchpad() {
    const syncUi = () => {
      const c = state.ds4Config;
      const pct = Math.round(Number(c.touchpad_sensitivity || 1.2) * 100);
      if ($("ds4-tp-enable-toggle")) $("ds4-tp-enable-toggle").checked = Boolean(c.touchpad_mouse_enabled);
      if ($("ds4-tp-sens")) $("ds4-tp-sens").value = String(pct);
      if ($("ds4-tp-sens-val")) $("ds4-tp-sens-val").textContent = `${pct}%`;
      if ($("ds4-tp-tap")) $("ds4-tp-tap").checked = c.touchpad_tap_click !== false;
      if ($("ds4-tp-scroll")) $("ds4-tp-scroll").checked = c.touchpad_scroll_enabled !== false;
      renderDs4TouchpadLive();
    };
    const savePatch = async (patch, toastMsg) => {
      if (!api() || !api().update_ds4_config) return;
      const res = await api().update_ds4_config(patch);
      if (res && res.ok && res.config) {
        state.ds4Config = { ...state.ds4Config, ...res.config };
        syncUi();
        if (toastMsg) showToast(toastMsg, "success");
      }
    };
    if ($("ds4-tp-enable-toggle")) {
      $("ds4-tp-enable-toggle").onchange = (e) => {
        const on = e.target.checked;
        savePatch(
          { touchpad_mouse_enabled: on },
          on ? tr("Touchpad sebagai mouse diaktifkan.") : tr("Touchpad sebagai mouse dimatikan."),
        );
      };
    }
    if ($("ds4-tp-sens")) {
      $("ds4-tp-sens").oninput = () => {
        if ($("ds4-tp-sens-val")) $("ds4-tp-sens-val").textContent = `${$("ds4-tp-sens").value}%`;
      };
      $("ds4-tp-sens").onchange = () => {
        savePatch({ touchpad_sensitivity: Number($("ds4-tp-sens").value) / 100 });
      };
    }
    if ($("ds4-tp-tap")) {
      $("ds4-tp-tap").onchange = (e) => savePatch({ touchpad_tap_click: e.target.checked });
    }
    if ($("ds4-tp-scroll")) {
      $("ds4-tp-scroll").onchange = (e) => savePatch({ touchpad_scroll_enabled: e.target.checked });
    }
    syncUi();
  }

  function mountDs4Gyro() {
    const syncUi = () => {
      const c = state.ds4Config;
      const pct = Math.round(Number(c.gyro_sensitivity || 1.0) * 100);
      if ($("ds4-gyro-enable-toggle")) $("ds4-gyro-enable-toggle").checked = Boolean(c.gyro_enabled);
      if ($("ds4-gyro-sens")) $("ds4-gyro-sens").value = String(pct);
      if ($("ds4-gyro-sens-val")) $("ds4-gyro-sens-val").textContent = `${pct}%`;
      document.querySelectorAll("[data-ds4-gyro-mode]").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.ds4GyroMode === (c.gyro_mode || "mouse"));
      });
      document.querySelectorAll("[data-ds4-gyro-act]").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.ds4GyroAct === (c.gyro_activation || "l2"));
      });
      renderDs4GyroLive();
    };
    const savePatch = async (patch, toastMsg) => {
      if (!api() || !api().update_ds4_config) return;
      const res = await api().update_ds4_config(patch);
      if (res && res.ok && res.config) {
        state.ds4Config = { ...state.ds4Config, ...res.config };
        syncUi();
        if (toastMsg) showToast(toastMsg, "success");
      }
    };
    if ($("ds4-gyro-enable-toggle")) {
      $("ds4-gyro-enable-toggle").onchange = (e) => {
        const on = e.target.checked;
        savePatch(
          { gyro_enabled: on },
          on ? tr("Gyroscope diaktifkan.") : tr("Gyroscope dimatikan."),
        );
      };
    }
    document.querySelectorAll("[data-ds4-gyro-mode]").forEach((btn) => {
      btn.onclick = () => savePatch({ gyro_mode: btn.dataset.ds4GyroMode });
    });
    document.querySelectorAll("[data-ds4-gyro-act]").forEach((btn) => {
      btn.onclick = () => savePatch({ gyro_activation: btn.dataset.ds4GyroAct });
    });
    if ($("ds4-gyro-sens")) {
      $("ds4-gyro-sens").oninput = () => {
        if ($("ds4-gyro-sens-val")) $("ds4-gyro-sens-val").textContent = `${$("ds4-gyro-sens").value}%`;
      };
      $("ds4-gyro-sens").onchange = () => {
        savePatch({ gyro_sensitivity: Number($("ds4-gyro-sens").value) / 100 });
      };
    }
    if ($("ds4-gyro-zero-btn")) {
      $("ds4-gyro-zero-btn").onclick = async () => {
        if (!api() || !api().calibrate_ds4_gyro) return;
        const res = await api().calibrate_ds4_gyro();
        if (res && res.ok) showToast(tr("Kalibrasi nol gyroscope selesai."), "success");
        else showToast((res && res.error) || tr("Gagal mengkalibrasi gyroscope."), "error");
      };
    }
    if ($("ds4-gyro-cal-start-btn")) {
      $("ds4-gyro-cal-start-btn").onclick = async () => {
        if (!api() || !api().start_ds4_gyro_calibration) return;
        const res = await api().start_ds4_gyro_calibration(2.0);
        if (res && res.ok) {
          lastGyroCalState = "sampling";
          showToast(tr("Letakkan controller diam selama 2 detik..."), "info");
        } else {
          showToast((res && res.error) || tr("Gagal memulai kalibrasi gyroscope."), "error");
        }
      };
    }
    if ($("ds4-gyro-cal-reset-btn")) {
      $("ds4-gyro-cal-reset-btn").onclick = async () => {
        if (!api() || !api().reset_ds4_gyro_calibration) return;
        const res = await api().reset_ds4_gyro_calibration();
        if (res && res.ok && res.config) {
          state.ds4Config = { ...state.ds4Config, ...res.config };
          lastGyroCalState = "idle";
          showToast(tr("Kalibrasi gyroscope direset."), "success");
          syncUi();
        }
      };
    }
    syncUi();
  }

  function mountDs4Sticks() {
    let localCurve = state.ds4Config.stick_curve || "linear";
    const syncSimpleStickHighlights = () => {
      const lIn = Number($("ds4-l-inner") ? $("ds4-l-inner").value : 5);
      const rIn = Number($("ds4-r-inner") ? $("ds4-r-inner").value : 5);
      let stickKey = "";
      if (lIn === rIn) {
        if (localCurve === "linear" && lIn === 10) stickKey = "antidrift";
        else if (localCurve === "linear" && lIn === 5) stickKey = "balanced";
        else if (localCurve === "precise" && lIn === 4) stickKey = "fps";
        else if (localCurve === "dynamic" && lIn === 4) stickKey = "fast";
      }
      document.querySelectorAll("[data-ds4-simple-stick]").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.ds4SimpleStick === stickKey);
      });

      const htOn = Boolean($("ds4-hair-trigger-toggle") && $("ds4-hair-trigger-toggle").checked);
      const trigDz = Number($("ds4-trig-dz") ? $("ds4-trig-dz").value : 3);
      let trigKey = "";
      if (htOn) trigKey = "hair";
      else if (trigDz === 15) trigKey = "safe";
      else if (trigDz <= 3) trigKey = "normal";
      document.querySelectorAll("[data-ds4-simple-trig]").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.ds4SimpleTrig === trigKey);
      });
    };

    const syncSliders = () => {
      const c = state.ds4Config;
      const setRange = (id, valId, frac) => {
        const pct = Math.round(Number(frac || 0) * 100);
        if ($(id)) $(id).value = String(pct);
        if ($(valId)) $(valId).textContent = `${pct}%`;
      };
      setRange("ds4-l-inner", "ds4-l-inner-val", c.left_inner_deadzone);
      setRange("ds4-l-outer", "ds4-l-outer-val", c.left_outer_deadzone);
      setRange("ds4-r-inner", "ds4-r-inner-val", c.right_inner_deadzone);
      setRange("ds4-r-outer", "ds4-r-outer-val", c.right_outer_deadzone);
      setRange("ds4-trig-dz", "ds4-trig-dz-val", c.trigger_deadzone);
      if ($("ds4-inv-lx")) $("ds4-inv-lx").checked = Boolean(c.invert_lx);
      if ($("ds4-inv-ly")) $("ds4-inv-ly").checked = Boolean(c.invert_ly);
      if ($("ds4-inv-rx")) $("ds4-inv-rx").checked = Boolean(c.invert_rx);
      if ($("ds4-inv-ry")) $("ds4-inv-ry").checked = Boolean(c.invert_ry);
      const htOn = Boolean(c.hair_trigger_enabled);
      if ($("ds4-hair-trigger-toggle")) $("ds4-hair-trigger-toggle").checked = htOn;
      if ($("ds4-hair-trigger-state")) $("ds4-hair-trigger-state").textContent = tr(htOn ? "Aktif" : "Nonaktif");
      setRange("ds4-hair-trigger-slider", "ds4-hair-trigger-val", c.hair_trigger_threshold ?? 0.15);
      localCurve = c.stick_curve || "linear";
      document.querySelectorAll("[data-ds4-curve]").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.ds4Curve === localCurve);
      });
      syncSimpleStickHighlights();
    };

    wireDs4ConfigModeToggle("ds4-sticks-mode-toggle", "ds4-sticks-simple-panel", "ds4-sticks-advance-panel");

    [
      ["ds4-l-inner", "ds4-l-inner-val"],
      ["ds4-l-outer", "ds4-l-outer-val"],
      ["ds4-r-inner", "ds4-r-inner-val"],
      ["ds4-r-outer", "ds4-r-outer-val"],
      ["ds4-trig-dz", "ds4-trig-dz-val"],
      ["ds4-hair-trigger-slider", "ds4-hair-trigger-val"],
    ].forEach(([id, valId]) => {
      if ($(id)) {
        $(id).oninput = (e) => {
          if ($(valId)) $(valId).textContent = `${e.target.value}%`;
          syncSimpleStickHighlights();
        };
      }
    });
    if ($("ds4-hair-trigger-toggle")) {
      $("ds4-hair-trigger-toggle").onchange = (e) => {
        if ($("ds4-hair-trigger-state")) {
          $("ds4-hair-trigger-state").textContent = tr(e.target.checked ? "Aktif" : "Nonaktif");
        }
        syncSimpleStickHighlights();
      };
    }

    document.querySelectorAll("[data-ds4-curve]").forEach((btn) => {
      btn.onclick = () => {
        localCurve = btn.dataset.ds4Curve || "linear";
        document.querySelectorAll("[data-ds4-curve]").forEach((b) => {
          b.classList.toggle("active", b.dataset.ds4Curve === localCurve);
        });
        syncSimpleStickHighlights();
      };
    });

    document.querySelectorAll("[data-ds4-simple-stick]").forEach((btn) => {
      btn.onclick = async () => {
        const key = btn.dataset.ds4SimpleStick;
        const presets = {
          balanced: { curve: "linear", dz: 5 },
          fps: { curve: "precise", dz: 4 },
          fast: { curve: "dynamic", dz: 4 },
          antidrift: { curve: "linear", dz: 10 },
        };
        const p = presets[key] || presets.balanced;
        localCurve = p.curve;
        if ($("ds4-l-inner")) $("ds4-l-inner").value = String(p.dz);
        if ($("ds4-l-inner-val")) $("ds4-l-inner-val").textContent = `${p.dz}%`;
        if ($("ds4-r-inner")) $("ds4-r-inner").value = String(p.dz);
        if ($("ds4-r-inner-val")) $("ds4-r-inner-val").textContent = `${p.dz}%`;
        document.querySelectorAll("[data-ds4-curve]").forEach((b) => {
          b.classList.toggle("active", b.dataset.ds4Curve === localCurve);
        });
        syncSimpleStickHighlights();
        const patch = {
          stick_curve: p.curve,
          left_inner_deadzone: p.dz / 100,
          right_inner_deadzone: p.dz / 100,
        };
        if (api() && api().update_ds4_config) {
          const res = await api().update_ds4_config(patch);
          if (res && res.ok) {
            state.ds4Config = { ...state.ds4Config, ...(res.config || patch) };
            showToast(tr("Preset stik DS4 diterapkan."), "success");
          } else {
            showToast((res && res.error) || tr("Gagal menyimpan setelan DS4."), "error");
          }
        }
      };
    });

    document.querySelectorAll("[data-ds4-simple-trig]").forEach((btn) => {
      btn.onclick = async () => {
        const key = btn.dataset.ds4SimpleTrig;
        const presets = {
          normal: { dz: 3, hair: false, thr: 15 },
          hair: { dz: 2, hair: true, thr: 15 },
          safe: { dz: 15, hair: false, thr: 15 },
        };
        const p = presets[key] || presets.normal;
        if ($("ds4-trig-dz")) $("ds4-trig-dz").value = String(p.dz);
        if ($("ds4-trig-dz-val")) $("ds4-trig-dz-val").textContent = `${p.dz}%`;
        if ($("ds4-hair-trigger-toggle")) $("ds4-hair-trigger-toggle").checked = p.hair;
        if ($("ds4-hair-trigger-state")) $("ds4-hair-trigger-state").textContent = tr(p.hair ? "Aktif" : "Nonaktif");
        if ($("ds4-hair-trigger-slider")) $("ds4-hair-trigger-slider").value = String(p.thr);
        if ($("ds4-hair-trigger-val")) $("ds4-hair-trigger-val").textContent = `${p.thr}%`;
        syncSimpleStickHighlights();
        const patch = {
          trigger_deadzone: p.dz / 100,
          hair_trigger_enabled: p.hair,
          hair_trigger_threshold: p.thr / 100,
        };
        if (api() && api().update_ds4_config) {
          const res = await api().update_ds4_config(patch);
          if (res && res.ok) {
            state.ds4Config = { ...state.ds4Config, ...(res.config || patch) };
            showToast(tr("Preset trigger DS4 diterapkan."), "success");
          } else {
            showToast((res && res.error) || tr("Gagal menyimpan setelan DS4."), "error");
          }
        }
      };
    });

    if ($("ds4-sticks-reset-btn")) {
      $("ds4-sticks-reset-btn").onclick = () => {
        state.ds4Config = {
          ...state.ds4Config,
          left_inner_deadzone: 0.05,
          left_outer_deadzone: 0.98,
          right_inner_deadzone: 0.05,
          right_outer_deadzone: 0.98,
          stick_curve: "linear",
          invert_lx: false,
          invert_ly: false,
          invert_rx: false,
          invert_ry: false,
          trigger_deadzone: 0.02,
          hair_trigger_enabled: false,
          hair_trigger_threshold: 0.15,
        };
        syncSliders();
      };
    }

    if ($("ds4-sticks-apply-btn")) {
      $("ds4-sticks-apply-btn").onclick = async () => {
        const patch = {
          left_inner_deadzone: Number($("ds4-l-inner").value) / 100,
          left_outer_deadzone: Number($("ds4-l-outer").value) / 100,
          right_inner_deadzone: Number($("ds4-r-inner").value) / 100,
          right_outer_deadzone: Number($("ds4-r-outer").value) / 100,
          stick_curve: localCurve,
          invert_lx: Boolean($("ds4-inv-lx").checked),
          invert_ly: Boolean($("ds4-inv-ly").checked),
          invert_rx: Boolean($("ds4-inv-rx").checked),
          invert_ry: Boolean($("ds4-inv-ry").checked),
          trigger_deadzone: Number($("ds4-trig-dz").value) / 100,
          hair_trigger_enabled: Boolean($("ds4-hair-trigger-toggle") && $("ds4-hair-trigger-toggle").checked),
          hair_trigger_threshold: Number($("ds4-hair-trigger-slider") ? $("ds4-hair-trigger-slider").value : 15) / 100,
        };
        if (api() && api().update_ds4_config) {
          const res = await api().update_ds4_config(patch);
          if (res && res.ok) {
            state.ds4Config = { ...state.ds4Config, ...(res.config || patch) };
            showToast("Setelan stik & trigger DS4 berhasil disimpan.", "success");
          } else {
            showToast((res && res.error) || "Gagal menyimpan setelan DS4.", "error");
          }
        }
      };
    }

    syncSliders();
  }

  function highlightDs4CalStepper(attr, activeNum) {
    const clsDone = "step-tab flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container border border-emerald-verified/40";
    const clsActive = "step-tab flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container border border-signal-teal";
    const clsPending = "step-tab flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant border border-light-outline dark:border-dark-outline";
    document.querySelectorAll(`#view-mount [${attr}]`).forEach((el) => {
      const n = Number(el.getAttribute(attr));
      el.className = n < activeNum ? clsDone : n === activeNum ? clsActive : clsPending;
    });
  }

  function createDs4StickCalState() {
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

  function renderDs4CalStickVisual(side, x, y, tracker) {
    const cx = 110, cy = 110, rad = 92;
    const sx = cx + Math.max(-1.05, Math.min(1.05, x)) * rad;
    const sy = cy - Math.max(-1.05, Math.min(1.05, y)) * rad;
    const line = $(`ds4-cal-${side}-line`);
    const dot = $(`ds4-cal-${side}-dot`);
    if (line) { line.setAttribute("x2", sx.toFixed(1)); line.setAttribute("y2", sy.toFixed(1)); }
    if (dot) { dot.setAttribute("cx", sx.toFixed(1)); dot.setAttribute("cy", sy.toFixed(1)); }
    const sweep = $(`ds4-cal-${side}-sweep`);
    if (sweep) {
      const frac = Math.min(1, (tracker.turns || 0) / 5);
      sweep.setAttribute("stroke-dashoffset", (616 * (1 - frac)).toFixed(1));
    }
    const poly = $(`ds4-cal-${side}-poly`);
    if (poly && Array.isArray(tracker.sectorMax)) {
      const pts = [];
      for (let i = 0; i < 36; i++) {
        const ang = ((i + 0.5) / 36) * Math.PI * 2;
        const r = Math.min(1.05, tracker.sectorMax[i] || 0) * rad;
        pts.push(`${(cx + Math.cos(ang) * r).toFixed(1)},${(cy - Math.sin(ang) * r).toFixed(1)}`);
      }
      poly.setAttribute("points", pts.join(" "));
    }
    const turnsEl = $(`ds4-cal-${side}-turns`);
    if (turnsEl) turnsEl.textContent = `${Math.min(5, Math.floor(tracker.turns || 0))} / 5`;
    const fmt = (n) => (n >= 0 ? "+" : "") + Number(n || 0).toFixed(2);
    const posEl = $(`ds4-cal-${side}-pos`);
    if (posEl) posEl.textContent = `${fmt(x)}, ${fmt(y)}`;
    const pctEl = $(`ds4-cal-${side}-pct`);
    if (pctEl) pctEl.textContent = `${Math.min(100, Math.round(((tracker.turns || 0) / 5) * 100))}%`;
    const reachEl = $(`ds4-cal-${side}-reach`);
    if (reachEl) reachEl.textContent = `${Math.min(100, (tracker.maxReach || 0) * 100).toFixed(1)}%`;
  }

  function syncDs4CalConnBadges(connId, bridgeId) {
    const l = state.ds4Live || {};
    const connEl = $(connId);
    if (connEl) {
      const ok = Boolean(l.connected);
      connEl.textContent = ok
        ? (l.connection_type === "usb" ? "USB" : "Bluetooth")
        : tr("Belum terdeteksi");
      connEl.classList.toggle("ds4-badge-ok", ok);
    }
    const brEl = $(bridgeId);
    if (brEl) {
      const active = Boolean(l.xinput_bridge_active);
      brEl.textContent = active ? tr("Aktif") : tr("Nonaktif");
      brEl.classList.toggle("ds4-badge-ok", active);
    }
  }

  function renderDs4StickCalHeader() {
    const cal = state.ds4StickCal;
    if (!cal) return;
    const title = $("ds4-cal-stick-title");
    const desc = $("ds4-cal-stick-desc");
    const badge = $("ds4-cal-stick-badge");
    const resCard = $("ds4-cal-stick-result");
    const prepPanel = $("ds4-cal-stick-prep-panel");
    const livePanel = $("ds4-cal-stick-live-panel");
    if (prepPanel) prepPanel.hidden = cal.step !== "prep";
    if (livePanel) livePanel.hidden = cal.step === "prep";
    syncDs4CalConnBadges("ds4-cal-stick-conn-badge", "ds4-cal-stick-bridge-badge");
    const leftCard = $("ds4-cal-left-card");
    const rightCard = $("ds4-cal-right-card");
    if (leftCard) {
      leftCard.classList.toggle("border-2", cal.step === "left");
      leftCard.classList.toggle("border-signal-teal", cal.step === "left");
    }
    if (rightCard) {
      rightCard.classList.toggle("border-2", cal.step === "right");
      rightCard.classList.toggle("border-signal-teal", cal.step === "right");
    }
    const stepMap = { prep: 1, rest: 2, left: 3, right: 4, done: 5 };
    highlightDs4CalStepper("data-ds4-sstep", stepMap[cal.step] || 1);
    if (resCard) resCard.hidden = cal.step !== "done" || !cal.result;
    if (cal.step === "prep") {
      if (title) title.textContent = tr("Siap Memulai Kalibrasi Stik");
      if (desc) desc.textContent = tr("Pastikan DualShock 4 terhubung, lalu klik Mulai Kalibrasi. Lepaskan kedua stik saat tahap Diam, lalu putar penuh 5x masing-masing.");
      if (badge) badge.textContent = tr("Siap");
    } else if (cal.step === "rest") {
      const rem = Math.max(0, (cal.restEndAt - performance.now()) / 1000);
      if (title) title.textContent = tr("Lepaskan Kedua Stik (Tahap Diam)");
      if (desc) desc.textContent = tr("Jangan sentuh stik kiri maupun kanan selama pengukuran titik nol.");
      if (badge) badge.textContent = tr(`${rem.toFixed(1)} dtk`);
    } else if (cal.step === "left") {
      if (title) title.textContent = tr("Putar Stik Kiri 5 Kali Penuh");
      if (desc) desc.textContent = tr("Gerakkan stik kiri menyentuh tepi lingkaran luar secara perlahan hingga 5 putaran penuh.");
      if (badge) badge.textContent = tr(`Putaran ${Math.min(5, Math.floor(cal.leftRot.turns))} / 5`);
    } else if (cal.step === "right") {
      if (title) title.textContent = tr("Putar Stik Kanan 5 Kali Penuh");
      if (desc) desc.textContent = tr("Gerakkan stik kanan menyentuh tepi lingkaran luar secara perlahan hingga 5 putaran penuh.");
      if (badge) badge.textContent = tr(`Putaran ${Math.min(5, Math.floor(cal.rightRot.turns))} / 5`);
    } else if (cal.step === "done") {
      if (title) title.textContent = tr("Kalibrasi Stik Selesai");
      if (desc) desc.textContent = tr("Tinjau rekomendasi deadzone di bawah, lalu klik Terapkan ke DS4.");
      if (badge) badge.textContent = tr("Selesai");
      if (cal.result) {
        const l = cal.result.left;
        const r = cal.result.right;
        if ($("ds4-cal-res-left")) {
          $("ds4-cal-res-left").textContent = `${Math.round(l.inner_deadzone * 100)}% / ${Math.round(l.outer_deadzone * 100)}% / ${l.circularity_error_pct.toFixed(1)}%`;
        }
        if ($("ds4-cal-res-right")) {
          $("ds4-cal-res-right").textContent = `${Math.round(r.inner_deadzone * 100)}% / ${Math.round(r.outer_deadzone * 100)}% / ${r.circularity_error_pct.toFixed(1)}%`;
        }
      }
    }
  }

  function mountDs4StickCal() {
    if (!state.ds4StickCal) state.ds4StickCal = createDs4StickCalState();
    const readyBtn = $("ds4-cal-stick-ready-btn");
    const cancelBtn = $("ds4-cal-stick-cancel-btn");
    const applyBtn = $("ds4-cal-stick-apply-btn");
    const startWizard = () => {
      if (!state.ds4Live.connected) {
        showToast("Hubungkan DualShock 4 terlebih dahulu.", "error");
        return;
      }
      state.ds4StickCal = createDs4StickCalState();
      state.ds4StickCal.step = "rest";
      state.ds4StickCal.restEndAt = performance.now() + 2500;
      renderDs4StickCalHeader();
    };
    if (readyBtn) readyBtn.onclick = startWizard;
    if (cancelBtn) {
      cancelBtn.onclick = () => {
        state.ds4StickCal = createDs4StickCalState();
        renderDs4CalStickVisual("left", 0, 0, state.ds4StickCal.leftRot);
        renderDs4CalStickVisual("right", 0, 0, state.ds4StickCal.rightRot);
        renderDs4StickCalHeader();
      };
    }
    if (applyBtn) {
      applyBtn.onclick = async () => {
        const cal = state.ds4StickCal;
        if (!cal || !api() || !api().compute_and_apply_ds4_stick_cal) return;
        const res = await api().compute_and_apply_ds4_stick_cal(
          cal.leftRest, cal.leftRot.samples, cal.rightRest, cal.rightRot.samples, true
        );
        if (res && res.ok) {
          state.ds4Config = { ...state.ds4Config, ...(res.config || {}) };
          state.ds4StickCal = createDs4StickCalState();
          if (api().reset_ds4_stats) await api().reset_ds4_stats();
          showToast("Hasil kalibrasi stik DS4 berhasil diterapkan.", "success");
          setRoute("ds4-monitor");
        } else {
          showToast((res && res.error) || "Gagal menerapkan kalibrasi stik DS4.", "error");
        }
      };
    }
    renderDs4StickCalHeader();
    renderDs4CalStickVisual("left", state.ds4Live.lx || 0, state.ds4Live.ly || 0, state.ds4StickCal.leftRot);
    renderDs4CalStickVisual("right", state.ds4Live.rx || 0, state.ds4Live.ry || 0, state.ds4StickCal.rightRot);
  }

  async function tickDs4StickCalibration() {
    const cal = state.ds4StickCal;
    if (!cal) return;
    if (!state.ds4Live.connected && (cal.step === "rest" || cal.step === "left" || cal.step === "right")) {
      cal.step = "prep";
      showToast("DualShock 4 terputus saat kalibrasi.", "error");
      renderDs4StickCalHeader();
      return;
    }
    const lx = state.ds4Live.raw_lx ?? state.ds4Live.lx ?? 0;
    const ly = state.ds4Live.raw_ly ?? state.ds4Live.ly ?? 0;
    const rx = state.ds4Live.raw_rx ?? state.ds4Live.rx ?? 0;
    const ry = state.ds4Live.raw_ry ?? state.ds4Live.ry ?? 0;

    if (cal.step === "prep") {
      syncDs4CalConnBadges("ds4-cal-stick-conn-badge", "ds4-cal-stick-bridge-badge");
    } else if (cal.step === "rest") {
      cal.leftRest.push([lx, ly]);
      cal.rightRest.push([rx, ry]);
      if (performance.now() >= cal.restEndAt) {
        cal.step = "left";
      }
      renderDs4StickCalHeader();
    } else if (cal.step === "left") {
      updateRotationTracker(cal.leftRot, lx, ly);
      if (cal.leftRot.turns >= 5.0) {
        cal.step = "right";
      }
      renderDs4StickCalHeader();
    } else if (cal.step === "right") {
      updateRotationTracker(cal.rightRot, rx, ry);
      if (cal.rightRot.turns >= 5.0) {
        cal.step = "computing";
        try {
          const res = await api().compute_and_apply_ds4_stick_cal(
            cal.leftRest, cal.leftRot.samples, cal.rightRest, cal.rightRot.samples, false
          );
          if (res && res.ok) {
            cal.result = res;
            cal.step = "done";
          } else {
            cal.step = "prep";
            showToast((res && res.error) || "Gagal menghitung kalibrasi stik DS4.", "error");
          }
        } catch (_err) {
          cal.step = "prep";
          showToast("Gagal menghitung kalibrasi stik DS4.", "error");
        }
      }
      renderDs4StickCalHeader();
    }
    renderDs4CalStickVisual("left", lx, ly, cal.leftRot);
    renderDs4CalStickVisual("right", rx, ry, cal.rightRot);
  }

  function createDs4TrigCalState() {
    return {
      step: "prep",
      restEndAt: 0,
      ltRest: [],
      rtRest: [],
      ltPeaks: [],
      rtPeaks: [],
      ltMax: 0,
      rtMax: 0,
      ltPulls: 0,
      rtPulls: 0,
      ltArmed: false,
      rtArmed: false,
      result: null,
    };
  }

  function renderDs4TrigCalHeader() {
    const cal = state.ds4TrigCal;
    if (!cal) return;
    const title = $("ds4-cal-trig-title");
    const desc = $("ds4-cal-trig-desc");
    const badge = $("ds4-cal-trig-badge");
    const resCard = $("ds4-cal-trig-result");
    const prepPanel = $("ds4-cal-trig-prep-panel");
    const livePanel = $("ds4-cal-trig-live-panel");
    if (prepPanel) prepPanel.hidden = cal.step !== "prep";
    if (livePanel) livePanel.hidden = cal.step === "prep";
    syncDs4CalConnBadges("ds4-cal-trig-conn-badge", "ds4-cal-trig-bridge-badge");
    const stepMap = { prep: 1, rest: 2, pull: 3, done: 4 };
    highlightDs4CalStepper("data-ds4-tstep", stepMap[cal.step] || 1);
    if (resCard) resCard.hidden = cal.step !== "done" || !cal.result;
    if (cal.step === "prep") {
      if (title) title.textContent = tr("Siap Memulai Kalibrasi Trigger");
      if (desc) desc.textContent = tr("Lepaskan L2 dan R2 saat tahap Diam, lalu tarik penuh dan lepas masing-masing 3 kali.");
      if (badge) badge.textContent = tr("Siap");
    } else if (cal.step === "rest") {
      const rem = Math.max(0, (cal.restEndAt - performance.now()) / 1000);
      if (title) title.textContent = tr("Lepaskan L2 & R2 (Tahap Diam)");
      if (desc) desc.textContent = tr("Jangan menyentuh trigger selama pengukuran noise awal.");
      if (badge) badge.textContent = tr(`${rem.toFixed(1)} dtk`);
    } else if (cal.step === "pull") {
      if (title) title.textContent = tr("Tarik Penuh L2 & R2 Sebanyak 3 Kali");
      if (desc) desc.textContent = tr("Tekan L2 dan R2 hingga penuh lalu lepaskan sepenuhnya sebanyak 3 kali.");
      if (badge) badge.textContent = tr(`Tarikan ${Math.min(3, Math.min(cal.ltPulls, cal.rtPulls))} / 3`);
    } else if (cal.step === "done") {
      if (title) title.textContent = tr("Kalibrasi Trigger Selesai");
      if (desc) desc.textContent = tr("Tinjau deadzone trigger rekomendasi di bawah, lalu klik Terapkan ke DS4.");
      if (badge) badge.textContent = tr("Selesai");
      if (cal.result) {
        if ($("ds4-cal-trig-res-dz")) {
          $("ds4-cal-trig-res-dz").textContent = `${(cal.result.trigger_deadzone * 100).toFixed(1)}%`;
        }
        if ($("ds4-cal-trig-res-meta")) {
          const lt = cal.result.lt;
          const rt = cal.result.rt;
          $("ds4-cal-trig-res-meta").textContent = `L2: ${(lt.rest_max * 100).toFixed(0)}% / ${(lt.max_pull * 100).toFixed(0)}% | R2: ${(rt.rest_max * 100).toFixed(0)}% / ${(rt.max_pull * 100).toFixed(0)}%`;
        }
      }
    }
  }

  function renderDs4TrigBars() {
    const cal = state.ds4TrigCal;
    const lt = Math.max(0, Math.min(1, state.ds4Live.raw_lt ?? state.ds4Live.lt ?? 0));
    const rt = Math.max(0, Math.min(1, state.ds4Live.raw_rt ?? state.ds4Live.rt ?? 0));
    if ($("ds4-cal-lt-bar")) $("ds4-cal-lt-bar").style.width = `${Math.round(lt * 100)}%`;
    if ($("ds4-cal-rt-bar")) $("ds4-cal-rt-bar").style.width = `${Math.round(rt * 100)}%`;
    if ($("ds4-cal-lt-val")) $("ds4-cal-lt-val").textContent = `${Math.round(lt * 100)}%`;
    if ($("ds4-cal-rt-val")) $("ds4-cal-rt-val").textContent = `${Math.round(rt * 100)}%`;
    if (cal) {
      if ($("ds4-cal-lt-count")) $("ds4-cal-lt-count").textContent = `${Math.min(3, cal.ltPulls)} / 3`;
      if ($("ds4-cal-rt-count")) $("ds4-cal-rt-count").textContent = `${Math.min(3, cal.rtPulls)} / 3`;
      if ($("ds4-cal-lt-peak")) $("ds4-cal-lt-peak").textContent = `${tr("Puncak:")} ${Math.round(cal.ltMax * 100)}%`;
      if ($("ds4-cal-rt-peak")) $("ds4-cal-rt-peak").textContent = `${tr("Puncak:")} ${Math.round(cal.rtMax * 100)}%`;
    }
  }

  function mountDs4TrigCal() {
    if (!state.ds4TrigCal) state.ds4TrigCal = createDs4TrigCalState();
    const readyBtn = $("ds4-cal-trig-ready-btn");
    const cancelBtn = $("ds4-cal-trig-cancel-btn");
    const applyBtn = $("ds4-cal-trig-apply-btn");
    const startWizard = () => {
      if (!state.ds4Live.connected) {
        showToast("Hubungkan DualShock 4 terlebih dahulu.", "error");
        return;
      }
      state.ds4TrigCal = createDs4TrigCalState();
      state.ds4TrigCal.step = "rest";
      state.ds4TrigCal.restEndAt = performance.now() + 2000;
      renderDs4TrigCalHeader();
    };
    if (readyBtn) readyBtn.onclick = startWizard;
    if (cancelBtn) {
      cancelBtn.onclick = () => {
        state.ds4TrigCal = createDs4TrigCalState();
        renderDs4TrigCalHeader();
        renderDs4TrigBars();
      };
    }
    if (applyBtn) {
      applyBtn.onclick = async () => {
        const cal = state.ds4TrigCal;
        if (!cal || !api() || !api().compute_and_apply_ds4_trigger_cal) return;
        const res = await api().compute_and_apply_ds4_trigger_cal(
          cal.ltRest, cal.ltPeaks, cal.rtRest, cal.rtPeaks, true
        );
        if (res && res.ok) {
          state.ds4Config = { ...state.ds4Config, ...(res.config || {}) };
          state.ds4TrigCal = createDs4TrigCalState();
          if (api().reset_ds4_stats) await api().reset_ds4_stats();
          showToast("Hasil kalibrasi trigger DS4 berhasil diterapkan.", "success");
          setRoute("ds4-monitor");
        } else {
          showToast((res && res.error) || "Gagal menerapkan kalibrasi trigger DS4.", "error");
        }
      };
    }
    renderDs4TrigCalHeader();
    renderDs4TrigBars();
  }

  async function tickDs4TrigCalibration() {
    const cal = state.ds4TrigCal;
    if (!cal) return;
    if (!state.ds4Live.connected && (cal.step === "rest" || cal.step === "pull")) {
      cal.step = "prep";
      showToast("DualShock 4 terputus saat kalibrasi.", "error");
      renderDs4TrigCalHeader();
      return;
    }
    const lt = Math.max(0, Math.min(1, state.ds4Live.raw_lt ?? state.ds4Live.lt ?? 0));
    const rt = Math.max(0, Math.min(1, state.ds4Live.raw_rt ?? state.ds4Live.rt ?? 0));
    if (cal.step === "prep") {
      syncDs4CalConnBadges("ds4-cal-trig-conn-badge", "ds4-cal-trig-bridge-badge");
    } else if (cal.step === "rest") {
      cal.ltRest.push(lt);
      cal.rtRest.push(rt);
      if (performance.now() >= cal.restEndAt) cal.step = "pull";
      renderDs4TrigCalHeader();
    } else if (cal.step === "pull") {
      cal.ltPeaks.push(lt);
      cal.rtPeaks.push(rt);
      if (lt > cal.ltMax) cal.ltMax = lt;
      if (rt > cal.rtMax) cal.rtMax = rt;
      if (lt >= 0.65) cal.ltArmed = true;
      else if (cal.ltArmed && lt <= 0.20) { cal.ltPulls += 1; cal.ltArmed = false; }
      if (rt >= 0.65) cal.rtArmed = true;
      else if (cal.rtArmed && rt <= 0.20) { cal.rtPulls += 1; cal.rtArmed = false; }
      if (cal.ltPulls >= 3 && cal.rtPulls >= 3) {
        cal.step = "computing";
        try {
          const res = await api().compute_and_apply_ds4_trigger_cal(
            cal.ltRest, cal.ltPeaks, cal.rtRest, cal.rtPeaks, false
          );
          if (res && res.ok) {
            cal.result = res;
            cal.step = "done";
          } else {
            cal.step = "prep";
            showToast((res && res.error) || "Gagal menghitung kalibrasi trigger DS4.", "error");
          }
        } catch (_err) {
          cal.step = "prep";
          showToast("Gagal menghitung kalibrasi trigger DS4.", "error");
        }
      }
      renderDs4TrigCalHeader();
    }
    renderDs4TrigBars();
  }

  const DS4_REMAP_DEFS = [
    ["cross", "Cross (X)", "A"],
    ["circle", "Circle (O)", "B"],
    ["square", "Square", "X"],
    ["triangle", "Triangle", "Y"],
    ["l1", "L1", "LB"],
    ["r1", "R1", "RB"],
    ["share", "Share", "BACK"],
    ["options", "Options", "START"],
    ["l3", "L3", "L3"],
    ["r3", "R3", "R3"],
    ["ps", "PS", "GUIDE"],
    ["touchpad", "Touchpad Klik", "NONE"],
    ["dpad_up", "D-Pad Atas", "DPAD_UP"],
    ["dpad_down", "D-Pad Bawah", "DPAD_DOWN"],
    ["dpad_left", "D-Pad Kiri", "DPAD_LEFT"],
    ["dpad_right", "D-Pad Kanan", "DPAD_RIGHT"],
  ];

  const X360_TARGET_OPTS = [
    ["A", "A"], ["B", "B"], ["X", "X"], ["Y", "Y"],
    ["LB", "LB"], ["RB", "RB"], ["BACK", "BACK"], ["START", "START"],
    ["L3", "L3"], ["R3", "R3"], ["GUIDE", "GUIDE"],
    ["DPAD_UP", "DPAD_UP"], ["DPAD_DOWN", "DPAD_DOWN"],
    ["DPAD_LEFT", "DPAD_LEFT"], ["DPAD_RIGHT", "DPAD_RIGHT"],
    ["NONE", "Nonaktif"],
  ];

  const DS4_LABEL_BY_KEY = Object.fromEntries(DS4_REMAP_DEFS.map(([k, lbl]) => [k, lbl]));

  function renderDs4RemapLive() {
    const l = state.ds4Live || {};
    const rawEl = $("ds4-remap-raw-pressed");
    const x360El = $("ds4-remap-x360-pressed");
    const statusEl = $("ds4-remap-live-status");

    const pressedRaw = [];
    if (l.buttons && typeof l.buttons === "object") {
      Object.entries(l.buttons).forEach(([k, v]) => {
        if (v) pressedRaw.push(DS4_LABEL_BY_KEY[k] || k.toUpperCase());
      });
    }
    if (rawEl) {
      rawEl.textContent = pressedRaw.length ? pressedRaw.join(", ") : "-";
    }

    const xBtns = Array.isArray(l.x360_buttons) ? l.x360_buttons : [];
    const xSet = new Set(xBtns);
    if (Number(l.x360_lt || 0) >= 0.25) xSet.add("LT");
    if (Number(l.x360_rt || 0) >= 0.25) xSet.add("RT");
    const displayX360 = Array.from(xSet);

    if (x360El) {
      x360El.textContent = displayX360.length ? displayX360.join(", ") : "-";
    }

    document.querySelectorAll("#ds4-remap-x360-strip [data-ds4-x360-chip]").forEach((chip) => {
      const key = chip.dataset.ds4X360Chip;
      chip.setAttribute("data-state", xSet.has(key) ? "holding" : "untested");
    });

    if (statusEl) {
      const mSlot = Number(l.active_macro_slot || 0);
      if (mSlot > 0) {
        statusEl.className = "ds4-badge ds4-badge-teal font-mono tabular-nums";
        statusEl.textContent = `${tr("Makro Aktif:")} #${mSlot}`;
      } else if (state.ds4Config && state.ds4Config.turbo_enabled) {
        statusEl.className = "ds4-badge ds4-badge-warn font-mono tabular-nums";
        statusEl.textContent = `Turbo ${Number(state.ds4Config.turbo_rate_hz || 12)} Hz`;
      } else {
        statusEl.className = "ds4-badge font-mono tabular-nums";
        statusEl.textContent = tr("Siap Uji");
      }
    }
  }

  function mountDs4Remap() {
    const grid = $("ds4-remap-grid");
    const trigSel = $("ds4-macro-trigger");
    const simpleTrigSel = $("ds4-simple-macro-trigger");
    const remaps = state.ds4Config.button_remaps || {};

    const DS4_LAYOUT_PRESETS = {
      default: {},
      "swap-xo": { cross: "B", circle: "A" },
      switch: { cross: "B", circle: "A", square: "Y", triangle: "X" },
      "fps-jump": { l1: "A", r1: "B", cross: "LB", circle: "RB" },
    };

    if (grid) {
      const optsHtml = X360_TARGET_OPTS
        .map(([val, lbl]) => `<option value="${val}">${escHtml(tr(lbl))}</option>`)
        .join("");
      grid.innerHTML = DS4_REMAP_DEFS.map(([key, label]) => `
        <div class="flex flex-col gap-1">
          <div class="flex items-center justify-between gap-2">
            <label for="ds4-remap-${key}" class="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">${escHtml(tr(label))}</label>
            <span data-ds4-remap-tag="${key}" class="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Default</span>
          </div>
          <select id="ds4-remap-${key}" data-ds4-remap="${key}" class="h-9 px-3 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline font-mono text-mono-md">
            ${optsHtml}
          </select>
        </div>`).join("");
    }

    const collectRemaps = () => {
      const out = {};
      DS4_REMAP_DEFS.forEach(([key, _lbl, defTarget]) => {
        const el = document.querySelector(`[data-ds4-remap="${key}"]`);
        if (el && el.value && el.value !== defTarget) out[key] = el.value;
      });
      return out;
    };

    const syncDs4ConfigStatusUI = () => {
      const curRemaps = collectRemaps();
      const remapCount = Object.keys(curRemaps).length;
      const mapBadge = $("ds4-status-mapping-badge");
      const simpleMapState = $("ds4-simple-remap-state");
      const advMapState = $("ds4-adv-remap-state");
      const mapCls = remapCount > 0 ? "ds4-badge ds4-badge-teal font-mono" : "ds4-badge font-mono";
      if (mapBadge) {
        mapBadge.className = mapCls;
        mapBadge.textContent = remapCount > 0 ? tr(`Mapping: Custom (${remapCount} diubah)`) : tr("Mapping: Default");
      }
      if (simpleMapState) {
        simpleMapState.className = mapCls;
        simpleMapState.textContent = remapCount > 0 ? tr(`Custom (${remapCount} diubah)`) : tr("Default");
      }
      if (advMapState) {
        advMapState.className = mapCls;
        advMapState.textContent = remapCount > 0 ? tr(`Custom (${remapCount} diubah)`) : tr("Default");
      }

      const list = Array.isArray(state.ds4Config.macros) ? state.ds4Config.macros : [];
      const configuredMacros = list.filter((m) => m && String(m.sequence || "").trim());
      const activeMacros = configuredMacros.filter((m) => Boolean(m.enabled));
      const macroBadge = $("ds4-status-macro-badge");
      const simpleMacroState = $("ds4-simple-macro-state");
      const macroCls = activeMacros.length > 0 ? "ds4-badge ds4-badge-teal font-mono" : "ds4-badge font-mono";
      if (macroBadge) {
        macroBadge.className = macroCls;
        macroBadge.textContent = activeMacros.length > 0
          ? tr(`Makro: Custom (${activeMacros.length} aktif)`)
          : tr("Makro: Default (Kosong)");
      }
      if (simpleMacroState) {
        simpleMacroState.className = macroCls;
        simpleMacroState.textContent = activeMacros.length > 0
          ? tr(`Custom (${activeMacros.length} aktif)`)
          : tr("Default (Kosong)");
      }

      const turboOn = Boolean(state.ds4Config.turbo_enabled);
      const turboBtns = Array.isArray(state.ds4Config.turbo_buttons) ? state.ds4Config.turbo_buttons : [];
      const turboRateHz = Number(state.ds4Config.turbo_rate_hz || 12);
      const turboBadge = $("ds4-status-turbo-badge");
      if (turboBadge) {
        if (turboOn && turboBtns.length > 0) {
          turboBadge.className = "ds4-badge ds4-badge-warn font-mono";
          turboBadge.textContent = tr(`Turbo: Custom (${turboBtns.length} tombol @ ${turboRateHz}Hz)`);
        } else {
          turboBadge.className = "ds4-badge font-mono";
          turboBadge.textContent = tr("Turbo: Default (Mati)");
        }
      }

      // Simple Mode active macro summary box
      const activeBox = $("ds4-simple-macro-active-box");
      if (activeBox) {
        if (!configuredMacros.length) {
          activeBox.innerHTML = `<p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">${escHtml(tr("Posisi Default: Belum ada makro aktif. Pilih tombol pemicu lalu klik Gunakan Preset di bawah."))}</p>`;
        } else {
          activeBox.innerHTML = configuredMacros.map((m) => {
            const trigLbl = tr(DS4_LABEL_BY_KEY[m.trigger] || String(m.trigger || "").toUpperCase());
            const loopInfo = Number(m.loop_ms || 0) > 0
              ? `Loop ${Number(m.loop_ms)} ms`
              : tr("Sekali jalan");
            const badgeCls = m.enabled ? "ds4-badge ds4-badge-ok font-mono" : "ds4-badge font-mono";
            const badgeTxt = tr(m.enabled ? "Aktif" : "Nonaktif");
            return `
              <div class="ds4-cal-status-row">
                <div class="flex flex-wrap items-center gap-gutter-sm min-w-0">
                  <span class="${badgeCls}">${escHtml(badgeTxt)}</span>
                  <span class="font-label text-label-md">${escHtml(tr(`Makro ${m.slot}`))}</span>
                  <span class="font-mono text-mono-sm text-signal-teal">${escHtml(trigLbl)} -&gt; ${escHtml(String(m.sequence || ""))}</span>
                  <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">(${escHtml(loopInfo)})</span>
                </div>
                <button type="button" data-ds4-del-macro-slot="${Number(m.slot)}" class="ds4-btn-secondary">${escHtml(tr("Hapus"))}</button>
              </div>`;
          }).join("");
          activeBox.querySelectorAll("[data-ds4-del-macro-slot]").forEach((btn) => {
            btn.onclick = async () => {
              const delSlot = Number(btn.dataset.ds4DelMacroSlot);
              const nextList = (Array.isArray(state.ds4Config.macros) ? state.ds4Config.macros : [])
                .filter((item) => Number(item.slot) !== delSlot);
              const res = await api().update_ds4_config({ macros: nextList });
              if (res && res.ok) {
                state.ds4Config = { ...state.ds4Config, ...(res.config || {}) };
                syncMacroSlot();
                showToast(tr(`Makro ${delSlot} dihapus.`), "success");
              }
            };
          });
        }
      }

      // Highlight matching Simple Mode macro preset card
      const slot1 = list.find((m) => Number(m.slot) === 1 && m.enabled);
      document.querySelectorAll("[data-ds4-simple-macro-card]").forEach((card) => {
        const seq = String(card.dataset.ds4SimpleMacroCard || "").trim();
        const lp = Number(card.dataset.loop || 0);
        const isMatch = Boolean(slot1 && String(slot1.sequence || "").trim() === seq && Number(slot1.loop_ms || 0) === lp);
        card.classList.toggle("border-2", isMatch);
        card.classList.toggle("border-signal-teal", isMatch);
        const btn = card.querySelector("[data-ds4-simple-macro]");
        if (btn) btn.textContent = tr(isMatch ? "Sedang Dipakai" : "Gunakan Preset");
      });

      // Advance Mode 4-slot overview grid
      const overview = $("ds4-macro-slots-overview");
      const curSlot = Number($("ds4-macro-slot") ? $("ds4-macro-slot").value : 1);
      if (overview) {
        overview.innerHTML = [1, 2, 3, 4].map((slotNum) => {
          const found = list.find((m) => Number(m.slot) === slotNum && String(m.sequence || "").trim());
          const selected = slotNum === curSlot;
          const statusCls = found ? (found.enabled ? "ds4-badge ds4-badge-ok font-mono" : "ds4-badge font-mono") : "ds4-badge font-mono";
          const statusTxt = found ? tr(found.enabled ? "Aktif" : "Nonaktif") : tr("Kosong");
          const trigLbl = found ? tr(DS4_LABEL_BY_KEY[found.trigger] || String(found.trigger || "").toUpperCase()) : "";
          const detail = found ? `${trigLbl} -> ${found.sequence}` : tr("Kosong (Default)");
          return `
            <button type="button" data-ds4-pick-slot="${slotNum}" class="ds4-macro-slot-card${selected ? " active" : ""}">
              <div class="flex items-center justify-between gap-2 w-full">
                <span class="font-label text-label-md">${escHtml(tr(`Makro ${slotNum}`))}</span>
                <span class="${statusCls}">${escHtml(statusTxt)}</span>
              </div>
              <span class="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate w-full">${escHtml(detail)}</span>
            </button>`;
        }).join("");
        overview.querySelectorAll("[data-ds4-pick-slot]").forEach((btn) => {
          btn.onclick = () => {
            if ($("ds4-macro-slot")) {
              $("ds4-macro-slot").value = String(btn.dataset.ds4PickSlot);
              syncMacroSlot();
            }
          };
        });
      }
    };

    const syncRemapHighlights = () => {
      const cur = collectRemaps();
      DS4_REMAP_DEFS.forEach(([key, _lbl, defTarget]) => {
        const el = document.querySelector(`[data-ds4-remap="${key}"]`);
        const isChanged = Boolean(el && el.value && el.value !== defTarget);
        if (el) el.classList.toggle("ds4-remap-changed", isChanged);
        const tag = document.querySelector(`[data-ds4-remap-tag="${key}"]`);
        if (tag) {
          tag.textContent = tr(isChanged ? "Custom" : "Default");
          tag.className = isChanged
            ? "font-mono text-mono-sm text-signal-teal"
            : "font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant";
        }
      });
      const curEntries = Object.entries(cur).sort();
      const curKey = JSON.stringify(curEntries);
      document.querySelectorAll("[data-ds4-layout]").forEach((btn) => {
        const presetMap = DS4_LAYOUT_PRESETS[btn.dataset.ds4Layout] || {};
        const pKey = JSON.stringify(Object.entries(presetMap).sort());
        btn.classList.toggle("active", curKey === pKey);
      });
      syncDs4ConfigStatusUI();
    };

    const persistRemaps = async (toastMsg = "") => {
      const nextRemaps = collectRemaps();
      if (!api() || !api().update_ds4_config) return;
      const res = await api().update_ds4_config({ button_remaps: nextRemaps });
      if (res && res.ok) {
        state.ds4Config = { ...state.ds4Config, ...(res.config || {}) };
        if (toastMsg) showToast(toastMsg, "success");
      } else if (res && !res.ok) {
        showToast(res.error || "Gagal menyimpan pemetaan tombol DS4.", "error");
      }
    };

    const hydrateRemaps = (mapObj) => {
      DS4_REMAP_DEFS.forEach(([key, _lbl, defTarget]) => {
        const el = document.querySelector(`[data-ds4-remap="${key}"]`);
        if (el) {
          el.value = mapObj[key] || defTarget;
          el.dataset.prevVal = el.value;
        }
      });
      syncRemapHighlights();
    };
    hydrateRemaps(remaps);

    wireDs4ConfigModeToggle("ds4-remap-mode-toggle", "ds4-remap-simple-panel", "ds4-remap-advance-panel");

    DS4_REMAP_DEFS.forEach(([key, _lbl, defTarget]) => {
      const el = document.querySelector(`[data-ds4-remap="${key}"]`);
      if (!el) return;
      el.onchange = async () => {
        const prevVal = el.dataset.prevVal || defTarget;
        const newVal = el.value;
        if (newVal !== prevVal && newVal !== "NONE" && prevVal !== "NONE") {
          const conflict = Array.from(document.querySelectorAll("[data-ds4-remap]"))
            .find((other) => other !== el && other.value === newVal);
          if (conflict) {
            conflict.value = prevVal;
            conflict.dataset.prevVal = prevVal;
          }
        }
        el.dataset.prevVal = newVal;
        syncRemapHighlights();
        await persistRemaps();
      };
    });

    document.querySelectorAll("[data-ds4-layout]").forEach((btn) => {
      btn.onclick = async () => {
        const preset = btn.dataset.ds4Layout;
        const map = DS4_LAYOUT_PRESETS[preset] || {};
        hydrateRemaps(map);
        await persistRemaps("Preset tata letak DS4 diterapkan.");
      };
    });

    if ($("ds4-reset-mapping-only-btn")) {
      $("ds4-reset-mapping-only-btn").onclick = async () => {
        hydrateRemaps({});
        await persistRemaps("Mapping tombol dikembalikan ke default.");
      };
    }
    if ($("ds4-clear-macros-only-btn")) {
      $("ds4-clear-macros-only-btn").onclick = async () => {
        const res = await api().update_ds4_config({ macros: [] });
        if (res && res.ok) {
          state.ds4Config = { ...state.ds4Config, ...(res.config || {}) };
          syncMacroSlot();
          showToast("Semua makro dihapus (kembali ke default).", "success");
        } else {
          showToast((res && res.error) || "Gagal menghapus makro DS4.", "error");
        }
      };
    }
    if ($("ds4-remap-reset-btn")) {
      $("ds4-remap-reset-btn").onclick = async () => {
        hydrateRemaps({});
        localTurboBtns.clear();
        if (turboWrap) {
          turboWrap.querySelectorAll("[data-ds4-turbo-btn]").forEach((btn) => btn.classList.remove("active"));
        }
        if (turboToggle) turboToggle.checked = false;
        if (turboState) turboState.textContent = tr("Nonaktif");
        const res = await api().update_ds4_config({
          button_remaps: {},
          macros: [],
          turbo_enabled: false,
          turbo_buttons: [],
        });
        if (res && res.ok) {
          state.ds4Config = { ...state.ds4Config, ...(res.config || {}) };
          syncMacroSlot();
          syncRemapHighlights();
          showToast("Mapping tombol, makro, dan turbo dikembalikan ke default.", "success");
        } else {
          showToast((res && res.error) || "Gagal mereset setelan DS4.", "error");
        }
      };
    }
    if ($("ds4-remap-save-btn")) {
      $("ds4-remap-save-btn").onclick = async () => {
        const patch = {
          button_remaps: collectRemaps(),
          turbo_enabled: Boolean($("ds4-turbo-toggle") && $("ds4-turbo-toggle").checked),
          turbo_rate_hz: Number($("ds4-turbo-rate") ? $("ds4-turbo-rate").value : 12),
          turbo_buttons: Array.from(localTurboBtns),
          shortcuts_enabled: Boolean($("ds4-shortcuts-toggle") && $("ds4-shortcuts-toggle").checked),
        };
        const res = await api().update_ds4_config(patch);
        if (res && res.ok) {
          state.ds4Config = { ...state.ds4Config, ...(res.config || {}) };
          syncRemapHighlights();
          showToast("Pemetaan tombol DS4 disimpan.", "success");
        } else {
          showToast((res && res.error) || "Gagal menyimpan pemetaan tombol DS4.", "error");
        }
      };
    }

    const TURBO_KEYS = [
      ["cross", "Cross"], ["circle", "Circle"], ["square", "Square"], ["triangle", "Triangle"],
      ["l1", "L1"], ["r1", "R1"], ["l3", "L3"], ["r3", "R3"],
      ["dpad_up", "Up"], ["dpad_down", "Down"], ["dpad_left", "Left"], ["dpad_right", "Right"],
    ];
    const localTurboBtns = new Set(Array.isArray(state.ds4Config.turbo_buttons) ? state.ds4Config.turbo_buttons : []);
    const turboWrap = $("ds4-turbo-buttons");
    const turboToggle = $("ds4-turbo-toggle");
    const turboState = $("ds4-turbo-state");
    const turboRate = $("ds4-turbo-rate");
    const turboRateVal = $("ds4-turbo-rate-val");
    const scToggle = $("ds4-shortcuts-toggle");
    const scState = $("ds4-shortcuts-state");

    if (turboWrap) {
      turboWrap.innerHTML = TURBO_KEYS.map(([k, lbl]) => `
        <button type="button" data-ds4-turbo-btn="${k}" class="ds4-turbo-chip${localTurboBtns.has(k) ? " active" : ""}">${escHtml(lbl)}</button>`).join("");
      turboWrap.querySelectorAll("[data-ds4-turbo-btn]").forEach((btn) => {
        btn.onclick = async () => {
          const k = btn.dataset.ds4TurboBtn;
          if (localTurboBtns.has(k)) localTurboBtns.delete(k);
          else localTurboBtns.add(k);
          btn.classList.toggle("active", localTurboBtns.has(k));
          const res = await api().update_ds4_config({ turbo_buttons: Array.from(localTurboBtns) });
          if (res && res.ok) {
            state.ds4Config = { ...state.ds4Config, ...(res.config || {}) };
            syncDs4ConfigStatusUI();
          }
        };
      });
    }
    if (turboToggle) {
      const tOn = Boolean(state.ds4Config.turbo_enabled);
      turboToggle.checked = tOn;
      if (turboState) turboState.textContent = tr(tOn ? "Aktif" : "Nonaktif");
      turboToggle.onchange = async (e) => {
        const want = Boolean(e.target.checked);
        if (turboState) turboState.textContent = tr(want ? "Aktif" : "Nonaktif");
        const res = await api().update_ds4_config({ turbo_enabled: want });
        if (res && res.ok) {
          state.ds4Config = { ...state.ds4Config, ...(res.config || {}) };
          syncDs4ConfigStatusUI();
        }
      };
    }
    if (turboRate) {
      const rate = Number(state.ds4Config.turbo_rate_hz ?? 12);
      turboRate.value = String(rate);
      if (turboRateVal) turboRateVal.textContent = `${rate} Hz`;
      turboRate.oninput = (e) => { if (turboRateVal) turboRateVal.textContent = `${e.target.value} Hz`; };
      turboRate.onchange = async (e) => {
        const res = await api().update_ds4_config({ turbo_rate_hz: Number(e.target.value) });
        if (res && res.ok) {
          state.ds4Config = { ...state.ds4Config, ...(res.config || {}) };
          syncDs4ConfigStatusUI();
        }
      };
    }
    if (scToggle) {
      const sOn = state.ds4Config.shortcuts_enabled !== false;
      scToggle.checked = sOn;
      if (scState) scState.textContent = tr(sOn ? "Aktif" : "Nonaktif");
      scToggle.onchange = async (e) => {
        const want = Boolean(e.target.checked);
        if (scState) scState.textContent = tr(want ? "Aktif" : "Nonaktif");
        const res = await api().update_ds4_config({ shortcuts_enabled: want });
        if (res && res.ok) state.ds4Config = { ...state.ds4Config, ...(res.config || {}) };
      };
    }

    const trigOptsHtml = DS4_REMAP_DEFS
      .map(([key, label]) => `<option value="${key}">${escHtml(tr(label))}</option>`)
      .join("");
    if (trigSel) trigSel.innerHTML = trigOptsHtml;
    if (simpleTrigSel) simpleTrigSel.innerHTML = trigOptsHtml;

    const slotSel = $("ds4-macro-slot");
    const enChk = $("ds4-macro-enabled");
    const loopInp = $("ds4-macro-loop");
    const seqInp = $("ds4-macro-seq");

    const syncMacroSlot = () => {
      const slot = Number(slotSel ? slotSel.value : 1);
      const list = Array.isArray(state.ds4Config.macros) ? state.ds4Config.macros : [];
      const found = list.find((m) => Number(m.slot) === slot);
      if (enChk) enChk.checked = found ? Boolean(found.enabled) : false;
      if (trigSel) trigSel.value = found ? String(found.trigger || "touchpad") : "touchpad";
      if (loopInp) loopInp.value = found ? String(found.loop_ms || 0) : "0";
      if (seqInp) seqInp.value = found ? String(found.sequence || "") : "";
      if (simpleTrigSel) {
        const slot1 = list.find((m) => Number(m.slot) === 1);
        simpleTrigSel.value = slot1 ? String(slot1.trigger || "touchpad") : "touchpad";
      }
      syncDs4ConfigStatusUI();
    };
    syncMacroSlot();
    if (slotSel) slotSel.onchange = syncMacroSlot;
    if (simpleTrigSel) {
      simpleTrigSel.onchange = async () => {
        const list = Array.isArray(state.ds4Config.macros) ? state.ds4Config.macros : [];
        const slot1 = list.find((m) => Number(m.slot) === 1 && String(m.sequence || "").trim());
        if (!slot1) return;
        const nextList = list.map((m) =>
          Number(m.slot) === 1 ? { ...m, trigger: String(simpleTrigSel.value || "touchpad") } : m
        );
        const res = await api().update_ds4_config({ macros: nextList });
        if (res && res.ok) {
          state.ds4Config = { ...state.ds4Config, ...(res.config || {}) };
          syncMacroSlot();
        }
      };
    }

    document.querySelectorAll("[data-ds4-simple-macro]").forEach((btn) => {
      btn.onclick = async () => {
        const seq = String(btn.dataset.ds4SimpleMacro || "").trim();
        const loopMs = Number(btn.dataset.loop || 0) || 0;
        const trig = String(simpleTrigSel ? simpleTrigSel.value : "touchpad");
        const list = (Array.isArray(state.ds4Config.macros) ? state.ds4Config.macros : [])
          .filter((m) => Number(m.slot) !== 1);
        list.push({ slot: 1, enabled: true, trigger: trig, sequence: seq, loop_ms: loopMs });
        const res = await api().update_ds4_config({ macros: list });
        if (res && res.ok) {
          state.ds4Config = { ...state.ds4Config, ...(res.config || {}) };
          syncMacroSlot();
          showToast("Makro DS4 Slot 1 disimpan.", "success");
        } else {
          showToast((res && res.error) || "Gagal menyimpan makro DS4.", "error");
        }
      };
    });
    if ($("ds4-simple-macro-clear")) {
      $("ds4-simple-macro-clear").onclick = async () => {
        const list = (Array.isArray(state.ds4Config.macros) ? state.ds4Config.macros : [])
          .filter((m) => Number(m.slot) !== 1);
        const res = await api().update_ds4_config({ macros: list });
        if (res && res.ok) {
          state.ds4Config = { ...state.ds4Config, ...(res.config || {}) };
          syncMacroSlot();
          showToast("Makro DS4 Slot 1 dihapus.", "success");
        } else {
          showToast((res && res.error) || "Gagal menghapus makro DS4.", "error");
        }
      };
    }

    document.querySelectorAll("[data-ds4-macro-preset]").forEach((btn) => {
      btn.onclick = () => {
        if (seqInp) seqInp.value = btn.dataset.ds4MacroPreset || "";
        if (loopInp) loopInp.value = btn.dataset.ds4MacroLoop || "0";
        if (enChk) enChk.checked = true;
      };
    });

    if ($("ds4-macro-save-btn")) {
      $("ds4-macro-save-btn").onclick = async () => {
        const slot = Number(slotSel ? slotSel.value : 1);
        const seq = String(seqInp ? seqInp.value : "").trim();
        if (seq && api().validate_ds4_macro) {
          const valRes = await api().validate_ds4_macro(seq);
          if (!valRes || !valRes.ok) {
            showToast((valRes && valRes.error) || "Urutan makro tidak valid.", "error");
            return;
          }
        }
        const list = (Array.isArray(state.ds4Config.macros) ? state.ds4Config.macros : [])
          .filter((m) => Number(m.slot) !== slot);
        if (seq) {
          list.push({
            slot,
            enabled: Boolean(enChk && enChk.checked),
            trigger: String(trigSel ? trigSel.value : "touchpad"),
            sequence: seq,
            loop_ms: Number(loopInp ? loopInp.value : 0) || 0,
          });
        }
        const res = await api().update_ds4_config({ macros: list });
        if (res && res.ok) {
          state.ds4Config = { ...state.ds4Config, ...(res.config || {}) };
          syncMacroSlot();
          showToast(`Makro DS4 Slot ${slot} disimpan.`, "success");
        } else {
          showToast((res && res.error) || "Gagal menyimpan makro DS4.", "error");
        }
      };
    }

    if ($("ds4-macro-clear-btn")) {
      $("ds4-macro-clear-btn").onclick = async () => {
        const slot = Number(slotSel ? slotSel.value : 1);
        const list = (Array.isArray(state.ds4Config.macros) ? state.ds4Config.macros : [])
          .filter((m) => Number(m.slot) !== slot);
        const res = await api().update_ds4_config({ macros: list });
        if (res && res.ok) {
          state.ds4Config = { ...state.ds4Config, ...(res.config || {}) };
          syncMacroSlot();
          showToast(`Makro DS4 Slot ${slot} dihapus.`, "success");
        } else {
          showToast((res && res.error) || "Gagal menghapus makro DS4.", "error");
        }
      };
    }

    renderDs4RemapLive();
  }

  function mountDs4Lightbar() {
    wireDs4ConfigModeToggle("ds4-lightbar-mode-toggle", "ds4-lightbar-simple-panel", "ds4-lightbar-advance-panel");
    const picker = $("ds4-color-picker");
    const hexOut = $("ds4-hex-readout");
    const preview = $("ds4-lightbar-preview");
    const simplePreview = $("ds4-simple-lightbar-preview");
    const simpleBadge = $("ds4-simple-lb-badge");
    const bright = $("ds4-brightness-slider");
    const brightVal = $("ds4-brightness-val");
    const rumL = $("ds4-rumble-left");
    const rumLVal = $("ds4-rumble-left-val");
    const rumR = $("ds4-rumble-right");
    const rumRVal = $("ds4-rumble-right-val");

    let localLbMode = state.ds4Config.lightbar_mode === "battery" ? "battery" : "static";

    const syncSimpleLightbarHighlights = (hex, bPct) => {
      const upper = String(hex || "#00439C").toUpperCase();
      let lbKey = "";
      if (localLbMode === "battery") lbKey = "battery";
      else if (upper === "#000000" || Number(bPct) === 0) lbKey = "off";
      else if (upper === "#00439C") lbKey = "ps-blue";
      else if (upper === "#14B8A6") lbKey = "teal";
      document.querySelectorAll("[data-ds4-simple-lb]").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.ds4SimpleLb === lbKey);
      });

      const lv = Number(rumL ? rumL.value : 80);
      const rv = Number(rumR ? rumR.value : 80);
      document.querySelectorAll("[data-ds4-simple-vib]").forEach((btn) => {
        const target = Number(btn.dataset.ds4SimpleVib);
        btn.classList.toggle("active", lv === rv && lv === target);
      });
    };

    const syncPreview = (hex, bPct) => {
      const upper = String(hex || "#00439C").toUpperCase();
      if (picker) picker.value = upper.toLowerCase();
      if (hexOut) hexOut.textContent = upper;
      if (preview) {
        preview.style.backgroundColor = upper;
        preview.style.opacity = String(Math.max(0, Math.min(1, Number(bPct) / 100)));
      }
      if (simplePreview) {
        simplePreview.style.backgroundColor = localLbMode === "battery" ? "#22C55E" : upper;
        simplePreview.style.opacity = localLbMode === "battery"
          ? "1"
          : String(Math.max(0, Math.min(1, Number(bPct) / 100)));
      }
      if (simpleBadge) {
        simpleBadge.textContent = localLbMode === "battery" ? tr("Ikut Level Baterai") : upper;
      }
      if (brightVal) brightVal.textContent = `${bPct}%`;
      document.querySelectorAll("[data-ds4-swatch]").forEach((s) => {
        s.classList.toggle("active", (s.dataset.ds4Swatch || "").toUpperCase() === upper);
      });
      syncSimpleLightbarHighlights(upper, bPct);
    };

    const curHex = state.ds4Config.lightbar_hex || "#00439C";
    const curBright = Number(state.ds4Config.lightbar_brightness ?? 100);
    if (bright) bright.value = String(curBright);
    if (rumL) rumL.value = String(state.ds4Config.rumble_left_pct ?? 80);
    if (rumLVal) rumLVal.textContent = `${state.ds4Config.rumble_left_pct ?? 80}%`;
    if (rumR) rumR.value = String(state.ds4Config.rumble_right_pct ?? 80);
    if (rumRVal) rumRVal.textContent = `${state.ds4Config.rumble_right_pct ?? 80}%`;
    syncPreview(curHex, curBright);

    if (picker) {
      picker.oninput = (e) => syncPreview(e.target.value, Number(bright ? bright.value : 100));
    }
    if (bright) {
      bright.oninput = (e) => syncPreview(picker ? picker.value : curHex, Number(e.target.value));
    }
    document.querySelectorAll("[data-ds4-swatch]").forEach((btn) => {
      btn.onclick = () => {
        const hex = btn.dataset.ds4Swatch || "#00439C";
        syncPreview(hex, Number(bright ? bright.value : 100));
      };
    });
    if (rumL) rumL.oninput = (e) => {
      if (rumLVal) rumLVal.textContent = `${e.target.value}%`;
      syncSimpleLightbarHighlights(picker ? picker.value : curHex, Number(bright ? bright.value : 100));
    };
    if (rumR) rumR.oninput = (e) => {
      if (rumRVal) rumRVal.textContent = `${e.target.value}%`;
      syncSimpleLightbarHighlights(picker ? picker.value : curHex, Number(bright ? bright.value : 100));
    };

    const syncLbModeBtns = () => {
      document.querySelectorAll("[data-ds4-lb-mode]").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.ds4LbMode === localLbMode);
      });
    };
    syncLbModeBtns();
    document.querySelectorAll("[data-ds4-lb-mode]").forEach((btn) => {
      btn.onclick = async () => {
        localLbMode = btn.dataset.ds4LbMode === "battery" ? "battery" : "static";
        syncLbModeBtns();
        syncPreview(picker ? picker.value : curHex, Number(bright ? bright.value : 100));
        if (api() && api().update_ds4_config) {
          const res = await api().update_ds4_config({ lightbar_mode: localLbMode });
          if (res && res.ok) state.ds4Config = { ...state.ds4Config, ...(res.config || {}) };
        }
      };
    });

    document.querySelectorAll("[data-ds4-simple-lb]").forEach((btn) => {
      btn.onclick = async () => {
        const key = btn.dataset.ds4SimpleLb;
        let hex = picker ? String(picker.value || "#00439C").toUpperCase() : curHex;
        let bPct = 100;
        if (key === "ps-blue") { hex = "#00439C"; bPct = 100; localLbMode = "static"; }
        else if (key === "teal") { hex = "#14B8A6"; bPct = 100; localLbMode = "static"; }
        else if (key === "battery") { bPct = 100; localLbMode = "battery"; }
        else if (key === "off") { hex = "#000000"; bPct = 0; localLbMode = "static"; }
        if (bright) bright.value = String(bPct);
        syncLbModeBtns();
        syncPreview(hex, bPct);
        if (localLbMode === "static" && api() && api().set_ds4_lightbar) {
          await api().set_ds4_lightbar(hex, bPct);
        }
        if (api() && api().update_ds4_config) {
          const res = await api().update_ds4_config({
            lightbar_hex: hex,
            lightbar_brightness: bPct,
            lightbar_mode: localLbMode,
          });
          if (res && res.ok) {
            state.ds4Config = { ...state.ds4Config, ...(res.config || {}) };
            showToast(tr("Tema Lightbar DS4 diterapkan."), "success");
          } else {
            showToast((res && res.error) || tr("Gagal menyimpan setelan Lightbar."), "error");
          }
        }
      };
    });

    document.querySelectorAll("[data-ds4-simple-vib]").forEach((btn) => {
      btn.onclick = async () => {
        const v = Number(btn.dataset.ds4SimpleVib);
        if (rumL) rumL.value = String(v);
        if (rumR) rumR.value = String(v);
        if (rumLVal) rumLVal.textContent = `${v}%`;
        if (rumRVal) rumRVal.textContent = `${v}%`;
        syncSimpleLightbarHighlights(picker ? picker.value : curHex, Number(bright ? bright.value : 100));
        if (api() && api().update_ds4_config) {
          const res = await api().update_ds4_config({ rumble_left_pct: v, rumble_right_pct: v });
          if (res && res.ok) {
            state.ds4Config = { ...state.ds4Config, ...(res.config || {}) };
            showToast(tr("Preset getaran DS4 diterapkan."), "success");
          } else {
            showToast((res && res.error) || tr("Gagal menyimpan setelan DS4."), "error");
          }
        }
      };
    });

    if ($("ds4-simple-rumble-test-btn")) {
      $("ds4-simple-rumble-test-btn").onclick = async () => {
        if (!state.ds4Live.connected) {
          showToast(tr("Hubungkan DualShock 4 terlebih dahulu untuk mengetes getaran."), "error");
          return;
        }
        const lPct = Number(rumL ? rumL.value : 80);
        const rPct = Number(rumR ? rumR.value : 80);
        if (lPct === 0 && rPct === 0) {
          showToast(tr("Kekuatan getaran sedang diatur ke 0% (Mati)."), "info");
          return;
        }
        if (api() && api().test_ds4_rumble) {
          const res = await api().test_ds4_rumble(lPct, rPct, 500);
          if (res && !res.ok) showToast(res.error || tr("Gagal mengirim getaran ke DS4."), "error");
        }
      };
    }

    const lowFlashToggle = $("ds4-lb-low-flash-toggle");
    if (lowFlashToggle) {
      lowFlashToggle.checked = state.ds4Config.lightbar_low_battery_flash !== false;
      lowFlashToggle.onchange = async (e) => {
        const want = Boolean(e.target.checked);
        if (api() && api().update_ds4_config) {
          const res = await api().update_ds4_config({ lightbar_low_battery_flash: want });
          if (res && res.ok) state.ds4Config = { ...state.ds4Config, ...(res.config || {}) };
        }
      };
    }

    const ptToggle = $("ds4-rumble-passthrough-toggle");
    if (ptToggle) {
      ptToggle.checked = state.ds4Config.rumble_passthrough_enabled !== false;
      ptToggle.onchange = async (e) => {
        const want = Boolean(e.target.checked);
        if (api() && api().update_ds4_config) {
          const res = await api().update_ds4_config({ rumble_passthrough_enabled: want });
          if (res && res.ok) state.ds4Config = { ...state.ds4Config, ...(res.config || {}) };
        }
      };
    }

    const holdBtn = $("ds4-rumble-hold-btn");
    const syncHoldBtn = () => {
      if (!holdBtn) return;
      holdBtn.classList.toggle("active", Boolean(state.ds4InfiniteRumble));
      const span = holdBtn.querySelector("span:last-child");
      if (span) span.textContent = tr(state.ds4InfiniteRumble ? "Hentikan Getar" : "Tahan Getar");
    };
    syncHoldBtn();
    if (holdBtn) {
      holdBtn.onclick = async () => {
        if (!state.ds4Live.connected && !state.ds4InfiniteRumble) {
          showToast("Hubungkan DualShock 4 terlebih dahulu untuk mengetes getaran.", "error");
          return;
        }
        const next = !state.ds4InfiniteRumble;
        state.ds4InfiniteRumble = next;
        syncHoldBtn();
        const lPct = Number(rumL ? rumL.value : 80);
        const rPct = Number(rumR ? rumR.value : 80);
        if (api() && api().set_ds4_rumble_continuous) {
          await api().set_ds4_rumble_continuous(next, lPct, rPct);
        }
      };
    }

    if ($("ds4-test-rumble-btn")) {
      $("ds4-test-rumble-btn").onclick = async () => {
        if (!state.ds4Live.connected) {
          showToast("Hubungkan DualShock 4 terlebih dahulu untuk mengetes getaran.", "error");
          return;
        }
        const lPct = Number(rumL ? rumL.value : 80);
        const rPct = Number(rumR ? rumR.value : 80);
        if (api() && api().test_ds4_rumble) {
          const res = await api().test_ds4_rumble(lPct, rPct, 400);
          if (res && !res.ok) showToast(res.error || "Gagal mengirim getaran ke DS4.", "error");
        }
      };
    }

    if ($("ds4-lightbar-apply-btn")) {
      $("ds4-lightbar-apply-btn").onclick = async () => {
        const hex = String(picker ? picker.value : "#00439C").toUpperCase();
        const bPct = Number(bright ? bright.value : 100);
        const lPct = Number(rumL ? rumL.value : 80);
        const rPct = Number(rumR ? rumR.value : 80);
        if (api() && api().set_ds4_lightbar) {
          await api().set_ds4_lightbar(hex, bPct);
        }
        if (api() && api().update_ds4_config) {
          const res = await api().update_ds4_config({
            lightbar_hex: hex,
            lightbar_brightness: bPct,
            rumble_left_pct: lPct,
            rumble_right_pct: rPct,
            lightbar_mode: localLbMode,
            lightbar_low_battery_flash: Boolean(lowFlashToggle ? lowFlashToggle.checked : true),
            rumble_passthrough_enabled: Boolean(ptToggle ? ptToggle.checked : true),
          });
          if (res && res.ok) {
            state.ds4Config = { ...state.ds4Config, ...(res.config || {}) };
            showToast("Lightbar & setelan getaran DS4 disimpan.", "success");
          } else {
            showToast((res && res.error) || "Gagal menyimpan setelan Lightbar.", "error");
          }
        }
      };
    }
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
      $("collapse-btn").onclick = () => {
        const collapsed = $("sidebar").classList.toggle("collapsed");
        $("collapse-btn").setAttribute("aria-expanded", String(!collapsed));
      };
    }
    if ($("switch-controller-btn")) {
      $("switch-controller-btn").onclick = () => openControllerGate();
    }
    const closeModal = $("close-choice-modal");
    const hideCloseModal = () => {
      if (closeModal) closeModal.hidden = true;
    };
    window.__padn1tyOpenClosePrompt = () => {
      if (!closeModal) return;
      closeModal.hidden = false;
      applyDomTranslation(closeModal);
    };
    if ($("close-choice-cancel-btn")) {
      $("close-choice-cancel-btn").onclick = hideCloseModal;
    }
    if ($("close-choice-tray-btn")) {
      $("close-choice-tray-btn").onclick = async () => {
        hideCloseModal();
        if (api() && api().minimize_to_tray_now) {
          await api().minimize_to_tray_now();
        }
      };
    }
    if ($("close-choice-quit-btn")) {
      $("close-choice-quit-btn").onclick = async () => {
        hideCloseModal();
        if (api() && api().quit_app_now) {
          await api().quit_app_now();
        }
      };
    }
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && closeModal && !closeModal.hidden) {
        hideCloseModal();
      }
    });
    document.querySelectorAll("[data-select-mode]").forEach((btn) => {
      btn.onclick = () => selectControllerMode(btn.dataset.selectMode);
    });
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
      const ds4ApplyPath = e.target.closest("[data-ds4-prof-apply]")?.dataset.ds4ProfApply;
      if (ds4ApplyPath) {
        const res = await api().apply_ds4_profile(ds4ApplyPath);
        if (res && res.ok) {
          state.ds4Config = { ...state.ds4Config, ...(res.config || {}) };
          showToast("Profil DS4 diterapkan.", "success");
        } else showToast((res && res.error) || "Gagal menerapkan profil DS4", "error");
        return;
      }
      const ds4ExpPath = e.target.closest("[data-ds4-prof-export]")?.dataset.ds4ProfExport;
      if (ds4ExpPath) {
        const res = await api().export_ds4_profile_dialog(ds4ExpPath);
        if (res && res.ok && !res.cancelled) showToast("Profil DS4 berhasil diekspor.", "success");
        else if (res && !res.ok) showToast(res.error || "Gagal mengekspor profil DS4", "error");
        return;
      }
      const ds4DelPath = e.target.closest("[data-ds4-prof-del]")?.dataset.ds4ProfDel;
      if (ds4DelPath) {
        const ok = await showConfirm("Hapus Profil", "Yakin ingin menghapus file profil ini?");
        if (!ok) return;
        const res = await api().delete_ds4_profile(ds4DelPath);
        if (res && res.ok) {
          const listRes = await api().list_ds4_profiles();
          if (listRes && listRes.ok) { state.ds4Profiles = listRes.profiles || []; renderProfilesLists(); }
          showToast("Profil DS4 dihapus.", "success");
        } else showToast((res && res.error) || "Gagal menghapus profil DS4", "error");
        return;
      }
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

  async function syncDs4ConfigFromBackend() {
    if (!api() || !api().get_ds4_config) return;
    const res = await api().get_ds4_config();
    if (!res || !res.ok || !res.config) return;
    state.ds4Config = { ...state.ds4Config, ...res.config };
    const c = state.ds4Config;
    if (state.route === "ds4-touchpad") {
      const pct = Math.round(Number(c.touchpad_sensitivity || 1.2) * 100);
      if ($("ds4-tp-enable-toggle")) $("ds4-tp-enable-toggle").checked = Boolean(c.touchpad_mouse_enabled);
      if ($("ds4-tp-sens")) $("ds4-tp-sens").value = String(pct);
      if ($("ds4-tp-sens-val")) $("ds4-tp-sens-val").textContent = `${pct}%`;
      if ($("ds4-tp-tap")) $("ds4-tp-tap").checked = c.touchpad_tap_click !== false;
      if ($("ds4-tp-scroll")) $("ds4-tp-scroll").checked = c.touchpad_scroll_enabled !== false;
      renderDs4TouchpadLive();
    } else if (state.route === "ds4-gyro") {
      const pct = Math.round(Number(c.gyro_sensitivity || 1.0) * 100);
      if ($("ds4-gyro-enable-toggle")) $("ds4-gyro-enable-toggle").checked = Boolean(c.gyro_enabled);
      if ($("ds4-gyro-sens")) $("ds4-gyro-sens").value = String(pct);
      if ($("ds4-gyro-sens-val")) $("ds4-gyro-sens-val").textContent = `${pct}%`;
      document.querySelectorAll("[data-ds4-gyro-mode]").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.ds4GyroMode === (c.gyro_mode || "mouse"));
      });
      document.querySelectorAll("[data-ds4-gyro-act]").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.ds4GyroAct === (c.gyro_activation || "l2"));
      });
      renderDs4GyroLive();
    } else if (
      state.route === "ds4-sticks" ||
      state.route === "ds4-remap" ||
      state.route === "ds4-lightbar" ||
      state.route === "profil"
    ) {
      setRoute(state.route);
    }
  }

  function formatShortcutToast(scEvt) {
    const action = String((scEvt && scEvt.action) || "");
    const detail = String((scEvt && scEvt.detail) || "");
    const isOn = detail.toUpperCase() === "ON";
    if (action === "toggle_touchpad") {
      return tr(isOn ? "Touchpad Mouse: Aktif" : "Touchpad Mouse: Nonaktif");
    }
    if (action === "toggle_gyro") {
      return tr(isOn ? "Gyroscope: Aktif" : "Gyroscope: Nonaktif");
    }
    if (action === "prev_profile" || action === "next_profile" || action === "cycle_profile") {
      return `${tr("Profil DS4:")} ${detail}`;
    }
    if (action === "auto_profile") {
      return `${tr("Auto-Profil:")} ${detail}`;
    }
    return [action, detail].filter(Boolean).join(": ");
  }

  function startRenderLoop() {
    const loop = async () => {
      requestAnimationFrame(loop);
      if (!pollingInFlight && api() && state.controllerMode) {
        pollingInFlight = true;
        try {
          if (state.controllerMode === "ds4") {
            if (api().get_ds4_live_state) {
              state.ds4Live = await api().get_ds4_live_state();
              const scEvt = state.ds4Live && state.ds4Live.last_shortcut_event;
              if (scEvt && typeof scEvt.seq === "number") {
                if (state.lastShortcutSeq === null) {
                  state.lastShortcutSeq = scEvt.seq;
                } else if (scEvt.seq > state.lastShortcutSeq) {
                  state.lastShortcutSeq = scEvt.seq;
                  await syncDs4ConfigFromBackend();
                  const label = formatShortcutToast(scEvt);
                  if (label) showToast(`${tr("Shortcut aktif:")} ${label}`, "info");
                }
              }
              updateStatusPill();
              if (state.route === "ds4-monitor") renderDs4MonitorLive();
              else if (state.route === "ds4-cal-stick") await tickDs4StickCalibration();
              else if (state.route === "ds4-cal-trigger") await tickDs4TrigCalibration();
              else if (state.route === "ds4-touchpad") renderDs4TouchpadLive();
              else if (state.route === "ds4-gyro") renderDs4GyroLive();
              else if (state.route === "ds4-remap") renderDs4RemapLive();
              else if (state.route === "setelan") renderDs4SettingsLive(false);
            }
          } else {
            state.live = await api().get_live_state();
            updateStatusPill();
            if (state.route === "tes-controller") renderMonitorLive();
            else if (state.route === "kalibrasi-stik") await tickStickCalibration();
            else if (state.route === "kalibrasi-trigger") await tickTriggerCalibration();
          }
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
    // Always show Startup Controller Selector Gate on every launch
    openControllerGate();
    startRenderLoop();
  }

  if (window.pywebview && window.pywebview.api) initApp();
  else window.addEventListener("pywebviewready", initApp, { once: true });
})();
