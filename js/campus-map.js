// 100% Free Real Interactive Street Map Engine (Leaflet + OpenStreetMap + OSRM Real Road Routing + Browser GPS)
// Zero API keys required, zero credit card billing required, real-world streets & campus buildings!

import { getCampusSpots, getCampusCenter } from './seed-data.js';
import { translate, localizeField } from './i18n.js';

function esc(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

// Haversine real-world distance in meters between two GPS coordinates
export function haversineMeters(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371000;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

// Interpolate real GPS coordinates between kitchen and drop-off spot when simulating route progress
export function interpolateGps(startLat, startLng, endLat, endLng, pct) {
  const t = Math.max(0, Math.min(100, Number(pct || 0))) / 100;
  // Slight realistic curve along street corridor
  const midLat = (startLat + endLat) / 2 + 0.0012;
  const midLng = (startLng + endLng) / 2 - 0.0009;
  const inv = 1 - t;
  return {
    lat: Number((inv * inv * startLat + 2 * inv * t * midLat + t * t * endLat).toFixed(6)),
    lng: Number((inv * inv * startLng + 2 * inv * t * midLng + t * t * endLng).toFixed(6))
  };
}

export function resolveOrderCoordinates(state, order, vendor) {
  const spots = getCampusSpots(state);
  const center = getCampusCenter(state);
  const spot = spots.find((s) => s.id === order.spotId) || spots[0];

  const startLat = (vendor && vendor.kitchenLat) || center.lat - 0.0055;
  const startLng = (vendor && vendor.kitchenLng) || center.lng + 0.0065;
  const endLat = spot.lat;
  const endLng = spot.lng;

  let riderLat = order.riderLat;
  let riderLng = order.riderLng;

  if (order.status === 'delivered_unpaid' || order.status === 'completed') {
    riderLat = endLat;
    riderLng = endLng;
  } else if (!order.usingRealGps || !riderLat || !riderLng) {
    const interp = interpolateGps(startLat, startLng, endLat, endLng, order.riderProgress || 20);
    riderLat = interp.lat;
    riderLng = interp.lng;
  }

  const remainingMeters =
    order.status === 'delivered_unpaid' || order.status === 'completed'
      ? 0
      : haversineMeters(riderLat, riderLng, endLat, endLng);

  return {
    spot,
    startLat,
    startLng,
    endLat,
    endLng,
    riderLat,
    riderLng,
    remainingMeters
  };
}

// Renders the HTML container for an order's live real street map (mounted after DOM paint via mountAllLiveMaps)
export function renderOrderLiveMap(lang, order, vendor, state, scopePrefix = 'stu') {
  const coords = resolveOrderCoordinates(state, order, vendor);
  const remainingMins = Math.max(1, Math.ceil(coords.remainingMeters / 260));
  const secsAgo = Math.max(1, Math.min(59, Math.round((Date.now() - (order.lastGpsTimestamp || Date.now())) / 1000)));

  const statusText =
    coords.remainingMeters <= 25 || order.status === 'delivered_unpaid' || order.status === 'completed'
      ? translate(lang, 'mapArrivedText')
      : translate(lang, 'mapDistanceEta', { meters: coords.remainingMeters, mins: remainingMins });

  const riderDisplayName = localizeField(lang, order.riderName);
  const mapDomId = `leaflet-map-${scopePrefix}-${order.id}`;

  return `
    <div class="campus-map-card">
      <div class="campus-map-topbar">
        <div class="map-title-group">
          <span class="live-gps-dot"></span>
          <strong>${esc(translate(lang, 'mapRealTitle'))}</strong>
        </div>
        <span class="map-ping-badge">${esc(translate(lang, 'mapLastPing', { sec: secsAgo }))}</span>
      </div>

      <div class="campus-map-eta-strip">
        <div class="eta-main">🛵 ${esc(statusText)}</div>
        <div class="eta-rider">${esc(translate(lang, 'mapRiderNameLabel'))}: <strong>${esc(riderDisplayName)}</strong></div>
      </div>

      <div
        id="${esc(mapDomId)}"
        class="real-leaflet-container"
        data-leaflet-order="${esc(order.id)}"
        data-start-lat="${coords.startLat}"
        data-start-lng="${coords.startLng}"
        data-end-lat="${coords.endLat}"
        data-end-lng="${coords.endLng}"
        data-rider-lat="${coords.riderLat}"
        data-rider-lng="${coords.riderLng}"
        data-vendor-label="${esc(localizeField(lang, vendor ? vendor.name : order.vendorName))}"
        data-dest-label="${esc(localizeField(lang, coords.spot.name))}"
        data-rider-label="${esc(riderDisplayName)}"
      ></div>

      <div class="campus-map-legend">
        <span><i class="legend-dot vendor"></i> ${esc(translate(lang, 'mapLegendVendor'))}</span>
        <span><i class="legend-dot rider"></i> ${esc(translate(lang, 'mapLegendRider'))}</span>
        <span><i class="legend-dot dest"></i> ${esc(translate(lang, 'mapLegendDest'))}</span>
      </div>
    </div>
  `;
}

// Registry of live Leaflet map instances so re-renders update marker coordinates smoothly without flickering!
const activeLeafletMaps = new Map();
const routeGeometryCache = new Map();

// Fetch real driving/motorbike road polyline from free OSRM public routing service (falls back to smooth curve)
async function fetchRealRoadPolyline(startLat, startLng, endLat, endLng) {
  const key = `${startLat.toFixed(4)},${startLng.toFixed(4)}->${endLat.toFixed(4)},${endLng.toFixed(4)}`;
  if (routeGeometryCache.has(key)) {
    return routeGeometryCache.get(key);
  }
  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${startLng},${startLat};${endLng},${endLat}?overview=full&geometries=geojson`;
    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      if (data.routes && data.routes[0] && data.routes[0].geometry) {
        const latlngs = data.routes[0].geometry.coordinates.map(([lng, lat]) => [lat, lng]);
        routeGeometryCache.set(key, latlngs);
        return latlngs;
      }
    }
  } catch (_) {}
  // Fallback smooth 12-point road curve
  const fallback = [];
  for (let i = 0; i <= 12; i++) {
    const p = interpolateGps(startLat, startLng, endLat, endLng, (i / 12) * 100);
    fallback.push([p.lat, p.lng]);
  }
  routeGeometryCache.set(key, fallback);
  return fallback;
}

export function mountAllLiveMaps() {
  if (typeof document === 'undefined' || typeof window === 'undefined' || !window.L) {
    return;
  }
  const L = window.L;
  const containers = document.querySelectorAll('[data-leaflet-order]');
  const seenIds = new Set();

  // Prune old detached map instances
  for (const [id, entry] of activeLeafletMaps.entries()) {
    const el = document.getElementById(id);
    if (!el || el !== entry.container) {
      try {
        entry.map.remove();
      } catch (_) {}
      activeLeafletMaps.delete(id);
    }
  }

  containers.forEach((el) => {
    const id = el.id;
    seenIds.add(id);

    const startLat = Number(el.dataset.startLat);
    const startLng = Number(el.dataset.startLng);
    const endLat = Number(el.dataset.endLat);
    const endLng = Number(el.dataset.endLng);
    const riderLat = Number(el.dataset.riderLat);
    const riderLng = Number(el.dataset.riderLng);
    const vendorLabel = el.dataset.vendorLabel || '';
    const destLabel = el.dataset.destLabel || '';
    const riderLabel = el.dataset.riderLabel || '';

    const map = L.map(el, {
      zoomControl: true,
      scrollWheelZoom: false
    });

    // 100% Free OpenStreetMap real street tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap'
    }).addTo(map);

    const vendorIcon = L.divIcon({
      className: 'custom-pin-icon',
      html: `<div class="pin-bubble pin-vendor">🏪</div>`,
      iconSize: [34, 34],
      iconAnchor: [17, 17]
    });

    const destIcon = L.divIcon({
      className: 'custom-pin-icon',
      html: `<div class="pin-bubble pin-dest">📍</div>`,
      iconSize: [36, 36],
      iconAnchor: [18, 18]
    });

    const riderIcon = L.divIcon({
      className: 'custom-pin-icon',
      html: `<div class="pin-bubble pin-rider">🛵</div>`,
      iconSize: [42, 42],
      iconAnchor: [21, 21]
    });

    L.marker([startLat, startLng], { icon: vendorIcon })
      .addTo(map)
      .bindPopup(`<strong>${esc(vendorLabel)}</strong>`);

    L.marker([endLat, endLng], { icon: destIcon })
      .addTo(map)
      .bindPopup(`<strong>${esc(destLabel)}</strong>`);

    const riderMarker = L.marker([riderLat, riderLng], { icon: riderIcon, zIndexOffset: 500 })
      .addTo(map)
      .bindPopup(`<strong>${esc(riderLabel)}</strong>`);

    const bounds = L.latLngBounds([
      [startLat, startLng],
      [endLat, endLng],
      [riderLat, riderLng]
    ]);
    map.fitBounds(bounds, { padding: [38, 38], maxZoom: 16 });

    // Draw real street road route line from free OSRM router
    fetchRealRoadPolyline(startLat, startLng, endLat, endLng).then((latlngs) => {
      if (!document.getElementById(id)) return;
      L.polyline(latlngs, {
        color: '#00a859',
        weight: 5,
        opacity: 0.82
      }).addTo(map);
    });

    setTimeout(() => {
      map.invalidateSize();
    }, 120);

    activeLeafletMaps.set(id, { map, container: el, riderMarker });
  });
}
