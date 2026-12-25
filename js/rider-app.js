// Standalone Rider Dispatch Controller (rider.html?m=<merchantUid>&token=<riderToken>)
// Allows delivery runners to batch same-spot orders, stream real GPS, and check in WITHOUT touching Merchant's Google Account!

import { getCampusSpots } from './seed-data.js';
import { translate, SUPPORTED_LANGS, DEFAULT_USER_LANG } from './i18n.js';
import { cloudStore } from './cloud-store.js';
import { renderRiderView } from './views/rider-view.js';
import { mountAllLiveMaps, interpolateGps } from './campus-map.js';

const LANG_KEY = 'unibite_user_lang_v3';
const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : new URLSearchParams();
const merchantIdParam = params.get('m') || '';
const tokenParam = params.get('token') || '';

const uiState = {
  lang: SUPPORTED_LANGS.includes(localStorage.getItem(LANG_KEY))
    ? localStorage.getItem(LANG_KEY)
    : DEFAULT_USER_LANG,
  watchId: null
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

function getAuthorizedVendor(state) {
  if (!merchantIdParam || !tokenParam) return null;
  const v = state.vendors.find((x) => x.id === merchantIdParam);
  if (!v || String(v.riderToken || '') !== tokenParam) return null;
  return v;
}

export function renderRiderApp() {
  const root = document.getElementById('app');
  if (!root) return;

  const lang = uiState.lang;
  document.documentElement.lang = lang;
  document.title = translate(lang, 'riderPageTitle');

  const state = cloudStore.getState();
  const vendor = getAuthorizedVendor(state);

  root.innerHTML = `
    <header class="top-navbar">
      <div class="navbar-inner">
        <div class="brand-block">
          <div class="brand-logo">🛵</div>
          <div>
            <div class="brand-title">${esc(translate(lang, 'riderPageTitle'))}</div>
          </div>
        </div>

        <div class="navbar-controls">
          <div class="lang-switcher" role="group" aria-label="${esc(translate(lang, 'langGroupAria'))}">
            <button class="lang-btn ${lang === 'ms' ? 'active' : ''}" data-action="set-lang" data-lang="ms">Bahasa Melayu</button>
            <button class="lang-btn ${lang === 'zh' ? 'active' : ''}" data-action="set-lang" data-lang="zh">中文</button>
            <button class="lang-btn ${lang === 'en' ? 'active' : ''}" data-action="set-lang" data-lang="en">English</button>
          </div>
        </div>
      </div>
    </header>

    <main class="main-container">
      ${!vendor ? `
        <div class="login-gate-wrap" style="text-align:center;">
          <h2 style="font-size:1.18rem; margin-bottom:0.5rem;">🔒 ${esc(translate(lang, 'riderInvalidLinkTitle'))}</h2>
          <p class="section-sub">${esc(translate(lang, 'riderInvalidLinkDesc'))}</p>
        </div>
      ` : renderRiderView({ lang, state, vendor, isWatchingGps: uiState.watchId !== null })}
    </main>
  `;

  if (vendor) {
    mountAllLiveMaps();
  }
}

document.addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;

  const action = btn.dataset.action;
  const lang = uiState.lang;
  const state = cloudStore.getState();
  const vendor = getAuthorizedVendor(state);

  if (action === 'set-lang') {
    if (SUPPORTED_LANGS.includes(btn.dataset.lang)) {
      uiState.lang = btn.dataset.lang;
      localStorage.setItem(LANG_KEY, uiState.lang);
      renderRiderApp();
    }
    return;
  }

  if (!vendor) return;
  const spots = getCampusSpots(state);

  // Batch start delivery for ALL ready orders going to the same UniMAP spot!
  if (action === 'rider-start-batch-spot') {
    const spotId = btn.dataset.spotId;
    const spot = spots.find((s) => s.id === spotId) || spots[0];
    const targetIds = state.orders
      .filter((o) => o.vendorId === vendor.id && o.status === 'ready_pickup' && o.spotId === spotId)
      .map((o) => o.id);

    const batchId = 'BATCH-' + Date.now();
    const pos = interpolateGps(vendor.kitchenLat, vendor.kitchenLng, spot.lat, spot.lng, 18);

    await cloudStore.updateBatchOrders(targetIds, (ord) => {
      ord.status = 'delivering';
      ord.batchId = batchId;
      ord.riderProgress = 18;
      ord.riderLat = pos.lat;
      ord.riderLng = pos.lng;
      ord.lastGpsTimestamp = Date.now();
    });
    showToast(translate(lang, 'riderGpsUpdatedToast'));
    return;
  }

  if (action === 'rider-start-single') {
    const orderId = btn.dataset.orderId;
    const ordRef = state.orders.find((o) => o.id === orderId);
    if (!ordRef) return;
    const spot = spots.find((s) => s.id === ordRef.spotId) || spots[0];
    const pos = interpolateGps(vendor.kitchenLat, vendor.kitchenLng, spot.lat, spot.lng, 18);

    await cloudStore.updateOrder(orderId, (ord) => {
      ord.status = 'delivering';
      ord.riderProgress = 18;
      ord.riderLat = pos.lat;
      ord.riderLng = pos.lng;
      ord.lastGpsTimestamp = Date.now();
    });
    showToast(translate(lang, 'riderGpsUpdatedToast'));
    return;
  }

  if (action === 'rider-start-watch-gps') {
    if (!navigator.geolocation) return;
    if (uiState.watchId !== null) {
      navigator.geolocation.clearWatch(uiState.watchId);
    }
    uiState.watchId = navigator.geolocation.watchPosition(
      (position) => {
        const lat = Number(position.coords.latitude.toFixed(6));
        const lng = Number(position.coords.longitude.toFixed(6));
        const activeIds = cloudStore.getState().orders
          .filter((o) => o.vendorId === vendor.id && o.status === 'delivering')
          .map((o) => o.id);

        cloudStore.updateBatchOrders(activeIds, (ord) => {
          ord.usingRealGps = true;
          ord.riderLat = lat;
          ord.riderLng = lng;
          ord.lastGpsTimestamp = Date.now();
        });
      },
      () => {
        uiState.watchId = null;
        renderRiderApp();
      },
      { enableHighAccuracy: true, maximumAge: 3000, timeout: 10000 }
    );
    renderRiderApp();
    showToast(translate(lang, 'riderGpsUpdatedToast'));
    return;
  }

  if (action === 'rider-stop-watch-gps') {
    if (uiState.watchId !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(uiState.watchId);
    }
    uiState.watchId = null;
    renderRiderApp();
    return;
  }

  if (action === 'rider-step-gps') {
    const orderId = btn.dataset.orderId;
    const nextPct = Number(btn.dataset.progress);
    const ordRef = state.orders.find((o) => o.id === orderId);
    if (!ordRef) return;
    const spot = spots.find((s) => s.id === ordRef.spotId) || spots[0];
    const pos = interpolateGps(vendor.kitchenLat, vendor.kitchenLng, spot.lat, spot.lng, nextPct);

    // If this order belongs to a batch, move all active orders in that batch together!
    const batchIds = ordRef.batchId
      ? state.orders
          .filter((o) => o.vendorId === vendor.id && o.status === 'delivering' && o.batchId === ordRef.batchId)
          .map((o) => o.id)
      : [orderId];

    await cloudStore.updateBatchOrders(batchIds, (ord) => {
      ord.usingRealGps = false;
      ord.riderProgress = nextPct;
      ord.riderLat = pos.lat;
      ord.riderLng = pos.lng;
      ord.lastGpsTimestamp = Date.now();
    });
    showToast(translate(lang, 'riderGpsUpdatedToast'));
    return;
  }

  if (action === 'rider-submit-checkin') {
    const orderId = btn.dataset.orderId;
    const noteVal = (document.getElementById(`proof-note-${orderId}`)?.value || '').trim();
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    await cloudStore.updateOrder(orderId, (ord) => {
      const spot = spots.find((s) => s.id === ord.spotId) || spots[0];
      ord.status = 'completed';
      ord.riderProgress = 100;
      ord.riderLat = spot.lat;
      ord.riderLng = spot.lng;
      ord.lastGpsTimestamp = Date.now();
      ord.deliveryProof = {
        time: timeStr,
        note: noteVal || 'OK'
      };
    });
    showToast(translate(lang, 'riderCheckinSuccessToast'));
  }
});

cloudStore.subscribe(() => {
  renderRiderApp();
});

renderRiderApp();
