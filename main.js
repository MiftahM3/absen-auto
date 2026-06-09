"use strict";

require("module-alias/register");
require('dotenv').config();
const cron = require("node-cron");
const Config = require("@/config/index.js");

const { Presence } = require("./lib/actions");
const { ClientRequest, WriteLog } = require("./helpers"); // Menggunakan WriteLog agar tercatat di debug.log
const confs = require(Config.path.BASE_PATH + "./credentials.js");

// Pisahkan fungsi inti ke dalam function terpisah
const runAutoPresence = async () => {
  WriteLog("Memulai eksekusi Auto Presence otomatis...");
  
  for (let configIndex = 0; configIndex < confs.length; configIndex++) {
    let config = confs[configIndex];
    Config.ethol = config.ethol;
    Config.whatsapp = config.whatsapp;

    try {
      let success_presence = await Presence(ClientRequest);
      
      if (success_presence && success_presence.length > 0) {
        WriteLog(`Berhasil presensi untuk ${Config.ethol.email}: ${JSON.stringify(success_presence)}`);
      } else {
        console.log(`Tidak ada kelas yang terbuka untuk presensi bagi ${Config.ethol.email} saat ini.`);
      }
    } catch (error) {
      WriteLog(`Error pada akun ${Config.ethol.email}: ${error.message}`);
    }
  }
  
  WriteLog("Eksekusi Auto Presence selesai.");
};

// ==========================================
// PENGATURAN JADWAL (SCHEDULING)
// ==========================================

// Menjalankan saat pertama kali script dijalankan (opsional, agar tidak perlu menunggu jadwal pertama)
runAutoPresence();

/**
 * Konfigurasi Cron Job:
 * Format: Menit Jam Tanggal Bulan Hari
 * Contoh di bawah: "0,30 8-16 * * 1-5"
 * Artinya: Jalankan setiap menit ke-0 dan 30, dari jam 08:00 sampai 16:00, dari Senin (1) sampai Jumat (5).
 */
cron.schedule("*/2 8-16 * * 1-5", () => {
  runAutoPresence();
}, {
  scheduled: true,
  timezone: "Asia/Jakarta"
});

console.log("Bot Auto Presence berjalan di background. Menunggu jadwal eksekusi selanjutnya...");