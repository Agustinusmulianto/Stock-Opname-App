import {
    saveAsset,
    clearAllAssets,
    deleteAssetById,
    addScanLog,
    clearScanLogs
} from './db.js';
import {
    parseExcelFile,
    parseRawTextToAssets,
    exportAssetsToExcel,
    downloadTemplateExcel
} from './excelHandler.js';
import {
    playBeep
} from './audio.js';
import {
    appState,
    refreshAppState,
    openModal,
    closeModal,
    showToast
} from './state.js';

function getClock() {
    return new Date().toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
}

function getTimestamp() {
    const d = new Date().toLocaleDateString('id-ID', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
    return `${d} ${getClock().slice(0, 5)}`;
}

export async function handleScannedCode(rawCode) {
    const code = rawCode.trim();
    if (!code) return;

    const asset = appState.assets.find(a => a.code.toLowerCase() === code.toLowerCase());
    const quickEl = document.getElementById('quick-scan-toggle');
    const isQuickScan = quickEl ? quickEl.checked : false;

    if (asset) {
        playBeep('success');

        if (isQuickScan) {
            const isRepeat = asset.status === 'VERIFIED';
            asset.status = 'VERIFIED';
            asset.condition = 'Baik';
            asset.noteStatus = 'In Use';
            asset.scannedAt = getTimestamp();
            if (!asset.actualLocation) asset.actualLocation = asset.initialLocation;

            await saveAsset(asset);
            await addScanLog({
                code: asset.code,
                name: asset.name,
                condition: 'Baik • In Use',
                time: getClock()
            });
            await refreshAppState();

            showToast(
                isRepeat ? `Scan Ulang: ${asset.name} diperbarui.` : `Quick-Scan: ${asset.name} (Baik • In Use).`,
                isRepeat ? 'warning' : 'success'
            );
            return;
        }

        openVerifyModal(asset);
    } else {
        playBeep('warning');
        showToast(`Kode "${code}" belum terdaftar. Silakan catat sebagai temuan baru.`, 'warning');

        document.getElementById('add-modal-title').textContent = 'Temuan Aset Tak Terdaftar';
        document.getElementById('new-code').value = code;
        document.getElementById('new-name').value = '';
        document.getElementById('new-location').value = '';
        document.getElementById('new-pic').value = '';
        document.getElementById('add-asset-form').dataset.unregistered = 'true';
        openModal('modal-add-asset');
    }
}

export function openVerifyModal(asset) {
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
    document.querySelectorAll('input[name="verify-condition"]').forEach(r => {
        r.checked = r.value === targetCond;
    });

    const targetNote = (asset.noteStatus && asset.noteStatus !== '-') ? asset.noteStatus : 'In Use';
    document.querySelectorAll('input[name="verify-note-status"]').forEach(r => {
        r.checked = r.value === targetNote;
    });

    if (asset.status === 'VERIFIED') {
        showToast(`Info: Aset ini sudah di-opname pada ${asset.scannedAt}.`, 'warning');
    }

    openModal('modal-verify');
}

export async function submitVerificationForm(form) {
    const asset = appState.assets.find(a => a.id === form.dataset.assetId);
    if (!asset) return;

    const rawLoc = document.getElementById('verify-actual-location').value.trim() || asset.initialLocation;
    const rawPic = document.getElementById('verify-pic').value.trim();

    // 1. Validasi PIC wajib diisi SEBELUM menyimpan ke database
    if (!rawPic) {
        showToast('Nama PIC / Pengguna wajib diisi!', 'warning');
        return;
    }

    const condEl = document.querySelector('input[name="verify-condition"]:checked');
    const noteEl = document.querySelector('input[name="verify-note-status"]:checked');

    const condition = condEl ? condEl.value : 'Baik';
    const noteStatus = noteEl ? noteEl.value : 'In Use';

    // 2. Tetapkan semua nilai dengan format Title Case
    asset.status = 'VERIFIED';
    asset.condition = condition;
    asset.noteStatus = noteStatus;
    asset.actualLocation = toTitleCase(rawLoc);
    asset.pic = toTitleCase(rawPic);
    asset.notes = document.getElementById('verify-notes').value.trim();
    asset.scannedAt = getTimestamp();

    // 3. Simpan ke IndexedDB & perbarui UI
    await saveAsset(asset);
    await addScanLog({
        code: asset.code,
        name: asset.name,
        condition: `${condition} • ${noteStatus}`,
        time: getClock()
    });
    await refreshAppState();

    closeModal('modal-verify');
    showToast(`Opname tersimpan: ${asset.name} (${noteStatus})`, 'success');
}

export async function submitNewAssetForm(form) {
    const code = document.getElementById('new-code').value.trim();
    const name = document.getElementById('new-name').value.trim();
    const category = document.getElementById('new-category').value;
    const condition = document.getElementById('new-condition').value;
    const noteEl = document.querySelector('input[name="new-note-status"]:checked');
    const noteStatus = noteEl ? noteEl.value : 'In Use';
    const isUnregistered = form.dataset.unregistered === 'true';
    const location = toTitleCase(document.getElementById('new-location').value);
    const pic = toTitleCase(document.getElementById('new-pic').value);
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
        noteStatus,
        notes: isUnregistered ? 'Ditemukan saat stock opname' : '',
        scannedAt: getTimestamp(),
        isUnregistered
    };

    await saveAsset(newAsset);
    await addScanLog({
        code: newAsset.code,
        name: newAsset.name,
        condition: `${condition} • ${noteStatus}`,
        time: getClock()
    });
    await refreshAppState();

    closeModal('modal-add-asset');
    showToast(`Aset ${newAsset.name} berhasil ditambahkan!`, 'success');
}

export async function handleExcelFileChange(file) {
    if (!file) return;
    try {
        appState.pendingExcelAssets = await parseExcelFile(file);
        showToast(`${appState.pendingExcelAssets.length} baris siap diimpor dari "${file.name}".`, 'success');
    } catch (err) {
        appState.pendingExcelAssets = null;
        showToast(err.message, 'error');
    }
}

export async function processImportAssets() {
    const rawText = document.getElementById('csv-text-input').value.trim();
    let incoming = appState.pendingExcelAssets || [];

    if (incoming.length === 0 && rawText) {
        incoming = parseRawTextToAssets(rawText);
    }
    if (incoming.length === 0) {
        showToast('Pilih file Excel (.xlsx/.csv) atau isi teks terlebih dahulu.', 'warning');
        return;
    }

    if (document.getElementById('replace-existing-data').checked) {
        await clearAllAssets();
        appState.assets = [];
    }

    let addedCount = 0;
    for (const item of incoming) {
        if (!appState.assets.some(a => a.code.toLowerCase() === item.code.toLowerCase())) {
            item.noteStatus = item.noteStatus || '-';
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
    showToast(`Berhasil mengimpor ${addedCount} master aset!`, 'success');
}

export function triggerExportExcel() {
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
}

export function triggerDownloadTemplate() {
    try {
        downloadTemplateExcel();
    } catch (err) {
        showToast(err.message, 'error');
    }
}

export async function executeResetOpname() {
    for (const asset of appState.assets) {
        if (asset.isUnregistered) {
            await deleteAssetById(asset.id);
        } else {
            asset.status = 'PENDING';
            asset.condition = '-';
            asset.noteStatus = '-';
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
}

function toTitleCase(str) {
    if (!str) return '';
    return str
        .trim()
        .toLowerCase()
        .replace(/\b\w/g, char => char.toUpperCase());
}