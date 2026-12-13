import { APP_INFO } from "../config.js";

export function renderLoginView() {
  return `
    <div style="min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 1.25rem; background: var(--bg-body);">
      <div class="card" style="max-width: 400px; width: 100%; padding: 1.75rem 1.5rem; box-shadow: 0 10px 25px -5px rgba(15, 23, 42, 0.08);">
        
        <div style="text-align: center; margin-bottom: 1.35rem;">
          <div style="width: 54px; height: 54px; margin: 0 auto 0.75rem; border-radius: 14px; overflow: hidden; box-shadow: 0 4px 10px rgba(0,0,0,0.08);">
            <img src="./assets/images/icon.png" alt="Logo ${APP_INFO.NAME}" style="width: 100%; height: 100%; object-fit: contain;">
          </div>
          <h1 class="brand-title" style="font-size: 1.35rem; justify-content: center;">
            ${APP_INFO.NAME}<span>${APP_INFO.SUFFIX}</span>
          </h1>
          <p style="font-size: 0.78rem; color: var(--text-secondary); margin-top: 0.25rem;">
            Silakan masuk menggunakan akun petugas yang terdaftar di Google Sheets
          </p>
        </div>

        <!-- KOTAK PESAN ERROR LOGIN -->
        <div 
          id="login-error-alert" 
          class="hidden" 
          style="background: #fef2f2; border: 1px solid #fecaca; color: #b91c1c; padding: 0.7rem 0.85rem; border-radius: var(--radius-md); font-size: 0.78rem; font-weight: 500; margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;"
        >
          <span style="font-size: 1rem; line-height: 1;">⚠️</span>
          <span id="login-error-text">Username atau password salah!</span>
        </div>

        <form id="login-form">
          <div class="form-group">
            <label for="login-username">Username *</label>
            <input 
              type="text" 
              id="login-username" 
              class="input-control" 
              placeholder="Masukkan username..." 
              required 
              autocomplete="username"
              autofocus
            >
          </div>

          <div class="form-group" style="margin-bottom: 1.25rem;">
            <label for="login-password">Password *</label>
            <input 
              type="password" 
              id="login-password" 
              class="input-control" 
              placeholder="••••••••" 
              required 
              autocomplete="current-password"
            >
          </div>

          <button 
            type="submit" 
            id="btn-submit-login" 
            class="btn btn-primary" 
            style="width: 100%; justify-content: center; padding: 0.68rem; font-size: 0.85rem;"
          >
            Masuk ke Aplikasi
          </button>
        </form>

        <div style="text-align: center; margin-top: 1.25rem; padding-top: 0.85rem; border-top: 1px solid var(--border-color);">
          <p style="font-size: 0.7rem; color: var(--text-muted);">
            Mendukung Mode Offline-First setelah login pertama
          </p>
        </div>
      </div>
    </div>
  `;
}
