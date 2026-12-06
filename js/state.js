import { getAllAssets, getRecentLogs } from "./db.js";
import { renderStatsDashboard } from "./components/StatsDashboard.js";
import { renderAdaptiveAssetItems } from "./components/AssetTable.js";

const PAGE_LIMIT_KEY = "aset_opname_items_per_page";
const ALLOWED_LIMITS = [10, 15, 25, 50, 100];

function getSavedItemsPerPage() {
  const num = parseInt(localStorage.getItem(PAGE_LIMIT_KEY), 10);
  return ALLOWED_LIMITS.includes(num) ? num : 15;
}

export const appState = {
  assets: [],
  logs: [],
  pendingExcelAssets: null,
  activeMobileTab: "scanner",
  currentPage: 1,
  itemsPerPage: getSavedItemsPerPage(),
};

export function setItemsPerPage(limitValue) {
  const parsed = parseInt(limitValue, 10);
  const validLimit = ALLOWED_LIMITS.includes(parsed)
    ? Math.min(parsed, 100)
    : 15;
  appState.itemsPerPage = validLimit;
  localStorage.setItem(PAGE_LIMIT_KEY, String(validLimit));
  appState.currentPage = 1;
  updateTableUI();
}

export async function refreshAppState() {
  appState.assets = await getAllAssets();
  appState.logs = await getRecentLogs(25);
  updateStatsUI();
  updateTableUI();
  updateLogsUI();
  updateMobileBadgeCount();
}

export function updateStatsUI() {
  const assets = appState.assets;
  const stats = {
    total: assets.length,
    verified: assets.filter((a) => a.status === "VERIFIED").length,
    pending: assets.filter((a) => a.status === "PENDING").length,
    issue: assets.filter((a) =>
      ["Rusak Ringan", "Rusak Berat", "Hilang"].includes(a.condition)
    ).length,
    unregistered: assets.filter((a) => a.isUnregistered).length,
  };

  const statsSection = document.getElementById("stats-section");
  if (statsSection) {
    statsSection.innerHTML = renderStatsDashboard(stats);
  }
}

export function updateTableUI() {
  const tbody = document.getElementById("asset-table-body");
  const mobileCards = document.getElementById("asset-mobile-cards");
  if (!tbody || !mobileCards) return;

  const searchEl = document.getElementById("search-input");
  const statusEl = document.getElementById("filter-status");
  const noteEl = document.getElementById("filter-condition");

  const keyword = (searchEl ? searchEl.value : "").toLowerCase();
  const statusFilter = statusEl ? statusEl.value : "ALL";
  const noteFilter = noteEl ? noteEl.value : "ALL";

  const filtered = appState.assets.filter((a) => {
    const matchText =
      a.code.toLowerCase().includes(keyword) ||
      a.name.toLowerCase().includes(keyword) ||
      a.actualLocation.toLowerCase().includes(keyword) ||
      (a.pic && a.pic.toLowerCase().includes(keyword));

    let matchStatus = true;
    if (statusFilter === "VERIFIED") matchStatus = a.status === "VERIFIED";
    else if (statusFilter === "PENDING") matchStatus = a.status === "PENDING";
    else if (statusFilter === "UNREGISTERED")
      matchStatus = Boolean(a.isUnregistered);

    const matchNote = noteFilter === "ALL" ? true : a.noteStatus === noteFilter;

    return matchText && matchStatus && matchNote;
  });

  const totalItems = filtered.length;
  const perPage = Math.min(appState.itemsPerPage, 100);
  const totalPages = Math.max(1, Math.ceil(totalItems / perPage));

  if (appState.currentPage > totalPages) appState.currentPage = totalPages;
  if (appState.currentPage < 1) appState.currentPage = 1;

  const startIdx = (appState.currentPage - 1) * perPage;
  const paginated = filtered.slice(startIdx, startIdx + perPage);

  const { tableHTML, cardsHTML } = renderAdaptiveAssetItems(paginated);
  tbody.innerHTML = tableHTML;
  mobileCards.innerHTML = cardsHTML;

  const limitSelect = document.getElementById("items-per-page-select");
  if (limitSelect && limitSelect.value !== String(perPage)) {
    limitSelect.value = String(perPage);
  }

  const showStart = totalItems === 0 ? 0 : startIdx + 1;
  const showEnd = Math.min(startIdx + perPage, totalItems);
  document.getElementById(
    "pagination-info"
  ).textContent = `Menampilkan ${showStart}-${showEnd} dari ${totalItems} aset`;
  document.getElementById(
    "pagination-page-label"
  ).textContent = `Hal ${appState.currentPage} / ${totalPages}`;
  document.getElementById("btn-prev-page").disabled = appState.currentPage <= 1;
  document.getElementById("btn-next-page").disabled =
    appState.currentPage >= totalPages;
}

export function updateLogsUI() {
  const container = document.getElementById("recent-logs");
  if (!container) return;

  if (appState.logs.length === 0) {
    container.innerHTML = `<p style="font-size: 0.75rem; color: var(--text-muted); text-align: center; padding: 1rem 0;">Belum ada aktivitas pemindaian.</p>`;
    return;
  }

  container.innerHTML = appState.logs
    .map(
      (log) => `
        <div class="log-item">
            <div>
                <strong>${log.name}</strong>
                <div class="font-mono" style="color: var(--text-secondary);">
                    ${log.code} • <span style="color: var(--emerald); font-weight: 600;">${log.condition}</span>
                </div>
            </div>
            <span class="log-time">${log.time}</span>
        </div>
    `
    )
    .join("");
}

function updateMobileBadgeCount() {
  const listTabLabel = document.querySelector('[data-mobile-tab="list"] span');
  if (listTabLabel) {
    listTabLabel.textContent = `Daftar Aset (${appState.assets.length})`;
  }
}

export function openModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove("hidden");
}

export function closeModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add("hidden");
}

export function showToast(message, type = "success") {
  const container = document.getElementById("toast-container");
  if (!container) return;

  const toast = document.createElement("div");
  toast.className = `toast-item ${type}`;
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transition = "opacity 0.25s ease";
    setTimeout(() => toast.remove(), 250);
  }, 3200);
}
