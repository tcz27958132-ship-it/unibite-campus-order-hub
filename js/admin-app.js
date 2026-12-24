// Separated Founder Master Admin Controller (admin.html)
// - Passcode protected so only the platform founder can add/manage vendors, store PINs, campus coordinates & phone blocks

import { UNIVERSITY_PRESETS, getCampusCenter } from './seed-data.js';
import { translate, buildTrilingualText, SUPPORTED_LANGS } from './i18n.js';
import { cloudStore } from './cloud-store.js';
import { renderAdminView } from './views/admin-view.js';

const LANG_KEY = 'unibite_lang_v1';
const ADMIN_AUTH_KEY = 'unibite_founder_logged_v2';

const uiState = {
  lang: SUPPORTED_LANGS.includes(localStorage.getItem(LANG_KEY))
    ? localStorage.getItem(LANG_KEY)
    : 'zh',
  isAuthenticated: sessionStorage.getItem(ADMIN_AUTH_KEY) === 'true'
};

function esc(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function showToast(message) {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => el.remove(), 3400);
}

function renderAdminLoginGate(lang) {
  return `
    <div class="login-gate-wrap">
      <div style="display:flex; align-items:center; gap:0.75rem; margin-bottom:0.85rem;">
        <div class="brand-logo">🎧</div>
        <div>
          <h2 style="font-size:1.2rem; font-weight:800;">${esc(translate(lang, 'adminLoginTitle'))}</h2>
        </div>
      </div>
      <p class="section-sub" style="margin-bottom:1.1rem;">${esc(translate(lang, 'adminLoginDesc'))}</p>

      <div class="form-group">
        <label for="admin-master-pin">${esc(translate(lang, 'adminPinLabel'))}</label>
        <input
          id="admin-master-pin"
          type="password"
          class="form-control"
          placeholder="${esc(translate(lang, 'adminPinPlaceholder'))}"
        />
      </div>

      <button class="btn-primary btn-block" style="margin-top:1.15rem;" data-action="admin-login-submit">
        🔐 ${esc(translate(lang, 'adminLoginBtn'))}
      </button>
    </div>
  `;
}

export function renderAdminApp() {
  const root = document.getElementById('app');
  if (!root) return;

  const lang = uiState.lang;
  document.documentElement.lang = lang;
  document.title = translate(lang, 'adminPageTitle');

  const state = cloudStore.getState();

  root.innerHTML = `
    <header class="top-navbar">
      <div class="navbar-inner">
        <div class="brand-block">
          <div class="brand-logo">🎧</div>
          <div>
            <div class="brand-title">${esc(translate(lang, 'adminPageTitle'))}</div>
          </div>
        </div>

        <div class="navbar-controls">
          ${uiState.isAuthenticated ? `
            <button class="btn-secondary btn-sm" data-action="admin-logout">
              ${esc(translate(lang, 'authLogoutBtn'))}
            </button>
          ` : ''}

          <div class="lang-switcher" role="group" aria-label="${esc(translate(lang, 'langGroupAria'))}">
            <button class="lang-btn ${lang === 'zh' ? 'active' : ''}" data-action="set-lang" data-lang="zh">中文</button>
            <button class="lang-btn ${lang === 'en' ? 'active' : ''}" data-action="set-lang" data-lang="en">English</button>
            <button class="lang-btn ${lang === 'ms' ? 'active' : ''}" data-action="set-lang" data-lang="ms">Bahasa Melayu</button>
          </div>
        </div>
      </div>
    </header>

    <main class="main-container">
      ${!uiState.isAuthenticated
        ? renderAdminLoginGate(lang)
        : renderAdminView({ lang, state })
      }
    </main>
  `;
}

document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;

  const action = btn.dataset.action;
  const lang = uiState.lang;
  const state = cloudStore.getState();

  if (action === 'set-lang') {
    if (SUPPORTED_LANGS.includes(btn.dataset.lang)) {
      uiState.lang = btn.dataset.lang;
      localStorage.setItem(LANG_KEY, uiState.lang);
      renderAdminApp();
    }
    return;
  }

  if (action === 'admin-login-submit') {
    const pinEl = document.getElementById('admin-master-pin');
    const entered = (pinEl ? pinEl.value : '').trim();
    const expected = String(state.founderAdminPin || '9999');
    if (entered !== expected) {
      showToast(translate(lang, 'adminWrongPinToast'));
      return;
    }
    uiState.isAuthenticated = true;
    sessionStorage.setItem(ADMIN_AUTH_KEY, 'true');
    renderAdminApp();
    return;
  }

  if (action === 'admin-logout') {
    uiState.isAuthenticated = false;
    sessionStorage.removeItem(ADMIN_AUTH_KEY);
    renderAdminApp();
    return;
  }

  if (!uiState.isAuthenticated) return;

  if (action === 'switch-campus-preset') {
    const campusId = btn.dataset.campusId;
    const preset = UNIVERSITY_PRESETS.find((p) => p.id === campusId);
    if (!preset) return;

    cloudStore.mutate((draft) => {
      draft.activeCampusId = preset.id;
      // Reposition demo vendor kitchens around the newly selected university campus streets
      const offsets = [
        [-0.0062, 0.0082],
        [-0.0075, -0.0052],
        [0.0071, -0.0060],
        [-0.0046, 0.0096]
      ];
      draft.vendors.forEach((v, idx) => {
        const [dLat, dLng] = offsets[idx % offsets.length];
        v.kitchenLat = Number((preset.center.lat + dLat).toFixed(6));
        v.kitchenLng = Number((preset.center.lng + dLng).toFixed(6));
      });
    });

    showToast(translate(lang, 'adminCampusSwitchToast'));
    renderAdminApp();
    return;
  }

  if (action === 'create-new-vendor') {
    const nameEl = document.getElementById('new-v-name');
    const catEl = document.getElementById('new-v-cat');
    const modeEl = document.getElementById('new-v-mode');
    const pinEl = document.getElementById('new-v-pin');

    const rawName = (nameEl ? nameEl.value : '').trim();
    const rawCat = (catEl ? catEl.value : '').trim();
    const mode = modeEl ? modeEl.value : 'daily_cutoff';
    const pin = (pinEl ? pinEl.value : '5555').trim() || '5555';

    if (!rawName) {
      showToast(translate(lang, 'merchantDishValidationWarn'));
      return;
    }

    const center = getCampusCenter(state);
    cloudStore.mutate((draft) => {
      draft.vendors.push({
        id: 'v-store-' + Date.now(),
        emoji: '🍽️',
        merchantPin: pin,
        mode,
        halal: true,
        cutoffTime: mode === 'daily_cutoff' ? '18:00' : '',
        deliveryFee: 0, // Zero delivery fee by default!
        kitchenLat: Number((center.lat - 0.005).toFixed(6)),
        kitchenLng: Number((center.lng + 0.006).toFixed(6)),
        name: buildTrilingualText(rawName, lang),
        categoryTag: rawCat
          ? buildTrilingualText(rawCat, lang)
          : {
              zh: '校园外卖入驻档口',
              en: 'Campus Partner Food Stall',
              ms: 'Gerai Rakan Makanan Kampus'
            },
        scheduleNote: {
          zh: '准时配送至校园各宿舍楼',
          en: 'Delivered directly to campus hostels',
          ms: 'Dihantar terus ke asrama kampus'
        },
        riderName: {
          zh: '本店专送员',
          en: 'Store Rider',
          ms: 'Penghantar Kedai'
        },
        dishVault: []
      });
    });

    showToast(translate(lang, 'adminVendorCreatedToast'));
    renderAdminApp();
    return;
  }

  if (action === 'delete-vendor') {
    const vendorId = btn.dataset.vendorId;
    cloudStore.mutate((draft) => {
      draft.vendors = draft.vendors.filter((v) => v.id !== vendorId);
    });
    renderAdminApp();
    return;
  }

  if (action === 'toggle-block-user') {
    const uid = btn.dataset.uid;
    cloudStore.mutate((draft) => {
      const u = draft.users.find((x) => x.uid === uid);
      if (u) u.blocked = !u.blocked;
    });
    renderAdminApp();
    return;
  }

  if (action === 'reset-demo-data') {
    cloudStore.resetDemoData();
    showToast(translate(lang, 'adminResetDoneToast'));
    renderAdminApp();
  }
});

cloudStore.subscribe(() => {
  renderAdminApp();
});

renderAdminApp();
