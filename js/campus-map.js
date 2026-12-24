// Grab-Style Interactive Campus Vector GPS Live Map
// Zero external API key required, 100% localized in ZH / EN / MS, works online & offline!

import { CAMPUS_SPOTS } from './seed-data.js';
import { translate, localizeField } from './i18n.js';

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

// Interpolate along a curved 2-segment campus road path so the rider follows realistic campus roads
export function computeRiderPosition(start, end, progressPct) {
  const t = Math.max(0, Math.min(100, Number(progressPct || 0))) / 100;
  // Midpoint bends gently via central campus ring road (50, 50)
  const ctrlX = (start.x + end.x) / 2 + (start.y > 50 ? -6 : 6);
  const ctrlY = (start.y + end.y) / 2 - 8;

  // Quadratic Bezier curve interpolation
  const inv = 1 - t;
  const x = inv * inv * start.x + 2 * inv * t * ctrlX + t * t * end.x;
  const y = inv * inv * start.y + 2 * inv * t * ctrlY + t * t * end.y;
  return {
    x: Number(x.toFixed(1)),
    y: Number(y.toFixed(1)),
    ctrlX: Number(ctrlX.toFixed(1)),
    ctrlY: Number(ctrlY.toFixed(1))
  };
}

export function renderOrderLiveMap(lang, order, vendor) {
  const spot = CAMPUS_SPOTS.find((s) => s.id === order.spotId) || CAMPUS_SPOTS[0];
  const start = (vendor && vendor.kitchenCoords) || { x: 18, y: 60 };
  const end = { x: spot.x, y: spot.y };
  const pct = order.status === 'delivered_unpaid' || order.status === 'completed'
    ? 100
    : Math.max(5, Math.min(100, Number(order.riderProgress || 15)));

  const pos = computeRiderPosition(start, end, pct);

  // Compute realistic campus distance & ETA
  const rawDistUnits = Math.hypot(end.x - start.x, end.y - start.y);
  const totalMeters = Math.round(rawDistUnits * 14); // ~900m - 1200m across campus
  const remainingMeters = Math.max(0, Math.round(totalMeters * (1 - pct / 100)));
  const remainingMins = Math.max(1, Math.ceil(remainingMeters / 160));
  const secsAgo = Math.max(1, Math.min(59, Math.round((Date.now() - (order.lastGpsTimestamp || Date.now())) / 1000)));

  const statusText = pct >= 100
    ? translate(lang, 'mapArrivedText')
    : translate(lang, 'mapDistanceEta', { meters: remainingMeters, mins: remainingMins });

  const riderDisplayName = localizeField(lang, order.riderName);
  const destShortName = localizeField(lang, spot.shortName || spot.name);
  const pillWidth = Math.max(124, destShortName.length * (lang === 'zh' ? 14 : 7.8) + 22);

  // Render campus landmark dots in background with complete untruncated short names
  const backgroundSpotsSvg = CAMPUS_SPOTS.map((s) => {
    const isTarget = s.id === spot.id;
    if (isTarget) return '';
    const bgLabel = localizeField(lang, s.shortName || s.name);
    return `
      <g class="map-bg-building" transform="translate(${s.x * 6}, ${s.y * 3.2})">
        <rect x="-8" y="-6" width="16" height="12" rx="3" fill="#cbd5e1" stroke="#94a3b8" stroke-width="1"/>
        <text y="16" text-anchor="middle" fill="#64748b" font-size="9.5" font-weight="600">${escapeHtml(bgLabel)}</text>
      </g>
    `;
  }).join('');

  const sx = start.x * 6;
  const sy = start.y * 3.2;
  const cx = pos.ctrlX * 6;
  const cy = pos.ctrlY * 3.2;
  const ex = end.x * 6;
  const ey = end.y * 3.2;
  const rx = pos.x * 6;
  const ry = pos.y * 3.2;

  return `
    <div class="campus-map-card">
      <div class="campus-map-topbar">
        <div class="map-title-group">
          <span class="live-gps-dot"></span>
          <strong>${escapeHtml(translate(lang, 'mapHeaderTitle'))}</strong>
        </div>
        <span class="map-ping-badge">${escapeHtml(translate(lang, 'mapLastPing', { sec: secsAgo }))}</span>
      </div>

      <div class="campus-map-eta-strip">
        <div class="eta-main">🛵 ${escapeHtml(statusText)}</div>
        <div class="eta-rider">${escapeHtml(translate(lang, 'mapRiderNameLabel'))}: <strong>${escapeHtml(riderDisplayName)}</strong></div>
      </div>

      <div class="campus-svg-wrapper">
        <svg viewBox="0 0 600 320" class="campus-vector-svg" role="img" aria-label="${escapeHtml(translate(lang, 'mapHeaderTitle'))}">
          <!-- Campus Ground & Green Park Zones -->
          <rect width="600" height="320" fill="#f1f8f4" rx="12"/>
          <ellipse cx="310" cy="155" rx="145" ry="82" fill="#dcfce7" opacity="0.7"/>
          <path d="M 0 250 Q 190 220 380 275 T 600 260 L 600 320 L 0 320 Z" fill="#e0f2fe" opacity="0.75"/>

          <!-- Campus Ring Roads -->
          <path d="M 40 210 Q 180 110 330 135 T 555 90" fill="none" stroke="#ffffff" stroke-width="18" stroke-linecap="round"/>
          <path d="M 40 210 Q 180 110 330 135 T 555 90" fill="none" stroke="#e2e8f0" stroke-width="14" stroke-linecap="round"/>
          <path d="M 105 95 L 300 142 L 495 178" fill="none" stroke="#ffffff" stroke-width="14" stroke-linecap="round"/>
          <path d="M 105 95 L 300 142 L 495 178" fill="none" stroke="#e2e8f0" stroke-width="10" stroke-linecap="round"/>
          <ellipse cx="305" cy="148" rx="115" ry="68" fill="none" stroke="#e2e8f0" stroke-width="10"/>

          <!-- Other Campus Landmarks -->
          ${backgroundSpotsSvg}

          <!-- Planned Delivery Route Curve -->
          <path d="M ${sx} ${sy} Q ${cx} ${cy} ${ex} ${ey}" fill="none" stroke="#94a3b8" stroke-width="4" stroke-dasharray="7 6" stroke-linecap="round"/>
          <!-- Active Completed Segment Highlight -->
          <path d="M ${sx} ${sy} Q ${(sx + rx) / 2} ${(sy + ry) / 2 - 12} ${rx} ${ry}" fill="none" stroke="#00a859" stroke-width="5" stroke-linecap="round"/>

          <!-- Start Marker: Vendor Kitchen -->
          <g transform="translate(${sx}, ${sy})">
            <circle r="13" fill="#0f172a" stroke="#ffffff" stroke-width="2.5"/>
            <text y="4" text-anchor="middle" font-size="12">🏪</text>
          </g>

          <!-- Destination Marker: Student Hostel / Faculty -->
          <g transform="translate(${ex}, ${ey})">
            <circle r="18" fill="#ef4444" opacity="0.18"/>
            <circle r="13" fill="#ef4444" stroke="#ffffff" stroke-width="2.5"/>
            <text y="4" text-anchor="middle" font-size="12">📍</text>
            <rect x="${-pillWidth / 2}" y="-35" width="${pillWidth}" height="20" rx="10" fill="#0f172a" opacity="0.9"/>
            <text y="-21" text-anchor="middle" fill="#ffffff" font-size="10" font-weight="600">${escapeHtml(destShortName)}</text>
          </g>

          <!-- Live Moving Driver Marker -->
          <g transform="translate(${rx}, ${ry})" class="rider-live-marker">
            <circle r="24" fill="#00a859" opacity="0.22" class="gps-pulse-ring"/>
            <circle r="16" fill="#00a859" stroke="#ffffff" stroke-width="3"/>
            <text y="5" text-anchor="middle" font-size="14">🛵</text>
          </g>
        </svg>
      </div>

      <div class="campus-map-legend">
        <span><i class="legend-dot vendor"></i> ${escapeHtml(translate(lang, 'mapLegendVendor'))}</span>
        <span><i class="legend-dot rider"></i> ${escapeHtml(translate(lang, 'mapLegendRider'))} (${pct}%)</span>
        <span><i class="legend-dot dest"></i> ${escapeHtml(translate(lang, 'mapLegendDest'))}</span>
      </div>
    </div>
  `;
}
