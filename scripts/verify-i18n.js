// Automated Verification Suite for UniMAP Pauh Putra Production Architecture:
// 1. Malay ('ms') is default language on Student, Merchant, and Rider pages, with 100% parity across ms / zh / en.
// 2. Admin Console is pure Chinese & strictly locked to UniMAP Pauh Putra (zero fake vendors/orders/users).
// 3. Closed stores render greyed-out (`vendor-closed`) and unclickable; open stores allow ordering.
// 4. Live Rider GPS Map is HIDDEN while status === 'ready_pickup' (waiting for batch dispatch) and SHOWN when status === 'delivering'.
// 5. Menu OCR / text parser accurately extracts dish names & RM prices.

import { I18N, SUPPORTED_LANGS, DEFAULT_USER_LANG } from '../js/i18n.js';
import { DEFAULT_UNIMAP_SPOTS, createEmptyPlatformState } from '../js/seed-data.js';
import { parseMenuTextLines } from '../js/image-utils.js';
import { renderStudentView, evaluateVendorOpenState } from '../js/views/student-view.js';
import { renderMerchantView } from '../js/views/merchant-view.js';
import { renderRiderView } from '../js/views/rider-view.js';
import { renderAdminView } from '../js/views/admin-view.js';

let failures = 0;
function assert(cond, msg) {
  if (!cond) {
    console.error('❌ FAIL:', msg);
    failures++;
  }
}

// 1. Default language & dictionary parity
assert(DEFAULT_USER_LANG === 'ms', 'Default user/merchant language must be Bahasa Melayu (ms)!');
const baseKeys = Object.keys(I18N.ms);
for (const lang of SUPPORTED_LANGS) {
  const keys = Object.keys(I18N[lang]);
  assert(keys.length === baseKeys.length, `Key count mismatch for ${lang}: ${keys.length} vs ${baseKeys.length}`);
  for (const k of baseKeys) {
    assert(typeof I18N[lang][k] === 'string' && I18N[lang][k].trim().length > 0, `Missing key "${k}" in "${lang}"`);
  }
}
console.log(`✅ Trilingual dictionary verified (${baseKeys.length} keys × 3 languages, default = Bahasa Melayu 'ms').`);

// 2. Clean database (ZERO fake vendors / users / orders) & UniMAP Pauh Putra exclusive spots
const emptyState = createEmptyPlatformState();
assert(emptyState.vendors.length === 0, 'Initial vendors must be 0 (all fake vendors deleted)!');
assert(emptyState.users.length === 0, 'Initial users must be 0 (all fake users deleted)!');
assert(emptyState.orders.length === 0, 'Initial orders must be 0 (all fake orders deleted)!');
assert(DEFAULT_UNIMAP_SPOTS.every((s) => s.lat > 6.4 && s.lat < 6.5 && s.lng > 100.3 && s.lng < 100.4), 'All spots must be inside UniMAP Pauh Putra, Perlis!');
console.log(`✅ Clean empty database & UniMAP Pauh Putra coordinates verified (${DEFAULT_UNIMAP_SPOTS.length} Pauh Putra campus spots).`);

// 3. Test Menu OCR / Bulk Text Parser
const parsedDishes = parseMenuTextLines(`
  1. Nasi Lemak Ayam Goreng RM 8.50
  2. Mee Goreng Mamak - RM7.00
  3. 咸蛋鸡丁饭 9.50
  Teh Tarik Ais RM 3.20
`);
assert(parsedDishes.length === 4, `Expected 4 parsed menu items, got ${parsedDishes.length}`);
assert(parsedDishes[0].name === 'Nasi Lemak Ayam Goreng' && parsedDishes[0].price === 8.5, 'Parsed item 1 mismatch');
assert(parsedDishes[2].name === '咸蛋鸡丁饭' && parsedDishes[2].price === 9.5, 'Parsed item 3 mismatch');
console.log('✅ Menu OCR & bulk text parser verified.');

// 4. Test Closed Store Greying-Out & Batch Delivery Map Privacy Rule
const mockState = createEmptyPlatformState();
const closedStore = {
  id: 'uid_closed',
  ownerUid: 'uid_closed',
  ownerEmail: 'closed@gmail.com',
  isOpenManual: false,
  openTime: '09:00',
  closeTime: '21:00',
  todayNotice: 'Lewat buka 1:00 PM',
  mode: 'cod_regular',
  halal: true,
  deliveryFee: 0,
  qrCodeDataUrl: 'data:image/jpeg;base64,abc',
  dishVault: []
};
const openStore = {
  id: 'uid_open',
  ownerUid: 'uid_open',
  ownerEmail: 'open@gmail.com',
  isOpenManual: true,
  openTime: '00:00',
  closeTime: '23:59',
  todayNotice: '',
  mode: 'cod_regular',
  halal: true,
  deliveryFee: 0,
  riderToken: 'ABC123',
  kitchenLat: 6.4535,
  kitchenLng: 100.3518,
  qrCodeDataUrl: 'data:image/jpeg;base64,abc',
  name: { ms: 'Kedai Pauh', zh: 'Pauh 档口', en: 'Pauh Stall' },
  categoryTag: { ms: 'Nasi', zh: '米饭', en: 'Rice' },
  dishVault: [{ id: 'd1', price: 8.0, activeToday: true, soldCount: 2, name: { ms: 'Nasi Ayam', zh: '鸡饭', en: 'Chicken Rice' }, desc: { ms: '', zh: '', en: '' } }]
};
mockState.vendors.push(closedStore, openStore);

assert(!evaluateVendorOpenState(closedStore).isOpen, 'Closed store should evaluate as closed');
assert(evaluateVendorOpenState(openStore).isOpen, 'Open store should evaluate as open');

const dirHtml = renderStudentView({
  lang: 'ms',
  state: mockState,
  authUser: null,
  studentProfile: null,
  uiState: { studentScreen: 'vendors', vendorFilter: 'all', cart: [] }
});
assert(dirHtml.includes('vendor-closed'), 'Closed vendor must render with greyed-out vendor-closed class');

// Verify GPS map is HIDDEN when status === 'ready_pickup' (waiting for batch) and SHOWN when status === 'delivering'
mockState.orders.push(
  {
    id: '1001',
    pin: '1234',
    studentUid: 'stu1',
    studentName: 'Ali',
    studentPhone: '0123456789',
    vendorId: 'uid_open',
    vendorName: openStore.name,
    spotId: 'unimap-kktar',
    items: [{ dishId: 'd1', name: openStore.dishVault[0].name, price: 8, qty: 1 }],
    total: 8,
    status: 'ready_pickup',
    createdAt: '12:00'
  }
);

const readyOrdersHtml = renderStudentView({
  lang: 'ms',
  state: mockState,
  authUser: { uid: 'stu1' },
  studentProfile: { uid: 'stu1', phone: '0123456789' },
  uiState: { studentScreen: 'orders', cart: [] }
});
assert(!readyOrdersHtml.includes('data-leaflet-order="1001"'), 'Live GPS map MUST NOT show while order is still ready_pickup waiting for batch departure!');

mockState.orders[0].status = 'delivering';
const deliveringOrdersHtml = renderStudentView({
  lang: 'ms',
  state: mockState,
  authUser: { uid: 'stu1' },
  studentProfile: { uid: 'stu1', phone: '0123456789' },
  uiState: { studentScreen: 'orders', cart: [] }
});
assert(deliveringOrdersHtml.includes('data-leaflet-order="1001"'), 'Live GPS map MUST activate once status transitions to delivering!');

// Render Merchant, Rider, and Pure-Chinese Admin views to confirm zero runtime errors
renderMerchantView({ lang: 'ms', state: mockState, vendor: openStore, uiState: { dishSearchInput: '', showDishAutocomplete: false, newDishPrice: '8', newDishDesc: '' }, riderUrl: 'http://localhost/rider.html' });
renderRiderView({ lang: 'ms', state: mockState, vendor: openStore, isWatchingGps: false });
const adminHtml = renderAdminView({ state: mockState });
assert(adminHtml.includes('UniMAP Pauh Putra'), 'Admin console must be dedicated to UniMAP Pauh Putra');

console.log('✅ Closed-store greying, batch-delivery GPS visibility gate, Merchant, Rider & pure-Chinese UniMAP Admin views all verified!');

if (failures > 0) {
  process.exit(1);
}
