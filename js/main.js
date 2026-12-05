import {
    renderHeader
} from './components/Header.js';
import {
    renderStatsDashboard
} from './components/StatsDashboard.js';
import {
    renderScannerPanel
} from './components/ScannerPanel.js';
import {
    renderAssetTableContainer
} from './components/AssetTable.js';
import {
    renderAllModals
} from './components/Modals.js';
import {
    renderMobileBottomNav
} from './components/MobileNav.js';
import {
    initDatabase
} from './db.js';
import {
    startCameraScanner,
    switchCameraDevice,
    stopCameraScanner
} from './scanner.js';
import {
    appState,
    refreshAppState,
    updateTableUI,
    openModal,
    closeModal,
    showToast
} from './state.js';
import {
    handleScannedCode,
    submitVerificationForm,
    submitNewAssetForm,
    handleExcelFileChange,
    processImportAssets,
    triggerExportExcel,
    triggerDownloadTemplate,
    executeResetOpname
} from './actions.js';

async function bootstrapApp() {
    mountShellUI();
    bindEvents();

    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
    }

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
        ${renderMobileBottomNav('scanner', 0)}
    `;
    document.getElementById('modal-root').innerHTML = renderAllModals();
}

function bindEvents() {
    // 1. Delegasi Klik Global (Modal, Tab HP, Pagination, Scroll Top)
    document.addEventListener('click', async (e) => {
        if (e.target.closest('#brand-scroll-top')) {
            e.preventDefault();
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
            return;
        }

        const openBtn = e.target.closest('[data-open-modal]');
        if (openBtn) {
            const id = openBtn.dataset.openModal;
            if (id === 'modal-add-asset') {
                document.getElementById('add-modal-title').textContent = 'Tambah Aset Baru';
                const addForm = document.getElementById('add-asset-form');
                addForm.reset();
                addForm.dataset.unregistered = 'false';
            }
            openModal(id);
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

        // Otomatisasi saat auditor memilih kondisi "Hilang" atau "Rusak Berat"
        document.querySelectorAll('input[name="verify-condition"]').forEach(radio => {
            radio.addEventListener('change', (e) => {
                const val = e.target.value;
                const locInput = document.getElementById('verify-actual-location');
                const oosRadio = document.querySelector('input[name="verify-note-status"][value="Out of Service"]');

                if (val === 'Hilang') {
                    if (oosRadio) oosRadio.checked = true;
                    locInput.value = 'Tidak Ditemukan (Hilang)';
                } else if (val === 'Rusak Berat') {
                    if (oosRadio) oosRadio.checked = true;
                }
            });
        });
        const tabBtn = e.target.closest('[data-mobile-tab]');
        if (tabBtn) {
            const tab = tabBtn.dataset.mobileTab;
            appState.activeMobileTab = tab;
            document.querySelectorAll('[data-mobile-tab]').forEach(b => b.classList.toggle('active', b.dataset.mobileTab === tab));
            document.querySelector('.left-stack').classList.toggle('mobile-tab-hidden', tab !== 'scanner');
            document.getElementById('panel-asset-list').classList.toggle('mobile-tab-hidden', tab !== 'list');
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
            return;
        }

        if (e.target.id === 'btn-prev-page' && appState.currentPage > 1) {
            appState.currentPage--;
            updateTableUI();
        } else if (e.target.id === 'btn-next-page') {
            appState.currentPage++;
            updateTableUI();
        } else if (e.target.classList.contains('modal-backdrop')) {
            e.target.classList.add('hidden');
        }
    });

    // 2. Kontrol Kamera
    document.getElementById('btn-start-camera').addEventListener('click', () => {
        startCameraScanner({
            onCodeDetected: handleScannedCode,
            onError: msg => showToast(msg, 'error'),
            onCamerasLoaded: (devices, selectedId) => {
                document.getElementById('camera-select').innerHTML = devices
                    .map((d, i) => `<option value="${d.id}" ${d.id === selectedId ? 'selected' : ''}>${d.label || `Kamera ${i + 1}`}</option>`)
                    .join('');
                document.getElementById('camera-placeholder').classList.add('hidden');
                document.getElementById('camera-controls').classList.remove('hidden');
                document.getElementById('scanner-laser').classList.remove('hidden');
            }
        });
    });

    document.getElementById('camera-select').addEventListener('change', (e) => {
        switchCameraDevice(e.target.value, handleScannedCode, msg => showToast(msg, 'error'));
    });

    document.getElementById('btn-stop-camera').addEventListener('click', async () => {
        await stopCameraScanner();
        document.getElementById('camera-placeholder').classList.remove('hidden');
        document.getElementById('camera-controls').classList.add('hidden');
        document.getElementById('scanner-laser').classList.add('hidden');
    });

    // 3. Form Submit (Manual Scan, Verifikasi, Tambah Aset)
    document.getElementById('manual-scan-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const input = document.getElementById('manual-code-input');
        await handleScannedCode(input.value);
        input.value = '';
    });


    document.getElementById('btn-simulate-scan').addEventListener('click', () => {
        const sample = appState.assets.length > 0 ? appState.assets[0].code : '320.22.11.0121';
        handleScannedCode(sample);
    });

    document.getElementById('verify-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        await submitVerificationForm(e.target);
    });

    document.getElementById('add-asset-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        await submitNewAssetForm(e.target);
    });

    // 4. Filter, Excel, & Reset
    ['search-input', 'filter-status', 'filter-condition'].forEach(id => {
        const eventType = id === 'search-input' ? 'input' : 'change';
        document.getElementById(id).addEventListener(eventType, () => {
            appState.currentPage = 1;
            updateTableUI();
        });
    });

    document.getElementById('excel-file-input').addEventListener('change', e => handleExcelFileChange(e.target.files[0]));
    document.getElementById('btn-process-import').addEventListener('click', processImportAssets);
    document.getElementById('btn-export-excel').addEventListener('click', triggerExportExcel);
    document.getElementById('btn-download-template').addEventListener('click', triggerDownloadTemplate);
    document.getElementById('btn-confirm-reset').addEventListener('click', executeResetOpname);
}

document.addEventListener('DOMContentLoaded', bootstrapApp);