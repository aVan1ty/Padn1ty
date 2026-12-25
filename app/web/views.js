// Pre-rendered route view templates.
window.APP_VIEWS = {"tes-controller": "<main class=\"flex-1 p-page-margin flex flex-col gap-gutter-lg max-w-full\">\n\n        <!-- Page Header -->\n        <div class=\"flex items-center justify-between gap-gutter-lg\">\n          <div class=\"flex flex-col gap-gutter-xs\">\n            <h1 class=\"font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"headline-lg\">Tes Controller</h1>\n            <p class=\"font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"body-sm\">Gerakkan stik, tarik trigger, atau tekan tombol untuk mengetes semua input.</p>\n          </div>\n          <div class=\"flex items-center gap-gutter-sm shrink-0\">\n            <!-- Slot Selector -->\n            <div class=\"relative inline-flex items-center\">\n              <select id=\"slot-selector\" aria-label=\"Pilih slot profil\" class=\"h-9 pl-3 pr-9 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline font-mono text-mono-md focus:outline-none focus:ring-2 focus:ring-signal-teal cursor-pointer\">\n                <option value=\"0\" selected>Controller 1</option>\n                <option value=\"1\">Controller 2</option>\n                <option value=\"2\">Controller 3</option>\n                <option value=\"3\">Controller 4</option>\n              </select>\n            </div>\n\n            <!-- Reset Button -->\n            <button id=\"reset-test-btn\" type=\"button\" data-component-id=\"button-secondary\" data-component-type=\"button\" data-component-variant=\"secondary\" class=\"inline-flex items-center justify-center gap-gutter-xs px-gutter-md h-9 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline font-label text-label-md transition-colors duration-state-change hover:border-light-outline-strong dark:hover:border-dark-outline-strong\">\n              <span class=\"material-symbols-outlined text-[16px]\" aria-hidden=\"true\">restart_alt</span>\n              <span data-design-text-token=\"label-md\">Reset</span>\n            </button>\n          </div>\n        </div>\n\n        <!-- Top Row: Side-by-Side Analog Stick Visualizer Cards -->\n        <section class=\"grid grid-cols-12 gap-gutter-lg items-stretch\" aria-label=\"Diagnostik Stik Analog\">\n\n          <!-- Stik Kiri -->\n          <article data-component-id=\"card-elevated\" data-component-type=\"card\" data-component-variant=\"elevated\" class=\"col-span-6 h-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-md p-gutter-xl flex flex-col justify-between gap-gutter-md\">\n            <header class=\"flex items-center justify-between gap-gutter-sm\">\n              <div>\n                <h2 class=\"font-title text-title-md text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"title-md\">Stik Kiri</h2>\n                <p class=\"font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"body-sm\">Jangkauan radial &amp; kestabilan titik pusat</p>\n              </div>\n              <span data-component-id=\"badge-success\" data-component-type=\"badge\" data-component-variant=\"success\" role=\"status\" class=\"inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container\">\n                <span class=\"font-label text-label-md\" data-design-text-token=\"label-md\">Terpusat</span>\n              </span>\n            </header>\n\n            <!-- Circular Visualizer + Tabular Readouts -->\n            <div class=\"grid grid-cols-12 gap-gutter-lg items-center\">\n              <div class=\"col-span-5 flex items-center justify-center\">\n                <div id=\"left-stick-well\" class=\"relative w-40 h-40 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline flex items-center justify-center cursor-crosshair select-none\">\n                  <svg viewBox=\"0 0 180 180\" class=\"w-full h-full\" aria-label=\"Grafik jangkauan Stik Kiri\">\n                    <circle cx=\"90\" cy=\"90\" r=\"78\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1\" class=\"text-light-outline dark:text-dark-outline\" stroke-dasharray=\"3 3\"></circle>\n                    <circle cx=\"90\" cy=\"90\" r=\"52\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1\" class=\"text-light-outline dark:text-dark-outline\"></circle>\n                    <circle cx=\"90\" cy=\"90\" r=\"26\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1\" class=\"text-light-outline dark:text-dark-outline\"></circle>\n                    <line x1=\"12\" y1=\"90\" x2=\"168\" y2=\"90\" stroke=\"currentColor\" stroke-width=\"1\" class=\"text-light-outline dark:text-dark-outline\"></line>\n                    <line x1=\"90\" y1=\"12\" x2=\"90\" y2=\"168\" stroke=\"currentColor\" stroke-width=\"1\" class=\"text-light-outline dark:text-dark-outline\"></line>\n                    <!-- Live Radial Coverage Trace Polygon -->\n                    <polygon points=\"90,14 128,22 156,50 166,90 155,129 128,156 90,166 52,155 24,129 14,90 25,51 53,23\" fill=\"rgba(20,184,166,0.12)\" stroke=\"#14B8A6\" stroke-width=\"1.5\" stroke-linejoin=\"round\"></polygon>\n                    <!-- Center Reference Dot -->\n                    <circle cx=\"90\" cy=\"90\" r=\"2.5\" fill=\"currentColor\" class=\"text-light-on-surface-variant dark:text-dark-on-surface-variant\" opacity=\"0.5\"></circle>\n                    <!-- Live Stick Vector -->\n                    <line id=\"left-stick-line\" x1=\"90\" y1=\"90\" x2=\"88\" y2=\"89\" stroke=\"#14B8A6\" stroke-width=\"2\"></line>\n                    <circle id=\"left-stick-dot\" cx=\"88\" cy=\"89\" r=\"5\" fill=\"#14B8A6\"></circle>\n                  </svg>\n                </div>\n              </div>\n\n              <!-- Readouts + 4 Directional Reach Chips -->\n              <div class=\"col-span-7 flex flex-col gap-gutter-md\">\n                <div class=\"grid grid-cols-3 gap-gutter-sm p-gutter-md rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline\">\n                  <div class=\"flex flex-col gap-gutter-xs\">\n                    <span class=\"font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"label-sm\">Koordinat XY</span>\n                    <span id=\"left-xy\" class=\"font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums\" data-design-text-token=\"mono-md\">-0.02, +0.01</span>\n                  </div>\n                  <div class=\"flex flex-col gap-gutter-xs\">\n                    <span class=\"font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"label-sm\">Circularity</span>\n                    <span id=\"left-circ\" class=\"font-mono text-mono-md text-light-success dark:text-dark-success tabular-nums\" data-design-text-token=\"mono-md\">96.2%</span>\n                  </div>\n                  <div class=\"flex flex-col gap-gutter-xs\">\n                    <span class=\"font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"label-sm\">Resting Jitter</span>\n                    <span id=\"left-jitter\" class=\"font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums\" data-design-text-token=\"mono-md\">0.4%</span>\n                  </div>\n                </div>\n\n                <!-- 4 Directional Reach Chips -->\n                <div class=\"grid grid-cols-4 gap-gutter-xs\">\n                  <div class=\"flex flex-col items-center py-gutter-xs px-gutter-sm rounded-sm bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline\">\n                    <span class=\"font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"label-sm\">Kiri</span>\n                    <span class=\"font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface tabular-nums\" data-design-text-token=\"mono-sm\">99%</span>\n                  </div>\n                  <div class=\"flex flex-col items-center py-gutter-xs px-gutter-sm rounded-sm bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline\">\n                    <span class=\"font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"label-sm\">Kanan</span>\n                    <span class=\"font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface tabular-nums\" data-design-text-token=\"mono-sm\">100%</span>\n                  </div>\n                  <div class=\"flex flex-col items-center py-gutter-xs px-gutter-sm rounded-sm bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline\">\n                    <span class=\"font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"label-sm\">Atas</span>\n                    <span class=\"font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface tabular-nums\" data-design-text-token=\"mono-sm\">98%</span>\n                  </div>\n                  <div class=\"flex flex-col items-center py-gutter-xs px-gutter-sm rounded-sm bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline\">\n                    <span class=\"font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"label-sm\">Bawah</span>\n                    <span class=\"font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface tabular-nums\" data-design-text-token=\"mono-sm\">100%</span>\n                  </div>\n                </div>\n              </div>\n            </div>\n          </article>\n\n          <!-- Stik Kanan -->\n          <article data-component-id=\"card-elevated\" data-component-type=\"card\" data-component-variant=\"elevated\" class=\"col-span-6 h-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-md p-gutter-xl flex flex-col justify-between gap-gutter-md\">\n            <header class=\"flex items-center justify-between gap-gutter-sm\">\n              <div>\n                <h2 class=\"font-title text-title-md text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"title-md\">Stik Kanan</h2>\n                <p class=\"font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"body-sm\">Jangkauan radial &amp; kestabilan titik pusat</p>\n              </div>\n              <span data-component-id=\"badge-success\" data-component-type=\"badge\" data-component-variant=\"success\" role=\"status\" class=\"inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container\">\n                <span class=\"font-label text-label-md\" data-design-text-token=\"label-md\">Terpusat</span>\n              </span>\n            </header>\n\n            <!-- Circular Visualizer + Tabular Readouts -->\n            <div class=\"grid grid-cols-12 gap-gutter-lg items-center\">\n              <div class=\"col-span-5 flex items-center justify-center\">\n                <div id=\"right-stick-well\" class=\"relative w-40 h-40 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline flex items-center justify-center cursor-crosshair select-none\">\n                  <svg viewBox=\"0 0 180 180\" class=\"w-full h-full\" aria-label=\"Grafik jangkauan Stik Kanan\">\n                    <circle cx=\"90\" cy=\"90\" r=\"78\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1\" class=\"text-light-outline dark:text-dark-outline\" stroke-dasharray=\"3 3\"></circle>\n                    <circle cx=\"90\" cy=\"90\" r=\"52\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1\" class=\"text-light-outline dark:text-dark-outline\"></circle>\n                    <circle cx=\"90\" cy=\"90\" r=\"26\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1\" class=\"text-light-outline dark:text-dark-outline\"></circle>\n                    <line x1=\"12\" y1=\"90\" x2=\"168\" y2=\"90\" stroke=\"currentColor\" stroke-width=\"1\" class=\"text-light-outline dark:text-dark-outline\"></line>\n                    <line x1=\"90\" y1=\"12\" x2=\"90\" y2=\"168\" stroke=\"currentColor\" stroke-width=\"1\" class=\"text-light-outline dark:text-dark-outline\"></line>\n                    <!-- Live Radial Coverage Trace Polygon -->\n                    <polygon points=\"90,15 127,24 155,52 164,90 156,127 129,154 90,165 51,156 26,127 15,90 24,53 52,25\" fill=\"rgba(20,184,166,0.12)\" stroke=\"#14B8A6\" stroke-width=\"1.5\" stroke-linejoin=\"round\"></polygon>\n                    <!-- Center Reference Dot -->\n                    <circle cx=\"90\" cy=\"90\" r=\"2.5\" fill=\"currentColor\" class=\"text-light-on-surface-variant dark:text-dark-on-surface-variant\" opacity=\"0.5\"></circle>\n                    <!-- Live Stick Vector -->\n                    <line id=\"right-stick-line\" x1=\"90\" y1=\"90\" x2=\"91\" y2=\"91\" stroke=\"#14B8A6\" stroke-width=\"2\"></line>\n                    <circle id=\"right-stick-dot\" cx=\"91\" cy=\"91\" r=\"5\" fill=\"#14B8A6\"></circle>\n                  </svg>\n                </div>\n              </div>\n\n              <!-- Readouts + 4 Directional Reach Chips -->\n              <div class=\"col-span-7 flex flex-col gap-gutter-md\">\n                <div class=\"grid grid-cols-3 gap-gutter-sm p-gutter-md rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline\">\n                  <div class=\"flex flex-col gap-gutter-xs\">\n                    <span class=\"font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"label-sm\">Koordinat XY</span>\n                    <span id=\"right-xy\" class=\"font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums\" data-design-text-token=\"mono-md\">+0.01, -0.01</span>\n                  </div>\n                  <div class=\"flex flex-col gap-gutter-xs\">\n                    <span class=\"font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"label-sm\">Circularity</span>\n                    <span id=\"right-circ\" class=\"font-mono text-mono-md text-light-success dark:text-dark-success tabular-nums\" data-design-text-token=\"mono-md\">95.6%</span>\n                  </div>\n                  <div class=\"flex flex-col gap-gutter-xs\">\n                    <span class=\"font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"label-sm\">Resting Jitter</span>\n                    <span id=\"right-jitter\" class=\"font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums\" data-design-text-token=\"mono-md\">0.5%</span>\n                  </div>\n                </div>\n\n                <!-- 4 Directional Reach Chips -->\n                <div class=\"grid grid-cols-4 gap-gutter-xs\">\n                  <div class=\"flex flex-col items-center py-gutter-xs px-gutter-sm rounded-sm bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline\">\n                    <span class=\"font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"label-sm\">Kiri</span>\n                    <span class=\"font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface tabular-nums\" data-design-text-token=\"mono-sm\">98%</span>\n                  </div>\n                  <div class=\"flex flex-col items-center py-gutter-xs px-gutter-sm rounded-sm bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline\">\n                    <span class=\"font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"label-sm\">Kanan</span>\n                    <span class=\"font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface tabular-nums\" data-design-text-token=\"mono-sm\">99%</span>\n                  </div>\n                  <div class=\"flex flex-col items-center py-gutter-xs px-gutter-sm rounded-sm bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline\">\n                    <span class=\"font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"label-sm\">Atas</span>\n                    <span class=\"font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface tabular-nums\" data-design-text-token=\"mono-sm\">100%</span>\n                  </div>\n                  <div class=\"flex flex-col items-center py-gutter-xs px-gutter-sm rounded-sm bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline\">\n                    <span class=\"font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"label-sm\">Bawah</span>\n                    <span class=\"font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface tabular-nums\" data-design-text-token=\"mono-sm\">99%</span>\n                  </div>\n                </div>\n              </div>\n            </div>\n          </article>\n\n        </section>\n\n        <!-- Bottom Full-Width Card: Trigger & Tombol -->\n        <article data-component-id=\"card-elevated\" data-component-type=\"card\" data-component-variant=\"elevated\" class=\"bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-md p-gutter-xl flex flex-col gap-gutter-lg\">\n          <!-- Header + Right Stats -->\n          <header class=\"flex items-center justify-between gap-gutter-md\">\n            <div class=\"flex items-center gap-gutter-lg\">\n              <h2 class=\"font-title text-title-md text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"title-md\">Trigger &amp; Tombol</h2>\n              <!-- 3-State Color Legend -->\n              <div class=\"flex items-center gap-gutter-md\">\n                <span class=\"inline-flex items-center gap-gutter-xs font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"label-md\">\n                  <span class=\"w-2.5 h-2.5 rounded-sm bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline-strong dark:border-dark-outline-strong\" aria-hidden=\"true\"></span>\n                  Belum dites\n                </span>\n                <span class=\"inline-flex items-center gap-gutter-xs font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"label-md\">\n                  <span class=\"w-2.5 h-2.5 rounded-sm bg-light-primary dark:bg-dark-primary\" aria-hidden=\"true\"></span>\n                  Sedang ditekan\n                </span>\n                <span class=\"inline-flex items-center gap-gutter-xs font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"label-md\">\n                  <span class=\"w-2.5 h-2.5 rounded-sm bg-light-success-container dark:bg-dark-success-container border border-emerald-verified\" aria-hidden=\"true\"></span>\n                  Sudah teruji\n                </span>\n              </div>\n            </div>\n\n            <div class=\"flex items-center gap-gutter-sm shrink-0\">\n              <span class=\"inline-flex items-center px-gutter-sm py-gutter-xs rounded-sm bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline font-mono text-mono-sm text-light-primary dark:text-dark-primary tabular-nums\">\n                <span id=\"pressed-stat-text\" class=\"font-mono text-mono-sm\" data-design-text-token=\"mono-sm\">Ditekan: LB, RB</span>\n              </span>\n              <span id=\"tested-counter\" data-component-id=\"badge-numeric\" data-component-type=\"badge\" data-component-variant=\"numeric\" role=\"status\" class=\"inline-flex items-center justify-center px-gutter-sm py-gutter-xs rounded-sm bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container font-mono tabular-nums\">\n                <span id=\"tested-count-text\" class=\"font-mono text-mono-sm\" data-design-text-token=\"mono-sm\">Teruji: 6/14</span>\n              </span>\n            </div>\n          </header>\n\n          <!-- Two Sleek Horizontal Live Analog Progress Bars (LT & RT) -->\n          <div class=\"grid grid-cols-2 gap-gutter-xl\">\n            <div class=\"flex flex-col gap-gutter-xs\">\n              <div class=\"flex items-center justify-between\">\n                <label for=\"lt-slider\" class=\"font-label text-label-md text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"label-md\">LT (Trigger Kiri)</label>\n                <span id=\"lt-val\" class=\"font-mono text-mono-md text-light-primary dark:text-dark-primary tabular-nums\" data-design-text-token=\"mono-md\">64%</span>\n              </div>\n              <div class=\"relative h-2.5 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline overflow-hidden\">\n                <div id=\"lt-bar\" class=\"h-full bg-light-primary dark:bg-dark-primary rounded-full transition-colors duration-state-change\" style=\"width: 64%;\"></div>\n              </div>\n              <input id=\"lt-slider\" type=\"range\" min=\"0\" max=\"100\" value=\"64\" aria-label=\"Simulasi Trigger Kiri LT\" class=\"w-full h-1.5 accent-signal-teal cursor-pointer opacity-70 hover:opacity-100\">\n            </div>\n\n            <div class=\"flex flex-col gap-gutter-xs\">\n              <div class=\"flex items-center justify-between\">\n                <label for=\"rt-slider\" class=\"font-label text-label-md text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"label-md\">RT (Trigger Kanan)</label>\n                <span id=\"rt-val\" class=\"font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums\" data-design-text-token=\"mono-md\">0%</span>\n              </div>\n              <div class=\"relative h-2.5 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline overflow-hidden\">\n                <div id=\"rt-bar\" class=\"h-full bg-light-primary dark:bg-dark-primary rounded-full transition-colors duration-state-change\" style=\"width: 0%;\"></div>\n              </div>\n              <input id=\"rt-slider\" type=\"range\" min=\"0\" max=\"100\" value=\"0\" aria-label=\"Simulasi Trigger Kanan RT\" class=\"w-full h-1.5 accent-signal-teal cursor-pointer opacity-70 hover:opacity-100\">\n            </div>\n          </div>\n\n          <!-- 14-Button Controller-Inspired Cluster -->\n          <div class=\"grid grid-cols-12 gap-gutter-lg items-center pt-gutter-sm border-t border-light-outline dark:border-dark-outline\">\n\n            <!-- Left Cluster: LB, D-Pad (UP/LEFT/RIGHT/DOWN), L3 -->\n            <div class=\"col-span-4 flex flex-col items-center gap-gutter-sm\">\n              <button type=\"button\" data-btn=\"LB\" data-tested=\"false\" data-pressed=\"true\" class=\"keycap-btn w-28 h-9 flex items-center justify-center rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-mono text-mono-md transition-colors duration-state-change\">\n                <span class=\"font-mono text-mono-md\" data-design-text-token=\"mono-md\">LB</span>\n              </button>\n              <div class=\"grid grid-cols-3 gap-gutter-xs w-44\">\n                <div></div>\n                <button type=\"button\" data-btn=\"UP\" data-tested=\"false\" data-pressed=\"false\" class=\"keycap-btn h-9 flex items-center justify-center rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline text-light-on-surface-variant dark:text-dark-on-surface-variant font-mono text-mono-sm transition-colors duration-state-change\">\n                  <span class=\"font-mono text-mono-sm\" data-design-text-token=\"mono-sm\">UP</span>\n                </button>\n                <div></div>\n                <button type=\"button\" data-btn=\"LEFT\" data-tested=\"true\" data-pressed=\"false\" class=\"keycap-btn h-9 flex items-center justify-center rounded bg-light-success-container dark:bg-dark-success-container border border-emerald-verified text-light-on-success-container dark:text-dark-on-success-container font-mono text-mono-sm transition-colors duration-state-change\">\n                  <span class=\"font-mono text-mono-sm\" data-design-text-token=\"mono-sm\">LEFT</span>\n                </button>\n                <button type=\"button\" data-btn=\"DOWN\" data-tested=\"false\" data-pressed=\"false\" class=\"keycap-btn h-9 flex items-center justify-center rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline text-light-on-surface-variant dark:text-dark-on-surface-variant font-mono text-mono-sm transition-colors duration-state-change\">\n                  <span class=\"font-mono text-mono-sm\" data-design-text-token=\"mono-sm\">DOWN</span>\n                </button>\n                <button type=\"button\" data-btn=\"RIGHT\" data-tested=\"true\" data-pressed=\"false\" class=\"keycap-btn h-9 flex items-center justify-center rounded bg-light-success-container dark:bg-dark-success-container border border-emerald-verified text-light-on-success-container dark:text-dark-on-success-container font-mono text-mono-sm transition-colors duration-state-change\">\n                  <span class=\"font-mono text-mono-sm\" data-design-text-token=\"mono-sm\">RIGHT</span>\n                </button>\n              </div>\n              <button type=\"button\" data-btn=\"L3\" data-tested=\"true\" data-pressed=\"false\" class=\"keycap-btn w-20 h-8 flex items-center justify-center rounded-full bg-light-success-container dark:bg-dark-success-container border border-emerald-verified text-light-on-success-container dark:text-dark-on-success-container font-mono text-mono-sm transition-colors duration-state-change\">\n                <span class=\"font-mono text-mono-sm\" data-design-text-token=\"mono-sm\">L3</span>\n              </button>\n            </div>\n\n            <!-- Center Cluster: BACK & START -->\n            <div class=\"col-span-4 flex items-center justify-center gap-gutter-md\">\n              <button type=\"button\" data-btn=\"BACK\" data-tested=\"false\" data-pressed=\"false\" class=\"keycap-btn w-24 h-9 flex items-center justify-center rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline text-light-on-surface-variant dark:text-dark-on-surface-variant font-mono text-mono-sm transition-colors duration-state-change\">\n                <span class=\"font-mono text-mono-sm\" data-design-text-token=\"mono-sm\">BACK</span>\n              </button>\n              <button type=\"button\" data-btn=\"START\" data-tested=\"false\" data-pressed=\"false\" class=\"keycap-btn w-24 h-9 flex items-center justify-center rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline text-light-on-surface-variant dark:text-dark-on-surface-variant font-mono text-mono-sm transition-colors duration-state-change\">\n                <span class=\"font-mono text-mono-sm\" data-design-text-token=\"mono-sm\">START</span>\n              </button>\n            </div>\n\n            <!-- Right Cluster: RB, ABXY Diamond (Y/X/B/A), R3 -->\n            <div class=\"col-span-4 flex flex-col items-center gap-gutter-sm\">\n              <button type=\"button\" data-btn=\"RB\" data-tested=\"false\" data-pressed=\"true\" class=\"keycap-btn w-28 h-9 flex items-center justify-center rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-mono text-mono-md transition-colors duration-state-change\">\n                <span class=\"font-mono text-mono-md\" data-design-text-token=\"mono-md\">RB</span>\n              </button>\n              <div class=\"grid grid-cols-3 gap-gutter-xs w-44\">\n                <div></div>\n                <button type=\"button\" data-btn=\"Y\" data-tested=\"false\" data-pressed=\"false\" class=\"keycap-btn h-9 flex items-center justify-center rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline text-light-on-surface-variant dark:text-dark-on-surface-variant font-mono text-mono-md transition-colors duration-state-change\">\n                  <span class=\"font-mono text-mono-md\" data-design-text-token=\"mono-md\">Y</span>\n                </button>\n                <div></div>\n                <button type=\"button\" data-btn=\"X\" data-tested=\"false\" data-pressed=\"false\" class=\"keycap-btn h-9 flex items-center justify-center rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline text-light-on-surface-variant dark:text-dark-on-surface-variant font-mono text-mono-md transition-colors duration-state-change\">\n                  <span class=\"font-mono text-mono-md\" data-design-text-token=\"mono-md\">X</span>\n                </button>\n                <div></div>\n                <button type=\"button\" data-btn=\"B\" data-tested=\"true\" data-pressed=\"false\" class=\"keycap-btn h-9 flex items-center justify-center rounded bg-light-success-container dark:bg-dark-success-container border border-emerald-verified text-light-on-success-container dark:text-dark-on-success-container font-mono text-mono-md transition-colors duration-state-change\">\n                  <span class=\"font-mono text-mono-md\" data-design-text-token=\"mono-md\">B</span>\n                </button>\n                <div></div>\n                <button type=\"button\" data-btn=\"A\" data-tested=\"true\" data-pressed=\"false\" class=\"keycap-btn h-9 flex items-center justify-center rounded bg-light-success-container dark:bg-dark-success-container border border-emerald-verified text-light-on-success-container dark:text-dark-on-success-container font-mono text-mono-md transition-colors duration-state-change\">\n                  <span class=\"font-mono text-mono-md\" data-design-text-token=\"mono-md\">A</span>\n                </button>\n                <div></div>\n              </div>\n              <button type=\"button\" data-btn=\"R3\" data-tested=\"true\" data-pressed=\"false\" class=\"keycap-btn w-20 h-8 flex items-center justify-center rounded-full bg-light-success-container dark:bg-dark-success-container border border-emerald-verified text-light-on-success-container dark:text-dark-on-success-container font-mono text-mono-sm transition-colors duration-state-change\">\n                <span class=\"font-mono text-mono-sm\" data-design-text-token=\"mono-sm\">R3</span>\n              </button>\n            </div>\n\n          </div>\n        </article>\n\n      </main>", "kalibrasi-stik": "<main class=\"flex-1 p-page-margin flex flex-col justify-between gap-gutter-lg max-w-full\">\n\n        <!-- Top Wizard Header: Title, 5-Step Horizontal Stepper, Batal -->\n        <div class=\"flex flex-col gap-gutter-md\">\n          <div class=\"flex items-center justify-between gap-gutter-lg\">\n            <h1 class=\"font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"headline-lg\">Kalibrasi Stik Otomatis</h1>\n            <button id=\"cancel-wizard-btn\" type=\"button\" data-component-id=\"button-secondary\" data-component-type=\"button\" data-component-variant=\"secondary\" class=\"inline-flex items-center justify-center gap-gutter-xs px-gutter-md h-9 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline font-label text-label-md transition-colors duration-state-change hover:border-light-outline-strong dark:hover:border-dark-outline-strong shrink-0\">\n              <span class=\"material-symbols-outlined text-[16px]\" aria-hidden=\"true\">close</span>\n              <span data-design-text-token=\"label-md\">Batal</span>\n            </button>\n          </div>\n\n          <!-- Horizontal 5-Step Stepper -->\n          <div class=\"grid grid-cols-5 gap-gutter-sm p-gutter-sm rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline\" role=\"tablist\" aria-label=\"Tahapan kalibrasi stik\">\n            <button type=\"button\" data-step=\"1\" class=\"step-tab flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container border border-emerald-verified/40 transition-colors duration-state-change\">\n              <span class=\"material-symbols-outlined text-[16px] shrink-0\" aria-hidden=\"true\">check_circle</span>\n              <span class=\"font-label text-label-md\" data-design-text-token=\"label-md\">1. Persiapan</span>\n            </button>\n            <button type=\"button\" data-step=\"2\" class=\"step-tab flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container border border-emerald-verified/40 transition-colors duration-state-change\">\n              <span class=\"material-symbols-outlined text-[16px] shrink-0\" aria-hidden=\"true\">check_circle</span>\n              <span class=\"font-label text-label-md\" data-design-text-token=\"label-md\">2. Diam</span>\n            </button>\n            <button type=\"button\" data-step=\"3\" aria-selected=\"true\" class=\"step-tab flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container border border-signal-teal transition-colors duration-state-change\">\n              <span class=\"w-2 h-2 rounded-full bg-signal-teal shrink-0\" aria-hidden=\"true\"></span>\n              <span class=\"font-label text-label-md\" data-design-text-token=\"label-md\">3. Stik Kiri 5x</span>\n            </button>\n            <button type=\"button\" data-step=\"4\" class=\"step-tab flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant border border-light-outline dark:border-dark-outline transition-colors duration-state-change\">\n              <span class=\"w-2 h-2 rounded-full bg-light-outline-strong dark:bg-dark-outline-strong shrink-0\" aria-hidden=\"true\"></span>\n              <span class=\"font-label text-label-md\" data-design-text-token=\"label-md\">4. Stik Kanan 5x</span>\n            </button>\n            <button type=\"button\" data-step=\"5\" class=\"step-tab flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant border border-light-outline dark:border-dark-outline transition-colors duration-state-change\">\n              <span class=\"w-2 h-2 rounded-full bg-light-outline-strong dark:bg-dark-outline-strong shrink-0\" aria-hidden=\"true\"></span>\n              <span class=\"font-label text-label-md\" data-design-text-token=\"label-md\">5. Selesai</span>\n            </button>\n          </div>\n        </div>\n\n        <!-- Instruction Banner -->\n        <section id=\"instruction-banner\" class=\"bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-md px-gutter-xl py-gutter-lg flex items-center justify-between gap-gutter-lg\">\n          <div class=\"flex items-center gap-gutter-lg\">\n            <div class=\"w-11 h-11 rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container flex items-center justify-center shrink-0\">\n              <span id=\"banner-icon\" class=\"material-symbols-outlined text-[24px]\" aria-hidden=\"true\">rotate_right</span>\n            </div>\n            <div class=\"flex flex-col gap-gutter-xs\">\n              <h2 id=\"step-headline\" class=\"font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"headline-md\">Putar Stik Kiri 5 Kali Penuh</h2>\n              <p id=\"step-description\" class=\"font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"body-md\">Gerakkan stik kiri menyentuh tepi lingkaran luar secara perlahan searah jarum jam hingga 5 putaran penuh.</p>\n            </div>\n          </div>\n          <span id=\"progress-counter-badge\" data-component-id=\"badge-numeric\" data-component-type=\"badge\" data-component-variant=\"numeric\" role=\"status\" class=\"inline-flex items-center justify-center px-gutter-md py-gutter-sm rounded-sm bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-mono tabular-nums shrink-0\">\n            <span id=\"progress-counter-text\" class=\"font-mono text-mono-lg\" data-design-text-token=\"mono-lg\">Putaran 3 / 5</span>\n          </span>\n        </section>\n\n        <!-- Focused Dual-Stick Stage (Active Step 3 View) -->\n        <section id=\"wizard-sticks-stage\" class=\"grid grid-cols-12 gap-gutter-lg items-stretch flex-1\">\n\n          <!-- Left Stick: Highlighted Active with Circular Sweep Progress Ring -->\n          <article id=\"left-stick-card\" data-component-id=\"card-elevated\" data-component-type=\"card\" data-component-variant=\"elevated\" class=\"col-span-6 h-full bg-light-surface-container dark:bg-dark-surface-container border-2 border-signal-teal rounded-md p-gutter-xl flex flex-col justify-between gap-gutter-md\">\n            <header class=\"flex items-center justify-between gap-gutter-sm\">\n              <div>\n                <h3 class=\"font-title text-title-md text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"title-md\">Stik Kiri</h3>\n                <p class=\"font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"body-sm\">Sedang merekam jangkauan penuh</p>\n              </div>\n              <span class=\"inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container\">\n                <span class=\"w-2 h-2 rounded-full bg-signal-teal\" aria-hidden=\"true\"></span>\n                <span class=\"font-label text-label-md\" data-design-text-token=\"label-md\">Aktif</span>\n              </span>\n            </header>\n\n            <div class=\"flex items-center justify-center py-gutter-sm\">\n              <div class=\"relative w-56 h-56 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline flex items-center justify-center\">\n                <svg viewBox=\"0 0 220 220\" class=\"w-full h-full\" aria-label=\"Progres putaran Stik Kiri\">\n                  <!-- Outer Sweep Track -->\n                  <circle cx=\"110\" cy=\"110\" r=\"98\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"6\" class=\"text-light-outline dark:text-dark-outline\"></circle>\n                  <!-- Circular Sweep Progress Ring (60% = 3/5 turns, circumference ~615.75, offset ~246) -->\n                  <circle cx=\"110\" cy=\"110\" r=\"98\" fill=\"none\" stroke=\"#14B8A6\" stroke-width=\"6\" stroke-linecap=\"round\" stroke-dasharray=\"616\" stroke-dashoffset=\"246\" transform=\"rotate(-90 110 110)\"></circle>\n                  <!-- Inner Reference Rings -->\n                  <circle cx=\"110\" cy=\"110\" r=\"70\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1\" class=\"text-light-outline dark:text-dark-outline\" stroke-dasharray=\"3 3\"></circle>\n                  <circle cx=\"110\" cy=\"110\" r=\"35\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1\" class=\"text-light-outline dark:text-dark-outline\"></circle>\n                  <line x1=\"20\" y1=\"110\" x2=\"200\" y2=\"110\" stroke=\"currentColor\" stroke-width=\"1\" class=\"text-light-outline dark:text-dark-outline\"></line>\n                  <line x1=\"110\" y1=\"20\" x2=\"110\" y2=\"200\" stroke=\"currentColor\" stroke-width=\"1\" class=\"text-light-outline dark:text-dark-outline\"></line>\n                  <!-- Swept Coverage Polygon -->\n                  <polygon points=\"110,24 155,36 185,68 196,110 183,152 152,184 110,195 69,183 38,153 26,110 40,68 70,37\" fill=\"rgba(20,184,166,0.14)\" stroke=\"#14B8A6\" stroke-width=\"1.5\" stroke-linejoin=\"round\"></polygon>\n                  <!-- Live Stick Position -->\n                  <line x1=\"110\" y1=\"110\" x2=\"174\" y2=\"62\" stroke=\"#14B8A6\" stroke-width=\"2.5\"></line>\n                  <circle cx=\"174\" cy=\"62\" r=\"7\" fill=\"#14B8A6\"></circle>\n                </svg>\n              </div>\n            </div>\n\n            <footer class=\"grid grid-cols-3 gap-gutter-sm pt-gutter-sm border-t border-light-outline dark:border-dark-outline\">\n              <div class=\"flex flex-col\">\n                <span class=\"font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"label-sm\">Posisi Saat Ini</span>\n                <span class=\"font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums\" data-design-text-token=\"mono-md\">+0.78, +0.61</span>\n              </div>\n              <div class=\"flex flex-col\">\n                <span class=\"font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"label-sm\">Progres Putaran</span>\n                <span class=\"font-mono text-mono-md text-light-primary dark:text-dark-primary tabular-nums\" data-design-text-token=\"mono-md\">60%</span>\n              </div>\n              <div class=\"flex flex-col text-right\">\n                <span class=\"font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"label-sm\">Jangkauan</span>\n                <span class=\"font-mono text-mono-md text-light-success dark:text-dark-success tabular-nums\" data-design-text-token=\"mono-md\">99.4%</span>\n              </div>\n            </footer>\n          </article>\n\n          <!-- Right Stick: Dimmed Waiting -->\n          <article id=\"right-stick-card\" data-component-id=\"card-elevated\" data-component-type=\"card\" data-component-variant=\"elevated\" class=\"col-span-6 h-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-md p-gutter-xl flex flex-col justify-between gap-gutter-md\">\n            <header class=\"flex items-center justify-between gap-gutter-sm\">\n              <div>\n                <h3 class=\"font-title text-title-md text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"title-md\">Stik Kanan</h3>\n                <p class=\"font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"body-sm\">Giliran berikutnya setelah stik kiri selesai</p>\n              </div>\n              <span class=\"inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline text-light-on-surface-variant dark:text-dark-on-surface-variant\">\n                <span class=\"font-label text-label-md\" data-design-text-token=\"label-md\">Menunggu</span>\n              </span>\n            </header>\n\n            <div class=\"flex items-center justify-center py-gutter-sm\">\n              <div class=\"relative w-56 h-56 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline flex items-center justify-center\">\n                <svg viewBox=\"0 0 220 220\" class=\"w-full h-full opacity-45\" aria-label=\"Stik Kanan menunggu giliran\">\n                  <circle cx=\"110\" cy=\"110\" r=\"98\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"6\" class=\"text-light-outline dark:text-dark-outline\"></circle>\n                  <circle cx=\"110\" cy=\"110\" r=\"70\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1\" class=\"text-light-outline dark:text-dark-outline\" stroke-dasharray=\"3 3\"></circle>\n                  <circle cx=\"110\" cy=\"110\" r=\"35\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1\" class=\"text-light-outline dark:text-dark-outline\"></circle>\n                  <line x1=\"20\" y1=\"110\" x2=\"200\" y2=\"110\" stroke=\"currentColor\" stroke-width=\"1\" class=\"text-light-outline dark:text-dark-outline\"></line>\n                  <line x1=\"110\" y1=\"20\" x2=\"110\" y2=\"200\" stroke=\"currentColor\" stroke-width=\"1\" class=\"text-light-outline dark:text-dark-outline\"></line>\n                  <circle cx=\"110\" cy=\"110\" r=\"6\" fill=\"currentColor\" class=\"text-light-on-surface-variant dark:text-dark-on-surface-variant\"></circle>\n                </svg>\n              </div>\n            </div>\n\n            <footer class=\"grid grid-cols-3 gap-gutter-sm pt-gutter-sm border-t border-light-outline dark:border-dark-outline\">\n              <div class=\"flex flex-col\">\n                <span class=\"font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"label-sm\">Posisi Saat Ini</span>\n                <span class=\"font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums\" data-design-text-token=\"mono-md\">0.00, 0.00</span>\n              </div>\n              <div class=\"flex flex-col\">\n                <span class=\"font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"label-sm\">Progres Putaran</span>\n                <span class=\"font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums\" data-design-text-token=\"mono-md\">0%</span>\n              </div>\n              <div class=\"flex flex-col text-right\">\n                <span class=\"font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"label-sm\">Jangkauan</span>\n                <span class=\"font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums\" data-design-text-token=\"mono-md\"> - </span>\n              </div>\n            </footer>\n          </article>\n\n        </section>\n\n        <!-- Final Summary Stage (Hidden until Step 5 is selected) -->\n        <section id=\"wizard-summary-stage\" hidden class=\"grid grid-cols-12 gap-gutter-lg items-stretch flex-1\">\n          <article class=\"col-span-6 bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-md p-gutter-xl flex flex-col justify-between gap-gutter-md\">\n            <header class=\"flex items-center justify-between\">\n              <h3 class=\"font-title text-title-md text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"title-md\">Rekomendasi Stik Kiri</h3>\n              <span class=\"px-gutter-sm py-gutter-xs rounded-sm bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container font-label text-label-md\" data-design-text-token=\"label-md\">Siap Diterapkan</span>\n            </header>\n            <div class=\"grid grid-cols-2 gap-gutter-md\">\n              <div class=\"p-gutter-lg rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline flex flex-col gap-gutter-xs\">\n                <span class=\"font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"label-sm\">Deadzone Dalam</span>\n                <div class=\"flex items-baseline gap-gutter-sm\">\n                  <span class=\"font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant line-through tabular-nums\" data-design-text-token=\"mono-md\">8%</span>\n                  <span class=\"font-mono text-mono-lg text-light-primary dark:text-dark-primary tabular-nums\" data-design-text-token=\"mono-lg\">3%</span>\n                </div>\n              </div>\n              <div class=\"p-gutter-lg rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline flex flex-col gap-gutter-xs\">\n                <span class=\"font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"label-sm\">Batas Luar</span>\n                <div class=\"flex items-baseline gap-gutter-sm\">\n                  <span class=\"font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant line-through tabular-nums\" data-design-text-token=\"mono-md\">94%</span>\n                  <span class=\"font-mono text-mono-lg text-light-success dark:text-dark-success tabular-nums\" data-design-text-token=\"mono-lg\">100%</span>\n                </div>\n              </div>\n            </div>\n          </article>\n\n          <article class=\"col-span-6 bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-md p-gutter-xl flex flex-col justify-between gap-gutter-md\">\n            <header class=\"flex items-center justify-between\">\n              <h3 class=\"font-title text-title-md text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"title-md\">Rekomendasi Stik Kanan</h3>\n              <span class=\"px-gutter-sm py-gutter-xs rounded-sm bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container font-label text-label-md\" data-design-text-token=\"label-md\">Siap Diterapkan</span>\n            </header>\n            <div class=\"grid grid-cols-2 gap-gutter-md\">\n              <div class=\"p-gutter-lg rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline flex flex-col gap-gutter-xs\">\n                <span class=\"font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"label-sm\">Deadzone Dalam</span>\n                <div class=\"flex items-baseline gap-gutter-sm\">\n                  <span class=\"font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant line-through tabular-nums\" data-design-text-token=\"mono-md\">10%</span>\n                  <span class=\"font-mono text-mono-lg text-light-primary dark:text-dark-primary tabular-nums\" data-design-text-token=\"mono-lg\">4%</span>\n                </div>\n              </div>\n              <div class=\"p-gutter-lg rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline flex flex-col gap-gutter-xs\">\n                <span class=\"font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"label-sm\">Batas Luar</span>\n                <div class=\"flex items-baseline gap-gutter-sm\">\n                  <span class=\"font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant line-through tabular-nums\" data-design-text-token=\"mono-md\">95%</span>\n                  <span class=\"font-mono text-mono-lg text-light-success dark:text-dark-success tabular-nums\" data-design-text-token=\"mono-lg\">100%</span>\n                </div>\n              </div>\n            </div>\n          </article>\n        </section>\n\n        <!-- Bottom Action Bar -->\n        <footer class=\"bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-md px-gutter-xl py-gutter-md flex items-center justify-between gap-gutter-lg\">\n          <p id=\"bottom-hint\" class=\"font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"body-sm\">Pastikan stik menyentuh seluruh tepi lingkaran sebelum melanjutkan ke langkah berikutnya.</p>\n          <div class=\"flex items-center gap-gutter-sm shrink-0\">\n            <button id=\"prev-step-btn\" type=\"button\" data-component-id=\"button-secondary\" data-component-type=\"button\" data-component-variant=\"secondary\" class=\"inline-flex items-center justify-center px-gutter-md h-10 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline font-label text-label-lg transition-colors duration-state-change hover:border-light-outline-strong dark:hover:border-dark-outline-strong\">\n              <span data-design-text-token=\"label-lg\">Ulangi Langkah</span>\n            </button>\n            <button id=\"primary-wizard-btn\" type=\"button\" data-component-id=\"button-primary\" data-component-type=\"button\" data-component-variant=\"primary\" class=\"inline-flex items-center justify-center gap-gutter-sm px-gutter-xl h-10 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg transition-colors duration-state-change hover:opacity-90 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal-teal\">\n              <span id=\"primary-wizard-label\" data-design-text-token=\"label-lg\">Mulai Langkah Ini</span>\n              <span class=\"material-symbols-outlined text-[18px]\" aria-hidden=\"true\">arrow_forward</span>\n            </button>\n          </div>\n        </footer>\n\n      </main>", "kalibrasi-trigger": "<main class=\"flex-1 p-page-margin flex flex-col justify-between gap-gutter-lg max-w-full\">\n\n        <!-- Top Wizard Header: Title, 5-Step Horizontal Stepper, Batal -->\n        <div class=\"flex flex-col gap-gutter-md\">\n          <div class=\"flex items-center justify-between gap-gutter-lg\">\n            <h1 class=\"font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"headline-lg\">Kalibrasi Trigger (LT &amp; RT)</h1>\n            <button id=\"cancel-wizard-btn\" type=\"button\" data-component-id=\"button-secondary\" data-component-type=\"button\" data-component-variant=\"secondary\" class=\"inline-flex items-center justify-center gap-gutter-xs px-gutter-md h-9 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline font-label text-label-md transition-colors duration-state-change hover:border-light-outline-strong dark:hover:border-dark-outline-strong shrink-0\">\n              <span class=\"material-symbols-outlined text-[16px]\" aria-hidden=\"true\">close</span>\n              <span data-design-text-token=\"label-md\">Batal</span>\n            </button>\n          </div>\n\n          <!-- Horizontal 5-Step Stepper -->\n          <div class=\"grid grid-cols-5 gap-gutter-sm p-gutter-sm rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline\" role=\"tablist\" aria-label=\"Tahapan kalibrasi trigger\">\n            <button type=\"button\" data-step=\"1\" class=\"step-tab flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container border border-emerald-verified/40 transition-colors duration-state-change\">\n              <span class=\"material-symbols-outlined text-[16px] shrink-0\" aria-hidden=\"true\">check_circle</span>\n              <span class=\"font-label text-label-md\" data-design-text-token=\"label-md\">1. Persiapan</span>\n            </button>\n            <button type=\"button\" data-step=\"2\" class=\"step-tab flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container border border-emerald-verified/40 transition-colors duration-state-change\">\n              <span class=\"material-symbols-outlined text-[16px] shrink-0\" aria-hidden=\"true\">check_circle</span>\n              <span class=\"font-label text-label-md\" data-design-text-token=\"label-md\">2. Lepas Trigger</span>\n            </button>\n            <button type=\"button\" data-step=\"3\" aria-selected=\"true\" class=\"step-tab flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container border border-signal-teal transition-colors duration-state-change\">\n              <span class=\"w-2 h-2 rounded-full bg-signal-teal shrink-0\" aria-hidden=\"true\"></span>\n              <span class=\"font-label text-label-md\" data-design-text-token=\"label-md\">3. Tarik LT 3x</span>\n            </button>\n            <button type=\"button\" data-step=\"4\" class=\"step-tab flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant border border-light-outline dark:border-dark-outline transition-colors duration-state-change\">\n              <span class=\"w-2 h-2 rounded-full bg-light-outline-strong dark:bg-dark-outline-strong shrink-0\" aria-hidden=\"true\"></span>\n              <span class=\"font-label text-label-md\" data-design-text-token=\"label-md\">4. Tarik RT 3x</span>\n            </button>\n            <button type=\"button\" data-step=\"5\" class=\"step-tab flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant border border-light-outline dark:border-dark-outline transition-colors duration-state-change\">\n              <span class=\"w-2 h-2 rounded-full bg-light-outline-strong dark:bg-dark-outline-strong shrink-0\" aria-hidden=\"true\"></span>\n              <span class=\"font-label text-label-md\" data-design-text-token=\"label-md\">5. Selesai</span>\n            </button>\n          </div>\n        </div>\n\n        <!-- Instruction Banner -->\n        <section id=\"instruction-banner\" class=\"bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-md px-gutter-xl py-gutter-lg flex items-center justify-between gap-gutter-lg\">\n          <div class=\"flex items-center gap-gutter-lg\">\n            <div class=\"w-11 h-11 rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container flex items-center justify-center shrink-0\">\n              <span class=\"material-symbols-outlined text-[24px]\" aria-hidden=\"true\">compress</span>\n            </div>\n            <div class=\"flex flex-col gap-gutter-xs\">\n              <h2 id=\"step-headline\" class=\"font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"headline-md\">Tarik Penuh Trigger Kiri (LT) 3 Kali</h2>\n              <p id=\"step-description\" class=\"font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"body-md\">Tarik trigger LT hingga mentok ke dasar lalu lepaskan sepenuhnya sebanyak 3 kali.</p>\n            </div>\n          </div>\n          <span id=\"progress-counter-badge\" data-component-id=\"badge-numeric\" data-component-type=\"badge\" data-component-variant=\"numeric\" role=\"status\" class=\"inline-flex items-center justify-center px-gutter-md py-gutter-sm rounded-sm bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-mono tabular-nums shrink-0\">\n            <span id=\"progress-counter-text\" class=\"font-mono text-mono-md\" data-design-text-token=\"mono-md\">Tarik penuh &amp; lepas: 2 / 3</span>\n          </span>\n        </section>\n\n        <!-- Center Focus: Dual Precision Vertical Trigger Gauges (LT & RT) -->\n        <section id=\"wizard-triggers-stage\" class=\"grid grid-cols-12 gap-gutter-lg items-stretch flex-1\">\n\n          <!-- LT Trigger Card (Active) -->\n          <article data-component-id=\"card-elevated\" data-component-type=\"card\" data-component-variant=\"elevated\" class=\"col-span-6 h-full bg-light-surface-container dark:bg-dark-surface-container border-2 border-signal-teal rounded-md p-gutter-xl flex flex-col justify-between gap-gutter-md\">\n            <header class=\"flex items-center justify-between gap-gutter-sm\">\n              <div>\n                <h3 class=\"font-title text-title-md text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"title-md\">LT  -  Trigger Kiri</h3>\n                <p class=\"font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"body-sm\">Mengukur titik lepas (0%) dan tarikan penuh (100%)</p>\n              </div>\n              <span class=\"inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container\">\n                <span class=\"w-2 h-2 rounded-full bg-signal-teal\" aria-hidden=\"true\"></span>\n                <span class=\"font-label text-label-md\" data-design-text-token=\"label-md\">Aktif</span>\n              </span>\n            </header>\n\n            <!-- Precision Vertical Gauge + Peak Marker -->\n            <div class=\"flex items-center justify-center gap-gutter-xl py-gutter-sm\">\n              <!-- Scale Ticks -->\n              <div class=\"h-52 flex flex-col justify-between items-end font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums\">\n                <span data-design-text-token=\"mono-sm\">100%</span>\n                <span data-design-text-token=\"mono-sm\">75%</span>\n                <span data-design-text-token=\"mono-sm\">50%</span>\n                <span data-design-text-token=\"mono-sm\">25%</span>\n                <span data-design-text-token=\"mono-sm\">0%</span>\n              </div>\n\n              <!-- Vertical Gauge Bar -->\n              <div class=\"relative w-20 h-52 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline overflow-hidden flex flex-col justify-end\">\n                <!-- Peak Marker Line at 100% -->\n                <div class=\"absolute top-0 left-0 right-0 h-0.5 bg-emerald-verified z-10\" title=\"Puncak terdeteksi: 100%\"></div>\n                <!-- Live Pull Depth Fill (78%) -->\n                <div id=\"lt-gauge-fill\" class=\"w-full bg-light-primary dark:bg-dark-primary transition-colors duration-state-change\" style=\"height: 78%;\"></div>\n              </div>\n\n              <!-- Live Telemetry Column -->\n              <div class=\"flex flex-col gap-gutter-md\">\n                <div class=\"flex flex-col gap-gutter-xs\">\n                  <span class=\"font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"label-sm\">Kedalaman Tarikan</span>\n                  <span id=\"lt-live-val\" class=\"font-mono text-mono-lg text-light-primary dark:text-dark-primary tabular-nums\" data-design-text-token=\"mono-lg\">78%</span>\n                </div>\n                <div class=\"flex flex-col gap-gutter-xs\">\n                  <span class=\"font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"label-sm\">Penanda Puncak</span>\n                  <span class=\"font-mono text-mono-md text-light-success dark:text-dark-success tabular-nums\" data-design-text-token=\"mono-md\">100%</span>\n                </div>\n                <div class=\"flex flex-col gap-gutter-xs\">\n                  <span class=\"font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"label-sm\">Siklus Terdeteksi</span>\n                  <span class=\"font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums\" data-design-text-token=\"mono-md\">2 / 3</span>\n                </div>\n              </div>\n            </div>\n\n            <footer class=\"pt-gutter-sm border-t border-light-outline dark:border-dark-outline flex items-center justify-between gap-gutter-md\">\n              <label for=\"lt-sim\" class=\"font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"label-md\">Simulasi Tarik LT</label>\n              <input id=\"lt-sim\" type=\"range\" min=\"0\" max=\"100\" value=\"78\" class=\"w-48 h-2 accent-signal-teal cursor-pointer\">\n            </footer>\n          </article>\n\n          <!-- RT Trigger Card (Waiting) -->\n          <article data-component-id=\"card-elevated\" data-component-type=\"card\" data-component-variant=\"elevated\" class=\"col-span-6 h-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-md p-gutter-xl flex flex-col justify-between gap-gutter-md\">\n            <header class=\"flex items-center justify-between gap-gutter-sm\">\n              <div>\n                <h3 class=\"font-title text-title-md text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"title-md\">RT  -  Trigger Kanan</h3>\n                <p class=\"font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"body-sm\">Giliran berikutnya setelah trigger kiri selesai</p>\n              </div>\n              <span class=\"inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline text-light-on-surface-variant dark:text-dark-on-surface-variant\">\n                <span class=\"font-label text-label-md\" data-design-text-token=\"label-md\">Menunggu</span>\n              </span>\n            </header>\n\n            <!-- Precision Vertical Gauge (Waiting) -->\n            <div class=\"flex items-center justify-center gap-gutter-xl py-gutter-sm\">\n              <div class=\"h-52 flex flex-col justify-between items-end font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums\">\n                <span data-design-text-token=\"mono-sm\">100%</span>\n                <span data-design-text-token=\"mono-sm\">75%</span>\n                <span data-design-text-token=\"mono-sm\">50%</span>\n                <span data-design-text-token=\"mono-sm\">25%</span>\n                <span data-design-text-token=\"mono-sm\">0%</span>\n              </div>\n\n              <div class=\"relative w-20 h-52 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline overflow-hidden flex flex-col justify-end opacity-45\">\n                <div class=\"w-full bg-light-outline-strong dark:bg-dark-outline-strong\" style=\"height: 0%;\"></div>\n              </div>\n\n              <div class=\"flex flex-col gap-gutter-md\">\n                <div class=\"flex flex-col gap-gutter-xs\">\n                  <span class=\"font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"label-sm\">Kedalaman Tarikan</span>\n                  <span class=\"font-mono text-mono-lg text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums\" data-design-text-token=\"mono-lg\">0%</span>\n                </div>\n                <div class=\"flex flex-col gap-gutter-xs\">\n                  <span class=\"font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"label-sm\">Penanda Puncak</span>\n                  <span class=\"font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums\" data-design-text-token=\"mono-md\"> - </span>\n                </div>\n                <div class=\"flex flex-col gap-gutter-xs\">\n                  <span class=\"font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"label-sm\">Siklus Terdeteksi</span>\n                  <span class=\"font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums\" data-design-text-token=\"mono-md\">0 / 3</span>\n                </div>\n              </div>\n            </div>\n\n            <footer class=\"pt-gutter-sm border-t border-light-outline dark:border-dark-outline flex items-center justify-between gap-gutter-md\">\n              <span class=\"font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"label-md\">Menunggu giliran LT selesai</span>\n              <span class=\"font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums\" data-design-text-token=\"mono-sm\">Siap</span>\n            </footer>\n          </article>\n\n        </section>\n\n        <!-- Final Summary Stage (Hidden until Step 5 is selected) -->\n        <section id=\"wizard-summary-stage\" hidden class=\"grid grid-cols-12 gap-gutter-lg items-stretch flex-1\">\n          <article class=\"col-span-6 bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-md p-gutter-xl flex flex-col justify-between gap-gutter-md\">\n            <header class=\"flex items-center justify-between\">\n              <h3 class=\"font-title text-title-md text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"title-md\">Rekomendasi Trigger Kiri (LT)</h3>\n              <span class=\"px-gutter-sm py-gutter-xs rounded-sm bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container font-label text-label-md\" data-design-text-token=\"label-md\">Siap Diterapkan</span>\n            </header>\n            <div class=\"grid grid-cols-2 gap-gutter-md\">\n              <div class=\"p-gutter-lg rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline flex flex-col gap-gutter-xs\">\n                <span class=\"font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"label-sm\">Batas Awal (Deadzone)</span>\n                <div class=\"flex items-baseline gap-gutter-sm\">\n                  <span class=\"font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant line-through tabular-nums\" data-design-text-token=\"mono-md\">5%</span>\n                  <span class=\"font-mono text-mono-lg text-light-primary dark:text-dark-primary tabular-nums\" data-design-text-token=\"mono-lg\">2%</span>\n                </div>\n              </div>\n              <div class=\"p-gutter-lg rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline flex flex-col gap-gutter-xs\">\n                <span class=\"font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"label-sm\">Batas Penuh</span>\n                <div class=\"flex items-baseline gap-gutter-sm\">\n                  <span class=\"font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant line-through tabular-nums\" data-design-text-token=\"mono-md\">96%</span>\n                  <span class=\"font-mono text-mono-lg text-light-success dark:text-dark-success tabular-nums\" data-design-text-token=\"mono-lg\">100%</span>\n                </div>\n              </div>\n            </div>\n          </article>\n\n          <article class=\"col-span-6 bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-md p-gutter-xl flex flex-col justify-between gap-gutter-md\">\n            <header class=\"flex items-center justify-between\">\n              <h3 class=\"font-title text-title-md text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"title-md\">Rekomendasi Trigger Kanan (RT)</h3>\n              <span class=\"px-gutter-sm py-gutter-xs rounded-sm bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container font-label text-label-md\" data-design-text-token=\"label-md\">Siap Diterapkan</span>\n            </header>\n            <div class=\"grid grid-cols-2 gap-gutter-md\">\n              <div class=\"p-gutter-lg rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline flex flex-col gap-gutter-xs\">\n                <span class=\"font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"label-sm\">Batas Awal (Deadzone)</span>\n                <div class=\"flex items-baseline gap-gutter-sm\">\n                  <span class=\"font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant line-through tabular-nums\" data-design-text-token=\"mono-md\">6%</span>\n                  <span class=\"font-mono text-mono-lg text-light-primary dark:text-dark-primary tabular-nums\" data-design-text-token=\"mono-lg\">2%</span>\n                </div>\n              </div>\n              <div class=\"p-gutter-lg rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline flex flex-col gap-gutter-xs\">\n                <span class=\"font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"label-sm\">Batas Penuh</span>\n                <div class=\"flex items-baseline gap-gutter-sm\">\n                  <span class=\"font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant line-through tabular-nums\" data-design-text-token=\"mono-md\">95%</span>\n                  <span class=\"font-mono text-mono-lg text-light-success dark:text-dark-success tabular-nums\" data-design-text-token=\"mono-lg\">100%</span>\n                </div>\n              </div>\n            </div>\n          </article>\n        </section>\n\n        <!-- Bottom Action Bar -->\n        <footer class=\"bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-md px-gutter-xl py-gutter-md flex items-center justify-between gap-gutter-lg\">\n          <p class=\"font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"body-sm\">Pastikan trigger ditarik penuh dan dilepas tuntas sebelum melanjutkan ke langkah berikutnya.</p>\n          <div class=\"flex items-center gap-gutter-sm shrink-0\">\n            <button id=\"prev-step-btn\" type=\"button\" data-component-id=\"button-secondary\" data-component-type=\"button\" data-component-variant=\"secondary\" class=\"inline-flex items-center justify-center px-gutter-md h-10 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline font-label text-label-lg transition-colors duration-state-change hover:border-light-outline-strong dark:hover:border-dark-outline-strong\">\n              <span data-design-text-token=\"label-lg\">Ulangi Langkah</span>\n            </button>\n            <button id=\"primary-wizard-btn\" type=\"button\" data-component-id=\"button-primary\" data-component-type=\"button\" data-component-variant=\"primary\" class=\"inline-flex items-center justify-center gap-gutter-sm px-gutter-xl h-10 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg transition-colors duration-state-change hover:opacity-90 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal-teal\">\n              <span id=\"primary-wizard-label\" data-design-text-token=\"label-lg\">Mulai Langkah Ini</span>\n              <span class=\"material-symbols-outlined text-[18px]\" aria-hidden=\"true\">arrow_forward</span>\n            </button>\n          </div>\n        </footer>\n\n      </main>", "stik-trigger": "<main class=\"flex-1 p-page-margin flex flex-col gap-gutter-lg max-w-full\">\n\n        <!-- Top Header Row: Title, Segmented Selector, Simpan ke Controller -->\n        <div class=\"flex items-center justify-between gap-gutter-lg\">\n          <div class=\"flex items-center gap-gutter-lg\">\n            <h1 class=\"font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"headline-lg\">Stik &amp; Trigger</h1>\n\n            <!-- Segmented Selector -->\n            <div class=\"inline-flex items-center p-gutter-xs rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline gap-gutter-xs\" role=\"tablist\" aria-label=\"Pilih komponen untuk diatur\">\n              <button type=\"button\" data-target=\"stik-kiri\" aria-selected=\"true\" class=\"target-tab px-gutter-md py-gutter-xs rounded-sm bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-md transition-colors duration-state-change\">\n                <span data-design-text-token=\"label-md\">Stik Kiri</span>\n              </button>\n              <button type=\"button\" data-target=\"stik-kanan\" aria-selected=\"false\" class=\"target-tab px-gutter-md py-gutter-xs rounded-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface font-label text-label-md transition-colors duration-state-change\">\n                <span data-design-text-token=\"label-md\">Stik Kanan</span>\n              </button>\n              <button type=\"button\" data-target=\"trigger-lt\" aria-selected=\"false\" class=\"target-tab px-gutter-md py-gutter-xs rounded-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface font-label text-label-md transition-colors duration-state-change\">\n                <span data-design-text-token=\"label-md\">Trigger LT</span>\n              </button>\n              <button type=\"button\" data-target=\"trigger-rt\" aria-selected=\"false\" class=\"target-tab px-gutter-md py-gutter-xs rounded-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface font-label text-label-md transition-colors duration-state-change\">\n                <span data-design-text-token=\"label-md\">Trigger RT</span>\n              </button>\n            </div>\n          </div>\n\n          <!-- Primary Save Button -->\n          <button id=\"save-controller-btn\" type=\"button\" data-component-id=\"button-with-icon\" data-component-type=\"button\" data-component-variant=\"with-icon\" class=\"inline-flex items-center justify-center gap-gutter-sm px-gutter-lg h-9 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg transition-colors duration-state-change hover:opacity-90 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal-teal shrink-0\">\n            <span class=\"material-symbols-outlined text-[18px]\" aria-hidden=\"true\">save</span>\n            <span id=\"save-btn-label\" data-design-text-token=\"label-lg\">Simpan ke Controller</span>\n          </button>\n        </div>\n\n        <!-- Two-Column Layout (60% Left / 40% Right -> 7 cols / 5 cols) -->\n        <section class=\"grid grid-cols-12 gap-gutter-lg items-stretch flex-1\">\n\n          <!-- Left Column (60%): Interactive 2-Point Response Curve Graph + Preset Chips -->\n          <article data-component-id=\"card-elevated\" data-component-type=\"card\" data-component-variant=\"elevated\" class=\"col-span-7 h-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-md p-gutter-xl flex flex-col justify-between gap-gutter-md\">\n            <header class=\"flex items-center justify-between gap-gutter-md\">\n              <div>\n                <h2 class=\"font-title text-title-md text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"title-md\">Kurva Respons (<span id=\"curve-target-name\">Stik Kiri</span>)</h2>\n                <p class=\"font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"body-sm\">Geser dua titik kontrol teal untuk membentuk respons input terhadap output.</p>\n              </div>\n              <span class=\"inline-flex items-center px-gutter-sm py-gutter-xs rounded-sm bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline font-mono text-mono-sm text-light-primary dark:text-dark-primary tabular-nums\">\n                <span id=\"curve-coords\" class=\"font-mono text-mono-sm\" data-design-text-token=\"mono-sm\">P1: (30, 22) · P2: (72, 78)</span>\n              </span>\n            </header>\n\n            <!-- Interactive SVG Response Curve Graph (0-100% Input vs Output) -->\n            <div class=\"flex-1 flex items-center justify-center bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline rounded p-gutter-md\">\n              <svg id=\"curve-svg\" viewBox=\"0 0 440 320\" class=\"w-full h-80 select-none\" aria-label=\"Grafik Kurva Respons Input vs Output\">\n                <!-- Plot Area: x from 48 to 408 (width 360), y from 20 to 280 (height 260) -->\n                <!-- Shaded Inner Deadzone Region (dynamic width) -->\n                <rect id=\"deadzone-shade\" x=\"48\" y=\"20\" width=\"18\" height=\"260\" fill=\"rgba(245,158,11,0.12)\"></rect>\n                <line id=\"deadzone-line\" x1=\"66\" y1=\"20\" x2=\"66\" y2=\"280\" stroke=\"#F59E0B\" stroke-width=\"1\" stroke-dasharray=\"3 3\"></line>\n\n                <!-- Subtle Grid Lines -->\n                <g stroke=\"currentColor\" stroke-width=\"1\" class=\"text-light-outline dark:text-dark-outline\">\n                  <line x1=\"48\" y1=\"280\" x2=\"408\" y2=\"280\"></line>\n                  <line x1=\"48\" y1=\"215\" x2=\"408\" y2=\"215\"></line>\n                  <line x1=\"48\" y1=\"150\" x2=\"408\" y2=\"150\"></line>\n                  <line x1=\"48\" y1=\"85\" x2=\"408\" y2=\"85\"></line>\n                  <line x1=\"48\" y1=\"20\" x2=\"408\" y2=\"20\"></line>\n\n                  <line x1=\"48\" y1=\"20\" x2=\"48\" y2=\"280\"></line>\n                  <line x1=\"138\" y1=\"20\" x2=\"138\" y2=\"280\"></line>\n                  <line x1=\"228\" y1=\"20\" x2=\"228\" y2=\"280\"></line>\n                  <line x1=\"318\" y1=\"20\" x2=\"318\" y2=\"280\"></line>\n                  <line x1=\"408\" y1=\"20\" x2=\"408\" y2=\"280\"></line>\n                </g>\n\n                <!-- 1:1 Linear Reference Diagonal -->\n                <line x1=\"48\" y1=\"280\" x2=\"408\" y2=\"20\" stroke=\"currentColor\" stroke-width=\"1\" stroke-dasharray=\"4 4\" class=\"text-light-outline-strong dark:text-dark-outline-strong\"></line>\n\n                <!-- Axis Labels -->\n                <g fill=\"currentColor\" class=\"text-light-on-surface-variant dark:text-dark-on-surface-variant\" font-family=\"JetBrains Mono, monospace\" font-size=\"10\">\n                  <text x=\"38\" y=\"284\" text-anchor=\"end\">0%</text>\n                  <text x=\"38\" y=\"219\" text-anchor=\"end\">25%</text>\n                  <text x=\"38\" y=\"154\" text-anchor=\"end\">50%</text>\n                  <text x=\"38\" y=\"89\" text-anchor=\"end\">75%</text>\n                  <text x=\"38\" y=\"24\" text-anchor=\"end\">100%</text>\n\n                  <text x=\"48\" y=\"298\" text-anchor=\"middle\">0%</text>\n                  <text x=\"138\" y=\"298\" text-anchor=\"middle\">25%</text>\n                  <text x=\"228\" y=\"298\" text-anchor=\"middle\">50%</text>\n                  <text x=\"318\" y=\"298\" text-anchor=\"middle\">75%</text>\n                  <text x=\"408\" y=\"298\" text-anchor=\"middle\">100%</text>\n                </g>\n                <text x=\"228\" y=\"314\" text-anchor=\"middle\" fill=\"currentColor\" class=\"text-light-on-surface-variant dark:text-dark-on-surface-variant\" font-family=\"Inter, sans-serif\" font-size=\"11\">Input Stik (%)</text>\n\n                <!-- Smooth Response Curve -->\n                <path id=\"curve-path\" d=\"M 48 280 L 66 280 C 130 278, 175 215, 228 150 C 280 85, 340 24, 408 20\" fill=\"none\" stroke=\"#14B8A6\" stroke-width=\"2.5\" stroke-linecap=\"round\"></path>\n\n                <!-- 2 Draggable Teal Control Handles -->\n                <g id=\"handle-1\" class=\"cursor-grab active:cursor-grabbing\">\n                  <circle cx=\"156\" cy=\"222\" r=\"8\" fill=\"#14B8A6\" stroke=\"#0B0D10\" stroke-width=\"2\"></circle>\n                  <circle cx=\"156\" cy=\"222\" r=\"3\" fill=\"#FFFFFF\"></circle>\n                </g>\n                <g id=\"handle-2\" class=\"cursor-grab active:cursor-grabbing\">\n                  <circle cx=\"307\" cy=\"77\" r=\"8\" fill=\"#14B8A6\" stroke=\"#0B0D10\" stroke-width=\"2\"></circle>\n                  <circle cx=\"307\" cy=\"77\" r=\"3\" fill=\"#FFFFFF\"></circle>\n                </g>\n              </svg>\n            </div>\n\n            <!-- Preset Chips Below -->\n            <footer class=\"flex items-center justify-between gap-gutter-md pt-gutter-xs\">\n              <span class=\"font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"label-md\">Preset Kurva:</span>\n              <div class=\"flex items-center gap-gutter-sm\">\n                <button type=\"button\" data-preset=\"linear\" class=\"preset-chip px-gutter-md py-gutter-xs rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-md hover:border-light-primary dark:hover:border-dark-primary transition-colors duration-state-change\">\n                  <span data-design-text-token=\"label-md\">Linear</span>\n                </button>\n                <button type=\"button\" data-preset=\"presisi\" class=\"preset-chip px-gutter-md py-gutter-xs rounded bg-light-primary-container dark:bg-dark-primary-container border border-signal-teal text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-md transition-colors duration-state-change\">\n                  <span data-design-text-token=\"label-md\">Presisi</span>\n                </button>\n                <button type=\"button\" data-preset=\"cepat\" class=\"preset-chip px-gutter-md py-gutter-xs rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-md hover:border-light-primary dark:hover:border-dark-primary transition-colors duration-state-change\">\n                  <span data-design-text-token=\"label-md\">Cepat</span>\n                </button>\n                <button type=\"button\" data-preset=\"fps\" class=\"preset-chip px-gutter-md py-gutter-xs rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-md hover:border-light-primary dark:hover:border-dark-primary transition-colors duration-state-change\">\n                  <span data-design-text-token=\"label-md\">FPS</span>\n                </button>\n              </div>\n            </footer>\n          </article>\n\n          <!-- Right Column (40%): Clean Control Stack -->\n          <article data-component-id=\"card-elevated\" data-component-type=\"card\" data-component-variant=\"elevated\" class=\"col-span-5 h-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-md p-gutter-xl flex flex-col justify-between gap-gutter-lg\">\n            <!-- Sliders Section -->\n            <div class=\"flex flex-col gap-gutter-lg\">\n              <h2 class=\"font-title text-title-md text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"title-md\">Batas &amp; Zona Mati</h2>\n\n              <!-- Deadzone Dalam (0-30%) -->\n              <div class=\"flex flex-col gap-gutter-xs p-gutter-md rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline\">\n                <div class=\"flex items-center justify-between\">\n                  <label for=\"deadzone-slider\" class=\"font-label text-label-lg text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"label-lg\">Deadzone Dalam</label>\n                  <span id=\"deadzone-val\" class=\"font-mono text-mono-md text-light-primary dark:text-dark-primary tabular-nums\" data-design-text-token=\"mono-md\">5%</span>\n                </div>\n                <input id=\"deadzone-slider\" type=\"range\" min=\"0\" max=\"30\" value=\"5\" class=\"w-full h-2 accent-signal-teal cursor-pointer\">\n                <p class=\"font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"body-sm\">Mengabaikan gerakan kecil saat stik diam agar tidak drift.</p>\n              </div>\n\n              <!-- Batas Luar (70-100%) -->\n              <div class=\"flex flex-col gap-gutter-xs p-gutter-md rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline\">\n                <div class=\"flex items-center justify-between\">\n                  <label for=\"outer-slider\" class=\"font-label text-label-lg text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"label-lg\">Batas Luar</label>\n                  <span id=\"outer-val\" class=\"font-mono text-mono-md text-light-primary dark:text-dark-primary tabular-nums\" data-design-text-token=\"mono-md\">98%</span>\n                </div>\n                <input id=\"outer-slider\" type=\"range\" min=\"70\" max=\"100\" value=\"98\" class=\"w-full h-2 accent-signal-teal cursor-pointer\">\n                <p class=\"font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"body-sm\">Menentukan jarak dorong stik untuk mencapai input penuh 100%.</p>\n              </div>\n            </div>\n\n            <!-- Toggle Switches Section -->\n            <div class=\"flex flex-col gap-gutter-md pt-gutter-md border-t border-light-outline dark:border-dark-outline\">\n              <h2 class=\"font-title text-title-md text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"title-md\">Orientasi Sumbu</h2>\n\n              <!-- Toggle 1: Balik Sumbu X -->\n              <label class=\"flex items-center justify-between gap-gutter-md cursor-pointer\">\n                <div class=\"flex flex-col\">\n                  <span class=\"font-label text-label-lg text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"label-lg\">Balik Sumbu X</span>\n                  <span class=\"font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"body-sm\">Membalik arah gerak kiri dan kanan.</span>\n                </div>\n                <input type=\"checkbox\" class=\"sr-only peer\">\n                <span class=\"relative w-10 h-6 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline-strong dark:border-dark-outline-strong peer-checked:bg-light-primary dark:peer-checked:bg-dark-primary peer-checked:border-signal-teal transition-colors duration-state-change shrink-0 after:content-[&#39;&#39;] after:absolute after:top-0.5 after:left-0.5 after:w-4 after:h-4 after:rounded-full after:bg-light-on-surface-variant dark:after:bg-dark-on-surface-variant peer-checked:after:translate-x-4 peer-checked:after:bg-white after:transition-transform after:duration-state-change\"></span>\n              </label>\n\n              <!-- Toggle 2: Balik Sumbu Y -->\n              <label class=\"flex items-center justify-between gap-gutter-md cursor-pointer\">\n                <div class=\"flex flex-col\">\n                  <span class=\"font-label text-label-lg text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"label-lg\">Balik Sumbu Y</span>\n                  <span class=\"font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"body-sm\">Membalik arah gerak atas dan bawah.</span>\n                </div>\n                <input type=\"checkbox\" class=\"sr-only peer\">\n                <span class=\"relative w-10 h-6 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline-strong dark:border-dark-outline-strong peer-checked:bg-light-primary dark:peer-checked:bg-dark-primary peer-checked:border-signal-teal transition-colors duration-state-change shrink-0 after:content-[&#39;&#39;] after:absolute after:top-0.5 after:left-0.5 after:w-4 after:h-4 after:rounded-full after:bg-light-on-surface-variant dark:after:bg-dark-on-surface-variant peer-checked:after:translate-x-4 peer-checked:after:bg-white after:transition-transform after:duration-state-change\"></span>\n              </label>\n\n              <!-- Toggle 3: Tukar Stik Kiri/Kanan -->\n              <label class=\"flex items-center justify-between gap-gutter-md cursor-pointer\">\n                <div class=\"flex flex-col\">\n                  <span class=\"font-label text-label-lg text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"label-lg\">Tukar Stik Kiri/Kanan</span>\n                  <span class=\"font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"body-sm\">Menukar seluruh fungsi stik kiri dan stik kanan.</span>\n                </div>\n                <input type=\"checkbox\" class=\"sr-only peer\">\n                <span class=\"relative w-10 h-6 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline-strong dark:border-dark-outline-strong peer-checked:bg-light-primary dark:peer-checked:bg-dark-primary peer-checked:border-signal-teal transition-colors duration-state-change shrink-0 after:content-[&#39;&#39;] after:absolute after:top-0.5 after:left-0.5 after:w-4 after:h-4 after:rounded-full after:bg-light-on-surface-variant dark:after:bg-dark-on-surface-variant peer-checked:after:translate-x-4 peer-checked:after:bg-white after:transition-transform after:duration-state-change\"></span>\n              </label>\n            </div>\n          </article>\n\n        </section>\n\n      </main>", "getaran-tidur": "<main class=\"flex-1 p-page-margin flex flex-col justify-between gap-gutter-lg max-w-full\">\n\n        <!-- Page Header -->\n        <div class=\"flex flex-col gap-gutter-xs\">\n          <h1 class=\"font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"headline-lg\">Getaran &amp; Tidur</h1>\n          <p class=\"font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"body-sm\">Atur kekuatan motor getar kiri dan kanan serta waktu tidur otomatis untuk menghemat baterai.</p>\n        </div>\n\n        <!-- Two Clean Side-by-Side Cards -->\n        <section class=\"grid grid-cols-12 gap-gutter-lg items-stretch flex-1\" aria-label=\"Pengaturan Getaran dan Tidur Otomatis\">\n\n          <!-- Card 1: Kekuatan Getaran -->\n          <article data-component-id=\"card-action\" data-component-type=\"card\" data-component-variant=\"action\" class=\"col-span-6 h-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-md p-gutter-xl flex flex-col justify-between gap-gutter-lg\">\n            <div class=\"flex flex-col gap-gutter-lg\">\n              <header class=\"flex items-center justify-between gap-gutter-sm\">\n                <div>\n                  <h2 class=\"font-title text-title-md text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"title-md\">Kekuatan Getaran</h2>\n                  <p class=\"font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"body-sm\">Sesuaikan intensitas motor getar pada grip kiri dan kanan</p>\n                </div>\n                <span class=\"inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline\">\n                  <span id=\"pulse-dot\" class=\"w-2 h-2 rounded-full bg-light-outline-strong dark:bg-dark-outline-strong\" aria-hidden=\"true\"></span>\n                  <span id=\"pulse-label\" class=\"font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"label-md\">Siap</span>\n                </span>\n              </header>\n\n              <!-- Left Motor Slider (0-100%) -->\n              <div class=\"p-gutter-lg rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline flex flex-col gap-gutter-sm\">\n                <div class=\"flex items-center justify-between\">\n                  <label for=\"motor-left-slider\" class=\"font-label text-label-lg text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"label-lg\">Motor Kiri (Getaran Berat)</label>\n                  <span id=\"motor-left-val\" class=\"font-mono text-mono-lg text-light-primary dark:text-dark-primary tabular-nums\" data-design-text-token=\"mono-lg\">75%</span>\n                </div>\n                <input id=\"motor-left-slider\" type=\"range\" min=\"0\" max=\"100\" value=\"75\" class=\"w-full h-2 accent-signal-teal cursor-pointer\">\n                <p class=\"font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"body-sm\">Memberikan getaran rendah yang terasa mantap saat ledakan atau benturan.</p>\n              </div>\n\n              <!-- Right Motor Slider (0-100%) -->\n              <div class=\"p-gutter-lg rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline flex flex-col gap-gutter-sm\">\n                <div class=\"flex items-center justify-between\">\n                  <label for=\"motor-right-slider\" class=\"font-label text-label-lg text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"label-lg\">Motor Kanan (Getaran Halus)</label>\n                  <span id=\"motor-right-val\" class=\"font-mono text-mono-lg text-light-primary dark:text-dark-primary tabular-nums\" data-design-text-token=\"mono-lg\">60%</span>\n                </div>\n                <input id=\"motor-right-slider\" type=\"range\" min=\"0\" max=\"100\" value=\"60\" class=\"w-full h-2 accent-signal-teal cursor-pointer\">\n                <p class=\"font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"body-sm\">Memberikan getaran cepat dan halus untuk detail tekstur atau langkah kaki.</p>\n              </div>\n            </div>\n\n            <!-- Tactile Tes Getar Footer -->\n            <footer class=\"pt-gutter-md border-t border-light-outline dark:border-dark-outline flex items-center justify-between gap-gutter-md\">\n              <span class=\"font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"body-sm\">Kirim denyut singkat ke kedua motor untuk merasakan setelan saat ini.</span>\n              <button id=\"test-rumble-btn\" type=\"button\" data-component-id=\"button-secondary\" data-component-type=\"button\" data-component-variant=\"secondary\" class=\"inline-flex items-center justify-center gap-gutter-sm px-gutter-lg h-10 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline font-label text-label-lg transition-colors duration-state-change hover:border-light-primary dark:hover:border-dark-primary active:scale-95 shrink-0\">\n                <span class=\"material-symbols-outlined text-[18px] text-light-primary dark:text-dark-primary\" aria-hidden=\"true\">vibration</span>\n                <span data-design-text-token=\"label-lg\">Tes Getar</span>\n              </button>\n            </footer>\n          </article>\n\n          <!-- Card 2: Tidur Otomatis (Auto-Sleep) -->\n          <article data-component-id=\"card-action\" data-component-type=\"card\" data-component-variant=\"action\" class=\"col-span-6 h-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-md p-gutter-xl flex flex-col justify-between gap-gutter-lg\">\n            <div class=\"flex flex-col gap-gutter-lg\">\n              <header class=\"flex items-center justify-between gap-gutter-md\">\n                <div>\n                  <h2 class=\"font-title text-title-md text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"title-md\">Tidur Otomatis (Auto-Sleep)</h2>\n                  <p class=\"font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"body-sm\">Matikan daya otomatis saat controller tidak digunakan</p>\n                </div>\n\n                <!-- Toggle Switch: Aktifkan Tidur Otomatis -->\n                <label class=\"inline-flex items-center gap-gutter-sm cursor-pointer shrink-0\">\n                  <span class=\"font-label text-label-md text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"label-md\">Aktifkan Tidur Otomatis</span>\n                  <input id=\"autosleep-toggle\" type=\"checkbox\" checked class=\"sr-only peer\">\n                  <span class=\"relative w-10 h-6 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline-strong dark:border-dark-outline-strong peer-checked:bg-light-primary dark:peer-checked:bg-dark-primary peer-checked:border-signal-teal transition-colors duration-state-change shrink-0 after:content-[&#39;&#39;] after:absolute after:top-0.5 after:left-0.5 after:w-4 after:h-4 after:rounded-full after:bg-light-on-surface-variant dark:after:bg-dark-on-surface-variant peer-checked:after:translate-x-4 peer-checked:after:bg-white after:transition-transform after:duration-state-change\"></span>\n                </label>\n              </header>\n\n              <!-- Duration Slider (1 to 30 menit) -->\n              <div class=\"p-gutter-lg rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline flex flex-col gap-gutter-md\">\n                <div class=\"flex items-center justify-between\">\n                  <label for=\"sleep-slider\" class=\"font-label text-label-lg text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"label-lg\">Durasi Sebelum Tidur</label>\n                  <span id=\"sleep-val\" class=\"font-mono text-mono-lg text-light-primary dark:text-dark-primary tabular-nums\" data-design-text-token=\"mono-lg\">10 menit</span>\n                </div>\n                <input id=\"sleep-slider\" type=\"range\" min=\"1\" max=\"30\" value=\"10\" class=\"w-full h-2 accent-signal-teal cursor-pointer\">\n\n                <!-- Preset Pills -->\n                <div class=\"flex flex-wrap items-center gap-gutter-sm pt-gutter-xs\">\n                  <button type=\"button\" data-sleep=\"5\" class=\"sleep-pill px-gutter-md py-gutter-xs rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline text-light-on-surface-variant dark:text-dark-on-surface-variant font-mono text-mono-sm hover:border-light-primary dark:hover:border-dark-primary transition-colors duration-state-change\">\n                    <span class=\"font-mono text-mono-sm\" data-design-text-token=\"mono-sm\">5m</span>\n                  </button>\n                  <button type=\"button\" data-sleep=\"10\" class=\"sleep-pill px-gutter-md py-gutter-xs rounded bg-light-primary-container dark:bg-dark-primary-container border border-signal-teal text-light-on-primary-container dark:text-dark-on-primary-container font-mono text-mono-sm transition-colors duration-state-change\">\n                    <span class=\"font-mono text-mono-sm\" data-design-text-token=\"mono-sm\">10m</span>\n                  </button>\n                  <button type=\"button\" data-sleep=\"15\" class=\"sleep-pill px-gutter-md py-gutter-xs rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline text-light-on-surface-variant dark:text-dark-on-surface-variant font-mono text-mono-sm hover:border-light-primary dark:hover:border-dark-primary transition-colors duration-state-change\">\n                    <span class=\"font-mono text-mono-sm\" data-design-text-token=\"mono-sm\">15m</span>\n                  </button>\n                  <button type=\"button\" data-sleep=\"30\" class=\"sleep-pill px-gutter-md py-gutter-xs rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline text-light-on-surface-variant dark:text-dark-on-surface-variant font-mono text-mono-sm hover:border-light-primary dark:hover:border-dark-primary transition-colors duration-state-change\">\n                    <span class=\"font-mono text-mono-sm\" data-design-text-token=\"mono-sm\">30m</span>\n                  </button>\n                  <button type=\"button\" data-sleep=\"never\" class=\"sleep-pill px-gutter-md py-gutter-xs rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-md hover:border-light-primary dark:hover:border-dark-primary transition-colors duration-state-change\">\n                    <span data-design-text-token=\"label-md\">Tidak Pernah</span>\n                  </button>\n                </div>\n              </div>\n            </div>\n\n            <!-- Clear Helper Explanation Footer -->\n            <footer class=\"pt-gutter-md border-t border-light-outline dark:border-dark-outline flex items-start gap-gutter-sm\">\n              <span class=\"material-symbols-outlined text-[18px] text-light-primary dark:text-dark-primary shrink-0 mt-0.5\" aria-hidden=\"true\">battery_saver</span>\n              <p class=\"font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"body-sm\">Controller akan masuk mode tidur secara otomatis jika tidak ada tombol atau stik yang disentuh selama durasi pilihan Anda. Tekan tombol Home untuk menyalakan kembali.</p>\n            </footer>\n          </article>\n\n        </section>\n\n        <!-- Bottom Right Primary Save Action -->\n        <div class=\"flex items-center justify-end pt-gutter-xs\">\n          <button id=\"save-controller-btn\" type=\"button\" data-component-id=\"button-with-icon\" data-component-type=\"button\" data-component-variant=\"with-icon\" class=\"inline-flex items-center justify-center gap-gutter-sm px-gutter-xl h-10 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg transition-colors duration-state-change hover:opacity-90 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal-teal\">\n            <span class=\"material-symbols-outlined text-[18px]\" aria-hidden=\"true\">save</span>\n            <span id=\"save-btn-label\" data-design-text-token=\"label-lg\">Simpan ke Controller</span>\n          </button>\n        </div>\n\n      </main>", "tombol-makro": "<main class=\"flex-1 p-page-margin flex flex-col gap-gutter-lg max-w-full\">\n\n        <!-- Header Row with Tabs & Actions -->\n        <div class=\"flex items-center justify-between gap-gutter-lg\">\n          <div class=\"flex items-center gap-gutter-lg\">\n            <h1 class=\"font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"headline-lg\">Tombol &amp; Makro</h1>\n\n            <!-- Two Tabs: Ubah Tombol & Makro -->\n            <div class=\"inline-flex items-center p-gutter-xs rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline gap-gutter-xs\" role=\"tablist\" aria-label=\"Mode pengaturan tombol\">\n              <button type=\"button\" data-tab=\"ubah-tombol\" aria-selected=\"true\" class=\"mode-tab px-gutter-md py-gutter-xs rounded-sm bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-md transition-colors duration-state-change\">\n                <span data-design-text-token=\"label-md\">Ubah Tombol</span>\n              </button>\n              <button type=\"button\" data-tab=\"makro\" aria-selected=\"false\" class=\"mode-tab px-gutter-md py-gutter-xs rounded-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface font-label text-label-md transition-colors duration-state-change\">\n                <span data-design-text-token=\"label-md\">Makro</span>\n              </button>\n            </div>\n          </div>\n\n          <div class=\"flex items-center gap-gutter-sm shrink-0\">\n            <button id=\"reset-default-btn\" type=\"button\" data-component-id=\"button-secondary\" data-component-type=\"button\" data-component-variant=\"secondary\" class=\"inline-flex items-center justify-center gap-gutter-xs px-gutter-md h-9 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline font-label text-label-md transition-colors duration-state-change hover:border-light-outline-strong dark:hover:border-dark-outline-strong\">\n              <span class=\"material-symbols-outlined text-[16px]\" aria-hidden=\"true\">restart_alt</span>\n              <span data-design-text-token=\"label-md\">Reset Default</span>\n            </button>\n\n            <button id=\"save-controller-btn\" type=\"button\" data-component-id=\"button-with-icon\" data-component-type=\"button\" data-component-variant=\"with-icon\" class=\"inline-flex items-center justify-center gap-gutter-sm px-gutter-lg h-9 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg transition-colors duration-state-change hover:opacity-90 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal-teal\">\n              <span class=\"material-symbols-outlined text-[18px]\" aria-hidden=\"true\">save</span>\n              <span id=\"save-btn-label\" data-design-text-token=\"label-lg\">Simpan ke Controller</span>\n            </button>\n          </div>\n        </div>\n\n        <!-- TAB 1: Ubah Tombol (Active by default) -->\n        <section id=\"panel-ubah-tombol\" class=\"grid grid-cols-12 gap-gutter-lg items-stretch flex-1\" aria-label=\"Pemetaan ulang tombol\">\n\n          <!-- Left Column Card: Tombol Aksi & Bahu -->\n          <article data-component-id=\"card-elevated\" data-component-type=\"card\" data-component-variant=\"elevated\" class=\"col-span-6 h-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-md p-gutter-xl flex flex-col gap-gutter-md\">\n            <header class=\"flex items-center justify-between pb-gutter-xs border-b border-light-outline dark:border-dark-outline\">\n              <h2 class=\"font-title text-title-md text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"title-md\">Tombol Aksi &amp; Bahu</h2>\n              <span class=\"font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"label-md\">Output Baru</span>\n            </header>\n\n            <div class=\"flex flex-col gap-gutter-sm\">\n              <!-- Row: A -->\n              <div class=\"flex items-center justify-between gap-gutter-md px-gutter-md py-gutter-sm rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline\">\n                <span class=\"w-16 font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"mono-md\">A</span>\n                <span class=\"material-symbols-outlined text-[16px] text-light-on-surface-variant dark:text-dark-on-surface-variant\" aria-hidden=\"true\">arrow_forward</span>\n                <select data-default=\"A\" aria-label=\"Output tombol A\" class=\"remap-select flex-1 h-8 px-gutter-sm rounded-sm bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface font-mono text-mono-sm focus:ring-2 focus:ring-signal-teal\">\n                  <option value=\"A\" selected>A (Bawaan)</option>\n                  <option value=\"B\">B</option><option value=\"X\">X</option><option value=\"Y\">Y</option>\n                  <option value=\"LB\">LB</option><option value=\"RB\">RB</option><option value=\"L3\">L3</option><option value=\"R3\">R3</option>\n                  <option value=\"OFF\">Nonaktif</option>\n                </select>\n              </div>\n              <!-- Row: B -->\n              <div class=\"flex items-center justify-between gap-gutter-md px-gutter-md py-gutter-sm rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline\">\n                <span class=\"w-16 font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"mono-md\">B</span>\n                <span class=\"material-symbols-outlined text-[16px] text-light-on-surface-variant dark:text-dark-on-surface-variant\" aria-hidden=\"true\">arrow_forward</span>\n                <select data-default=\"B\" aria-label=\"Output tombol B\" class=\"remap-select flex-1 h-8 px-gutter-sm rounded-sm bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface font-mono text-mono-sm focus:ring-2 focus:ring-signal-teal\">\n                  <option value=\"B\" selected>B (Bawaan)</option>\n                  <option value=\"A\">A</option><option value=\"X\">X</option><option value=\"Y\">Y</option>\n                  <option value=\"LB\">LB</option><option value=\"RB\">RB</option><option value=\"L3\">L3</option><option value=\"R3\">R3</option>\n                  <option value=\"OFF\">Nonaktif</option>\n                </select>\n              </div>\n              <!-- Row: X -->\n              <div class=\"flex items-center justify-between gap-gutter-md px-gutter-md py-gutter-sm rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline\">\n                <span class=\"w-16 font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"mono-md\">X</span>\n                <span class=\"material-symbols-outlined text-[16px] text-light-on-surface-variant dark:text-dark-on-surface-variant\" aria-hidden=\"true\">arrow_forward</span>\n                <select data-default=\"X\" aria-label=\"Output tombol X\" class=\"remap-select flex-1 h-8 px-gutter-sm rounded-sm bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface font-mono text-mono-sm focus:ring-2 focus:ring-signal-teal\">\n                  <option value=\"X\" selected>X (Bawaan)</option>\n                  <option value=\"A\">A</option><option value=\"B\">B</option><option value=\"Y\">Y</option>\n                  <option value=\"LB\">LB</option><option value=\"RB\">RB</option><option value=\"L3\">L3</option><option value=\"R3\">R3</option>\n                  <option value=\"OFF\">Nonaktif</option>\n                </select>\n              </div>\n              <!-- Row: Y -->\n              <div class=\"flex items-center justify-between gap-gutter-md px-gutter-md py-gutter-sm rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline\">\n                <span class=\"w-16 font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"mono-md\">Y</span>\n                <span class=\"material-symbols-outlined text-[16px] text-light-on-surface-variant dark:text-dark-on-surface-variant\" aria-hidden=\"true\">arrow_forward</span>\n                <select data-default=\"Y\" aria-label=\"Output tombol Y\" class=\"remap-select flex-1 h-8 px-gutter-sm rounded-sm bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface font-mono text-mono-sm focus:ring-2 focus:ring-signal-teal\">\n                  <option value=\"Y\" selected>Y (Bawaan)</option>\n                  <option value=\"A\">A</option><option value=\"B\">B</option><option value=\"X\">X</option>\n                  <option value=\"LB\">LB</option><option value=\"RB\">RB</option><option value=\"L3\">L3</option><option value=\"R3\">R3</option>\n                  <option value=\"OFF\">Nonaktif</option>\n                </select>\n              </div>\n              <!-- Row: LB -->\n              <div class=\"flex items-center justify-between gap-gutter-md px-gutter-md py-gutter-sm rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline\">\n                <span class=\"w-16 font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"mono-md\">LB</span>\n                <span class=\"material-symbols-outlined text-[16px] text-light-on-surface-variant dark:text-dark-on-surface-variant\" aria-hidden=\"true\">arrow_forward</span>\n                <select data-default=\"LB\" aria-label=\"Output tombol LB\" class=\"remap-select flex-1 h-8 px-gutter-sm rounded-sm bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface font-mono text-mono-sm focus:ring-2 focus:ring-signal-teal\">\n                  <option value=\"LB\" selected>LB (Bawaan)</option>\n                  <option value=\"A\">A</option><option value=\"B\">B</option><option value=\"X\">X</option><option value=\"Y\">Y</option>\n                  <option value=\"RB\">RB</option><option value=\"L3\">L3</option><option value=\"R3\">R3</option>\n                  <option value=\"OFF\">Nonaktif</option>\n                </select>\n              </div>\n              <!-- Row: RB (Remapped example -> L3) -->\n              <div class=\"flex items-center justify-between gap-gutter-md px-gutter-md py-gutter-sm rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-signal-teal\">\n                <span class=\"w-16 font-mono text-mono-md text-light-primary dark:text-dark-primary\" data-design-text-token=\"mono-md\">RB</span>\n                <span class=\"material-symbols-outlined text-[16px] text-light-primary dark:text-dark-primary\" aria-hidden=\"true\">arrow_forward</span>\n                <select data-default=\"RB\" aria-label=\"Output tombol RB\" class=\"remap-select flex-1 h-8 px-gutter-sm rounded-sm bg-light-surface-container dark:bg-dark-surface-container border border-signal-teal text-light-primary dark:text-dark-primary font-mono text-mono-sm focus:ring-2 focus:ring-signal-teal\">\n                  <option value=\"RB\">RB (Bawaan)</option>\n                  <option value=\"A\">A</option><option value=\"B\">B</option><option value=\"X\">X</option><option value=\"Y\">Y</option>\n                  <option value=\"LB\">LB</option><option value=\"L3\" selected>L3 (Diubah)</option><option value=\"R3\">R3</option>\n                  <option value=\"OFF\">Nonaktif</option>\n                </select>\n              </div>\n              <!-- Row: L3 -->\n              <div class=\"flex items-center justify-between gap-gutter-md px-gutter-md py-gutter-sm rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline\">\n                <span class=\"w-16 font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"mono-md\">L3</span>\n                <span class=\"material-symbols-outlined text-[16px] text-light-on-surface-variant dark:text-dark-on-surface-variant\" aria-hidden=\"true\">arrow_forward</span>\n                <select data-default=\"L3\" aria-label=\"Output tombol L3\" class=\"remap-select flex-1 h-8 px-gutter-sm rounded-sm bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface font-mono text-mono-sm focus:ring-2 focus:ring-signal-teal\">\n                  <option value=\"L3\" selected>L3 (Bawaan)</option>\n                  <option value=\"A\">A</option><option value=\"B\">B</option><option value=\"X\">X</option><option value=\"Y\">Y</option>\n                  <option value=\"LB\">LB</option><option value=\"RB\">RB</option><option value=\"R3\">R3</option>\n                  <option value=\"OFF\">Nonaktif</option>\n                </select>\n              </div>\n            </div>\n          </article>\n\n          <!-- Right Column Card: Arah D-Pad & Tombol Sistem -->\n          <article data-component-id=\"card-elevated\" data-component-type=\"card\" data-component-variant=\"elevated\" class=\"col-span-6 h-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-md p-gutter-xl flex flex-col gap-gutter-md\">\n            <header class=\"flex items-center justify-between pb-gutter-xs border-b border-light-outline dark:border-dark-outline\">\n              <h2 class=\"font-title text-title-md text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"title-md\">Arah D-Pad &amp; Sistem</h2>\n              <span class=\"font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"label-md\">Output Baru</span>\n            </header>\n\n            <div class=\"flex flex-col gap-gutter-sm\">\n              <!-- Row: UP -->\n              <div class=\"flex items-center justify-between gap-gutter-md px-gutter-md py-gutter-sm rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline\">\n                <span class=\"w-16 font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"mono-md\">UP</span>\n                <span class=\"material-symbols-outlined text-[16px] text-light-on-surface-variant dark:text-dark-on-surface-variant\" aria-hidden=\"true\">arrow_forward</span>\n                <select data-default=\"UP\" aria-label=\"Output tombol UP\" class=\"remap-select flex-1 h-8 px-gutter-sm rounded-sm bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface font-mono text-mono-sm focus:ring-2 focus:ring-signal-teal\">\n                  <option value=\"UP\" selected>UP (Bawaan)</option>\n                  <option value=\"DOWN\">DOWN</option><option value=\"LEFT\">LEFT</option><option value=\"RIGHT\">RIGHT</option>\n                  <option value=\"OFF\">Nonaktif</option>\n                </select>\n              </div>\n              <!-- Row: DOWN -->\n              <div class=\"flex items-center justify-between gap-gutter-md px-gutter-md py-gutter-sm rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline\">\n                <span class=\"w-16 font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"mono-md\">DOWN</span>\n                <span class=\"material-symbols-outlined text-[16px] text-light-on-surface-variant dark:text-dark-on-surface-variant\" aria-hidden=\"true\">arrow_forward</span>\n                <select data-default=\"DOWN\" aria-label=\"Output tombol DOWN\" class=\"remap-select flex-1 h-8 px-gutter-sm rounded-sm bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface font-mono text-mono-sm focus:ring-2 focus:ring-signal-teal\">\n                  <option value=\"DOWN\" selected>DOWN (Bawaan)</option>\n                  <option value=\"UP\">UP</option><option value=\"LEFT\">LEFT</option><option value=\"RIGHT\">RIGHT</option>\n                  <option value=\"OFF\">Nonaktif</option>\n                </select>\n              </div>\n              <!-- Row: LEFT -->\n              <div class=\"flex items-center justify-between gap-gutter-md px-gutter-md py-gutter-sm rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline\">\n                <span class=\"w-16 font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"mono-md\">LEFT</span>\n                <span class=\"material-symbols-outlined text-[16px] text-light-on-surface-variant dark:text-dark-on-surface-variant\" aria-hidden=\"true\">arrow_forward</span>\n                <select data-default=\"LEFT\" aria-label=\"Output tombol LEFT\" class=\"remap-select flex-1 h-8 px-gutter-sm rounded-sm bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface font-mono text-mono-sm focus:ring-2 focus:ring-signal-teal\">\n                  <option value=\"LEFT\" selected>LEFT (Bawaan)</option>\n                  <option value=\"UP\">UP</option><option value=\"DOWN\">DOWN</option><option value=\"RIGHT\">RIGHT</option>\n                  <option value=\"OFF\">Nonaktif</option>\n                </select>\n              </div>\n              <!-- Row: RIGHT -->\n              <div class=\"flex items-center justify-between gap-gutter-md px-gutter-md py-gutter-sm rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline\">\n                <span class=\"w-16 font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"mono-md\">RIGHT</span>\n                <span class=\"material-symbols-outlined text-[16px] text-light-on-surface-variant dark:text-dark-on-surface-variant\" aria-hidden=\"true\">arrow_forward</span>\n                <select data-default=\"RIGHT\" aria-label=\"Output tombol RIGHT\" class=\"remap-select flex-1 h-8 px-gutter-sm rounded-sm bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface font-mono text-mono-sm focus:ring-2 focus:ring-signal-teal\">\n                  <option value=\"RIGHT\" selected>RIGHT (Bawaan)</option>\n                  <option value=\"UP\">UP</option><option value=\"DOWN\">DOWN</option><option value=\"LEFT\">LEFT</option>\n                  <option value=\"OFF\">Nonaktif</option>\n                </select>\n              </div>\n              <!-- Row: BACK -->\n              <div class=\"flex items-center justify-between gap-gutter-md px-gutter-md py-gutter-sm rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline\">\n                <span class=\"w-16 font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"mono-md\">BACK</span>\n                <span class=\"material-symbols-outlined text-[16px] text-light-on-surface-variant dark:text-dark-on-surface-variant\" aria-hidden=\"true\">arrow_forward</span>\n                <select data-default=\"BACK\" aria-label=\"Output tombol BACK\" class=\"remap-select flex-1 h-8 px-gutter-sm rounded-sm bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface font-mono text-mono-sm focus:ring-2 focus:ring-signal-teal\">\n                  <option value=\"BACK\" selected>BACK (Bawaan)</option>\n                  <option value=\"START\">START</option><option value=\"MAKRO1\">Makro Slot 1</option>\n                  <option value=\"OFF\">Nonaktif</option>\n                </select>\n              </div>\n              <!-- Row: START -->\n              <div class=\"flex items-center justify-between gap-gutter-md px-gutter-md py-gutter-sm rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline\">\n                <span class=\"w-16 font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"mono-md\">START</span>\n                <span class=\"material-symbols-outlined text-[16px] text-light-on-surface-variant dark:text-dark-on-surface-variant\" aria-hidden=\"true\">arrow_forward</span>\n                <select data-default=\"START\" aria-label=\"Output tombol START\" class=\"remap-select flex-1 h-8 px-gutter-sm rounded-sm bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface font-mono text-mono-sm focus:ring-2 focus:ring-signal-teal\">\n                  <option value=\"START\" selected>START (Bawaan)</option>\n                  <option value=\"BACK\">BACK</option><option value=\"MAKRO1\">Makro Slot 1</option>\n                  <option value=\"OFF\">Nonaktif</option>\n                </select>\n              </div>\n              <!-- Row: R3 -->\n              <div class=\"flex items-center justify-between gap-gutter-md px-gutter-md py-gutter-sm rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline\">\n                <span class=\"w-16 font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"mono-md\">R3</span>\n                <span class=\"material-symbols-outlined text-[16px] text-light-on-surface-variant dark:text-dark-on-surface-variant\" aria-hidden=\"true\">arrow_forward</span>\n                <select data-default=\"R3\" aria-label=\"Output tombol R3\" class=\"remap-select flex-1 h-8 px-gutter-sm rounded-sm bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface font-mono text-mono-sm focus:ring-2 focus:ring-signal-teal\">\n                  <option value=\"R3\" selected>R3 (Bawaan)</option>\n                  <option value=\"A\">A</option><option value=\"B\">B</option><option value=\"X\">X</option><option value=\"Y\">Y</option>\n                  <option value=\"LB\">LB</option><option value=\"RB\">RB</option><option value=\"L3\">L3</option>\n                  <option value=\"OFF\">Nonaktif</option>\n                </select>\n              </div>\n            </div>\n          </article>\n\n        </section>\n\n        <!-- TAB 2: Makro (Hidden on load, toggled via Makro tab) -->\n        <section id=\"panel-makro\" hidden class=\"grid grid-cols-12 gap-gutter-lg items-stretch flex-1\" aria-label=\"Editor rangkaian makro\">\n          <article class=\"col-span-12 bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-md p-gutter-xl flex flex-col gap-gutter-lg\">\n            <header class=\"flex items-center justify-between\">\n              <div>\n                <h2 class=\"font-title text-title-md text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"title-md\">Slot Makro 1  -  Kombo Cepat</h2>\n                <p class=\"font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"body-sm\">Susun urutan tombol dan jeda waktu (ms) yang dijalankan saat tombol pemicu ditekan.</p>\n              </div>\n              <span class=\"px-gutter-sm py-gutter-xs rounded-sm bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-mono text-mono-sm\" data-design-text-token=\"mono-sm\">Pemicu: BACK</span>\n            </header>\n            <div class=\"flex flex-wrap items-center gap-gutter-md p-gutter-lg rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline\">\n              <div class=\"flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline\">\n                <span class=\"font-mono text-mono-md text-light-primary dark:text-dark-primary\" data-design-text-token=\"mono-md\">A</span>\n                <span class=\"font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums\" data-design-text-token=\"mono-sm\">50 ms</span>\n              </div>\n              <span class=\"material-symbols-outlined text-[16px] text-light-on-surface-variant dark:text-dark-on-surface-variant\" aria-hidden=\"true\">arrow_forward</span>\n              <div class=\"flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline\">\n                <span class=\"font-mono text-mono-md text-light-primary dark:text-dark-primary\" data-design-text-token=\"mono-md\">X</span>\n                <span class=\"font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums\" data-design-text-token=\"mono-sm\">80 ms</span>\n              </div>\n              <span class=\"material-symbols-outlined text-[16px] text-light-on-surface-variant dark:text-dark-on-surface-variant\" aria-hidden=\"true\">arrow_forward</span>\n              <div class=\"flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline\">\n                <span class=\"font-mono text-mono-md text-light-primary dark:text-dark-primary\" data-design-text-token=\"mono-md\">RB</span>\n                <span class=\"font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums\" data-design-text-token=\"mono-sm\">120 ms</span>\n              </div>\n            </div>\n          </article>\n        </section>\n\n      </main>", "profil": "<main class=\"flex-1 p-page-margin flex flex-col gap-gutter-lg max-w-full\">\n\n        <!-- Page Header -->\n        <div class=\"flex flex-col gap-gutter-xs\">\n          <h1 class=\"font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"headline-lg\">Profil &amp; Cadangan</h1>\n          <p class=\"font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty\" data-design-text-token=\"body-sm\">Simpan konfigurasi controller sebagai profil siap pakai, atau pulihkan cadangan otomatis sebelum perubahan.</p>\n        </div>\n\n        <!-- Section 1: Simpan Pengaturan Saat Ini -->\n        <section data-component-id=\"card-elevated\" data-component-type=\"card\" data-component-variant=\"elevated\" aria-labelledby=\"save-profile-heading\" class=\"bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-md p-gutter-xl flex flex-col gap-gutter-md\">\n          <div class=\"flex flex-col gap-gutter-xs\">\n            <h2 id=\"save-profile-heading\" class=\"font-title text-title-md text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"title-md\">Simpan Pengaturan Saat Ini</h2>\n            <p class=\"font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"body-sm\">Beri nama profil untuk menyimpan setelan stik, trigger, tombol, dan getaran dari Slot 0.</p>\n          </div>\n\n          <form id=\"save-profile-form\" class=\"flex items-center gap-gutter-md\">\n            <label for=\"profile-name-input\" class=\"sr-only\">Nama profil baru</label>\n            <input id=\"profile-name-input\" type=\"text\" placeholder=\"Contoh: Valorant Presisi\" class=\"flex-1 h-9 px-gutter-md rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant font-body text-body-sm focus:outline-none focus:ring-2 focus:ring-signal-teal\">\n            <button id=\"save-profile-btn\" type=\"submit\" data-component-id=\"button-with-icon\" data-component-type=\"button\" data-component-variant=\"with-icon\" class=\"inline-flex items-center justify-center gap-gutter-sm px-gutter-lg h-9 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg transition-colors duration-state-change hover:opacity-90 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal-teal shrink-0\">\n              <span class=\"material-symbols-outlined text-[18px]\" aria-hidden=\"true\">bookmark_add</span>\n              <span id=\"save-profile-label\" data-design-text-token=\"label-lg\">Simpan Profil</span>\n            </button>\n          </form>\n        </section>\n\n        <!-- Section 2: Profil Tersimpan -->\n        <section data-component-id=\"card-elevated\" data-component-type=\"card\" data-component-variant=\"elevated\" aria-labelledby=\"saved-profiles-heading\" class=\"bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-md p-gutter-xl flex flex-col gap-gutter-md\">\n          <header class=\"flex items-center justify-between gap-gutter-md pb-gutter-xs border-b border-light-outline dark:border-dark-outline\">\n            <div class=\"flex items-center gap-gutter-sm\">\n              <h2 id=\"saved-profiles-heading\" class=\"font-title text-title-md text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"title-md\">Profil Tersimpan</h2>\n              <span id=\"profile-count-badge\" class=\"px-gutter-sm py-gutter-xs rounded-sm bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums\" data-design-text-token=\"mono-sm\">2 Profil</span>\n            </div>\n\n            <button id=\"import-json-btn\" type=\"button\" data-component-id=\"button-secondary\" data-component-type=\"button\" data-component-variant=\"secondary\" class=\"inline-flex items-center justify-center gap-gutter-xs px-gutter-md h-9 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline font-label text-label-md transition-colors duration-state-change hover:border-light-outline-strong dark:hover:border-dark-outline-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal-teal\">\n              <span class=\"material-symbols-outlined text-[16px]\" aria-hidden=\"true\">upload_file</span>\n              <span data-design-text-token=\"label-md\">Impor JSON</span>\n            </button>\n          </header>\n\n          <div id=\"profiles-list\" class=\"flex flex-col gap-gutter-sm\">\n            <!-- Profile 1 -->\n            <div class=\"profile-row flex items-center justify-between gap-gutter-md px-gutter-md py-gutter-md rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline\">\n              <div class=\"flex flex-col gap-gutter-xs min-w-0\">\n                <div class=\"flex items-center gap-gutter-sm\">\n                  <span class=\"font-title text-title-md text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"title-md\">FPS Presisi</span>\n                  <span class=\"px-gutter-sm py-gutter-xs rounded-sm bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-mono text-mono-sm\" data-design-text-token=\"mono-sm\">Aktif</span>\n                </div>\n                <span class=\"font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"body-sm\">Deadzone 4% • Kurva Cepat • 1 tombol diubah</span>\n              </div>\n\n              <div class=\"flex items-center gap-gutter-sm shrink-0\">\n                <button type=\"button\" class=\"apply-profile-btn inline-flex items-center justify-center px-gutter-md h-8 rounded-sm bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md transition-colors duration-state-change hover:opacity-90\">\n                  <span data-design-text-token=\"label-md\">Terapkan</span>\n                </button>\n                <button type=\"button\" class=\"inline-flex items-center justify-center px-gutter-md h-8 rounded-sm bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline font-label text-label-md transition-colors duration-state-change hover:border-light-outline-strong dark:hover:border-dark-outline-strong\">\n                  <span data-design-text-token=\"label-md\">Ekspor</span>\n                </button>\n                <button type=\"button\" class=\"delete-profile-btn inline-flex items-center justify-center px-gutter-md h-8 rounded-sm bg-light-surface-container dark:bg-dark-surface-container text-light-error dark:text-dark-error border border-light-outline dark:border-dark-outline font-label text-label-md transition-colors duration-state-change hover:border-light-error dark:hover:border-dark-error\">\n                  <span data-design-text-token=\"label-md\">Hapus</span>\n                </button>\n              </div>\n            </div>\n\n            <!-- Profile 2 -->\n            <div class=\"profile-row flex items-center justify-between gap-gutter-md px-gutter-md py-gutter-md rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline\">\n              <div class=\"flex flex-col gap-gutter-xs min-w-0\">\n                <span class=\"font-title text-title-md text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"title-md\">Racing Default</span>\n                <span class=\"font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"body-sm\">Deadzone 2% • Kurva Linear • Getaran 80%</span>\n              </div>\n\n              <div class=\"flex items-center gap-gutter-sm shrink-0\">\n                <button type=\"button\" class=\"apply-profile-btn inline-flex items-center justify-center px-gutter-md h-8 rounded-sm bg-light-surface-container dark:bg-dark-surface-container text-light-primary dark:text-dark-primary border border-light-primary dark:border-dark-primary font-label text-label-md transition-colors duration-state-change hover:bg-light-primary-container dark:hover:bg-dark-primary-container\">\n                  <span data-design-text-token=\"label-md\">Terapkan</span>\n                </button>\n                <button type=\"button\" class=\"inline-flex items-center justify-center px-gutter-md h-8 rounded-sm bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline font-label text-label-md transition-colors duration-state-change hover:border-light-outline-strong dark:hover:border-dark-outline-strong\">\n                  <span data-design-text-token=\"label-md\">Ekspor</span>\n                </button>\n                <button type=\"button\" class=\"delete-profile-btn inline-flex items-center justify-center px-gutter-md h-8 rounded-sm bg-light-surface-container dark:bg-dark-surface-container text-light-error dark:text-dark-error border border-light-outline dark:border-dark-outline font-label text-label-md transition-colors duration-state-change hover:border-light-error dark:hover:border-dark-error\">\n                  <span data-design-text-token=\"label-md\">Hapus</span>\n                </button>\n              </div>\n            </div>\n          </div>\n        </section>\n\n        <!-- Section 3: Cadangan Otomatis -->\n        <section data-component-id=\"card-elevated\" data-component-type=\"card\" data-component-variant=\"elevated\" aria-labelledby=\"auto-backup-heading\" class=\"bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-md p-gutter-xl flex flex-col gap-gutter-md\">\n          <header class=\"flex items-center justify-between gap-gutter-md pb-gutter-xs border-b border-light-outline dark:border-dark-outline\">\n            <div class=\"flex flex-col gap-gutter-xs\">\n              <h2 id=\"auto-backup-heading\" class=\"font-title text-title-md text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"title-md\">Cadangan Otomatis</h2>\n              <p class=\"font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"body-sm\">Dibuat otomatis setiap kali Anda menyimpan perubahan ke controller.</p>\n            </div>\n          </header>\n\n          <div class=\"flex flex-col gap-gutter-sm\">\n            <!-- Backup 1 -->\n            <div class=\"flex items-center justify-between gap-gutter-md px-gutter-md py-gutter-sm rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline\">\n              <div class=\"flex items-center gap-gutter-md min-w-0\">\n                <span class=\"font-mono text-mono-sm text-light-primary dark:text-dark-primary tabular-nums shrink-0\" data-design-text-token=\"mono-sm\">16 Des 2026, 05:18</span>\n                <span class=\"font-body text-body-sm text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"body-sm\">Sebelum ubah Tombol &amp; Makro (RB → L3)</span>\n              </div>\n              <button type=\"button\" class=\"restore-btn inline-flex items-center justify-center gap-gutter-xs px-gutter-md h-8 rounded-sm bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline font-label text-label-md transition-colors duration-state-change hover:border-light-outline-strong dark:hover:border-dark-outline-strong shrink-0\">\n                <span class=\"material-symbols-outlined text-[16px]\" aria-hidden=\"true\">history</span>\n                <span data-design-text-token=\"label-md\">Pulihkan</span>\n              </button>\n            </div>\n\n            <!-- Backup 2 -->\n            <div class=\"flex items-center justify-between gap-gutter-md px-gutter-md py-gutter-sm rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline\">\n              <div class=\"flex items-center gap-gutter-md min-w-0\">\n                <span class=\"font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums shrink-0\" data-design-text-token=\"mono-sm\">15 Des 2026, 21:42</span>\n                <span class=\"font-body text-body-sm text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"body-sm\">Sebelum kalibrasi Stik Kiri</span>\n              </div>\n              <button type=\"button\" class=\"restore-btn inline-flex items-center justify-center gap-gutter-xs px-gutter-md h-8 rounded-sm bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline font-label text-label-md transition-colors duration-state-change hover:border-light-outline-strong dark:hover:border-dark-outline-strong shrink-0\">\n                <span class=\"material-symbols-outlined text-[16px]\" aria-hidden=\"true\">history</span>\n                <span data-design-text-token=\"label-md\">Pulihkan</span>\n              </button>\n            </div>\n          </div>\n        </section>\n\n        <!-- Danger Card: Reset Pabrik Controller -->\n        <section aria-labelledby=\"factory-reset-heading\" class=\"bg-light-surface-container dark:bg-dark-surface-container border border-light-error/50 dark:border-dark-error/50 rounded-md p-gutter-xl flex items-center justify-between gap-gutter-lg\">\n          <div class=\"flex flex-col gap-gutter-xs\">\n            <h2 id=\"factory-reset-heading\" class=\"font-title text-title-md text-light-error dark:text-dark-error\" data-design-text-token=\"title-md\">Reset Pabrik Controller</h2>\n            <p class=\"font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty\" data-design-text-token=\"body-sm\">Mengembalikan seluruh setelan stik, trigger, tombol, dan getaran di memori controller ke bawaan pabrik.</p>\n          </div>\n\n          <button id=\"factory-reset-btn\" type=\"button\" class=\"inline-flex items-center justify-center gap-gutter-xs px-gutter-lg h-9 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-error dark:text-dark-error border border-light-error/50 dark:border-dark-error/50 font-label text-label-lg transition-colors duration-state-change hover:bg-light-error hover:text-light-on-error dark:hover:bg-dark-error dark:hover:text-dark-on-error shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-error dark:focus-visible:ring-dark-error\">\n            <span class=\"material-symbols-outlined text-[18px]\" aria-hidden=\"true\">restart_alt</span>\n            <span id=\"factory-reset-label\" data-design-text-token=\"label-lg\">Reset Pabrik</span>\n          </button>\n        </section>\n\n      </main>", "setelan": "<main class=\"flex-1 p-page-margin flex flex-col gap-gutter-lg max-w-full\">\n\n        <!-- Page Header -->\n        <div class=\"flex flex-col gap-gutter-xs\">\n          <h1 class=\"font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"headline-lg\">Setelan &amp; Perangkat</h1>\n          <p class=\"font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty\" data-design-text-token=\"body-sm\">Kelola koneksi controller yang terdeteksi, informasi perangkat keras, dan preferensi tampilan aplikasi.</p>\n        </div>\n\n        <!-- Two-Column Layout -->\n        <div class=\"grid grid-cols-12 gap-gutter-lg items-stretch\">\n\n          <!-- Left Column: Perangkat Controller -->\n          <section data-component-id=\"card-elevated\" data-component-type=\"card\" data-component-variant=\"elevated\" aria-labelledby=\"device-card-heading\" class=\"col-span-7 h-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-md p-gutter-xl flex flex-col justify-between gap-gutter-lg\">\n            <div class=\"flex flex-col gap-gutter-md\">\n              <header class=\"flex items-center justify-between gap-gutter-md pb-gutter-xs border-b border-light-outline dark:border-dark-outline\">\n                <div class=\"flex flex-col gap-gutter-xs\">\n                  <h2 id=\"device-card-heading\" class=\"font-title text-title-md text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"title-md\">Perangkat Controller</h2>\n                  <p class=\"font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"body-sm\">Pilih controller aktif untuk tes dan kalibrasi.</p>\n                </div>\n\n                <button id=\"scan-device-btn\" type=\"button\" data-component-id=\"button-secondary\" data-component-type=\"button\" data-component-variant=\"secondary\" class=\"inline-flex items-center justify-center gap-gutter-xs px-gutter-md h-9 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline font-label text-label-md transition-colors duration-state-change hover:border-light-outline-strong dark:hover:border-dark-outline-strong shrink-0\">\n                  <span class=\"material-symbols-outlined text-[16px]\" aria-hidden=\"true\">search</span>\n                  <span id=\"scan-device-label\" data-design-text-token=\"label-md\">Cari Controller</span>\n                </button>\n              </header>\n\n              <!-- Detected Device List -->\n              <div class=\"flex flex-col gap-gutter-sm\">\n                <!-- Device 1: Active -->\n                <div class=\"device-row flex items-center justify-between gap-gutter-md px-gutter-md py-gutter-md rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-signal-teal\">\n                  <div class=\"flex items-center gap-gutter-md min-w-0\">\n                    <span class=\"w-9 h-9 rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container inline-flex items-center justify-center shrink-0\">\n                      <span class=\"material-symbols-outlined text-[20px]\" aria-hidden=\"true\">stadia_controller</span>\n                    </span>\n                    <div class=\"flex flex-col gap-gutter-xs min-w-0\">\n                      <div class=\"flex items-center gap-gutter-sm\">\n                        <span class=\"font-title text-title-md text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"title-md\">Padn1ty Device</span>\n                        <span class=\"inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container font-mono text-mono-sm\" data-design-text-token=\"mono-sm\">Terhubung</span>\n                      </div>\n                      <span class=\"font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"body-sm\">Sinyal: Kuat (USB / 2.4G)</span>\n                    </div>\n                  </div>\n\n                  <button type=\"button\" class=\"select-device-btn inline-flex items-center justify-center px-gutter-md h-8 rounded-sm bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md shrink-0\">\n                    <span data-design-text-token=\"label-md\">Aktif</span>\n                  </button>\n                </div>\n\n                <!-- Device 2: Standby -->\n                <div class=\"device-row flex items-center justify-between gap-gutter-md px-gutter-md py-gutter-md rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline\">\n                  <div class=\"flex items-center gap-gutter-md min-w-0\">\n                    <span class=\"w-9 h-9 rounded bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant border border-light-outline dark:border-dark-outline inline-flex items-center justify-center shrink-0\">\n                      <span class=\"material-symbols-outlined text-[20px]\" aria-hidden=\"true\">sports_esports</span>\n                    </span>\n                    <div class=\"flex flex-col gap-gutter-xs min-w-0\">\n                      <div class=\"flex items-center gap-gutter-sm\">\n                        <span class=\"font-title text-title-md text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"title-md\">Gamepad Cadangan #2</span>\n                        <span class=\"px-gutter-sm py-gutter-xs rounded-sm bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline text-light-on-surface-variant dark:text-dark-on-surface-variant font-mono text-mono-sm\" data-design-text-token=\"mono-sm\">Siaga</span>\n                      </div>\n                      <span class=\"font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"body-sm\">Sinyal: Baik (2.4G)</span>\n                    </div>\n                  </div>\n\n                  <button type=\"button\" class=\"select-device-btn inline-flex items-center justify-center px-gutter-md h-8 rounded-sm bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline font-label text-label-md transition-colors duration-state-change hover:border-light-primary dark:hover:border-dark-primary shrink-0\">\n                    <span data-design-text-token=\"label-md\">Pilih</span>\n                  </button>\n                </div>\n              </div>\n            </div>\n\n            <!-- Hardware Info Summary -->\n            <div class=\"flex flex-col gap-gutter-sm pt-gutter-md border-t border-light-outline dark:border-dark-outline\">\n              <span class=\"font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"label-md\">Informasi Perangkat Keras</span>\n              <div class=\"grid grid-cols-3 gap-gutter-md\">\n                <div class=\"px-gutter-md py-gutter-sm rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline flex flex-col gap-gutter-xs\">\n                  <span class=\"font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"label-md\">Model</span>\n                  <span class=\"font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"mono-md\">KL-Pro Hall V2</span>\n                </div>\n                <div class=\"px-gutter-md py-gutter-sm rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline flex flex-col gap-gutter-xs\">\n                  <span class=\"font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"label-md\">Firmware</span>\n                  <span class=\"font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums\" data-design-text-token=\"mono-md\">v2.4.8</span>\n                </div>\n                <div class=\"px-gutter-md py-gutter-sm rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline flex flex-col gap-gutter-xs\">\n                  <span class=\"font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"label-md\">Mode</span>\n                  <span class=\"font-mono text-mono-md text-light-primary dark:text-dark-primary\" data-design-text-token=\"mono-md\">XInput</span>\n                </div>\n              </div>\n            </div>\n          </section>\n\n          <!-- Right Column: Preferensi Aplikasi -->\n          <section data-component-id=\"card-elevated\" data-component-type=\"card\" data-component-variant=\"elevated\" aria-labelledby=\"app-prefs-heading\" class=\"col-span-5 h-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-md p-gutter-xl flex flex-col gap-gutter-lg\">\n            <header class=\"flex flex-col gap-gutter-xs pb-gutter-xs border-b border-light-outline dark:border-dark-outline\">\n              <h2 id=\"app-prefs-heading\" class=\"font-title text-title-md text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"title-md\">Preferensi Aplikasi</h2>\n              <p class=\"font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"body-sm\">Pengaturan tampilan dan kenyamanan aplikasi di Windows.</p>\n            </header>\n\n            <!-- 1. Tema -->\n            <div class=\"flex flex-col gap-gutter-sm\">\n              <div class=\"flex flex-col gap-gutter-xs\">\n                <span class=\"font-label text-label-lg text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"label-lg\">Tema</span>\n                <span class=\"font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"body-sm\">Pilih tampilan gelap obsidian atau terang.</span>\n              </div>\n              <div class=\"grid grid-cols-2 p-gutter-xs rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline gap-gutter-xs\" role=\"group\" aria-label=\"Pilih tema aplikasi\">\n                <button type=\"button\" data-theme-choice=\"dark\" aria-pressed=\"true\" class=\"theme-seg-btn py-gutter-sm rounded-sm bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-md transition-colors duration-state-change\">\n                  <span data-design-text-token=\"label-md\">Gelap</span>\n                </button>\n                <button type=\"button\" data-theme-choice=\"light\" aria-pressed=\"false\" class=\"theme-seg-btn py-gutter-sm rounded-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface font-label text-label-md transition-colors duration-state-change\">\n                  <span data-design-text-token=\"label-md\">Terang</span>\n                </button>\n              </div>\n            </div>\n\n            <!-- 2. Bahasa -->\n            <div class=\"flex flex-col gap-gutter-sm\">\n              <div class=\"flex flex-col gap-gutter-xs\">\n                <span class=\"font-label text-label-lg text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"label-lg\">Bahasa</span>\n                <span class=\"font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"body-sm\">Bahasa antarmuka Padn1ty.</span>\n              </div>\n              <div class=\"grid grid-cols-2 p-gutter-xs rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline gap-gutter-xs\" role=\"group\" aria-label=\"Pilih bahasa aplikasi\">\n                <button type=\"button\" aria-pressed=\"true\" class=\"lang-seg-btn py-gutter-sm rounded-sm bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-md transition-colors duration-state-change\">\n                  <span data-design-text-token=\"label-md\">Indonesia</span>\n                </button>\n                <button type=\"button\" aria-pressed=\"false\" class=\"lang-seg-btn py-gutter-sm rounded-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface font-label text-label-md transition-colors duration-state-change\">\n                  <span data-design-text-token=\"label-md\">English</span>\n                </button>\n              </div>\n            </div>\n\n            <!-- 3. Kehalusan Tampilan -->\n            <div class=\"flex flex-col gap-gutter-sm\">\n              <div class=\"flex flex-col gap-gutter-xs\">\n                <span class=\"font-label text-label-lg text-light-on-surface dark:text-dark-on-surface\" data-design-text-token=\"label-lg\">Kehalusan Tampilan</span>\n                <span class=\"font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant\" data-design-text-token=\"body-sm\">Laju pembaruan grafik stik dan trigger di layar.</span>\n              </div>\n              <div class=\"grid grid-cols-3 p-gutter-xs rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline gap-gutter-xs\" role=\"group\" aria-label=\"Pilih kehalusan tampilan\">\n                <button type=\"button\" aria-pressed=\"true\" class=\"hz-seg-btn py-gutter-sm rounded-sm bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-md transition-colors duration-state-change\">\n                  <span data-design-text-token=\"label-md\">Auto</span>\n                </button>\n                <button type=\"button\" aria-pressed=\"false\" class=\"hz-seg-btn py-gutter-sm rounded-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface font-mono text-mono-sm tabular-nums transition-colors duration-state-change\">\n                  <span data-design-text-token=\"mono-sm\">60 Hz</span>\n                </button>\n                <button type=\"button\" aria-pressed=\"false\" class=\"hz-seg-btn py-gutter-sm rounded-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface font-mono text-mono-sm tabular-nums transition-colors duration-state-change\">\n                  <span data-design-text-token=\"mono-sm\">120 Hz</span>\n                </button>\n              </div>\n            </div>\n\n          </section>\n\n        </div>\n      </main>"};

/* DualShock 4 Views */
Object.assign(window.APP_VIEWS, {
  "ds4-monitor": `<main class="ds4-page">
    <div class="ds4-header">
      <div class="flex flex-col gap-gutter-xs">
        <h1 class="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">Tes Controller (DS4)</h1>
        <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Pantau stik analog, trigger L2/R2, tombol PlayStation, baterai, dan Virtual Xbox 360.</p>
      </div>
      <div class="ds4-header-actions">
        <select id="ds4-device-selector" aria-label="Pilih DualShock 4" class="h-9 pl-3 pr-8 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline font-mono text-mono-sm cursor-pointer" hidden></select>
        <span id="ds4-conn-badge" class="ds4-badge">
          <span class="w-2 h-2 rounded-full bg-light-on-surface-variant dark:bg-dark-on-surface-variant" aria-hidden="true"></span>
          <span>Offline</span>
        </span>
        <span id="ds4-battery-badge" class="ds4-badge font-mono tabular-nums">
          <svg width="18" height="12" viewBox="0 0 22 12" aria-hidden="true" style="display:inline-block;flex-shrink:0;">
            <rect x="1" y="1.5" width="17" height="9" rx="2" fill="none" stroke="currentColor" stroke-width="1.5" />
            <rect x="19" y="4" width="2" height="4" rx="1" fill="currentColor" />
            <rect id="ds4-battery-fill" x="3" y="3.5" width="0" height="5" rx="1" fill="#10b981" />
            <polygon id="ds4-battery-bolt" points="10.5,2 7,6.5 9.5,6.5 8.5,10 12.5,5.5 10,5.5" fill="#ffffff" stroke="#071a17" stroke-width="0.4" style="display:none;" />
          </svg>
          <span id="ds4-battery-text">-</span>
        </span>
        <button id="ds4-reset-btn" type="button" class="ds4-btn-secondary">
          <span class="material-symbols-outlined text-[16px]" aria-hidden="true">restart_alt</span>
          <span>Reset</span>
        </button>
        <button id="ds4-monitor-rumble-1s-btn" type="button" class="ds4-btn-secondary">
          <span class="material-symbols-outlined text-[16px]" aria-hidden="true">vibration</span>
          <span>Getar 1 dtk</span>
        </button>
        <button id="ds4-monitor-rumble-inf-btn" type="button" class="ds4-btn-secondary">
          <span class="material-symbols-outlined text-[16px]" aria-hidden="true">all_inclusive</span>
          <span id="ds4-monitor-rumble-inf-label">Getar Terus</span>
        </button>
      </div>
    </div>

    <section class="ds4-bridge-banner" aria-label="Virtual Xbox 360 Bridge">
      <div class="flex flex-col gap-gutter-xs">
        <div class="flex flex-wrap items-center gap-gutter-sm">
          <h2 class="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">Virtual Xbox 360 (Game Non-Steam)</h2>
          <span id="ds4-vigem-badge" class="ds4-badge">Mengecek ViGEmBus...</span>
        </div>
        <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Ubah input DualShock 4 menjadi controller Xbox 360 virtual agar terbaca otomatis di game non-Steam.</p>
      </div>
      <div class="ds4-bridge-controls">
        <span id="ds4-bridge-state-text" class="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Nonaktif</span>
        <label class="kl-switch" aria-label="Aktifkan Virtual Xbox 360">
          <input id="ds4-xinput-toggle" type="checkbox" />
          <span class="kl-switch-track"></span>
          <span class="kl-switch-thumb"></span>
        </label>
      </div>
    </section>

    <div id="ds4-multi-banner" class="p-gutter-md rounded-md bg-light-surface-container-high dark:bg-dark-surface-container-high border border-amber-warning/40 flex items-center gap-gutter-sm" hidden>
      <span class="material-symbols-outlined text-[18px] text-amber-warning shrink-0" aria-hidden="true">info</span>
      <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Terdeteksi controller XInput lain aktif. Virtual Xbox 360 DS4 akan memakai slot berikutnya (matikan bridge jika game sudah mendukung DS4 langsung).</p>
    </div>

    <section class="ds4-grid-2" aria-label="Diagnostik Stik DualShock 4">
      <article class="ds4-card">
        <div class="ds4-card-head">
          <div>
            <h2 class="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">Stik Kiri</h2>
            <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Jangkauan radial &amp; kestabilan titik pusat</p>
          </div>
          <span id="ds4-left-badge" class="ds4-badge">Belum aktif</span>
        </div>
        <div class="ds4-stick-layout">
          <div id="ds4-left-well" class="ds4-stick-well">
            <svg viewBox="0 0 180 180" class="w-full h-full" aria-label="Grafik jangkauan Stik Kiri DS4">
              <circle cx="90" cy="90" r="78" fill="none" stroke="currentColor" stroke-width="1" class="text-light-outline dark:text-dark-outline" stroke-dasharray="3 3"></circle>
              <circle cx="90" cy="90" r="52" fill="none" stroke="currentColor" stroke-width="1" class="text-light-outline dark:text-dark-outline"></circle>
              <circle cx="90" cy="90" r="26" fill="none" stroke="currentColor" stroke-width="1" class="text-light-outline dark:text-dark-outline"></circle>
              <line x1="12" y1="90" x2="168" y2="90" stroke="currentColor" stroke-width="1" class="text-light-outline dark:text-dark-outline"></line>
              <line x1="90" y1="12" x2="90" y2="168" stroke="currentColor" stroke-width="1" class="text-light-outline dark:text-dark-outline"></line>
              <polygon id="ds4-left-poly" points="" fill="rgba(20,184,166,0.14)" stroke="#14B8A6" stroke-width="1.5" stroke-linejoin="round"></polygon>
              <circle cx="90" cy="90" r="2.5" fill="currentColor" class="text-light-on-surface-variant dark:text-dark-on-surface-variant" opacity="0.5"></circle>
              <line id="ds4-left-line" x1="90" y1="90" x2="90" y2="90" stroke="#14B8A6" stroke-width="2"></line>
              <circle id="ds4-left-dot" cx="90" cy="90" r="5" fill="#14B8A6"></circle>
            </svg>
          </div>
          <div class="flex flex-col gap-gutter-sm w-full">
            <div class="ds4-stat-box">
              <div class="flex flex-col gap-gutter-xs">
                <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Koordinat XY</span>
                <span id="ds4-left-xy" class="font-mono text-mono-sm tabular-nums">+0.00, +0.00</span>
              </div>
              <div class="flex flex-col gap-gutter-xs">
                <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Circularity</span>
                <span id="ds4-left-circ" class="font-mono text-mono-sm tabular-nums">0.0%</span>
              </div>
              <div class="flex flex-col gap-gutter-xs">
                <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Resting Jitter</span>
                <span id="ds4-left-jitter" class="font-mono text-mono-sm tabular-nums">0.000</span>
              </div>
            </div>
            <div class="ds4-reach-grid">
              <div class="ds4-reach-chip"><span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Kiri</span><span id="ds4-left-max-l" class="font-mono text-mono-sm tabular-nums">0%</span></div>
              <div class="ds4-reach-chip"><span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Kanan</span><span id="ds4-left-max-r" class="font-mono text-mono-sm tabular-nums">0%</span></div>
              <div class="ds4-reach-chip"><span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Atas</span><span id="ds4-left-max-u" class="font-mono text-mono-sm tabular-nums">0%</span></div>
              <div class="ds4-reach-chip"><span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Bawah</span><span id="ds4-left-max-d" class="font-mono text-mono-sm tabular-nums">0%</span></div>
            </div>
          </div>
        </div>
      </article>

      <article class="ds4-card">
        <div class="ds4-card-head">
          <div>
            <h2 class="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">Stik Kanan</h2>
            <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Jangkauan radial &amp; kestabilan titik pusat</p>
          </div>
          <span id="ds4-right-badge" class="ds4-badge">Belum aktif</span>
        </div>
        <div class="ds4-stick-layout">
          <div id="ds4-right-well" class="ds4-stick-well">
            <svg viewBox="0 0 180 180" class="w-full h-full" aria-label="Grafik jangkauan Stik Kanan DS4">
              <circle cx="90" cy="90" r="78" fill="none" stroke="currentColor" stroke-width="1" class="text-light-outline dark:text-dark-outline" stroke-dasharray="3 3"></circle>
              <circle cx="90" cy="90" r="52" fill="none" stroke="currentColor" stroke-width="1" class="text-light-outline dark:text-dark-outline"></circle>
              <circle cx="90" cy="90" r="26" fill="none" stroke="currentColor" stroke-width="1" class="text-light-outline dark:text-dark-outline"></circle>
              <line x1="12" y1="90" x2="168" y2="90" stroke="currentColor" stroke-width="1" class="text-light-outline dark:text-dark-outline"></line>
              <line x1="90" y1="12" x2="90" y2="168" stroke="currentColor" stroke-width="1" class="text-light-outline dark:text-dark-outline"></line>
              <polygon id="ds4-right-poly" points="" fill="rgba(20,184,166,0.14)" stroke="#14B8A6" stroke-width="1.5" stroke-linejoin="round"></polygon>
              <circle cx="90" cy="90" r="2.5" fill="currentColor" class="text-light-on-surface-variant dark:text-dark-on-surface-variant" opacity="0.5"></circle>
              <line id="ds4-right-line" x1="90" y1="90" x2="90" y2="90" stroke="#14B8A6" stroke-width="2"></line>
              <circle id="ds4-right-dot" cx="90" cy="90" r="5" fill="#14B8A6"></circle>
            </svg>
          </div>
          <div class="flex flex-col gap-gutter-sm w-full">
            <div class="ds4-stat-box">
              <div class="flex flex-col gap-gutter-xs">
                <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Koordinat XY</span>
                <span id="ds4-right-xy" class="font-mono text-mono-sm tabular-nums">+0.00, +0.00</span>
              </div>
              <div class="flex flex-col gap-gutter-xs">
                <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Circularity</span>
                <span id="ds4-right-circ" class="font-mono text-mono-sm tabular-nums">0.0%</span>
              </div>
              <div class="flex flex-col gap-gutter-xs">
                <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Resting Jitter</span>
                <span id="ds4-right-jitter" class="font-mono text-mono-sm tabular-nums">0.000</span>
              </div>
            </div>
            <div class="ds4-reach-grid">
              <div class="ds4-reach-chip"><span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Kiri</span><span id="ds4-right-max-l" class="font-mono text-mono-sm tabular-nums">0%</span></div>
              <div class="ds4-reach-chip"><span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Kanan</span><span id="ds4-right-max-r" class="font-mono text-mono-sm tabular-nums">0%</span></div>
              <div class="ds4-reach-chip"><span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Atas</span><span id="ds4-right-max-u" class="font-mono text-mono-sm tabular-nums">0%</span></div>
              <div class="ds4-reach-chip"><span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Bawah</span><span id="ds4-right-max-d" class="font-mono text-mono-sm tabular-nums">0%</span></div>
            </div>
          </div>
        </div>
      </article>
    </section>

    <article class="ds4-card">
      <div class="ds4-card-head">
        <div class="flex flex-wrap items-center gap-gutter-md">
          <h2 id="ds4-vis-card-title" class="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">Visualisasi Output Xbox 360</h2>
          <div class="flex items-center gap-gutter-md text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <span class="inline-flex items-center gap-gutter-xs"><span class="w-2.5 h-2.5 rounded-full border border-light-outline-strong dark:border-dark-outline-strong" aria-hidden="true"></span><span>Belum dites</span></span>
            <span class="inline-flex items-center gap-gutter-xs"><span class="w-2.5 h-2.5 rounded-full bg-signal-teal" aria-hidden="true"></span><span>Sedang ditekan</span></span>
            <span class="inline-flex items-center gap-gutter-xs"><span class="w-2.5 h-2.5 rounded-full border border-emerald-verified bg-emerald-verified/20" aria-hidden="true"></span><span>Sudah teruji</span></span>
          </div>
        </div>
        <div class="flex flex-wrap items-center gap-gutter-sm">
          <div id="ds4-vis-toggle" class="ds4-mode-seg" role="group" aria-label="Mode tampilan controller">
            <button type="button" data-ds4-vis="x360" class="ds4-mode-seg-btn active">Output Xbox</button>
            <button type="button" data-ds4-vis="ds4" class="ds4-mode-seg-btn">Fisik DS4</button>
            <button type="button" data-ds4-vis="both" class="ds4-mode-seg-btn">Keduanya</button>
          </div>
          <span id="ds4-pressed-text" class="ds4-badge font-mono tabular-nums">Tidak ada</span>
          <span id="ds4-tested-count" class="ds4-badge ds4-badge-ok font-mono tabular-nums">0/17</span>
        </div>
      </div>

      <div id="ds4-vis-stage" class="pt-gutter-xs">
        <div id="ds4-vis-ds4-pane" class="ds4-vis-pane" hidden>
          <span id="ds4-vis-ds4-caption" class="ds4-badge font-mono" hidden>Input Fisik DualShock 4</span>
          <svg id="ds4-gamepad-svg" viewBox="0 0 560 410" class="w-full max-w-[460px] mx-auto select-none" style="max-width: 460px;" aria-label="Visualisasi DualShock 4">
          <defs>
            <clipPath id="ds4-lt-clip"><rect x="114" y="10" width="44" height="54" rx="16" /></clipPath>
            <clipPath id="ds4-rt-clip"><rect x="402" y="10" width="44" height="54" rx="16" /></clipPath>
          </defs>

          <!-- L2 & R2 Analog Capsules -->
          <g class="gp-group" data-ds4-btn="l2_btn" data-state="untested">
            <rect x="114" y="10" width="44" height="54" rx="16" class="gp-trigger-track" />
            <g clip-path="url(#ds4-lt-clip)">
              <rect id="ds4-svg-lt-fill" x="114" y="64" width="44" height="0" fill="#14B8A6" />
            </g>
            <text x="136" y="31" text-anchor="middle" font-size="11" font-weight="600" class="font-mono gp-label">L2</text>
            <text id="ds4-svg-lt-pct" x="136" y="49" text-anchor="middle" font-size="10" class="font-mono gp-label">0%</text>
          </g>

          <g class="gp-group" data-ds4-btn="r2_btn" data-state="untested">
            <rect x="402" y="10" width="44" height="54" rx="16" class="gp-trigger-track" />
            <g clip-path="url(#ds4-rt-clip)">
              <rect id="ds4-svg-rt-fill" x="402" y="64" width="44" height="0" fill="#14B8A6" />
            </g>
            <text x="424" y="31" text-anchor="middle" font-size="11" font-weight="600" class="font-mono gp-label">R2</text>
            <text id="ds4-svg-rt-pct" x="424" y="49" text-anchor="middle" font-size="10" class="font-mono gp-label">0%</text>
          </g>

          <!-- L1 & R1 Clean Pill Bumpers -->
          <g class="gp-group" data-ds4-btn="l1" data-state="untested">
            <rect x="98" y="74" width="76" height="22" rx="11" class="gp-btn" />
            <text x="136" y="89" text-anchor="middle" font-size="11" font-weight="600" class="font-mono gp-label">L1</text>
          </g>
          <g class="gp-group" data-ds4-btn="r1" data-state="untested">
            <rect x="386" y="74" width="76" height="22" rx="11" class="gp-btn" />
            <text x="424" y="89" text-anchor="middle" font-size="11" font-weight="600" class="font-mono gp-label">R1</text>
          </g>

          <!-- Authentic DS4 Body shifted down below triggers & bumpers -->
          <g transform="translate(0, 62)">
            <!-- Authentic DS4 Body Shell (rounded shoulders, slim tapered grips, protruding stick pods) -->
            <path class="gp-shell" d="M 210,46 L 350,46 C 368,46 382,48 394,48 C 424,48 456,50 474,70 C 492,90 502,138 510,198 C 516,246 518,292 496,314 C 482,326 462,326 448,314 C 430,298 416,262 394,218 C 384,230 370,236 354,236 C 334,236 318,228 310,218 C 300,220 290,220 280,220 C 270,220 260,220 250,218 C 242,228 226,236 206,236 C 190,236 176,230 166,218 C 144,262 130,298 112,314 C 98,326 78,326 64,314 C 42,292 44,246 50,198 C 58,138 68,90 86,70 C 104,50 136,48 166,48 C 178,48 192,46 210,46 Z" />

            <!-- Flush Flat-Top Touchpad + Lightbar strip -->
            <g class="gp-group" data-ds4-btn="touchpad" data-state="untested">
              <path class="gp-btn" d="M 210,46 L 350,46 L 350,114 Q 350,124 340,124 L 220,124 Q 210,124 210,114 Z" />
              <rect id="ds4-svg-lightbar" x="232" y="47" width="96" height="4" rx="2" fill="#00439C" />
              <text x="280" y="90" text-anchor="middle" font-size="10" font-weight="600" letter-spacing="0.6" class="font-mono gp-label">TOUCHPAD</text>
            </g>

            <!-- 3-Row Speaker Grille -->
            <g fill="currentColor" opacity="0.28" aria-hidden="true">
              <circle cx="268" cy="142" r="1.4" />
              <circle cx="274" cy="142" r="1.4" />
              <circle cx="280" cy="142" r="1.4" />
              <circle cx="286" cy="142" r="1.4" />
              <circle cx="292" cy="142" r="1.4" />
              <circle cx="271" cy="148" r="1.4" />
              <circle cx="277" cy="148" r="1.4" />
              <circle cx="283" cy="148" r="1.4" />
              <circle cx="289" cy="148" r="1.4" />
              <circle cx="274" cy="154" r="1.4" />
              <circle cx="280" cy="154" r="1.4" />
              <circle cx="286" cy="154" r="1.4" />
            </g>

            <!-- SHARE & OPT Vertical Pills -->
            <g class="gp-group" data-ds4-btn="share" data-state="untested">
              <text x="190" y="55" text-anchor="middle" font-size="7.5" font-weight="600" letter-spacing="0.3" class="font-mono gp-label">SHARE</text>
              <rect x="184" y="60" width="12" height="24" rx="6" class="gp-btn" />
            </g>
            <g class="gp-group" data-ds4-btn="options" data-state="untested">
              <text x="370" y="55" text-anchor="middle" font-size="7.5" font-weight="600" letter-spacing="0.3" class="font-mono gp-label">OPT</text>
              <rect x="364" y="60" width="12" height="24" rx="6" class="gp-btn" />
            </g>

            <!-- PlayStation Pointed Chevron D-Pad (no outer ring, centered at 128,128) -->
            <g class="gp-group" data-ds4-btn="dpad_up" data-state="untested">
              <path class="gp-btn" d="M 118,93 Q 118,89 122,89 L 134,89 Q 138,89 138,93 L 138,111 L 128,121 L 118,111 Z" />
            </g>
            <g class="gp-group" data-ds4-btn="dpad_down" data-state="untested">
              <path class="gp-btn" d="M 118,163 Q 118,167 122,167 L 134,167 Q 138,167 138,163 L 138,145 L 128,135 L 118,145 Z" />
            </g>
            <g class="gp-group" data-ds4-btn="dpad_left" data-state="untested">
              <path class="gp-btn" d="M 93,118 Q 89,118 89,122 L 89,134 Q 89,138 93,138 L 111,138 L 121,128 L 111,118 Z" />
            </g>
            <g class="gp-group" data-ds4-btn="dpad_right" data-state="untested">
              <path class="gp-btn" d="M 163,118 Q 167,118 167,122 L 167,134 Q 167,138 163,138 L 145,138 L 135,128 L 145,118 Z" />
            </g>

            <!-- Ringless Face Buttons (centered at 432,128, ±29px) -->
            <g class="gp-group" data-ds4-btn="triangle" data-state="untested">
              <circle cx="432" cy="99" r="14" class="gp-btn" />
              <polygon points="432,92 425.5,103.5 438.5,103.5" class="gp-icon" />
            </g>
            <g class="gp-group" data-ds4-btn="square" data-state="untested">
              <circle cx="403" cy="128" r="14" class="gp-btn" />
              <rect x="397.5" y="122.5" width="11" height="11" rx="1" class="gp-icon" />
            </g>
            <g class="gp-group" data-ds4-btn="circle" data-state="untested">
              <circle cx="461" cy="128" r="14" class="gp-btn" />
              <circle cx="461" cy="128" r="6" class="gp-icon" />
            </g>
            <g class="gp-group" data-ds4-btn="cross" data-state="untested">
              <circle cx="432" cy="157" r="14" class="gp-btn" />
              <path d="M 427,152 L 437,162 M 437,152 L 427,162" class="gp-icon" />
            </g>

            <!-- Symmetrical Analog Sticks (L3 & R3 pods) -->
            <circle cx="206" cy="188" r="32" class="gp-socket" />
            <g id="ds4-svg-lstick" class="gp-group" data-ds4-btn="l3" data-state="untested" transform="translate(0, 0)">
              <circle cx="206" cy="188" r="21" class="gp-btn" />
              <text x="206" y="192" text-anchor="middle" font-size="11" font-weight="600" class="font-mono gp-label">L3</text>
            </g>

            <circle cx="354" cy="188" r="32" class="gp-socket" />
            <g id="ds4-svg-rstick" class="gp-group" data-ds4-btn="r3" data-state="untested" transform="translate(0, 0)">
              <circle cx="354" cy="188" r="21" class="gp-btn" />
              <text x="354" y="192" text-anchor="middle" font-size="11" font-weight="600" class="font-mono gp-label">R3</text>
            </g>

            <!-- PS Button -->
            <g class="gp-group" data-ds4-btn="ps" data-state="untested">
              <circle cx="280" cy="188" r="14" class="gp-btn" />
              <text x="280" y="192" text-anchor="middle" font-size="10" font-weight="600" class="font-mono gp-label">PS</text>
            </g>
          </g>
        </svg>
        </div>

        <div id="ds4-vis-x360-pane" class="ds4-vis-pane">
          <span id="ds4-vis-x360-caption" class="ds4-badge ds4-badge-teal font-mono" hidden>Output Virtual Xbox 360</span>
          <svg id="ds4-x360-gamepad-svg" viewBox="0 0 520 380" class="w-full max-w-[460px] mx-auto select-none" style="max-width: 460px;" aria-label="Visualisasi Virtual Xbox 360">
            <defs>
              <clipPath id="ds4-x360-lt-clip"><rect x="122" y="10" width="44" height="54" rx="16" /></clipPath>
              <clipPath id="ds4-x360-rt-clip"><rect x="354" y="10" width="44" height="54" rx="16" /></clipPath>
            </defs>

            <g class="gp-group" data-x360-btn="LT" data-state="untested">
              <rect x="122" y="10" width="44" height="54" rx="16" class="gp-trigger-track" />
              <g clip-path="url(#ds4-x360-lt-clip)">
                <rect id="ds4-x360-lt-fill" x="122" y="64" width="44" height="0" fill="#14B8A6" />
              </g>
              <text x="144" y="31" text-anchor="middle" font-size="11" font-weight="600" class="font-mono gp-label">LT</text>
              <text id="ds4-x360-lt-pct" x="144" y="49" text-anchor="middle" font-size="10" class="font-mono gp-label">0%</text>
            </g>

            <g class="gp-group" data-x360-btn="RT" data-state="untested">
              <rect x="354" y="10" width="44" height="54" rx="16" class="gp-trigger-track" />
              <g clip-path="url(#ds4-x360-rt-clip)">
                <rect id="ds4-x360-rt-fill" x="354" y="64" width="44" height="0" fill="#14B8A6" />
              </g>
              <text x="376" y="31" text-anchor="middle" font-size="11" font-weight="600" class="font-mono gp-label">RT</text>
              <text id="ds4-x360-rt-pct" x="376" y="49" text-anchor="middle" font-size="10" class="font-mono gp-label">0%</text>
            </g>

            <g class="gp-group" data-x360-btn="LB" data-state="untested">
              <rect x="108" y="74" width="72" height="22" rx="11" class="gp-btn" />
              <text x="144" y="89" text-anchor="middle" font-size="11" font-weight="600" class="font-mono gp-label">LB</text>
            </g>
            <g class="gp-group" data-x360-btn="RB" data-state="untested">
              <rect x="340" y="74" width="72" height="22" rx="11" class="gp-btn" />
              <text x="376" y="89" text-anchor="middle" font-size="11" font-weight="600" class="font-mono gp-label">RB</text>
            </g>

            <path class="gp-shell" d="M 152,106 L 368,106 C 414,106 434,136 446,216 L 456,296 C 460,336 438,364 406,362 C 378,360 362,334 344,298 C 336,284 328,282 314,282 L 206,282 C 192,282 184,284 176,298 C 158,334 142,360 114,362 C 82,364 60,336 64,296 L 74,216 C 86,136 106,106 152,106 Z" />
            <path d="M 80,224 L 154,280" class="gp-seam" />
            <path d="M 440,224 L 366,280" class="gp-seam" />

            <g class="gp-group" data-x360-btn="GUIDE" data-state="untested">
              <circle cx="260" cy="142" r="14" class="gp-btn" />
              <text x="260" y="146" text-anchor="middle" font-size="10" font-weight="600" class="font-mono gp-label">G</text>
            </g>

            <circle cx="148" cy="174" r="36" class="gp-socket" />
            <g id="ds4-x360-lstick" class="gp-group" data-x360-btn="L3" data-state="untested" transform="translate(0, 0)">
              <circle cx="148" cy="174" r="24" class="gp-btn" />
              <text x="148" y="178" text-anchor="middle" font-size="11" font-weight="600" class="font-mono gp-label">L3</text>
            </g>

            <g class="gp-group" data-x360-btn="BACK" data-state="untested">
              <rect x="200" y="162" width="44" height="24" rx="12" class="gp-btn" />
              <text x="222" y="178" text-anchor="middle" font-size="10" font-weight="600" class="font-mono gp-label">BACK</text>
            </g>
            <g class="gp-group" data-x360-btn="START" data-state="untested">
              <rect x="276" y="162" width="44" height="24" rx="12" class="gp-btn" />
              <text x="298" y="178" text-anchor="middle" font-size="10" font-weight="600" class="font-mono gp-label">START</text>
            </g>

            <g class="gp-group" data-x360-btn="Y" data-state="untested">
              <circle cx="372" cy="144" r="15" class="gp-btn" />
              <text x="372" y="148" text-anchor="middle" font-size="12" font-weight="600" class="font-mono gp-label">Y</text>
            </g>
            <g class="gp-group" data-x360-btn="X" data-state="untested">
              <circle cx="342" cy="174" r="15" class="gp-btn" />
              <text x="342" y="178" text-anchor="middle" font-size="12" font-weight="600" class="font-mono gp-label">X</text>
            </g>
            <g class="gp-group" data-x360-btn="B" data-state="untested">
              <circle cx="402" cy="174" r="15" class="gp-btn" />
              <text x="402" y="178" text-anchor="middle" font-size="12" font-weight="600" class="font-mono gp-label">B</text>
            </g>
            <g class="gp-group" data-x360-btn="A" data-state="untested">
              <circle cx="372" cy="204" r="15" class="gp-btn" />
              <text x="372" y="208" text-anchor="middle" font-size="12" font-weight="600" class="font-mono gp-label">A</text>
            </g>

            <circle cx="202" cy="236" r="34" class="gp-socket" />
            <g class="gp-group" data-x360-btn="DPAD_UP" data-state="untested">
              <rect x="191" y="207" width="22" height="22" rx="5" class="gp-btn" />
              <polygon points="202,212 197,222 207,222" class="gp-label" />
            </g>
            <g class="gp-group" data-x360-btn="DPAD_DOWN" data-state="untested">
              <rect x="191" y="243" width="22" height="22" rx="5" class="gp-btn" />
              <polygon points="202,260 197,250 207,250" class="gp-label" />
            </g>
            <g class="gp-group" data-x360-btn="DPAD_LEFT" data-state="untested">
              <rect x="173" y="225" width="22" height="22" rx="5" class="gp-btn" />
              <polygon points="178,236 188,231 188,241" class="gp-label" />
            </g>
            <g class="gp-group" data-x360-btn="DPAD_RIGHT" data-state="untested">
              <rect x="209" y="225" width="22" height="22" rx="5" class="gp-btn" />
              <polygon points="226,236 216,231 216,241" class="gp-label" />
            </g>

            <circle cx="318" cy="236" r="34" class="gp-socket" />
            <g id="ds4-x360-rstick" class="gp-group" data-x360-btn="R3" data-state="untested" transform="translate(0, 0)">
              <circle cx="318" cy="236" r="23" class="gp-btn" />
              <text x="318" y="240" text-anchor="middle" font-size="11" font-weight="600" class="font-mono gp-label">R3</text>
            </g>
          </svg>
        </div>
      </div>

      <div id="ds4-monitor-macro-bar" class="ds4-divider flex flex-wrap items-center justify-between gap-gutter-sm" hidden>
        <span class="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Output Virtual Xbox 360:</span>
        <span id="ds4-monitor-x360-out" class="ds4-badge ds4-badge-teal font-mono tabular-nums">-</span>
      </div>
    </article>
  </main>`,

  "ds4-sticks": `<main class="ds4-page">
    <div class="ds4-header">
      <div class="flex flex-col gap-gutter-xs">
        <h1 class="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">Stik &amp; Trigger (DS4)</h1>
        <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Atur deadzone dalam/luar, kurva respons, inversi sumbu, dan deadzone trigger untuk Virtual Xbox 360.</p>
      </div>
      <div class="ds4-header-actions">
        <div id="ds4-sticks-mode-toggle" class="inline-flex items-center p-0.5 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline shrink-0" role="group" aria-label="Mode konfigurasi">
          <button type="button" data-ds4-config-mode="simple" class="px-3 h-8 rounded-sm font-label text-label-md whitespace-nowrap transition-colors">Sederhana</button>
          <button type="button" data-ds4-config-mode="advance" class="px-3 h-8 rounded-sm font-label text-label-md whitespace-nowrap transition-colors">Lanjutan</button>
        </div>
        <button id="ds4-sticks-reset-btn" type="button" class="ds4-btn-secondary">
          <span class="material-symbols-outlined text-[16px]" aria-hidden="true">restart_alt</span>
          <span>Reset Default</span>
        </button>
        <button id="ds4-sticks-apply-btn" type="button" class="ds4-btn-primary">
          <span class="material-symbols-outlined text-[16px]" aria-hidden="true">save</span>
          <span>Terapkan</span>
        </button>
      </div>
    </div>

    <section id="ds4-sticks-simple-panel" class="flex flex-col gap-gutter-md">
      <article class="ds4-card">
        <div class="ds4-card-head">
          <div>
            <h2 class="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">Preset Gaya Stik</h2>
            <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Pilih karakter respons stik kiri dan kanan tanpa perlu mengatur deadzone satu per satu.</p>
          </div>
          <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Hasil kalibrasi batas luar stik tetap dipertahankan saat memilih preset.</span>
        </div>
        <div class="ds4-preset-grid">
          <button type="button" data-ds4-simple-stick="balanced" class="ds4-preset-card">
            <span class="font-title text-title-sm">Seimbang / Standar</span>
            <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Gerakan mulus 1:1, cocok untuk semua genre game.</span>
          </button>
          <button type="button" data-ds4-simple-stick="fps" class="ds4-preset-card">
            <span class="font-title text-title-sm">FPS / Bidik Presisi</span>
            <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Lebih halus di gerakan kecil agar bidikan lebih stabil.</span>
          </button>
          <button type="button" data-ds4-simple-stick="fast" class="ds4-preset-card">
            <span class="font-title text-title-sm">Responsif / Agresif</span>
            <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Lebih cepat berakselerasi saat stik didorong penuh.</span>
          </button>
          <button type="button" data-ds4-simple-stick="antidrift" class="ds4-preset-card">
            <span class="font-title text-title-sm">Anti-Drift Aman</span>
            <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Menambah deadzone tengah ke 10% untuk meredam stik goyang.</span>
          </button>
        </div>
      </article>

      <article class="ds4-card">
        <div>
          <h2 class="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">Preset Trigger (L2 &amp; R2)</h2>
          <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Atur sensitivitas tarikan trigger L2 dan R2 sesuai gaya bermain.</p>
        </div>
        <div class="ds4-curve-grid">
          <button type="button" data-ds4-simple-trig="normal" class="ds4-curve-btn">
            <span class="font-title text-title-sm">Standar / Balapan</span>
            <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Tarikan penuh bertahap, cocok untuk gas dan rem.</span>
          </button>
          <button type="button" data-ds4-simple-trig="hair" class="ds4-curve-btn">
            <span class="font-title text-title-sm">Hair Trigger / FPS</span>
            <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Sentuh sedikit langsung menembak penuh 100%.</span>
          </button>
          <button type="button" data-ds4-simple-trig="safe" class="ds4-curve-btn">
            <span class="font-title text-title-sm">Anti Salah Pencet</span>
            <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Butuh tarikan lebih dalam agar tidak mudah terpencet.</span>
          </button>
        </div>
      </article>
    </section>

    <section id="ds4-sticks-advance-panel" class="flex flex-col gap-gutter-md" hidden>
    <section class="ds4-grid-2">
      <article class="ds4-card">
        <h2 class="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">Stik Kiri (L3)</h2>
        <div class="ds4-slider-row">
          <div class="ds4-slider-label">
            <label for="ds4-l-inner">Deadzone Dalam</label>
            <span id="ds4-l-inner-val" class="font-mono tabular-nums">5%</span>
          </div>
          <input id="ds4-l-inner" type="range" min="0" max="40" value="5" class="w-full" />
        </div>
        <div class="ds4-slider-row">
          <div class="ds4-slider-label">
            <label for="ds4-l-outer">Batas Luar</label>
            <span id="ds4-l-outer-val" class="font-mono tabular-nums">100%</span>
          </div>
          <input id="ds4-l-outer" type="range" min="50" max="100" value="100" class="w-full" />
        </div>
        <label class="ds4-check-row">
          <span class="font-label text-label-md">Balik Sumbu X</span>
          <span class="kl-switch"><input id="ds4-inv-lx" type="checkbox" /><span class="kl-switch-track"></span><span class="kl-switch-thumb"></span></span>
        </label>
        <label class="ds4-check-row">
          <span class="font-label text-label-md">Balik Sumbu Y</span>
          <span class="kl-switch"><input id="ds4-inv-ly" type="checkbox" /><span class="kl-switch-track"></span><span class="kl-switch-thumb"></span></span>
        </label>
      </article>

      <article class="ds4-card">
        <h2 class="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">Stik Kanan (R3)</h2>
        <div class="ds4-slider-row">
          <div class="ds4-slider-label">
            <label for="ds4-r-inner">Deadzone Dalam</label>
            <span id="ds4-r-inner-val" class="font-mono tabular-nums">5%</span>
          </div>
          <input id="ds4-r-inner" type="range" min="0" max="40" value="5" class="w-full" />
        </div>
        <div class="ds4-slider-row">
          <div class="ds4-slider-label">
            <label for="ds4-r-outer">Batas Luar</label>
            <span id="ds4-r-outer-val" class="font-mono tabular-nums">100%</span>
          </div>
          <input id="ds4-r-outer" type="range" min="50" max="100" value="100" class="w-full" />
        </div>
        <label class="ds4-check-row">
          <span class="font-label text-label-md">Balik Sumbu X</span>
          <span class="kl-switch"><input id="ds4-inv-rx" type="checkbox" /><span class="kl-switch-track"></span><span class="kl-switch-thumb"></span></span>
        </label>
        <label class="ds4-check-row">
          <span class="font-label text-label-md">Balik Sumbu Y</span>
          <span class="kl-switch"><input id="ds4-inv-ry" type="checkbox" /><span class="kl-switch-track"></span><span class="kl-switch-thumb"></span></span>
        </label>
      </article>
    </section>

    <article class="ds4-card">
      <div>
        <h2 class="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">Kurva Respons Stik</h2>
        <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Pilih karakter respons gerak stik saat diteruskan ke Virtual Xbox 360.</p>
      </div>
      <div class="ds4-curve-grid">
        <button type="button" data-ds4-curve="linear" class="ds4-curve-btn active">
          <span class="font-title text-title-sm">Linear</span>
          <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Respons 1:1 seimbang untuk semua game.</span>
        </button>
        <button type="button" data-ds4-curve="dynamic" class="ds4-curve-btn">
          <span class="font-title text-title-sm">Dynamic</span>
          <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Cepat berakselerasi saat dorongan penuh.</span>
        </button>
        <button type="button" data-ds4-curve="precise" class="ds4-curve-btn">
          <span class="font-title text-title-sm">Precise</span>
          <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Lebih halus untuk bidikan mikro game FPS.</span>
        </button>
      </div>
    </article>

    <article class="ds4-card">
      <div>
        <h2 class="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">Deadzone Trigger (L2 &amp; R2)</h2>
        <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Abaikan sentuhan ringan awal agar trigger tidak mudah aktif sendiri.</p>
      </div>
      <div class="ds4-slider-row">
        <div class="ds4-slider-label">
          <label for="ds4-trig-dz">Deadzone L2 / R2</label>
          <span id="ds4-trig-dz-val" class="font-mono tabular-nums">3%</span>
        </div>
        <input id="ds4-trig-dz" type="range" min="0" max="50" value="3" class="w-full" />
      </div>
    </article>

    <article class="ds4-card">
      <div class="ds4-card-head">
        <div>
          <h2 class="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">Hair Trigger (L2 / R2)</h2>
          <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Langsung kirim 100% begitu tarikan L2 atau R2 melewati ambang batas untuk respons cepat di game FPS.</p>
        </div>
        <label class="inline-flex items-center gap-gutter-sm cursor-pointer">
          <span class="kl-switch" aria-label="Aktifkan Hair Trigger">
            <input id="ds4-hair-trigger-toggle" type="checkbox" />
            <span class="kl-switch-track"></span>
            <span class="kl-switch-thumb"></span>
          </span>
          <span id="ds4-hair-trigger-state" class="font-label text-label-md">Nonaktif</span>
        </label>
      </div>
      <div class="ds4-slider-row">
        <div class="ds4-slider-label">
          <label for="ds4-hair-trigger-slider">Ambang Batas Hair Trigger</label>
          <span id="ds4-hair-trigger-val" class="font-mono tabular-nums">15%</span>
        </div>
        <input id="ds4-hair-trigger-slider" type="range" min="5" max="80" value="15" class="w-full" />
      </div>
    </article>
    </section>
  </main>`,

  "ds4-touchpad": `<main class="ds4-page">
    <div class="ds4-header">
      <div class="flex flex-col gap-gutter-xs">
        <h1 class="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">Touchpad (DS4)</h1>
        <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Gunakan touchpad DualShock 4 seperti trackpad laptop untuk menggeser kursor saat main sambil rebahan.</p>
      </div>
    </div>

    <article class="ds4-card">
      <div class="ds4-card-head">
        <div>
          <div class="ds4-title-row">
            <h2 class="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">Mode Mouse Laptop (Touchpad)</h2>
            <span class="ds4-shortcut-hint"><span>Shortcut:</span> <kbd class="ds4-kbd">Touchpad</kbd> + <kbd class="ds4-kbd">PS</kbd></span>
          </div>
          <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">1 jari: geser kursor &amp; ketuk klik kiri. 2 jari: geser scroll &amp; ketuk klik kanan. Klik sudut kanan pad: klik kanan.</p>
        </div>
        <div class="flex items-center gap-gutter-sm">
          <span id="ds4-tp-enable-state" class="ds4-badge font-mono tabular-nums">Nonaktif</span>
          <label class="kl-switch" aria-label="Aktifkan Touchpad sebagai Mouse Laptop">
            <input id="ds4-tp-enable-toggle" type="checkbox" />
            <span class="kl-switch-track"></span>
            <span class="kl-switch-thumb"></span>
          </label>
        </div>
      </div>
    </article>

    <section class="ds4-grid-2">
      <article class="ds4-card">
        <div class="ds4-card-head">
          <h2 class="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">Touchpad Sentuh</h2>
          <div class="flex items-center gap-gutter-xs flex-wrap">
            <span id="ds4-tp-count-badge" class="ds4-badge font-mono tabular-nums">0 Sentuhan</span>
            <span id="ds4-tp-click-badge" class="ds4-badge font-mono tabular-nums">Klik: Lepas</span>
          </div>
        </div>
        <div class="ds4-tp-wrap">
          <svg id="ds4-touchpad-svg" viewBox="0 0 384 188" class="w-full select-none" aria-label="Area Touchpad DualShock 4">
            <rect id="ds4-tp-frame" x="2" y="2" width="380" height="184" rx="10" class="ds4-tp-surface" />
            <line x1="96" y1="2" x2="96" y2="186" class="ds4-tp-grid" />
            <line x1="192" y1="2" x2="192" y2="186" class="ds4-tp-grid" />
            <line x1="288" y1="2" x2="288" y2="186" class="ds4-tp-grid" />
            <line x1="2" y1="47" x2="382" y2="47" class="ds4-tp-grid" />
            <line x1="2" y1="94" x2="382" y2="94" class="ds4-tp-grid" />
            <line x1="2" y1="141" x2="382" y2="141" class="ds4-tp-grid" />
            <g id="ds4-tp-f1" style="display: none;">
              <line x1="-14" y1="0" x2="14" y2="0" class="ds4-tp-cross1" />
              <line x1="0" y1="-14" x2="0" y2="14" class="ds4-tp-cross1" />
              <circle cx="0" cy="0" r="10" class="ds4-tp-dot1" />
              <text x="0" y="4" text-anchor="middle" class="font-mono text-[10px] font-bold ds4-tp-num">1</text>
            </g>
            <g id="ds4-tp-f2" style="display: none;">
              <line x1="-14" y1="0" x2="14" y2="0" class="ds4-tp-cross2" />
              <line x1="0" y1="-14" x2="0" y2="14" class="ds4-tp-cross2" />
              <circle cx="0" cy="0" r="10" class="ds4-tp-dot2" />
              <text x="0" y="4" text-anchor="middle" class="font-mono text-[10px] font-bold ds4-tp-num">2</text>
            </g>
          </svg>
        </div>
        <div class="ds4-grid-2">
          <div class="ds4-stat">
            <span class="ds4-stat-label">Jari 1</span>
            <span id="ds4-tp-f1-coord" class="ds4-stat-val">-</span>
          </div>
          <div class="ds4-stat">
            <span class="ds4-stat-label">Jari 2</span>
            <span id="ds4-tp-f2-coord" class="ds4-stat-val">-</span>
          </div>
        </div>
      </article>

      <article class="ds4-card">
        <h2 class="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">Setelan Trackpad</h2>
        <div class="ds4-slider-row">
          <div class="ds4-slider-label">
            <label for="ds4-tp-sens">Sensitivitas Kursor</label>
            <span id="ds4-tp-sens-val" class="font-mono tabular-nums">120%</span>
          </div>
          <input id="ds4-tp-sens" type="range" min="30" max="300" step="5" value="120" class="w-full" />
        </div>
        <label class="ds4-check-row">
          <span class="font-label text-label-md">Ketuk untuk Klik (Tap-to-Click)</span>
          <span class="kl-switch"><input id="ds4-tp-tap" type="checkbox" checked /><span class="kl-switch-track"></span><span class="kl-switch-thumb"></span></span>
        </label>
        <label class="ds4-check-row">
          <span class="font-label text-label-md">Scroll 2 Jari</span>
          <span class="kl-switch"><input id="ds4-tp-scroll" type="checkbox" checked /><span class="kl-switch-track"></span><span class="kl-switch-thumb"></span></span>
        </label>
      </article>
    </section>
  </main>`,

  "ds4-gyro": `<main class="ds4-page">
    <div class="ds4-header">
      <div class="flex flex-col gap-gutter-xs">
        <h1 class="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">Gyroscope (DS4)</h1>
        <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Pantau sensor gerak 6-axis dan aktifkan gyro sebagai Mouse Aim atau tambahan Stik Kanan Xbox.</p>
      </div>
      <div class="ds4-header-actions">
        <button id="ds4-gyro-zero-btn" type="button" class="ds4-btn-secondary">
          <span class="material-symbols-outlined text-[16px]" aria-hidden="true">center_focus_strong</span>
          <span>Kalibrasi Nol</span>
        </button>
      </div>
    </div>

    <article class="ds4-card">
      <div class="ds4-card-head">
        <div>
          <div class="ds4-title-row">
            <h2 class="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">Aktifkan Gyroscope</h2>
            <span class="ds4-shortcut-hint"><span>Shortcut:</span> <kbd class="ds4-kbd">Options</kbd> + <kbd class="ds4-kbd">PS</kbd></span>
          </div>
          <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Saat aktif, gerakan controller akan mengontrol kursor atau stik kanan sesuai mode pilihan di bawah.</p>
        </div>
        <div class="flex items-center gap-gutter-sm">
          <span id="ds4-gyro-enable-state" class="ds4-badge font-mono tabular-nums">Nonaktif</span>
          <label class="kl-switch" aria-label="Aktifkan Gyroscope">
            <input id="ds4-gyro-enable-toggle" type="checkbox" />
            <span class="kl-switch-track"></span>
            <span class="kl-switch-thumb"></span>
          </label>
        </div>
      </div>
    </article>

    <section class="ds4-grid-2">
      <article class="ds4-card">
        <div class="ds4-card-head">
          <h2 class="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">Gyroscope &amp; Accelerometer</h2>
          <div class="flex items-center gap-gutter-xs flex-wrap">
            <span id="ds4-pitch-badge" class="ds4-badge font-mono tabular-nums">Pitch: 0.0°</span>
            <span id="ds4-roll-badge" class="ds4-badge font-mono tabular-nums">Roll: 0.0°</span>
          </div>
        </div>
        <div class="ds4-gyro-wrap">
          <svg id="ds4-gyro-svg" viewBox="0 0 220 100" class="w-full max-w-[260px] mx-auto select-none" aria-label="Indikator Kemiringan Gyroscope">
            <line x1="20" y1="50" x2="200" y2="50" class="ds4-tp-grid" />
            <line x1="110" y1="10" x2="110" y2="90" class="ds4-tp-grid" />
            <g id="ds4-tilt-group" transform="translate(110, 50) rotate(0)">
              <rect x="-56" y="-12" width="112" height="24" rx="10" class="ds4-tilt-bar" />
              <rect x="-24" y="-6" width="48" height="4" rx="2" class="ds4-tilt-led" />
              <circle cx="-38" cy="2" r="5" class="ds4-tilt-stick" />
              <circle cx="38" cy="2" r="5" class="ds4-tilt-stick" />
            </g>
          </svg>
        </div>
        <div class="ds4-sensor-grid">
          <div class="ds4-sensor-row">
            <span class="ds4-sensor-label">Gyro X</span>
            <div class="ds4-bipolar-track"><span class="ds4-bipolar-center"></span><div id="ds4-gx-bar" class="ds4-bipolar-fill" style="left:50%;width:0%;"></div></div>
            <span id="ds4-gx-val" class="ds4-sensor-val">0</span>
          </div>
          <div class="ds4-sensor-row">
            <span class="ds4-sensor-label">Gyro Y</span>
            <div class="ds4-bipolar-track"><span class="ds4-bipolar-center"></span><div id="ds4-gy-bar" class="ds4-bipolar-fill" style="left:50%;width:0%;"></div></div>
            <span id="ds4-gy-val" class="ds4-sensor-val">0</span>
          </div>
          <div class="ds4-sensor-row">
            <span class="ds4-sensor-label">Gyro Z</span>
            <div class="ds4-bipolar-track"><span class="ds4-bipolar-center"></span><div id="ds4-gz-bar" class="ds4-bipolar-fill" style="left:50%;width:0%;"></div></div>
            <span id="ds4-gz-val" class="ds4-sensor-val">0</span>
          </div>
          <div class="ds4-sensor-row">
            <span class="ds4-sensor-label">Accel X</span>
            <div class="ds4-bipolar-track"><span class="ds4-bipolar-center"></span><div id="ds4-ax-bar" class="ds4-bipolar-fill ds4-bipolar-accel" style="left:50%;width:0%;"></div></div>
            <span id="ds4-ax-val" class="ds4-sensor-val">0.00g</span>
          </div>
          <div class="ds4-sensor-row">
            <span class="ds4-sensor-label">Accel Y</span>
            <div class="ds4-bipolar-track"><span class="ds4-bipolar-center"></span><div id="ds4-ay-bar" class="ds4-bipolar-fill ds4-bipolar-accel" style="left:50%;width:0%;"></div></div>
            <span id="ds4-ay-val" class="ds4-sensor-val">0.00g</span>
          </div>
          <div class="ds4-sensor-row">
            <span class="ds4-sensor-label">Accel Z</span>
            <div class="ds4-bipolar-track"><span class="ds4-bipolar-center"></span><div id="ds4-az-bar" class="ds4-bipolar-fill ds4-bipolar-accel" style="left:50%;width:0%;"></div></div>
            <span id="ds4-az-val" class="ds4-sensor-val">0.00g</span>
          </div>
        </div>
      </article>

      <article class="ds4-card">
        <h2 class="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">Mode &amp; Sensitivitas Gyro</h2>
        <div class="flex flex-col gap-gutter-xs">
          <span class="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Mode Output</span>
          <div class="ds4-curve-grid">
            <button type="button" data-ds4-gyro-mode="mouse" class="ds4-curve-btn active">
              <span class="font-title text-title-sm">Mouse Aim</span>
            </button>
            <button type="button" data-ds4-gyro-mode="right_stick" class="ds4-curve-btn">
              <span class="font-title text-title-sm">Stik Kanan</span>
            </button>
            <button type="button" data-ds4-gyro-mode="monitor_only" class="ds4-curve-btn">
              <span class="font-title text-title-sm">Pantau Saja</span>
            </button>
          </div>
        </div>
        <div class="flex flex-col gap-gutter-xs">
          <span class="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Pemicu Aktif</span>
          <div class="ds4-curve-grid">
            <button type="button" data-ds4-gyro-act="l2" class="ds4-curve-btn active">
              <span class="font-title text-title-sm">Tahan L2</span>
            </button>
            <button type="button" data-ds4-gyro-act="r2" class="ds4-curve-btn">
              <span class="font-title text-title-sm">Tahan R2</span>
            </button>
            <button type="button" data-ds4-gyro-act="always" class="ds4-curve-btn">
              <span class="font-title text-title-sm">Selalu Aktif</span>
            </button>
          </div>
        </div>
        <div class="ds4-slider-row">
          <div class="ds4-slider-label">
            <label for="ds4-gyro-sens">Sensitivitas Gyro</label>
            <span id="ds4-gyro-sens-val" class="font-mono tabular-nums">100%</span>
          </div>
          <input id="ds4-gyro-sens" type="range" min="20" max="300" step="5" value="100" class="w-full" />
        </div>
      </article>
    </section>

    <article class="ds4-card">
      <div class="ds4-card-head">
        <div>
          <h2 class="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">Kalibrasi Gyroscope</h2>
          <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Letakkan controller diam di permukaan datar selama 2 detik untuk mengukur offset drift, deadband noise, dan level kemiringan.</p>
        </div>
        <span id="ds4-gyro-cal-status" class="ds4-badge font-mono tabular-nums">Siap</span>
      </div>
      <div class="ds4-trig-track"><div id="ds4-gyro-cal-bar" class="ds4-trig-fill" style="width: 0%;"></div></div>
      <div class="flex flex-wrap items-center gap-gutter-sm">
        <button id="ds4-gyro-cal-start-btn" type="button" class="ds4-btn-primary">
          <span class="material-symbols-outlined text-[16px]" aria-hidden="true">play_arrow</span>
          <span>Mulai Kalibrasi (2 dtk)</span>
        </button>
        <button id="ds4-gyro-cal-reset-btn" type="button" class="ds4-btn-secondary">
          <span class="material-symbols-outlined text-[16px]" aria-hidden="true">restart_alt</span>
          <span>Reset Kalibrasi</span>
        </button>
      </div>
      <div class="ds4-grid-2">
        <div class="ds4-stat">
          <span class="ds4-stat-label">Bias X / Y / Z</span>
          <span id="ds4-gyro-cal-bias" class="ds4-stat-val">0, 0, 0</span>
        </div>
        <div class="ds4-stat">
          <span class="ds4-stat-label">Deadband</span>
          <span id="ds4-gyro-cal-deadband" class="ds4-stat-val">35</span>
        </div>
        <div class="ds4-stat">
          <span class="ds4-stat-label">Offset Tilt (P / R)</span>
          <span id="ds4-gyro-cal-tilt" class="ds4-stat-val">0.0°, 0.0°</span>
        </div>
        <div class="ds4-stat">
          <span class="ds4-stat-label">Sampel / Noise</span>
          <span id="ds4-gyro-cal-samples" class="ds4-stat-val">0 / 0.0</span>
        </div>
      </div>
    </article>
  </main>`,

  "ds4-lightbar": `<main class="ds4-page">
    <div class="ds4-header">
      <div class="flex flex-col gap-gutter-xs">
        <h1 class="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">Lightbar &amp; Getaran (DS4)</h1>
        <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Ubah warna dan kecerahan LED Lightbar serta uji kekuatan motor getar DualShock 4.</p>
      </div>
      <div class="ds4-header-actions">
        <div id="ds4-lightbar-mode-toggle" class="inline-flex items-center p-0.5 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline shrink-0" role="group" aria-label="Mode konfigurasi">
          <button type="button" data-ds4-config-mode="simple" class="px-3 h-8 rounded-sm font-label text-label-md whitespace-nowrap transition-colors">Sederhana</button>
          <button type="button" data-ds4-config-mode="advance" class="px-3 h-8 rounded-sm font-label text-label-md whitespace-nowrap transition-colors">Lanjutan</button>
        </div>
        <button id="ds4-lightbar-apply-btn" type="button" class="ds4-btn-primary">
          <span class="material-symbols-outlined text-[16px]" aria-hidden="true">save</span>
          <span>Simpan Setelan</span>
        </button>
      </div>
    </div>

    <section id="ds4-lightbar-simple-panel" class="flex flex-col gap-gutter-md">
      <article class="ds4-card">
        <div class="ds4-card-head">
          <div>
            <h2 class="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">Preset Tema Lightbar</h2>
            <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Pilih warna atau mode lampu LED DualShock 4 dalam satu klik.</p>
          </div>
          <span id="ds4-simple-lb-badge" class="ds4-badge font-mono tabular-nums">#00439C</span>
        </div>
        <div id="ds4-simple-lightbar-preview" class="ds4-lightbar-preview" style="background-color: #00439C; opacity: 1;"></div>
        <div class="ds4-preset-grid">
          <button type="button" data-ds4-simple-lb="ps-blue" class="ds4-preset-card">
            <span class="flex items-center gap-gutter-sm font-title text-title-sm"><span class="ds4-swatch-dot" style="background:#00439C"></span><span>PlayStation Blue</span></span>
            <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Biru klasik khas DualShock 4 dengan kecerahan penuh.</span>
          </button>
          <button type="button" data-ds4-simple-lb="teal" class="ds4-preset-card">
            <span class="flex items-center gap-gutter-sm font-title text-title-sm"><span class="ds4-swatch-dot" style="background:#14B8A6"></span><span>Padn1ty Teal</span></span>
            <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Hijau toska senada dengan tampilan Padn1ty.</span>
          </button>
          <button type="button" data-ds4-simple-lb="battery" class="ds4-preset-card">
            <span class="flex items-center gap-gutter-sm font-title text-title-sm"><span class="ds4-swatch-dot" style="background:#22C55E"></span><span>Ikut Level Baterai</span></span>
            <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Warna LED berubah otomatis mengikuti sisa baterai DS4.</span>
          </button>
          <button type="button" data-ds4-simple-lb="off" class="ds4-preset-card">
            <span class="flex items-center gap-gutter-sm font-title text-title-sm"><span class="ds4-swatch-dot" style="background:#000000"></span><span>Matikan Lampu (Off)</span></span>
            <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Mematikan LED Lightbar sepenuhnya untuk hemat baterai.</span>
          </button>
        </div>
      </article>

      <article class="ds4-card">
        <div class="ds4-card-head">
          <div>
            <h2 class="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">Preset Kekuatan Getaran</h2>
            <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Pilih tingkat getaran motor kiri dan kanan dengan satu klik.</p>
          </div>
          <button id="ds4-simple-rumble-test-btn" type="button" class="ds4-btn-secondary">
            <span class="material-symbols-outlined text-[16px]" aria-hidden="true">vibration</span>
            <span>Tes Getar</span>
          </button>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
          <button type="button" data-ds4-simple-vib="0" class="ds4-preset-card">
            <span class="font-title text-title-sm">Mati</span>
            <span class="font-mono text-mono-sm text-signal-teal">0%</span>
            <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Tanpa getaran, baterai paling awet.</span>
          </button>
          <button type="button" data-ds4-simple-vib="35" class="ds4-preset-card">
            <span class="font-title text-title-sm">Lembut</span>
            <span class="font-mono text-mono-sm text-signal-teal">35%</span>
            <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Getaran ringan dan nyaman.</span>
          </button>
          <button type="button" data-ds4-simple-vib="70" class="ds4-preset-card">
            <span class="font-title text-title-sm">Standar</span>
            <span class="font-mono text-mono-sm text-signal-teal">70%</span>
            <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Seimbang seperti bawaan konsol.</span>
          </button>
          <button type="button" data-ds4-simple-vib="100" class="ds4-preset-card">
            <span class="font-title text-title-sm">Maksimal</span>
            <span class="font-mono text-mono-sm text-signal-teal">100%</span>
            <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Tenaga getar penuh untuk efek berat.</span>
          </button>
        </div>
      </article>
    </section>

    <section id="ds4-lightbar-advance-panel" class="flex flex-col gap-gutter-md" hidden>
    <article class="ds4-card">
      <div class="ds4-card-head">
        <div>
          <h2 class="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">Warna Lightbar</h2>
          <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Pilih warna kustom atau gunakan preset cepat di bawah.</p>
        </div>
        <span id="ds4-hex-readout" class="ds4-badge font-mono tabular-nums">#00439C</span>
      </div>

      <div id="ds4-lightbar-preview" class="ds4-lightbar-preview" style="background-color: #00439C; opacity: 1;"></div>

      <div class="flex flex-wrap items-center gap-gutter-md">
        <label class="inline-flex items-center gap-gutter-sm font-label text-label-md">
          <span>Pilih Warna</span>
          <input id="ds4-color-picker" type="color" value="#00439c" class="ds4-color-input" aria-label="Warna Lightbar DS4" />
        </label>
        <div class="ds4-swatch-grid">
          <button type="button" class="ds4-swatch" data-ds4-swatch="#00439C"><span class="ds4-swatch-dot" style="background:#00439C"></span><span>PlayStation Blue</span></button>
          <button type="button" class="ds4-swatch" data-ds4-swatch="#14B8A6"><span class="ds4-swatch-dot" style="background:#14B8A6"></span><span>Teal</span></button>
          <button type="button" class="ds4-swatch" data-ds4-swatch="#EF4444"><span class="ds4-swatch-dot" style="background:#EF4444"></span><span>Red</span></button>
          <button type="button" class="ds4-swatch" data-ds4-swatch="#22C55E"><span class="ds4-swatch-dot" style="background:#22C55E"></span><span>Green</span></button>
          <button type="button" class="ds4-swatch" data-ds4-swatch="#8B5CF6"><span class="ds4-swatch-dot" style="background:#8B5CF6"></span><span>Purple</span></button>
          <button type="button" class="ds4-swatch" data-ds4-swatch="#000000"><span class="ds4-swatch-dot" style="background:#000000"></span><span>Off</span></button>
        </div>
      </div>

      <div class="ds4-slider-row ds4-divider">
        <div class="ds4-slider-label">
          <label for="ds4-brightness-slider">Kecerahan Lightbar</label>
          <span id="ds4-brightness-val" class="font-mono tabular-nums">100%</span>
        </div>
        <input id="ds4-brightness-slider" type="range" min="0" max="100" value="100" class="w-full" />
      </div>

      <div class="ds4-divider flex flex-col gap-gutter-md">
        <div class="flex flex-wrap items-center justify-between gap-gutter-sm">
          <div>
            <h3 class="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">Mode Lightbar</h3>
            <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Pilih warna tetap atau ubah otomatis mengikuti level baterai DS4.</p>
          </div>
          <div class="ds4-mode-seg" role="group" aria-label="Mode Lightbar">
            <button type="button" data-ds4-lb-mode="static" class="ds4-mode-seg-btn active">Warna Statis</button>
            <button type="button" data-ds4-lb-mode="battery" class="ds4-mode-seg-btn">Ikut Level Baterai</button>
          </div>
        </div>
        <label class="ds4-check-row">
          <span class="font-label text-label-md">Kedip saat Baterai Lemah (&lt;=15%)</span>
          <span class="kl-switch" aria-label="Kedip saat Baterai Lemah">
            <input id="ds4-lb-low-flash-toggle" type="checkbox" checked />
            <span class="kl-switch-track"></span>
            <span class="kl-switch-thumb"></span>
          </span>
        </label>
      </div>
    </article>

    <article class="ds4-card">
      <div class="ds4-card-head">
        <div>
          <h2 class="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">Kekuatan Getaran (Rumble)</h2>
          <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Atur intensitas motor kiri (berat) dan kanan (halus), lalu uji langsung.</p>
        </div>
        <div class="flex items-center gap-gutter-sm">
          <button id="ds4-rumble-hold-btn" type="button" class="ds4-btn-secondary">
            <span class="material-symbols-outlined text-[16px]" aria-hidden="true">waves</span>
            <span>Tahan Getar</span>
          </button>
          <button id="ds4-test-rumble-btn" type="button" class="ds4-btn-secondary">
            <span class="material-symbols-outlined text-[16px]" aria-hidden="true">vibration</span>
            <span>Tes Getar</span>
          </button>
        </div>
      </div>

      <div class="ds4-grid-2">
        <div class="ds4-slider-row">
          <div class="ds4-slider-label">
            <label for="ds4-rumble-left">Motor Kiri (Getaran Berat)</label>
            <span id="ds4-rumble-left-val" class="font-mono tabular-nums">80%</span>
          </div>
          <input id="ds4-rumble-left" type="range" min="0" max="100" value="80" class="w-full" />
        </div>
        <div class="ds4-slider-row">
          <div class="ds4-slider-label">
            <label for="ds4-rumble-right">Motor Kanan (Getaran Halus)</label>
            <span id="ds4-rumble-right-val" class="font-mono tabular-nums">80%</span>
          </div>
          <input id="ds4-rumble-right" type="range" min="0" max="100" value="80" class="w-full" />
        </div>
      </div>

      <label class="ds4-check-row ds4-divider">
        <span class="font-label text-label-md">Teruskan Getaran dari Game</span>
        <span class="kl-switch" aria-label="Teruskan Getaran dari Game">
          <input id="ds4-rumble-passthrough-toggle" type="checkbox" checked />
          <span class="kl-switch-track"></span>
          <span class="kl-switch-thumb"></span>
        </span>
      </label>
    </article>
    </section>
  </main>`,

  "ds4-cal-stick": `<main class="ds4-page">
    <div class="ds4-header">
      <div class="flex flex-col gap-gutter-xs">
        <h1 class="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">Kalibrasi Stik DS4</h1>
        <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Ukur kestabilan titik tengah dan jangkauan penuh kedua stik secara otomatis untuk deadzone Virtual Xbox 360.</p>
      </div>
      <div class="ds4-header-actions">
        <button id="ds4-cal-stick-cancel-btn" type="button" class="ds4-btn-secondary">
          <span class="material-symbols-outlined text-[16px]" aria-hidden="true">restart_alt</span>
          <span>Ulangi</span>
        </button>
      </div>
    </div>

    <div class="ds4-cal-note" role="note">
      <span class="material-symbols-outlined ds4-cal-note-icon" aria-hidden="true">info</span>
      <p class="font-body text-body-sm">
        <strong class="font-semibold">Catatan Kalibrasi DualShock 4:</strong>
        <span>Hardware DS4 tidak menyimpan deadzone di memori internal stick. Hasil kalibrasi ini diterapkan ke Virtual Xbox 360 Controller dan langsung terlihat di Tes Controller. Saat menguji di situs luar seperti HardwareTester, pilih tab Xbox 360 Controller (bukan Wireless Controller mentah).</span>
      </p>
    </div>

    <div class="grid grid-cols-5 gap-gutter-sm p-gutter-sm rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline" role="tablist" aria-label="Tahapan kalibrasi stik DS4">
      <div data-ds4-sstep="1" class="step-tab flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container border border-signal-teal">
        <span class="w-2 h-2 rounded-full bg-signal-teal shrink-0" aria-hidden="true"></span>
        <span class="font-label text-label-md">1. Persiapan</span>
      </div>
      <div data-ds4-sstep="2" class="step-tab flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant border border-light-outline dark:border-dark-outline">
        <span class="w-2 h-2 rounded-full bg-light-outline-strong dark:bg-dark-outline-strong shrink-0" aria-hidden="true"></span>
        <span class="font-label text-label-md">2. Diam</span>
      </div>
      <div data-ds4-sstep="3" class="step-tab flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant border border-light-outline dark:border-dark-outline">
        <span class="w-2 h-2 rounded-full bg-light-outline-strong dark:bg-dark-outline-strong shrink-0" aria-hidden="true"></span>
        <span class="font-label text-label-md">3. Stik Kiri 5x</span>
      </div>
      <div data-ds4-sstep="4" class="step-tab flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant border border-light-outline dark:border-dark-outline">
        <span class="w-2 h-2 rounded-full bg-light-outline-strong dark:bg-dark-outline-strong shrink-0" aria-hidden="true"></span>
        <span class="font-label text-label-md">4. Stik Kanan 5x</span>
      </div>
      <div data-ds4-sstep="5" class="step-tab flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant border border-light-outline dark:border-dark-outline">
        <span class="w-2 h-2 rounded-full bg-light-outline-strong dark:bg-dark-outline-strong shrink-0" aria-hidden="true"></span>
        <span class="font-label text-label-md">5. Selesai</span>
      </div>
    </div>

    <section class="ds4-card">
      <div class="ds4-card-head">
        <div>
          <h2 id="ds4-cal-stick-title" class="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">Siap Memulai Kalibrasi Stik</h2>
          <p id="ds4-cal-stick-desc" class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Pastikan DualShock 4 terhubung, lalu klik Mulai Kalibrasi. Lepaskan kedua stik saat tahap Diam, lalu putar penuh 5x masing-masing.</p>
        </div>
        <span id="ds4-cal-stick-badge" class="ds4-badge font-mono tabular-nums">Siap</span>
      </div>
    </section>

    <section id="ds4-cal-stick-prep-panel" class="ds4-card">
      <h3 class="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">Alur Kalibrasi</h3>
      <div class="ds4-cal-flow-grid">
        <div class="ds4-cal-flow-card">
          <div class="ds4-title-row">
            <span class="ds4-guide-step-num" aria-hidden="true">1</span>
            <h4 class="font-label text-label-lg">Diamkan Stik (2.5 Detik)</h4>
          </div>
          <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Lepaskan kedua stik di posisi tengah agar aplikasi mengukur titik nol dan drift bawaan.</p>
        </div>
        <div class="ds4-cal-flow-card">
          <div class="ds4-title-row">
            <span class="ds4-guide-step-num" aria-hidden="true">2</span>
            <h4 class="font-label text-label-lg">Putar Penuh 5x (Kiri lalu Kanan)</h4>
          </div>
          <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Putar Stik Kiri 5 putaran penuh menyentuh tepi lingkaran, lalu otomatis lanjut Stik Kanan 5 putaran penuh.</p>
        </div>
        <div class="ds4-cal-flow-card">
          <div class="ds4-title-row">
            <span class="ds4-guide-step-num" aria-hidden="true">3</span>
            <h4 class="font-label text-label-lg">Tinjau &amp; Terapkan</h4>
          </div>
          <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Aplikasi menghitung deadzone dalam dan luar paling seimbang lalu menerapkannya ke Virtual Xbox 360.</p>
        </div>
      </div>

      <div class="ds4-cal-status-box">
        <span class="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">STATUS KONEKSI</span>
        <div class="ds4-cal-status-row">
          <div>
            <div class="font-label text-label-lg">Koneksi DualShock 4</div>
            <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Input HID DS4 terbaca via USB atau Bluetooth dan siap dikalibrasi.</p>
          </div>
          <span id="ds4-cal-stick-conn-badge" class="ds4-badge font-mono tabular-nums">Belum terdeteksi</span>
        </div>
        <div class="ds4-cal-status-row">
          <div>
            <div class="font-label text-label-lg">Virtual Xbox 360 Bridge</div>
            <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Menerapkan hasil deadzone ke output Xbox 360 virtual untuk game non-Steam.</p>
          </div>
          <span id="ds4-cal-stick-bridge-badge" class="ds4-badge font-mono tabular-nums">Nonaktif</span>
        </div>
      </div>

      <div class="ds4-cal-footer-bar">
        <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Pastikan controller sudah terhubung ke PC, lalu klik Saya Siap, Lanjutkan.</span>
        <button id="ds4-cal-stick-ready-btn" type="button" class="ds4-btn-primary">
          <span>Saya Siap, Lanjutkan</span>
          <span class="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_forward</span>
        </button>
      </div>
    </section>

    <section id="ds4-cal-stick-live-panel" class="ds4-grid-2" hidden>
      <article id="ds4-cal-left-card" class="ds4-card items-center text-center">
        <div class="w-full flex items-center justify-between">
          <h3 class="font-title text-title-md">Stik Kiri</h3>
          <span id="ds4-cal-left-turns" class="ds4-badge font-mono tabular-nums">0 / 5</span>
        </div>
        <div id="ds4-cal-left-svg" class="w-52 h-52 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline flex items-center justify-center">
          <svg viewBox="0 0 220 220" class="w-full h-full">
            <circle cx="110" cy="110" r="98" fill="none" stroke="currentColor" stroke-width="6" class="text-light-outline dark:text-dark-outline"></circle>
            <circle id="ds4-cal-left-sweep" cx="110" cy="110" r="98" fill="none" stroke="#14B8A6" stroke-width="6" stroke-linecap="round" stroke-dasharray="616" stroke-dashoffset="616" transform="rotate(-90 110 110)"></circle>
            <circle cx="110" cy="110" r="70" fill="none" stroke="currentColor" stroke-width="1" class="text-light-outline dark:text-dark-outline" stroke-dasharray="3 3"></circle>
            <line x1="20" y1="110" x2="200" y2="110" stroke="currentColor" stroke-width="1" class="text-light-outline dark:text-dark-outline"></line>
            <line x1="110" y1="20" x2="110" y2="200" stroke="currentColor" stroke-width="1" class="text-light-outline dark:text-dark-outline"></line>
            <polygon id="ds4-cal-left-poly" points="" fill="rgba(20,184,166,0.14)" stroke="#14B8A6" stroke-width="1.5" stroke-linejoin="round"></polygon>
            <line id="ds4-cal-left-line" x1="110" y1="110" x2="110" y2="110" stroke="#14B8A6" stroke-width="2.5"></line>
            <circle id="ds4-cal-left-dot" cx="110" cy="110" r="6.5" fill="#14B8A6"></circle>
          </svg>
        </div>
        <footer class="w-full grid grid-cols-3 gap-gutter-sm pt-gutter-sm border-t border-light-outline dark:border-dark-outline text-left">
          <div class="flex flex-col">
            <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Posisi Saat Ini</span>
            <span id="ds4-cal-left-pos" class="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums">0.00, 0.00</span>
          </div>
          <div class="flex flex-col">
            <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Progres Putaran</span>
            <span id="ds4-cal-left-pct" class="font-mono text-mono-md text-light-primary dark:text-dark-primary tabular-nums">0%</span>
          </div>
          <div class="flex flex-col text-right">
            <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Jangkauan</span>
            <span id="ds4-cal-left-reach" class="font-mono text-mono-md text-light-success dark:text-dark-success tabular-nums">0.0%</span>
          </div>
        </footer>
      </article>

      <article id="ds4-cal-right-card" class="ds4-card items-center text-center">
        <div class="w-full flex items-center justify-between">
          <h3 class="font-title text-title-md">Stik Kanan</h3>
          <span id="ds4-cal-right-turns" class="ds4-badge font-mono tabular-nums">0 / 5</span>
        </div>
        <div id="ds4-cal-right-svg" class="w-52 h-52 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline flex items-center justify-center">
          <svg viewBox="0 0 220 220" class="w-full h-full">
            <circle cx="110" cy="110" r="98" fill="none" stroke="currentColor" stroke-width="6" class="text-light-outline dark:text-dark-outline"></circle>
            <circle id="ds4-cal-right-sweep" cx="110" cy="110" r="98" fill="none" stroke="#14B8A6" stroke-width="6" stroke-linecap="round" stroke-dasharray="616" stroke-dashoffset="616" transform="rotate(-90 110 110)"></circle>
            <circle cx="110" cy="110" r="70" fill="none" stroke="currentColor" stroke-width="1" class="text-light-outline dark:text-dark-outline" stroke-dasharray="3 3"></circle>
            <line x1="20" y1="110" x2="200" y2="110" stroke="currentColor" stroke-width="1" class="text-light-outline dark:text-dark-outline"></line>
            <line x1="110" y1="20" x2="110" y2="200" stroke="currentColor" stroke-width="1" class="text-light-outline dark:text-dark-outline"></line>
            <polygon id="ds4-cal-right-poly" points="" fill="rgba(20,184,166,0.14)" stroke="#14B8A6" stroke-width="1.5" stroke-linejoin="round"></polygon>
            <line id="ds4-cal-right-line" x1="110" y1="110" x2="110" y2="110" stroke="#14B8A6" stroke-width="2.5"></line>
            <circle id="ds4-cal-right-dot" cx="110" cy="110" r="6.5" fill="#14B8A6"></circle>
          </svg>
        </div>
        <footer class="w-full grid grid-cols-3 gap-gutter-sm pt-gutter-sm border-t border-light-outline dark:border-dark-outline text-left">
          <div class="flex flex-col">
            <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Posisi Saat Ini</span>
            <span id="ds4-cal-right-pos" class="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums">0.00, 0.00</span>
          </div>
          <div class="flex flex-col">
            <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Progres Putaran</span>
            <span id="ds4-cal-right-pct" class="font-mono text-mono-md text-light-primary dark:text-dark-primary tabular-nums">0%</span>
          </div>
          <div class="flex flex-col text-right">
            <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Jangkauan</span>
            <span id="ds4-cal-right-reach" class="font-mono text-mono-md text-light-success dark:text-dark-success tabular-nums">0.0%</span>
          </div>
        </footer>
      </article>
    </section>

    <article id="ds4-cal-stick-result" class="ds4-card" hidden>
      <div class="ds4-card-head">
        <div>
          <h2 class="font-title text-title-md">Rekomendasi Deadzone Stik</h2>
          <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Hasil pengukuran otomatis siap diterapkan ke setelan DS4 Anda.</p>
        </div>
        <button id="ds4-cal-stick-apply-btn" type="button" class="ds4-btn-primary">
          <span class="material-symbols-outlined text-[16px]" aria-hidden="true">check</span>
          <span>Terapkan ke DS4</span>
        </button>
      </div>
      <div class="ds4-grid-2">
        <div class="ds4-stat">
          <span class="ds4-stat-label">Stik Kiri (Dalam / Luar / Error)</span>
          <span id="ds4-cal-res-left" class="ds4-stat-val">-</span>
        </div>
        <div class="ds4-stat">
          <span class="ds4-stat-label">Stik Kanan (Dalam / Luar / Error)</span>
          <span id="ds4-cal-res-right" class="ds4-stat-val">-</span>
        </div>
      </div>
    </article>
  </main>`,

  "ds4-cal-trigger": `<main class="ds4-page">
    <div class="ds4-header">
      <div class="flex flex-col gap-gutter-xs">
        <h1 class="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">Kalibrasi Trigger DS4</h1>
        <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Ukur noise diam dan tarikan penuh L2 &amp; R2 untuk rekomendasi deadzone trigger yang akurat.</p>
      </div>
      <div class="ds4-header-actions">
        <button id="ds4-cal-trig-cancel-btn" type="button" class="ds4-btn-secondary">
          <span class="material-symbols-outlined text-[16px]" aria-hidden="true">restart_alt</span>
          <span>Ulangi</span>
        </button>
      </div>
    </div>

    <div class="ds4-cal-note" role="note">
      <span class="material-symbols-outlined ds4-cal-note-icon" aria-hidden="true">info</span>
      <p class="font-body text-body-sm">
        <strong class="font-semibold">Catatan Kalibrasi DualShock 4:</strong>
        <span>Hardware DS4 tidak menyimpan deadzone di memori internal stick. Hasil kalibrasi ini diterapkan ke Virtual Xbox 360 Controller dan langsung terlihat di Tes Controller. Saat menguji di situs luar seperti HardwareTester, pilih tab Xbox 360 Controller (bukan Wireless Controller mentah).</span>
      </p>
    </div>

    <div class="grid grid-cols-4 gap-gutter-sm p-gutter-sm rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline" role="tablist" aria-label="Tahapan kalibrasi trigger DS4">
      <div data-ds4-tstep="1" class="step-tab flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container border border-signal-teal">
        <span class="w-2 h-2 rounded-full bg-signal-teal shrink-0" aria-hidden="true"></span>
        <span class="font-label text-label-md">1. Persiapan</span>
      </div>
      <div data-ds4-tstep="2" class="step-tab flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant border border-light-outline dark:border-dark-outline">
        <span class="w-2 h-2 rounded-full bg-light-outline-strong dark:bg-dark-outline-strong shrink-0" aria-hidden="true"></span>
        <span class="font-label text-label-md">2. Diam</span>
      </div>
      <div data-ds4-tstep="3" class="step-tab flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant border border-light-outline dark:border-dark-outline">
        <span class="w-2 h-2 rounded-full bg-light-outline-strong dark:bg-dark-outline-strong shrink-0" aria-hidden="true"></span>
        <span class="font-label text-label-md">3. Tarik L2 &amp; R2 3x</span>
      </div>
      <div data-ds4-tstep="4" class="step-tab flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant border border-light-outline dark:border-dark-outline">
        <span class="w-2 h-2 rounded-full bg-light-outline-strong dark:bg-dark-outline-strong shrink-0" aria-hidden="true"></span>
        <span class="font-label text-label-md">4. Selesai</span>
      </div>
    </div>

    <section class="ds4-card">
      <div class="ds4-card-head">
        <div>
          <h2 id="ds4-cal-trig-title" class="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">Siap Memulai Kalibrasi Trigger</h2>
          <p id="ds4-cal-trig-desc" class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Lepaskan L2 dan R2 saat tahap Diam, lalu tarik penuh dan lepas masing-masing 3 kali.</p>
        </div>
        <span id="ds4-cal-trig-badge" class="ds4-badge font-mono tabular-nums">Siap</span>
      </div>
    </section>

    <section id="ds4-cal-trig-prep-panel" class="ds4-card">
      <h3 class="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">Alur Kalibrasi</h3>
      <div class="ds4-cal-flow-grid">
        <div class="ds4-cal-flow-card">
          <div class="ds4-title-row">
            <span class="ds4-guide-step-num" aria-hidden="true">1</span>
            <h4 class="font-label text-label-lg">Diamkan Trigger (2 Detik)</h4>
          </div>
          <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Lepaskan L2 dan R2 agar aplikasi mengukur nilai diam dan noise awal trigger.</p>
        </div>
        <div class="ds4-cal-flow-card">
          <div class="ds4-title-row">
            <span class="ds4-guide-step-num" aria-hidden="true">2</span>
            <h4 class="font-label text-label-lg">Tarik Penuh L2 &amp; R2 (3x)</h4>
          </div>
          <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Tekan L2 dan R2 hingga penuh lalu lepaskan sepenuhnya sebanyak 3 kali.</p>
        </div>
        <div class="ds4-cal-flow-card">
          <div class="ds4-title-row">
            <span class="ds4-guide-step-num" aria-hidden="true">3</span>
            <h4 class="font-label text-label-lg">Tinjau &amp; Terapkan</h4>
          </div>
          <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Aplikasi menghitung deadzone trigger optimal lalu menerapkannya ke Virtual Xbox 360.</p>
        </div>
      </div>

      <div class="ds4-cal-status-box">
        <span class="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">STATUS KONEKSI</span>
        <div class="ds4-cal-status-row">
          <div>
            <div class="font-label text-label-lg">Koneksi DualShock 4</div>
            <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Input HID DS4 terbaca via USB atau Bluetooth dan siap dikalibrasi.</p>
          </div>
          <span id="ds4-cal-trig-conn-badge" class="ds4-badge font-mono tabular-nums">Belum terdeteksi</span>
        </div>
        <div class="ds4-cal-status-row">
          <div>
            <div class="font-label text-label-lg">Virtual Xbox 360 Bridge</div>
            <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Menerapkan hasil deadzone ke output Xbox 360 virtual untuk game non-Steam.</p>
          </div>
          <span id="ds4-cal-trig-bridge-badge" class="ds4-badge font-mono tabular-nums">Nonaktif</span>
        </div>
      </div>

      <div class="ds4-cal-footer-bar">
        <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Pastikan controller sudah terhubung ke PC, lalu klik Saya Siap, Lanjutkan.</span>
        <button id="ds4-cal-trig-ready-btn" type="button" class="ds4-btn-primary">
          <span>Saya Siap, Lanjutkan</span>
          <span class="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_forward</span>
        </button>
      </div>
    </section>

    <section id="ds4-cal-trig-live-panel" class="ds4-grid-2" hidden>
      <article class="ds4-card">
        <div class="ds4-card-head">
          <h3 class="font-title text-title-md">Trigger Kiri (L2)</h3>
          <span id="ds4-cal-lt-count" class="ds4-badge font-mono tabular-nums">0 / 3</span>
        </div>
        <div class="ds4-trig-track"><div id="ds4-cal-lt-bar" class="ds4-trig-fill" style="width: 0%;"></div></div>
        <div class="flex justify-between font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
          <span id="ds4-cal-lt-val">0%</span>
          <span id="ds4-cal-lt-peak">Puncak: 0%</span>
        </div>
      </article>

      <article class="ds4-card">
        <div class="ds4-card-head">
          <h3 class="font-title text-title-md">Trigger Kanan (R2)</h3>
          <span id="ds4-cal-rt-count" class="ds4-badge font-mono tabular-nums">0 / 3</span>
        </div>
        <div class="ds4-trig-track"><div id="ds4-cal-rt-bar" class="ds4-trig-fill" style="width: 0%;"></div></div>
        <div class="flex justify-between font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
          <span id="ds4-cal-rt-val">0%</span>
          <span id="ds4-cal-rt-peak">Puncak: 0%</span>
        </div>
      </article>
    </section>

    <article id="ds4-cal-trig-result" class="ds4-card" hidden>
      <div class="ds4-card-head">
        <div>
          <h2 class="font-title text-title-md">Rekomendasi Deadzone Trigger</h2>
          <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Deadzone otomatis untuk menghindari trigger terpicu sendiri.</p>
        </div>
        <button id="ds4-cal-trig-apply-btn" type="button" class="ds4-btn-primary">
          <span class="material-symbols-outlined text-[16px]" aria-hidden="true">check</span>
          <span>Terapkan ke DS4</span>
        </button>
      </div>
      <div class="ds4-grid-2">
        <div class="ds4-stat">
          <span class="ds4-stat-label">Deadzone Rekomendasi</span>
          <span id="ds4-cal-trig-res-dz" class="ds4-stat-val">-</span>
        </div>
        <div class="ds4-stat">
          <span class="ds4-stat-label">Diam / Puncak (L2 &amp; R2)</span>
          <span id="ds4-cal-trig-res-meta" class="ds4-stat-val">-</span>
        </div>
      </div>
    </article>
  </main>`,

  "ds4-remap": `<main class="ds4-page">
    <div class="ds4-header">
      <div class="flex flex-col gap-gutter-xs">
        <h1 class="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">Tombol &amp; Makro (DS4)</h1>
        <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Atur pemetaan tombol DualShock 4 ke Virtual Xbox 360 dan jalankan makro software saat bermain.</p>
      </div>
      <div class="ds4-header-actions">
        <div id="ds4-remap-mode-toggle" class="inline-flex items-center p-0.5 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline shrink-0" role="group" aria-label="Mode konfigurasi">
          <button type="button" data-ds4-config-mode="simple" class="px-3 h-8 rounded-sm font-label text-label-md whitespace-nowrap transition-colors">Sederhana</button>
          <button type="button" data-ds4-config-mode="advance" class="px-3 h-8 rounded-sm font-label text-label-md whitespace-nowrap transition-colors">Lanjutan</button>
        </div>
        <button id="ds4-remap-save-btn" type="button" class="ds4-btn-primary">
          <span class="material-symbols-outlined text-[16px]" aria-hidden="true">save</span>
          <span>Simpan Setelan</span>
        </button>
      </div>
    </div>

    <div class="ds4-status-strip" role="status">
      <div class="flex flex-wrap items-center gap-gutter-sm">
        <span id="ds4-status-mapping-badge" class="ds4-badge font-mono">Mapping: Default</span>
        <span id="ds4-status-macro-badge" class="ds4-badge font-mono">Makro: Default (Kosong)</span>
        <span id="ds4-status-turbo-badge" class="ds4-badge font-mono">Turbo: Default (Mati)</span>
      </div>
      <div class="flex flex-wrap items-center gap-gutter-xs">
        <button id="ds4-reset-mapping-only-btn" type="button" class="ds4-btn-secondary">
          <span class="material-symbols-outlined text-[16px]" aria-hidden="true">undo</span>
          <span>Hapus Mapping</span>
        </button>
        <button id="ds4-clear-macros-only-btn" type="button" class="ds4-btn-secondary">
          <span class="material-symbols-outlined text-[16px]" aria-hidden="true">delete_sweep</span>
          <span>Hapus Makro</span>
        </button>
        <button id="ds4-remap-reset-btn" type="button" class="ds4-btn-secondary">
          <span class="material-symbols-outlined text-[16px]" aria-hidden="true">restart_alt</span>
          <span>Reset Semua Default</span>
        </button>
      </div>
    </div>

    <div class="p-gutter-md rounded-md bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline flex items-center gap-gutter-sm">
      <span class="material-symbols-outlined text-[18px] text-signal-teal shrink-0" aria-hidden="true">info</span>
      <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Remap tombol dan makro berjalan secara software melalui Virtual Xbox 360 Bridge (ViGEmBus).</p>
    </div>

    <article id="ds4-remap-live-card" class="ds4-card">
      <div class="ds4-card-head">
        <div>
          <h2 class="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">Monitor Output Langsung</h2>
          <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Tekan tombol di DualShock 4 untuk menguji hasil remap, turbo, dan makro secara langsung di sini.</p>
        </div>
        <span id="ds4-remap-live-status" class="ds4-badge font-mono tabular-nums">Siap Uji</span>
      </div>
      <div class="ds4-live-io-bar">
        <div class="ds4-live-io-box">
          <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Input Fisik DS4</span>
          <span id="ds4-remap-raw-pressed" class="font-mono text-mono-sm">-</span>
        </div>
        <span class="material-symbols-outlined text-[18px] text-signal-teal shrink-0" aria-hidden="true">arrow_forward</span>
        <div class="ds4-live-io-box">
          <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Output Virtual Xbox 360</span>
          <span id="ds4-remap-x360-pressed" class="font-mono text-mono-sm text-signal-teal">-</span>
        </div>
      </div>
      <div id="ds4-remap-x360-strip" class="ds4-btn-grid">
        <span class="ds4-chip" data-ds4-x360-chip="A" data-state="untested">A</span>
        <span class="ds4-chip" data-ds4-x360-chip="B" data-state="untested">B</span>
        <span class="ds4-chip" data-ds4-x360-chip="X" data-state="untested">X</span>
        <span class="ds4-chip" data-ds4-x360-chip="Y" data-state="untested">Y</span>
        <span class="ds4-chip" data-ds4-x360-chip="LB" data-state="untested">LB</span>
        <span class="ds4-chip" data-ds4-x360-chip="RB" data-state="untested">RB</span>
        <span class="ds4-chip" data-ds4-x360-chip="LT" data-state="untested">LT</span>
        <span class="ds4-chip" data-ds4-x360-chip="RT" data-state="untested">RT</span>
        <span class="ds4-chip" data-ds4-x360-chip="BACK" data-state="untested">BACK</span>
        <span class="ds4-chip" data-ds4-x360-chip="START" data-state="untested">START</span>
        <span class="ds4-chip" data-ds4-x360-chip="L3" data-state="untested">L3</span>
        <span class="ds4-chip" data-ds4-x360-chip="R3" data-state="untested">R3</span>
        <span class="ds4-chip" data-ds4-x360-chip="GUIDE" data-state="untested">GUIDE</span>
        <span class="ds4-chip" data-ds4-x360-chip="DPAD_UP" data-state="untested">UP</span>
        <span class="ds4-chip" data-ds4-x360-chip="DPAD_DOWN" data-state="untested">DOWN</span>
        <span class="ds4-chip" data-ds4-x360-chip="DPAD_LEFT" data-state="untested">LEFT</span>
        <span class="ds4-chip" data-ds4-x360-chip="DPAD_RIGHT" data-state="untested">RIGHT</span>
      </div>
    </article>

    <section id="ds4-remap-simple-panel" class="flex flex-col gap-gutter-md">
      <article class="ds4-card">
        <div class="ds4-card-head">
          <div>
            <h2 class="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">Preset Tata Letak Tombol</h2>
            <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Pilih tata letak tombol populer dalam sekali klik, langsung aktif di Virtual Xbox 360.</p>
          </div>
          <span id="ds4-simple-remap-state" class="ds4-badge font-mono">Default</span>
        </div>
        <div class="ds4-preset-grid">
          <button type="button" data-ds4-layout="default" class="ds4-preset-card">
            <span class="font-title text-title-sm">Standar Xbox</span>
            <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Semua tombol sesuai posisi bawaan (Cross=A, Circle=B, Square=X, Triangle=Y).</span>
          </button>
          <button type="button" data-ds4-layout="swap-xo" class="ds4-preset-card">
            <span class="font-title text-title-sm">Tukar Cross &amp; Circle</span>
            <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Menukar Cross (A) dengan Circle (B) ala PlayStation Asia.</span>
          </button>
          <button type="button" data-ds4-layout="switch" class="ds4-preset-card">
            <span class="font-title text-title-sm">Gaya Nintendo Switch</span>
            <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Menukar Cross dengan Circle, serta Square dengan Triangle.</span>
          </button>
          <button type="button" data-ds4-layout="fps-jump" class="ds4-preset-card">
            <span class="font-title text-title-sm">FPS Bumper Jump</span>
            <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Menukar L1 dengan Cross (A) dan R1 dengan Circle (B) agar jempol tetap di stik.</span>
          </button>
        </div>
      </article>

      <article class="ds4-card">
        <div class="ds4-card-head">
          <div>
            <h2 class="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">Preset Makro Cepat</h2>
            <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Pilih tombol pemicu di DS4, lalu klik salah satu preset di bawah. Ingin membuat atau menggabungkan hingga 4 makro kustom? Buka mode Lanjutan di kanan atas.</p>
          </div>
          <span id="ds4-simple-macro-state" class="ds4-badge font-mono">Default (Kosong)</span>
        </div>
        <div class="flex flex-wrap items-center justify-between gap-gutter-sm">
          <div class="flex flex-wrap items-center gap-gutter-sm">
            <label for="ds4-simple-macro-trigger" class="font-label text-label-md">Tombol Pemicu Makro:</label>
            <select id="ds4-simple-macro-trigger" aria-label="Tombol Pemicu Makro" class="h-9 px-3 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline font-mono text-mono-sm"></select>
          </div>
          <button id="ds4-simple-macro-clear" type="button" class="ds4-btn-secondary">Matikan Makro</button>
        </div>
        <div id="ds4-simple-macro-active-box" class="ds4-cal-status-box"></div>
        <div class="ds4-curve-grid">
          <div data-ds4-simple-macro-card="A:40, WAIT:40" data-loop="40" class="ds4-guide-tile flex flex-col justify-between gap-3">
            <div class="flex flex-col gap-1">
              <span class="font-title text-title-sm">Rapid Fire A</span>
              <span class="font-mono text-mono-sm text-signal-teal">A:40, WAIT:40 (Loop 40ms)</span>
              <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Tekan tombol A berulang otomatis selama pemicu ditahan.</span>
            </div>
            <button type="button" data-ds4-simple-macro="A:40, WAIT:40" data-loop="40" class="ds4-btn-primary w-full">Gunakan Preset</button>
          </div>
          <div data-ds4-simple-macro-card="RT:40, WAIT:40" data-loop="40" class="ds4-guide-tile flex flex-col justify-between gap-3">
            <div class="flex flex-col gap-1">
              <span class="font-title text-title-sm">Rapid Fire RT</span>
              <span class="font-mono text-mono-sm text-signal-teal">RT:40, WAIT:40 (Loop 40ms)</span>
              <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Tembak semi-otomatis cepat lewat tombol pemicu.</span>
            </div>
            <button type="button" data-ds4-simple-macro="RT:40, WAIT:40" data-loop="40" class="ds4-btn-primary w-full">Gunakan Preset</button>
          </div>
          <div data-ds4-simple-macro-card="A:50, WAIT:30, B:50" data-loop="0" class="ds4-guide-tile flex flex-col justify-between gap-3">
            <div class="flex flex-col gap-1">
              <span class="font-title text-title-sm">Combo Cepat A + B</span>
              <span class="font-mono text-mono-sm text-signal-teal">A:50, WAIT:30, B:50</span>
              <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Urutan A lalu B otomatis dalam satu kali tekan.</span>
            </div>
            <button type="button" data-ds4-simple-macro="A:50, WAIT:30, B:50" data-loop="0" class="ds4-btn-primary w-full">Gunakan Preset</button>
          </div>
        </div>
      </article>
    </section>

    <section id="ds4-remap-advance-panel" class="flex flex-col gap-gutter-md" hidden>
      <article class="ds4-card">
        <div class="ds4-card-head">
          <div>
            <h2 class="font-title text-title-md">Pemetaan Tombol DS4 ke Xbox 360</h2>
            <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Memilih tombol output yang sudah dipakai tombol lain akan otomatis menukar keduanya agar tidak bentrok.</p>
          </div>
          <span id="ds4-adv-remap-state" class="ds4-badge font-mono">Default</span>
        </div>
        <div id="ds4-remap-grid" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter-md"></div>
      </article>

      <article class="ds4-card">
        <div class="ds4-card-head">
          <div>
            <h2 class="font-title text-title-md">Turbo / Rapid-Fire</h2>
            <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Pilih tombol yang otomatis ditekan berulang selama ditahan pada Virtual Xbox 360.</p>
          </div>
          <label class="inline-flex items-center gap-gutter-sm cursor-pointer">
            <span class="kl-switch" aria-label="Aktifkan Turbo">
              <input id="ds4-turbo-toggle" type="checkbox" />
              <span class="kl-switch-track"></span>
              <span class="kl-switch-thumb"></span>
            </span>
            <span id="ds4-turbo-state" class="font-label text-label-md">Nonaktif</span>
          </label>
        </div>
        <div class="ds4-slider-row">
          <div class="ds4-slider-label">
            <label for="ds4-turbo-rate">Kecepatan Turbo</label>
            <span id="ds4-turbo-rate-val" class="font-mono tabular-nums">12 Hz</span>
          </div>
          <input id="ds4-turbo-rate" type="range" min="2" max="25" value="12" class="w-full" />
        </div>
        <div class="flex flex-col gap-gutter-xs">
          <span class="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Tombol Turbo Aktif</span>
          <div id="ds4-turbo-buttons" class="ds4-turbo-grid"></div>
        </div>
      </article>

      <article class="ds4-card">
        <div class="ds4-card-head">
          <div>
            <h2 class="font-title text-title-md">Editor Makro Software (4 Slot Makro)</h2>
            <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Anda dapat menyimpan hingga 4 makro berbeda sekaligus (Makro 1 sampai Makro 4) pada tombol pemicu yang berbeda. Klik salah satu kotak di bawah untuk mengedit.</p>
          </div>
          <label class="inline-flex items-center gap-gutter-sm cursor-pointer">
            <span class="kl-switch"><input id="ds4-macro-enabled" type="checkbox" /><span class="kl-switch-track"></span><span class="kl-switch-thumb"></span></span>
            <span class="font-label text-label-md">Aktif</span>
          </label>
        </div>
        <div id="ds4-macro-slots-overview" class="ds4-macro-slot-grid"></div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
          <div class="flex flex-col gap-1">
            <label for="ds4-macro-slot" class="font-label text-label-md">Slot Makro</label>
            <select id="ds4-macro-slot" class="h-9 px-3 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline font-mono text-mono-md">
              <option value="1">Makro 1</option>
              <option value="2">Makro 2</option>
              <option value="3">Makro 3</option>
              <option value="4">Makro 4</option>
            </select>
          </div>
          <div class="flex flex-col gap-1">
            <label for="ds4-macro-trigger" class="font-label text-label-md">Tombol Pemicu DS4</label>
            <select id="ds4-macro-trigger" class="h-9 px-3 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline font-mono text-mono-md"></select>
          </div>
          <div class="flex flex-col gap-1">
            <label for="ds4-macro-loop" class="font-label text-label-md">Jeda Loop (ms, 0 = sekali)</label>
            <input id="ds4-macro-loop" type="number" min="0" max="60000" value="0" class="h-9 px-3 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline font-mono text-mono-md" />
          </div>
        </div>
        <div class="flex flex-col gap-1">
          <label for="ds4-macro-seq" class="font-label text-label-md">Urutan Makro (contoh: A:50, WAIT:30, B+X:80)</label>
          <input id="ds4-macro-seq" type="text" placeholder="A:50, WAIT:40, B:50" class="h-9 px-3 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline font-mono text-mono-md" />
        </div>
        <div class="flex flex-wrap items-center justify-between gap-gutter-sm">
          <div class="flex flex-wrap gap-gutter-xs">
            <button type="button" data-ds4-macro-preset="A:40, WAIT:40" data-ds4-macro-loop="40" class="ds4-btn-secondary">Spam A</button>
            <button type="button" data-ds4-macro-preset="A:50, WAIT:30, B:50" data-ds4-macro-loop="0" class="ds4-btn-secondary">Combo A+B</button>
            <button type="button" data-ds4-macro-preset="L3:80" data-ds4-macro-loop="0" class="ds4-btn-secondary">Sprint L3</button>
          </div>
          <div class="flex items-center gap-gutter-sm">
            <button id="ds4-macro-clear-btn" type="button" class="ds4-btn-secondary">Hapus Slot</button>
            <button id="ds4-macro-save-btn" type="button" class="ds4-btn-primary">Simpan Makro</button>
          </div>
        </div>
      </article>
    </section>

    <article class="ds4-card">
      <div class="ds4-card-head">
        <div>
          <h2 class="font-title text-title-md">Shortcut Kombinasi Tombol (Tombol + PS)</h2>
          <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Tahan tombol aksi terlebih dahulu lalu tekan tombol PS untuk kontrol cepat saat bermain.</p>
        </div>
        <label class="inline-flex items-center gap-gutter-sm cursor-pointer">
          <span class="kl-switch" aria-label="Aktifkan Shortcut Controller">
            <input id="ds4-shortcuts-toggle" type="checkbox" checked />
            <span class="kl-switch-track"></span>
            <span class="kl-switch-thumb"></span>
          </span>
          <span id="ds4-shortcuts-state" class="font-label text-label-md">Aktif</span>
        </label>
      </div>
      <div class="ds4-shortcut-list">
        <div class="ds4-shortcut-item">
          <span class="ds4-shortcut-combo">Touchpad + PS</span>
          <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Toggle Touchpad Mouse</span>
        </div>
        <div class="ds4-shortcut-item">
          <span class="ds4-shortcut-combo">L1 / R1 + PS</span>
          <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Ganti Profil DS4</span>
        </div>
        <div class="ds4-shortcut-item">
          <span class="ds4-shortcut-combo">Options + PS</span>
          <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Toggle Gyroscope</span>
        </div>
      </div>
    </article>
  </main>`,

  "ds4-guide": `<main class="ds4-page">
    <header class="ds4-header">
      <div>
        <h1 class="font-headline text-headline-lg">Panduan DualShock 4</h1>
        <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Cara menghubungkan, menggunakan fitur DS4, dan daftar shortcut tombol cepat.</p>
      </div>
    </header>

    <article class="ds4-card">
      <div class="ds4-card-head">
        <div>
          <h2 class="font-title text-title-md">Cara Pakai DualShock 4</h2>
          <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Ikuti langkah berikut agar DualShock 4 siap dipakai di game Steam maupun non-Steam.</p>
        </div>
      </div>
      <ol class="ds4-guide-steps">
        <li class="ds4-guide-step">
          <span class="ds4-guide-step-num" aria-hidden="true">1</span>
          <div class="ds4-guide-step-body">
            <h3 class="font-label text-label-lg">Hubungkan via USB atau Bluetooth</h3>
            <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Colok kabel USB, atau tahan tombol SHARE + PS selama 3 detik sampai lightbar berkedip cepat lalu hubungkan Wireless Controller di Bluetooth Windows.</p>
          </div>
        </li>
        <li class="ds4-guide-step">
          <span class="ds4-guide-step-num" aria-hidden="true">2</span>
          <div class="ds4-guide-step-body">
            <h3 class="font-label text-label-lg">Main Game Non-Steam (Virtual Xbox 360)</h3>
            <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Aktifkan Virtual Xbox 360 Bridge di tab Tes Controller (memerlukan driver ViGEmBus). Biarkan Padn1ty tetap berjalan atau aktifkan Perkecil ke System Tray di Setelan.</p>
          </div>
        </li>
        <li class="ds4-guide-step">
          <span class="ds4-guide-step-num" aria-hidden="true">3</span>
          <div class="ds4-guide-step-body">
            <h3 class="font-label text-label-lg">Hindari Input Ganda di Steam</h3>
            <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Saat bermain game Steam yang memakai Steam Input, matikan salah satu: nonaktifkan Steam Input untuk game tersebut atau matikan Virtual Xbox 360 Bridge.</p>
          </div>
        </li>
      </ol>
    </article>

    <article class="ds4-card">
      <div class="ds4-card-head">
        <div>
          <h2 class="font-title text-title-md">Shortcut Kombinasi Tombol</h2>
          <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Kombinasi cepat Padn1ty maupun shortcut bawaan hardware DualShock 4.</p>
        </div>
      </div>
      <div class="ds4-shortcut-list ds4-guide-shortcuts">
        <div class="ds4-shortcut-item">
          <div class="ds4-guide-combo"><kbd class="ds4-kbd">Touchpad</kbd> + <kbd class="ds4-kbd">PS</kbd></div>
          <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Nyalakan atau matikan mode Touchpad Mouse (kursor laptop) langsung dari controller.</span>
        </div>
        <div class="ds4-shortcut-item">
          <div class="ds4-guide-combo"><kbd class="ds4-kbd">L1</kbd> / <kbd class="ds4-kbd">R1</kbd> + <kbd class="ds4-kbd">PS</kbd></div>
          <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Pindah ke Profil DS4 sebelumnya atau berikutnya secara cepat.</span>
        </div>
        <div class="ds4-shortcut-item">
          <div class="ds4-guide-combo"><kbd class="ds4-kbd">Options</kbd> + <kbd class="ds4-kbd">PS</kbd></div>
          <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Nyalakan atau matikan Gyroscope secara cepat.</span>
        </div>
        <div class="ds4-shortcut-item">
          <div class="ds4-guide-combo"><kbd class="ds4-kbd">SHARE</kbd> + <kbd class="ds4-kbd">PS</kbd></div>
          <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Tahan 3 detik untuk masuk mode pairing Bluetooth DualShock 4 (lampu berkedip cepat).</span>
        </div>
        <div class="ds4-shortcut-item">
          <div class="ds4-guide-combo"><kbd class="ds4-kbd">PS</kbd> (tahan 10 detik)</div>
          <span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Matikan daya controller Bluetooth DualShock 4 secara manual.</span>
        </div>
      </div>
      <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Shortcut Padn1ty dapat diaktifkan atau dimatikan di tab Tombol &amp; Makro. Tombol GUIDE otomatis ditahan saat kombinasi dijalankan agar overlay Steam tidak terbuka.</p>
    </article>

    <article class="ds4-card">
      <div class="ds4-card-head">
        <div>
          <h2 class="font-title text-title-md">Ringkasan Fitur Utama DS4</h2>
          <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Panduan singkat fungsi tiap modul yang tersedia di mode DualShock 4.</p>
        </div>
      </div>
      <div class="ds4-guide-grid">
        <div class="ds4-guide-tile">
          <h3 class="font-label text-label-lg">Touchpad Laptop</h3>
          <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Geser 1 jari untuk kursor, ketuk 1 jari untuk klik kiri, ketuk 2 jari atau klik kanan pad untuk klik kanan, dan geser 2 jari atas/bawah untuk scroll. Catatan: jendela Administrator Windows memblokir input mouse dari aplikasi non-Admin.</p>
        </div>
        <div class="ds4-guide-tile">
          <h3 class="font-label text-label-lg">Gyroscope &amp; Kalibrasi</h3>
          <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Pilih mode Mouse atau Right Stick dengan pemicu Selalu, Tahan L2, atau Tahan R2. Letakkan controller di permukaan datar lalu tekan Kalibrasi 2 Detik jika kursor bergeser sendiri.</p>
        </div>
        <div class="ds4-guide-tile">
          <h3 class="font-label text-label-lg">Lightbar &amp; Getaran</h3>
          <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Mode Ikut Level Baterai mengubah warna LED otomatis, Kedip saat Baterai Lemah aktif di bawah 15%, dan Teruskan Getaran dari Game mengalirkan efek getar game ke DS4.</p>
        </div>
        <div class="ds4-guide-tile">
          <h3 class="font-label text-label-lg">Hair Trigger, Turbo &amp; Auto-Profil (Beta)</h3>
          <p class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Hair Trigger membuat L2/R2 langsung 100% pada tarikan ringan. Turbo menekan tombol berulang saat ditahan. Auto-Switch Profil (Beta / Uji Coba) di tab Profil otomatis berpindah sesuai file .exe game yang aktif.</p>
        </div>
      </div>
    </article>
  </main>`,
});
