// Separated Merchant & Rider Unified Workspace Controller (merchant.html)
// - Protected by Store Login PIN so students CANNOT tamper with menus or orders
// - Unifies Kitchen Orders/Menu Management + Store Delivery Rider GPS/Check-in on ONE dedicated staff page

import { getCampusSpots } from './seed-data.js';
import { translate, localizeField, formatMoney, buildTrilingualText, SUPPORTED_LANGS } from './i18n.js';
import { cloudStore } from './cloud-store.js';
import { renderMerchantView } from './views/merchant-view.js';
import { renderRiderView } from './views/rider-view.js';
import { mountAllLiveMaps, interpolateGps } from './campus-map.js';

const LANG_KEY = 'unibite_lang_v1';
const MERCHANT_AUTH_KEY = 'unibite_merchant_logged_v2';

const uiState = {
  lang: SUPPORTED_LANGS.includes(localStorage.getItem(LANG_KEY))
    ? localStorage.getItem(LANG_KEY)
    : 'zh',
  loggedVendorId: sessionStorage.getItem(MERCHANT_AUTH_KEY) || null,
  selectedLoginVendorId: 'v-uncle-lim',
  workspaceTab: 'kitchen', // 'kitchen' | 'delivery'
  dishSearchInput: '',
  showDishAutocomplete: false,
  newDishPrice: '8.80',
  newDishDesc: '',
  showWaModal: false
};

// Active geolocation watch handles per order
const geoWatchIds = new Map();
const watchingOrderIds = new Set();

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

function buildStudentDirectUrl(vendorId) {
  if (typeof window === 'undefined') return '';
  const base = window.location.href.split('?')[0].replace(/merchant\.html$/i, 'index.html');
  const root = base.endsWith('index.html') ? base : base.replace(/\/?$/, '/index.html');
  return `${root}?vendor=${encodeURIComponent(vendorId)}`;
}

function buildGroupAnnouncementText(lang, vendor) {
  const active = vendor.dishVault.filter((d) => d.activeToday);
  const directUrl = buildStudentDirectUrl(vendor.id);
  const dishLines = active
    .map((d, i) => `${i + 1}. ${d.emoji} ${localizeField(lang, d.name)} — ${formatMoney(lang, d.price)}`)
    .join('\n');

  if (lang === 'zh') {
    const cutoffLine = vendor.mode === 'daily_cutoff'
      ? `⏰ 今日截单时间：${vendor.cutoffTime}`
      : `✅ 支持货到付款 · 在线直接点餐`;
    return `【${localizeField(lang, vendor.name)} · 今日在线菜单】\n${cutoffLine}\n🚚 ${localizeField(lang, vendor.scheduleNote)}\n\n${dishLines}\n\n👉 点击下方本店直达链接立即下单并查看外送员实时地图位置：\n${directUrl}`;
  }
  if (lang === 'ms') {
    const cutoffLine = vendor.mode === 'daily_cutoff'
      ? `⏰ Masa Tutup Pesanan: ${vendor.cutoffTime}`
      : `✅ Sokong Bayar Waktu Terima`;
    return `[${localizeField(lang, vendor.name)} · Menu Hari Ini]\n${cutoffLine}\n🚚 ${localizeField(lang, vendor.scheduleNote)}\n\n${dishLines}\n\n👉 Pesan terus & pantau lokasi peta sebenar penghantar di pautan ini:\n${directUrl}`;
  }
  const cutoffLine = vendor.mode === 'daily_cutoff'
    ? `⏰ Order Cutoff Today: ${vendor.cutoffTime}`
    : `✅ Open for Cash-on-Delivery Orders`;
  return `[${localizeField(lang, vendor.name)} · Today Menu]\n${cutoffLine}\n🚚 ${localizeField(lang, vendor.scheduleNote)}\n\n${dishLines}\n\n👉 Order directly & track live rider street location here:\n${directUrl}`;
}

function renderMerchantLoginGate(lang, state) {
  return `
    <div class="login-gate-wrap">
      <div style="display:flex; align-items:center; gap:0.75rem; margin-bottom:0.85rem;">
        <div class="brand-logo">👨‍🍳</div>
        <div>
          <h2 style="font-size:1.2rem; font-weight:800;">${esc(translate(lang, 'merchantLoginTitle'))}</h2>
        </div>
      </div>
      <p class="section-sub" style="margin-bottom:1.1rem;">${esc(translate(lang, 'merchantLoginDesc'))}</p>

      <div class="form-group">
        <label for="login-vendor-select">${esc(translate(lang, 'merchantSelectLabel'))}</label>
        <select id="login-vendor-select" class="form-control" data-bind="selectedLoginVendorId">
          ${state.vendors.map((v) => `
            <option value="${esc(v.id)}" ${v.id === uiState.selectedLoginVendorId ? 'selected' : ''}>
              ${esc(v.emoji)} ${esc(localizeField(lang, v.name))}
            </option>
          `).join('')}
        </select>
      </div>

      <div class="form-group">
        <label for="login-vendor-pin">${esc(translate(lang, 'merchantPinLabel'))}</label>
        <input
          id="login-vendor-pin"
          type="password"
          class="form-control"
          placeholder="${esc(translate(lang, 'merchantPinPlaceholder'))}"
        />
      </div>

      <button class="btn-primary btn-block" style="margin-top:1.15rem;" data-action="merchant-login-submit">
        🔐 ${esc(translate(lang, 'merchantLoginBtn'))}
      </button>
    </div>
  `;
}

function renderWaModal(lang, vendor) {
  if (!uiState.showWaModal || !vendor) return '';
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

export function renderMerchantApp() {
  const root = document.getElementById('app');
  if (!root) return;

  const lang = uiState.lang;
  document.documentElement.lang = lang;
  document.title = translate(lang, 'merchantPageTitle');

  const state = cloudStore.getState();
  const loggedVendor = state.vendors.find((v) => v.id === uiState.loggedVendorId) || null;

  const activeId = document.activeElement ? document.activeElement.id : null;
  const selStart = document.activeElement && typeof document.activeElement.selectionStart === 'number'
    ? document.activeElement.selectionStart
    : null;

  let kitchenBadge = 0;
  let deliveryBadge = 0;
  if (loggedVendor) {
    kitchenBadge = state.orders.filter(
      (o) => o.vendorId === loggedVendor.id && (o.status === 'pending' || o.status === 'preparing')
    ).length;
    deliveryBadge = state.orders.filter(
      (o) =>
        o.vendorId === loggedVendor.id &&
        (o.status === 'ready_pickup' || o.status === 'delivering' || o.status === 'delivered_unpaid')
    ).length;
  }

  root.innerHTML = `
    <header class="top-navbar">
      <div class="navbar-inner">
        <div class="brand-block">
          <div class="brand-logo">👨‍🍳</div>
          <div>
            <div class="brand-title">${esc(translate(lang, 'merchantPageTitle'))}</div>
            ${loggedVendor ? `<div class="brand-sub">${esc(localizeField(lang, loggedVendor.name))}</div>` : ''}
          </div>
        </div>

        <div class="navbar-controls">
          ${loggedVendor ? `
            <button
              class="role-tab ${uiState.workspaceTab === 'kitchen' ? 'active' : ''}"
              data-action="switch-merchant-tab"
              data-tab="kitchen"
            >
              👨‍🍳 ${esc(translate(lang, 'merchantTabKitchen'))}
              ${kitchenBadge > 0 ? `<span class="badge-counter">${kitchenBadge}</span>` : ''}
            </button>
            <button
              class="role-tab ${uiState.workspaceTab === 'delivery' ? 'active' : ''}"
              data-action="switch-merchant-tab"
              data-tab="delivery"
            >
              🛵 ${esc(translate(lang, 'merchantTabDelivery'))}
              ${deliveryBadge > 0 ? `<span class="badge-counter">${deliveryBadge}</span>` : ''}
            </button>
            <button class="btn-secondary btn-sm" data-action="merchant-logout">
              ${esc(translate(lang, 'merchantLogoutBtn'))}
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
      ${!loggedVendor
        ? renderMerchantLoginGate(lang, state)
        : uiState.workspaceTab === 'kitchen'
          ? renderMerchantView({ lang, state, vendor: loggedVendor, uiState })
          : renderRiderView({ lang, state, vendor: loggedVendor, watchingOrderIds })
      }
    </main>

    ${renderWaModal(lang, loggedVendor)}
  `;

  if (loggedVendor && uiState.workspaceTab === 'delivery') {
    mountAllLiveMaps();
  }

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

document.addEventListener('click', (e) => {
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
  const state = cloudStore.getState();

  if (action === 'set-lang') {
    if (SUPPORTED_LANGS.includes(btn.dataset.lang)) {
      uiState.lang = btn.dataset.lang;
      localStorage.setItem(LANG_KEY, uiState.lang);
      renderMerchantApp();
    }
    return;
  }

  if (action === 'merchant-login-submit') {
    const selEl = document.getElementById('login-vendor-select');
    const pinEl = document.getElementById('login-vendor-pin');
    const vendorId = selEl ? selEl.value : uiState.selectedLoginVendorId;
    const pinVal = (pinEl ? pinEl.value : '').trim();

    const vendor = state.vendors.find((v) => v.id === vendorId);
    if (!vendor || String(vendor.merchantPin || '1111') !== pinVal) {
      showToast(translate(lang, 'merchantWrongPinToast'));
      return;
    }

    uiState.loggedVendorId = vendor.id;
    sessionStorage.setItem(MERCHANT_AUTH_KEY, vendor.id);
    renderMerchantApp();
    return;
  }

  if (action === 'merchant-logout') {
    uiState.loggedVendorId = null;
    sessionStorage.removeItem(MERCHANT_AUTH_KEY);
    renderMerchantApp();
    return;
  }

  if (action === 'switch-merchant-tab') {
    uiState.workspaceTab = btn.dataset.tab;
    renderMerchantApp();
    return;
  }

  if (action === 'open-wa-share') {
    uiState.showWaModal = true;
    renderMerchantApp();
    return;
  }

  if (action === 'close-modals' || action === 'backdrop-close') {
    uiState.showWaModal = false;
    renderMerchantApp();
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

  if (!uiState.loggedVendorId) return;

  if (action === 'merchant-set-status') {
    const orderId = btn.dataset.orderId;
    const nextStatus = btn.dataset.status;
    cloudStore.mutate((draft) => {
      const ord = draft.orders.find((o) => o.id === orderId && o.vendorId === uiState.loggedVendorId);
      if (ord) {
        ord.status = nextStatus;
        ord.lastGpsTimestamp = Date.now();
      }
    });
    renderMerchantApp();
    return;
  }

  if (action === 'save-vendor-settings') {
    const modeEl = document.getElementById('m-mode-select');
    const cutoffEl = document.getElementById('m-cutoff-time');
    const feeEl = document.getElementById('m-delivery-fee');
    const schedEl = document.getElementById('m-schedule-note');

    cloudStore.mutate((draft) => {
      const v = draft.vendors.find((x) => x.id === uiState.loggedVendorId);
      if (v) {
        if (modeEl) v.mode = modeEl.value;
        if (cutoffEl && v.mode === 'daily_cutoff') v.cutoffTime = cutoffEl.value;
        if (feeEl) {
          const parsedFee = Number(feeEl.value);
          v.deliveryFee = !Number.isNaN(parsedFee) && parsedFee > 0 ? parsedFee : 0;
        }
        if (schedEl && schedEl.value.trim()) {
          v.scheduleNote[lang] = schedEl.value.trim();
        }
      }
    });
    showToast(translate(lang, 'merchantSettingsSavedToast'));
    renderMerchantApp();
    return;
  }

  if (action === 'pick-autocomplete-dish') {
    const dishId = btn.dataset.dishId;
    let restoredDish = null;
    cloudStore.mutate((draft) => {
      const v = draft.vendors.find((x) => x.id === uiState.loggedVendorId);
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
    renderMerchantApp();
    return;
  }

  if (action === 'toggle-vault-dish') {
    const dishId = btn.dataset.dishId;
    const makeActive = btn.dataset.active === 'true';
    let targetDish = null;
    cloudStore.mutate((draft) => {
      const v = draft.vendors.find((x) => x.id === uiState.loggedVendorId);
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
    renderMerchantApp();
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
      const v = draft.vendors.find((x) => x.id === uiState.loggedVendorId);
      if (!v) return;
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
    renderMerchantApp();
    return;
  }

  // Rider Delivery & Real GPS Actions
  if (action === 'rider-start-delivery') {
    const orderId = btn.dataset.orderId;
    const spots = getCampusSpots(state);
    cloudStore.mutate((draft) => {
      const ord = draft.orders.find((o) => o.id === orderId && o.vendorId === uiState.loggedVendorId);
      const v = draft.vendors.find((x) => x.id === uiState.loggedVendorId);
      if (ord && v) {
        const spot = spots.find((s) => s.id === ord.spotId) || spots[0];
        const pos = interpolateGps(v.kitchenLat, v.kitchenLng, spot.lat, spot.lng, 22);
        ord.status = 'delivering';
        ord.riderProgress = 22;
        ord.riderLat = pos.lat;
        ord.riderLng = pos.lng;
        ord.lastGpsTimestamp = Date.now();
      }
    });
    showToast(translate(lang, 'riderGpsUpdatedToast'));
    renderMerchantApp();
    return;
  }

  if (action === 'rider-start-watch-gps') {
    const orderId = btn.dataset.orderId;
    if (!navigator.geolocation) return;

    if (geoWatchIds.has(orderId)) {
      navigator.geolocation.clearWatch(geoWatchIds.get(orderId));
    }
    watchingOrderIds.add(orderId);
    renderMerchantApp();

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        cloudStore.mutate((draft) => {
          const ord = draft.orders.find((o) => o.id === orderId);
          if (ord) {
            ord.usingRealGps = true;
            ord.riderLat = Number(latitude.toFixed(6));
            ord.riderLng = Number(longitude.toFixed(6));
            ord.lastGpsTimestamp = Date.now();
          }
        });
      },
      () => {
        watchingOrderIds.delete(orderId);
        renderMerchantApp();
      },
      { enableHighAccuracy: true, maximumAge: 3000, timeout: 10000 }
    );
    geoWatchIds.set(orderId, watchId);
    showToast(translate(lang, 'riderGpsUpdatedToast'));
    return;
  }

  if (action === 'rider-stop-watch-gps') {
    const orderId = btn.dataset.orderId;
    if (geoWatchIds.has(orderId) && navigator.geolocation) {
      navigator.geolocation.clearWatch(geoWatchIds.get(orderId));
      geoWatchIds.delete(orderId);
    }
    watchingOrderIds.delete(orderId);
    renderMerchantApp();
    return;
  }

  if (action === 'rider-step-gps') {
    const orderId = btn.dataset.orderId;
    const nextPct = Number(btn.dataset.progress);
    const spots = getCampusSpots(state);
    cloudStore.mutate((draft) => {
      const ord = draft.orders.find((o) => o.id === orderId && o.vendorId === uiState.loggedVendorId);
      const v = draft.vendors.find((x) => x.id === uiState.loggedVendorId);
      if (ord && v) {
        const spot = spots.find((s) => s.id === ord.spotId) || spots[0];
        const pos = interpolateGps(v.kitchenLat, v.kitchenLng, spot.lat, spot.lng, nextPct);
        ord.usingRealGps = false;
        ord.riderProgress = nextPct;
        ord.riderLat = pos.lat;
        ord.riderLng = pos.lng;
        ord.lastGpsTimestamp = Date.now();
      }
    });
    showToast(translate(lang, 'riderGpsUpdatedToast'));
    renderMerchantApp();
    return;
  }

  if (action === 'rider-submit-checkin') {
    const orderId = btn.dataset.orderId;
    if (geoWatchIds.has(orderId) && navigator.geolocation) {
      navigator.geolocation.clearWatch(geoWatchIds.get(orderId));
      geoWatchIds.delete(orderId);
    }
    watchingOrderIds.delete(orderId);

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
    const spots = getCampusSpots(state);

    cloudStore.mutate((draft) => {
      const ord = draft.orders.find((o) => o.id === orderId && o.vendorId === uiState.loggedVendorId);
      if (ord) {
        const spot = spots.find((s) => s.id === ord.spotId) || spots[0];
        ord.status = 'delivered_unpaid';
        ord.riderProgress = 100;
        ord.riderLat = spot.lat;
        ord.riderLng = spot.lng;
        ord.lastGpsTimestamp = Date.now();
        ord.deliveryProof = {
          time: timeStr,
          note: finalNote
        };
      }
    });
    showToast(translate(lang, 'riderCheckinSuccessToast'));
    renderMerchantApp();
    return;
  }

  if (action === 'confirm-payment-settled') {
    const orderId = btn.dataset.orderId;
    cloudStore.mutate((draft) => {
      const ord = draft.orders.find((o) => o.id === orderId && o.vendorId === uiState.loggedVendorId);
      if (ord) {
        ord.status = 'completed';
        const usr = draft.users.find((u) => u.uid === ord.studentUid);
        if (usr && !usr.blocked) {
          usr.trustScore = Math.min(150, (usr.trustScore || 100) + 2);
        }
      }
    });
    showToast(translate(lang, 'riderOrderCompletedToast'));
    renderMerchantApp();
  }
});

document.addEventListener('focusin', (e) => {
  if (e.target && e.target.id === 'merchant-dish-input') {
    if (!uiState.showDishAutocomplete) {
      uiState.showDishAutocomplete = true;
      renderMerchantApp();
    }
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
  if (el.dataset.bind) {
    uiState[el.dataset.bind] = el.value;
  }
});

document.addEventListener('change', (e) => {
  const el = e.target;
  if (el && el.dataset.action === 'change-vendor-mode' && uiState.loggedVendorId) {
    cloudStore.mutate((draft) => {
      const v = draft.vendors.find((x) => x.id === uiState.loggedVendorId);
      if (v) {
        v.mode = el.value;
        if (v.mode === 'daily_cutoff' && !v.cutoffTime) {
          v.cutoffTime = '18:30';
        }
      }
    });
    renderMerchantApp();
  }
});

cloudStore.subscribe(() => {
  renderMerchantApp();
});

renderMerchantApp();
