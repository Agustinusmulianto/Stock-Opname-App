import {
  saveAsset,
  clearAllAssets,
  deleteAssetById,
  addScanLog,
  clearScanLogs,
} from "./db.js";
import {
  parseExcelFile,
  parseRawTextToAssets,
  exportAssetsToExcel,
  downloadTemplateExcel,
} from "./excelHandler.js";
import { playBeep } from "./audio.js";
import {
  getCloudConfig,
  saveCloudConfig,
  clearCloudConfig,
  fetchAssetsFromCloud,
  syncSingleAssetToCloud,
  syncBulkAssetsToCloud,
  syncResetToCloud,
} from "./cloudSync.js";
import {
  appState,
  refreshAppState,
  openModal,
  closeModal,
  showToast,
} from "./state.js";
import { getAuthSession } from "./auth.js";

function getClock() {
  return new Date().toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function getTimestamp() {
  const d = new Date().toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
  return `${d} ${getClock().slice(0, 5)}`;
}

function toTitleCase(str) {
  if (!str) return "";
  return str
    .trim()
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

// =========================================================================
// AKSI CLOUD SETTINGS (PULL, SAVE CONFIG, DISCONNECT)
// =========================================================================
export function populateCloudModal() {
  const cfg = getCloudConfig();
  document.getElementById("cloud-webapp-url").value = cfg.url || "";
  document.getElementById("cloud-secret-token").value = cfg.token || "";
}

export async function pullDataFromCloud(silent = false) {
  if (!getCloudConfig().enabled) return;
  try {
    if (!silent) showToast("Menarik data dari Google Sheets...", "warning");
    const cloudAssets = await fetchAssetsFromCloud();

    await clearAllAssets();
    for (const item of cloudAssets) {
      await saveAsset(item);
    }
    await refreshAppState();

    if (!silent)
      showToast(
        `Berhasil memuat ${cloudAssets.length} aset dari Google Sheets!`,
        "success"
      );
  } catch (err) {
    showToast(`Cloud Error: ${err.message}`, "error");
  }
}

export async function submitCloudSettingsForm() {
  const url = document.getElementById("cloud-webapp-url").value.trim();
  const token = document.getElementById("cloud-secret-token").value.trim();

  if (!url || !token) {
    showToast("URL Web App dan PIN wajib diisi!", "warning");
    return;
  }

  saveCloudConfig(url, token);
  closeModal("modal-cloud-settings");
  await pullDataFromCloud(false);
}

export function disconnectCloud() {
  clearCloudConfig();
  document.getElementById("cloud-webapp-url").value = "";
  document.getElementById("cloud-secret-token").value = "";
  closeModal("modal-cloud-settings");
  showToast("Koneksi Google Sheets diputuskan (Mode Lokal).", "warning");
}

// =========================================================================
// AKSI SCAN & VERIFIKASI ASET
// =========================================================================
export async function handleScannedCode(rawCode) {
  const code = rawCode.trim();
  if (!code) return;

  const asset = appState.assets.find(
    (a) => a.code.toLowerCase() === code.toLowerCase()
  );
  const quickEl = document.getElementById("quick-scan-toggle");
  const isQuickScan = quickEl ? quickEl.checked : false;

  if (asset) {
    playBeep("success");

    if (isQuickScan) {
      const isRepeat = asset.status === "VERIFIED";
      asset.status = "VERIFIED";
      asset.condition = "Baik";
      asset.noteStatus = "In Use";
      asset.scannedAt = getTimestamp();
      if (!asset.actualLocation) asset.actualLocation = asset.initialLocation;

      await saveAsset(asset);
      await addScanLog({
        code: asset.code,
        name: asset.name,
        condition: "Baik • In Use",
        time: getClock(),
      });
      await refreshAppState();
      pushAssetInBackground(asset);

      showToast(
        isRepeat
          ? `Scan Ulang: ${asset.name} diperbarui.`
          : `Quick-Scan: ${asset.name} (Baik • In Use).`,
        isRepeat ? "warning" : "success"
      );
      return;
    }

    openVerifyModal(asset);
  } else {
    playBeep("warning");
    showToast(
      `Kode "${code}" belum terdaftar. Silakan catat sebagai temuan baru.`,
      "warning"
    );

    document.getElementById("add-modal-title").textContent =
      "Temuan Aset Tak Terdaftar";
    document.getElementById("new-code").value = code;
    document.getElementById("new-sn").value = "";
    document.getElementById("new-name").value = "";
    document.getElementById("new-location").value = "";
    document.getElementById("new-pic").value = "";
    document.getElementById("add-asset-form").dataset.unregistered = "true";
    openModal("modal-add-asset");
  }
}

export function openVerifyModal(asset) {
  const form = document.getElementById("verify-form");
  form.dataset.assetId = asset.id;

  document.getElementById("verify-code").textContent = asset.code;
  document.getElementById("verify-category").textContent = asset.category;

  // Isi input edit Nama & Serial Number
  document.getElementById("verify-edit-name").value = asset.name || "";
  document.getElementById("verify-edit-sn").value =
    asset.serialNumber && asset.serialNumber !== "-" ? asset.serialNumber : "";

  document.getElementById(
    "verify-initial-loc"
  ).textContent = `Lokasi Terdaftar: ${asset.initialLocation}`;

  const locInput = document.getElementById("verify-actual-location");
  const initialActualLoc = asset.actualLocation || asset.initialLocation;
  locInput.value = initialActualLoc;
  locInput.dataset.prevLocation =
    initialActualLoc !== "Tidak Ditemukan (Hilang)"
      ? initialActualLoc
      : asset.initialLocation;

  document.getElementById("verify-pic").value = asset.pic || "";
  document.getElementById("verify-notes").value = asset.notes || "";

  const targetCond =
    asset.condition && asset.condition !== "-" ? asset.condition : "Baik";
  document.querySelectorAll('input[name="verify-condition"]').forEach((r) => {
    r.checked = r.value === targetCond;
  });

  const targetNote =
    asset.noteStatus && asset.noteStatus !== "-" ? asset.noteStatus : "In Use";
  document.querySelectorAll('input[name="verify-note-status"]').forEach((r) => {
    r.checked = r.value === targetNote;
  });

  form.dataset.prevNote =
    targetNote !== "Out of Service" ? targetNote : "In Use";

  if (asset.status === "VERIFIED") {
    showToast(
      `Info: Aset ini sudah di-opname pada ${asset.scannedAt}.`,
      "warning"
    );
  }

  openModal("modal-verify");
}

export async function submitVerificationForm(form) {
  const asset = appState.assets.find((a) => a.id === form.dataset.assetId);
  if (!asset) return;

  const editedName = document.getElementById("verify-edit-name").value.trim();
  const editedSN = document.getElementById("verify-edit-sn").value.trim();
  const rawLoc =
    document.getElementById("verify-actual-location").value.trim() ||
    asset.initialLocation;
  const rawPic = document.getElementById("verify-pic").value.trim();

  if (!editedName) {
    showToast("Nama aset tidak boleh kosong!", "warning");
    return;
  }

  if (!rawPic) {
    showToast("Nama PIC / Pengguna wajib diisi!", "warning");
    return;
  }

  const condEl = document.querySelector(
    'input[name="verify-condition"]:checked'
  );
  const noteEl = document.querySelector(
    'input[name="verify-note-status"]:checked'
  );

  const condition = condEl ? condEl.value : "Baik";
  const noteStatus = noteEl ? noteEl.value : "In Use";
  const currentUser = getAuthSession();

  // Simpan perubahan Nama & Serial Number jika diedit
  asset.name = editedName;
  asset.serialNumber = editedSN || "-";

  asset.status = "VERIFIED";
  asset.condition = condition;
  asset.noteStatus = noteStatus;
  asset.actualLocation = toTitleCase(rawLoc);
  asset.pic = toTitleCase(rawPic);
  asset.notes = document.getElementById("verify-notes").value.trim();
  asset.scannedAt = getTimestamp();
  asset.auditor = currentUser ? currentUser.name : asset.auditor || "-";

  await saveAsset(asset);
  await addScanLog({
    code: asset.code,
    name: asset.name,
    condition: `${condition} • ${noteStatus}`,
    time: getClock(),
  });
  await refreshAppState();
  pushAssetInBackground(asset);

  closeModal("modal-verify");
  showToast(`Opname & perubahan tersimpan: ${asset.name}`, "success");
}

export async function submitNewAssetForm(form) {
  const code = document.getElementById("new-code").value.trim();
  const serialNumber = document.getElementById("new-sn").value.trim() || "-";
  const name = document.getElementById("new-name").value.trim();
  const category = document.getElementById("new-category").value;
  const condition = document.getElementById("new-condition").value;
  const noteEl = document.querySelector(
    'input[name="new-note-status"]:checked'
  );
  const noteStatus = noteEl ? noteEl.value : "In Use";
  const isUnregistered = form.dataset.unregistered === "true";
  const location = toTitleCase(document.getElementById("new-location").value);
  const pic = toTitleCase(document.getElementById("new-pic").value);
  const currentUser = getAuthSession();

  if (!pic) {
    showToast("Nama PIC / Pengguna wajib diisi!", "warning");
    return;
  }

  if (
    appState.assets.some((a) => a.code.toLowerCase() === code.toLowerCase())
  ) {
    showToast(`Kode ${code} sudah terdaftar di sistem!`, "error");
    return;
  }

  const newAsset = {
    id: `ast-${Date.now()}`,
    code,
    serialNumber,
    name,
    category,
    initialLocation: isUnregistered
      ? "Tidak Terdaftar (Temuan Baru)"
      : location,
    actualLocation: location,
    pic,
    status: "VERIFIED",
    condition,
    noteStatus,
    notes: isUnregistered ? "Ditemukan saat stock opname" : "",
    scannedAt: getTimestamp(),
    auditor: currentUser ? currentUser.name : "-",
    isUnregistered,
  };

  await saveAsset(newAsset);
  await addScanLog({
    code: newAsset.code,
    name: newAsset.name,
    condition: `${condition} • ${noteStatus}`,
    time: getClock(),
  });
  await refreshAppState();
  pushAssetInBackground(newAsset);

  closeModal("modal-add-asset");
  showToast(`Aset ${newAsset.name} berhasil ditambahkan!`, "success");
}

// =========================================================================
// AKSI IMPORT / EXPORT EXCEL & RESET
// =========================================================================
export async function handleExcelFileChange(file) {
  if (!file) return;
  try {
    appState.pendingExcelAssets = await parseExcelFile(file);
    showToast(
      `${appState.pendingExcelAssets.length} baris siap diimpor dari "${file.name}".`,
      "success"
    );
  } catch (err) {
    appState.pendingExcelAssets = null;
    showToast(err.message, "error");
  }
}

export async function processImportAssets() {
  const rawText = document.getElementById("csv-text-input").value.trim();
  let incoming = appState.pendingExcelAssets || [];

  if (incoming.length === 0 && rawText) {
    incoming = parseRawTextToAssets(rawText);
  }
  if (incoming.length === 0) {
    showToast(
      "Pilih file Excel (.xlsx/.csv) atau isi teks terlebih dahulu.",
      "warning"
    );
    return;
  }

  const replaceAll = document.getElementById("replace-existing-data").checked;
  if (replaceAll) {
    await clearAllAssets();
    appState.assets = [];
  }

  const newlyAdded = [];
  for (const item of incoming) {
    if (
      !appState.assets.some(
        (a) => a.code.toLowerCase() === item.code.toLowerCase()
      )
    ) {
      item.noteStatus = item.noteStatus || "-";
      item.serialNumber = item.serialNumber || "-";
      await saveAsset(item);
      appState.assets.push(item);
      newlyAdded.push(item);
    }
  }

  appState.pendingExcelAssets = null;
  document.getElementById("excel-file-input").value = "";
  document.getElementById("csv-text-input").value = "";

  await refreshAppState();
  closeModal("modal-import");
  showToast(`Berhasil mengimpor ${newlyAdded.length} master aset!`, "success");

  if (getCloudConfig().enabled && newlyAdded.length > 0) {
    showToast("Menyinkronkan hasil import ke Google Sheets...", "warning");
    syncBulkAssetsToCloud(newlyAdded, replaceAll)
      .then(() =>
        showToast("Master data tersinkron ke Google Sheets!", "success")
      )
      .catch((err) => showToast(`Gagal sync import: ${err.message}`, "error"));
  }
}

function pushAssetInBackground(asset) {
  if (!getCloudConfig().enabled) return;
  syncSingleAssetToCloud(asset)
    .then(() => {
      showToast(`Tersinkron ke Google Sheets: ${asset.code}`, "success");
    })
    .catch((err) => {
      showToast(`Gagal sync ke Sheets: ${err.message}`, "error");
      console.error("Cloud Sync Error:", err);
    });
}

export function triggerExportExcel() {
  if (appState.assets.length === 0) {
    showToast("Tidak ada data aset untuk diekspor.", "warning");
    return;
  }
  try {
    exportAssetsToExcel(appState.assets);
    showToast("Laporan Excel (.xlsx) berhasil diunduh!", "success");
  } catch (err) {
    showToast(err.message, "error");
  }
}

export function triggerDownloadTemplate() {
  try {
    downloadTemplateExcel();
  } catch (err) {
    showToast(err.message, "error");
  }
}

export async function executeResetOpname() {
  for (const asset of appState.assets) {
    if (asset.isUnregistered) {
      await deleteAssetById(asset.id);
    } else {
      asset.status = "PENDING";
      asset.condition = "-";
      asset.noteStatus = "-";
      asset.actualLocation = asset.initialLocation;
      asset.notes = "";
      asset.scannedAt = null;
      await saveAsset(asset);
    }
  }

  await clearScanLogs();
  await refreshAppState();
  closeModal("modal-confirm-reset");
  showToast("Sesi stock opname berhasil di-reset ke awal.", "warning");

  if (getCloudConfig().enabled) {
    syncResetToCloud()
      .then(() => showToast("Google Sheets juga berhasil di-reset.", "success"))
      .catch((err) =>
        showToast(`Gagal reset Google Sheets: ${err.message}`, "error")
      );
  }
}
