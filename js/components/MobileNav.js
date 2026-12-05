export function renderMobileBottomNav(activeTab = 'scanner', totalCount = 0) {
    return `
        <nav class="mobile-bottom-nav" id="mobile-bottom-nav">
            <button type="button" class="nav-tab-btn ${activeTab === 'scanner' ? 'active' : ''}" data-mobile-tab="scanner">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path>
                    <circle cx="12" cy="13" r="4"></circle>
                </svg>
                <span>Scan Kamera</span>
            </button>
            <button type="button" class="nav-tab-btn ${activeTab === 'list' ? 'active' : ''}" data-mobile-tab="list">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <line x1="8" y1="6" x2="21" y2="6"></line>
                    <line x1="8" y1="12" x2="21" y2="12"></line>
                    <line x1="8" y1="18" x2="21" y2="18"></line>
                    <line x1="3" y1="6" x2="3.01" y2="6"></line>
                    <line x1="3" y1="12" x2="3.01" y2="12"></line>
                    <line x1="3" y1="18" x2="3.01" y2="18"></line>
                </svg>
                <span>Daftar Aset (${totalCount})</span>
            </button>
        </nav>
    `;
}