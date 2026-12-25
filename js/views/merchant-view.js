// Merchant Store Management View (1 Google Account = 1 Store Document `merchant_<uid>`)
// - Business Hours, Manual Open/Close Switch (greys out store on student page), Today's Delay Notice
// - Upload Merchant Payment QR Code (shown to student at checkout!)
// - Dedicated Rider Dispatch Link Generator (riders NEVER log into merchant's Google account!)
// - Incoming Orders with Student Uploaded QR Payment Receipt Verification
// - Smart Menu Photo OCR Scanner + Saved Dish History Vault

import { getCampusSpots } from '../seed-data.js';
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
  const vendorOrders = state.orders.filter((o) => o.vendorId === vendor.id);
  const totalRevenue = vendorOrders.reduce((s, o) => s + Number(o.total || 0), 0);
  const pendingCount = vendorOrders.filter(
    (o) => o.status === 'awaiting_verify' || o.status === 'preparing'
  ).length;

  const sortedVault = [...(vendor.dishVault || [])].sort(
    (a, b) => (b.soldCount || 0) - (a.soldCount || 0)
  );
  const maxSold = Math.max(1, ...sortedVault.map((d) => d.soldCount || 1));

  // Auto kitchen dish tally across awaiting_verify & preparing orders
  const tallyMap = new Map();
  for (const ord of vendorOrders) {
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

  // Smart Past-Dish Autocomplete
  const query = (uiState.dishSearchInput || '').trim().toLowerCase();
  const matchedVaultDishes = (vendor.dishVault || []).filter((d) => {
    if (!query) return true;
    return (
      (d.name.ms || '').toLowerCase().includes(query) ||
      (d.name.zh || '').toLowerCase().includes(query) ||
      (d.name.en || '').toLowerCase().includes(query)
    );
  }).sort((a, b) => Number(a.activeToday) - Number(b.activeToday));

  const activeTodayDishes = (vendor.dishVault || []).filter((d) => d.activeToday);

  return `
    <!-- Store Header & WhatsApp Announcement Button -->
    <section class="section-card" style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:0.85rem;">
      <div class="vendor-head" style="align-items:center;">
        <div class="vendor-emoji">${esc(vendor.emoji || '🍱')}</div>
        <div>
          <h2 style="font-size:1.18rem; font-weight:800;">${esc(localizeField(lang, vendor.name))}</h2>
          <div class="vendor-cat">${esc(localizeField(lang, vendor.categoryTag))} · <small>${esc(vendor.ownerEmail)}</small></div>
        </div>
      </div>
      <div style="display:flex; flex-wrap:wrap; gap:0.55rem;">
        <button class="btn-orange" data-action="open-wa-share">
          📢 ${esc(translate(lang, 'merchantShareWaBtn'))}
        </button>
      </div>
    </section>

    ${!vendor.qrCodeDataUrl ? `
      <div class="guard-alert" style="margin-bottom:1.2rem; font-size:0.88rem;">
        ⚠️ ${esc(translate(lang, 'merchantQrMissingWarn'))}
      </div>
    ` : ''}

    <!-- KPI Stats -->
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
        <div class="kpi-label">${esc(translate(lang, 'merchantStatsPending'))}</div>
        <div class="kpi-val" style="color:var(--accent-orange);">${pendingCount}</div>
      </div>
    </div>

    <!-- Dedicated Rider Link Sharing Card (Solves Rider Login Bug!) -->
    <section class="section-card" style="background:linear-gradient(135deg, #f0fdf4 0%, #ffffff 100%); border-color:#86efac;">
      <div class="section-head" style="margin-bottom:0.4rem;">
        <h2>🛵 ${esc(translate(lang, 'merchantRiderCardTitle'))}</h2>
      </div>
      <p class="section-sub" style="margin-bottom:0.85rem;">${esc(translate(lang, 'merchantRiderCardDesc'))}</p>
      <div style="display:flex; flex-wrap:wrap; gap:0.55rem; align-items:center;">
        <input type="text" class="form-control" style="flex:1; min-width:240px; font-size:0.82rem; background:#f8fafc;" readonly value="${esc(riderUrl)}" />
        <button class="btn-primary btn-sm" data-action="copy-rider-link">
          📋 ${esc(translate(lang, 'merchantCopyRiderLinkBtn'))}
        </button>
        <a href="${esc(riderUrl)}" target="_blank" rel="noopener noreferrer" class="btn-secondary btn-sm" style="text-decoration:none;">
          🛵 ${esc(translate(lang, 'merchantOpenRiderPageBtn'))} ↗
        </a>
        <button class="btn-danger-outline btn-sm" data-action="reset-rider-link">
          🔄 ${esc(translate(lang, 'merchantResetRiderLinkBtn'))}
        </button>
      </div>
    </section>

    <!-- Two-Column Workspace: Left = Orders & Receipt Verification, Right = Business Hours + Delay + Payment QR -->
    <div class="merchant-two-col" style="margin-bottom: 1.35rem;">
      <!-- Left: Incoming Orders -->
      <section class="section-card" style="margin-bottom:0;">
        <div class="section-head">
          <h2>🔔 ${esc(translate(lang, 'merchantLiveOrdersTitle'))}</h2>
        </div>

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
          const spot = spots.find((s) => s.id === ord.spotId) || spots[0];
          return `
            <div class="order-track-card" style="padding:0.95rem;">
              <div class="order-track-head">
                <div>
                  <strong>#${esc(ord.id)}</strong> · <span style="font-size:0.8rem; color:#64748b;">${esc(ord.createdAt)}</span>
                </div>
                <span class="status-badge status-${esc(ord.status === 'awaiting_verify' ? 'delivered_unpaid' : ord.status)}">
                  ${esc(getStatusBadgeLabel(lang, ord.status))}
                </span>
              </div>

              <div style="margin:0.65rem 0; font-size:0.85rem; display:grid; gap:0.28rem;">
                <div>👤 <strong>${esc(ord.studentName)}</strong> · 📞 ${esc(ord.studentPhone)}</div>
                <div>📍 ${esc(localizeField(lang, spot.name))}</div>
                <div style="font-weight:700; color:#0f172a;">
                  🍱 ${ord.items.map((i) => `${esc(localizeField(lang, i.name))} × ${i.qty}`).join(' · ')}
                  — <span style="color:var(--brand-green-dark);">${esc(formatMoney(lang, ord.total))}</span>
                </div>
                ${ord.note ? `<div style="color:#b45309; font-size:0.8rem;">📝 ${esc(ord.note)}</div>` : ''}

                <!-- Student QR Payment Proof -->
                <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:0.55rem; margin-top:0.25rem;">
                  ${ord.paymentRef ? `<div>💳 <strong>${esc(translate(lang, 'orderReceiptRefLabel'))}:</strong> <code>${esc(ord.paymentRef)}</code></div>` : ''}
                  ${ord.paymentProofImage ? `
                    <img src="${esc(ord.paymentProofImage)}" alt="Receipt" class="receipt-thumb" data-action="preview-image" data-img="${esc(ord.paymentProofImage)}" />
                  ` : ''}
                </div>
              </div>

              <div style="display:flex; flex-wrap:wrap; gap:0.5rem; align-items:center;">
                ${ord.status === 'awaiting_verify' ? `
                  <button class="btn-primary btn-sm" data-action="merchant-set-status" data-order-id="${esc(ord.id)}" data-status="preparing">
                    ✅ ${esc(translate(lang, 'merchantVerifyPayBtn'))}
                  </button>
                ` : ''}
                ${ord.status === 'preparing' ? `
                  <button class="btn-orange btn-sm" data-action="merchant-set-status" data-order-id="${esc(ord.id)}" data-status="ready_pickup">
                    📦 ${esc(translate(lang, 'merchantMarkReadyBtn'))}
                  </button>
                ` : ''}
                ${ord.status === 'ready_pickup' ? `
                  <span style="font-size:0.8rem; color:#6d28d9; font-weight:700;">🛵 ${esc(translate(lang, 'merchantWaitingBatchHint'))}</span>
                ` : ''}
              </div>
            </div>
          `;
        }).join('')}
      </section>

      <!-- Right: Open/Closed Toggle, Business Hours, Delay Notice & Payment QR Code -->
      <div style="display:grid; gap:1.2rem;">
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

          <div style="display:grid; grid-template-columns: 1fr 1fr; gap:0.65rem;">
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

          <!-- Upload Merchant Payment QR Code -->
          <div class="form-group">
            <label for="m-qr-file">${esc(translate(lang, 'merchantQrUploadLabel'))}</label>
            <input id="m-qr-file" type="file" accept="image/*" class="form-control" data-action="upload-merchant-qr" />
            ${(uiState.pendingQrDataUrl || vendor.qrCodeDataUrl) ? `
              <div class="qr-preview-box">
                <img src="${esc(uiState.pendingQrDataUrl || vendor.qrCodeDataUrl)}" alt="Merchant Payment QR" />
              </div>
            ` : ''}
          </div>

          <button class="btn-primary btn-block" style="margin-top:0.85rem;" data-action="save-vendor-settings">
            💾 ${esc(translate(lang, 'merchantSaveSettingsBtn'))}
          </button>
        </section>

        ${sortedVault.length > 0 ? `
          <section class="section-card" style="margin-bottom:0;">
            <div class="section-head">
              <h2>📊 ${esc(translate(lang, 'merchantBestSellerChartTitle'))}</h2>
            </div>
            ${sortedVault.slice(0, 6).map((dish) => {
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
          </section>
        ` : ''}
      </div>
    </div>

    <!-- Menu Manager + Smart Camera OCR Menu Scanner + Saved Dish History Vault -->
    <section class="section-card">
      <div class="section-head">
        <h2>🍲 ${esc(translate(lang, 'merchantMenuMgrTitle'))}</h2>
        <button class="btn-orange" data-action="open-scan-menu-modal">
          📷 ${esc(translate(lang, 'merchantScanMenuBtn'))}
        </button>
      </div>

      <div class="merchant-two-col">
        <div>
          <div style="background:#f8fafc; border:1px solid #cbd5e1; border-radius:12px; padding:1rem; margin-bottom:1.15rem;">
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

          <div style="font-weight:800; margin-bottom:0.65rem;">
            🟢 ${esc(translate(lang, 'merchantTodayActiveTitle'))} (${activeTodayDishes.length})
          </div>
          ${activeTodayDishes.map((d) => `
            <div class="vault-item active-today">
              <div>
                <div style="font-weight:700;">${esc(d.emoji || '🍲')} ${esc(localizeField(lang, d.name))} — <span style="color:var(--brand-green-dark);">${esc(formatMoney(lang, d.price))}</span></div>
                ${localizeField(lang, d.desc) ? `<div style="font-size:0.77rem; color:#475569;">${esc(localizeField(lang, d.desc))}</div>` : ''}
              </div>
              <button class="btn-danger-outline" data-action="toggle-vault-dish" data-dish-id="${esc(d.id)}" data-active="false">
                ${esc(translate(lang, 'merchantRemoveFromTodayBtn'))}
              </button>
            </div>
          `).join('')}
        </div>

        <!-- Saved Historical Dish Vault -->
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
