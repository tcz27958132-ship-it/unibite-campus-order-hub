// Student Portal Main Controller (index.html — UniMAP Pauh Putra)
// - Default Language: Bahasa Melayu ('ms'), switchable to 'zh' & 'en'
// - Mandatory Google Account Login before placing orders
// - Checkout pops up Merchant's Uploaded QR Code for upfront payment + receipt image/ref proof

import { getCampusSpots } from './seed-data.js';
import { translate, localizeField, formatMoney, SUPPORTED_LANGS, DEFAULT_USER_LANG } from './i18n.js';
import { cloudStore } from './cloud-store.js';
import { renderStudentView, evaluateVendorOpenState } from './views/student-view.js';
import { mountAllLiveMaps, interpolateGps } from './campus-map.js';
import { compressImageFile } from './image-utils.js';

const LANG_KEY = 'unibite_user_lang_v3';

const urlVendorParam = typeof window !== 'undefined'
  ? new URLSearchParams(window.location.search).get('vendor')
  : null;

const uiState = {
  lang: SUPPORTED_LANGS.includes(localStorage.getItem(LANG_KEY))
    ? localStorage.getItem(LANG_KEY)
    : DEFAULT_USER_LANG,
  studentScreen: urlVendorParam ? 'store' : 'vendors',
  vendorFilter: 'all',
  selectedVendorId: urlVendorParam || null,
  cartVendorId: null,
  cart: [],
  checkoutSpotId: 'unimap-pfi2',
  checkoutNote: '',
  showAuthModal: false,
  showQrPayModal: false,
  receiptImageDataUrl: '',
  receiptRefInput: '',
  authErrorHint: false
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
  setTimeout(() => el.remove(), 3600);
}

function isLocalhostDev() {
  return typeof window !== 'undefined' && (window.location.hostname === '127.0.0.1' || window.location.hostname === 'localhost');
}

function renderAuthModal(lang, state, authUser, studentProfile) {
  if (!uiState.showAuthModal) return '';
  const spots = getCampusSpots(state);
  const nameVal = (studentProfile && studentProfile.name) || (authUser && authUser.displayName) || '';
  const phoneVal = (studentProfile && studentProfile.phone) || '';
  const spotVal = (studentProfile && studentProfile.defaultSpotId) || spots[0].id;

  return `
    <div class="modal-backdrop">
      <div class="modal-card">
        <div class="modal-head">
          <h3>🔐 ${esc(translate(lang, 'authModalTitle'))}</h3>
          <button type="button" class="modal-close-btn" data-action="close-modals">✕ ${esc(translate(lang, 'closeBtn'))}</button>
        </div>
        <p class="section-sub" style="margin-bottom:0.9rem;">${esc(translate(lang, 'authModalDesc'))}</p>

        ${!authUser ? `
          <button class="btn-primary btn-block" data-action="student-google-login">
            🌐 ${esc(translate(lang, 'authGoogleActionBtn'))}
          </button>

          ${uiState.authErrorHint ? `
            <div class="guard-alert" style="margin-top:0.85rem;">
              ℹ️ ${esc(translate(lang, 'authDomainHelp'))}
            </div>
          ` : ''}

          ${isLocalhostDev() ? `
            <div style="margin-top:1.1rem; padding-top:0.9rem; border-top:1px dashed #cbd5e1;">
              <div style="font-size:0.78rem; color:#64748b; margin-bottom:0.4rem;">${esc(translate(lang, 'devLocalLoginTitle'))}</div>
              <div style="display:flex; gap:0.45rem;">
                <input id="dev-student-email" type="email" class="form-control" placeholder="${esc(translate(lang, 'devLocalEmailPlaceholder'))}" />
                <button class="btn-secondary btn-sm" style="white-space:nowrap;" data-action="dev-local-login">${esc(translate(lang, 'devLocalLoginBtn'))}</button>
              </div>
            </div>
          ` : ''}
        ` : `
          <div style="background:#f0fdf4; border:1px solid #86efac; padding:0.55rem 0.75rem; border-radius:8px; font-size:0.82rem; display:flex; justify-content:space-between; align-items:center; margin-bottom:0.8rem;">
            <span>🌐 <strong>${esc(authUser.email)}</strong></span>
            <button class="btn-danger-outline btn-sm" data-action="student-logout">${esc(translate(lang, 'authLogoutBtn'))}</button>
          </div>

          <div class="form-group">
            <label for="stu-name-input">${esc(translate(lang, 'authNameLabel'))}</label>
            <input id="stu-name-input" type="text" class="form-control" value="${esc(nameVal)}" placeholder="${esc(translate(lang, 'authNamePlaceholder'))}" />
          </div>

          <div class="form-group">
            <label for="stu-phone-input">${esc(translate(lang, 'authPhoneLabel'))}</label>
            <input id="stu-phone-input" type="tel" class="form-control" value="${esc(phoneVal)}" placeholder="${esc(translate(lang, 'authPhonePlaceholder'))}" />
          </div>

          <div class="form-group">
            <label for="stu-spot-select">${esc(translate(lang, 'authDefaultSpotLabel'))}</label>
            <select id="stu-spot-select" class="form-control">
              ${spots.map((s) => `
                <option value="${esc(s.id)}" ${spotVal === s.id ? 'selected' : ''}>
                  ${esc(localizeField(lang, s.name))}
                </option>
              `).join('')}
            </select>
          </div>

          <button class="btn-primary btn-block" style="margin-top:1rem;" data-action="save-student-profile">
            ✅ ${esc(translate(lang, 'authSaveProfileBtn'))}
          </button>
        `}
      </div>
    </div>
  `;
}

function renderQrCheckoutModal(lang, state) {
  if (!uiState.showQrPayModal) return '';
  const vendor = state.vendors.find((v) => v.id === uiState.cartVendorId);
  if (!vendor) return '';

  const subtotal = uiState.cart.reduce((s, i) => s + i.price * i.qty, 0);
  const rawFee = Number(vendor.deliveryFee || 0);
  const total = subtotal + (rawFee > 0 ? rawFee : 0);

  return `
    <div class="modal-backdrop">
      <div class="modal-card">
        <div class="modal-head">
          <h3>📲 ${esc(translate(lang, 'qrPayModalTitle'))}</h3>
          <button type="button" class="modal-close-btn" data-action="close-modals">✕ ${esc(translate(lang, 'closeBtn'))}</button>
        </div>
        <p class="section-sub" style="margin-bottom:0.8rem;">${esc(translate(lang, 'qrPayModalDesc'))}</p>

        <div style="text-align:center; background:#f0fdf4; border:2px solid #86efac; border-radius:12px; padding:0.9rem; margin-bottom:0.85rem;">
          <div style="font-size:0.82rem; color:#15803d; font-weight:700;">${esc(translate(lang, 'qrAmountToPay'))}</div>
          <div style="font-size:1.55rem; font-weight:900; color:#065f46; margin-bottom:0.5rem;">${esc(formatMoney(lang, total))}</div>

          ${vendor.qrCodeDataUrl ? `
            <div class="qr-preview-box" style="margin:0.4rem auto;">
              <img src="${esc(vendor.qrCodeDataUrl)}" alt="Merchant QR Code" />
            </div>
            <a
              href="${esc(vendor.qrCodeDataUrl)}"
              download="QR-${esc(localizeField(lang, vendor.name))}.jpg"
              class="btn-secondary btn-sm"
              style="text-decoration:none; display:inline-block; margin-top:0.4rem;"
            >
              ⬇️ ${esc(translate(lang, 'qrDownloadBtn'))}
            </a>
          ` : `
            <div class="guard-alert">${esc(translate(lang, 'qrNoMerchantQrToast'))}</div>
          `}
        </div>

        <div class="form-group">
          <label>📸 ${esc(translate(lang, 'qrUploadReceiptLabel'))}</label>
          <div class="custom-file-picker">
            <input id="qr-receipt-file" type="file" accept="image/*" class="hidden-file-input" data-action="upload-receipt-proof" />
            <label for="qr-receipt-file" class="file-pick-btn">📤 ${esc(translate(lang, 'fileChooseReceiptBtn'))}</label>
            <span class="file-pick-status ${uiState.receiptImageDataUrl ? 'has-file' : ''}">
              ${uiState.receiptImageDataUrl ? '✓ ' + esc(translate(lang, 'fileStatusSelected')) : esc(translate(lang, 'fileStatusNone'))}
            </span>
          </div>
          ${uiState.receiptImageDataUrl ? `
            <img src="${esc(uiState.receiptImageDataUrl)}" alt="Receipt Preview" class="receipt-thumb" />
          ` : ''}
        </div>

        <div class="form-group">
          <label for="qr-ref-input">${esc(translate(lang, 'qrRefNumberLabel'))}</label>
          <input
            id="qr-ref-input"
            type="text"
            class="form-control"
            value="${esc(uiState.receiptRefInput)}"
            placeholder="${esc(translate(lang, 'qrRefNumberPlaceholder'))}"
          />
        </div>

        <button
          class="btn-primary btn-block"
          style="margin-top:1rem;"
          data-action="confirm-qr-paid-submit"
          ${!vendor.qrCodeDataUrl ? 'disabled' : ''}
        >
          ✅ ${esc(translate(lang, 'qrConfirmSubmitOrderBtn'))}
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
  const authUser = cloudStore.getAuthUser();
  const studentProfile = authUser ? cloudStore.getStudentProfile(authUser.uid) : null;

  const activeMyOrdersCount = authUser
    ? state.orders.filter((o) => o.studentUid === authUser.uid && o.status !== 'completed').length
    : 0;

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
            <span>🌐 ${esc(authUser ? (studentProfile?.name || authUser.displayName) : translate(lang, 'authSignInBtn'))}</span>
          </button>

          <div class="lang-switcher" role="group" aria-label="${esc(translate(lang, 'langGroupAria'))}">
            <button class="lang-btn ${lang === 'ms' ? 'active' : ''}" data-action="set-lang" data-lang="ms">Bahasa Melayu</button>
            <button class="lang-btn ${lang === 'zh' ? 'active' : ''}" data-action="set-lang" data-lang="zh">中文</button>
            <button class="lang-btn ${lang === 'en' ? 'active' : ''}" data-action="set-lang" data-lang="en">English</button>
          </div>
        </div>
      </div>
    </header>

    <main class="main-container">
      ${renderStudentView({ lang, state, authUser, studentProfile, uiState })}
    </main>

    ${renderAuthModal(lang, state, authUser, studentProfile)}
    ${renderQrCheckoutModal(lang, state)}
  `;

  if (uiState.studentScreen === 'orders') {
    mountAllLiveMaps();
  }
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && (uiState.showAuthModal || uiState.showQrPayModal)) {
    uiState.showAuthModal = false;
    uiState.showQrPayModal = false;
    renderStudentApp();
  }
});

document.addEventListener('click', async (e) => {
  if (e.target && e.target.classList && e.target.classList.contains('modal-backdrop')) {
    uiState.showAuthModal = false;
    uiState.showQrPayModal = false;
    renderStudentApp();
    return;
  }

  const btn = e.target.closest('[data-action]');
  if (!btn) return;

  const action = btn.dataset.action;
  const lang = uiState.lang;
  const state = cloudStore.getState();
  const authUser = cloudStore.getAuthUser();
  const studentProfile = authUser ? cloudStore.getStudentProfile(authUser.uid) : null;

  if (action === 'set-lang') {
    if (SUPPORTED_LANGS.includes(btn.dataset.lang)) {
      uiState.lang = btn.dataset.lang;
      localStorage.setItem(LANG_KEY, uiState.lang);
      renderStudentApp();
    }
    return;
  }

  if (action === 'filter-vendors') {
    uiState.vendorFilter = btn.dataset.filter;
    renderStudentApp();
    return;
  }

  if (action === 'open-vendor-store') {
    const vid = btn.dataset.vendorId;
    const vendor = state.vendors.find((v) => v.id === vid);
    if (!vendor || !evaluateVendorOpenState(vendor).isOpen) return;
    uiState.selectedVendorId = vid;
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

  if (action === 'open-auth-modal') {
    uiState.showAuthModal = true;
    renderStudentApp();
    return;
  }

  if (action === 'close-modals' || action === 'backdrop-close') {
    uiState.showAuthModal = false;
    uiState.showQrPayModal = false;
    renderStudentApp();
    return;
  }

  if (action === 'student-google-login') {
    const res = await cloudStore.signInWithGoogle();
    if (!res.ok) {
      uiState.authErrorHint = true;
      renderStudentApp();
    }
    return;
  }

  if (action === 'dev-local-login') {
    const emailEl = document.getElementById('dev-student-email');
    const val = (emailEl ? emailEl.value : '').trim();
    if (val) cloudStore.devLocalSignIn(val, val.split('@')[0]);
    return;
  }

  if (action === 'student-logout') {
    await cloudStore.signOutAccount();
    uiState.showAuthModal = false;
    renderStudentApp();
    return;
  }

  if (action === 'save-student-profile') {
    const nameStr = (document.getElementById('stu-name-input')?.value || '').trim();
    const phoneStr = (document.getElementById('stu-phone-input')?.value || '').trim();
    const spotVal = document.getElementById('stu-spot-select')?.value || 'unimap-pfi2';

    if (!nameStr || phoneStr.replace(/\D/g, '').length < 8) {
      showToast(translate(lang, 'authInvalidPhoneToast'));
      return;
    }

    const res = await cloudStore.saveStudentProfile({
      name: nameStr,
      phone: phoneStr,
      defaultSpotId: spotVal
    });

    if (!res.ok && res.reason === 'blocked') {
      showToast(translate(lang, 'authBlockedWarning'));
      return;
    }

    uiState.checkoutSpotId = spotVal;
    uiState.showAuthModal = false;
    showToast(translate(lang, 'authProfileSavedToast'));
    renderStudentApp();
    return;
  }

  if (action === 'add-to-cart') {
    const vendorId = btn.dataset.vendorId;
    const dishId = btn.dataset.dishId;
    const vendor = state.vendors.find((v) => v.id === vendorId);
    if (!vendor || !evaluateVendorOpenState(vendor).isOpen) return;

    const dish = (vendor.dishVault || []).find((d) => d.id === dishId);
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
    if (item.qty <= 0) uiState.cart = uiState.cart.filter((c) => c.dishId !== dishId);
    if (uiState.cart.length === 0) uiState.cartVendorId = null;
    renderStudentApp();
    return;
  }

  if (action === 'clear-cart') {
    uiState.cart = [];
    uiState.cartVendorId = null;
    renderStudentApp();
    return;
  }

  if (action === 'open-qr-pay-modal') {
    if (!authUser || !studentProfile || !studentProfile.phone) {
      showToast(translate(lang, 'authNeedLoginToast'));
      uiState.showAuthModal = true;
      renderStudentApp();
      return;
    }
    if (studentProfile.blocked) {
      showToast(translate(lang, 'authBlockedWarning'));
      return;
    }
    const vendor = state.vendors.find((v) => v.id === uiState.cartVendorId);
    if (!vendor) return;
    if (!vendor.qrCodeDataUrl) {
      showToast(translate(lang, 'qrNoMerchantQrToast'));
      return;
    }
    uiState.showQrPayModal = true;
    renderStudentApp();
    return;
  }

  if (action === 'confirm-qr-paid-submit') {
    if (!authUser || !studentProfile) return;
    const vendor = state.vendors.find((v) => v.id === uiState.cartVendorId);
    if (!vendor || uiState.cart.length === 0) return;

    const refVal = (document.getElementById('qr-ref-input')?.value || uiState.receiptRefInput).trim();
    if (!uiState.receiptImageDataUrl && !refVal) {
      showToast(translate(lang, 'qrMissingProofToast'));
      return;
    }

    const spots = getCampusSpots(state);
    const destSpot = spots.find((s) => s.id === uiState.checkoutSpotId) || spots[0];
    const subtotal = uiState.cart.reduce((s, i) => s + i.price * i.qty, 0);
    const rawFee = Number(vendor.deliveryFee || 0);
    const deliveryFee = rawFee > 0 ? rawFee : 0;
    const total = subtotal + deliveryFee;

    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const orderId = String(1001 + state.orders.length + Math.floor(Math.random() * 90));
    const pin = String(Math.floor(1000 + Math.random() * 9000));
    const initialPos = interpolateGps(vendor.kitchenLat, vendor.kitchenLng, destSpot.lat, destSpot.lng, 0);

    await cloudStore.createOrder({
      id: orderId,
      pin,
      studentUid: authUser.uid,
      studentEmail: authUser.email,
      studentName: studentProfile.name,
      studentPhone: studentProfile.phone,
      vendorId: vendor.id,
      vendorName: structuredClone(vendor.name),
      riderName: localizeField(lang, vendor.name),
      spotId: uiState.checkoutSpotId,
      note: uiState.checkoutNote.trim(),
      items: structuredClone(uiState.cart),
      subtotal,
      deliveryFee,
      total,
      paymentProofImage: uiState.receiptImageDataUrl || '',
      paymentRef: refVal,
      status: 'awaiting_verify',
      riderProgress: 0,
      riderLat: initialPos.lat,
      riderLng: initialPos.lng,
      usingRealGps: false,
      lastGpsTimestamp: Date.now(),
      deliveryProof: null,
      createdAt: timeStr
    });

    uiState.cart = [];
    uiState.cartVendorId = null;
    uiState.checkoutNote = '';
    uiState.receiptImageDataUrl = '';
    uiState.receiptRefInput = '';
    uiState.showQrPayModal = false;
    uiState.studentScreen = 'orders';
    showToast(translate(lang, 'orderSuccessToast'));
  }
});

document.addEventListener('change', async (e) => {
  const el = e.target;
  if (el && el.dataset.action === 'upload-receipt-proof' && el.files && el.files[0]) {
    try {
      uiState.receiptImageDataUrl = await compressImageFile(el.files[0], 540, 0.78);
      renderStudentApp();
    } catch (_) {}
  }
});

document.addEventListener('input', (e) => {
  const el = e.target;
  if (!el) return;
  if (el.id === 'qr-ref-input') {
    uiState.receiptRefInput = el.value;
    return;
  }
  if (el.dataset.bind) {
    uiState[el.dataset.bind] = el.value;
  }
});

cloudStore.subscribe(() => {
  renderStudentApp();
});

renderStudentApp();
