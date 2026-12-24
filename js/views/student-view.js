// Student Ordering Portal:
// - Campus-wide Best-Sellers Chart
// - Daily Cutoff vs All-Day Cash-on-Delivery Vendor Filtering & Live Cutoff Countdown
// - Basket & Phone-Binding Anti-No-Show Guard
// - Grab-style 6-Step Live Order Status Tracker + Interactive Campus GPS Driver Map + Rider Check-in Payment Unlock

import { CAMPUS_SPOTS } from '../seed-data.js';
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

export function getGlobalBestSellers(vendors, limit = 4) {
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

export function renderStudentView({ lang, state, currentUser, uiState }) {
  const bestSellers = getGlobalBestSellers(state.vendors, 4);

  const filteredVendors = state.vendors.filter((v) => {
    if (uiState.vendorFilter === 'daily') return v.mode === 'daily_cutoff';
    if (uiState.vendorFilter === 'cod') return v.mode === 'cod_regular';
    return true;
  });

  const selectedVendor =
    state.vendors.find((v) => v.id === uiState.selectedVendorId) ||
    filteredVendors[0] ||
    state.vendors[0];

  const activeDishes = selectedVendor
    ? selectedVendor.dishVault.filter((d) => d.activeToday)
    : [];
  const selectedCutoff = selectedVendor ? getCutoffInfo(selectedVendor) : { isOpen: true };

  // Determine top 2 dishes inside selected vendor to display Best Seller tag
  const sortedVendorDishIds = [...activeDishes]
    .sort((a, b) => (b.soldCount || 0) - (a.soldCount || 0))
    .slice(0, 2)
    .map((d) => d.id);

  // Basket computation
  const cartVendor = state.vendors.find((v) => v.id === uiState.cartVendorId);
  const cartSubtotal = uiState.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const cartDelivery = cartVendor && uiState.cart.length > 0 ? Number(cartVendor.deliveryFee || 0) : 0;
  const cartTotal = cartSubtotal + cartDelivery;
  const needsPhoneBinding = !currentUser.phoneVerified || !currentUser.phone;

  // Student orders (show current student's orders first, or demo orders so user sees live tracking immediately)
  const myOrders = state.orders.filter(
    (o) => o.studentUid === currentUser.uid || currentUser.uid.startsWith('guest-')
  );

  return `
    <!-- Hero Banner -->
    <section class="hero-banner">
      <h1>${esc(translate(lang, 'studentHeroTitle'))}</h1>
      <p>${esc(translate(lang, 'studentHeroDesc'))}</p>
    </section>

    <!-- Campus-Wide Best-Sellers Top Chart -->
    <section class="section-card">
      <div class="section-head">
        <h2>🔥 ${esc(translate(lang, 'bestSellerTitle'))}</h2>
        <span class="section-sub">${esc(translate(lang, 'bestSellerSubtitle'))}</span>
      </div>
      <div class="bestseller-grid">
        ${bestSellers.map(({ dish, vendor }, idx) => {
          const cutoff = getCutoffInfo(vendor);
          return `
            <div class="bestseller-item">
              <div>
                <div class="bestseller-top-row">
                  <span class="rank-ribbon">${esc(translate(lang, 'rankBadgeText', { rank: idx + 1 }))}</span>
                  <span class="sold-pill">${esc(translate(lang, 'soldCountText', { count: dish.soldCount }))}</span>
                </div>
                <div class="bestseller-dish-title">${esc(dish.emoji)} ${esc(localizeField(lang, dish.name))}</div>
                <div class="bestseller-vendor">${esc(translate(lang, 'fromVendorText', { vendor: localizeField(lang, vendor.name) }))}</div>
              </div>
              <div class="bestseller-bottom">
                <div class="price-tag">${esc(formatMoney(lang, dish.price))}</div>
                <button
                  class="btn-orange btn-sm"
                  data-action="add-to-cart"
                  data-vendor-id="${esc(vendor.id)}"
                  data-dish-id="${esc(dish.id)}"
                  ${!cutoff.isOpen ? 'disabled' : ''}
                >
                  + ${esc(translate(lang, 'addToCartBtn'))}
                </button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </section>

    <!-- Main Ordering + Basket Workspace -->
    <div class="student-layout">
      <div>
        <!-- Vendor Directory -->
        <section class="section-card">
          <div class="section-head">
            <h2>🏪 ${esc(translate(lang, 'vendorSectionTitle'))}</h2>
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

          <div class="vendor-grid">
            ${filteredVendors.map((v) => {
              const isSelected = selectedVendor && v.id === selectedVendor.id;
              const cutoff = getCutoffInfo(v);
              return `
                <article class="vendor-card ${isSelected ? 'selected' : ''}" data-action="select-vendor" data-vendor-id="${esc(v.id)}">
                  <div>
                    <div class="vendor-head">
                      <div class="vendor-emoji">${esc(v.emoji)}</div>
                      <div>
                        <div class="vendor-name">${esc(localizeField(lang, v.name))}</div>
                        <div class="vendor-cat">${esc(localizeField(lang, v.categoryTag))}</div>
                      </div>
                    </div>

                    <div class="tag-row" style="margin-top:0.55rem;">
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
                  </div>

                  <div class="vendor-schedule">
                    <div>🚚 <strong>${esc(translate(lang, 'deliveryScheduleLabel'))}:</strong> ${esc(localizeField(lang, v.scheduleNote))}</div>
                    <div style="margin-top:0.2rem;">
                      💰 <strong>${esc(translate(lang, 'minOrderLabel'))}:</strong>
                      ${v.deliveryFee > 0 ? esc(formatMoney(lang, v.deliveryFee)) : esc(translate(lang, 'freeDelivery'))}
                    </div>
                  </div>
                </article>
              `;
            }).join('')}
          </div>

          <!-- Selected Vendor Today's Menu -->
          ${selectedVendor ? `
            <div style="border-top: 2px solid #f1f5f9; padding-top: 1.1rem;">
              <div class="section-head">
                <h2>${esc(selectedVendor.emoji)} ${esc(localizeField(lang, selectedVendor.name))} — ${esc(translate(lang, 'menuTodayHeader'))}</h2>
                <span class="section-sub">${esc(translate(lang, 'menuDishCount', { count: activeDishes.length }))}</span>
              </div>

              ${!selectedCutoff.isOpen ? `
                <div class="guard-alert" style="margin-bottom: 0.9rem;">
                  ⛔ ${esc(translate(lang, 'menuClosedNotice'))}
                </div>
              ` : ''}

              <div class="dish-list">
                ${activeDishes.map((dish) => {
                  const isTop = sortedVendorDishIds.includes(dish.id);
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
            </div>
          ` : ''}
        </section>

        <!-- Active Orders & Grab-style Live Map Tracker -->
        <section class="section-card">
          <div class="section-head">
            <h2>🛰️ ${esc(translate(lang, 'myOrdersTitle'))}</h2>
          </div>

          ${myOrders.length === 0 ? `
            <p class="section-sub">${esc(translate(lang, 'myOrdersEmpty'))}</p>
          ` : myOrders.map((order) => {
            const vendor = state.vendors.find((v) => v.id === order.vendorId);
            const spot = CAMPUS_SPOTS.find((s) => s.id === order.spotId) || CAMPUS_SPOTS[0];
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

                ${showLiveMap ? renderOrderLiveMap(lang, order, vendor) : ''}

                <div style="font-size:0.84rem; color:#334155; display:grid; gap:0.25rem;">
                  <div>📍 <strong>${esc(translate(lang, 'orderSpotLabel'))}:</strong> ${esc(localizeField(lang, spot.name))}</div>
                  <div>💳 <strong>${esc(translate(lang, 'orderPayMethodTag'))}:</strong> ${esc(translate(lang, order.paymentMethod === 'qr_wallet' ? 'payMethodQrWallet' : 'payMethodCodCash'))}</div>
                  <div>🍽️ ${order.items.map((it) => `${esc(localizeField(lang, it.name))} × ${it.qty}`).join(' · ')} — <strong>${esc(formatMoney(lang, order.total))}</strong></div>
                </div>

                <!-- Rider Check-In Gate Before Student Payment -->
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
      </div>

      <!-- Sticky Right Basket & Checkout Panel -->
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
              ${CAMPUS_SPOTS.map((spot) => `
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
            <div class="summary-line">
              <span>${esc(translate(lang, 'cartSubtotalLabel'))}</span>
              <span>${esc(formatMoney(lang, cartSubtotal))}</span>
            </div>
            <div class="summary-line">
              <span>${esc(translate(lang, 'cartDeliveryFeeLabel'))}</span>
              <span>${cartDelivery > 0 ? esc(formatMoney(lang, cartDelivery)) : esc(translate(lang, 'freeDelivery'))}</span>
            </div>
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
