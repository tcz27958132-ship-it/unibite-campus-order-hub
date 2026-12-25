// Student Portal View for UniMAP Pauh Putra (index.html)
// - Default Language: Bahasa Melayu ('ms'), switchable to 'zh' & 'en'
// - Closed stores are visually greyed-out (`vendor-closed`) and unclickable, showing Business Hours & Today Delay Notice
// - Mandatory Google Account Login before placing orders (Zero Trust Score!)
// - Checkout pops up Merchant's Uploaded QR Code for upfront payment + receipt proof upload
// - Live Rider GPS Map ONLY activates when status === 'delivering' (hidden while waiting for batch dispatch!)

import { getCampusSpots } from '../seed-data.js';
import { translate, localizeField, formatMoney, formatCountdownText } from '../i18n.js';
import { renderOrderLiveMap } from '../campus-map.js';

function esc(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function getCutoffInfo(vendor) {
  if (vendor.mode !== 'daily_cutoff' || !vendor.cutoffTime) {
    return { isCutoffMode: false, isOpen: true, minsLeft: null };
  }
  const [hh, mm] = vendor.cutoffTime.split(':').map(Number);
  if (Number.isNaN(hh) || Number.isNaN(mm)) {
    return { isCutoffMode: true, isOpen: true, minsLeft: 120 };
  }
  const now = new Date();
  const currentMins = now.getHours() * 60 + now.getMinutes();
  const cutoffMins = hh * 60 + mm;
  const diff = cutoffMins - currentMins;
  return {
    isCutoffMode: true,
    isOpen: diff > 0,
    minsLeft: Math.max(0, diff)
  };
}

export function evaluateVendorOpenState(vendor) {
  if (!vendor || vendor.isOpenManual === false) {
    return { isOpen: false, reason: 'manual_closed' };
  }
  // Check daily operating hours (openTime -> closeTime)
  if (vendor.openTime && vendor.closeTime) {
    const [oh, om] = vendor.openTime.split(':').map(Number);
    const [ch, cm] = vendor.closeTime.split(':').map(Number);
    if (!Number.isNaN(oh) && !Number.isNaN(ch)) {
      const now = new Date();
      const cur = now.getHours() * 60 + now.getMinutes();
      const start = oh * 60 + (om || 0);
      const end = ch * 60 + (cm || 0);
      const withinHours = start <= end
        ? cur >= start && cur <= end
        : cur >= start || cur <= end; // Supports late-night crossing midnight
      if (!withinHours) {
        return { isOpen: false, reason: 'outside_hours' };
      }
    }
  }
  const cutoff = getCutoffInfo(vendor);
  if (cutoff.isCutoffMode && !cutoff.isOpen) {
    return { isOpen: false, reason: 'cutoff_passed' };
  }
  return { isOpen: true, reason: 'open' };
}

function renderStatusStepper(lang, status) {
  const stages = [
    { key: 'awaiting_verify', label: translate(lang, 'step1Short') },
    { key: 'preparing', label: translate(lang, 'step2Short') },
    { key: 'ready_pickup', label: translate(lang, 'step3Short') },
    { key: 'delivering', label: translate(lang, 'step4Short') },
    { key: 'completed', label: translate(lang, 'step5Short') }
  ];
  const currentIdx = stages.findIndex((s) => s.key === status);

  return `
    <div class="stepper-bar" style="grid-template-columns: repeat(5, 1fr);">
      ${stages.map((stage, idx) => {
        let cls = '';
        if (idx < currentIdx || status === 'completed') cls = 'done';
        else if (idx === currentIdx) cls = 'current';
        return `
          <div class="step-node ${cls}">
            <div class="step-dot">${idx < currentIdx || status === 'completed' ? '✓' : idx + 1}</div>
            <div>${esc(stage.label)}</div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function getStatusLabel(lang, status) {
  const map = {
    awaiting_verify: 'statusAwaitingVerify',
    preparing: 'statusPreparing',
    ready_pickup: 'statusReadyBatch',
    delivering: 'statusDelivering',
    completed: 'statusCompleted'
  };
  return translate(lang, map[status] || 'statusAwaitingVerify');
}

function getStatusBanner(lang, status) {
  const map = {
    awaiting_verify: 'bannerAwaitingVerify',
    preparing: 'bannerPreparing',
    ready_pickup: 'bannerReadyBatch',
    delivering: 'bannerDelivering',
    completed: 'bannerCompleted'
  };
  return translate(lang, map[status] || 'bannerAwaitingVerify');
}

// Step 1: Landing Screen — Choose Vendor (Closed Vendors Greyed-Out & Unclickable!)
function renderVendorDirectoryScreen({ lang, state, uiState }) {
  const filteredVendors = state.vendors.filter((v) => {
    if (uiState.vendorFilter === 'daily') return v.mode === 'daily_cutoff';
    if (uiState.vendorFilter === 'cod') return v.mode === 'cod_regular';
    return true;
  });

  // Sort open vendors before greyed-out closed vendors
  const sortedVendors = [...filteredVendors].sort((a, b) => {
    const aOpen = evaluateVendorOpenState(a).isOpen ? 1 : 0;
    const bOpen = evaluateVendorOpenState(b).isOpen ? 1 : 0;
    return bOpen - aOpen;
  });

  return `
    <section class="section-card">
      <div class="section-head">
        <h2>🏪 ${esc(translate(lang, 'studentChooseVendorTitle'))}</h2>
        <span class="section-sub">${esc(translate(lang, 'studentChooseVendorDesc'))}</span>
      </div>

      <div class="filter-pills">
        <button class="filter-pill ${uiState.vendorFilter === 'all' ? 'active' : ''}" data-action="filter-vendors" data-filter="all">
          ${esc(translate(lang, 'filterAll'))}
        </button>
        <button class="filter-pill ${uiState.vendorFilter === 'daily' ? 'active' : ''}" data-action="filter-vendors" data-filter="daily">
          ${esc(translate(lang, 'filterDailyCutoff'))}
        </button>
        <button class="filter-pill ${uiState.vendorFilter === 'cod' ? 'active' : ''}" data-action="filter-vendors" data-filter="cod">
          ${esc(translate(lang, 'filterCodRegular'))}
        </button>
      </div>

      ${sortedVendors.length === 0 ? `
        <div style="text-align:center; padding:2.4rem 1rem; color:#64748b;">
          <div style="font-size:2.2rem; margin-bottom:0.5rem;">🍽️</div>
          <p>${esc(translate(lang, 'emptyVendorsNotice'))}</p>
        </div>
      ` : `
        <div class="vendor-grid" style="margin-bottom:0;">
          ${sortedVendors.map((v) => {
            const openInfo = evaluateVendorOpenState(v);
            const cutoff = getCutoffInfo(v);
            const activeDishes = (v.dishVault || []).filter((d) => d.activeToday);
            const topDishes = [...activeDishes]
              .sort((a, b) => (b.soldCount || 0) - (a.soldCount || 0))
              .slice(0, 2);
            const fee = Number(v.deliveryFee || 0);

            return `
              <article
                class="vendor-card ${!openInfo.isOpen ? 'vendor-closed' : ''}"
                ${openInfo.isOpen ? `data-action="open-vendor-store" data-vendor-id="${esc(v.id)}"` : ''}
              >
                <div>
                  <div class="vendor-head">
                    <div class="vendor-emoji">${esc(v.emoji || '🍱')}</div>
                    <div>
                      <div class="vendor-name">${esc(localizeField(lang, v.name))}</div>
                      <div class="vendor-cat">${esc(localizeField(lang, v.categoryTag))}</div>
                    </div>
                  </div>

                  <div class="tag-row" style="margin-top:0.6rem;">
                    ${openInfo.isOpen
                      ? `<span class="tag mode-cod">🟢 ${esc(translate(lang, 'badgeOpenNow'))}</span>`
                      : `<span class="tag cutoff-closed">⚫ ${esc(translate(lang, 'badgeClosedNow'))}</span>`
                    }
                    <span class="tag halal">
                      ${esc(translate(lang, v.halal ? 'badgeHalal' : 'badgeNonHalal'))}
                    </span>
                    ${cutoff.isCutoffMode
                      ? cutoff.isOpen
                        ? `<span class="tag cutoff-open">⏰ ${esc(translate(lang, 'cutoffLabel'))} ${esc(v.cutoffTime)} (${esc(translate(lang, 'cutoffRemaining', { time: formatCountdownText(lang, cutoff.minsLeft) }))})</span>`
                        : `<span class="tag cutoff-closed">⛔ ${esc(translate(lang, 'cutoffClosed'))}</span>`
                      : ''
                    }
                  </div>

                  ${topDishes.length > 0 ? `
                    <div style="margin-top:0.6rem; font-size:0.79rem; color:#c2410c; background:#fff7ed; padding:0.42rem 0.6rem; border-radius:8px;">
                      🔥 <strong>${esc(translate(lang, 'storeTopDishesLabel'))}</strong>
                      ${topDishes.map((d) => esc(localizeField(lang, d.name))).join(' · ')}
                    </div>
                  ` : ''}
                </div>

                <div>
                  <div class="vendor-schedule" style="margin-bottom:0.65rem;">
                    <div>🕒 <strong>${esc(translate(lang, 'hoursLabel'))}:</strong> ${esc(v.openTime || '09:00')} - ${esc(v.closeTime || '22:00')}</div>
                    ${v.todayNotice ? `
                      <div style="margin-top:0.2rem; color:#b45309; font-weight:700;">
                        📢 ${esc(translate(lang, 'todayDelayNoticeLabel'))}: ${esc(v.todayNotice)}
                      </div>
                    ` : ''}
                    ${fee > 0 ? `
                      <div style="margin-top:0.2rem;">
                        💰 <strong>${esc(translate(lang, 'deliveryFeeLabel'))}:</strong> ${esc(formatMoney(lang, fee))}
                      </div>
                    ` : ''}
                  </div>

                  <button
                    class="btn-primary btn-block btn-sm"
                    ${openInfo.isOpen ? `data-action="open-vendor-store" data-vendor-id="${esc(v.id)}"` : 'disabled'}
                  >
                    ${openInfo.isOpen ? `${esc(translate(lang, 'enterStoreMenuBtn'))} →` : esc(translate(lang, 'storeClosedBtnText'))}
                  </button>
                </div>
              </article>
            `;
          }).join('')}
        </div>
      `}
    </section>
  `;
}

// Step 2: Inside Selected Open Vendor's Menu + QR Payment Checkout Trigger
function renderSelectedVendorStoreScreen({ lang, state, authUser, studentProfile, uiState }) {
  const spots = getCampusSpots(state);
  const selectedVendor = state.vendors.find((v) => v.id === uiState.selectedVendorId);
  if (!selectedVendor || !evaluateVendorOpenState(selectedVendor).isOpen) {
    return renderVendorDirectoryScreen({ lang, state, uiState });
  }

  const activeDishes = [...(selectedVendor.dishVault || []).filter((d) => d.activeToday)]
    .sort((a, b) => (b.soldCount || 0) - (a.soldCount || 0));
  const topIds = activeDishes.slice(0, 2).map((d) => d.id);
  const storeFee = Number(selectedVendor.deliveryFee || 0);

  const cartVendor = state.vendors.find((v) => v.id === uiState.cartVendorId) || selectedVendor;
  const cartSubtotal = uiState.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const rawVendorFee = Number(cartVendor ? cartVendor.deliveryFee : 0);
  const cartDelivery = uiState.cart.length > 0 && rawVendorFee > 0 ? rawVendorFee : 0;
  const cartTotal = cartSubtotal + cartDelivery;

  const isFullySignedIn = Boolean(authUser && studentProfile && studentProfile.phone);

  return `
    <button class="back-nav-btn" data-action="back-to-vendors">
      ← ${esc(translate(lang, 'backToVendorsBtn'))}
    </button>

    <div class="student-layout">
      <section class="section-card">
        <div style="padding-bottom:1rem; margin-bottom:1rem; border-bottom:2px solid #f1f5f9;">
          <div class="vendor-head">
            <div class="vendor-emoji" style="width:54px; height:54px; font-size:2rem;">${esc(selectedVendor.emoji || '🍱')}</div>
            <div>
              <h2 style="font-size:1.22rem; font-weight:800;">${esc(localizeField(lang, selectedVendor.name))}</h2>
              <div class="vendor-cat" style="margin-top:0.15rem;">${esc(localizeField(lang, selectedVendor.categoryTag))}</div>
              <div style="font-size:0.8rem; color:#475569; margin-top:0.35rem;">
                🕒 ${esc(translate(lang, 'hoursLabel'))}: ${esc(selectedVendor.openTime || '09:00')} - ${esc(selectedVendor.closeTime || '22:00')}
                ${selectedVendor.todayNotice ? ` · <strong style="color:#b45309;">📢 ${esc(selectedVendor.todayNotice)}</strong>` : ''}
              </div>
            </div>
          </div>
          ${storeFee > 0 ? `
            <div class="vendor-schedule" style="margin-top:0.65rem;">
              💰 <strong>${esc(translate(lang, 'deliveryFeeLabel'))}:</strong> ${esc(formatMoney(lang, storeFee))}
            </div>
          ` : ''}
        </div>

        <div class="section-head">
          <h2>🍽️ ${esc(translate(lang, 'menuTodayHeader'))}</h2>
          <span class="section-sub">${esc(translate(lang, 'menuDishCount', { count: activeDishes.length }))}</span>
        </div>

        <div class="dish-list">
          ${activeDishes.map((dish) => {
            const isTop = topIds.includes(dish.id) && (dish.soldCount || 0) > 0;
            return `
              <div class="dish-card">
                <div class="dish-top">
                  <div class="dish-icon">${esc(dish.emoji || '🍲')}</div>
                  <div>
                    <div class="dish-title">${esc(localizeField(lang, dish.name))}</div>
                    <div class="tag-row" style="margin-top:0.25rem;">
                      ${isTop ? `<span class="sold-pill">🔥 ${esc(translate(lang, 'badgeTopDish'))}</span>` : ''}
                      <span class="tag" style="background:#f1f5f9;color:#475569;">
                        ${esc(translate(lang, 'soldCountText', { count: dish.soldCount || 0 }))}
                      </span>
                    </div>
                    ${localizeField(lang, dish.desc) ? `<div class="dish-desc">${esc(localizeField(lang, dish.desc))}</div>` : ''}
                  </div>
                </div>
                <div class="dish-footer">
                  <span class="price-tag">${esc(formatMoney(lang, dish.price))}</span>
                  <button
                    class="btn-primary btn-sm"
                    data-action="add-to-cart"
                    data-vendor-id="${esc(selectedVendor.id)}"
                    data-dish-id="${esc(dish.id)}"
                  >
                    + ${esc(translate(lang, 'addToCartBtn'))}
                  </button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </section>

      <!-- Right Basket -->
      <aside class="section-card basket-card">
        <div class="section-head">
          <h2>🧺 ${esc(translate(lang, 'cartTitle'))}</h2>
          ${uiState.cart.length > 0 ? `
            <button class="btn-danger-outline" data-action="clear-cart">${esc(translate(lang, 'cartClearBtn'))}</button>
          ` : ''}
        </div>

        ${uiState.cart.length === 0 ? `
          <p class="section-sub" style="padding: 1rem 0;">${esc(translate(lang, 'cartEmpty'))}</p>
        ` : `
          <div style="font-size:0.8rem; font-weight:700; color:#008746; margin-bottom:0.5rem;">
            ${esc(translate(lang, 'cartVendorNotice', { vendor: localizeField(lang, cartVendor.name) }))}
          </div>

          <div>
            ${uiState.cart.map((item) => `
              <div class="cart-item-row">
                <div style="flex:1;">
                  <div style="font-weight:700; font-size:0.88rem;">${esc(localizeField(lang, item.name))}</div>
                  <div style="font-size:0.78rem; color:#64748b;">${esc(formatMoney(lang, item.price * item.qty))}</div>
                </div>
                <div class="qty-controls">
                  <button class="qty-btn" data-action="cart-qty" data-dish-id="${esc(item.dishId)}" data-delta="-1">−</button>
                  <span style="font-weight:700; min-width:18px; text-align:center;">${item.qty}</span>
                  <button class="qty-btn" data-action="cart-qty" data-dish-id="${esc(item.dishId)}" data-delta="1">+</button>
                </div>
              </div>
            `).join('')}
          </div>

          <div class="form-group">
            <label for="checkout-spot">${esc(translate(lang, 'cartPickupSpotLabel'))}</label>
            <select id="checkout-spot" class="form-control" data-bind="checkoutSpotId">
              ${spots.map((spot) => `
                <option value="${esc(spot.id)}" ${uiState.checkoutSpotId === spot.id ? 'selected' : ''}>
                  ${esc(localizeField(lang, spot.name))}
                </option>
              `).join('')}
            </select>
          </div>

          <div class="form-group">
            <label for="checkout-note">${esc(translate(lang, 'cartNoteLabel'))}</label>
            <input
              id="checkout-note"
              type="text"
              class="form-control"
              data-bind="checkoutNote"
              value="${esc(uiState.checkoutNote)}"
              placeholder="${esc(translate(lang, 'cartNotePlaceholder'))}"
            />
          </div>

          <div class="cart-summary">
            ${cartDelivery > 0 ? `
              <div class="summary-line">
                <span>${esc(translate(lang, 'cartSubtotalLabel'))}</span>
                <span>${esc(formatMoney(lang, cartSubtotal))}</span>
              </div>
              <div class="summary-line">
                <span>${esc(translate(lang, 'deliveryFeeLabel'))}</span>
                <span>${esc(formatMoney(lang, cartDelivery))}</span>
              </div>
            ` : ''}
            <div class="summary-line summary-total">
              <span>${esc(translate(lang, 'cartTotalLabel'))}</span>
              <span>${esc(formatMoney(lang, cartTotal))}</span>
            </div>
          </div>

          ${!isFullySignedIn ? `
            <button class="btn-orange btn-block" style="margin-top:0.85rem;" data-action="open-auth-modal">
              🔐 ${esc(translate(lang, 'authSignInBtn'))}
            </button>
          ` : `
            <button class="btn-primary btn-block" style="margin-top:0.85rem;" data-action="open-qr-pay-modal">
              📲 ${esc(translate(lang, 'cartProceedQrBtn'))}
            </button>
          `}
        `}
      </aside>
    </div>
  `;
}

// Step 3: Student Live Order Tracker (Live Rider GPS Map ONLY shown when status === 'delivering'!)
function renderMyOrdersScreen({ lang, state, authUser }) {
  const spots = getCampusSpots(state);
  const myOrders = authUser
    ? state.orders.filter((o) => o.studentUid === authUser.uid)
    : [];

  return `
    <button class="back-nav-btn" data-action="back-to-vendors">
      ← ${esc(translate(lang, 'backToVendorsBtn'))}
    </button>

    <section class="section-card">
      <div class="section-head">
        <h2>🛰️ ${esc(translate(lang, 'myOrdersTitle'))}</h2>
      </div>

      ${!authUser ? `
        <p class="section-sub" style="margin-bottom:0.85rem;">${esc(translate(lang, 'authNeedLoginToast'))}</p>
        <button class="btn-primary btn-sm" data-action="open-auth-modal">🔐 ${esc(translate(lang, 'authSignInBtn'))}</button>
      ` : myOrders.length === 0 ? `
        <p class="section-sub">${esc(translate(lang, 'myOrdersEmpty'))}</p>
      ` : myOrders.map((order) => {
        const vendor = state.vendors.find((v) => v.id === order.vendorId);
        const spot = spots.find((s) => s.id === order.spotId) || spots[0];
        // CRITICAL PRIVACY & BATCH RULE: Only show live rider GPS map once status === 'delivering'!
        const showLiveMap = order.status === 'delivering';

        return `
          <div class="order-track-card">
            <div class="order-track-head">
              <div>
                <strong>${esc(translate(lang, 'orderIdLabel'))} #${esc(order.id)}</strong>
                <span style="margin-left:0.6rem; font-size:0.82rem; color:#64748b;">
                  ${esc(localizeField(lang, order.vendorName))}
                </span>
              </div>
              <div style="display:flex; align-items:center; gap:0.5rem;">
                <span class="tag mode-daily">🔑 ${esc(translate(lang, 'orderPinLabel'))}: ${esc(order.pin)}</span>
                <span class="status-badge status-${esc(order.status === 'awaiting_verify' ? 'delivered_unpaid' : order.status)}">
                  ${esc(getStatusLabel(lang, order.status))}
                </span>
              </div>
            </div>

            ${renderStatusStepper(lang, order.status)}

            <div class="status-live-banner">
              ${esc(getStatusBanner(lang, order.status))}
            </div>

            ${showLiveMap ? renderOrderLiveMap(lang, order, vendor, state, 'stu') : ''}

            <div style="font-size:0.84rem; color:#334155; display:grid; gap:0.25rem;">
              <div>📍 <strong>${esc(translate(lang, 'orderSpotLabel'))}:</strong> ${esc(localizeField(lang, spot.name))}</div>
              <div>🍽️ ${order.items.map((it) => `${esc(localizeField(lang, it.name))} × ${it.qty}`).join(' · ')} — <strong>${esc(formatMoney(lang, order.total))}</strong></div>
            </div>

            ${order.status === 'completed' && order.deliveryProof ? `
              <div class="proof-unlocked-box">
                <div style="font-weight:800; color:#065f46; margin-bottom:0.25rem;">
                  ✅ ${esc(translate(lang, 'riderProofCardTitle'))}
                </div>
                <div style="font-size:0.82rem; color:#047857;">
                  🕒 ${esc(translate(lang, 'riderProofTime'))}: ${esc(order.deliveryProof.time)}
                  ${order.deliveryProof.note ? ` · 📝 ${esc(order.deliveryProof.note)}` : ''}
                </div>
              </div>
            ` : ''}
          </div>
        `;
      }).join('')}
    </section>
  `;
}

export function renderStudentView({ lang, state, authUser, studentProfile, uiState }) {
  if (uiState.studentScreen === 'store') {
    return renderSelectedVendorStoreScreen({ lang, state, authUser, studentProfile, uiState });
  }
  if (uiState.studentScreen === 'orders') {
    return renderMyOrdersScreen({ lang, state, authUser });
  }
  return renderVendorDirectoryScreen({ lang, state, uiState });
}
