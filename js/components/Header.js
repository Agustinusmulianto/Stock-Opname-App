import { APP_INFO } from "../config.js";
import { getAuthSession } from "../auth.js";

export function renderHeader() {
  const user = getAuthSession();
  const userBadge = user
    ? `Petugas: <strong>${user.name}</strong> (${user.role})`
    : APP_INFO.SUBTITLE;

  return `
        <header class="navbar">
            <div class="container navbar-inner">
                <a href="#" class="brand" id="brand-scroll-top" title="Kembali ke paling atas">
                    <div class="brand-icon">
                        <img src="./assets/images/icon.png" alt="Logo ${
                          APP_INFO.NAME
                        }" style="width: 100%; height: 100%; object-fit: contain; border-radius: inherit;">
                    </div>
                    <div>
                        <h1 class="brand-title">${APP_INFO.NAME}<span>${
    APP_INFO.SUFFIX
  }</span></h1>
                        <p class="brand-subtitle" id="header-user-info">${userBadge}</p>
                    </div>
                </a>

                <!-- 1. TOMBOL AKSI DESKTOP (Sembunyi di HP) -->
                <div class="header-actions desktop-header-actions">
                    <button type="button" data-open-modal="modal-cloud-settings" class="btn btn-secondary" title="Pengaturan Google Sheets">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"></path>
                        </svg>
                        <span>Cloud</span>
                    </button>
                    <button type="button" class="btn btn-emerald btn-export-trigger">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                            <polyline points="7 10 12 15 17 10"></polyline>
                            <line x1="12" y1="15" x2="12" y2="3"></line>
                        </svg>
                        <span>Export Excel</span>
                    </button>
                    <button type="button" data-open-modal="modal-import" class="btn btn-secondary">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                            <polyline points="17 8 12 3 7 8"></polyline>
                            <line x1="12" y1="3" x2="12" y2="15"></line>
                        </svg>
                        <span>Import Data</span>
                    </button>
                    <button type="button" class="btn btn-outline-rose btn-logout-trigger" title="Keluar Sesi">
                        <span>Keluar</span>
                    </button>
                </div>

                <!-- 2. HAMBURGER MENU KHUSUS HP -->
                <div class="mobile-menu-wrapper">
                    <button type="button" id="btn-mobile-menu" class="btn btn-secondary" aria-label="Buka Menu" style="padding: 0.45rem 0.6rem;">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                            <line x1="3" y1="6" x2="21" y2="6"></line>
                            <line x1="3" y1="12" x2="21" y2="12"></line>
                            <line x1="3" y1="18" x2="21" y2="18"></line>
                        </svg>
                    </button>

                    <div id="mobile-header-dropdown" class="mobile-dropdown-menu hidden">
                        <button type="button" data-open-modal="modal-cloud-settings" class="mobile-dropdown-item">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"></path>
                            </svg>
                            <span>Pengaturan Cloud</span>
                        </button>
                        <button type="button" class="mobile-dropdown-item text-emerald btn-export-trigger">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                                <polyline points="7 10 12 15 17 10"></polyline>
                                <line x1="12" y1="15" x2="12" y2="3"></line>
                            </svg>
                            <span>Export Excel</span>
                        </button>
                        <button type="button" data-open-modal="modal-import" class="mobile-dropdown-item">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                                <polyline points="17 8 12 3 7 8"></polyline>
                                <line x1="12" y1="3" x2="12" y2="15"></line>
                            </svg>
                            <span>Import Data</span>
                        </button>
                        <button type="button" class="mobile-dropdown-item btn-logout-trigger" style="color: var(--rose); border-top: 1px solid var(--border-color);">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                                <polyline points="16 17 21 12 16 7"></polyline>
                                <line x1="21" y1="12" x2="9" y2="12"></line>
                            </svg>
                            <span>Keluar (${
                              user ? user.username : "Logout"
                            })</span>
                        </button>
                    </div>
                </div>
            </div>
        </header>
    `;
}
