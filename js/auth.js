import { getCloudConfig, saveCloudConfig } from "./cloudSync.js";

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

  const cfg = getCloudConfig();
  // Prioritaskan customUrl, lalu DEFAULT_SCRIPT_URL agar tidak terjebak URL lama di localStorage
  const targetUrl = customUrl.trim() || DEFAULT_SCRIPT_URL || cfg.url;

  if (!targetUrl) {
    throw new Error("URL Web App Google Sheets belum dikonfigurasi.");
  }

  if (navigator.onLine) {
    try {
      const res = await fetch(targetUrl, {
        method: "POST",
        redirect: "follow",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          action: "login",
          token: customToken.trim() || cfg.token || "",
          username: cleanUser,
          password: cleanPass,
        }),
      });

      const rawText = await res.text();
      let data;
      try {
        data = JSON.parse(rawText);
      } catch {
        throw new Error(
          "Respon Google Apps Script bukan JSON. Pastikan akses Web App diset ke 'Anyone' dan sudah Deploy New Version."
        );
      }

      if (data.status === "success" && data.user) {
        localStorage.setItem(SESSION_KEY, JSON.stringify(data.user));

        // Sinkronkan juga URL Web App ke config cloud jika belum terpasang
        if (!cfg.url || cfg.url !== targetUrl) {
          saveCloudConfig(
            targetUrl,
            customToken.trim() || cfg.token || "opname2026"
          );
        }

        // Simpan cache offline untuk login berikutnya di area tanpa sinyal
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
        throw new Error(data.message || "Username atau password salah!");
      }
    } catch (err) {
      // Lempar langsung jika error berasal dari validasi user, deployment, atau respons server
      if (
        err.message.includes("salah") ||
        err.message.includes("Users") ||
        err.message.includes("Apps Script") ||
        err.message.includes("Token")
      ) {
        throw err;
      }

      // Cek fallback offline sebelum menampilkan pesan gagal koneksi
      const offlineUser = tryOfflineLogin(cleanUser, cleanPass);
      if (offlineUser) return offlineUser;

      throw new Error(`Koneksi ke Google Sheets gagal (${err.message}).`);
    }
  }

  const offlineUser = tryOfflineLogin(cleanUser, cleanPass);
  if (offlineUser) return offlineUser;

  throw new Error(
    "Anda sedang offline dan akun ini belum pernah login di perangkat ini."
  );
}

function tryOfflineLogin(cleanUser, cleanPass) {
  const cached = JSON.parse(localStorage.getItem(OFFLINE_USERS_KEY) || "{}");
  const entry = cached[cleanUser.toLowerCase()];
  if (entry && entry.password === cleanPass) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(entry.user));
    return entry.user;
  }
  return null;
}
