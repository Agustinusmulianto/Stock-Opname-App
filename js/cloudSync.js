const CLOUD_CONFIG_KEY = 'aset_opname_cloud_config';

export function getCloudConfig() {
    try {
        const raw = localStorage.getItem(CLOUD_CONFIG_KEY);
        if (!raw) return {
            url: '',
            token: '',
            enabled: false
        };
        const parsed = JSON.parse(raw);
        return {
            url: (parsed.url || '').trim(),
            token: (parsed.token || '').trim(),
            enabled: Boolean(parsed.url && parsed.token)
        };
    } catch {
        return {
            url: '',
            token: '',
            enabled: false
        };
    }
}

export function saveCloudConfig(url, token) {
    const cleanUrl = (url || '').trim();
    const cleanToken = (token || '').trim();
    const config = {
        url: cleanUrl,
        token: cleanToken,
        enabled: Boolean(cleanUrl && cleanToken)
    };
    localStorage.setItem(CLOUD_CONFIG_KEY, JSON.stringify(config));
    return config;
}

export function clearCloudConfig() {
    localStorage.removeItem(CLOUD_CONFIG_KEY);
}

// 1. Ambil seluruh data terbaru dari Google Sheets
export async function fetchAssetsFromCloud() {
    const {
        url,
        token,
        enabled
    } = getCloudConfig();
    if (!enabled) throw new Error('Pengaturan Cloud belum diisi.');

    const endpoint = `${url}?token=${encodeURIComponent(token)}`;
    const response = await fetch(endpoint, {
        method: 'GET'
    });
    const data = await response.json();

    if (!data.success) {
        throw new Error(data.message || 'Gagal mengambil data dari Google Sheets.');
    }
    return data.assets || [];
}

// 2. Kirim 1 aset (hasil scan / edit / tambah baru) ke Google Sheets
// Catatan: Menggunakan text/plain agar terhindar dari CORS preflight browser ke Apps Script
export async function syncSingleAssetToCloud(asset) {
    const {
        url,
        token,
        enabled
    } = getCloudConfig();
    if (!enabled) return {
        skipped: true
    };

    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'text/plain;charset=utf-8'
        },
        body: JSON.stringify({
            token,
            action: 'UPSERT_ONE',
            asset
        })
    });

    const data = await response.json();
    if (!data.success) {
        throw new Error(data.message || 'Gagal menyimpan aset ke Google Sheets.');
    }
    return data;
}

// 3. Kirim banyak aset sekaligus (setelah Import Excel/CSV)
export async function syncBulkAssetsToCloud(assets, replaceAll = false) {
    const {
        url,
        token,
        enabled
    } = getCloudConfig();
    if (!enabled) return {
        skipped: true
    };

    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'text/plain;charset=utf-8'
        },
        body: JSON.stringify({
            token,
            action: 'BULK_IMPORT',
            replaceAll,
            assets
        })
    });

    const data = await response.json();
    if (!data.success) {
        throw new Error(data.message || 'Gagal menyinkronkan import ke Google Sheets.');
    }
    return data;
}

// 4. Reset sesi opname di Google Sheets
export async function syncResetToCloud() {
    const {
        url,
        token,
        enabled
    } = getCloudConfig();
    if (!enabled) return {
        skipped: true
    };

    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'text/plain;charset=utf-8'
        },
        body: JSON.stringify({
            token,
            action: 'RESET_OPNAME'
        })
    });

    const data = await response.json();
    if (!data.success) {
        throw new Error(data.message || 'Gagal me-reset Google Sheets.');
    }
    return data;
}