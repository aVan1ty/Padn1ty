# Padn1ty

**Precision Windows Desktop Calibration & Configuration Utility for ZhiXu / KeyLinker & Sony DualShock 4 Controllers**

[Quick Start](#quick-start--installation-windows-1011-64-bit) | [What's New](#whats-new-in-v110) | [Screenshots](#screenshots) | [Compatible Gamepads](#compatible-hardware) | [Build from Source](#run-or-build-from-source) | [Bahasa Indonesia](#bahasa-indonesia) | [Download Latest Release](https://github.com/aVan1ty/Padn1ty/releases/latest) | [Report a Bug](https://github.com/aVan1ty/Padn1ty/issues/new?template=bug_report.yml)

---

## Quick Start & Installation (Windows 10/11 64-bit)

1. Download `Padn1ty-v1.1.0-win64-portable.zip` from [GitHub Releases](https://github.com/aVan1ty/Padn1ty/releases/latest).
2. Extract the `.zip` archive to any folder (no installer required).
3. Run `Padn1ty.exe`. *(If Windows SmartScreen appears because the indie Nuitka build is unsigned, click **More info** -> **Run anyway**.)*
4. Connect your controller:
   - **ZhiXu / KeyLinker:** Connect via **USB-C cable or 2.4GHz dongle** for XInput testing, and keep **PC Bluetooth turned ON** so Padn1ty can read and write settings to the controller chip.
   - **Sony DualShock 4:** Connect via **USB cable or Windows Bluetooth**. For non-Steam games requiring XInput, install the optional [ViGEmBus driver](https://github.com/nefarius/ViGEmBus/releases) and enable the **Virtual Xbox 360** bridge in Padn1ty.

### Verification

- **SHA-256 (ZIP, v1.1.0):** `12D7CC56694AC09E90B96C1EE6B9C66136EC6E0862404151BEB265856D0F68ED`
- **SHA-256 (EXE, v1.1.0):** `6D277AAF1294666473FB3C9754F6589660848F63F9197530E6A167E3579ADA41`

## What's New in v1.1.0

- **Startup Controller Selector & Real-Time Auto-Detect:** Automatically detects connected **KeyLinker / XInput** and **Sony DualShock 4** controllers on launch without manual refresh.
- **Full Sony DualShock 4 Support (USB & Bluetooth):**
  - **Virtual Xbox 360 Bridge (ViGEmBus):** Play non-Steam games seamlessly with live visualizer toggle (`Xbox Output | Physical DS4 | Both`).
  - **Guided Calibration:** 5-turn Stick and 3-pull Trigger calibration applied directly to the Virtual Xbox 360 output.
  - **Touchpad as Laptop Mouse & 6-Axis Gyroscope:** 1-finger cursor and tap-to-click, 2-finger scroll and right-click, plus Gyroscope Mouse Aim / Right Stick with 2-second drift calibration.
  - **RGB Lightbar & Rumble:** Static color, battery-level mode, low-battery flash, automatic sleep/wake lightbar color resync, quick `1s` / continuous rumble buttons in Test view, and game rumble passthrough.
  - **Controller Shortcuts & Built-in Guide:** `Touchpad + PS` (toggle Touchpad Mouse), `L1 / R1 + PS` (switch DS4 profile), `Options + PS` (toggle Gyroscope), dedicated DS4 Guide tab, and Beta Auto-Switch Profile per game.
- **UI & Feature Parity:**
  - Unified `Simple | Advance` toggle across DS4 *Sticks & Triggers*, *Lightbar & Rumble*, and *Buttons & Macros* (matching KeyLinker).
  - Auto-swap button remapping on conflict, live I/O output monitor, 4-slot software macros, and granular **Reset Mapping**, **Clear Macros**, and **Reset All Defaults** actions.
  - Symmetrical DS4 Device card in Settings, dynamic DS4 wording in Profiles, DPI-aware centered startup window, and updated ID/EN translations (`721` keys).
- **System Tray & Single-Instance:** Minimize-to-System-Tray dialog on close (keeping the Virtual Xbox 360 bridge active in the background) and single-instance foreground restore when re-launched via Start Menu or shortcut.

## Why Padn1ty?

Many budget and mid-range gamepads powered by **ZhiXu / KeyLinker** chips ship with **inaccurate analog stick circularity (often below 99%, asymmetric directional reach, or uneven diagonal range)** and **uncalibrated LT/RT triggers**, while **Sony DualShock 4** users on Windows often need extra tools for non-Steam XInput support, touchpad mouse control, gyroscope calibration, and custom lightbar tuning.

**Padn1ty** brings both together in one lightweight, offline Windows desktop tool:
- **Stick Accuracy (99-100% Circularity):** Guided 5-turn stick auto-calibration computes balanced inner deadzones, outer reach scaling, and response curves so your sticks reach full 99-100% circularity without clipping.
- **Smart Optimal Outer Lock:** Recalibrating an already-tuned 99-100% controller automatically preserves optimal outer boundaries instead of degrading them.
- **Dedicated Trigger Calibration (LT/RT & L2/R2):** Separate guided 3-pull calibration for Left & Right analog triggers.
- **All-in-One DualShock 4 Suite:** Built-in Virtual Xbox 360 bridge (ViGEmBus), laptop-style Touchpad Mouse, Gyroscope aim, RGB Lightbar, auto-swap remapping, macros, and controller shortcuts.

## Screenshots

### Before vs After Auto-Calibration (Gamen Ziro GW1135)

**Before Calibration** (Left Stick: 2.5% error, Right Stick: 7.0% error / 91-94% reach):
![Before Calibration](./assets/before-calibration.png)

**After Padn1ty Auto-Calibration** (Both Sticks: 0.0% error, 100% reach on all axes):
![After Calibration](./assets/after-calibration.png)

### DualShock 4 & v1.1.0 Highlights

**Startup Controller Selector** (real-time auto-detection for both ZhiXu / KeyLinker and Sony DualShock 4):
![Startup Controller Selector](./assets/startup-selector.png)

**DualShock 4 Controller Test & Virtual Xbox 360 Bridge** (0.0% circularity, battery status, live rumble buttons, and output visualizer):
![DualShock 4 Controller Test](./assets/ds4-monitor.png)

### Controller Test (Dark Mode, KeyLinker)
![Controller Test Dark Mode](./assets/controller-test-dark.png)

<details>
<summary><strong>More Screenshots (DS4 Touchpad, Gyroscope, Buttons &amp; Macros, Light Mode, Presets)</strong></summary>

#### DualShock 4 Touchpad Mouse Mode
![DualShock 4 Touchpad Mouse Mode](./assets/ds4-touchpad.png)

#### DualShock 4 Gyroscope & Drift Calibration
![DualShock 4 Gyroscope](./assets/ds4-gyro.png)

#### DualShock 4 Buttons & Macros (Auto-Swap & Live Output Monitor)
![DualShock 4 Buttons and Macros](./assets/ds4-buttons-macros.png)

#### Controller Test (Light Mode)
![Controller Test Light Mode](./assets/controller-test-light.png)

#### Sticks & Triggers (Simple Presets)
![Sticks and Triggers Presets](./assets/sticks-triggers-presets.png)

#### Buttons & Macros (KeyLinker)
![Buttons and Macros](./assets/buttons-macros.png)

</details>

## Key Features

- **Startup Controller Selector & Auto-Detect:**
  - Automatically detects connected **KeyLinker / XInput** and **Sony DualShock 4** controllers in real time on launch without manual refresh.
- **Full DualShock 4 Support (`v1.1.0`):**
  - **Virtual Xbox 360 Bridge (ViGEmBus):** Play non-Steam games seamlessly with live visualizer toggle (`Xbox Output | Physical DS4 | Both`).
  - **Guided Calibration:** 5-turn Stick & 3-pull Trigger calibration applied to the Virtual Xbox 360 output.
  - **Simple (Preset) & Advance Modes:** Unified toggle across *Sticks & Triggers*, *Lightbar & Rumble*, and *Buttons & Macros* (auto-swap remapping, Turbo, 4-slot software macros, live I/O output monitor, granular Reset Mapping / Clear Macros / Reset All Defaults).
  - **Touchpad as Laptop Mouse & 6-Axis Gyroscope:** 1-finger cursor & tap-to-click, 2-finger scroll & right-click, plus gyro Mouse Aim / Right Stick with 2-second drift calibration.
  - **RGB Lightbar & Rumble:** Static color, battery-level mode, low-battery flash, automatic sleep/wake color resync, quick 1s/continuous rumble buttons in Test view, and game rumble passthrough.
  - **Controller Shortcuts & Built-in Guide:** `Touchpad + PS` (toggle Touchpad Mouse), `L1 / R1 + PS` (switch DS4 profile), `Options + PS` (toggle Gyroscope), plus a dedicated DS4 Guide tab and Beta Auto-Switch Profile per game.
- **Live XInput Monitor & Tester (KeyLinker):**
  - Real-time Left & Right stick radial plots, per-direction reach (`Left / Right / Up / Down`), circularity error %, and resting jitter.
  - Interactive Xbox-style SVG gamepad layout with 3-state button verification (*Untested / Holding / Tested*), battery indicator, and live analog LT/RT meters.
  - **Vibration Test:** 1-second pulse or continuous rumble toggle.
- **Simple (Preset) & Advance Controller Tuning (KeyLinker):**
  - **Stick & Trigger Curves:** Choose one-click presets (*Balanced*, *FPS Precision*, *Responsive*, *Anti-Drift Safe*, *Hair Trigger*) or switch to **Advance** mode for full deadzone, 2-point curve, invert X/Y, and swap control.
  - **Vibration & Auto-Sleep:** Independent left/right motor strength and auto-sleep timer (`1-30 min` or `Never`).
  - **Button Remapping & Macros:** Switch between popular layouts (*Xbox Standard*, *Nintendo Switch Style*, *FPS Bumper Jump*) or customize individual buttons (with auto-swap) and macro sequences.
- **Profiles, System Tray & Safety:**
  - Save, load, import, and export JSON profiles locally (`%APPDATA%\Padn1ty`).
  - Optional minimize-to-System-Tray dialog on close with single-instance foreground restore when re-launched via shortcut.
  - Automatic read-before-write hardware snapshot backup per controller MAC address and read-back verification after every write.
  - Hardware safety guardrails strictly block OTA/bootloader commands.
- **100% Offline & Polished UI:**
  - Runs completely offline after download (no telemetry, no background internet calls; update checks only run when you click **Check for Updates**).
  - Dark Obsidian & Light modes, plus full **English / Bahasa Indonesia** language toggle.

## Compatible Hardware

### Verified Directly on Hardware
- **Gamen Ziro (GW1135, firmware v1.33)** (Tested & verified end-to-end: read, stick/trigger calibration, curves, vibration/sleep, remap/macros, backup/restore)
- **Sony DualShock 4 v1 (`CUH-ZCT1`, `054C:05C4`)** (Tested & verified end-to-end over USB & Bluetooth: Virtual Xbox 360 bridge, calibration, Touchpad Mouse, Gyroscope, RGB Lightbar, rumble, shortcuts, profiles)

### DualShock 4 Compatibility (Original & OEM/ODM)
Padn1ty matches DualShock 4 controllers using standard Sony HID IDs (`VID 054C`, `PID 05C4`, `09CC`, `0BA0`):

| Category / Type | Model / HID ID | Status & Notes |
| :--- | :--- | :--- |
| **Original Sony (v1)** | DualShock 4 `CUH-ZCT1` (`054C:05C4`) | **Verified directly on hardware** (USB & Bluetooth) |
| **Original Sony (v2)** | DualShock 4 v2 `CUH-ZCT2` (`054C:09CC`) | **Protocol supported** (standard DS4 HID, not yet verified on hardware) |
| **Official Adapter** | Sony DS4 USB Wireless Adapter (`054C:0BA0`) | **Protocol supported** (standard DS4 HID, not yet verified on hardware) |
| **OEM / ODM / Third-Party** | DS4 clones reporting `054C:05C4` or `054C:09CC` | **Conditionally compatible** if using standard DS4 HID reports (touchpad, gyro, lightbar, and battery accuracy depend on clone firmware) |
| **Not Supported** | DualSense (`054C:0CE6`), DualSense Edge (`054C:0DF2`), DualShock 3, non-Sony VID/PID PS4 controllers (e.g., Hori, Nacon, Razer, Scuf) | Not currently supported |

### Possibly Compatible ZhiXu / KeyLinker & KeyLinker 2.0 Gamepads (BLE Protocol, Not Yet Verified)
Padn1ty communicates over the standard **ZhiXu / KeyLinker BLE GATT protocol**. The models below are expected to be compatible based on that protocol, but they have **not** been verified on hardware yet; writing settings to an unverified model/firmware is at your own risk:

| Brand / Category | Compatible Models |
| :--- | :--- |
| **Gamen** | Ziro (GW1135) |
| **Fantech** | Zenith Pro (WGP18), EOS Pro II S (WGP15V2S), Nova (WGP14 Gen 1) |
| **Machenike** | G1, G1 Pro, G3 V2, G3 V2 Pro, G5 Pro Max / Max SE, G5 Pro V2, G6 Pro |
| **EasySMX** | X15, X20, X20 Pro, D05, S10, S10 Lite |
| **AOLION** | K10, K20 / Pro / TMR, K30 TMR, Hitabt S30, N35, AL-N10, AL-NS2286H |
| **JETE-X / Rexus / NYK** | JETE-X JSX1, Rexus Gladius GX200 *(Bluetooth version only)*, NYK Nemesis Cronus GPX900 & Deimos GP800 *(retailer-claimed)* |
| **Thunderobot** | G45 Pro, G50 / G50S / G50 Ultra, G60, G70, G80 Thunderswap |
| **abxylute** | One (handheld), C5P, C6, M4 *(FW v1.14+)*, S8, S9, N6 |
| **NYXI** | Wizard, Wizard 2 TMR, Hyperion 2 / 3, Master P1, Flexi, Warrior / Lite |
| **Switch / Mini / Regional** | LinYuvo (KS42, KS54, KS62), QRD (Stellar T5, Junior E5), IINE (Micro L1006, B53, Retro Pocket), JYS Pro Controller Mini, EvoFox (Elite X2 Pro, One X, Deck 2), Cosmic Byte Stellaris, Data Frog S80 Pro *(new variant)*, Onikuma YS27, Mars Gaming (MGPXPRO, MGP-V3), Ant Esports Combatant II |

<details>
<summary><strong>Known Non-Compatible Models &amp; ODM Lookalikes (Click to expand)</strong></summary>

Even if a controller looks physically identical or shares a brand name, it will **not** work with Padn1ty if it does not expose the KeyLinker BLE configuration service:
- **Manba One V2:** Uses ZhiXu silicon internally, but KeyLinker BLE app configuration is disabled in favor of its built-in LCD screen.
- **ODM Shell Lookalikes (Non-KeyLinker):** GOOJODOQ GS005, PeriphX PX808, EasySMX D10, Ajazz GP100.
- **Non-KeyLinker Series from Supported Brands:**
  - *Fantech:* Shooter III (WGP13S), EOS Pro (WGP15 Gen 1), Nova Pro (WGP14V2), Nova II (WGP16)
  - *EasySMX:* X10, X05 / X05 Pro, M05, M15
  - *Rexus:* Asta GX150, Gladius GX300 / GX400, Daxa series (AX1, AX8, AX9, AX10)
  - *Gamen:* GP100 (wired plug-and-play)
- **Other Ecosystems:** BSP (D3, D6, D8, D11, S08), Terios (T3, X3, T6, T7), ShanWan, GameSir, Flydigi, 8BitDo, Mobapad.

</details>

> **Connection & Performance Tips:**
> - **Dual-Link Setup:** Connect your controller to Windows via **USB-C Cable or 2.4GHz Dongle** for XInput gameplay & testing, and keep **PC Bluetooth turned ON** so Padn1ty can read and write settings to the controller chip.
> - **USB-C vs 2.4GHz Latency:** Independent lab tests (Gamepadla) show that 1000Hz ZhiXu/KeyLinker controllers achieve their lowest analog stick latency over **USB-C wired mode** (ideal for competitive FPS/aiming games), while **2.4GHz dongle** is best suited for casual or single-player gaming.

Tested another controller? [Submit a Controller Compatibility Report](https://github.com/aVan1ty/Padn1ty/issues/new?template=controller_compatibility.yml).

## Run or Build from Source

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m app.main
```

Run tests:
```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements-dev.txt
.\.venv\Scripts\python.exe -m pytest -v
```

Build standalone portable `.zip` (requires Nuitka & Node.js for `esbuild`):
```powershell
.\.venv\Scripts\python.exe scripts/build_release.py
```

---

## Bahasa Indonesia

**Utilitas Desktop Windows untuk Kalibrasi Presisi & Konfigurasi Controller ZhiXu / KeyLinker & Sony DualShock 4**

### Cara Pasang & Pakai
1. Unduh `Padn1ty-v1.1.0-win64-portable.zip` di halaman [GitHub Releases](https://github.com/aVan1ty/Padn1ty/releases/latest).
2. Ekstrak folder `.zip` ke lokasi mana saja di PC Windows 10/11 (64-bit), tanpa perlu instalasi.
3. Jalankan `Padn1ty.exe`. *(Jika muncul peringatan Windows SmartScreen karena build Nuitka belum di-code-sign, klik **More info** -> **Run anyway**.)*
4. Hubungkan controller:
   - **ZhiXu / KeyLinker:** via **Kabel USB-C atau Dongle 2.4GHz** untuk mengetes input, dan pastikan **Bluetooth PC menyala** agar Padn1ty dapat membaca & menulis konfigurasi ke chip controller.
   - **Sony DualShock 4:** via **Kabel USB atau Bluetooth Windows**. Untuk game non-Steam yang membutuhkan XInput, pasang driver opsional [ViGEmBus](https://github.com/nefarius/ViGEmBus/releases) lalu aktifkan **Virtual Xbox 360** di Padn1ty.

### Apa yang Baru di v1.1.0
- **Auto-Detect Controller di Layar Awal:** otomatis mendeteksi controller **KeyLinker / XInput** maupun **DualShock 4** yang terhubung secara real-time tanpa refresh manual.
- **Dukungan Penuh Sony DualShock 4 (USB & Bluetooth):**
  - **Virtual Xbox 360 Bridge (ViGEmBus):** main game non-Steam otomatis terbaca sebagai XInput, lengkap dengan toggle visualisasi `Output Xbox | Fisik DS4 | Keduanya`.
  - **Kalibrasi Terpandu:** kalibrasi stik (5x putar) & trigger L2/R2 (3x tarik) yang langsung diterapkan ke output Virtual Xbox 360.
  - **Touchpad Mouse Laptop & Gyroscope 6-Axis:** geser kursor 1 jari, ketuk klik kiri, scroll & klik kanan 2 jari, plus Gyroscope (Mouse Aim / Stik Kanan) dengan kalibrasi drift 2 detik.
  - **RGB Lightbar & Getaran:** warna statis, mode level baterai, kedip baterai lemah, auto-resync warna setelah sleep/wake, tombol cepat **Getar 1 dtk & Getar Terus** di `Tes Controller`, dan rumble passthrough dari game.
  - **Shortcut `<Tombol> + PS` & Tab Panduan DS4:** `Touchpad + PS` (toggle Touchpad Mouse), `L1 / R1 + PS` (ganti profil DS4), `Options + PS` (toggle Gyroscope), serta Auto-Switch Profil per game (Beta).
- **Setara UI & Fitur (KeyLinker vs DualShock 4):**
  - Toggle **`Sederhana | Lanjutan`** seragam di seluruh tab konfigurasi (`Stik & Trigger`, `Lightbar & Getaran`, dan `Tombol & Makro`).
  - Auto-swap otomatis saat tombol remap bentrok, monitor output langsung, 4 slot makro software, tombol `Hapus Mapping`, `Hapus Makro`, dan `Reset Semua Default`.
  - Kartu **Perangkat DualShock 4** simetris di `Setelan`, teks dinamis di `Profil`, ukuran jendela awal rapi di tengah layar (DPI-aware), dan terjemahan ID/EN lengkap (`721` key).
- **System Tray & Single-Instance:** pilihan **Perkecil ke System Tray** saat menutup aplikasi (Virtual Xbox 360 tetap aktif di background), dan membuka ulang lewat shortcut akan langsung memunculkan jendela yang sama.

### Daftar Controller yang Kompatibel
- **Teruji Langsung di Hardware:** **Gamen Ziro (GW1135, firmware v1.33)** dan **Sony DualShock 4 v1 (`CUH-ZCT1`, `054C:05C4`)** via USB & Bluetooth.
- **DualShock 4 Original & OEM/ODM (`VID 054C`):**

| Kategori | Model / ID HID | Status & Catatan |
| :--- | :--- | :--- |
| **Original Sony (v1)** | DualShock 4 `CUH-ZCT1` (`054C:05C4`) | **Teruji langsung di hardware** (USB & Bluetooth) |
| **Original Sony (v2)** | DualShock 4 v2 `CUH-ZCT2` (`054C:09CC`) | **Didukung protokol** (HID DS4 standar, belum diuji langsung di hardware) |
| **Adapter Resmi** | Sony DS4 USB Wireless Adapter (`054C:0BA0`) | **Didukung protokol** (HID DS4 standar, belum diuji langsung di hardware) |
| **OEM / ODM / Pihak Ketiga** | Clone DS4 yang terbaca `054C:05C4` atau `054C:09CC` | **Kompatibel bersyarat** jika memakai format report DS4 standar (akurasi touchpad, gyro, lightbar, dan baterai bergantung firmware) |
| **Belum Didukung** | DualSense PS5 (`054C:0CE6`), DualSense Edge (`054C:0DF2`), DualShock 3, controller PS4 VID/PID non-Sony (mis. Hori, Nacon, Razer, Scuf) | Belum didukung saat ini |
- **Didukung (Protokol BLE ZhiXu / KeyLinker & KeyLinker 2.0):**
  - **Fantech:** Zenith Pro (WGP18), EOS Pro II S (WGP15V2S), Nova (WGP14 Gen 1)
  - **Machenike:** G1, G1 Pro, G3 V2 / Pro, G5 Pro Max / Max SE, G5 Pro V2, G6 Pro
  - **EasySMX:** X15, X20, X20 Pro, D05, S10, S10 Lite
  - **AOLION:** K10, K20 / Pro / TMR, K30 TMR, Hitabt S30, N35, AL-N10, AL-NS2286H
  - **Merek Lokal & Global Lainnya:** JETE-X JSX1, Rexus Gladius GX200 *(khusus versi Bluetooth)*, NYK Nemesis Cronus GPX900 & Deimos GP800 *(klaim ritel)*, Thunderobot (G45 Pro, G50/S/Ultra, G60, G70, G80), abxylute (One, C5P, C6, M4, S8, S9, N6), NYXI (Wizard / 2, Hyperion 2 / 3, Master P1, Flexi, Warrior), LinYuvo (KS42, KS54, KS62), QRD (Stellar T5, Junior E5), IINE (Micro L1006, B53, Retro Pocket), JYS Pro Controller Mini, EvoFox (Elite X2 Pro, One X, Deck 2), Data Frog S80 Pro *(varian baru)*.
- **Tidak Kompatibel (Meski Mirip/Satu Merek):** Manba One V2 (pakai layar LCD bawaan), GOOJODOQ GS005, PeriphX PX808, EasySMX D10 / X10 / X05 / M05 / M15, Ajazz GP100, Fantech Shooter III (WGP13S) / EOS Pro Gen 1 (WGP15) / Nova Pro (WGP14V2) / Nova II (WGP16), Rexus Asta GX150 / GX300 / GX400 / Daxa, Gamen GP100, serta ekosistem GameSir / Flydigi / 8BitDo / Mobapad / BSP / ShanWan.

Punya laporan kecocokan controller lain? [Kirim Laporan Kompatibilitas](https://github.com/aVan1ty/Padn1ty/issues/new?template=controller_compatibility.yml).

---

## Disclaimer & License

- **Independent Third-Party Tool:** Padn1ty is not affiliated with, endorsed by, or sponsored by ZhiXu, KeyLinker, or any hardware brand.
- **License:** Free and open-source software licensed under the [GNU General Public License v3.0 (GPLv3)](./LICENSE). You are free to use, study, modify, and redistribute this software under the terms of the GPLv3; any modified or derivative distributions must also remain open-source under GPLv3.
