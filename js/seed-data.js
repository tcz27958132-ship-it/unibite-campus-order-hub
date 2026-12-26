// Exclusively for Universiti Malaysia Perlis (UniMAP) Main Campus (Pauh Putra, Perlis)
// Exact 4 Verified Campus Locations Requested by Founder

export const UNIMAP_SPOTS_VERSION = 3;

export const UNIMAP_PAUH_CENTER = {
  lat: 6.4597,
  lng: 100.3510
};

export const DEFAULT_UNIMAP_SPOTS = [
  {
    id: 'unimap-pfi2',
    lat: 6.4598,
    lng: 100.3597,
    name: {
      ms: 'Kolej Kediaman Tuanku Tengku Fauziah (PFI2)',
      zh: 'Kolej Kediaman Tuanku Tengku Fauziah (PFI2)',
      en: 'Kolej Kediaman Tuanku Tengku Fauziah (PFI2)'
    }
  },
  {
    id: 'unimap-bumita-ab',
    lat: 6.459768,
    lng: 100.344427,
    name: {
      ms: 'Kolej Kediaman Pauh Putra (Bumita) Blok A & B',
      zh: 'Kolej Kediaman Pauh Putra (Bumita) Blok A & B',
      en: 'Kolej Kediaman Pauh Putra (Bumita) Blok A & B'
    }
  },
  {
    id: 'unimap-bumita-c',
    lat: 6.458136,
    lng: 100.344088,
    name: {
      ms: 'Kolej Kediaman Pauh Putra (BUMITA) Blok C',
      zh: 'Kolej Kediaman Pauh Putra (BUMITA) Blok C',
      en: 'Kolej Kediaman Pauh Putra (BUMITA) Blok C'
    }
  },
  {
    id: 'unimap-library',
    lat: 6.4610,
    lng: 100.3500,
    name: {
      ms: 'Library UniMAP Main Campus',
      zh: 'Library UniMAP Main Campus',
      en: 'Library UniMAP Main Campus'
    }
  }
];

export function getCampusSpots(state) {
  if (
    state &&
    state.spotsVersion === UNIMAP_SPOTS_VERSION &&
    Array.isArray(state.customSpots) &&
    state.customSpots.length > 0
  ) {
    return state.customSpots;
  }
  return DEFAULT_UNIMAP_SPOTS;
}

export function getCampusCenter() {
  return UNIMAP_PAUH_CENTER;
}

export function getMalaysiaDateString(ts = Date.now()) {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kuala_Lumpur',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(new Date(ts));
  } catch (_) {
    const d = new Date(ts);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
}

export function createEmptyPlatformState() {
  return {
    founderAdminPin: '9999',
    spotsVersion: UNIMAP_SPOTS_VERSION,
    customSpots: DEFAULT_UNIMAP_SPOTS,
    vendors: [],
    users: [],
    orders: [],
    dailySettlements: []
  };
}
