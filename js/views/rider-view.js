// Store-Scoped Rider / Delivery Tab (Integrated inside merchant.html alongside Merchant Kitchen Hub)
// - Real OpenStreetMap Street Map + Real Phone GPS Continuous Sharing (watchPosition)
// - 1-Click Free Google Maps Turn-by-Turn Navigation Link
// - Mandatory Arrival Proof Check-In (Unlocks Student Payment!)

import { getCampusSpots } from '../seed-data.js';
import { translate, localizeField, formatMoney } from '../i18n.js';
import { renderOrderLiveMap } from '../campus-map.js';

function esc(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function renderRiderView({ lang, state, vendor, watchingOrderIds = new Set() }) {
  const spots = getCampusSpots(state);
  const storeOrders = vendor
    ? state.orders.filter((o) => o.vendorId === vendor.id)
    : state.orders;

  const readyOrders = storeOrders.filter((o) => o.status === 'ready_pickup');
  const activeDeliveries = storeOrders.filter(
    (o) => o.status === 'delivering' || o.status === 'delivered_unpaid'
  );

  return `
    <div class="merchant-two-col">
      <!-- Queue 1: Packed & Waiting for Store Rider -->
      <section class="section-card">
        <div class="section-head">
          <h2>📦 ${esc(translate(lang, 'riderReadyQueueTitle'))} (${readyOrders.length})</h2>
        </div>

        ${readyOrders.length === 0 ? `
          <p class="section-sub">${esc(translate(lang, 'riderEmptyReady'))}</p>
        ` : readyOrders.map((ord) => {
          const spot = spots.find((s) => s.id === ord.spotId) || spots[0];
          return `
            <div class="order-track-card">
              <div class="order-track-head">
                <strong>#${esc(ord.id)} · ${esc(localizeField(lang, ord.studentName))}</strong>
                <span class="status-badge status-ready_pickup">${esc(translate(lang, 'statusReadyPickup'))}</span>
              </div>
              <div style="margin:0.7rem 0; font-size:0.86rem; display:grid; gap:0.25rem;">
                <div>📞 ${esc(ord.studentPhone)}</div>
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

      <!-- Queue 2: Active Real-Map Deliveries & Arrival Check-In -->
      <section class="section-card">
        <div class="section-head">
          <h2>🛰️ ${esc(translate(lang, 'riderActiveQueueTitle'))} (${activeDeliveries.length})</h2>
        </div>

        ${activeDeliveries.length === 0 ? `
          <p class="section-sub">${esc(translate(lang, 'riderEmptyActive'))}</p>
        ` : activeDeliveries.map((ord) => {
          const ordVendor = state.vendors.find((v) => v.id === ord.vendorId) || vendor;
          const spot = spots.find((s) => s.id === ord.spotId) || spots[0];
          const isWatchingGps = watchingOrderIds.has(ord.id);
          const gmapsFreeNavUrl = `https://www.google.com/maps/dir/?api=1&destination=${spot.lat},${spot.lng}&travelmode=driving`;

          return `
            <div class="order-track-card">
              <div class="order-track-head">
                <div>
                  <strong>#${esc(ord.id)}</strong> · ${esc(localizeField(lang, ord.studentName))} (${esc(ord.studentPhone)})
                </div>
                <span class="tag mode-daily">🔑 ${esc(translate(lang, 'orderPinLabel'))}: ${esc(ord.pin)}</span>
              </div>

              <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:0.5rem; font-size:0.84rem; margin-top:0.45rem;">
                <span>📍 <strong>${esc(localizeField(lang, spot.name))}</strong> · 💰 <strong>${esc(formatMoney(lang, ord.total))}</strong></span>
                <a
                  href="${esc(gmapsFreeNavUrl)}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="btn-secondary btn-sm"
                  style="text-decoration:none; display:inline-flex; align-items:center; gap:0.3rem;"
                >
                  🗺️ ${esc(translate(lang, 'riderOpenGoogleMapsNav'))}
                </a>
              </div>

              ${renderOrderLiveMap(lang, ord, ordVendor, state, 'rid')}

              ${ord.status === 'delivering' ? `
                <!-- Real Phone GPS Streaming + Testing Route Controls -->
                <div style="background:#f8fafc; border:1px solid #cbd5e1; border-radius:10px; padding:0.8rem; margin-bottom:0.85rem;">
                  <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:0.5rem; margin-bottom:0.65rem;">
                    ${isWatchingGps ? `
                      <span class="tag mode-cod">📡 ${esc(translate(lang, 'riderLiveWatchingBadge'))}</span>
                      <button class="btn-danger-outline btn-sm" data-action="rider-stop-watch-gps" data-order-id="${esc(ord.id)}">
                        ⏹ ${esc(translate(lang, 'riderLiveWatchStopBtn'))}
                      </button>
                    ` : `
                      <button class="btn-primary btn-sm" data-action="rider-start-watch-gps" data-order-id="${esc(ord.id)}">
                        📍 ${esc(translate(lang, 'riderLiveWatchStartBtn'))}
                      </button>
                    `}
                  </div>

                  <div style="font-size:0.78rem; color:#475569; font-weight:700; margin-bottom:0.35rem;">
                    🧭 ${esc(translate(lang, 'riderSimControlsTitle'))}
                  </div>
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
