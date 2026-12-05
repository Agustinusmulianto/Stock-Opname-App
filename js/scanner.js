let html5QrCode = null;
let isScanning = false;
let lastCode = '';
let lastScanTimestamp = 0;

export async function startCameraScanner({ onCodeDetected, onError, onCamerasLoaded }) {
    if (typeof Html5Qrcode === 'undefined') {
        onError?.('Library html5-qrcode.min.js belum tersedia di folder libs/.');
        return;
    }

    try {
        const devices = await Html5Qrcode.getCameras();
        if (!devices || devices.length === 0) {
            onError?.('Kamera tidak terdeteksi pada perangkat ini.');
            return;
        }

        // Prioritaskan kamera belakang (back / rear / environment)
        const rearCam = devices.find(d =>
            /back|rear|belakang|environment/i.test(d.label)
        );
        const defaultCamId = rearCam ? rearCam.id : devices[0].id;

        onCamerasLoaded?.(devices, defaultCamId);
        await launchStream(defaultCamId, onCodeDetected, onError);
    } catch (err) {
        onError?.('Izin kamera ditolak atau sedang digunakan aplikasi lain.');
    }
}

export async function switchCameraDevice(cameraId, onCodeDetected, onError) {
    if (!cameraId) return;
    await launchStream(cameraId, onCodeDetected, onError);
}

async function launchStream(cameraId, onCodeDetected, onError) {
    try {
        if (html5QrCode && isScanning) {
            await html5QrCode.stop();
            isScanning = false;
        }

        html5QrCode = new Html5Qrcode('reader');

        const config = {
            fps: 12,
            qrbox: { width: 230, height: 230 },
            aspectRatio: 1.333334
        };

        await html5QrCode.start(
            cameraId,
            config,
            (decodedText) => {
                const now = Date.now();
                const cleanCode = decodedText.trim();
                // Jeda 2.5 detik agar stiker yang sama tidak ter-scan berulang kali dalam hitungan milidetik
                if (cleanCode === lastCode && now - lastScanTimestamp < 2500) {
                    return;
                }
                lastCode = cleanCode;
                lastScanTimestamp = now;
                onCodeDetected?.(cleanCode);
            },
            () => {
                // Abaikan error frame kosong
            }
        );

        isScanning = true;
    } catch (err) {
        isScanning = false;
        onError?.('Gagal memulai streaming kamera.');
    }
}

export async function stopCameraScanner() {
    if (html5QrCode && isScanning) {
        try {
            await html5QrCode.stop();
        } catch (err) {
            console.warn('Error saat menghentikan kamera:', err);
        }
        isScanning = false;
    }
}