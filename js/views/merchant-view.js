// Clean, Spacious 3-Tab Merchant Store Dashboard (merchant.html)
// Tab 1: Live Orders & QR Receipt Verification (only unsettled active daily orders so yesterday's settled orders don't clutter!)
// Tab 2: Menu Builder, Camera/Image OCR Menu Scanner & Saved Historical Dish Vault
// Tab 3: Store Operating Hours, Delay Notice, Mandatory Payment QR Code & Dedicated Rider Dispatch Link

import { getCampusSpots } from '../seed-data.js';
import { translate, localizeField, formatMoney } from '../i18n.js';
import { evaluateVendorOpenState } from './student-view.js';

function esc(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function getStatusBadgeLabel(lang, status) {
  const map = {
    awaiting_verify: 'statusAwaitingVerify',
    preparing: 'statusPreparing',
    ready_pickup: 'statusReadyBatch',
    delivering: 'statusDelivering',
    completed: 'statusCompleted'
  };
  return translate(lang, map[status] || 'statusAwaitingVerify');
}

export function renderMerchantView({ lang, state, vendor, uiState, riderUrl }) {
  const spots = getCampusSpots(state);
  // Show unsettled current working orders (settled previous-day orders are cleanly archived!)
  const workingOrders = state.orders.filter((o) => o.vendorId === vendor.id && !o.isSettled);
  const todayRevenue = workingOrders.reduce((s, o) => s + Number(o.total || 0), 0);
  const pendingCount = workingOrders.filter(
    (o) => o.status === 'awaiting_verify' || o.status === 'preparing'
  ).length;

  const openInfo = evaluateVendorOpenState(vendor);
  const activeTodayDishes = (vendor.dishVault || []).filter((d) => d.activeToday);
  const sortedVault = [...(vendor.dishVault || [])].sort(
    (a, b) => (b.soldCount || 0) - (a.soldCount || 0)
  );
  const maxSold = Math.max(1, ...sortedVault.map((d) => d.soldCount || 1));

  // Auto kitchen dish tally
  const tallyMap = new Map();
  for (const ord of workingOrders) {
    if (ord.status === 'awaiting_verify' || ord.status === 'preparing') {
      for (const item of ord.items) {
        const key = item.dishId || localizeField(lang, item.name);
        const prev = tallyMap.get(key) || { name: item.name, qty: 0 };
        prev.qty += item.qty;
        tallyMap.set(key, prev);
      }
    }
  }
  const tallyItems = Array.from(tallyMap.values());

  // Autocomplete matching
  const query = (uiState.dishSearchInput || '').trim().toLowerCase();
  const matchedVaultDishes = (vendor.dishVault || []).filter((d) => {
    if (!query) return true;
    return (
      (d.name.ms || '').toLowerCase().includes(query) ||
      (d.name.zh || '').toLowerCase().includes(query) ||
      (d.name.en || '').toLowerCase().includes(query)
    );
  }).sort((a, b) => Number(a.activeToday) - Number(b.activeToday));

  const currentTab = !vendor.qrCodeDataUrl ? 'settings' : (uiState.merchantTab || 'orders');

  return `
    <!-- Clean Top Store Summary Card -->
    <section class="section-card" style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:1rem; padding:1.1rem 1.35rem;">
      <div class="vendor-head" style="align-items:center;">
        <div class="vendor-emoji" style="width:50px; height:50px; font-size:1.85rem;">${esc(vendor.emoji || '🍱')}</div>
        <div>
          <div style="display:flex; flex-wrap:wrap; align-items:center; gap:0.55rem;">
            <h2 style="font-size:1.18rem; font-weight:800;">${esc(localizeField(lang, vendor.name))}</h2>
            <span class="tag ${openInfo.isOpen ? 'mode-cod' : 'cutoff-closed'}">
              ${openInfo.isOpen ? '🟢 ' + esc(translate(lang, 'badgeOpenNow')) : '⚫ ' + esc(translate(lang, 'badgeClosedNow'))}
            </span>
          </div>
          <div style="font-size:0.8rem; color:#64748b; margin-top:0.15rem;">
            🕒 ${esc(vendor.openTime || '09:00')} - ${esc(vendor.closeTime || '22:00')} · ${esc(vendor.ownerEmail)}
          </div>
        </div>
      </div>

      <div style="display:flex; flex-wrap:wrap; gap:0.55rem;">
        <a href="${esc(riderUrl)}" target="_blank" rel="noopener noreferrer" class="btn-secondary btn-sm" style="text-decoration:none; display:inline-flex; align-items:center; gap:0.35rem;">
          🛵 ${esc(translate(lang, 'merchantOpenRiderPageBtn'))} ↗
        </a>
        <button type="button" class="btn-orange btn-sm" data-action="open-wa-share">
          📢 ${esc(translate(lang, 'merchantShareWaBtn'))}
        </button>
      </div>
    </section>

    ${!vendor.qrCodeDataUrl ? `
      <div class="guard-alert" style="margin-bottom:1.1rem; font-size:0.88rem;">
        ⚠️ ${esc(translate(lang, 'merchantQrMissingWarn'))}
      </div>
    ` : ''}

    <!-- Clean 3-Tab Sub-Navigation -->
    <nav class="merchant-nav-pills">
      <button type="button" class="m-nav-pill ${currentTab === 'orders' ? 'active' : ''}" data-action="set-merchant-tab" data-tab="orders">
        📋 ${esc(translate(lang, 'mTabOrders'))}
        ${pendingCount > 0 ? `<span class="badge-counter">${pendingCount}</span>` : ''}
      </button>
      <button type="button" class="m-nav-pill ${currentTab === 'menu' ? 'active' : ''}" data-action="set-merchant-tab" data-tab="menu">
        🍲 ${esc(translate(lang, 'mTabMenu'))} (${activeTodayDishes.length})
      </button>
      <button type="button" class="m-nav-pill ${currentTab === 'settings' ? 'active' : ''}" data-action="set-merchant-tab" data-tab="settings">
        ⚙️ ${esc(translate(lang, 'mTabSettings'))}
      </button>
    </nav>

    <!-- TAB 1: LIVE ORDERS & RECEIPT VERIFICATION -->
    ${currentTab === 'orders' ? `
      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">${esc(translate(lang, 'merchantStatsOrders'))}</div>
          <div class="kpi-val">${workingOrders.length}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">${esc(translate(lang, 'merchantStatsRevenue'))}</div>
          <div class="kpi-val" style="color:var(--brand-green-dark);">${esc(formatMoney(lang, todayRevenue))}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">${esc(translate(lang, 'merchantStatsPending'))}</div>
          <div class="kpi-val" style="color:var(--accent-orange);">${pendingCount}</div>
        </div>
      </div>

      <section class="section-card">
        <div class="section-head">
          <h2>🔔 ${esc(translate(lang, 'merchantLiveOrdersTitle'))}</h2>
        </div>

        <div style="background:#fffbeb; border:1px solid #fde68a; border-radius:10px; padding:0.8rem 0.95rem; margin-bottom:1.1rem;">
          <div style="font-size:0.83rem; font-weight:800; color:#92400e; margin-bottom:0.35rem;">
            🍳 ${esc(translate(lang, 'merchantTallyTitle'))}
          </div>
          ${tallyItems.length === 0 ? `
            <div style="font-size:0.81rem; color:#b45309;">${esc(translate(lang, 'merchantTallyEmpty'))}</div>
          ` : `
            <div class="tag-row">
              ${tallyItems.map((t) => `
                <span class="tag cutoff-open" style="font-size:0.83rem;">
                  ${esc(localizeField(lang, t.name))} × <strong>${t.qty}</strong>
                </span>
              `).join('')}
            </div>
          `}
        </div>

        ${workingOrders.length === 0 ? `
          <div style="text-align:center; padding:2.2rem 1rem; color:#64748b;">
            <div style="font-size:2rem; margin-bottom:0.4rem;">📭</div>
            <p>${esc(translate(lang, 'merchantNoOrders'))}</p>
          </div>
        ` : workingOrders.map((ord) => {
          const spot = spots.find((s) => s.id === ord.spotId) || spots[0];
          return `
            <div class="order-track-card" style="padding:1rem 1.15rem;">
              <div class="order-track-head">
                <div>
                  <strong>#${esc(ord.id)}</strong> · <span style="font-size:0.82rem; color:#64748b;">${esc(ord.createdAt)}</span>
                </div>
                <span class="status-badge status-${esc(ord.status === 'awaiting_verify' ? 'delivered_unpaid' : ord.status)}">
                  ${esc(getStatusBadgeLabel(lang, ord.status))}
                </span>
              </div>

              <div style="margin:0.75rem 0; font-size:0.88rem; display:grid; gap:0.32rem;">
                <div>👤 <strong>${esc(ord.studentName)}</strong> · 📞 ${esc(ord.studentPhone)}</div>
                <div>📍 ${esc(localizeField(lang, spot.name))}</div>
                <div style="font-weight:700; color:#0f172a;">
                  🍱 ${ord.items.map((i) => `${esc(localizeField(lang, i.name))} × ${i.qty}`).join(' · ')}
                  — <span style="color:var(--brand-green-dark);">${esc(formatMoney(lang, ord.total))}</span>
                </div>
                ${ord.note ? `<div style="color:#b45309; font-size:0.82rem;">📝 ${esc(ord.note)}</div>` : ''}

                <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:0.6rem; margin-top:0.25rem;">
                  ${ord.paymentRef ? `<div>💳 <strong>${esc(translate(lang, 'orderReceiptRefLabel'))}:</strong> <code>${esc(ord.paymentRef)}</code></div>` : ''}
                  ${ord.paymentProofImage ? `
                    <img src="${esc(ord.paymentProofImage)}" alt="Receipt" class="receipt-thumb" data-action="preview-image" data-img="${esc(ord.paymentProofImage)}" />
                  ` : ''}
                </div>
              </div>

              <div style="display:flex; flex-wrap:wrap; gap:0.55rem; align-items:center;">
                ${ord.status === 'awaiting_verify' ? `
                  <button type="button" class="btn-primary btn-sm" data-action="merchant-set-status" data-order-id="${esc(ord.id)}" data-status="preparing">
                    ✅ ${esc(translate(lang, 'merchantVerifyPayBtn'))}
                  </button>
                ` : ''}
                ${ord.status === 'preparing' ? `
                  <button type="button" class="btn-orange btn-sm" data-action="merchant-set-status" data-order-id="${esc(ord.id)}" data-status="ready_pickup">
                    📦 ${esc(translate(lang, 'merchantMarkReadyBtn'))}
                  </button>
                ` : ''}
                ${ord.status === 'ready_pickup' ? `
                  <span style="font-size:0.82rem; color:#6d28d9; font-weight:700;">🛵 ${esc(translate(lang, 'merchantWaitingBatchHint'))}</span>
                ` : ''}
              </div>
            </div>
          `;
        }).join('')}
      </section>
    ` : ''}

    <!-- TAB 2: MENU BUILDER, PHOTO OCR SCANNER & SAVED DISH VAULT -->
    ${currentTab === 'menu' ? `
      <section class="section-card">
        <div class="section-head" style="align-items:center;">
          <h2>🍲 ${esc(translate(lang, 'merchantMenuMgrTitle'))}</h2>
          <button type="button" class="btn-orange" data-action="open-scan-menu-modal">
            📷 ${esc(translate(lang, 'merchantScanMenuBtn'))}
          </button>
        </div>

        <!-- Clean Quick-Add Bar -->
        <div style="background:#f8fafc; border:1px solid #cbd5e1; border-radius:12px; padding:1.1rem; margin-bottom:1.35rem;">
          <div style="display:grid; grid-template-columns: 1.5fr 130px 1.2fr auto; gap:0.75rem; align-items:end;">
            <div class="form-group autocomplete-wrap" style="margin-top:0;">
              <label for="merchant-dish-input">${esc(translate(lang, 'merchantDishInputLabel'))}</label>
              <input
                id="merchant-dish-input"
                type="text"
                class="form-control"
                autocomplete="off"
                value="${esc(uiState.dishSearchInput)}"
                placeholder="${esc(translate(lang, 'merchantDishInputPlaceholder'))}"
              />

              ${uiState.showDishAutocomplete && matchedVaultDishes.length > 0 ? `
                <div class="autocomplete-dropdown">
                  <div class="autocomplete-head">💡 ${esc(translate(lang, 'merchantAutocompleteHeader'))}</div>
                  ${matchedVaultDishes.map((d) => `
                    <div class="autocomplete-option" data-action="pick-autocomplete-dish" data-dish-id="${esc(d.id)}">
                      <div>
                        <div style="font-weight:700; font-size:0.88rem;">
                          ${esc(d.emoji || '🍲')} ${esc(localizeField(lang, d.name))}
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

            <div class="form-group" style="margin-top:0;">
              <label for="merchant-dish-price">${esc(translate(lang, 'merchantDishPriceLabel'))}</label>
              <input id="merchant-dish-price" type="number" step="0.10" min="0.50" class="form-control" value="${esc(uiState.newDishPrice)}" placeholder="8.50" />
            </div>

            <div class="form-group" style="margin-top:0;">
              <label for="merchant-dish-desc">${esc(translate(lang, 'merchantDishDescLabel'))}</label>
              <input id="merchant-dish-desc" type="text" class="form-control" value="${esc(uiState.newDishDesc)}" placeholder="${esc(translate(lang, 'merchantDishDescPlaceholder'))}" />
            </div>

            <button type="button" class="btn-primary" style="height:40px; white-space:nowrap;" data-action="publish-new-dish">
              + ${esc(translate(lang, 'merchantAddDishSubmitBtn'))}
            </button>
          </div>
        </div>

        <div class="merchant-two-col">
          <div>
            <div style="font-weight:800; font-size:0.98rem; margin-bottom:0.75rem;">
              🟢 ${esc(translate(lang, 'merchantTodayActiveTitle'))} (${activeTodayDishes.length})
            </div>
            ${activeTodayDishes.map((d) => `
              <div class="vault-item active-today">
                <div>
                  <div style="font-weight:700;">${esc(d.emoji || '🍲')} ${esc(localizeField(lang, d.name))} — <span style="color:var(--brand-green-dark);">${esc(formatMoney(lang, d.price))}</span></div>
                  ${localizeField(lang, d.desc) ? `<div style="font-size:0.77rem; color:#475569;">${esc(localizeField(lang, d.desc))}</div>` : ''}
                </div>
                <button type="button" class="btn-danger-outline" data-action="toggle-vault-dish" data-dish-id="${esc(d.id)}" data-active="false">
                  ${esc(translate(lang, 'merchantRemoveFromTodayBtn'))}
                </button>
              </div>
            `).join('')}
          </div>

          <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:12px; padding:1rem;">
            <div style="font-weight:800; font-size:0.98rem; margin-bottom:0.75rem;">
              🗂️ ${esc(translate(lang, 'merchantVaultTitle'))} (${(vendor.dishVault || []).length})
            </div>
            ${(vendor.dishVault || []).map((d) => `
              <div class="vault-item ${d.activeToday ? 'active-today' : ''}">
                <div>
                  <div style="font-weight:700; font-size:0.9rem;">
                    ${esc(d.emoji || '🍲')} ${esc(localizeField(lang, d.name))}
                  </div>
                  <div style="font-size:0.77rem; color:#64748b;">
                    ${esc(formatMoney(lang, d.price))} · ${esc(translate(lang, 'soldCountText', { count: d.soldCount || 0 }))}
                  </div>
                </div>
                ${d.activeToday ? `
                  <span class="tag mode-cod">✓ ${esc(translate(lang, 'merchantVaultOnMenuTag'))}</span>
                ` : `
                  <button type="button" class="btn-primary btn-sm" data-action="toggle-vault-dish" data-dish-id="${esc(d.id)}" data-active="true">
                    + ${esc(translate(lang, 'merchantVaultRestoreBtn'))}
                  </button>
                `}
              </div>
            `).join('')}
          </div>
        </div>

        ${sortedVault.length > 0 ? `
          <div style="margin-top:1.35rem; padding-top:1.15rem; border-top:1px solid #e2e8f0;">
            <h3 style="font-size:0.98rem; font-weight:800; margin-bottom:0.75rem;">📊 ${esc(translate(lang, 'merchantBestSellerChartTitle'))}</h3>
            ${sortedVault.slice(0, 5).map((dish) => {
              const widthPct = Math.max(8, Math.round(((dish.soldCount || 0) / maxSold) * 100));
              return `
                <div class="bar-row">
                  <div class="bar-meta">
                    <span>${esc(dish.emoji || '🍲')} ${esc(localizeField(lang, dish.name))}</span>
                    <span>${esc(translate(lang, 'soldCountText', { count: dish.soldCount || 0 }))}</span>
                  </div>
                  <div class="bar-track">
                    <div class="bar-fill" style="width:${widthPct}%;"></div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        ` : ''}
      </section>
    ` : ''}

    <!-- TAB 3: STORE OPERATING HOURS, MANDATORY QR CODE & RIDER DISPATCH LINK -->
    ${currentTab === 'settings' ? `
      <div class="merchant-two-col">
        <!-- Left Card: Operating Hours, Delay Notice & Mode -->
        <section class="section-card" style="margin-bottom:0;">
          <div class="section-head">
            <h2>⚙️ ${esc(translate(lang, 'merchantOpenStatusCardTitle'))}</h2>
          </div>

          <div class="form-group" style="margin-top:0;">
            <label for="m-open-toggle">${esc(translate(lang, 'merchantToggleOpenLabel'))}</label>
            <select id="m-open-toggle" class="form-control" style="font-weight:700;">
              <option value="true" ${vendor.isOpenManual !== false ? 'selected' : ''}>🟢 ${esc(translate(lang, 'merchantStatusOpenOpt'))}</option>
              <option value="false" ${vendor.isOpenManual === false ? 'selected' : ''}>⚫ ${esc(translate(lang, 'merchantStatusClosedOpt'))}</option>
            </select>
          </div>

          <div style="display:grid; grid-template-columns: 1fr 1fr; gap:0.75rem;">
            <div class="form-group">
              <label for="m-open-time">${esc(translate(lang, 'merchantOpenTimeLabel'))}</label>
              <input id="m-open-time" type="time" class="form-control" value="${esc(vendor.openTime || '09:00')}" />
            </div>
            <div class="form-group">
              <label for="m-close-time">${esc(translate(lang, 'merchantCloseTimeLabel'))}</label>
              <input id="m-close-time" type="time" class="form-control" value="${esc(vendor.closeTime || '22:00')}" />
            </div>
          </div>

          <div class="form-group">
            <label for="m-delay-notice">${esc(translate(lang, 'merchantDelayNoticeLabel'))}</label>
            <input
              id="m-delay-notice"
              type="text"
              class="form-control"
              value="${esc(vendor.todayNotice || '')}"
              placeholder="${esc(translate(lang, 'merchantDelayNoticePlaceholder'))}"
            />
          </div>

          <div class="form-group">
            <label for="m-mode-select">${esc(translate(lang, 'merchantModeSelectLabel'))}</label>
            <select id="m-mode-select" class="form-control" data-action="change-vendor-mode">
              <option value="cod_regular" ${vendor.mode === 'cod_regular' ? 'selected' : ''}>
                ${esc(translate(lang, 'merchantModeOptionCod'))}
              </option>
              <option value="daily_cutoff" ${vendor.mode === 'daily_cutoff' ? 'selected' : ''}>
                ${esc(translate(lang, 'merchantModeOptionCutoff'))}
              </option>
            </select>
          </div>

          ${vendor.mode === 'daily_cutoff' ? `
            <div class="form-group">
              <label for="m-cutoff-time">${esc(translate(lang, 'merchantCutoffInputLabel'))}</label>
              <input id="m-cutoff-time" type="time" class="form-control" value="${esc(vendor.cutoffTime || '18:00')}" />
            </div>
          ` : ''}

          <div class="form-group">
            <label for="m-delivery-fee">${esc(translate(lang, 'merchantOptionalFeeLabel'))}</label>
            <input
              id="m-delivery-fee"
              type="number"
              min="0"
              step="0.50"
              class="form-control"
              value="${Number(vendor.deliveryFee || 0) > 0 ? esc(vendor.deliveryFee) : '0'}"
            />
          </div>

          <button type="button" class="btn-primary btn-block" style="margin-top:1.1rem;" data-action="save-vendor-settings">
            💾 ${esc(translate(lang, 'merchantSaveSettingsBtn'))}
          </button>
        </section>

        <!-- Right Card: Mandatory Payment QR Code + Dedicated Rider Dispatch Link -->
        <div style="display:grid; gap:1.2rem;">
          <section class="section-card" style="margin-bottom:0;">
            <div class="section-head">
              <h2>📲 ${esc(translate(lang, 'merchantQrUploadLabel'))}</h2>
            </div>

            <div class="custom-file-picker">
              <input id="m-qr-file" type="file" accept="image/*" class="hidden-file-input" data-action="upload-merchant-qr" />
              <label for="m-qr-file" class="file-pick-btn">📤 ${esc(translate(lang, 'fileChooseQrBtn'))}</label>
              <span class="file-pick-status ${(uiState.pendingQrDataUrl || vendor.qrCodeDataUrl) ? 'has-file' : ''}">
                ${(uiState.pendingQrDataUrl || vendor.qrCodeDataUrl)
                  ? '✓ ' + esc(translate(lang, 'fileStatusSelected'))
                  : esc(translate(lang, 'fileStatusNone'))
                }
              </span>
            </div>

            ${(uiState.pendingQrDataUrl || vendor.qrCodeDataUrl) ? `
              <div class="qr-preview-box" style="margin-top:0.85rem;">
                <img src="${esc(uiState.pendingQrDataUrl || vendor.qrCodeDataUrl)}" alt="Merchant Payment QR" />
              </div>
            ` : ''}

            ${uiState.pendingQrDataUrl ? `
              <button type="button" class="btn-primary btn-block" style="margin-top:0.75rem;" data-action="save-vendor-settings">
                💾 ${esc(translate(lang, 'merchantSaveSettingsBtn'))}
              </button>
            ` : ''}
          </section>

          <section class="section-card" style="margin-bottom:0; background:linear-gradient(135deg, #f0fdf4 0%, #ffffff 100%); border-color:#86efac;">
            <div class="section-head" style="margin-bottom:0.4rem;">
              <h2>🛵 ${esc(translate(lang, 'merchantRiderCardTitle'))}</h2>
            </div>
            <p class="section-sub" style="margin-bottom:0.85rem;">${esc(translate(lang, 'merchantRiderCardDesc'))}</p>
            <input type="text" class="form-control" style="font-size:0.8rem; background:#ffffff; margin-bottom:0.65rem;" readonly value="${esc(riderUrl)}" />
            <div style="display:flex; flex-wrap:wrap; gap:0.5rem;">
              <button type="button" class="btn-primary btn-sm" data-action="copy-rider-link">
                📋 ${esc(translate(lang, 'merchantCopyRiderLinkBtn'))}
              </button>
              <button type="button" class="btn-danger-outline btn-sm" data-action="reset-rider-link">
                🔄 ${esc(translate(lang, 'merchantResetRiderLinkBtn'))}
              </button>
            </div>
          </section>
        </div>
      </div>
    ` : ''}
  `;
}
