/* Padn1ty - Lossless ID <-> EN Translation Engine */
(() => {
  "use strict";

  const ID_TO_EN = {
    // Shell & Sidebar
    "TES": "TEST",
    "TES & KALIBRASI": "TEST & CALIBRATION",
    "ATUR CONTROLLER": "CONTROLLER SETUP",
    "SISTEM": "SYSTEM",
    "Tes Controller": "Controller Test",
    "Stik & Trigger": "Sticks & Triggers",
    "Getaran & Tidur": "Vibration & Sleep",
    "Tombol & Makro": "Buttons & Macros",
    "Profil": "Profiles",
    "Setelan": "Settings",
    "Controller Aktif": "Active Controller",
    "Ciutkan sidebar": "Collapse sidebar",
    "Konfirmasi": "Confirm",
    "Batal": "Cancel",
    "Lanjutkan": "Continue",
    "Menyimpan ke Controller...": "Saving to Controller...",
    "Mohon tunggu, sedang menulis dan memverifikasi setelan.": "Please wait, writing and verifying settings.",

    // View 1: Tes & Kalibrasi Controller
    "Tes & Kalibrasi Controller": "Controller Test & Calibration",
    "Gerakkan stik, tarik trigger, atau tekan tombol untuk mengetes semua input.": "Move sticks, pull triggers, or press buttons to test all inputs.",
    "Kalibrasi Stik": "Stick Calibration",
    "Kalibrasi Trigger": "Trigger Calibration",
    "Stik Kiri": "Left Stick",
    "Stik Kanan": "Right Stick",
    "Jangkauan radial & kestabilan titik pusat": "Radial reach & center stability",
    "Terpusat": "Centered",
    "Bergerak": "Moving",
    "Belum aktif": "Inactive",
    "Koordinat XY": "XY Coordinates",
    "Resting Jitter": "Resting Jitter",
    "Kiri": "Left",
    "Kanan": "Right",
    "Atas": "Up",
    "Bawah": "Down",
    "Trigger & Tombol": "Triggers & Buttons",
    "Belum dites": "Untested",
    "Sedang ditekan": "Pressed",
    "Sudah teruji": "Tested",
    "LT (Trigger Kiri)": "LT (Left Trigger)",
    "RT (Trigger Kanan)": "RT (Right Trigger)",
    "Tidak ada": "None",
    "Input controller belum terdeteksi": "Controller input not detected",
    "Hubungkan controller lewat USB, dongle 2.4G, atau Bluetooth untuk mulai mengetes.": "Connect your controller via USB, 2.4G dongle, or Bluetooth to start testing.",

    // View 2 & 3: Kalibrasi Stik & Trigger
    "Kalibrasi Stik Otomatis": "Automatic Stick Calibration",
    "Kalibrasi Trigger (LT & RT)": "Trigger Calibration (LT & RT)",
    "1. Persiapan": "1. Preparation",
    "2. Diam": "2. Rest",
    "3. Stik Kiri 5x": "3. Left Stick 5x",
    "4. Stik Kanan 5x": "4. Right Stick 5x",
    "5. Selesai": "5. Done",
    "2. Lepas Trigger": "2. Release Triggers",
    "3. Tarik LT 3x": "3. Pull LT 3x",
    "4. Tarik RT 3x": "4. Pull RT 3x",
    "Alur Kalibrasi": "Calibration Flow",
    "Status Koneksi": "Connection Status",
    "Koneksi Controller": "Controller Connection",
    "Bluetooth PC (Untuk Menyimpan)": "PC Bluetooth (For Saving)",
    "Belum Terdeteksi": "Not Detected",
    "Terhubung": "Connected",
    "Terhubung via Bluetooth": "Connected via Bluetooth",
    "Terhubung via USB / 2.4G": "Connected via USB / 2.4G",
    "Aktif": "On",
    "Mati": "Off",
    "Tidak Didukung": "Unsupported",
    "Mengecek...": "Checking...",
    "Input controller sudah terbaca dan siap dikalibrasi.": "Controller input is detected and ready for calibration.",
    "Hubungkan controller ke PC via kabel USB, dongle 2.4G, atau Bluetooth.": "Connect your controller to the PC via USB cable, 2.4G dongle, or Bluetooth.",
    "Bluetooth PC aktif. Hasil kalibrasi siap disimpan ke memori controller di langkah akhir.": "PC Bluetooth is active. Calibration results are ready to save to the controller in the final step.",
    "Bluetooth PC sedang mati. Nyalakan Bluetooth di Windows agar hasil kalibrasi bisa disimpan ke controller.": "PC Bluetooth is off. Turn on Bluetooth in Windows so calibration results can be saved to the controller.",
    "Adapter Bluetooth tidak ditemukan di PC ini. Pengukuran tetap bisa dilakukan, tapi belum bisa disimpan ke controller.": "Bluetooth adapter not found on this PC. Measurement still works, but results cannot be saved to the controller yet.",
    "Mengecek status Bluetooth PC untuk menyimpan hasil kalibrasi...": "Checking PC Bluetooth status for saving calibration results...",
    "Diamkan Stik (2.5 Detik)": "Rest Sticks (2.5 Seconds)",
    "Lepaskan kedua stik di posisi tengah agar aplikasi mengukur titik nol dan drift bawaan.": "Release both sticks at center so the app can measure the zero point and resting drift.",
    "Putar Penuh 5x (Kiri lalu Kanan)": "Rotate Full 5x (Left then Right)",
    "Putar Stik Kiri 5 putaran penuh menyentuh tepi lingkaran, lalu otomatis lanjut Stik Kanan 5 putaran penuh.": "Rotate the Left Stick 5 full turns touching the outer rim, then automatically continue to the Right Stick 5 full turns.",
    "Tinjau & Terapkan": "Review & Apply",
    "Aplikasi menghitung deadzone dan kurva paling seimbang, lalu menyimpan dan memverifikasinya ke memori controller.": "The app calculates the best balanced deadzone and curve, then saves and verifies it in controller memory.",
    "Lepas Kedua Trigger (2 Detik)": "Release Both Triggers (2 Seconds)",
    "Jangan sentuh LT maupun RT agar aplikasi mengukur titik lepas (0%) secara akurat.": "Do not touch LT or RT so the app can accurately measure the resting point (0%).",
    "Tarik Penuh 3x (LT lalu RT)": "Full Pull 3x (LT then RT)",
    "Tarik trigger kiri (LT) sampai mentok dan lepas 3 kali, lalu otomatis lanjut trigger kanan (RT) 3 kali.": "Pull the left trigger (LT) all the way and release 3 times, then automatically continue to the right trigger (RT) 3 times.",
    "Aplikasi menghitung deadzone bawah dan batas puncak trigger, lalu menyimpan dan memverifikasinya ke memori controller.": "The app calculates the lower deadzone and peak limit, then saves and verifies it in controller memory.",
    "Persiapan Kalibrasi Stik": "Stick Calibration Preparation",
    "Persiapan Kalibrasi Trigger": "Trigger Calibration Preparation",
    "Baca ringkasan langkah di bawah dan pastikan controller sudah terhubung sebelum memulai.": "Review the steps below and ensure your controller is connected before starting.",
    "Pastikan controller sudah terhubung ke PC, lalu klik Saya Siap, Lanjutkan.": "Make sure your controller is connected to the PC, then click I am Ready, Continue.",
    "Saya Siap, Lanjutkan": "I am Ready, Continue",
    "Controller Siap": "Controller Ready",
    "Menunggu Controller": "Waiting for Controller",
    "Siap Mulai": "Ready to Start",
    "Sedang Mengukur...": "Measuring...",
    "Jangan disentuh": "Do not touch",
    "Diamkan Kedua Stik (2.5 Detik)": "Rest Both Sticks (2.5 Seconds)",
    "Lepaskan kedua stik di posisi tengah dan jangan sentuh tombol apa pun. Setelah Anda klik Mulai Langkah Ini, hitung mundur 2.5 detik akan langsung berjalan.": "Release both sticks at center and do not touch any buttons. After you click Start This Step, the 2.5 second countdown begins.",
    "Jangan Sentuh Kedua Stik!": "Do Not Touch Either Stick!",
    "Sedang mengukur titik tengah alami dan kestabilan stik. Tunggu sampai hitungan selesai.": "Measuring natural center point and stick stability. Wait until the countdown finishes.",
    "Lepas Kedua Trigger (2.0 Detik)": "Release Both Triggers (2.0 Seconds)",
    "Lepaskan jari dari LT dan RT. Setelah Anda klik Mulai Langkah Ini, hitung mundur 2.0 detik akan langsung berjalan.": "Take your fingers off LT and RT. After you click Start This Step, the 2.0 second countdown begins.",
    "Jangan Sentuh LT & RT!": "Do Not Touch LT & RT!",
    "Sedang mengukur titik istirahat (0%) agar trigger tidak mudah terpencet sendiri. Tunggu sampai hitungan selesai.": "Measuring resting point (0%) so triggers do not self-actuate. Wait until the countdown finishes.",
    "Diamkan Kedua Stik Selama 2.5 Detik": "Rest Both Sticks for 2.5 Seconds",
    "Aplikasi akan mengukur titik tengah alami dan getaran halus (drift) saat stik tidak disentuh.": "The app will measure the natural center point and resting jitter (drift) while untouched.",
    "Lepaskan kedua stik dan jangan sentuh tombol apa pun.": "Release both sticks and do not touch any buttons.",
    "Letakkan controller di permukaan datar atau pegang santai tanpa menyentuh stik.": "Place the controller on a flat surface or hold it loosely without touching the sticks.",
    "Klik Mulai Langkah Ini jika sudah siap, lalu tunggu 2.5 detik.": "Click Start This Step when ready, then wait 2.5 seconds.",
    "Lepaskan kedua stik di tengah, lalu klik Mulai Langkah Ini saat siap.": "Release both sticks at center, then click Start This Step when ready.",
    "Mulai Langkah Ini": "Start This Step",
    "Putar Stik Kiri 5x, Lalu Stik Kanan 5x": "Rotate Left Stick 5x, Then Right Stick 5x",
    "Aplikasi akan merekam jangkauan penuh kedua stik secara berurutan tanpa jeda.": "The app will record the full range of both sticks sequentially without pause.",
    "Setelah klik Mulai Langkah Ini, dorong Stik Kiri sampai mentok pinggir dan putar penuh 5 kali.": "After clicking Start This Step, push the Left Stick to the outer rim and rotate 5 full turns.",
    "Begitu Stik Kiri selesai 5 putaran, otomatis lanjut ke Stik Kanan 5 putaran penuh.": "Once the Left Stick completes 5 turns, it automatically continues to the Right Stick 5 full turns.",
    "Putar perlahan dan stabil mengikuti seluruh tepi lingkaran luar.": "Rotate smoothly and steadily along the entire outer circle rim.",
    "Klik Mulai Langkah Ini, lalu putar Stik Kiri 5x dan langsung lanjut Stik Kanan 5x.": "Click Start This Step, then rotate Left Stick 5x and immediately continue Right Stick 5x.",
    "Lepas Kedua Trigger Selama 2 Detik": "Release Both Triggers for 2 Seconds",
    "Aplikasi akan mengukur posisi istirahat (0%) agar trigger tidak mudah terpencet sendiri.": "The app will measure the resting position (0%) so triggers do not self-actuate.",
    "Lepaskan jari dari trigger kiri (LT) dan kanan (RT).": "Take your fingers off the left (LT) and right (RT) triggers.",
    "Pastikan tidak ada benda yang menekan kedua trigger.": "Make sure nothing is pressing either trigger.",
    "Klik Mulai Langkah Ini jika sudah siap, lalu tunggu 2 detik.": "Click Start This Step when ready, then wait 2 seconds.",
    "Lepaskan LT & RT sepenuhnya, lalu klik Mulai Langkah Ini saat siap.": "Fully release LT & RT, then click Start This Step when ready.",
    "Tarik Penuh LT 3x, Lalu RT 3x": "Full Pull LT 3x, Then RT 3x",
    "Aplikasi akan merekam tarikan penuh kedua trigger secara berurutan tanpa jeda.": "The app will record full pulls of both triggers sequentially without pause.",
    "Setelah klik Mulai Langkah Ini, tarik LT sampai mentok lalu lepas penuh sebanyak 3 kali.": "After clicking Start This Step, pull LT all the way and fully release 3 times.",
    "Begitu LT selesai 3 kali, langsung lanjut tarik RT sampai mentok lalu lepas penuh 3 kali.": "Once LT finishes 3 pulls, immediately pull RT all the way and fully release 3 times.",
    "Tarik dengan tekanan penuh dan lepas sampai benar-benar kembali ke posisi awal.": "Pull all the way and release completely back to the resting position.",
    "Klik Mulai Langkah Ini, lalu tarik LT penuh 3x dan langsung lanjut RT 3x.": "Click Start This Step, then pull LT 3x and immediately continue RT 3x.",
    "Pratinjau langsung": "Live preview",
    "Mengukur Titik Tengah...": "Measuring Center Point...",
    "Jangan sentuh kedua stik.": "Do not touch either stick.",
    "Jangan menyentuh stik selama pengukuran titik tengah berlangsung.": "Do not touch the sticks while measuring the center point.",
    "Mengukur...": "Measuring...",
    "Sedang mengukur kestabilan titik tengah": "Measuring center stability",
    "Putar Stik Kiri Penuh (5 Putaran)": "Rotate Left Stick Full (5 Turns)",
    "Dorong sampai pinggir dan putar penuh 5x. Setelah selesai, otomatis lanjut ke Stik Kanan.": "Push to the rim and rotate 5x. Once done, it automatically continues to the Right Stick.",
    "Dorong Stik Kiri sampai mentok tepi lingkaran dan putar penuh 5 kali.": "Push the Left Stick to the outer rim and rotate 5 full turns.",
    "Menunggu 5 Putaran...": "Waiting for 5 Turns...",
    "Sedang merekam jangkauan penuh": "Recording full range",
    "Sekarang Putar Stik Kanan Penuh (5 Putaran)": "Now Rotate Right Stick Full (5 Turns)",
    "Stik Kiri selesai. Langsung dorong Stik Kanan sampai pinggir dan putar penuh 5x.": "Left Stick done. Immediately push the Right Stick to the rim and rotate 5 full turns.",
    "Stik Kiri selesai. Langsung putar Stik Kanan sampai mentok tepi lingkaran 5 kali.": "Left Stick done. Immediately rotate the Right Stick to the outer rim 5 times.",
    "Pengukuran stik kiri selesai": "Left stick measurement done",
    "Kalibrasi Stik Selesai": "Stick Calibration Complete",
    "Hasil pengukuran siap diterapkan ke controller Anda.": "Measurement results are ready to apply to your controller.",
    "Periksa hasil kalibrasi di atas, lalu klik Terapkan ke Controller untuk menyimpan.": "Review the calibration results above, then click Apply to Controller to save.",
    "Terapkan ke Controller": "Apply to Controller",
    "Mengukur Titik Istirahat...": "Measuring Resting Point...",
    "Jangan sentuh LT dan RT.": "Do not touch LT or RT.",
    "Jangan menyentuh LT maupun RT selama pengukuran titik lepas.": "Do not touch LT or RT while measuring the release point.",
    "Mengukur titik lepas LT": "Measuring LT release point",
    "Mengukur titik lepas RT": "Measuring RT release point",
    "Tarik Penuh LT & Lepas (3 Kali)": "Pull LT Full & Release (3 Times)",
    "Tarik sampai 100% lalu lepas penuh 3x. Setelah selesai, otomatis lanjut ke RT.": "Pull to 100% then fully release 3x. Once done, it automatically continues to RT.",
    "Tarik trigger kiri (LT) sampai mentok lalu lepas penuh sebanyak 3 kali.": "Pull the left trigger (LT) all the way and fully release 3 times.",
    "Menunggu 3 Tarikan...": "Waiting for 3 Pulls...",
    "Mengukur titik lepas (0%) dan tarikan penuh (100%)": "Measuring release point (0%) and full pull (100%)",
    "Sekarang Tarik Penuh RT & Lepas (3 Kali)": "Now Pull RT Full & Release (3 Times)",
    "LT selesai. Langsung tarik trigger kanan (RT) sampai 100% lalu lepas penuh 3x.": "LT done. Immediately pull the right trigger (RT) to 100% and fully release 3x.",
    "LT selesai. Langsung tarik trigger kanan (RT) sampai mentok lalu lepas penuh 3 kali.": "LT done. Immediately pull the right trigger (RT) all the way and fully release 3 times.",
    "Pengukuran LT selesai": "LT measurement done",
    "Kalibrasi Trigger Selesai": "Trigger Calibration Complete",
    "Hasil pengukuran LT & RT siap diterapkan ke controller.": "LT & RT measurement results are ready to apply to your controller.",
    "Periksa hasil kalibrasi trigger di atas, lalu klik Terapkan ke Controller.": "Review the trigger calibration results above, then click Apply to Controller.",
    "Posisi Saat Ini": "Current Position",
    "Progres Putaran": "Rotation Progress",
    "Jangkauan": "Reach",
    "Kedalaman Tarikan": "Pull Depth",
    "Penanda Puncak": "Peak Marker",
    "Siklus Terdeteksi": "Detected Cycles",
    "Deadzone Dalam": "Inner Deadzone",
    "Batas Luar": "Outer Limit",
    "Tarikan Maks": "Max Pull",
    "Trigger Kiri (LT)": "Left Trigger (LT)",
    "Trigger Kanan (RT)": "Right Trigger (RT)",
    "LT - Trigger Kiri": "LT - Left Trigger",
    "RT - Trigger Kanan": "RT - Right Trigger",
    "Siap": "Ready",
    "Menunggu": "Waiting",
    "Selesai": "Done",

    // View 4: Stik & Trigger
    "Trigger LT": "LT Trigger",
    "Trigger RT": "RT Trigger",
    "Simpan ke Controller": "Save to Controller",
    "Geser dua titik kontrol teal untuk membentuk respons input terhadap output.": "Drag the two teal control points to shape input-to-output response.",
    "Input Stik (%)": "Stick Input (%)",
    "Preset Kurva:": "Curve Presets:",
    "Presisi": "Precision",
    "Cepat": "Fast",
    "Batas & Zona Mati": "Limits & Deadzone",
    "Mengabaikan gerakan kecil saat stik diam agar tidak drift.": "Ignores tiny movement at rest to prevent drift.",
    "Menentukan jarak dorong stik untuk mencapai input penuh 100%.": "Sets how far the stick is pushed to reach 100% output.",
    "Orientasi Sumbu": "Axis Orientation",
    "Balik Sumbu X": "Invert X Axis",
    "Membalik arah gerak kiri dan kanan.": "Reverses left and right movement.",
    "Balik Sumbu Y": "Invert Y Axis",
    "Membalik arah gerak atas dan bawah.": "Reverses up and down movement.",
    "Tukar Stik Kiri/Kanan": "Swap Left/Right Sticks",
    "Menukar seluruh fungsi stik kiri dan stik kanan.": "Swaps all left and right stick functions.",

    // View 5: Getaran & Tidur
    "Atur kekuatan motor getar kiri dan kanan serta waktu tidur otomatis untuk menghemat baterai.": "Adjust left and right rumble motor strength and auto-sleep timer to save battery.",
    "Kekuatan Getaran": "Vibration Strength",
    "Sesuaikan intensitas motor getar pada grip kiri dan kanan": "Adjust vibration intensity on left and right grips",
    "Motor Kiri (Getaran Berat)": "Left Motor (Heavy Rumble)",
    "Memberikan getaran rendah yang terasa mantap saat ledakan atau benturan.": "Delivers strong low-frequency rumble for explosions and impacts.",
    "Motor Kanan (Getaran Halus)": "Right Motor (Fine Rumble)",
    "Memberikan getaran cepat dan halus untuk detail tekstur atau langkah kaki.": "Delivers fast, crisp vibration for surface textures or footsteps.",
    "Kirim denyut singkat ke kedua motor untuk merasakan setelan saat ini.": "Send a short pulse to both motors to test current settings.",
    "Tes Getar": "Test Rumble",
    "Tidur Otomatis (Auto-Sleep)": "Auto-Sleep",
    "Matikan daya otomatis saat controller tidak digunakan": "Automatically power off when the controller is idle",
    "Aktifkan Tidur Otomatis": "Enable Auto-Sleep",
    "Durasi Sebelum Tidur": "Sleep Timeout",
    "Tidak Pernah": "Never",
    "Controller akan masuk mode tidur secara otomatis jika tidak ada tombol atau stik yang disentuh selama durasi pilihan Anda. Tekan tombol Home untuk menyalakan kembali.": "The controller enters sleep mode automatically if no button or stick is touched for your chosen duration. Press Home to wake it up.",

    // View 6: Tombol & Makro
    "Ubah Tombol": "Remap Buttons",
    "Makro": "Macros",
    "Reset Default": "Reset Default",
    "Tombol Aksi & Bahu": "Action & Shoulder Buttons",
    "Output Baru": "New Output",
    "Arah D-Pad & Sistem": "D-Pad & System",
    "Nonaktif": "Disabled",
    "Susun urutan tombol dan jeda waktu (ms) yang dijalankan saat tombol pemicu ditekan.": "Arrange button sequences and delays (ms) executed when the trigger button is pressed.",
    "Belum ada langkah makro.": "No macro steps yet.",
    "Simpan Makro": "Save Macro",
    "Tambah Langkah": "Add Step",
    "Hapus Semua": "Clear All",
    "Hapus": "Delete",

    // View 7: Profil
    "Profil & Cadangan": "Profiles & Backups",
    "Simpan konfigurasi controller sebagai profil siap pakai, atau pulihkan cadangan otomatis sebelum perubahan.": "Save controller settings as ready-to-use profiles, or restore automatic pre-write backups.",
    "Simpan Pengaturan Saat Ini": "Save Current Settings",
    "Beri nama profil untuk menyimpan setelan stik, trigger, tombol, dan getaran.": "Name this profile to save stick, trigger, button, and vibration settings.",
    "Nama profil baru": "New profile name",
    "Simpan Profil": "Save Profile",
    "Profil Tersimpan": "Saved Profiles",
    "Impor JSON": "Import JSON",
    "Terapkan": "Apply",
    "Ekspor": "Export",
    "Cadangan Otomatis": "Automatic Backups",
    "Dibuat otomatis setiap kali Anda menyimpan perubahan ke controller.": "Created automatically every time you write changes to the controller.",
    "Pulihkan": "Restore",
    "Reset Pabrik Controller": "Factory Reset Controller",
    "Mengembalikan seluruh setelan stik, trigger, tombol, dan getaran di memori controller ke bawaan pabrik.": "Restores all stick, trigger, button, and vibration settings in controller memory to factory defaults.",
    "Reset Pabrik": "Factory Reset",
    "Belum ada profil tersimpan.": "No saved profiles yet.",
    "Belum ada cadangan otomatis.": "No automatic backups yet.",

    // View 8: Setelan
    "Setelan & Perangkat": "Settings & Devices",
    "Kelola koneksi controller yang terdeteksi, informasi perangkat keras, dan preferensi tampilan aplikasi.": "Manage detected controller connections, hardware info, and app display preferences.",
    "Perangkat Controller": "Controller Devices",
    "Pilih controller aktif untuk tes dan kalibrasi.": "Select the active controller for testing and calibration.",
    "Cari Controller": "Scan Controllers",
    "Baca Setelan": "Read Settings",
    "Baca Perangkat": "Read Device",
    "Membaca...": "Reading...",
    "Informasi Perangkat Keras": "Hardware Information",
    "Mode": "Mode",
    "Preferensi Aplikasi": "App Preferences",
    "Pengaturan tampilan dan kenyamanan aplikasi di Windows.": "Display and usability preferences on Windows.",
    "Tema": "Theme",
    "Pilih tampilan gelap obsidian atau terang.": "Choose obsidian dark or light appearance.",
    "Gelap": "Dark",
    "Terang": "Light",
    "Bahasa": "Language",
    "Bahasa antarmuka Padn1ty.": "Padn1ty interface language.",
    "Kehalusan Tampilan": "Display Smoothness",
    "Laju pembaruan grafik stik dan trigger di layar.": "Refresh rate for stick and trigger graphics on screen.",
    'Belum ada perangkat dipindai. Klik "Cari Controller" untuk memulai.': 'No devices scanned yet. Click "Scan Controllers" to begin.',
    "Mencari controller...": "Scanning for controllers...",
    "Tidak ada controller KeyLinker terdeteksi.": "No KeyLinker controllers detected.",
    "Pilih & Baca": "Select & Read",
    "Terbaca": "Connected",

    // Loading modal & Toasts
    "Menerapkan Kalibrasi Stik...": "Applying Stick Calibration...",
    "Sedang menulis dan memverifikasi setelan ke memori controller. Mohon tunggu sebentar.": "Writing and verifying settings in controller memory. Please wait.",
    "Menerapkan Kalibrasi Trigger...": "Applying Trigger Calibration...",
    "Sedang menulis dan memverifikasi setelan trigger ke memori controller. Mohon tunggu sebentar.": "Writing and verifying trigger settings in controller memory. Please wait.",
    "Membaca Setelan Controller...": "Reading Controller Settings...",
    "Sedang menghubungkan dan membaca konfigurasi dari memori controller.": "Connecting and reading configuration from controller memory.",
    "Menyimpan Kurva ke Controller...": "Saving Curve to Controller...",
    "Sedang menulis dan memverifikasi kurva stik/trigger. Mohon tunggu sebentar.": "Writing and verifying stick/trigger curve. Please wait.",
    "Menyimpan Getaran & Tidur...": "Saving Vibration & Sleep...",
    "Sedang menulis setelan motor getar dan auto-sleep ke controller.": "Writing vibration and auto-sleep settings to controller.",
    "Menyimpan Pemetaan Tombol...": "Saving Button Remaps...",
    "Sedang menulis perubahan tombol ke memori controller.": "Writing button remaps to controller memory.",
    "Menyimpan Makro ke Controller...": "Saving Macro to Controller...",
    "Sedang menulis urutan makro ke memori controller.": "Writing macro sequence to controller memory.",
    "Menerapkan Profil ke Controller...": "Applying Profile to Controller...",
    "Sedang menulis seluruh setelan profil dan memverifikasi. Mohon tunggu sebentar.": "Writing all profile settings and verifying. Please wait.",
    "Mereset Controller ke Pabrik...": "Factory Resetting Controller...",
    "Sedang mengembalikan seluruh setelan memori controller ke bawaan pabrik.": "Restoring all controller memory settings to factory defaults.",
    "Ingin mengukur ulang sensor mentah dari awal?": "Want to re-measure the raw physical sensor from scratch?",
    "Kalibrasi dari Nol": "Calibrate from Zero",
    "Hubungkan controller ke PC terlebih dahulu.": "Connect the controller to your PC first.",
    "Nyalakan Bluetooth PC terlebih dahulu agar aplikasi bisa membaca dan menyimpan setelan controller.": "Turn on PC Bluetooth first so the app can read and save controller settings.",
    "Menyelaraskan data chip controller sebelum memulai kalibrasi.": "Syncing controller chip data before starting calibration.",
    "Gagal membaca controller. Pastikan Bluetooth PC menyala dan controller aktif.": "Failed to read controller. Make sure PC Bluetooth and the controller are on.",
    "Kalibrasi Stik dari Nol?": "Calibrate Sticks from Zero?",
    "Kalibrasi Trigger dari Nol?": "Calibrate Triggers from Zero?",
    "Aplikasi akan mengembalikan kurva stik ke standar 100% terlebih dahulu agar jangkauan fisik asli terbaca murni. Setelan sebelumnya dicadangkan otomatis.": "The app will reset the stick curve to 100% standard first so raw physical reach is measured cleanly. Previous settings are backed up automatically.",
    "Aplikasi akan mengembalikan kurva trigger ke standar 100% terlebih dahulu agar tarikan fisik asli terbaca murni. Setelan sebelumnya dicadangkan otomatis.": "The app will reset the trigger curve to 100% standard first so raw physical travel is measured cleanly. Previous settings are backed up automatically.",
    "Mereset Kurva ke Standar...": "Resetting Curve to Standard...",
    "Mengembalikan kurva ke 100% agar sensor fisik asli terbaca murni.": "Restoring curve to 100% so the raw physical sensor can be measured cleanly.",
    "Gagal mereset kurva ke standar.": "Failed to reset curve to standard.",
    "Kurva standar diterapkan. Silakan lanjutkan kalibrasi.": "Standard curve applied. Please continue calibration.",
    "Batas Luar Optimal": "Optimal Outer Limit",
    "Batas luar sudah bulat optimal dan dipertahankan. Hanya deadzone tengah yang diperbarui.": "Outer limit is already circularly optimal and preserved. Only center deadzone was updated.",
    "Batas luar trigger sudah optimal dan dipertahankan. Hanya deadzone bawah yang diperbarui.": "Trigger outer limit is already optimal and preserved. Only bottom deadzone was updated.",

    // Simple / Advance Mode & Presets
    "Mode konfigurasi": "Configuration mode",
    "Sederhana": "Simple",
    "Lanjutan": "Advance",
    "Preset Gaya Stik": "Stick Style Presets",
    "Pilih karakter respons stik kiri dan kanan tanpa perlu mengatur grafik kurva secara manual.": "Choose left and right stick response feel without manually editing curve graphs.",
    "Hasil kalibrasi batas luar stik tetap dipertahankan saat memilih preset.": "Your calibrated stick outer limit is preserved when choosing a preset.",
    "Seimbang / Standar": "Balanced / Standard",
    "Gerakan mulus 1:1, cocok untuk semua genre game.": "Smooth 1:1 response, suitable for all game genres.",
    "FPS / Bidik Presisi": "FPS / Precision Aim",
    "Lebih halus di gerakan kecil agar bidikan lebih stabil.": "Smoother small movements for steadier aiming.",
    "Responsif / Agresif": "Responsive / Aggressive",
    "Lebih cepat berakselerasi saat stik sedikit didorong.": "Accelerates faster with slight stick movement.",
    "Anti-Drift Aman": "Safe Anti-Drift",
    "Menambah deadzone tengah ke 10% untuk meredam stik goyang.": "Sets center deadzone to 10% to tame stick wobble.",
    "Preset Trigger (LT & RT)": "Trigger Presets (LT & RT)",
    "Atur sensitivitas tarikan trigger kiri dan kanan sesuai gaya bermain.": "Set left and right trigger pull sensitivity to match your playstyle.",
    "Standar / Balapan": "Standard / Racing",
    "Tarikan penuh bertahap, cocok untuk gas dan rem.": "Full gradual travel, ideal for throttle and brake.",
    "Hair Trigger / FPS": "Hair Trigger / FPS",
    "Sentuh sedikit langsung menembak penuh 100%.": "Light tap reaches 100% output immediately.",
    "Anti Salah Pencet": "Accidental Press Guard",
    "Butuh tarikan lebih dalam agar tidak mudah terpencet.": "Requires deeper pull to avoid accidental presses.",
    "Preset Kekuatan Getaran": "Vibration Strength Presets",
    "Pilih tingkat getaran motor kiri dan kanan dengan satu klik.": "Choose left and right motor vibration strength in one click.",
    "Tanpa getaran, baterai paling awet.": "No vibration, maximum battery life.",
    "Lembut": "Soft",
    "Getaran ringan dan nyaman.": "Light and comfortable vibration.",
    "Standar": "Standard",
    "Seimbang seperti bawaan konsol.": "Balanced like default console feel.",
    "Maksimal": "Maximum",
    "Tenaga getar penuh untuk efek berat.": "Full vibration power for heavy feedback.",
    "Preset Tidur Otomatis": "Auto-Sleep Presets",
    "Tentukan berapa lama controller mati otomatis saat tidak dipakai.": "Choose how long before the controller powers off when idle.",
    "Hemat Baterai": "Battery Saver",
    "Cepat mati saat idle untuk hemat daya.": "Powers off quickly when idle to save battery.",
    "Seimbang": "Balanced",
    "Durasi jeda aman untuk main santai.": "Safe idle timeout for casual gaming.",
    "Sesi Panjang": "Long Session",
    "Tidak mudah putus saat jeda cutscene.": "Stays awake during longer cutscenes.",
    "Selalu Aktif": "Always On",
    "Controller tidak pernah tidur otomatis.": "Controller never sleeps automatically.",
    "Preset Tata Letak Tombol": "Button Layout Presets",
    "Pilih tata letak tombol populer lalu klik Simpan ke Controller.": "Pick a popular button layout then click Save to Controller.",
    "Standar Xbox": "Xbox Standard",
    "Semua tombol kembali ke posisi bawaan pabrik.": "All buttons return to factory default positions.",
    "Gaya Nintendo Switch": "Nintendo Switch Style",
    "Menukar posisi A dengan B, serta X dengan Y.": "Swaps A with B, and X with Y.",
    "FPS Bumper Jump": "FPS Bumper Jump",
    "Menukar A dengan LB dan B dengan RB agar jempol tetap di stik.": "Swaps A with LB and B with RB to keep thumbs on sticks.",
    "Bumper & Trigger Ditukar": "Swap Bumpers & Triggers",
    "Menukar LB dengan LT dan RB dengan RT.": "Swaps LB with LT and RB with RT.",
    "Preset Makro Cepat (Slot M1)": "Quick Macro Presets (Slot M1)",
    "Terapkan makro siap pakai ke tombol M1 dengan satu klik.": "Apply ready-made macros to button M1 in one click.",
    "Hapus M1": "Clear M1",
    "Rapid Fire A": "Rapid Fire A",
    "Tekan tombol A berulang otomatis saat M1 ditahan.": "Repeats button A automatically while M1 is held.",
    "Terapkan ke M1": "Apply to M1",
    "Rapid Fire RT": "Rapid Fire RT",
    "Tembak semi-otomatis cepat lewat tombol M1.": "Fast semi-auto firing via button M1.",
    "Combo Cepat A + B": "Quick Combo A + B",
    "Urutan A lalu B otomatis dalam satu kali tekan.": "Runs A then B automatically in a single press.",
    "Getar 1 dtk": "Vibrate 1s",
    "Getar Terus": "Continuous Vibrate",
    "Hentikan Getar": "Stop Vibration",
    "Hubungkan controller terlebih dahulu untuk mengetes getaran.": "Connect a controller first to test vibration.",
    "Visualisasi bentuk gamepad": "Gamepad layout visualization",
    "Utilitas kalibrasi & konfigurasi independen untuk gamepad chip KeyLinker / ZhiXu.": "Independent calibration & configuration utility for KeyLinker / ZhiXu chip gamepads.",
    "Cek Update": "Check for Updates",
    "Laporkan Bug": "Report a Bug",
    "Unduh Versi Baru": "Download Update",
    "Memeriksa pembaruan di GitHub...": "Checking GitHub for updates...",
    "Tidak dapat menghubungi GitHub. Periksa koneksi internet Anda.": "Could not reach GitHub. Please check your internet connection.",
    "Cadangan otomatis dibuat sebelum perubahan pertama ditulis ke controller.": "Automatic backups are created before the first change is written to the controller.",
    "Rekomendasi Stik Kiri": "Left Stick Recommendation",
    "Rekomendasi Stik Kanan": "Right Stick Recommendation",
    "Rekomendasi Trigger Kiri (LT)": "Left Trigger (LT) Recommendation",
    "Rekomendasi Trigger Kanan (RT)": "Right Trigger (RT) Recommendation",
    "Siap Diterapkan": "Ready to Apply",
    "Batas Awal (Deadzone)": "Start Limit (Deadzone)",
    "Batas Penuh": "Full Limit",
    "Ulangi Langkah": "Repeat Step",
  };

  function translateDynamic(str, lang) {
    if (lang !== "en") return str;
    if (ID_TO_EN[str]) return ID_TO_EN[str];

    let m;
    if ((m = str.match(/^Putaran (\d+) \/ 5$/))) return `Turn ${m[1]} / 5`;
    if ((m = str.match(/^Tarikan (\d+) \/ 3$/))) return `Pull ${m[1]} / 3`;
    if ((m = str.match(/^([\d.]+) dtk$/))) return `${m[1]} s`;
    if ((m = str.match(/^(\d+) menit$/))) return `${m[1]} min`;
    if ((m = str.match(/^(\d+)\s+profil$/i))) return `${m[1]} ${m[1] === "1" ? "Profile" : "Profiles"}`;
    if ((m = str.match(/^LANGKAH (\d+) DARI (\d+)$/))) return `STEP ${m[1]} OF ${m[2]}`;
    if (str === "LANGKAH 3 & 4 DARI 5") return "STEPS 3 & 4 OF 5";
    if ((m = str.match(/^([A-Z0-9]+) \(Bawaan\)$/))) return `${m[1]} (Default)`;
    if ((m = str.match(/^([A-Z0-9]+) \(Diubah\)$/))) return `${m[1]} (Changed)`;
    if ((m = str.match(/^Makro Slot (\d+)$/))) return `Macro Slot ${m[1]}`;
    if ((m = str.match(/^Slot Makro (\d+)$/))) return `Macro Slot ${m[1]}`;
    if ((m = str.match(/^Pemicu: (.+)$/))) return `Trigger: ${m[1]}`;
    if ((m = str.match(/^Kurva Respons \((.+)\)$/))) {
      return `Response Curve (${ID_TO_EN[m[1]] || m[1]})`;
    }
    return str;
  }

  const origTextMap = new WeakMap();

  function translateDom(root, lang) {
    if (!root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const p = node.parentElement;
        if (!p) return NodeFilter.FILTER_REJECT;
        if (p.tagName === "SCRIPT" || p.tagName === "STYLE") return NodeFilter.FILTER_REJECT;
        if (p.classList && p.classList.contains("material-symbols-outlined")) {
          return NodeFilter.FILTER_REJECT;
        }
        if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      },
    });

    const nodes = [];
    let cur;
    while ((cur = walker.nextNode())) nodes.push(cur);

    for (const node of nodes) {
      if (!origTextMap.has(node)) {
        origTextMap.set(node, node.nodeValue);
      }
      const orig = origTextMap.get(node);
      if (lang !== "en") {
        if (node.nodeValue !== orig) node.nodeValue = orig;
        continue;
      }
      const match = orig.match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!match) continue;
      const core = match[2];
      const translated = translateDynamic(core, "en");
      if (translated !== core) {
        node.nodeValue = match[1] + translated + match[3];
      }
    }

    root.querySelectorAll("[placeholder], [aria-label]").forEach((el) => {
      if (el.hasAttribute("placeholder")) {
        if (!el.dataset.i18nOrigPlaceholder) {
          el.dataset.i18nOrigPlaceholder = el.getAttribute("placeholder") || "";
        }
        const origPh = el.dataset.i18nOrigPlaceholder;
        el.setAttribute("placeholder", lang === "en" ? translateDynamic(origPh, "en") : origPh);
      }
      if (el.hasAttribute("aria-label")) {
        if (!el.dataset.i18nOrigAriaLabel) {
          el.dataset.i18nOrigAriaLabel = el.getAttribute("aria-label") || "";
        }
        const origAria = el.dataset.i18nOrigAriaLabel;
        el.setAttribute("aria-label", lang === "en" ? translateDynamic(origAria, "en") : origAria);
      }
    });
  }

  window.KL_I18N = {
    t: translateDynamic,
    translateDom,
  };
})();
