// Rider / Driver Delivery & Proof Check-In App:
// - Pick up packed orders ("Ready, Waiting for Delivery" -> "Out for Delivery")
// - Live Campus GPS Position Controller & Device Geolocation Sync
// - Mandatory Arrival Check-In Proof (unlocks Student Payment button!)
// - Final COD / QR Payment Settlement Confirmation

import { CAMPUS_SPOTS } from '../seed-data.js';
import { translate, localizeField, formatMoney } from '../i18n.js';
import { renderOrderLiveMap } from '../campus-map.js';

function esc(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function renderRiderView({ lang, state }) {
  const readyOrders = state.orders.filter((o) => o.status === 'ready_pickup');
  const activeDeliveries = state.orders.filter(
    (o) => o.status === 'delivering' || o.status === 'delivered_unpaid'
  );

  return `
    <section class="hero-banner" style="background: linear-gradient(125deg, #0f172a 0%, #1e293b 60%, #0f766e 100%);">
      <h1>🛵 ${esc(translate(lang, 'riderHeaderTitle'))}</h1>
      <p>${esc(translate(lang, 'riderHeaderDesc'))}</p>
    </section>

    <div class="merchant-two-col">
      <!-- Queue 1: Ready for Pickup -->
      <section class="section-card">
        <div class="section-head">
          <h2>📦 ${esc(translate(lang, 'riderReadyQueueTitle'))} (${readyOrders.length})</h2>
        </div>

        ${readyOrders.length === 0 ? `
          <p class="section-sub">${esc(translate(lang, 'riderEmptyReady'))}</p>
        ` : readyOrders.map((ord) => {
          const spot = CAMPUS_SPOTS.find((s) => s.id === ord.spotId) || CAMPUS_SPOTS[0];
          return `
            <div class="order-track-card">
              <div class="order-track-head">
                <strong>#${esc(ord.id)} · ${esc(localizeField(lang, ord.vendorName))}</strong>
                <span class="status-badge status-ready_pickup">${esc(translate(lang, 'statusReadyPickup'))}</span>
              </div>
              <div style="margin:0.7rem 0; font-size:0.86rem; display:grid; gap:0.25rem;">
                <div>👤 ${esc(localizeField(lang, ord.studentName))} (${esc(ord.studentPhone)})</div>
                <div>📍 <strong>${esc(localizeField(lang, spot.name))}</strong></div>
                <div>🍽️ ${ord.items.map((i) => `${esc(localizeField(lang, i.name))} × ${i.qty}`).join(' · ')} — <strong>${esc(formatMoney(lang, ord.total))}</strong></div>
              </div>
              <button class="btn-primary btn-block" data-action="rider-start-delivery" data-order-id="${esc(ord.id)}">
                🛵 ${esc(translate(lang, 'riderStartDeliveryBtn'))}
              </button>
            </div>
          `;
        }).join('')}
      </section>

      <!-- Queue 2: Active GPS Deliveries & Arrival Check-In -->
      <section class="section-card">
        <div class="section-head">
          <h2>🛰️ ${esc(translate(lang, 'riderActiveQueueTitle'))} (${activeDeliveries.length})</h2>
        </div>

        ${activeDeliveries.length === 0 ? `
          <p class="section-sub">${esc(translate(lang, 'riderEmptyActive'))}</p>
        ` : activeDeliveries.map((ord) => {
          const vendor = state.vendors.find((v) => v.id === ord.vendorId);
          const spot = CAMPUS_SPOTS.find((s) => s.id === ord.spotId) || CAMPUS_SPOTS[0];

          return `
            <div class="order-track-card">
              <div class="order-track-head">
                <div>
                  <strong>#${esc(ord.id)}</strong> · ${esc(localizeField(lang, ord.studentName))} (${esc(ord.studentPhone)})
                </div>
                <span class="tag mode-daily">🔑 ${esc(translate(lang, 'orderPinLabel'))}: ${esc(ord.pin)}</span>
              </div>

              <div style="font-size:0.84rem; margin-top:0.45rem;">
                📍 <strong>${esc(localizeField(lang, spot.name))}</strong> · 💰 <strong>${esc(formatMoney(lang, ord.total))}</strong>
              </div>

              ${renderOrderLiveMap(lang, ord, vendor)}

              ${ord.status === 'delivering' ? `
                <!-- Live GPS Movement Controls -->
                <div style="background:#f8fafc; border:1px solid #cbd5e1; border-radius:10px; padding:0.8rem; margin-bottom:0.85rem;">
                  <div style="font-size:0.8rem; font-weight:800; margin-bottom:0.5rem;">
                    🧭 ${esc(translate(lang, 'riderSimControlsTitle'))}
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="100"
                    value="${esc(ord.riderProgress || 20)}"
                    style="width:100%; margin-bottom:0.55rem;"
                    data-action="rider-slider-gps"
                    data-order-id="${esc(ord.id)}"
                  />
                  <div style="display:flex; flex-wrap:wrap; gap:0.45rem;">
                    <button class="btn-secondary btn-sm" data-action="rider-step-gps" data-order-id="${esc(ord.id)}" data-progress="${Math.min(100, Number(ord.riderProgress || 20) + 25)}">
                      +25% ${esc(translate(lang, 'riderAdvance25Btn'))}
                    </button>
                    <button class="btn-secondary btn-sm" data-action="rider-step-gps" data-order-id="${esc(ord.id)}" data-progress="55">
                      55% ${esc(translate(lang, 'riderJumpMidwayBtn'))}
                    </button>
                    <button class="btn-secondary btn-sm" data-action="rider-step-gps" data-order-id="${esc(ord.id)}" data-progress="100">
                      100% ${esc(translate(lang, 'riderJumpArrivedBtn'))}
                    </button>
                    <button class="btn-secondary btn-sm" data-action="rider-real-gps" data-order-id="${esc(ord.id)}">
                      📍 ${esc(translate(lang, 'riderRealGpsBtn'))}
                    </button>
                  </div>
                </div>

                <!-- Mandatory Arrival Check-In Proof Form -->
                <div style="background:#fff7ed; border:2px solid #fdba74; border-radius:12px; padding:0.9rem;">
                  <div style="font-weight:800; color:#9a3412; margin-bottom:0.5rem;">
                    📸 ${esc(translate(lang, 'riderCheckinBoxTitle'))}
                  </div>
                  <div class="form-group" style="margin-top:0;">
                    <label>${esc(translate(lang, 'riderProofSelectLabel'))}</label>
                    <select class="form-control" id="proof-type-${esc(ord.id)}">
                      <option value="handover">${esc(translate(lang, 'riderProofOptHandover'))}</option>
                      <option value="desk">${esc(translate(lang, 'riderProofOptDesk'))}</option>
                      <option value="guard">${esc(translate(lang, 'riderProofOptGuard'))}</option>
                    </select>
                  </div>
                  <div class="form-group">
                    <input
                      type="text"
                      class="form-control"
                      id="proof-note-${esc(ord.id)}"
                      placeholder="${esc(translate(lang, 'riderProofNotePlaceholder'))}"
                    />
                  </div>
                  <button class="btn-orange btn-block" style="margin-top:0.75rem;" data-action="rider-submit-checkin" data-order-id="${esc(ord.id)}">
                    ✅ ${esc(translate(lang, 'riderCheckinSubmitBtn'))}
                  </button>
                </div>
              ` : `
                <!-- Already Checked In: Final Payment Settlement -->
                <div class="proof-unlocked-box">
                  <div style="font-weight:800; color:#065f46; margin-bottom:0.4rem;">
                    ✅ ${esc(translate(lang, 'riderProofCardTitle'))} (${esc(ord.deliveryProof ? ord.deliveryProof.time : '')})
                  </div>
                  <div style="font-size:0.82rem; color:#047857; margin-bottom:0.7rem;">
                    ${esc(ord.deliveryProof ? localizeField(lang, ord.deliveryProof.note) : '')}
                  </div>
                  <button class="btn-primary btn-block" data-action="confirm-payment-settled" data-order-id="${esc(ord.id)}">
                    💰 ${esc(translate(lang, 'riderConfirmCashReceivedBtn'))} (${esc(formatMoney(lang, ord.total))})
                  </button>
                </div>
              `}
            </div>
          `;
        }).join('')}
      </section>
    </div>
  `;
}
