export function renderScannerPanel() {
    return `
        <div class="left-stack">
            <section class="card">
                <div class="card-header">
                    <h2 class="card-title">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path><circle cx="12" cy="13" r="4"></circle></svg>
                        <span>Pemindai QR & Barcode</span>
                    </h2>
                    <label class="switch-label" title="Langsung verifikasi sebagai Baik tanpa pop-up">
                        <input type="checkbox" id="quick-scan-toggle">
                        <span>Quick-Scan</span>
                    </label>
                </div>

                <div class="scanner-body">
                    <div class="viewport-box">
                        <div id="reader"></div>
                        <div id="scanner-laser" class="laser-line hidden"></div>

                        <div id="camera-placeholder" class="camera-placeholder">
                            <div class="cam-circle">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path><circle cx="12" cy="13" r="4"></circle></svg>
                            </div>
                            <h4>Kamera Belum Aktif</h4>
                            <p>Klik tombol di bawah untuk mulai memindai stiker QR aset</p>
                            <button type="button" id="btn-start-camera" class="btn btn-primary">
                                Aktifkan Kamera
                            </button>
                        </div>
                    </div>

                    <div id="camera-controls" class="camera-controls hidden">
                        <select id="camera-select" class="select-control">
                            <option value="">Kamera Belakang (Utama)</option>
                        </select>
                        <button type="button" id="btn-stop-camera" class="btn btn-outline-rose">
                            Matikan
                        </button>
                    </div>

                    <div class="manual-section">
                        <div class="form-group">
                            <label for="manual-code-input">Input Manual / USB Barcode Scanner</label>
                            <form id="manual-scan-form" class="manual-form">
                                <input type="text" id="manual-code-input" class="input-control font-mono" placeholder="Contoh: 320.22.11.0121">
                                <button type="submit" class="btn btn-dark">Cek</button>
                            </form>
                        </div>

                        <div class="sim-bar">
                            <span>Uji coba modal verifikasi:</span>
                            <button type="button" id="btn-simulate-scan" class="btn btn-outline-primary">
                                Simulasi Scan 320.22.11.0121
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            <section class="card">
                <div class="card-header">
                    <h3 class="card-title">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="1 4 1 10 7 10"></polyline><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path></svg>
                        <span>Aktivitas Scan Terakhir</span>
                    </h3>
                    <button type="button" data-open-modal="modal-add-asset" class="btn btn-outline-primary">
                        + Tambah Aset
                    </button>
                </div>
                <div id="recent-logs" class="log-list">
                    <div class="log-item">
                        <div>
                            <strong>Laptop Lenovo ThinkPad T14</strong>
                            <div class="font-mono" style="color: var(--text-secondary);">320.22.11.0121 • <span style="color: var(--emerald); font-weight: 600;">Baik</span></div>
                        </div>
                        <span class="log-time">17:20:05</span>
                    </div>
                </div>
            </section>
        </div>
    `;
}