// Main Application Controller — UniBite Campus Order Call Center
// Coordinates Trilingual (ZH / EN / MS) Reactivity, 4 Role Portals, Google Cloud / Multi-Tab Store,
// Anti-No-Show Phone OTP Verification, Smart Dish Autocomplete, and Live Rider GPS Tracking.

import { CAMPUS_SPOTS } from './seed-data.js';
import { translate, localizeField, formatMoney, buildTrilingualText, SUPPORTED_LANGS } from './i18n.js';
import { cloudStore } from './cloud-store.js';
import { renderStudentView, getCutoffInfo } from './views/student-view.js';
import { renderMerchantView } from './views/merchant-view.js';
import { renderRiderView } from './views/rider-view.js';
import { renderAdminView } from './views/admin-view.js';

const LANG_KEY = 'unibite_lang_v1';

const uiState = {
  lang: SUPPORTED_LANGS.includes(localStorage.getItem(LANG_KEY))
    ? localStorage.getItem(LANG_KEY)
    : 'zh',
  role: 'student', // 'student' | 'merchant' | 'rider' | 'admin'
  vendorFilter: 'all',
  selectedVendorId: 'v-uncle-lim',
  merchantVendorId: 'v-uncle-lim',
  cartVendorId: null,
  cart: [],
  checkoutSpotId: 'spot-hostel-a',
  checkoutPaymentMethod: 'cod_cash',
  checkoutNote: '',

  // Merchant Smart Autocomplete state
  dishSearchInput: '',
  showDishAutocomplete: false,
  newDishPrice: '8.80',
  newDishDesc: '',

  // Modals
  showAuthModal: false,
  showCloudModal: false,
  showWaModal: false,
  otpInput: '8888'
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
  setTimeout(() => {
    el.remove();
  }, 3400);
}

function setLanguage(nextLang) {
  if (!SUPPORTED_LANGS.includes(nextLang)) return;
  uiState.lang = nextLang;
  localStorage.setItem(LANG_KEY, nextLang);
  document.documentElement.lang = nextLang;
  document.title = translate(nextLang, 'pageTitle');
  renderApp();
}

function renderAuthModal(lang, currentUser) {
  if (!uiState.showAuthModal) return '';
  return `
    <div class="modal-backdrop" data-action="backdrop-close">
      <div class="modal-card" onclick="event.stopPropagation()">
        <div class="modal-head">
          <h3>🔐 ${esc(translate(lang, 'authModalTitle'))}</h3>
          <button class="btn-secondary btn-sm" data-action="close-modals">✕ ${esc(translate(lang, 'closeBtn'))}</button>
        </div>
        <p class="section-sub" style="margin-bottom:0.9rem;">${esc(translate(lang, 'authModalDesc'))}</p>

        <div style="display:flex; flex-wrap:wrap; gap:0.5rem; margin-bottom:0.9rem;">
          <button class="btn-primary btn-sm" data-action="google-quick-signin">
            🌐 ${esc(translate(lang, 'authSignInGoogleBtn'))}
          </button>
          <button class="btn-secondary btn-sm" data-action="switch-guest-mode">
            👤 ${esc(translate(lang, 'authContinueGuestBtn'))}
          </button>
        </div>

        <div style="background:#f8fafc; padding:0.55rem 0.75rem; border-radius:8px; font-size:0.78rem; color:#475569; margin-bottom:0.75rem;">
          ${esc(translate(lang, 'authAccountUidLabel'))}: <code>#${esc(String(currentUser.uid).replace(/\D/g, '') || '882019')}</code>
          · ${esc(translate(lang, 'authTrustScore'))}: <strong>${currentUser.trustScore}</strong>
        </div>

        <div class="form-group">
          <label for="auth-name-input">${esc(translate(lang, 'authStudentNameLabel'))}</label>
          <input
            id="auth-name-input"
            type="text"
            class="form-control"
            value="${esc(localizeField(lang, currentUser.name))}"
            placeholder="${esc(translate(lang, 'authStudentNamePlaceholder'))}"
          />
        </div>

        <div class="form-group">
          <label for="auth-phone-input">${esc(translate(lang, 'authPhoneLabel'))}</label>
          <div style="display:flex; gap:0.5rem;">
            <input
              id="auth-phone-input"
              type="tel"
              class="form-control"
              value="${esc(currentUser.phone || '')}"
              placeholder="${esc(translate(lang, 'authPhonePlaceholder'))}"
            />
            <button class="btn-secondary btn-sm" style="white-space:nowrap;" data-action="send-demo-otp">
              ${esc(translate(lang, 'authSendOtpBtn'))}
            </button>
          </div>
        </div>

        <div class="form-group">
          <label for="auth-otp-input">${esc(translate(lang, 'authOtpLabel'))}</label>
          <input
            id="auth-otp-input"
            type="text"
            class="form-control"
            value="${esc(uiState.otpInput)}"
            placeholder="${esc(translate(lang, 'authOtpPlaceholder'))}"
          />
        </div>

        <div class="form-group">
          <label for="auth-spot-select">${esc(translate(lang, 'authDefaultSpotLabel'))}</label>
          <select id="auth-spot-select" class="form-control">
            ${CAMPUS_SPOTS.map((s) => `
              <option value="${esc(s.id)}" ${currentUser.defaultSpotId === s.id ? 'selected' : ''}>
                ${esc(localizeField(lang, s.name))}
              </option>
            `).join('')}
          </select>
        </div>

        <button class="btn-primary btn-block" style="margin-top:1rem;" data-action="save-phone-binding">
          ✅ ${esc(translate(lang, 'authSaveProfileBtn'))}
        </button>
      </div>
    </div>
  `;
}

function renderCloudModal(lang) {
  if (!uiState.showCloudModal) return '';
  const currentCfg = cloudStore.firebaseConfig
    ? JSON.stringify(cloudStore.firebaseConfig, null, 2)
    : '';
  return `
    <div class="modal-backdrop" data-action="backdrop-close">
      <div class="modal-card" onclick="event.stopPropagation()">
        <div class="modal-head">
          <h3>☁️ ${esc(translate(lang, 'cloudModalTitle'))}</h3>
          <button class="btn-secondary btn-sm" data-action="close-modals">✕ ${esc(translate(lang, 'closeBtn'))}</button>
        </div>
        <p class="section-sub" style="margin-bottom:0.85rem;">${esc(translate(lang, 'cloudModalDesc'))}</p>
        <div class="form-group">
          <label for="firebase-json-Area">${esc(translate(lang, 'cloudJsonLabel'))}</label>
          <textarea
            id="firebase-json-area"
            class="form-control"
            rows="7"
            placeholder='{"apiKey":"...","authDomain":"...","projectId":"..."}'
          >${esc(currentCfg)}</textarea>
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:0.55rem; margin-top:0.95rem;">
          <button class="btn-primary" data-action="save-cloud-config">${esc(translate(lang, 'cloudSaveBtn'))}</button>
          <button class="btn-secondary" data-action="clear-cloud-config">${esc(translate(lang, 'cloudClearBtn'))}</button>
        </div>
      </div>
    </div>
  `;
}

function buildGroupAnnouncementText(lang, vendor) {
  const active = vendor.dishVault.filter((d) => d.activeToday);
  const url = typeof window !== 'undefined' ? window.location.href.split('#')[0] : '';
  const dishLines = active
    .map((d, i) => `${i + 1}. ${d.emoji} ${localizeField(lang, d.name)} — ${formatMoney(lang, d.price)}`)
    .join('\n');

  if (lang === 'zh') {
    const cutoffLine = vendor.mode === 'daily_cutoff'
      ? `⏰ 今日截单时间：${vendor.cutoffTime}`
      : `✅ 全天接单 · 支持货到付款`;
    return `【${localizeField(lang, vendor.name)} · 今日在线菜单】\n${cutoffLine}\n🚚 ${localizeField(lang, vendor.scheduleNote)}\n\n${dishLines}\n\n👉 无需再群内接龙，点击下方平台直接下单并查看骑手实时位置：\n${url}`;
  }
  if (lang === 'ms') {
    const cutoffLine = vendor.mode === 'daily_cutoff'
      ? `⏰ Masa Tutup Pesanan: ${vendor.cutoffTime}`
      : `✅ Tiada Masa Tutup · Sokong Bayar Waktu Terima`;
    return `[${localizeField(lang, vendor.name)} · Menu Hari Ini]\n${cutoffLine}\n🚚 ${localizeField(lang, vendor.scheduleNote)}\n\n${dishLines}\n\n👉 Pesan terus & pantau lokasi langsung penghantar di pautan ini:\n${url}`;
  }
  const cutoffLine = vendor.mode === 'daily_cutoff'
    ? `⏰ Order Cutoff Today: ${vendor.cutoffTime}`
    : `✅ Open for Cash-on-Delivery Orders`;
  return `[${localizeField(lang, vendor.name)} · Today Menu]\n${cutoffLine}\n🚚 ${localizeField(lang, vendor.scheduleNote)}\n\n${dishLines}\n\n👉 Order directly & track live rider GPS location here:\n${url}`;
}

function renderWaModal(lang, state) {
  if (!uiState.showWaModal) return '';
  const vendor = state.vendors.find((v) => v.id === uiState.merchantVendorId) || state.vendors[0];
  const text = buildGroupAnnouncementText(lang, vendor);
  return `
    <div class="modal-backdrop" data-action="backdrop-close">
      <div class="modal-card" onclick="event.stopPropagation()">
        <div class="modal-head">
          <h3>📢 ${esc(translate(lang, 'waModalTitle'))}</h3>
          <button class="btn-secondary btn-sm" data-action="close-modals">✕ ${esc(translate(lang, 'closeBtn'))}</button>
        </div>
        <p class="section-sub" style="margin-bottom:0.8rem;">${esc(translate(lang, 'waModalDesc'))}</p>
        <textarea id="wa-share-textarea" class="form-control" rows="9" readonly>${esc(text)}</textarea>
        <button class="btn-primary btn-block" style="margin-top:0.85rem;" data-action="copy-wa-post">
          📋 ${esc(translate(lang, 'waCopyBtn'))}
        </button>
      </div>
    </div>
  `;
}

export function renderApp() {
  const root = document.getElementById('app');
  if (!root) return;

  const lang = uiState.lang;
  document.documentElement.lang = lang;
  document.title = translate(lang, 'pageTitle');

  const state = cloudStore.getState();
  const currentUser = cloudStore.getCurrentUser();

  const merchantActiveCount = state.orders.filter(
    (o) => o.status === 'pending' || o.status === 'preparing'
  ).length;
  const riderQueueCount = state.orders.filter(
    (o) => o.status === 'ready_pickup' || o.status === 'delivering' || o.status === 'delivered_unpaid'
  ).length;

  let mainViewHtml = '';
  if (uiState.role === 'student') {
    mainViewHtml = renderStudentView({ lang, state, currentUser, uiState });
  } else if (uiState.role === 'merchant') {
    mainViewHtml = renderMerchantView({ lang, state, uiState });
  } else if (uiState.role === 'rider') {
    mainViewHtml = renderRiderView({ lang, state });
  } else {
    mainViewHtml = renderAdminView({ lang, state });
  }

  // Preserve active input focus if typing in dish autocomplete
  const activeId = document.activeElement ? document.activeElement.id : null;
  const selStart = document.activeElement && typeof document.activeElement.selectionStart === 'number'
    ? document.activeElement.selectionStart
    : null;

  root.innerHTML = `
    <header class="top-navbar">
      <div class="navbar-inner">
        <div class="brand-block">
          <div class="brand-logo">🍱</div>
          <div>
            <div class="brand-title">${esc(translate(lang, 'brandName'))}</div>
            <div class="brand-sub">${esc(translate(lang, 'brandSubtitle'))}</div>
          </div>
        </div>

        <div class="navbar-controls">
          <button class="cloud-chip" data-action="open-cloud-modal">
            <span class="cloud-dot"></span>
            <span>${esc(translate(lang, cloudStore.isFirebaseLive ? 'cloudBadgeLive' : 'cloudBadgeSandbox'))}</span>
          </button>

          <button class="auth-btn" data-action="open-auth-modal">
            <span>${currentUser.authType === 'google' ? '🌐' : '👤'} ${esc(localizeField(lang, currentUser.name))}</span>
            <span class="phone-pill ${currentUser.phoneVerified ? 'ok' : 'warn'}">
              ${esc(translate(lang, currentUser.phoneVerified ? 'authPhoneBound' : 'authPhoneUnbound'))}
            </span>
          </button>

          <div class="lang-switcher" role="group" aria-label="${esc(translate(lang, 'langGroupAria'))}">
            <button class="lang-btn ${lang === 'zh' ? 'active' : ''}" data-action="set-lang" data-lang="zh">中文</button>
            <button class="lang-btn ${lang === 'en' ? 'active' : ''}" data-action="set-lang" data-lang="en">English</button>
            <button class="lang-btn ${lang === 'ms' ? 'active' : ''}" data-action="set-lang" data-lang="ms">Bahasa Melayu</button>
          </div>
        </div>
      </div>

      <div class="role-subbar">
        <div class="role-subbar-inner">
          <span class="role-hint">${esc(translate(lang, 'roleSwitchHint'))}</span>
          <div class="role-tabs">
            <button class="role-tab ${uiState.role === 'student' ? 'active' : ''}" data-action="set-role" data-role="student">
              🍱 ${esc(translate(lang, 'roleStudent'))}
            </button>
            <button class="role-tab ${uiState.role === 'merchant' ? 'active' : ''}" data-action="set-role" data-role="merchant">
              👨‍🍳 ${esc(translate(lang, 'roleMerchant'))}
              ${merchantActiveCount > 0 ? `<span class="badge-counter">${merchantActiveCount}</span>` : ''}
            </button>
            <button class="role-tab ${uiState.role === 'rider' ? 'active' : ''}" data-action="set-role" data-role="rider">
              🛵 ${esc(translate(lang, 'roleRider'))}
              ${riderQueueCount > 0 ? `<span class="badge-counter">${riderQueueCount}</span>` : ''}
            </button>
            <button class="role-tab ${uiState.role === 'admin' ? 'active' : ''}" data-action="set-role" data-role="admin">
              🎧 ${esc(translate(lang, 'roleAdmin'))}
            </button>
          </div>
        </div>
      </div>
    </header>

    <main class="main-container">
      ${mainViewHtml}
    </main>

    ${renderAuthModal(lang, currentUser)}
    ${renderCloudModal(lang)}
    ${renderWaModal(lang, state)}
  `;

  if (activeId) {
    const restored = document.getElementById(activeId);
    if (restored) {
      restored.focus();
      if (selStart !== null && typeof restored.setSelectionRange === 'function') {
        try {
          restored.setSelectionRange(selStart, selStart);
        } catch (_) {}
      }
    }
  }
}

// Event Delegation
document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) {
    if (uiState.showDishAutocomplete && !e.target.closest('.autocomplete-wrap')) {
      uiState.showDishAutocomplete = false;
      renderApp();
    }
    return;
  }

  const action = btn.dataset.action;
  const lang = uiState.lang;
  const state = cloudStore.getState();

  if (action === 'set-lang') {
    setLanguage(btn.dataset.lang);
    return;
  }

  if (action === 'set-role') {
    uiState.role = btn.dataset.role;
    uiState.showDishAutocomplete = false;
    renderApp();
    return;
  }

  if (action === 'filter-vendors') {
    uiState.vendorFilter = btn.dataset.filter;
    renderApp();
    return;
  }

  if (action === 'select-vendor') {
    uiState.selectedVendorId = btn.dataset.vendorId;
    renderApp();
    return;
  }

  if (action === 'add-to-cart') {
    const vendorId = btn.dataset.vendorId;
    const dishId = btn.dataset.dishId;
    const vendor = state.vendors.find((v) => v.id === vendorId);
    if (!vendor) return;
    const cutoff = getCutoffInfo(vendor);
    if (!cutoff.isOpen) return;

    const dish = vendor.dishVault.find((d) => d.id === dishId);
    if (!dish) return;

    if (uiState.cart.length > 0 && uiState.cartVendorId !== vendorId) {
      const ok = window.confirm(translate(lang, 'cartSwitchVendorConfirm'));
      if (!ok) return;
      uiState.cart = [];
    }

    uiState.cartVendorId = vendorId;
    uiState.selectedVendorId = vendorId;
    const existing = uiState.cart.find((c) => c.dishId === dishId);
    if (existing) {
      existing.qty += 1;
    } else {
      uiState.cart.push({
        dishId: dish.id,
        name: structuredClone(dish.name),
        price: Number(dish.price),
        qty: 1
      });
    }
    showToast(translate(lang, 'addedToast', { dish: localizeField(lang, dish.name) }));
    renderApp();
    return;
  }

  if (action === 'cart-qty') {
    const dishId = btn.dataset.dishId;
    const delta = Number(btn.dataset.delta);
    const item = uiState.cart.find((c) => c.dishId === dishId);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) {
      uiState.cart = uiState.cart.filter((c) => c.dishId !== dishId);
    }
    if (uiState.cart.length === 0) {
      uiState.cartVendorId = null;
    }
    renderApp();
    return;
  }

  if (action === 'clear-cart') {
    uiState.cart = [];
    uiState.cartVendorId = null;
    renderApp();
    return;
  }

  if (action === 'open-auth-modal') {
    uiState.showAuthModal = true;
    renderApp();
    return;
  }

  if (action === 'open-cloud-modal') {
    uiState.showCloudModal = true;
    renderApp();
    return;
  }

  if (action === 'open-wa-share') {
    uiState.showWaModal = true;
    renderApp();
    return;
  }

  if (action === 'close-modals' || action === 'backdrop-close') {
    uiState.showAuthModal = false;
    uiState.showCloudModal = false;
    uiState.showWaModal = false;
    renderApp();
    return;
  }

  if (action === 'google-quick-signin') {
    cloudStore.signInWithGoogleAccount().then(() => {
      renderApp();
    });
    return;
  }

  if (action === 'switch-guest-mode') {
    cloudStore.switchToGuestMode().then(() => {
      uiState.showAuthModal = false;
      renderApp();
    });
    return;
  }

  if (action === 'send-demo-otp') {
    uiState.otpInput = '8888';
    showToast(translate(lang, 'authOtpSentToast'));
    renderApp();
    return;
  }

  if (action === 'save-phone-binding') {
    const nameEl = document.getElementById('auth-name-input');
    const phoneEl = document.getElementById('auth-phone-input');
    const otpEl = document.getElementById('auth-otp-input');
    const spotEl = document.getElementById('auth-spot-select');

    const nameStr = (nameEl ? nameEl.value : '').trim();
    const phoneStr = (phoneEl ? phoneEl.value : '').trim();
    const otpStr = (otpEl ? otpEl.value : '').trim();
    const digits = phoneStr.replace(/\D/g, '');

    if (!nameStr || digits.length < 8) {
      showToast(translate(lang, 'authInvalidPhoneToast'));
      return;
    }
    if (otpStr !== '8888') {
      showToast(translate(lang, 'authInvalidOtpToast'));
      return;
    }

    const res = cloudStore.bindPhoneAndProfile({
      nameStr,
      phoneStr,
      defaultSpotId: spotEl ? spotEl.value : 'spot-hostel-a',
      promoteToGoogle: true
    });

    if (!res.ok && res.reason === 'blocked') {
      showToast(translate(lang, 'authBlockedWarning'));
      return;
    }

    uiState.checkoutSpotId = res.user.defaultSpotId;
    uiState.showAuthModal = false;
    showToast(translate(lang, 'authBindSuccessToast'));
    renderApp();
    return;
  }

  if (action === 'submit-order') {
    const user = cloudStore.getCurrentUser();
    if (!user.phoneVerified || !user.phone) {
      uiState.showAuthModal = true;
      renderApp();
      return;
    }
    if (user.blocked) {
      showToast(translate(lang, 'authBlockedWarning'));
      return;
    }

    const vendor = state.vendors.find((v) => v.id === uiState.cartVendorId);
    if (!vendor || uiState.cart.length === 0) return;

    const cutoff = getCutoffInfo(vendor);
    if (!cutoff.isOpen) {
      showToast(translate(lang, 'menuClosedNotice'));
      return;
    }

    const subtotal = uiState.cart.reduce((s, i) => s + i.price * i.qty, 0);
    const deliveryFee = Number(vendor.deliveryFee || 0);
    const total = subtotal + deliveryFee;
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const orderId = String(2082 + state.orders.length);
    const pin = String(Math.floor(1000 + Math.random() * 9000));

    const noteObj = uiState.checkoutNote.trim()
      ? {
          zh: uiState.checkoutNote.trim(),
          en: uiState.checkoutNote.trim(),
          ms: uiState.checkoutNote.trim()
        }
      : null;

    cloudStore.mutate((draft) => {
      draft.orders.unshift({
        id: orderId,
        pin,
        studentUid: user.uid,
        studentName: structuredClone(user.name),
        studentPhone: user.phone,
        studentTrust: user.trustScore,
        vendorId: vendor.id,
        vendorName: structuredClone(vendor.name),
        riderName: structuredClone(vendor.riderName),
        spotId: uiState.checkoutSpotId,
        paymentMethod: uiState.checkoutPaymentMethod,
        note: noteObj,
        items: structuredClone(uiState.cart),
        subtotal,
        deliveryFee,
        total,
        status: 'pending',
        riderProgress: 0,
        lastGpsTimestamp: Date.now(),
        deliveryProof: null,
        studentMarkedPaid: false,
        createdAt: timeStr
      });

      // Increment live dish popularity counter
      const vDraft = draft.vendors.find((v) => v.id === vendor.id);
      if (vDraft) {
        for (const item of uiState.cart) {
          const dDraft = vDraft.dishVault.find((d) => d.id === item.dishId);
          if (dDraft) {
            dDraft.soldCount = (dDraft.soldCount || 0) + item.qty;
          }
        }
      }
    });

    uiState.cart = [];
    uiState.cartVendorId = null;
    uiState.checkoutNote = '';
    showToast(translate(lang, 'orderSuccessToast'));
    renderApp();
    return;
  }

  if (action === 'student-confirm-pay') {
    const orderId = btn.dataset.orderId;
    cloudStore.mutate((draft) => {
      const ord = draft.orders.find((o) => o.id === orderId);
      if (ord && ord.status === 'delivered_unpaid') {
        ord.studentMarkedPaid = true;
      }
    });
    showToast(translate(lang, 'studentPaidToast'));
    renderApp();
    return;
  }

  // Merchant Actions
  if (action === 'merchant-set-status') {
    const orderId = btn.dataset.orderId;
    const nextStatus = btn.dataset.status;
    cloudStore.mutate((draft) => {
      const ord = draft.orders.find((o) => o.id === orderId);
      if (ord) {
        ord.status = nextStatus;
        ord.lastGpsTimestamp = Date.now();
      }
    });
    renderApp();
    return;
  }

  if (action === 'save-vendor-settings') {
    const modeEl = document.getElementById('m-mode-select');
    const cutoffEl = document.getElementById('m-cutoff-time');
    const schedEl = document.getElementById('m-schedule-note');
    cloudStore.mutate((draft) => {
      const v = draft.vendors.find((x) => x.id === uiState.merchantVendorId);
      if (v) {
        if (modeEl) v.mode = modeEl.value;
        if (cutoffEl && v.mode === 'daily_cutoff') v.cutoffTime = cutoffEl.value;
        if (schedEl && schedEl.value.trim()) {
          v.scheduleNote[lang] = schedEl.value.trim();
        }
      }
    });
    showToast(translate(lang, 'merchantSettingsSavedToast'));
    renderApp();
    return;
  }

  if (action === 'pick-autocomplete-dish') {
    const dishId = btn.dataset.dishId;
    let restoredDish = null;
    cloudStore.mutate((draft) => {
      const v = draft.vendors.find((x) => x.id === uiState.merchantVendorId);
      if (!v) return;
      const d = v.dishVault.find((x) => x.id === dishId);
      if (d) {
        d.activeToday = true;
        restoredDish = d;
      }
    });
    uiState.dishSearchInput = '';
    uiState.showDishAutocomplete = false;
    if (restoredDish) {
      showToast(translate(lang, 'merchantDishRestoredToast', { dish: localizeField(lang, restoredDish.name) }));
    }
    renderApp();
    return;
  }

  if (action === 'toggle-vault-dish') {
    const dishId = btn.dataset.dishId;
    const makeActive = btn.dataset.active === 'true';
    let targetDish = null;
    cloudStore.mutate((draft) => {
      const v = draft.vendors.find((x) => x.id === uiState.merchantVendorId);
      if (!v) return;
      const d = v.dishVault.find((x) => x.id === dishId);
      if (d) {
        d.activeToday = makeActive;
        targetDish = d;
      }
    });
    if (targetDish) {
      showToast(
        translate(
          lang,
          makeActive ? 'merchantDishRestoredToast' : 'merchantDishRemovedToast',
          { dish: localizeField(lang, targetDish.name) }
        )
      );
    }
    renderApp();
    return;
  }

  if (action === 'publish-new-dish') {
    const nameInput = document.getElementById('merchant-dish-input');
    const priceInput = document.getElementById('merchant-dish-price');
    const descInput = document.getElementById('merchant-dish-desc');

    const rawName = (nameInput ? nameInput.value : uiState.dishSearchInput).trim();
    const rawPrice = Number(priceInput ? priceInput.value : uiState.newDishPrice);
    const rawDesc = (descInput ? descInput.value : uiState.newDishDesc).trim();

    if (!rawName || Number.isNaN(rawPrice) || rawPrice <= 0) {
      showToast(translate(lang, 'merchantDishValidationWarn'));
      return;
    }

    cloudStore.mutate((draft) => {
      const v = draft.vendors.find((x) => x.id === uiState.merchantVendorId);
      if (!v) return;

      // Check if an identical dish already exists in vault
      const existing = v.dishVault.find(
        (d) =>
          d.name.zh.toLowerCase() === rawName.toLowerCase() ||
          d.name.en.toLowerCase() === rawName.toLowerCase() ||
          d.name.ms.toLowerCase() === rawName.toLowerCase()
      );
      if (existing) {
        existing.activeToday = true;
        existing.price = rawPrice;
        return;
      }

      const trilingualName = buildTrilingualText(rawName, lang);
      const trilingualDesc = rawDesc
        ? buildTrilingualText(rawDesc, lang)
        : {
            zh: '主厨今日新鲜现做推荐配菜',
            en: 'Chef fresh daily cooked campus special',
            ms: 'Hidangan segar masakan harian pilihan tukang masak'
          };

      v.dishVault.unshift({
        id: 'd-custom-' + Date.now(),
        emoji: '🍲',
        price: rawPrice,
        soldCount: 1,
        activeToday: true,
        name: trilingualName,
        desc: trilingualDesc
      });
    });

    uiState.dishSearchInput = '';
    uiState.newDishDesc = '';
    uiState.showDishAutocomplete = false;
    showToast(translate(lang, 'merchantDishCreatedToast'));
    renderApp();
    return;
  }

  if (action === 'copy-wa-post') {
    const area = document.getElementById('wa-share-textarea');
    if (area && navigator.clipboard) {
      navigator.clipboard.writeText(area.value).catch(() => {});
    }
    showToast(translate(lang, 'waCopiedToast'));
    return;
  }

  // Rider Actions
  if (action === 'rider-start-delivery') {
    const orderId = btn.dataset.orderId;
    cloudStore.mutate((draft) => {
      const ord = draft.orders.find((o) => o.id === orderId);
      if (ord) {
        ord.status = 'delivering';
        ord.riderProgress = 22;
        ord.lastGpsTimestamp = Date.now();
      }
    });
    showToast(translate(lang, 'riderGpsUpdatedToast'));
    renderApp();
    return;
  }

  if (action === 'rider-step-gps') {
    const orderId = btn.dataset.orderId;
    const nextPct = Number(btn.dataset.progress);
    cloudStore.mutate((draft) => {
      const ord = draft.orders.find((o) => o.id === orderId);
      if (ord) {
        ord.riderProgress = nextPct;
        ord.lastGpsTimestamp = Date.now();
      }
    });
    showToast(translate(lang, 'riderGpsUpdatedToast'));
    renderApp();
    return;
  }

  if (action === 'rider-real-gps') {
    const orderId = btn.dataset.orderId;
    const updateProgress = (pct) => {
      cloudStore.mutate((draft) => {
        const ord = draft.orders.find((o) => o.id === orderId);
        if (ord) {
          ord.riderProgress = pct;
          ord.lastGpsTimestamp = Date.now();
        }
      });
      showToast(translate(lang, 'riderGpsUpdatedToast'));
      renderApp();
    };
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        () => updateProgress(82),
        () => updateProgress(78),
        { timeout: 3000 }
      );
    } else {
      updateProgress(78);
    }
    return;
  }

  if (action === 'rider-submit-checkin') {
    const orderId = btn.dataset.orderId;
    const typeSelect = document.getElementById(`proof-type-${orderId}`);
    const noteInput = document.getElementById(`proof-note-${orderId}`);
    const proofKey = typeSelect ? typeSelect.value : 'handover';
    const extraNote = (noteInput ? noteInput.value : '').trim();

    const proofTemplates = {
      handover: {
        zh: translate('zh', 'riderProofOptHandover'),
        en: translate('en', 'riderProofOptHandover'),
        ms: translate('ms', 'riderProofOptHandover')
      },
      desk: {
        zh: translate('zh', 'riderProofOptDesk'),
        en: translate('en', 'riderProofOptDesk'),
        ms: translate('ms', 'riderProofOptDesk')
      },
      guard: {
        zh: translate('zh', 'riderProofOptGuard'),
        en: translate('en', 'riderProofOptGuard'),
        ms: translate('ms', 'riderProofOptGuard')
      }
    };

    const baseProof = proofTemplates[proofKey] || proofTemplates.handover;
    const finalNote = {
      zh: extraNote ? `${baseProof.zh}（${extraNote}）` : baseProof.zh,
      en: extraNote ? `${baseProof.en} (${extraNote})` : baseProof.en,
      ms: extraNote ? `${baseProof.ms} (${extraNote})` : baseProof.ms
    };

    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    cloudStore.mutate((draft) => {
      const ord = draft.orders.find((o) => o.id === orderId);
      if (ord) {
        ord.status = 'delivered_unpaid';
        ord.riderProgress = 100;
        ord.lastGpsTimestamp = Date.now();
        ord.deliveryProof = {
          time: timeStr,
          note: finalNote
        };
      }
    });
    showToast(translate(lang, 'riderCheckinSuccessToast'));
    renderApp();
    return;
  }

  if (action === 'confirm-payment-settled') {
    const orderId = btn.dataset.orderId;
    cloudStore.mutate((draft) => {
      const ord = draft.orders.find((o) => o.id === orderId);
      if (ord) {
        ord.status = 'completed';
        const usr = draft.users.find((u) => u.uid === ord.studentUid);
        if (usr && !usr.blocked) {
          usr.trustScore = Math.min(150, (usr.trustScore || 100) + 2);
        }
      }
    });
    showToast(translate(lang, 'riderOrderCompletedToast'));
    renderApp();
    return;
  }

  // Admin Actions
  if (action === 'toggle-block-user') {
    const uid = btn.dataset.uid;
    cloudStore.mutate((draft) => {
      const u = draft.users.find((x) => x.uid === uid);
      if (u) {
        u.blocked = !u.blocked;
      }
    });
    renderApp();
    return;
  }

  if (action === 'reset-demo-data') {
    cloudStore.resetDemoData();
    uiState.cart = [];
    uiState.cartVendorId = null;
    showToast(translate(lang, 'adminResetDoneToast'));
    renderApp();
    return;
  }

  if (action === 'save-cloud-config') {
    const area = document.getElementById('firebase-json-area');
    try {
      const parsed = JSON.parse(area.value);
      cloudStore.saveFirebaseConfig(parsed);
      uiState.showCloudModal = false;
      showToast(translate(lang, 'cloudSavedToast'));
      renderApp();
    } catch (_) {
      showToast(translate(lang, 'cloudInvalidFormatToast'));
    }
    return;
  }

  if (action === 'clear-cloud-config') {
    cloudStore.saveFirebaseConfig(null);
    uiState.showCloudModal = false;
    showToast(translate(lang, 'cloudSavedToast'));
    renderApp();
  }
});

// Input & Select Reactive Bindings
document.addEventListener('focusin', (e) => {
  if (e.target && e.target.id === 'merchant-dish-input') {
    if (!uiState.showDishAutocomplete) {
      uiState.showDishAutocomplete = true;
      renderApp();
    }
  }
});

document.addEventListener('input', (e) => {
  const el = e.target;
  if (!el) return;

  if (el.id === 'merchant-dish-input') {
    uiState.dishSearchInput = el.value;
    uiState.showDishAutocomplete = true;
    renderApp();
    return;
  }

  if (el.id === 'merchant-dish-price') {
    uiState.newDishPrice = el.value;
    return;
  }

  if (el.id === 'merchant-dish-desc') {
    uiState.newDishDesc = el.value;
    return;
  }

  if (el.dataset.bind) {
    uiState[el.dataset.bind] = el.value;
    if (el.dataset.bind === 'merchantVendorId') {
      uiState.dishSearchInput = '';
      uiState.showDishAutocomplete = false;
      renderApp();
    }
    return;
  }

  if (el.dataset.action === 'rider-slider-gps') {
    const orderId = el.dataset.orderId;
    const pct = Number(el.value);
    cloudStore.mutate((draft) => {
      const ord = draft.orders.find((o) => o.id === orderId);
      if (ord) {
        ord.riderProgress = pct;
        ord.lastGpsTimestamp = Date.now();
      }
    });
  }
});

document.addEventListener('change', (e) => {
  const el = e.target;
  if (el && el.dataset.action === 'change-vendor-mode') {
    cloudStore.mutate((draft) => {
      const v = draft.vendors.find((x) => x.id === uiState.merchantVendorId);
      if (v) {
        v.mode = el.value;
        if (v.mode === 'daily_cutoff' && !v.cutoffTime) {
          v.cutoffTime = '17:30';
        }
      }
    });
    renderApp();
  }
});

cloudStore.subscribe(() => {
  renderApp();
});

renderApp();
