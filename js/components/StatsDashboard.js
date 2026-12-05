export function renderStatsDashboard(stats = { total: 5, verified: 1, pending: 4, issue: 0, unregistered: 0 }) {
    const percentage = stats.total > 0 ? Math.round((stats.verified / stats.total) * 100) : 0;

    return `
        <section class="stats-grid">
            <div class="stat-card">
                <div class="stat-header">
                    <span class="stat-label">Total Master Aset</span>
                    <span class="stat-icon blue">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path></svg>
                    </span>
                </div>
                <div class="stat-value" id="stat-total">${stats.total}</div>
                <div class="stat-sub" id="stat-progress-text">${percentage}% selesai opname</div>
            </div>

            <div class="stat-card">
                <div class="stat-header">
                    <span class="stat-label">Sudah Di-opname</span>
                    <span class="stat-icon emerald">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
                    </span>
                </div>
                <div class="stat-value emerald" id="stat-verified">${stats.verified}</div>
                <div class="stat-sub">Terkonfirmasi</div>
            </div>

            <div class="stat-card">
                <div class="stat-header">
                    <span class="stat-label">Belum Di-opname</span>
                    <span class="stat-icon amber">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                    </span>
                </div>
                <div class="stat-value amber" id="stat-pending">${stats.pending}</div>
                <div class="stat-sub">Menunggu scan</div>
            </div>

            <div class="stat-card">
                <div class="stat-header">
                    <span class="stat-label">Rusak / Hilang</span>
                    <span class="stat-icon rose">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
                    </span>
                </div>
                <div class="stat-value rose" id="stat-issue">${stats.issue}</div>
                <div class="stat-sub">Perlu tindak lanjut</div>
            </div>

            <div class="stat-card span-mobile-2">
                <div class="stat-header">
                    <span class="stat-label">Aset Tak Terdaftar</span>
                    <span class="stat-icon purple">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path><line x1="7" y1="7" x2="7.01" y2="7"></line></svg>
                    </span>
                </div>
                <div class="stat-value purple" id="stat-unregistered">${stats.unregistered}</div>
                <div class="stat-sub">Temuan baru</div>
            </div>
        </section>

        <section class="progress-card">
            <div class="progress-meta">
                <span>Progres Stock Opname Ruangan / Periode Ini</span>
                <span class="percent" id="progress-percentage">${percentage}%</span>
            </div>
            <div class="progress-track">
                <div class="progress-fill" id="progress-bar" style="width: ${percentage}%;"></div>
            </div>
        </section>
    `;
}