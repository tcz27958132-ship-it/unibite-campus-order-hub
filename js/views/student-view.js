// Pure Student Ordering & Live Tracking View (index.html ONLY)
// - Step 1 Landing Screen: Direct Vendor Selection Directory (no clutter, choose which store to order from first)
// - Step 2 Vendor Menu Screen: Selected Store's Best-Sellers, Today's Menu & Zero-Default-Delivery-Fee Basket
// - Step 3 Live Order Tracking Screen: 6-Step Progress + 100% Free Real-Street OpenStreetMap Rider GPS + Check-in Payment Gate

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

export function getGlobalBestSellers(vendors, limit = 8) {
  const all = [];
  for (const v of vendors) {
    for (const d of v.dishVault) {
      if (d.activeToday) {
        all.push({ dish: d, vendor: v });
      }
    }
  }
  all.sort((a, b) => (b.dish.soldCount || 0) - (a.dish.soldCount || 0));
  return all.slice(0, limit);
}

function renderStatusStepper(lang, status) {
  const orderStages = [
    { key: 'pending', label: translate(lang, 'step1Short') },
    { key: 'preparing', label: translate(lang, 'step2Short') },
    { key: 'ready_pickup', label: translate(lang, 'step3Short') },
    { key: 'delivering', label: translate(lang, 'step4Short') },
    { key: 'delivered_unpaid', label: translate(lang, 'step5Short') },
    { key: 'completed', label: translate(lang, 'step6Short') }
  ];
  const currentIdx = orderStages.findIndex((s) => s.key === status);

  return `
    <div class="stepper-bar">
      ${orderStages.map((stage, idx) => {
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
    pending: 'statusPending',
    preparing: 'statusPreparing',
    ready_pickup: 'statusReadyPickup',
    delivering: 'statusDelivering',
    delivered_unpaid: 'statusDeliveredUnpaid',
    completed: 'statusCompleted'
  };
  return translate(lang, map[status] || 'statusPending');
}

function getStatusBanner(lang, status) {
  const map = {
    pending: 'statusBannerPending',
    preparing: 'statusBannerPreparing',
    ready_pickup: 'statusBannerReady',
    delivering: 'statusBannerDelivering',
    delivered_unpaid: 'statusBannerDelivered',
    completed: 'statusBannerCompleted'
  };
  return translate(lang, map[status] || 'statusBannerPending');
}

// Step 1: Landing Screen — Direct Vendor Selection
function renderVendorDirectoryScreen({ lang, state, uiState }) {
  const filteredVendors = state.vendors.filter((v) => {
    if (uiState.vendorFilter === 'daily') return v.mode === 'daily_cutoff';
    if (uiState.vendorFilter === 'cod') return v.mode === 'cod_regular';
    return true;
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

      <div class="vendor-grid" style="margin-bottom:0;">
        ${filteredVendors.map((v) => {
          const cutoff = getCutoffInfo(v);
          const activeDishes = v.dishVault.filter((d) => d.activeToday);
          const topDishes = [...activeDishes]
            .sort((a, b) => (b.soldCount || 0) - (a.soldCount || 0))
            .slice(0, 2);
          const fee = Number(v.deliveryFee || 0);

          return `
            <article class="vendor-card" data-action="open-vendor-store" data-vendor-id="${esc(v.id)}">
              <div>
                <div class="vendor-head">
                  <div class="vendor-emoji">${esc(v.emoji)}</div>
                  <div>
                    <div class="vendor-name">${esc(localizeField(lang, v.name))}</div>
                    <div class="vendor-cat">${esc(localizeField(lang, v.categoryTag))}</div>
                  </div>
                </div>

                <div class="tag-row" style="margin-top:0.6rem;">
                  <span class="tag ${v.mode === 'daily_cutoff' ? 'mode-daily' : 'mode-cod'}">
                    ${esc(translate(lang, v.mode === 'daily_cutoff' ? 'badgeDailyMode' : 'badgeCodMode'))}
                  </span>
                  <span class="tag halal">
                    ${esc(translate(lang, v.halal ? 'badgeHalal' : 'badgeNonHalal'))}
                  </span>
                  ${cutoff.isCutoffMode
                    ? cutoff.isOpen
                      ? `<span class="tag cutoff-open">⏰ ${esc(translate(lang, 'cutoffLabel'))} ${esc(v.cutoffTime)} (${esc(translate(lang, 'cutoffRemaining', { time: formatCountdownText(lang, cutoff.minsLeft) }))})</span>`
                      : `<span class="tag cutoff-closed">⛔ ${esc(translate(lang, 'cutoffClosed'))}</span>`
                    : `<span class="tag mode-cod">✓ ${esc(translate(lang, 'noCutoffNeeded'))}</span>`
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
                  <div>🚚 <strong>${esc(translate(lang, 'deliveryScheduleLabel'))}:</strong> ${esc(localizeField(lang, v.scheduleNote))}</div>
                  ${fee > 0 ? `
                    <div style="margin-top:0.2rem;">
                      💰 <strong>${esc(translate(lang, 'minOrderLabel'))}:</strong> ${esc(formatMoney(lang, fee))}
                    </div>
                  ` : ''}
                </div>

                <button class="btn-primary btn-block btn-sm" data-action="open-vendor-store" data-vendor-id="${esc(v.id)}">
                  ${esc(translate(lang, 'enterStoreMenuBtn'))} →
                </button>
              </div>
            </article>
          `;
        }).join('')}
      </div>
    </section>
  `;
}

// Step 2: Inside Selected Vendor's Menu + Zero-Default-Delivery-Fee Checkout
function renderSelectedVendorStoreScreen({ lang, state, currentUser, uiState }) {
  const spots = getCampusSpots(state);
  const selectedVendor =
    state.vendors.find((v) => v.id === uiState.selectedVendorId) ||
    state.vendors[0];

  if (!selectedVendor) {
    return renderVendorDirectoryScreen({ lang, state, uiState });
  }

  // Sort dishes so store's best-sellers appear prominently first
  const activeDishes = [...selectedVendor.dishVault.filter((d) => d.activeToday)]
    .sort((a, b) => (b.soldCount || 0) - (a.soldCount || 0));
  const selectedCutoff = getCutoffInfo(selectedVendor);
  const topIds = activeDishes.slice(0, 2).map((d) => d.id);
  const storeFee = Number(selectedVendor.deliveryFee || 0);

  // Basket computation: ONLY add deliveryFee if the merchant explicitly configured deliveryFee > 0!
  const cartVendor = state.vendors.find((v) => v.id === uiState.cartVendorId) || selectedVendor;
  const cartSubtotal = uiState.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const rawVendorFee = Number(cartVendor ? cartVendor.deliveryFee : 0);
  const cartDelivery = uiState.cart.length > 0 && rawVendorFee > 0 ? rawVendorFee : 0;
  const cartTotal = cartSubtotal + cartDelivery;
  const needsPhoneBinding = !currentUser.phoneVerified || !currentUser.phone;

  return `
    <button class="back-nav-btn" data-action="back-to-vendors">
      ← ${esc(translate(lang, 'backToVendorsBtn'))}
    </button>

    <div class="student-layout">
      <section class="section-card">
        <div style="padding-bottom:1rem; margin-bottom:1rem; border-bottom:2px solid #f1f5f9;">
          <div class="vendor-head">
            <div class="vendor-emoji" style="width:54px; height:54px; font-size:2rem;">${esc(selectedVendor.emoji)}</div>
            <div>
              <h2 style="font-size:1.22rem; font-weight:800;">${esc(localizeField(lang, selectedVendor.name))}</h2>
              <div class="vendor-cat" style="margin-top:0.15rem;">${esc(localizeField(lang, selectedVendor.categoryTag))}</div>
              <div class="tag-row" style="margin-top:0.5rem;">
                <span class="tag ${selectedVendor.mode === 'daily_cutoff' ? 'mode-daily' : 'mode-cod'}">
                  ${esc(translate(lang, selectedVendor.mode === 'daily_cutoff' ? 'badgeDailyMode' : 'badgeCodMode'))}
                </span>
                <span class="tag halal">
                  ${esc(translate(lang, selectedVendor.halal ? 'badgeHalal' : 'badgeNonHalal'))}
                </span>
                ${selectedCutoff.isCutoffMode
                  ? selectedCutoff.isOpen
                    ? `<span class="tag cutoff-open">⏰ ${esc(translate(lang, 'cutoffLabel'))} ${esc(selectedVendor.cutoffTime)} (${esc(translate(lang, 'cutoffRemaining', { time: formatCountdownText(lang, selectedCutoff.minsLeft) }))})</span>`
                    : `<span class="tag cutoff-closed">⛔ ${esc(translate(lang, 'cutoffClosed'))}</span>`
                  : `<span class="tag mode-cod">✓ ${esc(translate(lang, 'noCutoffNeeded'))}</span>`
                }
              </div>
            </div>
          </div>

          <div class="vendor-schedule" style="margin-top:0.75rem;">
            <div>🚚 <strong>${esc(translate(lang, 'deliveryScheduleLabel'))}:</strong> ${esc(localizeField(lang, selectedVendor.scheduleNote))}</div>
            ${storeFee > 0 ? `
              <div style="margin-top:0.2rem;">
                💰 <strong>${esc(translate(lang, 'minOrderLabel'))}:</strong> ${esc(formatMoney(lang, storeFee))}
              </div>
            ` : ''}
          </div>
        </div>

        <div class="section-head">
          <h2>🍽️ ${esc(translate(lang, 'menuTodayHeader'))}</h2>
          <span class="section-sub">${esc(translate(lang, 'menuDishCount', { count: activeDishes.length }))}</span>
        </div>

        ${!selectedCutoff.isOpen ? `
          <div class="guard-alert" style="margin-bottom: 0.9rem;">
            ⛔ ${esc(translate(lang, 'menuClosedNotice'))}
          </div>
        ` : ''}

        <div class="dish-list">
          ${activeDishes.map((dish) => {
            const isTop = topIds.includes(dish.id);
            return `
              <div class="dish-card">
                <div class="dish-top">
                  <div class="dish-icon">${esc(dish.emoji)}</div>
                  <div>
                    <div class="dish-title">${esc(localizeField(lang, dish.name))}</div>
                    <div class="tag-row" style="margin-top:0.25rem;">
                      ${isTop ? `<span class="sold-pill">🔥 ${esc(translate(lang, 'badgeTopDish'))}</span>` : ''}
                      <span class="tag" style="background:#f1f5f9;color:#475569;">
                        ${esc(translate(lang, 'soldCountText', { count: dish.soldCount || 0 }))}
                      </span>
                    </div>
                    <div class="dish-desc">${esc(localizeField(lang, dish.desc))}</div>
                  </div>
                </div>
                <div class="dish-footer">
                  <span class="price-tag">${esc(formatMoney(lang, dish.price))}</span>
                  <button
                    class="btn-primary btn-sm"
                    data-action="add-to-cart"
                    data-vendor-id="${esc(selectedVendor.id)}"
                    data-dish-id="${esc(dish.id)}"
                    ${!selectedCutoff.isOpen ? 'disabled' : ''}
                  >
                    + ${esc(translate(lang, 'addToCartBtn'))}
                  </button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </section>

      <!-- Right Basket & Checkout Panel -->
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
            ${esc(translate(lang, 'cartVendorNotice', { vendor: localizeField(lang, cartVendor ? cartVendor.name : '') }))}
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
            <label for="checkout-pay">${esc(translate(lang, 'cartPaymentMethodLabel'))}</label>
            <select id="checkout-pay" class="form-control" data-bind="checkoutPaymentMethod">
              <option value="cod_cash" ${uiState.checkoutPaymentMethod === 'cod_cash' ? 'selected' : ''}>
                ${esc(translate(lang, 'payMethodCodCash'))}
              </option>
              <option value="qr_wallet" ${uiState.checkoutPaymentMethod === 'qr_wallet' ? 'selected' : ''}>
                ${esc(translate(lang, 'payMethodQrWallet'))}
              </option>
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
                <span>${esc(translate(lang, 'cartDeliveryFeeLabel'))}</span>
                <span>${esc(formatMoney(lang, cartDelivery))}</span>
              </div>
            ` : ''}
            <div class="summary-line summary-total">
              <span>${esc(translate(lang, 'cartTotalLabel'))}</span>
              <span>${esc(formatMoney(lang, cartTotal))}</span>
            </div>
          </div>

          ${needsPhoneBinding ? `
            <div class="guard-alert">
              📱 ${esc(translate(lang, 'cartPhoneGuardWarn'))}
            </div>
            <button class="btn-orange btn-block" data-action="open-auth-modal">
              📱 ${esc(translate(lang, 'cartBindAndOrderBtn'))}
            </button>
          ` : `
            <button class="btn-primary btn-block" style="margin-top:0.85rem;" data-action="submit-order">
              🚀 ${esc(translate(lang, 'cartSubmitBtn'))}
            </button>
          `}
        `}
      </aside>
    </div>
  `;
}

// Step 3: Live Orders & Real OpenStreetMap Rider Tracking
function renderMyOrdersScreen({ lang, state, currentUser }) {
  const spots = getCampusSpots(state);
  const myOrders = state.orders.filter(
    (o) => o.studentUid === currentUser.uid || currentUser.uid.startsWith('guest-')
  );

  return `
    <button class="back-nav-btn" data-action="back-to-vendors">
      ← ${esc(translate(lang, 'backToVendorsBtn'))}
    </button>

    <section class="section-card">
      <div class="section-head">
        <h2>🛰️ ${esc(translate(lang, 'myOrdersTitle'))}</h2>
      </div>

      ${myOrders.length === 0 ? `
        <p class="section-sub">${esc(translate(lang, 'myOrdersEmpty'))}</p>
      ` : myOrders.map((order) => {
        const vendor = state.vendors.find((v) => v.id === order.vendorId);
        const spot = spots.find((s) => s.id === order.spotId) || spots[0];
        const showLiveMap = order.status === 'delivering' || order.status === 'delivered_unpaid';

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
                <span class="status-badge status-${esc(order.status)}">${esc(getStatusLabel(lang, order.status))}</span>
              </div>
            </div>

            ${renderStatusStepper(lang, order.status)}

            <div class="status-live-banner">
              ${esc(getStatusBanner(lang, order.status))}
            </div>

            ${showLiveMap ? renderOrderLiveMap(lang, order, vendor, state, 'stu') : ''}

            <div style="font-size:0.84rem; color:#334155; display:grid; gap:0.25rem;">
              <div>📍 <strong>${esc(translate(lang, 'orderSpotLabel'))}:</strong> ${esc(localizeField(lang, spot.name))}</div>
              <div>💳 <strong>${esc(translate(lang, 'orderPayMethodTag'))}:</strong> ${esc(translate(lang, order.paymentMethod === 'qr_wallet' ? 'payMethodQrWallet' : 'payMethodCodCash'))}</div>
              <div>🍽️ ${order.items.map((it) => `${esc(localizeField(lang, it.name))} × ${it.qty}`).join(' · ')} — <strong>${esc(formatMoney(lang, order.total))}</strong></div>
            </div>

            ${order.status === 'delivered_unpaid' ? `
              <div class="proof-unlocked-box">
                <div style="font-weight:800; color:#065f46; margin-bottom:0.35rem;">
                  ✅ ${esc(translate(lang, 'riderProofCardTitle'))}
                </div>
                ${order.deliveryProof ? `
                  <div style="font-size:0.82rem; color:#047857; margin-bottom:0.65rem;">
                    <div>🕒 ${esc(translate(lang, 'riderProofTime'))}: ${esc(order.deliveryProof.time)}</div>
                    <div>📸 ${esc(translate(lang, 'riderProofNote'))}: ${esc(localizeField(lang, order.deliveryProof.note))}</div>
                  </div>
                ` : ''}
                ${order.studentMarkedPaid ? `
                  <div style="font-weight:700; color:#0369a1; font-size:0.86rem;">
                    ⏳ ${esc(translate(lang, 'studentPaidWaitingRider'))}
                  </div>
                ` : `
                  <button class="btn-primary btn-block" data-action="student-confirm-pay" data-order-id="${esc(order.id)}">
                    💳 ${esc(translate(lang, 'studentPayNowBtn'))} (${esc(formatMoney(lang, order.total))})
                  </button>
                `}
              </div>
            ` : order.status !== 'completed' ? `
              <div class="payment-lock-box">
                🔒 ${esc(translate(lang, 'paymentLockedHint'))}
              </div>
            ` : ''}
          </div>
        `;
      }).join('')}
    </section>
  `;
}

export function renderStudentView({ lang, state, currentUser, uiState }) {
  if (uiState.studentScreen === 'store') {
    return renderSelectedVendorStoreScreen({ lang, state, currentUser, uiState });
  }
  if (uiState.studentScreen === 'orders') {
    return renderMyOrdersScreen({ lang, state, currentUser });
  }
  return renderVendorDirectoryScreen({ lang, state, uiState });
}
