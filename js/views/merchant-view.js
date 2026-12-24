// Merchant Management Portal:
// - Live Incoming Order Call Board & Auto Kitchen Dish Tally (replaces manual WhatsApp chat counting)
// - Store Operating Mode Toggle: Daily Rotating Menu (with Cutoff Time) vs Fixed Cash-on-Delivery (No Cutoff)
// - Smart Daily Menu Builder with Past-Dish Autocomplete Dropdown + Visible Saved Dish History Vault
// - Store Best-Selling Dishes Analytics & One-Click Group Announcement Generator

import { CAMPUS_SPOTS } from '../seed-data.js';
import { translate, localizeField, formatMoney } from '../i18n.js';

function esc(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function getStatusBadgeLabel(lang, status) {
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

export function renderMerchantView({ lang, state, uiState }) {
  const vendor =
    state.vendors.find((v) => v.id === uiState.merchantVendorId) ||
    state.vendors[0];

  const vendorOrders = state.orders.filter((o) => o.vendorId === vendor.id);
  const totalRevenue = vendorOrders.reduce((s, o) => s + Number(o.total || 0), 0);
  const pendingCount = vendorOrders.filter((o) => o.status === 'pending' || o.status === 'preparing').length;

  const sortedVault = [...vendor.dishVault].sort((a, b) => (b.soldCount || 0) - (a.soldCount || 0));
  const topDish = sortedVault[0];

  // Auto kitchen dish tally across pending & preparing orders
  const tallyMap = new Map();
  for (const ord of vendorOrders) {
    if (ord.status === 'pending' || ord.status === 'preparing') {
      for (const item of ord.items) {
        const key = item.dishId || localizeField(lang, item.name);
        const prev = tallyMap.get(key) || { name: item.name, qty: 0 };
        prev.qty += item.qty;
        tallyMap.set(key, prev);
      }
    }
  }
  const tallyItems = Array.from(tallyMap.values());

  // Autocomplete matching against Saved Dish History Vault (matches across ZH, EN, and MS!)
  const query = (uiState.dishSearchInput || '').trim().toLowerCase();
  const matchedVaultDishes = vendor.dishVault.filter((d) => {
    if (!query) return true;
    return (
      (d.name.zh || '').toLowerCase().includes(query) ||
      (d.name.en || '').toLowerCase().includes(query) ||
      (d.name.ms || '').toLowerCase().includes(query)
    );
  }).sort((a, b) => Number(a.activeToday) - Number(b.activeToday)); // Show saved inactive dishes first!

  const activeTodayDishes = vendor.dishVault.filter((d) => d.activeToday);
  const maxSold = Math.max(1, ...sortedVault.map((d) => d.soldCount || 1));

  return `
    <!-- Store Switcher & Quick Group Announcement Header -->
    <section class="section-card" style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:0.85rem;">
      <div style="display:flex; flex-wrap:wrap; align-items:center; gap:0.65rem;">
        <strong>👨‍🍳 ${esc(translate(lang, 'merchantSelectLabel'))}</strong>
        <select class="form-control" style="width:auto; min-width:270px; font-weight:700;" data-bind="merchantVendorId">
          ${state.vendors.map((v) => `
            <option value="${esc(v.id)}" ${v.id === vendor.id ? 'selected' : ''}>
              ${esc(v.emoji)} ${esc(localizeField(lang, v.name))}
            </option>
          `).join('')}
        </select>
      </div>
      <button class="btn-orange" data-action="open-wa-share">
        📢 ${esc(translate(lang, 'merchantShareWaBtn'))}
      </button>
    </section>

    <!-- Store KPI Cards -->
    <div class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-label">${esc(translate(lang, 'merchantStatsOrders'))}</div>
        <div class="kpi-val">${vendorOrders.length}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">${esc(translate(lang, 'merchantStatsRevenue'))}</div>
        <div class="kpi-val" style="color:var(--brand-green-dark);">${esc(formatMoney(lang, totalRevenue))}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">${esc(translate(lang, 'merchantStatsPendingPrep'))}</div>
        <div class="kpi-val" style="color:var(--accent-orange);">${pendingCount}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">${esc(translate(lang, 'merchantStatsTopDish'))}</div>
        <div class="kpi-val" style="font-size:1.05rem;">
          ${topDish ? `${esc(topDish.emoji)} ${esc(localizeField(lang, topDish.name))}` : '—'}
        </div>
      </div>
    </div>

    <!-- Live Incoming Order Call Board + Store Cutoff Config -->
    <div class="merchant-two-col" style="margin-bottom: 1.35rem;">
      <!-- Left: Live Order Call Board -->
      <section class="section-card" style="margin-bottom:0;">
        <div class="section-head">
          <h2>🔔 ${esc(translate(lang, 'merchantLiveOrdersTitle'))}</h2>
        </div>

        <!-- Auto Kitchen Tally Strip -->
        <div style="background:#fffbeb; border:1px solid #fde68a; border-radius:10px; padding:0.75rem; margin-bottom:1rem;">
          <div style="font-size:0.82rem; font-weight:800; color:#92400e; margin-bottom:0.35rem;">
            🍳 ${esc(translate(lang, 'merchantTallyTitle'))}
          </div>
          ${tallyItems.length === 0 ? `
            <div style="font-size:0.8rem; color:#b45309;">${esc(translate(lang, 'merchantTallyEmpty'))}</div>
          ` : `
            <div class="tag-row">
              ${tallyItems.map((t) => `
                <span class="tag cutoff-open" style="font-size:0.82rem;">
                  ${esc(localizeField(lang, t.name))} × <strong>${t.qty}</strong>
                </span>
              `).join('')}
            </div>
          `}
        </div>

        ${vendorOrders.length === 0 ? `
          <p class="section-sub">${esc(translate(lang, 'merchantNoOrders'))}</p>
        ` : vendorOrders.map((ord) => {
          const spot = CAMPUS_SPOTS.find((s) => s.id === ord.spotId) || CAMPUS_SPOTS[0];
          return `
            <div class="order-track-card" style="padding:0.95rem;">
              <div class="order-track-head">
                <div>
                  <strong>#${esc(ord.id)}</strong> · <span style="font-size:0.8rem; color:#64748b;">${esc(ord.createdAt)}</span>
                </div>
                <span class="status-badge status-${esc(ord.status)}">${esc(getStatusBadgeLabel(lang, ord.status))}</span>
              </div>

              <div style="margin:0.65rem 0; font-size:0.85rem; display:grid; gap:0.25rem;">
                <div>👤 ${esc(translate(lang, 'merchantCustomerInfo', {
                  name: localizeField(lang, ord.studentName),
                  phone: ord.studentPhone,
                  trust: ord.studentTrust
                }))}</div>
                <div>📍 ${esc(localizeField(lang, spot.name))}</div>
                <div style="font-weight:700; color:#0f172a;">
                  🍱 ${ord.items.map((i) => `${esc(localizeField(lang, i.name))} × ${i.qty}`).join(' · ')}
                  — <span style="color:var(--brand-green-dark);">${esc(formatMoney(lang, ord.total))}</span>
                </div>
                ${ord.note ? `<div style="color:#b45309; font-size:0.8rem;">📝 ${esc(localizeField(lang, ord.note))}</div>` : ''}
              </div>

              <div style="display:flex; flex-wrap:wrap; gap:0.5rem; align-items:center;">
                ${ord.status === 'pending' ? `
                  <button class="btn-primary btn-sm" data-action="merchant-set-status" data-order-id="${esc(ord.id)}" data-status="preparing">
                    🍳 ${esc(translate(lang, 'merchantActionAcceptPrep'))}
                  </button>
                ` : ''}
                ${ord.status === 'preparing' ? `
                  <button class="btn-orange btn-sm" data-action="merchant-set-status" data-order-id="${esc(ord.id)}" data-status="ready_pickup">
                    📦 ${esc(translate(lang, 'merchantActionMarkReady'))}
                  </button>
                ` : ''}
                ${ord.status === 'ready_pickup' ? `
                  <span style="font-size:0.8rem; color:#6d28d9; font-weight:700;">🛵 ${esc(translate(lang, 'merchantWaitingRiderHint'))}</span>
                ` : ''}
                ${ord.status === 'delivering' ? `
                  <span style="font-size:0.8rem; color:#15803d; font-weight:700;">🛰️ ${esc(translate(lang, 'merchantDeliveringHint', { pct: ord.riderProgress }))}</span>
                ` : ''}
                ${ord.status === 'delivered_unpaid' ? `
                  <span style="font-size:0.79rem; color:#c2410c; font-weight:600;">${esc(translate(lang, 'merchantWaitingStudentPay'))}</span>
                  <button class="btn-primary btn-sm" data-action="confirm-payment-settled" data-order-id="${esc(ord.id)}">
                    💰 ${esc(translate(lang, 'merchantActionConfirmCash'))}
                  </button>
                ` : ''}
              </div>
            </div>
          `;
        }).join('')}
      </section>

      <!-- Right: Store Mode (Daily Cutoff vs Fixed COD) + Best-Seller Analytics -->
      <div style="display:grid; gap:1.2rem;">
        <section class="section-card" style="margin-bottom:0;">
          <div class="section-head">
            <h2>⏰ ${esc(translate(lang, 'merchantModeCardTitle'))}</h2>
          </div>

          <div class="form-group" style="margin-top:0;">
            <label for="m-mode-select">${esc(translate(lang, 'merchantModeSelectLabel'))}</label>
            <select id="m-mode-select" class="form-control" data-action="change-vendor-mode">
              <option value="daily_cutoff" ${vendor.mode === 'daily_cutoff' ? 'selected' : ''}>
                ${esc(translate(lang, 'merchantModeOptionCutoff'))}
              </option>
              <option value="cod_regular" ${vendor.mode === 'cod_regular' ? 'selected' : ''}>
                ${esc(translate(lang, 'merchantModeOptionCod'))}
              </option>
            </select>
          </div>

          ${vendor.mode === 'daily_cutoff' ? `
            <div class="form-group">
              <label for="m-cutoff-time">${esc(translate(lang, 'merchantCutoffInputLabel'))}</label>
              <input id="m-cutoff-time" type="time" class="form-control" value="${esc(vendor.cutoffTime || '17:30')}" />
            </div>
          ` : `
            <div class="guard-alert" style="background:#ecfdf5; border-color:#86efac; color:#15803d;">
              ✓ ${esc(translate(lang, 'noCutoffNeeded'))}
            </div>
          `}

          <div class="form-group">
            <label for="m-schedule-note">${esc(translate(lang, 'merchantScheduleInputLabel'))}</label>
            <input id="m-schedule-note" type="text" class="form-control" value="${esc(localizeField(lang, vendor.scheduleNote))}" />
          </div>

          <button class="btn-primary" style="margin-top:0.85rem;" data-action="save-vendor-settings">
            💾 ${esc(translate(lang, 'merchantSaveSettingsBtn'))}
          </button>
        </section>

        <!-- Store Best-Selling Analytics -->
        <section class="section-card" style="margin-bottom:0;">
          <div class="section-head">
            <h2>📊 ${esc(translate(lang, 'merchantBestSellerChartTitle'))}</h2>
          </div>
          ${sortedVault.map((dish) => {
            const widthPct = Math.max(8, Math.round(((dish.soldCount || 0) / maxSold) * 100));
            return `
              <div class="bar-row">
                <div class="bar-meta">
                  <span>${esc(dish.emoji)} ${esc(localizeField(lang, dish.name))}</span>
                  <span>${esc(translate(lang, 'soldCountText', { count: dish.soldCount || 0 }))}</span>
                </div>
                <div class="bar-track">
                  <div class="bar-fill" style="width:${widthPct}%;"></div>
                </div>
              </div>
            `;
          }).join('')}
        </section>
      </div>
    </div>

    <!-- Smart Daily Menu Builder + Saved Dish History Vault -->
    <section class="section-card">
      <div class="section-head">
        <h2>🍲 ${esc(translate(lang, 'merchantMenuMgrTitle'))}</h2>
      </div>
      <p class="section-sub" style="margin-bottom:1.1rem;">${esc(translate(lang, 'merchantMenuMgrDesc'))}</p>

      <div class="merchant-two-col">
        <!-- Left: Smart Add Dish Input with Past-Dish Autocomplete + Today's Active Menu -->
        <div>
          <div style="background:#f8fafc; border:1px solid #cbd5e1; border-radius:12px; padding:1rem; margin-bottom:1.15rem;">
            <div style="font-weight:800; margin-bottom:0.55rem;">✨ ${esc(translate(lang, 'merchantQuickAddTitle'))}</div>

            <div class="form-group autocomplete-wrap" style="margin-top:0;">
              <label for="merchant-dish-input">${esc(translate(lang, 'merchantDishInputLabel'))}</label>
              <input
                id="merchant-dish-input"
                type="text"
                class="form-control"
                autocomplete="off"
                value="${esc(uiState.dishSearchInput)}"
                placeholder="${esc(translate(lang, 'merchantDishInputPlaceholder'))}"
                data-action="dish-autocomplete-input"
              />

              ${uiState.showDishAutocomplete && matchedVaultDishes.length > 0 ? `
                <div class="autocomplete-dropdown">
                  <div class="autocomplete-head">💡 ${esc(translate(lang, 'merchantAutocompleteHeader'))}</div>
                  ${matchedVaultDishes.map((d) => `
                    <div class="autocomplete-option" data-action="pick-autocomplete-dish" data-dish-id="${esc(d.id)}">
                      <div>
                        <div style="font-weight:700; font-size:0.88rem;">
                          ${esc(d.emoji)} ${esc(localizeField(lang, d.name))}
                          ${d.activeToday ? `<span class="tag mode-cod" style="margin-left:0.35rem;">${esc(translate(lang, 'merchantVaultOnMenuTag'))}</span>` : ''}
                        </div>
                        <div style="font-size:0.76rem; color:#64748b;">
                          ${esc(formatMoney(lang, d.price))} · ${esc(translate(lang, 'soldCountText', { count: d.soldCount || 0 }))}
                        </div>
                      </div>
                      <span class="btn-primary btn-sm" style="pointer-events:none;">
                        ${d.activeToday ? '✓' : '+ ' + esc(translate(lang, 'merchantVaultRestoreBtn'))}
                      </span>
                    </div>
                  `).join('')}
                </div>
              ` : ''}
            </div>

            <div style="display:grid; grid-template-columns: 140px 1fr; gap:0.65rem;">
              <div class="form-group">
                <label for="merchant-dish-price">${esc(translate(lang, 'merchantDishPriceLabel'))}</label>
                <input id="merchant-dish-price" type="number" step="0.10" min="0.50" class="form-control" value="${esc(uiState.newDishPrice)}" placeholder="8.50" />
              </div>
              <div class="form-group">
                <label for="merchant-dish-desc">${esc(translate(lang, 'merchantDishDescLabel'))}</label>
                <input id="merchant-dish-desc" type="text" class="form-control" value="${esc(uiState.newDishDesc)}" placeholder="${esc(translate(lang, 'merchantDishDescPlaceholder'))}" />
              </div>
            </div>

            <button class="btn-primary" style="margin-top:0.8rem;" data-action="publish-new-dish">
              + ${esc(translate(lang, 'merchantAddDishSubmitBtn'))}
            </button>
          </div>

          <!-- Today's Currently Active Menu -->
          <div style="font-weight:800; margin-bottom:0.65rem;">
            🟢 ${esc(translate(lang, 'merchantTodayActiveTitle'))} (${activeTodayDishes.length})
          </div>
          ${activeTodayDishes.map((d) => `
            <div class="vault-item active-today">
              <div>
                <div style="font-weight:700;">${esc(d.emoji)} ${esc(localizeField(lang, d.name))} — <span style="color:var(--brand-green-dark);">${esc(formatMoney(lang, d.price))}</span></div>
                <div style="font-size:0.77rem; color:#475569;">${esc(localizeField(lang, d.desc))}</div>
              </div>
              <button class="btn-danger-outline" data-action="toggle-vault-dish" data-dish-id="${esc(d.id)}" data-active="false">
                ${esc(translate(lang, 'merchantRemoveFromTodayBtn'))}
              </button>
            </div>
          `).join('')}
        </div>

        <!-- Right: Permanently Visible Saved Dish History Vault -->
        <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:12px; padding:1rem;">
          <div style="font-weight:800; font-size:0.98rem; margin-bottom:0.2rem;">
            🗂️ ${esc(translate(lang, 'merchantVaultTitle'))}
          </div>
          <p class="section-sub" style="margin-bottom:0.85rem;">${esc(translate(lang, 'merchantVaultSubtitle'))}</p>

          ${vendor.dishVault.map((d) => `
            <div class="vault-item ${d.activeToday ? 'active-today' : ''}">
              <div>
                <div style="font-weight:700; font-size:0.9rem;">
                  ${esc(d.emoji)} ${esc(localizeField(lang, d.name))}
                </div>
                <div style="font-size:0.77rem; color:#64748b;">
                  ${esc(formatMoney(lang, d.price))} · ${esc(translate(lang, 'soldCountText', { count: d.soldCount || 0 }))}
                </div>
              </div>
              ${d.activeToday ? `
                <span class="tag mode-cod">✓ ${esc(translate(lang, 'merchantVaultOnMenuTag'))}</span>
              ` : `
                <button class="btn-primary btn-sm" data-action="toggle-vault-dish" data-dish-id="${esc(d.id)}" data-active="true">
                  + ${esc(translate(lang, 'merchantVaultRestoreBtn'))}
                </button>
              `}
            </div>
          `).join('')}
        </div>
      </div>
    </section>
  `;
}
