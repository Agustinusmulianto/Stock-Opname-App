import { getCloudConfig, saveCloudConfig } from "./cloudSync.js";
// Tanamkan URL Web App di sini agar petugas cukup ketik Username & Password saja
const DEFAULT_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbzzio4G5VitZ40z0BgesuHWUK2yd4oiyo6-LkWNKXV0wXfrceTgdAeaHm7jCQwY_LOw/exec";
const SESSION_KEY = "asetopname_auth_session";
const OFFLINE_USERS_KEY = "asetopname_cached_users";

export function getAuthSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearAuthSession() {
  localStorage.removeItem(SESSION_KEY);
}

export async function authenticateWithSheets(
  username,
  password,
  customUrl = "",
  customToken = ""
) {
  const cleanUser = username.trim();
  const cleanPass = password.trim();

  if (!cleanUser || !cleanPass) {
    throw new Error("Username dan password wajib diisi!");
  }

  // Ambil URL dari konfigurasi Cloud yang tersimpan, atau dari input setup awal
  const cfg = getCloudConfig();
  const targetUrl = customUrl.trim() || cfg.url;

  if (!targetUrl) {
    throw new Error(
      "URL Web App Google Sheets belum diatur. Klik 'Atur Koneksi Sheets' di bawah."
    );
  }

  // Simpan config cloud jika user mengisinya saat login pertama kali di perangkat baru
  if (customUrl.trim()) {
    saveCloudConfig(
      customUrl.trim(),
      customToken.trim() || cfg.token || "opname2026"
    );
  }

  // 1. Verifikasi Online ke Google Sheets
  if (navigator.onLine) {
    try {
      const res = await fetch(targetUrl, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          action: "login",
          token: customToken.trim() || cfg.token || "",
          username: cleanUser,
          password: cleanPass,
        }),
      });

      const data = await res.json();
      if (data.status === "success" && data.user) {
        localStorage.setItem(SESSION_KEY, JSON.stringify(data.user));
        // Cache kredensial lokal untuk login offline di gudang/ruang server
        const cached = JSON.parse(
          localStorage.getItem(OFFLINE_USERS_KEY) || "{}"
        );
        cached[cleanUser.toLowerCase()] = {
          password: cleanPass,
          user: data.user,
        };
        localStorage.setItem(OFFLINE_USERS_KEY, JSON.stringify(cached));
        return data.user;
      } else {
        throw new Error(data.message || "Username atau password salah.");
      }
    } catch (err) {
      if (err.message.includes("salah") || err.message.includes("Users")) {
        throw err;
      }
    }
  }

  // 2. Fallback Offline (Jika sinyal drop tapi petugas pernah login di perangkat ini)
  const cached = JSON.parse(localStorage.getItem(OFFLINE_USERS_KEY) || "{}");
  const entry = cached[cleanUser.toLowerCase()];
  if (entry && entry.password === cleanPass) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(entry.user));
    return entry.user;
  }

  throw new Error(
    "Gagal terhubung ke Google Sheets. Periksa koneksi internet atau URL Web App."
  );
}
