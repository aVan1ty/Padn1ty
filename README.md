# Padn1ty

**Precision Windows Desktop Calibration & Configuration Utility for ZhiXu / KeyLinker Chip Gamepads**

[Quick Start](#quick-start--installation-windows-1011-64-bit) | [Screenshots](#screenshots) | [Compatible Gamepads](#compatible-hardware) | [Build from Source](#run-or-build-from-source) | [Bahasa Indonesia](#bahasa-indonesia) | [Download Latest Release](https://github.com/aVan1ty/Padn1ty/releases/latest) | [Report a Bug](https://github.com/aVan1ty/Padn1ty/issues/new?template=bug_report.yml)

---

## Quick Start & Installation (Windows 10/11 64-bit)

1. Download `Padn1ty-v1.0.0-win64-portable.zip` from [GitHub Releases](https://github.com/aVan1ty/Padn1ty/releases/latest).
2. Extract the `.zip` archive to any folder (no installer required).
3. Run `Padn1ty.exe`. *(If Windows SmartScreen appears because the indie Nuitka build is unsigned, click **More info** -> **Run anyway**.)*
4. Connect your controller to Windows via **USB-C cable or 2.4GHz dongle** for XInput testing, and keep **PC Bluetooth turned ON** so Padn1ty can read and write settings to the controller chip.

### Verification & VirusTotal

- **SHA-256 (ZIP, v1.0.0):** `676D9550609C099C82BCA7A6937F032D115CCAEA11676DF251394194045C46C1`
- **VirusTotal (ZIP - 0/66 clean):** https://www.virustotal.com/gui/file/676d9550609c099c82bca7a6937f032d115ccaea11676df251394194045c46c1
- **VirusTotal (EXE - 0/68 clean):** https://www.virustotal.com/gui/file/bf52771292d46cf33ea53d7913337a59f6d8b286dd48b1d614aa0d7944159229

## Why Padn1ty?

Many budget and mid-range gamepads powered by **ZhiXu / KeyLinker** chips ship with **inaccurate analog stick circularity (often below 99%, asymmetric directional reach, or uneven diagonal range)** and **uncalibrated LT/RT triggers**, while the official mobile companion app is clunky for fine precision tuning.

**Padn1ty** is an independent Windows desktop tool built to fix that:
- **Stick Accuracy (99-100% Circularity):** Guided 5-turn stick auto-calibration computes balanced inner deadzones, outer reach scaling, and response curves so your sticks reach full 99-100% circularity without clipping.
- **Smart Optimal Outer Lock:** Recalibrating an already-tuned 99-100% controller automatically preserves optimal outer boundaries instead of degrading them.
- **Dedicated Trigger Calibration (LT/RT):** Separate guided 3-pull calibration for Left & Right analog triggers.

## Screenshots

### Before vs After Auto-Calibration (Gamen Ziro GW1135)

**Before Calibration** (Left Stick: 2.5% error, Right Stick: 7.0% error / 91-94% reach):
![Before Calibration](./assets/before-calibration.png)

**After Padn1ty Auto-Calibration** (Both Sticks: 0.0% error, 100% reach on all axes):
![After Calibration](./assets/after-calibration.png)

### Controller Test (Dark Mode)
![Controller Test Dark Mode](./assets/controller-test-dark.png)

<details>
<summary><strong>More Screenshots (Light Mode, Presets, Buttons &amp; Macros)</strong></summary>

#### Controller Test (Light Mode)
![Controller Test Light Mode](./assets/controller-test-light.png)

#### Sticks & Triggers (Simple Presets)
![Sticks and Triggers Presets](./assets/sticks-triggers-presets.png)

#### Buttons & Macros
![Buttons and Macros](./assets/buttons-macros.png)

</details>

## Key Features

- **Live XInput Monitor & Tester:**
  - Real-time Left & Right stick radial plots, per-direction reach (`Left / Right / Up / Down`), circularity error %, and resting jitter.
  - Interactive Xbox-style SVG gamepad layout with 3-state button verification (*Untested / Holding / Tested*) and live analog LT/RT meters.
  - **Vibration Test:** 1-second pulse or continuous rumble toggle.
- **Simple (Preset) & Advance Controller Tuning:**
  - **Stick & Trigger Curves:** Choose one-click presets (*Balanced*, *FPS Precision*, *Responsive*, *Anti-Drift Safe*, *Hair Trigger*) or switch to **Advance** mode for full deadzone, 2-point curve, invert X/Y, and swap control.
  - **Vibration & Auto-Sleep:** Independent left/right motor strength and auto-sleep timer (`1-30 min` or `Never`).
  - **Button Remapping & Macros:** Switch between popular layouts (*Xbox Standard*, *Nintendo Switch Style*, *FPS Bumper Jump*) or customize individual buttons and macro sequences (shown dynamically based on controller capabilities).
- **Profiles & Automatic Safety Backups:**
  - Save, load, import, and export JSON profiles locally (`%APPDATA%\Padn1ty`).
  - Automatic read-before-write hardware snapshot backup per controller MAC address and read-back verification after every write.
  - Hardware safety guardrails strictly block OTA/bootloader commands.
- **100% Offline & Polished UI:**
  - Runs completely offline after download (no telemetry, no background internet calls; update checks only run when you click **Check for Updates**).
  - Dark Obsidian & Light modes, plus full **English / Bahasa Indonesia** language toggle.

## Compatible Hardware

### Verified Directly on Hardware
- **Gamen Ziro (GW1135, firmware v1.33)** (Tested & verified end-to-end: read, stick/trigger calibration, curves, vibration/sleep, remap/macros, backup/restore)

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

**Utilitas Desktop Windows untuk Kalibrasi Presisi & Konfigurasi Gamepad Chip ZhiXu / KeyLinker**

### Cara Pasang & Pakai
1. Unduh `Padn1ty-v1.0.0-win64-portable.zip` di halaman [GitHub Releases](https://github.com/aVan1ty/Padn1ty/releases/latest).
2. Ekstrak folder `.zip` ke lokasi mana saja di PC Windows 10/11 (64-bit), tanpa perlu instalasi.
3. Jalankan `Padn1ty.exe`. *(Jika muncul peringatan Windows SmartScreen karena build Nuitka belum di-code-sign, klik **More info** -> **Run anyway**.)*
4. Hubungkan controller ke PC via **Kabel USB-C atau Dongle 2.4GHz** untuk mengetes input, dan pastikan **Bluetooth PC menyala** agar Padn1ty dapat membaca & menulis konfigurasi ke chip controller. *(Tips Performa: untuk game kompetitif seperti FPS, mode kabel USB-C memberikan latensi analog stik paling rendah dibanding dongle 2.4GHz pada controller 1000Hz berbasis ZhiXu/KeyLinker.)*

### Masalah yang Diselesaikan Padn1ty
Banyak gamepad berbasis chip **ZhiXu / KeyLinker** memiliki **circularity stik bawaan di bawah 99%** (jangkauan arah tidak merata atau tidak tembus 100%) serta **trigger LT/RT yang kurang akurat**, sementara aplikasi HP bawaannya sulit digunakan untuk penyetelan presisi.

**Padn1ty** hadir di Windows untuk:
- Mengkalibrasi **stik analog** secara terpandu hingga mencapai **circularity 99-100%**, lengkap dengan **Smart Optimal Outer Lock** agar kalibrasi ulang tidak merusak setelan stik yang sudah optimal.
- Mengkalibrasi **trigger LT & RT** secara terpisah dan akurat.
- Menguji semua tombol dalam visualisasi bentuk gamepad, circularity, jitter, dan **tes getar** (1 detik & terus-menerus).
- Mengatur **Kurva Stik & Trigger**, **Getaran & Auto-Sleep**, serta **Remap Tombol & Makro** lewat **Mode Sederhana (Preset)** maupun **Mode Lanjutan**.
- Menyimpan **Profil & Backup Otomatis** sebelum setiap penulisan ke chip controller, serta **100% offline** dengan pilihan tema **Gelap / Terang** dan bahasa **Indonesia / English**.

### Daftar Gamepad yang Kompatibel
- **Teruji Langsung di Hardware:** **Gamen Ziro (GW1135, firmware v1.33)**.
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
