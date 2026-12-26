// Standalone Rider Delivery & Same-Location Batch Dispatch View (rider.html)
// - Access via merchant's dedicated Rider Token Link (NO merchant Google login needed!)
// - Groups packed `ready_pickup` orders by UniMAP Pauh Putra destination & alerts if same-spot orders are still cooking!
// - Streams live smartphone GPS across all active `delivering` orders simultaneously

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

export function renderRiderView({ lang, state, vendor, isWatchingGps }) {
  const spots = getCampusSpots(state);
  const storeOrders = state.orders.filter((o) => o.vendorId === vendor.id && !o.isSettled);

  const readyOrders = storeOrders.filter((o) => o.status === 'ready_pickup');
  const cookingOrders = storeOrders.filter(
    (o) => o.status === 'preparing' || o.status === 'awaiting_verify'
  );
  const activeDeliveries = storeOrders.filter((o) => o.status === 'delivering');

  // Group ready_pickup orders by Campus Drop-off Spot (`spotId`) for Same-Location Batch Delivery!
  const spotGroupsMap = new Map();
  for (const ord of readyOrders) {
    const sid = ord.spotId || spots[0].id;
    if (!spotGroupsMap.has(sid)) {
      spotGroupsMap.set(sid, []);
    }
    spotGroupsMap.get(sid).push(ord);
  }
  const spotGroups = Array.from(spotGroupsMap.entries());

  return `
    <section class="section-card" style="background:linear-gradient(125deg, #0f172a 0%, #0f766e 100%); color:#ffffff;">
      <div style="font-size:1.12rem; font-weight:800;">
        🛵 ${esc(translate(lang, 'riderStoreBanner', { store: localizeField(lang, vendor.name) }))}
      </div>
    </section>

    <div class="merchant-two-col">
      <!-- Left: Packed Queue Grouped by UniMAP Destination for Batch Dispatch -->
      <section class="section-card">
        <div class="section-head">
          <h2>📦 ${esc(translate(lang, 'riderBatchSectionTitle'))} (${readyOrders.length})</h2>
        </div>
        <p class="section-sub" style="margin-bottom:1rem;">${esc(translate(lang, 'riderBatchSectionDesc'))}</p>

        ${spotGroups.length === 0 ? `
          <p class="section-sub">${esc(translate(lang, 'riderEmptyBatch'))}</p>
        ` : spotGroups.map(([spotId, groupOrders]) => {
          const spot = spots.find((s) => s.id === spotId) || spots[0];
          const sameSpotCookingCount = cookingOrders.filter((o) => o.spotId === spotId).length;

          return `
            <div class="batch-spot-group">
              <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:0.5rem; margin-bottom:0.65rem;">
                <strong style="font-size:0.98rem;">📍 ${esc(localizeField(lang, spot.name))}</strong>
                <button
                  class="btn-primary btn-sm"
                  data-action="rider-start-batch-spot"
                  data-spot-id="${esc(spotId)}"
                >
                  🛵 ${esc(translate(lang, 'riderStartBatchBtn', { count: groupOrders.length }))}
                </button>
              </div>

              ${sameSpotCookingCount > 0 ? `
                <div class="guard-alert" style="margin-bottom:0.65rem;">
                  ⏳ ${esc(translate(lang, 'riderCookingAtSameSpot', { count: sameSpotCookingCount }))}
                </div>
              ` : ''}

              ${groupOrders.map((ord) => `
                <div class="order-track-card" style="padding:0.8rem; margin-bottom:0.55rem;">
                  <div class="order-track-head">
                    <strong>#${esc(ord.id)} · ${esc(ord.studentName)}</strong>
                    <span style="font-size:0.82rem; color:#475569;">📞 ${esc(ord.studentPhone)}</span>
                  </div>
                  <div style="font-size:0.84rem; margin:0.45rem 0;">
                    🍽️ ${ord.items.map((i) => `${esc(localizeField(lang, i.name))} × ${i.qty}`).join(' · ')}
                  </div>
                  ${groupOrders.length > 1 ? `
                    <button class="btn-secondary btn-sm" data-action="rider-start-single" data-order-id="${esc(ord.id)}">
                      ${esc(translate(lang, 'riderStartSingleBtn'))}
                    </button>
                  ` : ''}
                </div>
              `).join('')}
            </div>
          `;
        }).join('')}
      </section>

      <!-- Right: Active On-Road Deliveries (Live Phone GPS Streaming & Arrival Check-In) -->
      <section class="section-card">
        <div class="section-head">
          <h2>🛰️ ${esc(translate(lang, 'riderActiveSectionTitle'))} (${activeDeliveries.length})</h2>
        </div>

        ${activeDeliveries.length > 0 ? `
          <div style="background:#f0fdf4; border:1px solid #86efac; border-radius:10px; padding:0.8rem; margin-bottom:1rem;">
            ${isWatchingGps ? `
              <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:0.5rem;">
                <span class="tag mode-cod">📡 ${esc(translate(lang, 'riderLiveWatchingBadge'))}</span>
                <button class="btn-danger-outline btn-sm" data-action="rider-stop-watch-gps">
                  ⏹ ${esc(translate(lang, 'riderLiveWatchStopBtn'))}
                </button>
              </div>
            ` : `
              <button class="btn-primary btn-block" data-action="rider-start-watch-gps">
                📍 ${esc(translate(lang, 'riderLiveWatchStartBtn'))}
              </button>
            `}
          </div>
        ` : ''}

        ${activeDeliveries.length === 0 ? `
          <p class="section-sub">${esc(translate(lang, 'riderEmptyActive'))}</p>
        ` : activeDeliveries.map((ord) => {
          const spot = spots.find((s) => s.id === ord.spotId) || spots[0];
          const gmapsFreeNavUrl = `https://www.google.com/maps/dir/?api=1&destination=${spot.lat},${spot.lng}&travelmode=driving`;

          return `
            <div class="order-track-card">
              <div class="order-track-head">
                <div>
                  <strong>#${esc(ord.id)}</strong> · ${esc(ord.studentName)} (📞 ${esc(ord.studentPhone)})
                </div>
                <span class="tag mode-daily">🔑 ${esc(translate(lang, 'orderPinLabel'))}: ${esc(ord.pin)}</span>
              </div>

              <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:0.5rem; font-size:0.84rem; margin-top:0.45rem;">
                <span>📍 <strong>${esc(localizeField(lang, spot.name))}</strong></span>
                <a
                  href="${esc(gmapsFreeNavUrl)}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="btn-secondary btn-sm"
                  style="text-decoration:none;"
                >
                  🗺️ ${esc(translate(lang, 'riderOpenGoogleMapsNav'))}
                </a>
              </div>

              ${renderOrderLiveMap(lang, ord, vendor, state, 'rid')}

              <div style="background:#f8fafc; border:1px solid #cbd5e1; border-radius:8px; padding:0.65rem; margin-bottom:0.75rem;">
                <div style="font-size:0.76rem; color:#64748b; margin-bottom:0.35rem;">${esc(translate(lang, 'riderTestMoveLabel'))}</div>
                <div style="display:flex; flex-wrap:wrap; gap:0.4rem;">
                  <button class="btn-secondary btn-sm" data-action="rider-step-gps" data-order-id="${esc(ord.id)}" data-progress="45">45%</button>
                  <button class="btn-secondary btn-sm" data-action="rider-step-gps" data-order-id="${esc(ord.id)}" data-progress="75">75%</button>
                  <button class="btn-secondary btn-sm" data-action="rider-step-gps" data-order-id="${esc(ord.id)}" data-progress="100">100%</button>
                </div>
              </div>

              <div style="background:#fff7ed; border:2px solid #fdba74; border-radius:10px; padding:0.8rem;">
                <input
                  type="text"
                  class="form-control"
                  id="proof-note-${esc(ord.id)}"
                  placeholder="${esc(translate(lang, 'riderCheckinNotePlaceholder'))}"
                />
                <button class="btn-orange btn-block" style="margin-top:0.6rem;" data-action="rider-submit-checkin" data-order-id="${esc(ord.id)}">
                  ✅ ${esc(translate(lang, 'riderCheckinSubmitBtn'))}
                </button>
              </div>
            </div>
          `;
        }).join('')}
      </section>
    </div>
  `;
}
