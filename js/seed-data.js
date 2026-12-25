// Exclusively for Universiti Malaysia Perlis (UniMAP) Kampus Alam Pauh Putra, 02600 Arau, Perlis
// ZERO fake vendors, ZERO fake users, ZERO fake orders — 100% clean production database!

export const UNIMAP_PAUH_CENTER = {
  lat: 6.4595,
  lng: 100.3548
};

export const DEFAULT_UNIMAP_SPOTS = [
  {
    id: 'unimap-kktar',
    lat: 6.4632,
    lng: 100.3508,
    name: {
      ms: 'Kolej Kediaman Tun Abdul Razak (Pauh Putra)',
      zh: '敦阿都拉萨学生宿舍区 (KKTAR)',
      en: 'Tun Abdul Razak Residential College (KKTAR)'
    }
  },
  {
    id: 'unimap-kk-blok-b',
    lat: 6.4618,
    lng: 100.3522,
    name: {
      ms: 'Blok Asrama Pelajar Pauh Putra (Kafe / Lobi)',
      zh: 'Pauh Putra 学生宿舍大厅取餐点',
      en: 'Pauh Putra Student Hostel Lobby Pickup'
    }
  },
  {
    id: 'unimap-library',
    lat: 6.4601,
    lng: 100.3545,
    name: {
      ms: 'Perpustakaan Tuanku Syed Faizuddin Putra (PTSFP)',
      zh: 'UniMAP 主图书馆正门 (PTSFP)',
      en: 'Tuanku Syed Faizuddin Putra Main Library'
    }
  },
  {
    id: 'unimap-dewan-ilmu',
    lat: 6.4586,
    lng: 100.3551,
    name: {
      ms: 'Dewan Ilmu & Kompleks Dewan Kuliah (DKG)',
      zh: 'Dewan Ilmu 礼堂与大讲堂综合楼',
      en: 'Dewan Ilmu & Lecture Hall Complex'
    }
  },
  {
    id: 'unimap-fkt',
    lat: 6.4573,
    lng: 100.3564,
    name: {
      ms: 'Fakulti Kejuruteraan & Teknologi (Pauh Putra)',
      zh: '工程与科技学院大楼门口',
      en: 'Faculty of Engineering & Technology'
    }
  },
  {
    id: 'unimap-guard',
    lat: 6.4548,
    lng: 100.3529,
    name: {
      ms: 'Pondok Pengawal Utama UniMAP Pauh Putra',
      zh: 'UniMAP Pauh Putra 校区正门保安亭',
      en: 'UniMAP Pauh Putra Main Gate Guardhouse'
    }
  }
];

export function getCampusSpots(state) {
  if (state && Array.isArray(state.customSpots) && state.customSpots.length > 0) {
    return state.customSpots;
  }
  return DEFAULT_UNIMAP_SPOTS;
}

export function getCampusCenter() {
  return UNIMAP_PAUH_CENTER;
}

export function createEmptyPlatformState() {
  return {
    founderAdminPin: '9999',
    customSpots: DEFAULT_UNIMAP_SPOTS,
    vendors: [], // 100% real merchant accounts only (1 Google Account = 1 Document merchant_<uid>)
    users: [],   // 100% real student accounts only (1 Google Account = 1 Document student_<uid>)
    orders: []   // 100% real live orders (1 Order = 1 Document order_<id>)
  };
}
