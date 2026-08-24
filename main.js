"use strict";

require("module-alias/register");
require("dotenv").config();

const cron = require("node-cron");
const Config = require("@/config/index.js");

const { Presence } = require("./lib/actions");
const { ClientRequest } = require("./helpers");

const confs = require(
  Config.path.BASE_PATH + "./credentials.js"
);

// ==========================================
// FUNGSI AUTO PRESENCE
// ==========================================

const runAutoPresence = async () => {
  for (let configIndex = 0; configIndex < confs.length; configIndex++) {
    const config = confs[configIndex];

    Config.ethol = config.ethol;
    Config.whatsapp = config.whatsapp;

    try {
      const success_presence = await Presence(ClientRequest);

      if (success_presence && success_presence.length > 0) {
        for (const result of success_presence) {
          console.log(
            `[${new Date().toLocaleTimeString("id-ID", {
              hour12: false,
            })}] ✓ Presensi berhasil: ${result.matkul}`
          );
        }
      } else {
        console.log(
          `[${new Date().toLocaleTimeString("id-ID", {
            hour12: false,
          })}] Tidak ada presensi`
        );
      }
    } catch (error) {
      console.log(
        `[${new Date().toLocaleTimeString("id-ID", {
          hour12: false,
        })}] ⚠ ${error.message}`
      );
    }
  }
};

// ==========================================
// JALANKAN SEKALI SAAT START
// ==========================================

runAutoPresence();

// ==========================================
// CRON
// ==========================================

// Setiap 2 menit, Senin-Jumat, pukul 08:00-16:59
cron.schedule("* * * * *", runAutoPresence, {
  timezone: "Asia/Jakarta",
});

console.log("✓ Auto Presence aktif");
