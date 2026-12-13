export function renderAssetTableContainer() {
  return `
        <section class="card" id="panel-asset-list">
            <div class="card-header">
                <h2 class="card-title">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path><rect x="8" y="2" width="8" height="4" rx="1"></rect></svg>
                    <span>Daftar Inventaris & Hasil Opname</span>
                </h2>
                <button type="button" data-open-modal="modal-confirm-reset" class="btn btn-outline-rose">
                    Reset Opname
                </button>
            </div>

            <!-- Bar Pencarian & Filter -->
            <div class="filter-bar">
                <input type="text" id="search-input" class="input-control" placeholder="Cari kode, nama aset, SN, lokasi, atau PIC...">
                <select id="filter-status" class="select-control">
                    <option value="ALL">Semua Status</option>
                    <option value="VERIFIED">Sudah Opname</option>
                    <option value="PENDING">Belum Opname</option>
                    <option value="UNREGISTERED">Tak Terdaftar</option>
                </select>
                <select id="filter-condition" class="select-control">
                    <option value="ALL">Semua Catatan</option>
                    <option value="In Use">In Use</option>
                    <option value="Usable">Usable</option>
                    <option value="Out of Service">Out of Service</option>
                </select>
            </div>

            <!-- 1. TAMPILAN DESKTOP (TABEL) -->
            <div class="desktop-table-wrapper">
                <table class="asset-table">
                    <thead>
                        <tr>
                            <th>Kode, Nama & SN</th>
                            <th>Lokasi & PIC</th>
                            <th>Status & Catatan</th>
                            <th style="text-align: right;">Aksi</th>
                        </tr>
                    </thead>
                    <tbody id="asset-table-body"></tbody>
                </table>
            </div>

            <!-- 2. TAMPILAN MOBILE (KARTU RINGKAS) -->
            <div class="mobile-card-list" id="asset-mobile-cards"></div>

            <!-- 3. PAGINATION FOOTER -->
            <div class="pagination-bar" id="pagination-bar">
                <div style="display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
                    <span id="pagination-info">Menampilkan 0 dari 0 aset</span>
                    <select id="items-per-page-select" class="select-control" style="width: auto; padding: 0.25rem 0.5rem; font-size: 0.72rem;" title="Jumlah data per halaman">
                        <option value="10">10 / hal</option>
                        <option value="15" selected>15 / hal</option>
                        <option value="25">25 / hal</option>
                        <option value="50">50 / hal</option>
                        <option value="100">100 / hal</option>
                    </select>
                </div>
                <div class="pagination-controls">
                    <button type="button" id="btn-prev-page" class="btn btn-secondary" style="padding: 0.35rem 0.65rem;">&laquo; Prev</button>
                    <span id="pagination-page-label" style="font-weight: 600; padding: 0 0.35rem;">Hal 1 / 1</span>
                    <button type="button" id="btn-next-page" class="btn btn-secondary" style="padding: 0.35rem 0.65rem;">Next &raquo;</button>
                </div>
            </div>
        </section>
    `;
}

export function renderAdaptiveAssetItems(paginatedAssets) {
  if (!paginatedAssets || paginatedAssets.length === 0) {
    const emptyMsg = `Tidak ada data aset yang sesuai filter pencarian.`;
    return {
      tableHTML: `<tr><td colspan="4" style="text-align:center; padding:2rem; color:var(--text-muted);">${emptyMsg}</td></tr>`,
      cardsHTML: `<div style="text-align:center; padding:2rem; color:var(--text-muted); font-size:0.8rem;">${emptyMsg}</div>`,
    };
  }

  let tableHTML = "";
  let cardsHTML = "";

  paginatedAssets.forEach((asset) => {
    const isVerified = asset.status === "VERIFIED";
    const condBadge = getConditionBadge(asset.condition);
    const noteBadge = getNoteStatusBadge(asset.noteStatus);
    const statusText = isVerified
      ? `<span class="status-text verified" style="margin:0;">● Terverifikasi</span>`
      : `<span class="status-text pending" style="margin:0;">○ Belum Opname</span>`;
    const unregBadge = asset.isUnregistered
      ? `<span class="badge badge-baru">Baru</span>`
      : "";
    const actionLabel = isVerified ? "Edit" : "Opname";
    const snDisplay =
      asset.serialNumber && asset.serialNumber !== "-"
        ? `SN: ${esc(asset.serialNumber)} • `
        : "";

    // HTML Baris Tabel Desktop
    tableHTML += `
            <tr class="${isVerified ? "verified-row" : ""}">
                <td>
                    <div><span class="code-pill">${esc(
                      asset.code
                    )}</span>${unregBadge}</div>
                    <div style="font-weight: 600; margin-top: 0.25rem;">${esc(
                      asset.name
                    )}</div>
                    <div style="font-size: 0.7rem; color: var(--text-muted); font-family: var(--font-mono);">${snDisplay}<span style="font-family: inherit;">${esc(
      asset.category
    )}</span></div>
                </td>
                <td>
                    <div style="font-weight: 500;">${esc(
                      asset.actualLocation
                    )}</div>
                    <div style="font-size: 0.72rem; color: var(--text-secondary);">PIC: ${esc(
                      asset.pic || "-"
                    )}</div>
                    ${
                      asset.notes
                        ? `<div style="font-size: 0.7rem; color: var(--text-muted); font-style: italic;">"${esc(
                            asset.notes
                          )}"</div>`
                        : ""
                    }
                </td>
                <td>
                    <div style="margin-bottom:0.25rem;">${statusText}</div>
                    <div style="display:flex; flex-wrap:wrap; gap:0.25rem;">${condBadge} ${noteBadge}</div>
                    ${
                      asset.scannedAt
                        ? `<div style="font-size: 0.65rem; color: var(--text-muted); margin-top: 0.2rem;">${esc(
                            asset.scannedAt
                          )}</div>`
                        : ""
                    }
                </td>
                <td style="text-align: right;">
                    <button type="button" data-verify-code="${esc(
                      asset.code
                    )}" class="btn btn-outline-primary">${actionLabel}</button>
                </td>
            </tr>
        `;

    // HTML Kartu Mobile
    cardsHTML += `
            <div class="mobile-asset-card ${isVerified ? "verified" : ""}">
                <div class="mac-top">
                    <div><span class="code-pill">${esc(
                      asset.code
                    )}</span>${unregBadge}</div>
                    ${statusText}
                </div>
                <div class="mac-title">${esc(asset.name)}</div>
                <div class="mac-meta">
                    ${
                      snDisplay
                        ? `<span style="font-family: var(--font-mono); font-size: 0.72rem; color: var(--text-secondary);">${snDisplay.replace(
                            " • ",
                            ""
                          )}</span>`
                        : ""
                    }
                    <span>📍 ${esc(asset.actualLocation)} • 👤 ${esc(
      asset.pic || "-"
    )}</span>
                    ${
                      asset.notes
                        ? `<span style="font-style:italic; color:var(--text-muted);">Ket: "${esc(
                            asset.notes
                          )}"</span>`
                        : ""
                    }
                </div>
                <div class="mac-footer">
                    <div style="display:flex; align-items:center; flex-wrap:wrap; gap:0.35rem;">
                        ${condBadge}
                        ${noteBadge}
                    </div>
                    <button type="button" data-verify-code="${esc(
                      asset.code
                    )}" class="btn btn-outline-primary">${actionLabel}</button>
                </div>
            </div>
        `;
  });

  return { tableHTML, cardsHTML };
}

function getConditionBadge(condition) {
  if (!condition || condition === "-")
    return `<span style="color:var(--text-muted); font-size:0.75rem;">-</span>`;
  const map = {
    Baik: "badge-baik",
    "Rusak Ringan": "badge-ringan",
    "Rusak Berat": "badge-berat",
    Hilang: "badge-hilang",
  };
  return `<span class="badge ${map[condition] || ""}">${esc(condition)}</span>`;
}

function getNoteStatusBadge(noteStatus) {
  if (!noteStatus || noteStatus === "-") return "";
  const map = {
    "In Use": "badge-inuse",
    Usable: "badge-usable",
    "Out of Service": "badge-oos",
  };
  return `<span class="badge ${map[noteStatus] || ""}">${esc(
    noteStatus
  )}</span>`;
}

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
