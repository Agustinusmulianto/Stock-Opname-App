import {
    APP_INFO
} from '../config.js';

export function renderHeader() {
    return `
        <header class="navbar">
            <div class="container navbar-inner">
                <a href="#" class="brand" id="brand-scroll-top" title="Kembali ke paling atas">
                    <div class="brand-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <rect x="3" y="3" width="7" height="7" rx="1"></rect>
                            <rect x="14" y="3" width="7" height="7" rx="1"></rect>
                            <rect x="3" y="14" width="7" height="7" rx="1"></rect>
                            <path d="M14 14h3v3h-3zM18 18h3v3h-3zM14 20h2"></path>
                        </svg>
                    </div>
                    <div>
                        <h1 class="brand-title">${APP_INFO.NAME}<span>${APP_INFO.SUFFIX}</span></h1>
                        <p class="brand-subtitle hide-mobile">${APP_INFO.SUBTITLE}</p>
                    </div>
                </a>

                <div class="header-actions">
                <button type="button" data-open-modal="modal-cloud-settings" class="btn btn-secondary" title="Pengaturan Google Sheets">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"></path>
                        </svg>
                        <span>Cloud</span>
                    </button>
                    <button type="button" id="btn-export-excel" class="btn btn-emerald">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                            <polyline points="7 10 12 15 17 10"></polyline>
                            <line x1="12" y1="15" x2="12" y2="3"></line>
                        </svg>
                        <span>Export <span class="hide-mobile">Excel</span></span>
                    </button>
                    <button type="button" data-open-modal="modal-import" class="btn btn-secondary">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                            <polyline points="17 8 12 3 7 8"></polyline>
                            <line x1="12" y1="3" x2="12" y2="15"></line>
                        </svg>
                        <span>Import <span class="hide-mobile">Data</span></span>
                    </button>
                </div>
            </div>
        </header>
    `;
}