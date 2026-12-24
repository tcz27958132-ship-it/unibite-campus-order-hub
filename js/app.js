// Pure Student Portal Controller (index.html)
// - ZERO Merchant / Rider / Admin controls exposed on this page!
// - ZERO cluttery "Cloud Real-Time Mode" developer badge!
// - Step 1 on entry: Choose Vendor directly (or jump straight to a vendor via ?vendor=<id> WhatsApp link)

import { getCampusSpots } from './seed-data.js';
import { translate, localizeField, SUPPORTED_LANGS } from './i18n.js';
import { cloudStore } from './cloud-store.js';
import { renderStudentView, getCutoffInfo } from './views/student-view.js';
import { mountAllLiveMaps, interpolateGps } from './campus-map.js';

const LANG_KEY = 'unibite_lang_v1';

// Check if student clicked a direct vendor link shared in a WhatsApp group (?vendor=v-uncle-lim)
const urlVendorParam = typeof window !== 'undefined'
  ? new URLSearchParams(window.location.search).get('vendor')
  : null;

const uiState = {
  lang: SUPPORTED_LANGS.includes(localStorage.getItem(LANG_KEY))
    ? localStorage.getItem(LANG_KEY)
    : 'zh',
  studentScreen: urlVendorParam ? 'store' : 'vendors', // 'vendors' | 'store' | 'orders'
  vendorFilter: 'all',
  selectedVendorId: urlVendorParam || null,
  cartVendorId: null,
  cart: [],
  checkoutSpotId: 'spot-hostel-a',
  checkoutPaymentMethod: 'cod_cash',
  checkoutNote: '',
  showAuthModal: false,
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
  setTimeout(() => el.remove(), 3400);
}

function setLanguage(nextLang) {
  if (!SUPPORTED_LANGS.includes(nextLang)) return;
  uiState.lang = nextLang;
  localStorage.setItem(LANG_KEY, nextLang);
  renderStudentApp();
}

function renderAuthModal(lang, state, currentUser) {
  if (!uiState.showAuthModal) return '';
  const spots = getCampusSpots(state);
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
            ${spots.map((s) => `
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

export function renderStudentApp() {
  const root = document.getElementById('app');
  if (!root) return;

  const lang = uiState.lang;
  document.documentElement.lang = lang;
  document.title = translate(lang, 'pageTitle');

  const state = cloudStore.getState();
  const currentUser = cloudStore.getCurrentUser();
  const activeMyOrdersCount = state.orders.filter(
    (o) =>
      (o.studentUid === currentUser.uid || currentUser.uid.startsWith('guest-')) &&
      o.status !== 'completed'
  ).length;

  root.innerHTML = `
    <header class="top-navbar">
      <div class="navbar-inner">
        <div class="brand-block" style="cursor:pointer;" data-action="back-to-vendors">
          <div class="brand-logo">🍱</div>
          <div>
            <div class="brand-title">${esc(translate(lang, 'brandName'))}</div>
            <div class="brand-sub">${esc(translate(lang, 'brandSubtitle'))}</div>
          </div>
        </div>

        <div class="navbar-controls">
          <button
            class="role-tab ${uiState.studentScreen !== 'orders' ? 'active' : ''}"
            data-action="back-to-vendors"
          >
            🏪 ${esc(translate(lang, 'navChooseVendorTab'))}
          </button>

          <button
            class="role-tab ${uiState.studentScreen === 'orders' ? 'active' : ''}"
            data-action="open-my-orders"
          >
            🛰️ ${esc(translate(lang, 'navMyOrdersTab'))}
            ${activeMyOrdersCount > 0 ? `<span class="badge-counter">${activeMyOrdersCount}</span>` : ''}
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
    </header>

    <main class="main-container">
      ${renderStudentView({ lang, state, currentUser, uiState })}
    </main>

    ${renderAuthModal(lang, state, currentUser)}
  `;

  if (uiState.studentScreen === 'orders') {
    mountAllLiveMaps();
  }
}

document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;

  const action = btn.dataset.action;
  const lang = uiState.lang;
  const state = cloudStore.getState();

  if (action === 'set-lang') {
    setLanguage(btn.dataset.lang);
    return;
  }

  if (action === 'filter-vendors') {
    uiState.vendorFilter = btn.dataset.filter;
    renderStudentApp();
    return;
  }

  if (action === 'open-vendor-store') {
    uiState.selectedVendorId = btn.dataset.vendorId;
    uiState.studentScreen = 'store';
    window.scrollTo({ top: 0, behavior: 'smooth' });
    renderStudentApp();
    return;
  }

  if (action === 'back-to-vendors') {
    uiState.studentScreen = 'vendors';
    renderStudentApp();
    return;
  }

  if (action === 'open-my-orders') {
    uiState.studentScreen = 'orders';
    renderStudentApp();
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
    renderStudentApp();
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
    renderStudentApp();
    return;
  }

  if (action === 'clear-cart') {
    uiState.cart = [];
    uiState.cartVendorId = null;
    renderStudentApp();
    return;
  }

  if (action === 'open-auth-modal') {
    uiState.showAuthModal = true;
    renderStudentApp();
    return;
  }

  if (action === 'close-modals' || action === 'backdrop-close') {
    uiState.showAuthModal = false;
    renderStudentApp();
    return;
  }

  if (action === 'google-quick-signin') {
    cloudStore.signInWithGoogleAccount().then(() => renderStudentApp());
    return;
  }

  if (action === 'switch-guest-mode') {
    cloudStore.switchToGuestMode().then(() => {
      uiState.showAuthModal = false;
      renderStudentApp();
    });
    return;
  }

  if (action === 'send-demo-otp') {
    uiState.otpInput = '8888';
    showToast(translate(lang, 'authOtpSentToast'));
    renderStudentApp();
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
    renderStudentApp();
    return;
  }

  if (action === 'submit-order') {
    const user = cloudStore.getCurrentUser();
    if (!user.phoneVerified || !user.phone) {
      uiState.showAuthModal = true;
      renderStudentApp();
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

    const spots = getCampusSpots(state);
    const destSpot = spots.find((s) => s.id === uiState.checkoutSpotId) || spots[0];
    const subtotal = uiState.cart.reduce((s, i) => s + i.price * i.qty, 0);
    // ONLY charge delivery fee if vendor explicitly wrote deliveryFee > 0!
    const rawFee = Number(vendor.deliveryFee || 0);
    const deliveryFee = rawFee > 0 ? rawFee : 0;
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

    const initialPos = interpolateGps(vendor.kitchenLat, vendor.kitchenLng, destSpot.lat, destSpot.lng, 0);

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
        riderLat: initialPos.lat,
        riderLng: initialPos.lng,
        usingRealGps: false,
        lastGpsTimestamp: Date.now(),
        deliveryProof: null,
        studentMarkedPaid: false,
        createdAt: timeStr
      });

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
    uiState.studentScreen = 'orders'; // Take student directly to their live order tracker!
    showToast(translate(lang, 'orderSuccessToast'));
    renderStudentApp();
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
    renderStudentApp();
  }
});

document.addEventListener('input', (e) => {
  const el = e.target;
  if (el && el.dataset.bind) {
    uiState[el.dataset.bind] = el.value;
  }
});

cloudStore.subscribe(() => {
  renderStudentApp();
});

renderStudentApp();
