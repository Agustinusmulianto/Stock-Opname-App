import { renderHeader } from './components/Header.js';
import { renderStatsDashboard } from './components/StatsDashboard.js';
import { renderScannerPanel } from './components/ScannerPanel.js';
import { renderAssetTableContainer, renderAdaptiveAssetItems } from './components/AssetTable.js';
import { renderAllModals } from './components/Modals.js';

import {
    initDatabase,
    getAllAssets,
    saveAsset,
    clearAllAssets,
    deleteAssetById,
    addScanLog,
    getRecentLogs,
    clearScanLogs
} from './db.js';
import {
    startCameraScanner,
    switchCameraDevice,
    stopCameraScanner
} from './scanner.js';
import {
    parseExcelFile,
    parseRawTextToAssets,
    exportAssetsToExcel,
    downloadTemplateExcel
} from './excelHandler.js';
import { playBeep } from './audio.js';

// let appState = {
//     assets: [],
//     logs: [],
//     pendingExcelAssets: null
// };
// Tambahkan ke dalam object appState di js/main.js:
let appState = {
    assets: [],
    logs: [],
    pendingExcelAssets: null,
    activeMobileTab: 'scanner', // 'scanner' | 'list'
    currentPage: 1,
    itemsPerPage: 15
};

// =========================================================================
// 1. INISIALISASI SPA & INDEXEDDB
// =========================================================================
async function bootstrapApp() {
    mountShellUI();
    bindAllEventListeners();
    registerServiceWorker();

    try {
        await initDatabase();
        await refreshAppState();
    } catch (err) {
        showToast('Gagal memuat database lokal IndexedDB.', 'error');
        console.error(err);
    }
}

function mountShellUI() {
    document.getElementById('app').innerHTML = `
        ${renderHeader()}
        <main class="container main-content">
            <div id="stats-section">
                ${renderStatsDashboard({ total: 0, verified: 0, pending: 0, issue: 0, unregistered: 0 })}
            </div>
            <div class="workspace-grid">
                ${renderScannerPanel()}
                ${renderAssetTableContainer()}
            </div>
        </main>
    `;

    document.getElementById('modal-root').innerHTML = renderAllModals();
}

async function refreshAppState() {
    appState.assets = await getAllAssets();
    appState.logs = await getRecentLogs(25);
    updateStatsUI();
    updateTableUI();
    updateLogsUI();
}

// =========================================================================
// 2. PEMBARUAN KOMPONEN UI DINAMIS
// =========================================================================
function updateStatsUI() {
    const assets = appState.assets;
    const stats = {
        total: assets.length,
        verified: assets.filter(a => a.status === 'VERIFIED').length,
        pending: assets.filter(a => a.status === 'PENDING').length,
        issue: assets.filter(a => ['Rusak Ringan', 'Rusak Berat', 'Hilang'].includes(a.condition)).length,
        unregistered: assets.filter(a => a.isUnregistered).length
    };

    const statsSection = document.getElementById('stats-section');
    if (statsSection) {
        statsSection.innerHTML = renderStatsDashboard(stats);
    }
}

// function updateTableUI() {
//     const tbody = document.getElementById('asset-table-body');
//     if (!tbody) return;

//     const keyword = (document.getElementById('search-input')?.value || '').toLowerCase();
//     const statusFilter = document.getElementById('filter-status')?.value || 'ALL';
//     const conditionFilter = document.getElementById('filter-condition')?.value || 'ALL';

//     const filtered = appState.assets.filter(a => {
//         const matchText =
//             a.code.toLowerCase().includes(keyword) ||
//             a.name.toLowerCase().includes(keyword) ||
//             a.actualLocation.toLowerCase().includes(keyword) ||
//             (a.pic && a.pic.toLowerCase().includes(keyword));

//         let matchStatus = true;
//         if (statusFilter === 'VERIFIED') matchStatus = a.status === 'VERIFIED';
//         else if (statusFilter === 'PENDING') matchStatus = a.status === 'PENDING';
//         else if (statusFilter === 'UNREGISTERED') matchStatus = Boolean(a.isUnregistered);

//         let matchCondition = true;
//         if (conditionFilter !== 'ALL') {
//             matchCondition = a.condition === conditionFilter;
//         }

//         return matchText && matchStatus && matchCondition;
//     });

//     tbody.innerHTML = renderAssetRowsHTML(filtered);
// }

function updateTableUI() {
    const tbody = document.getElementById('asset-table-body');
    const mobileCards = document.getElementById('asset-mobile-cards');
    if (!tbody || !mobileCards) return;

    const keyword = (document.getElementById('search-input')?.value || '').toLowerCase();
    const statusFilter = document.getElementById('filter-status')?.value || 'ALL';
    const conditionFilter = document.getElementById('filter-condition')?.value || 'ALL';

    const filtered = appState.assets.filter(a => {
        const matchText =
            a.code.toLowerCase().includes(keyword) ||
            a.name.toLowerCase().includes(keyword) ||
            a.actualLocation.toLowerCase().includes(keyword) ||
            (a.pic && a.pic.toLowerCase().includes(keyword));

        let matchStatus = true;
        if (statusFilter === 'VERIFIED') matchStatus = a.status === 'VERIFIED';
        else if (statusFilter === 'PENDING') matchStatus = a.status === 'PENDING';
        else if (statusFilter === 'UNREGISTERED') matchStatus = Boolean(a.isUnregistered);

        let matchCondition = true;
        if (conditionFilter !== 'ALL') matchCondition = a.condition === conditionFilter;

        return matchText && matchStatus && matchCondition;
    });

    // Hitung Pagination
    const totalItems = filtered.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / appState.itemsPerPage));
    if (appState.currentPage > totalPages) appState.currentPage = totalPages;

    const startIdx = (appState.currentPage - 1) * appState.itemsPerPage;
    const paginated = filtered.slice(startIdx, startIdx + appState.itemsPerPage);

    const { tableHTML, cardsHTML } = renderAdaptiveAssetItems(paginated);
    tbody.innerHTML = tableHTML;
    mobileCards.innerHTML = cardsHTML;

    // Update Info Pagination
    const showStart = totalItems === 0 ? 0 : startIdx + 1;
    const showEnd = Math.min(startIdx + appState.itemsPerPage, totalItems);
    document.getElementById('pagination-info').textContent = `Menampilkan ${showStart}-${showEnd} dari ${totalItems} aset`;
    document.getElementById('pagination-page-label').textContent = `Hal ${appState.currentPage} / ${totalPages}`;
    document.getElementById('btn-prev-page').disabled = appState.currentPage <= 1;
    document.getElementById('btn-next-page').disabled = appState.currentPage >= totalPages;
}
function updateLogsUI() {
    const container = document.getElementById('recent-logs');
    if (!container) return;

    if (appState.logs.length === 0) {
        container.innerHTML = `<p style="font-size: 0.75rem; color: var(--text-muted); text-align: center; padding: 1rem 0;">Belum ada aktivitas pemindaian.</p>`;
        return;
    }

    container.innerHTML = appState.logs.map(log => `
        <div class="log-item">
            <div>
                <strong>${log.name}</strong>
                <div class="font-mono" style="color: var(--text-secondary);">
                    ${log.code} • <span style="color: var(--emerald); font-weight: 600;">${log.condition}</span>
                </div>
            </div>
            <span class="log-time">${log.time}</span>
        </div>
    `).join('');
}

// =========================================================================
// 3. PROSES SCAN QR / BARCODE & VERIFIKASI ASET
// =========================================================================
async function handleScannedCode(rawCode) {
    const code = rawCode.trim();
    if (!code) return;

    const asset = appState.assets.find(a => a.code.toLowerCase() === code.toLowerCase());
    const isQuickScan = document.getElementById('quick-scan-toggle')?.checked;

    if (asset) {
        playBeep('success');

        // Mode Quick-Scan: langsung simpan sebagai Baik tanpa membuka modal
        if (isQuickScan) {
            const isRepeat = asset.status === 'VERIFIED';
            asset.status = 'VERIFIED';
            asset.condition = 'Baik';
            asset.scannedAt = formatTimestamp();
            if (!asset.actualLocation) asset.actualLocation = asset.initialLocation;

            await saveAsset(asset);
            await addScanLog({
                code: asset.code,
                name: asset.name,
                condition: 'Baik (Quick)',
                time: formatClock()
            });

            await refreshAppState();
            showToast(
                isRepeat
                    ? `Scan Ulang: ${asset.name} (${asset.code}) diperbarui.`
                    : `Quick-Scan: ${asset.name} (${asset.code}) terverifikasi Baik.`,
                isRepeat ? 'warning' : 'success'
            );
            return;
        }

        openVerifyModal(asset);
    } else {
        // Aset tidak ditemukan di Master Data -> Buka modal temuan baru
        playBeep('warning');
        showToast(`Kode "${code}" tidak ada di Master Data. Daftarkan sebagai temuan baru.`, 'warning');

        document.getElementById('add-modal-title').textContent = 'Temuan Aset Tak Terdaftar';
        document.getElementById('new-code').value = code;
        document.getElementById('new-name').value = '';
        document.getElementById('new-location').value = '';
        document.getElementById('new-pic').value = '';
        document.getElementById('add-asset-form').dataset.unregistered = 'true';
        openModal('modal-add-asset');
    }
}

function openVerifyModal(asset) {
    const form = document.getElementById('verify-form');
    form.dataset.assetId = asset.id;

    document.getElementById('verify-code').textContent = asset.code;
    document.getElementById('verify-category').textContent = asset.category;
    document.getElementById('verify-name').textContent = asset.name;
    document.getElementById('verify-initial-loc').textContent = `Lokasi Terdaftar: ${asset.initialLocation}`;
    document.getElementById('verify-actual-location').value = asset.actualLocation || asset.initialLocation;
    document.getElementById('verify-pic').value = asset.pic || '';
    document.getElementById('verify-notes').value = asset.notes || '';

    const targetCond = (asset.condition && asset.condition !== '-') ? asset.condition : 'Baik';
    document.querySelectorAll('input[name="verify-condition"]').forEach(radio => {
        radio.checked = radio.value === targetCond;
    });

    if (asset.status === 'VERIFIED') {
        showToast(`Info: Aset ini sudah di-opname pada ${asset.scannedAt}.`, 'warning');
    }

    openModal('modal-verify');
}

// =========================================================================
// 4. EVENT LISTENERS GLOBAL
// =========================================================================
function bindAllEventListeners() {
    
    // Delegasi klik global
    document.addEventListener('click', async (e) => {
        const openBtn = e.target.closest('[data-open-modal]');
        if (openBtn) {
            const modalId = openBtn.dataset.openModal;
            if (modalId === 'modal-add-asset') {
                document.getElementById('add-modal-title').textContent = 'Tambah Aset Baru';
                document.getElementById('add-asset-form').reset();
                document.getElementById('add-asset-form').dataset.unregistered = 'false';
            }
            openModal(modalId);
            return;
        }

        const closeBtn = e.target.closest('[data-close-modal]');
        if (closeBtn) {
            closeModal(closeBtn.dataset.closeModal);
            return;
        }

        const verifyBtn = e.target.closest('[data-verify-code]');
        if (verifyBtn) {
            await handleScannedCode(verifyBtn.dataset.verifyCode);
            return;
        }

        if (e.target.classList.contains('modal-backdrop')) {
            e.target.classList.add('hidden');
        }
    });


    // Kontrol Kamera
    document.getElementById('btn-start-camera')?.addEventListener('click', () => {
        startCameraScanner({
            onCodeDetected: (code) => handleScannedCode(code),
            onError: (msg) => showToast(msg, 'error'),
            onCamerasLoaded: (devices, selectedId) => {
                const select = document.getElementById('camera-select');
                select.innerHTML = devices.map((d, i) =>
                    `<option value="${d.id}" ${d.id === selectedId ? 'selected' : ''}>${d.label || `Kamera ${i + 1}`}</option>`
                ).join('');

                document.getElementById('camera-placeholder')?.classList.add('hidden');
                document.getElementById('camera-controls')?.classList.remove('hidden');
                document.getElementById('scanner-laser')?.classList.remove('hidden');
            }
        });
    });

    document.getElementById('camera-select')?.addEventListener('change', (e) => {
        switchCameraDevice(
            e.target.value,
            (code) => handleScannedCode(code),
            (msg) => showToast(msg, 'error')
        );
    });

    document.getElementById('btn-stop-camera')?.addEventListener('click', async () => {
        await stopCameraScanner();
        document.getElementById('camera-placeholder')?.classList.remove('hidden');
        document.getElementById('camera-controls')?.classList.add('hidden');
        document.getElementById('scanner-laser')?.classList.add('hidden');
    });

    // Input Manual & Simulasi
    document.getElementById('manual-scan-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const input = document.getElementById('manual-code-input');
        const code = input.value.trim();
        if (!code) return;
        await handleScannedCode(code);
        input.value = '';
    });

    document.getElementById('btn-simulate-scan')?.addEventListener('click', () => {
        const sampleCode = appState.assets[0]?.code || '320.22.11.0121';
        handleScannedCode(sampleCode);
    });

    // Submit Form Verifikasi Opname
    document.getElementById('verify-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const assetId = e.target.dataset.assetId;
        const asset = appState.assets.find(a => a.id === assetId);
        if (!asset) return;

        const condition = document.querySelector('input[name="verify-condition"]:checked')?.value || 'Baik';
        asset.status = 'VERIFIED';
        asset.condition = condition;
        asset.actualLocation = document.getElementById('verify-actual-location').value.trim() || asset.initialLocation;
        asset.pic = document.getElementById('verify-pic').value.trim();
        asset.notes = document.getElementById('verify-notes').value.trim();
        asset.scannedAt = formatTimestamp();

        await saveAsset(asset);
        await addScanLog({
            code: asset.code,
            name: asset.name,
            condition,
            time: formatClock()
        });

        await refreshAppState();
        closeModal('modal-verify');
        showToast(`Opname tersimpan: ${asset.name} (${condition})`, 'success');
    });

    // Submit Form Tambah Aset Baru
    document.getElementById('add-asset-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const code = document.getElementById('new-code').value.trim();
        const name = document.getElementById('new-name').value.trim();
        const category = document.getElementById('new-category').value;
        const condition = document.getElementById('new-condition').value;
        const location = document.getElementById('new-location').value.trim();
        const pic = document.getElementById('new-pic').value.trim();
        const isUnregistered = e.target.dataset.unregistered === 'true';

        if (appState.assets.some(a => a.code.toLowerCase() === code.toLowerCase())) {
            showToast(`Kode ${code} sudah terdaftar di sistem!`, 'error');
            return;
        }

        const newAsset = {
            id: `ast-${Date.now()}`,
            code,
            name,
            category,
            initialLocation: isUnregistered ? 'Tidak Terdaftar (Temuan Baru)' : location,
            actualLocation: location,
            pic: pic || '-',
            status: 'VERIFIED',
            condition,
            notes: isUnregistered ? 'Ditemukan saat stock opname' : '',
            scannedAt: formatTimestamp(),
            isUnregistered
        };

        await saveAsset(newAsset);
        await addScanLog({
            code: newAsset.code,
            name: newAsset.name,
            condition,
            time: formatClock()
        });

        await refreshAppState();
        closeModal('modal-add-asset');
        showToast(`Aset ${newAsset.name} berhasil ditambahkan!`, 'success');
    });

    // Filter & Pencarian Real-time
    document.getElementById('search-input')?.addEventListener('input', updateTableUI);
    document.getElementById('filter-status')?.addEventListener('change', updateTableUI);
    document.getElementById('filter-condition')?.addEventListener('change', updateTableUI);

    // Import & Export Excel
    document.getElementById('btn-download-template')?.addEventListener('click', () => {
        try {
            downloadTemplateExcel();
        } catch (err) {
            showToast(err.message, 'error');
        }
    });

    document.getElementById('excel-file-input')?.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        try {
            appState.pendingExcelAssets = await parseExcelFile(file);
            showToast(`${appState.pendingExcelAssets.length} baris siap diimpor dari "${file.name}".`, 'success');
        } catch (err) {
            appState.pendingExcelAssets = null;
            showToast(err.message, 'error');
        }
    });

    document.getElementById('btn-process-import')?.addEventListener('click', async () => {
        const rawText = document.getElementById('csv-text-input').value.trim();
        let incoming = appState.pendingExcelAssets || [];

        if (incoming.length === 0 && rawText) {
            incoming = parseRawTextToAssets(rawText);
        }

        if (incoming.length === 0) {
            showToast('Pilih file Excel (.xlsx/.csv) atau isi teks terlebih dahulu.', 'warning');
            return;
        }

        const replaceAll = document.getElementById('replace-existing-data').checked;
        if (replaceAll) {
            await clearAllAssets();
            appState.assets = [];
        }

        let addedCount = 0;
        for (const item of incoming) {
            const exists = appState.assets.some(a => a.code.toLowerCase() === item.code.toLowerCase());
            if (!exists) {
                await saveAsset(item);
                appState.assets.push(item);
                addedCount++;
            }
        }

        appState.pendingExcelAssets = null;
        document.getElementById('excel-file-input').value = '';
        document.getElementById('csv-text-input').value = '';

        await refreshAppState();
        closeModal('modal-import');
        showToast(`Berhasil mengimpor ${addedCount} master aset ke database!`, 'success');
    });

    document.getElementById('btn-export-excel')?.addEventListener('click', () => {
        if (appState.assets.length === 0) {
            showToast('Tidak ada data aset untuk diekspor.', 'warning');
            return;
        }
        try {
            exportAssetsToExcel(appState.assets);
            showToast('Laporan Excel (.xlsx) berhasil diunduh!', 'success');
        } catch (err) {
            showToast(err.message, 'error');
        }
    });

    // Reset Sesi Stock Opname
    document.getElementById('btn-confirm-reset')?.addEventListener('click', async () => {
        for (const asset of appState.assets) {
            if (asset.isUnregistered) {
                await deleteAssetById(asset.id);
            } else {
                asset.status = 'PENDING';
                asset.condition = '-';
                asset.actualLocation = asset.initialLocation;
                asset.notes = '';
                asset.scannedAt = null;
                await saveAsset(asset);
            }
        }

        await clearScanLogs();
        await refreshAppState();
        closeModal('modal-confirm-reset');
        showToast('Sesi stock opname berhasil di-reset ke awal.', 'warning');
    });
}

// =========================================================================
// 5. UTILITAS MODAL, TOAST, WAKTU, & PWA SERVICE WORKER
// =========================================================================
function openModal(id) {
    document.getElementById(id)?.classList.remove('hidden');
}

function closeModal(id) {
    document.getElementById(id)?.classList.add('hidden');
}

function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast-item ${type}`;
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.25s ease';
        setTimeout(() => toast.remove(), 250);
    }, 3200);
}

function formatTimestamp() {
    const now = new Date();
    return `${now.toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' })} ${formatClock().slice(0, 5)}`;
}

function formatClock() {
    return new Date().toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
}

function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('./sw.js').catch(() => {
            // Abaikan jika dijalankan di lingkungan non-HTTPS lokal
        });
    }
}

document.addEventListener('DOMContentLoaded', bootstrapApp);