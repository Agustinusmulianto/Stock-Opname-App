export function renderAllModals() {
  return `
        <!-- MODAL 1: KONFIRMASI STOCK OPNAME & EDIT IDENTITAS ASET -->
        <div id="modal-verify" class="modal-backdrop hidden">
            <div class="modal-box">
                <div class="modal-header blue">
                    <h3>Konfirmasi & Edit Stock Opname</h3>
                    <button type="button" class="modal-close" data-close-modal="modal-verify">&times;</button>
                </div>
                <form id="verify-form" class="modal-body">
                    <div style="background: var(--bg-subtle); padding: 0.85rem; border-radius: var(--radius-md); border: 1px solid var(--border-color);">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.45rem;">
                            <span class="code-pill" id="verify-code">320.22.11.0121</span>
                            <span style="font-size: 0.7rem; color: var(--text-secondary);" id="verify-category">Perangkat IT</span>
                        </div>
                        <div class="form-group" style="margin-bottom: 0.5rem;">
                            <label for="verify-edit-name" style="font-size: 0.72rem;">Nama / Merk Aset (Edit jika tidak sesuai) *</label>
                            <input type="text" id="verify-edit-name" class="input-control" style="font-weight: 600;" required>
                        </div>
                        <div class="form-group" style="margin-bottom: 0.4rem;">
                            <label for="verify-edit-sn" style="font-size: 0.72rem;">Serial Number (SN)</label>
                            <input type="text" id="verify-edit-sn" class="input-control font-mono" placeholder="Masukkan / perbaiki Serial Number...">
                        </div>
                        <p style="font-size: 0.73rem; color: var(--text-secondary); margin-top: 0.25rem;" id="verify-initial-loc">Lokasi Terdaftar: -</p>
                    </div>

                    <div class="form-group">
                        <label>Kondisi Fisik Aset *</label>
                        <div class="condition-grid">
                            <label class="radio-card"><input type="radio" name="verify-condition" value="Baik" checked><span>Baik</span></label>
                            <label class="radio-card"><input type="radio" name="verify-condition" value="Rusak Ringan"><span>Rusak Ringan</span></label>
                            <label class="radio-card"><input type="radio" name="verify-condition" value="Rusak Berat"><span>Rusak Berat</span></label>
                            <label class="radio-card"><input type="radio" name="verify-condition" value="Hilang"><span>Hilang</span></label>
                        </div>
                    </div>

                    <div class="form-group">
                        <label>Catatan (Status Operasional) *</label>
                        <div class="note-grid">
                            <label class="note-radio"><input type="radio" name="verify-note-status" value="In Use" checked><span>In Use</span></label>
                            <label class="note-radio"><input type="radio" name="verify-note-status" value="Usable"><span>Usable</span></label>
                            <label class="note-radio"><input type="radio" name="verify-note-status" value="Out of Service"><span>Out of Service</span></label>
                        </div>
                    </div>

                    <div class="form-row-2">
                        <div class="form-group">
                            <label for="verify-actual-location">Lokasi Aktual *</label>
                            <input type="text" id="verify-actual-location" class="input-control" required>
                        </div>
                        <div class="form-group">
                            <label for="verify-pic">PIC / Pengguna *</label>
                            <input type="text" id="verify-pic" class="input-control" placeholder="Wajib isi nama PIC" required>
                        </div>
                    </div>

                    <div class="form-group">
                        <label for="verify-notes">Keterangan Tambahan (Opsional)</label>
                        <input type="text" id="verify-notes" class="input-control" placeholder="Misal: SN lama salah di master / Charger lengkap">
                    </div>

                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-close-modal="modal-verify">Batal</button>
                        <button type="submit" class="btn btn-primary">Simpan & Verifikasi</button>
                    </div>
                </form>
            </div>
        </div>

        <!-- MODAL 2: TAMBAH ASET BARU -->
        <div id="modal-add-asset" class="modal-backdrop hidden">
            <div class="modal-box">
                <div class="modal-header purple">
                    <h3 id="add-modal-title">Tambah Aset Baru</h3>
                    <button type="button" class="modal-close" data-close-modal="modal-add-asset">&times;</button>
                </div>
                <form id="add-asset-form" class="modal-body">
                    <div class="form-row-2">
                        <div class="form-group">
                            <label for="new-code">Kode Barcode / QR Aset *</label>
                            <input type="text" id="new-code" class="input-control font-mono" placeholder="Contoh: 320.22.11.0126" required>
                        </div>
                        <div class="form-group">
                            <label for="new-sn">Serial Number (SN)</label>
                            <input type="text" id="new-sn" class="input-control font-mono" placeholder="Opsional">
                        </div>
                    </div>
                    <div class="form-group">
                        <label for="new-name">Nama / Merk Aset *</label>
                        <input type="text" id="new-name" class="input-control" placeholder="Contoh: Laptop Lenovo ThinkPad X1" required>
                    </div>
                    <div class="form-row-2">
                        <div class="form-group">
                            <label for="new-category">Kategori</label>
                            <select id="new-category" class="select-control">
                                <option value="Perangkat IT">Perangkat IT</option>
                                <option value="Furnitur Kantor">Furnitur Kantor</option>
                                <option value="Elektronik">Elektronik</option>
                                <option value="Kendaraan">Kendaraan</option>
                                <option value="Lainnya">Lainnya</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label for="new-condition">Kondisi</label>
                            <select id="new-condition" class="select-control">
                                <option value="Baik">Baik</option>
                                <option value="Rusak Ringan">Rusak Ringan</option>
                                <option value="Rusak Berat">Rusak Berat</option>
                            </select>
                        </div>
                    </div>
                    <div class="form-group">
                        <label>Catatan (Status Operasional)</label>
                        <div class="note-grid">
                            <label class="note-radio"><input type="radio" name="new-note-status" value="In Use" checked><span>In Use</span></label>
                            <label class="note-radio"><input type="radio" name="new-note-status" value="Usable"><span>Usable</span></label>
                            <label class="note-radio"><input type="radio" name="new-note-status" value="Out of Service"><span>Out of Service</span></label>
                        </div>
                    </div>
                    <div class="form-row-2">
                        <div class="form-group">
                            <label for="new-location">Lokasi Ruangan *</label>
                            <input type="text" id="new-location" class="input-control" placeholder="Contoh: Ruang Keuangan" required>
                        </div>
                        <div class="form-group">
                            <label for="new-pic">PIC / Pengguna *</label>
                            <input type="text" id="new-pic" class="input-control" placeholder="Nama PIC" required>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-close-modal="modal-add-asset">Batal</button>
                        <button type="submit" class="btn btn-purple">Simpan Aset</button>
                    </div>
                </form>
            </div>
        </div>

        <!-- MODAL 3: IMPORT MASTER DATA EXCEL / CSV -->
        <div id="modal-import" class="modal-backdrop hidden">
            <div class="modal-box modal-lg">
                <div class="modal-header dark">
                    <h3>Import Master Data Aset (Excel / CSV)</h3>
                    <button type="button" class="modal-close" data-close-modal="modal-import">&times;</button>
                </div>
                <div class="modal-body">
                    <div style="background: var(--primary-soft); border: 1px solid var(--primary-border); padding: 0.75rem; border-radius: var(--radius-md); font-size: 0.75rem; color: #1e3a8a;">
                        <p style="font-weight: 700; margin-bottom: 0.35rem;">Format Kolom Header yang Didukung:</p>
                        <code style="display: block; background: #fff; padding: 0.45rem; border-radius: 0.375rem; font-family: var(--font-mono); color: var(--text-primary);">
                            No | Kode Aset | Nama Aset | Serial Number | Kategori | Status Opname | Kondisi Fisik | Catatan | Lokasi Terdaftar | Lokasi Aktual | PIC / Pengguna | Waktu Verifikasi | Keterangan Asal | Keterangan Tambahan
                        </code>
                        <div style="margin-top: 0.5rem;">
                            <button type="button" id="btn-download-template" class="btn btn-outline-primary">
                                Download Template Excel (.xlsx)
                            </button>
                        </div>
                    </div>
                    <div class="form-group">
                        <label for="excel-file-input">Pilih File Excel (.xlsx, .xls) atau CSV</label>
                        <input type="file" id="excel-file-input" accept=".xlsx,.xls,.csv" class="input-control">
                    </div>
                    <div class="form-group">
                        <label for="csv-text-input">Atau Paste Data Teks (Dipisah Koma / Tab dari Excel):</label>
                        <textarea id="csv-text-input" rows="4" class="textarea-control font-mono" placeholder="320.22.11.0130,Laptop Dell Latitude,SN123456,Perangkat IT,Ruang HRD,Siti Aminah"></textarea>
                    </div>
                    <div class="modal-footer" style="justify-content: space-between; align-items: center;">
                        <label style="display: inline-flex; align-items: center; gap: 0.4rem; font-size: 0.75rem; cursor: pointer;">
                            <input type="checkbox" id="replace-existing-data">
                            <span>Ganti seluruh master data lama</span>
                        </label>
                        <div style="display: flex; gap: 0.5rem;">
                            <button type="button" class="btn btn-secondary" data-close-modal="modal-import">Batal</button>
                            <button type="button" id="btn-process-import" class="btn btn-primary">Import Data</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- MODAL 4: KONFIRMASI RESET OPNAME -->
        <div id="modal-confirm-reset" class="modal-backdrop hidden">
            <div class="modal-box modal-sm">
                <div class="modal-body" style="text-align: center; padding: 1.5rem;">
                    <h3 style="font-size: 1rem; font-weight: 700; margin-bottom: 0.35rem;">Reset Sesi Stock Opname?</h3>
                    <p style="font-size: 0.78rem; color: var(--text-secondary); margin-bottom: 1rem;">
                        Semua status verifikasi dan catatan hasil opname akan dikembalikan ke <strong>Belum Opname</strong>. Master data aset tetap aman.
                    </p>
                    <div style="display: flex; gap: 0.5rem;">
                        <button type="button" class="btn btn-secondary" style="flex: 1;" data-close-modal="modal-confirm-reset">Batal</button>
                        <button type="button" id="btn-confirm-reset" class="btn btn-primary" style="flex: 1; background: var(--rose);">Ya, Reset</button>
                    </div>
                </div>
            </div>
        </div>

        <!-- MODAL 5: PENGATURAN GOOGLE SHEETS CLOUD -->
        <div id="modal-cloud-settings" class="modal-backdrop hidden">
            <div class="modal-box">
                <div class="modal-header dark">
                    <h3>Pengaturan Google Sheets Cloud</h3>
                    <button type="button" class="modal-close" data-close-modal="modal-cloud-settings">&times;</button>
                </div>
                <form id="cloud-settings-form" class="modal-body">
                    <div style="background: var(--primary-soft); border: 1px solid var(--primary-border); padding: 0.7rem; border-radius: var(--radius-md); font-size: 0.74rem; color: #1e3a8a;">
                        URL Web App dan PIN Rahasia hanya disimpan di browser perangkat ini (<strong>localStorage</strong>) dan tidak ikut tersimpan ke GitHub.
                    </div>

                    <div class="form-group">
                        <label for="cloud-webapp-url">URL Web App Google Apps Script *</label>
                        <input type="url" id="cloud-webapp-url" class="input-control font-mono" placeholder="https://script.google.com/macros/s/.../exec" required>
                    </div>

                    <div class="form-group">
                        <label for="cloud-secret-token">PIN / Secret Token *</label>
                        <input type="password" id="cloud-secret-token" class="input-control font-mono" placeholder="Masukkan PIN rahasia (misal: opname2026)" required>
                    </div>

                    <div style="display: flex; gap: 0.5rem; flex-wrap: wrap; padding-top: 0.25rem;">
                        <button type="button" id="btn-cloud-pull" class="btn btn-outline-primary" style="flex: 1;">
                            Tarik Data dari Sheets
                        </button>
                        <button type="button" id="btn-cloud-disconnect" class="btn btn-outline-rose">
                            Putuskan Cloud
                        </button>
                    </div>

                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-close-modal="modal-cloud-settings">Batal</button>
                        <button type="submit" class="btn btn-primary">Simpan & Hubungkan</button>
                    </div>
                </form>
            </div>
        </div>
    `;
}
