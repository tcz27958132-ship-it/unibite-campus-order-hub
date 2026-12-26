// Merchant Portal Controller (merchant.html)
// - Default Language: Bahasa Melayu ('ms'), switchable to 'zh' & 'en'
// - 1 Google Account = 1 Store Document (`unibite_hub/merchant_<uid>`)
// - Strictly Mandatory Payment QR Upload at Store Creation (and Custom Localized File Pickers!)
// - Fixed Modal Event Bubbling (NO stopPropagation on modal-card, Escape & X Close work 100%)

import { translate, localizeField, formatMoney, buildTrilingualText, SUPPORTED_LANGS, DEFAULT_USER_LANG } from './i18n.js';
import { cloudStore } from './cloud-store.js';
import { renderMerchantView } from './views/merchant-view.js';
import { compressImageFile, parseMenuTextLines } from './image-utils.js';

const LANG_KEY = 'unibite_user_lang_v3';

const uiState = {
  lang: SUPPORTED_LANGS.includes(localStorage.getItem(LANG_KEY))
    ? localStorage.getItem(LANG_KEY)
    : DEFAULT_USER_LANG,
  merchantTab: 'orders', // 'orders' | 'menu' | 'settings'
  dishSearchInput: '',
  showDishAutocomplete: false,
  newDishPrice: '8.50',
  newDishDesc: '',
  pendingQrDataUrl: null,
  setupQrDataUrl: '',
  showWaModal: false,
  showScanModal: false,
  ocrProgressPct: null,
  scanRawText: '',
  scannedItems: [],
  previewModalImage: null,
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

function buildRiderShareUrl(vendor) {
  if (typeof window === 'undefined' || !vendor) return '';
  const base = window.location.href.split('?')[0].replace(/merchant\.html$/i, 'rider.html');
  const target = base.endsWith('rider.html') ? base : base.replace(/\/?$/, '/rider.html');
  return `${target}?m=${encodeURIComponent(vendor.id)}&token=${encodeURIComponent(vendor.riderToken || '')}`;
}

function buildStudentDirectUrl(vendorId) {
  if (typeof window === 'undefined') return '';
  const base = window.location.href.split('?')[0].replace(/merchant\.html$/i, 'index.html');
  const root = base.endsWith('index.html') ? base : base.replace(/\/?$/, '/index.html');
  return `${root}?vendor=${encodeURIComponent(vendorId)}`;
}

function closeAllModals() {
  uiState.showWaModal = false;
  uiState.showScanModal = false;
  uiState.previewModalImage = null;
  renderMerchantApp();
}

function renderGoogleLoginGate(lang) {
  return `
    <div class="login-gate-wrap">
      <div style="display:flex; align-items:center; gap:0.75rem; margin-bottom:0.85rem;">
        <div class="brand-logo">👨‍🍳</div>
        <h2 style="font-size:1.18rem; font-weight:800;">${esc(translate(lang, 'merchantAuthGateTitle'))}</h2>
      </div>
      <p class="section-sub" style="margin-bottom:1.2rem;">${esc(translate(lang, 'merchantAuthGateDesc'))}</p>

      <button type="button" class="btn-primary btn-block" data-action="merchant-google-login">
        🌐 ${esc(translate(lang, 'authGoogleActionBtn'))}
      </button>

      ${uiState.authErrorHint ? `
        <div class="guard-alert" style="margin-top:0.9rem;">
          ℹ️ ${esc(translate(lang, 'authDomainHelp'))}
        </div>
      ` : ''}

      ${isLocalhostDev() ? `
        <div style="margin-top:1.25rem; padding-top:1rem; border-top:1px dashed #cbd5e1;">
          <div style="font-size:0.78rem; color:#64748b; margin-bottom:0.45rem;">${esc(translate(lang, 'devLocalLoginTitle'))}</div>
          <div style="display:flex; gap:0.45rem;">
            <input id="dev-merchant-email" type="email" class="form-control" placeholder="${esc(translate(lang, 'devLocalEmailPlaceholder'))}" />
            <button type="button" class="btn-secondary btn-sm" style="white-space:nowrap;" data-action="dev-local-login">${esc(translate(lang, 'devLocalLoginBtn'))}</button>
          </div>
        </div>
      ` : ''}
    </div>
  `;
}

// Clean First-Time Store Registration: NO weird "Kategori Makanan", and Strictly Mandatory QR Code Upload!
function renderFirstTimeStoreSetup(lang, authUser) {
  return `
    <div class="login-gate-wrap" style="max-width:540px;">
      <h2 style="font-size:1.22rem; font-weight:800; margin-bottom:0.45rem;">🏪 ${esc(translate(lang, 'merchantSetupTitle'))}</h2>
      <p class="section-sub" style="margin-bottom:1.1rem;">${esc(translate(lang, 'merchantSetupDesc', { email: authUser.email }))}</p>

      <div class="form-group">
        <label for="setup-store-name">${esc(translate(lang, 'merchantStoreNameLabel'))} *</label>
        <input id="setup-store-name" type="text" class="form-control" placeholder="${esc(translate(lang, 'merchantStoreNamePlaceholder'))}" />
      </div>

      <div style="display:grid; grid-template-columns: 1fr 1fr; gap:0.75rem;">
        <div class="form-group">
          <label for="setup-open-time">${esc(translate(lang, 'merchantOpenTimeLabel'))}</label>
          <input id="setup-open-time" type="time" class="form-control" value="10:00" />
        </div>
        <div class="form-group">
          <label for="setup-close-time">${esc(translate(lang, 'merchantCloseTimeLabel'))}</label>
          <input id="setup-close-time" type="time" class="form-control" value="21:30" />
        </div>
      </div>

      <div class="form-group">
        <label for="setup-halal">${esc(translate(lang, 'badgeHalal'))}</label>
        <select id="setup-halal" class="form-control">
          <option value="true">${esc(translate(lang, 'badgeHalal'))}</option>
          <option value="false">${esc(translate(lang, 'badgeNonHalal'))}</option>
        </select>
      </div>

      <div class="form-group">
        <label>${esc(translate(lang, 'merchantQrUploadLabel'))} *</label>
        <div class="custom-file-picker">
          <input id="setup-qr-file" type="file" accept="image/*" class="hidden-file-input" data-action="upload-setup-qr" />
          <label for="setup-qr-file" class="file-pick-btn">📤 ${esc(translate(lang, 'fileChooseQrBtn'))}</label>
          <span class="file-pick-status ${uiState.setupQrDataUrl ? 'has-file' : ''}">
            ${uiState.setupQrDataUrl
              ? '✓ ' + esc(translate(lang, 'fileStatusSelected'))
              : esc(translate(lang, 'fileStatusNone'))
            }
          </span>
        </div>
        ${uiState.setupQrDataUrl ? `
          <div class="qr-preview-box">
            <img src="${esc(uiState.setupQrDataUrl)}" alt="QR Preview" />
          </div>
        ` : ''}
      </div>

      <button type="button" class="btn-primary btn-block" style="margin-top:1.25rem;" data-action="create-my-bound-store">
        ✅ ${esc(translate(lang, 'merchantCreateStoreBtn'))}
      </button>
    </div>
  `;
}

function renderScanMenuModal(lang) {
  if (!uiState.showScanModal) return '';
  return `
    <div class="modal-backdrop">
      <div class="modal-card" style="max-width:640px;">
        <div class="modal-head">
          <h3>📷 ${esc(translate(lang, 'scanModalTitle'))}</h3>
          <button type="button" class="modal-close-btn" data-action="close-modals">✕ ${esc(translate(lang, 'closeBtn'))}</button>
        </div>
        <p class="section-sub" style="margin-bottom:0.9rem;">${esc(translate(lang, 'scanModalDesc'))}</p>

        <div class="form-group" style="margin-top:0;">
          <label>${esc(translate(lang, 'scanUploadPhotoLabel'))}</label>
          <div class="custom-file-picker">
            <input id="ocr-menu-file" type="file" accept="image/*" class="hidden-file-input" data-action="run-menu-ocr" />
            <label for="ocr-menu-file" class="file-pick-btn">📷 ${esc(translate(lang, 'fileChooseMenuPhotoBtn'))}</label>
            <span class="file-pick-status">${esc(translate(lang, 'fileStatusNone'))}</span>
          </div>
        </div>

        ${uiState.ocrProgressPct !== null ? `
          <div class="guard-alert" style="background:#ecfdf5; border-color:#86efac; color:#15803d;">
            🔍 ${esc(translate(lang, 'scanOcrRunningText', { pct: uiState.ocrProgressPct }))}
          </div>
        ` : ''}

        <div class="form-group">
          <label for="scan-raw-textarea">${esc(translate(lang, 'scanRawTextLabel'))}</label>
          <textarea
            id="scan-raw-textarea"
            class="form-control"
            rows="5"
            style="resize:none;"
            placeholder="${esc(translate(lang, 'scanRawTextPlaceholder'))}"
          >${esc(uiState.scanRawText)}</textarea>
        </div>

        <button type="button" class="btn-secondary btn-block" style="margin-top:0.65rem;" data-action="parse-menu-lines">
          ⚡ ${esc(translate(lang, 'scanParseBtn'))}
        </button>

        ${uiState.scannedItems.length > 0 ? `
          <div style="margin-top:1rem; border-top:2px solid #f1f5f9; padding-top:0.85rem;">
            <div style="font-weight:800; margin-bottom:0.55rem;">
              ✅ ${esc(translate(lang, 'scanPreviewHeader', { count: uiState.scannedItems.length }))}
            </div>
            <div style="max-height:220px; overflow-y:auto; display:grid; gap:0.45rem; margin-bottom:0.85rem;">
              ${uiState.scannedItems.map((it, idx) => `
                <div style="display:grid; grid-template-columns: 1fr 110px 36px; gap:0.45rem; align-items:center;">
                  <input type="text" class="form-control" data-scan-name="${idx}" value="${esc(it.name)}" />
                  <input type="number" step="0.10" class="form-control" data-scan-price="${idx}" value="${esc(it.price)}" />
                  <button type="button" class="btn-danger-outline btn-sm" data-action="remove-scanned-row" data-idx="${idx}">✕</button>
                </div>
              `).join('')}
            </div>
            <button type="button" class="btn-primary btn-block" data-action="confirm-import-scanned">
              🚀 ${esc(translate(lang, 'scanImportAllBtn'))}
            </button>
          </div>
        ` : ''}
      </div>
    </div>
  `;
}

function renderWaModal(lang, vendor) {
  if (!uiState.showWaModal || !vendor) return '';
  const active = (vendor.dishVault || []).filter((d) => d.activeToday);
  const directUrl = buildStudentDirectUrl(vendor.id);
  const dishBlock = active.length > 0
    ? active.map((d, i) => `${i + 1}. ${localizeField(lang, d.name)} — ${formatMoney(lang, d.price)}`).join('\n')
    : translate(lang, 'waNoActiveDishesNote');

  const lines = [
    `🍽️ *${localizeField(lang, vendor.name)}*`,
    `🕒 ${vendor.openTime || '09:00'} - ${vendor.closeTime || '22:00'}`,
    vendor.todayNotice ? `📢 ${vendor.todayNotice}` : '',
    '',
    dishBlock,
    '',
    `👉 ${directUrl}`
  ].filter((line, idx, arr) => !(line === '' && arr[idx - 1] === ''));

  const text = lines.join('\n');

  return `
    <div class="modal-backdrop">
      <div class="modal-card">
        <div class="modal-head">
          <h3>📢 ${esc(translate(lang, 'waModalTitle'))}</h3>
          <button type="button" class="modal-close-btn" data-action="close-modals">✕ ${esc(translate(lang, 'closeBtn'))}</button>
        </div>
        <p class="section-sub" style="margin-bottom:0.85rem;">${esc(translate(lang, 'waModalDesc'))}</p>
        <textarea id="wa-share-textarea" class="form-control" rows="7" style="resize:none; background:#f8fafc; line-height:1.55;" readonly>${esc(text)}</textarea>
        <button type="button" class="btn-primary btn-block" style="margin-top:0.95rem;" data-action="copy-wa-post">
          📋 ${esc(translate(lang, 'waCopyBtn'))}
        </button>
      </div>
    </div>
  `;
}

function renderImagePreviewModal(lang) {
  if (!uiState.previewModalImage) return '';
  return `
    <div class="modal-backdrop">
      <div class="modal-card" style="text-align:center;">
        <div class="modal-head">
          <h3>💳 ${esc(translate(lang, 'viewReceiptImgBtn'))}</h3>
          <button type="button" class="modal-close-btn" data-action="close-modals">✕ ${esc(translate(lang, 'closeBtn'))}</button>
        </div>
        <img src="${esc(uiState.previewModalImage)}" alt="Receipt Full" style="max-width:100%; border-radius:10px;" />
      </div>
    </div>
  `;
}

export function renderMerchantApp() {
  const root = document.getElementById('app');
  if (!root) return;

  const lang = uiState.lang;
  document.documentElement.lang = lang;
  document.title = translate(lang, 'merchantPageTitle');

  const state = cloudStore.getState();
  const authUser = cloudStore.getAuthUser();
  const myBoundVendor = authUser ? cloudStore.getMerchantStoreByOwner(authUser.uid) : null;
  const riderUrl = myBoundVendor ? buildRiderShareUrl(myBoundVendor) : '';

  const activeId = document.activeElement ? document.activeElement.id : null;

  root.innerHTML = `
    <header class="top-navbar">
      <div class="navbar-inner">
        <div class="brand-block">
          <div class="brand-logo">👨‍🍳</div>
          <div>
            <div class="brand-title">${esc(translate(lang, 'merchantPageTitle'))}</div>
            ${authUser ? `<div class="brand-sub">${esc(authUser.email)}</div>` : ''}
          </div>
        </div>

        <div class="navbar-controls">
          ${authUser ? `
            <button type="button" class="btn-secondary btn-sm" data-action="merchant-logout">
              ${esc(translate(lang, 'authLogoutBtn'))}
            </button>
          ` : ''}

          <div class="lang-switcher" role="group" aria-label="${esc(translate(lang, 'langGroupAria'))}">
            <button type="button" class="lang-btn ${lang === 'ms' ? 'active' : ''}" data-action="set-lang" data-lang="ms">Bahasa Melayu</button>
            <button type="button" class="lang-btn ${lang === 'zh' ? 'active' : ''}" data-action="set-lang" data-lang="zh">中文</button>
            <button type="button" class="lang-btn ${lang === 'en' ? 'active' : ''}" data-action="set-lang" data-lang="en">English</button>
          </div>
        </div>
      </div>
    </header>

    <main class="main-container">
      ${!authUser
        ? renderGoogleLoginGate(lang)
        : !myBoundVendor
          ? renderFirstTimeStoreSetup(lang, authUser)
          : renderMerchantView({ lang, state, vendor: myBoundVendor, uiState, riderUrl })
      }
    </main>

    ${renderScanMenuModal(lang)}
    ${renderWaModal(lang, myBoundVendor)}
    ${renderImagePreviewModal(lang)}
  `;

  if (activeId) {
    const el = document.getElementById(activeId);
    if (el) el.focus();
  }
}

async function runTesseractMenuOcr(file) {
  uiState.ocrProgressPct = 5;
  renderMerchantApp();
  try {
    if (!window.Tesseract) {
      await new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
        s.onload = resolve;
        s.onerror = reject;
        document.head.appendChild(s);
      });
    }
    const result = await window.Tesseract.recognize(file, 'eng+chi_sim', {
      logger: (m) => {
        if (m.status === 'recognizing text' && typeof m.progress === 'number') {
          uiState.ocrProgressPct = Math.round(m.progress * 100);
          renderMerchantApp();
        }
      }
    });
    uiState.ocrProgressPct = null;
    uiState.scanRawText = (result && result.data && result.data.text) || '';
    uiState.scannedItems = parseMenuTextLines(uiState.scanRawText);
    if (uiState.scannedItems.length === 0) {
      showToast(translate(uiState.lang, 'scanNoItemsWarn'));
    }
    renderMerchantApp();
  } catch (_) {
    uiState.ocrProgressPct = null;
    showToast(translate(uiState.lang, 'scanNoItemsWarn'));
    renderMerchantApp();
  }
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && (uiState.showWaModal || uiState.showScanModal || uiState.previewModalImage)) {
    closeAllModals();
  }
});

document.addEventListener('click', async (e) => {
  // Clicking outside modal card on backdrop closes modal cleanly
  if (e.target && e.target.classList && e.target.classList.contains('modal-backdrop')) {
    closeAllModals();
    return;
  }

  const btn = e.target.closest('[data-action]');
  if (!btn) {
    if (uiState.showDishAutocomplete && !e.target.closest('.autocomplete-wrap')) {
      uiState.showDishAutocomplete = false;
      renderMerchantApp();
    }
    return;
  }

  const action = btn.dataset.action;
  const lang = uiState.lang;
  const authUser = cloudStore.getAuthUser();
  const vendor = authUser ? cloudStore.getMerchantStoreByOwner(authUser.uid) : null;

  if (action === 'set-lang') {
    if (SUPPORTED_LANGS.includes(btn.dataset.lang)) {
      uiState.lang = btn.dataset.lang;
      localStorage.setItem(LANG_KEY, uiState.lang);
      renderMerchantApp();
    }
    return;
  }

  if (action === 'set-merchant-tab') {
    uiState.merchantTab = btn.dataset.tab;
    renderMerchantApp();
    return;
  }

  if (action === 'close-modals') {
    closeAllModals();
    return;
  }

  if (action === 'merchant-google-login') {
    const res = await cloudStore.signInWithGoogle();
    if (!res.ok) {
      uiState.authErrorHint = true;
      renderMerchantApp();
    }
    return;
  }

  if (action === 'dev-local-login') {
    const emailEl = document.getElementById('dev-merchant-email');
    const val = (emailEl ? emailEl.value : '').trim();
    if (val) cloudStore.devLocalSignIn(val, val.split('@')[0]);
    return;
  }

  if (action === 'merchant-logout') {
    uiState.pendingQrDataUrl = null;
    await cloudStore.signOutAccount();
    return;
  }

  // Strictly require BOTH Store Name AND Payment QR Code Image!
  if (action === 'create-my-bound-store') {
    if (!authUser) return;
    const nameStr = (document.getElementById('setup-store-name')?.value || '').trim();
    const openTime = document.getElementById('setup-open-time')?.value || '10:00';
    const closeTime = document.getElementById('setup-close-time')?.value || '21:30';
    const halal = document.getElementById('setup-halal')?.value !== 'false';

    if (!nameStr) {
      showToast(translate(lang, 'merchantDishValidationWarn'));
      return;
    }
    if (!uiState.setupQrDataUrl) {
      showToast(translate(lang, 'merchantQrRequiredToCreateToast'));
      return;
    }

    await cloudStore.upsertMerchantStore({
      ownerUid: authUser.uid,
      name: buildTrilingualText(nameStr, lang),
      categoryTag: { ms: 'UniMAP Pauh Putra', zh: 'UniMAP Pauh 校区商家', en: 'UniMAP Pauh Putra Vendor' },
      openTime,
      closeTime,
      halal,
      isOpenManual: true,
      deliveryFee: 0,
      qrCodeDataUrl: uiState.setupQrDataUrl
    });
    uiState.setupQrDataUrl = '';
    uiState.merchantTab = 'menu';
    showToast(translate(lang, 'merchantStoreCreatedToast'));
    return;
  }

  if (action === 'preview-image') {
    uiState.previewModalImage = btn.dataset.img;
    renderMerchantApp();
    return;
  }

  if (!vendor) return;

  if (action === 'copy-rider-link') {
    const link = buildRiderShareUrl(vendor);
    if (navigator.clipboard) navigator.clipboard.writeText(link).catch(() => {});
    showToast(translate(lang, 'merchantRiderLinkCopiedToast'));
    return;
  }

  if (action === 'reset-rider-link') {
    await cloudStore.rotateRiderToken(vendor.id);
    showToast(translate(lang, 'merchantRiderTokenResetToast'));
    return;
  }

  if (action === 'save-vendor-settings') {
    const finalQr = uiState.pendingQrDataUrl || vendor.qrCodeDataUrl || '';
    if (!finalQr) {
      showToast(translate(lang, 'merchantQrRequiredToCreateToast'));
      return;
    }

    const isOpenManual = document.getElementById('m-open-toggle')?.value !== 'false';
    const openTime = document.getElementById('m-open-time')?.value || vendor.openTime || '09:00';
    const closeTime = document.getElementById('m-close-time')?.value || vendor.closeTime || '22:00';
    const todayNotice = (document.getElementById('m-delay-notice')?.value ?? vendor.todayNotice ?? '').trim();
    const mode = document.getElementById('m-mode-select')?.value || vendor.mode || 'cod_regular';
    const cutoffTime = document.getElementById('m-cutoff-time')?.value || vendor.cutoffTime || '18:00';
    const rawFee = Number(document.getElementById('m-delivery-fee')?.value ?? vendor.deliveryFee ?? 0);
    const deliveryFee = !Number.isNaN(rawFee) && rawFee > 0 ? rawFee : 0;

    await cloudStore.upsertMerchantStore({
      ...vendor,
      isOpenManual,
      openTime,
      closeTime,
      todayNotice,
      mode,
      cutoffTime,
      deliveryFee,
      qrCodeDataUrl: finalQr
    });
    uiState.pendingQrDataUrl = null;
    showToast(translate(lang, 'merchantSettingsSavedToast'));
    return;
  }

  if (action === 'merchant-set-status') {
    const orderId = btn.dataset.orderId;
    const nextStatus = btn.dataset.status;
    await cloudStore.updateOrder(orderId, (ord) => {
      ord.status = nextStatus;
    });
    return;
  }

  if (action === 'pick-autocomplete-dish') {
    const dishId = btn.dataset.dishId;
    const nextVault = structuredClone(vendor.dishVault || []);
    const target = nextVault.find((d) => d.id === dishId);
    if (target) {
      target.activeToday = true;
      await cloudStore.upsertMerchantStore({ ...vendor, dishVault: nextVault });
      showToast(translate(lang, 'merchantDishRestoredToast', { dish: localizeField(lang, target.name) }));
    }
    uiState.dishSearchInput = '';
    uiState.showDishAutocomplete = false;
    renderMerchantApp();
    return;
  }

  if (action === 'toggle-vault-dish') {
    const dishId = btn.dataset.dishId;
    const makeActive = btn.dataset.active === 'true';
    const nextVault = structuredClone(vendor.dishVault || []);
    const target = nextVault.find((d) => d.id === dishId);
    if (target) {
      target.activeToday = makeActive;
      await cloudStore.upsertMerchantStore({ ...vendor, dishVault: nextVault });
      showToast(
        translate(lang, makeActive ? 'merchantDishRestoredToast' : 'merchantDishRemovedToast', {
          dish: localizeField(lang, target.name)
        })
      );
    }
    return;
  }

  if (action === 'publish-new-dish') {
    const rawName = (document.getElementById('merchant-dish-input')?.value || uiState.dishSearchInput).trim();
    const rawPrice = Number(document.getElementById('merchant-dish-price')?.value || uiState.newDishPrice);
    const rawDesc = (document.getElementById('merchant-dish-desc')?.value || uiState.newDishDesc).trim();

    if (!rawName || Number.isNaN(rawPrice) || rawPrice <= 0) {
      showToast(translate(lang, 'merchantDishValidationWarn'));
      return;
    }

    const nextVault = structuredClone(vendor.dishVault || []);
    const existing = nextVault.find(
      (d) =>
        (d.name.ms || '').toLowerCase() === rawName.toLowerCase() ||
        (d.name.zh || '').toLowerCase() === rawName.toLowerCase() ||
        (d.name.en || '').toLowerCase() === rawName.toLowerCase()
    );

    if (existing) {
      existing.activeToday = true;
      existing.price = rawPrice;
    } else {
      nextVault.unshift({
        id: 'dish-' + Date.now(),
        emoji: '🍲',
        price: Number(rawPrice.toFixed(2)),
        soldCount: 0,
        activeToday: true,
        name: buildTrilingualText(rawName, lang),
        desc: rawDesc ? buildTrilingualText(rawDesc, lang) : { ms: '', zh: '', en: '' }
      });
    }

    uiState.dishSearchInput = '';
    uiState.newDishDesc = '';
    uiState.showDishAutocomplete = false;
    await cloudStore.upsertMerchantStore({ ...vendor, dishVault: nextVault });
    showToast(translate(lang, 'merchantDishCreatedToast'));
    return;
  }

  if (action === 'open-scan-menu-modal') {
    uiState.showScanModal = true;
    renderMerchantApp();
    return;
  }

  if (action === 'parse-menu-lines') {
    const area = document.getElementById('scan-raw-textarea');
    uiState.scanRawText = area ? area.value : uiState.scanRawText;
    uiState.scannedItems = parseMenuTextLines(uiState.scanRawText);
    if (uiState.scannedItems.length === 0) {
      showToast(translate(lang, 'scanNoItemsWarn'));
    }
    renderMerchantApp();
    return;
  }

  if (action === 'remove-scanned-row') {
    const idx = Number(btn.dataset.idx);
    uiState.scannedItems.splice(idx, 1);
    renderMerchantApp();
    return;
  }

  if (action === 'confirm-import-scanned') {
    if (uiState.scannedItems.length === 0) return;
    const nextVault = structuredClone(vendor.dishVault || []);
    let importedCount = 0;

    for (const row of uiState.scannedItems) {
      const cleanName = String(row.name || '').trim();
      const cleanPrice = Number(row.price);
      if (!cleanName || Number.isNaN(cleanPrice) || cleanPrice <= 0) continue;

      const existing = nextVault.find(
        (d) => (d.name[lang] || '').toLowerCase() === cleanName.toLowerCase()
      );
      if (existing) {
        existing.activeToday = true;
        existing.price = Number(cleanPrice.toFixed(2));
      } else {
        nextVault.push({
          id: 'dish-' + Date.now() + '-' + importedCount,
          emoji: '🍽️',
          price: Number(cleanPrice.toFixed(2)),
          soldCount: 0,
          activeToday: true,
          name: buildTrilingualText(cleanName, lang),
          desc: { ms: '', zh: '', en: '' }
        });
      }
      importedCount++;
    }

    await cloudStore.upsertMerchantStore({ ...vendor, dishVault: nextVault });
    uiState.showScanModal = false;
    uiState.scanRawText = '';
    uiState.scannedItems = [];
    showToast(translate(lang, 'scanImportedToast', { count: importedCount }));
    return;
  }

  if (action === 'open-wa-share') {
    uiState.showWaModal = true;
    renderMerchantApp();
    return;
  }

  if (action === 'copy-wa-post') {
    const area = document.getElementById('wa-share-textarea');
    if (area && navigator.clipboard) navigator.clipboard.writeText(area.value).catch(() => {});
    showToast(translate(lang, 'waCopiedToast'));
  }
});

document.addEventListener('change', async (e) => {
  const el = e.target;
  if (!el) return;

  if (el.dataset.action === 'upload-merchant-qr' && el.files && el.files[0]) {
    try {
      uiState.pendingQrDataUrl = await compressImageFile(el.files[0], 560, 0.8);
      renderMerchantApp();
    } catch (_) {}
    return;
  }

  if (el.dataset.action === 'upload-setup-qr' && el.files && el.files[0]) {
    try {
      uiState.setupQrDataUrl = await compressImageFile(el.files[0], 560, 0.8);
      renderMerchantApp();
    } catch (_) {}
    return;
  }

  if (el.dataset.action === 'run-menu-ocr' && el.files && el.files[0]) {
    runTesseractMenuOcr(el.files[0]);
    return;
  }

  if (el.dataset.action === 'change-vendor-mode') {
    const authUser = cloudStore.getAuthUser();
    const vendor = authUser ? cloudStore.getMerchantStoreByOwner(authUser.uid) : null;
    if (vendor) {
      await cloudStore.upsertMerchantStore({ ...vendor, mode: el.value });
    }
  }
});

document.addEventListener('focusin', (e) => {
  if (e.target && e.target.id === 'merchant-dish-input' && !uiState.showDishAutocomplete) {
    uiState.showDishAutocomplete = true;
    renderMerchantApp();
  }
});

document.addEventListener('input', (e) => {
  const el = e.target;
  if (!el) return;

  if (el.id === 'merchant-dish-input') {
    uiState.dishSearchInput = el.value;
    uiState.showDishAutocomplete = true;
    renderMerchantApp();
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
  if (el.id === 'scan-raw-textarea') {
    uiState.scanRawText = el.value;
    return;
  }
  if (el.dataset.scanName !== undefined) {
    const idx = Number(el.dataset.scanName);
    if (uiState.scannedItems[idx]) uiState.scannedItems[idx].name = el.value;
    return;
  }
  if (el.dataset.scanPrice !== undefined) {
    const idx = Number(el.dataset.scanPrice);
    if (uiState.scannedItems[idx]) uiState.scannedItems[idx].price = Number(el.value);
  }
});

cloudStore.subscribe(() => {
  renderMerchantApp();
});

renderMerchantApp();
