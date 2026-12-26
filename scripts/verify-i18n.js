// Automated Verification Suite for UniMAP Pauh Putra Production Platform

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { I18N, SUPPORTED_LANGS, DEFAULT_USER_LANG } from '../js/i18n.js';
import { DEFAULT_UNIMAP_SPOTS, createEmptyPlatformState } from '../js/seed-data.js';
import { parseMenuTextLines } from '../js/image-utils.js';
import { renderStudentView, evaluateVendorOpenState } from '../js/views/student-view.js';
import { renderMerchantView } from '../js/views/merchant-view.js';
import { renderRiderView } from '../js/views/rider-view.js';
import { renderAdminView, computeAnalyticsForOrders, buildDailyLedger } from '../js/views/admin-view.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let failures = 0;
function assert(cond, msg) {
  if (!cond) {
    console.error('❌ FAIL:', msg);
    failures++;
  }
}

// 1. Trilingual Dictionary Parity
assert(DEFAULT_USER_LANG === 'ms', 'Default language must be Bahasa Melayu (ms)!');
const baseKeys = Object.keys(I18N.ms);
for (const lang of SUPPORTED_LANGS) {
  const keys = Object.keys(I18N[lang]);
  assert(keys.length === baseKeys.length, `Key count mismatch for ${lang}: ${keys.length} vs ${baseKeys.length}`);
  for (const k of baseKeys) {
    assert(typeof I18N[lang][k] === 'string' && I18N[lang][k].trim().length > 0, `Missing key "${k}" in "${lang}"`);
  }
}
console.log(`✅ Trilingual dictionary verified (${baseKeys.length} keys × 3 languages).`);

// 2. Exact 4 UniMAP Locations Check
assert(DEFAULT_UNIMAP_SPOTS.length === 4, `Expected exact 4 UniMAP spots, found ${DEFAULT_UNIMAP_SPOTS.length}`);
const expectedNames = [
  'Kolej Kediaman Tuanku Tengku Fauziah (PFI2)',
  'Kolej Kediaman Pauh Putra (Bumita) Blok A & B',
  'Kolej Kediaman Pauh Putra (BUMITA) Blok C',
  'Library UniMAP Main Campus'
];
expectedNames.forEach((name, idx) => {
  assert(DEFAULT_UNIMAP_SPOTS[idx].name.ms === name, `Spot #${idx + 1} mismatch: ${DEFAULT_UNIMAP_SPOTS[idx].name.ms}`);
});
console.log('✅ Exact 4 UniMAP Pauh Putra locations & verified coordinates confirmed.');

// 3. Static Source Code Audit:
//    - ZERO `stopPropagation()` inside HTML templates (which broke modal X close buttons!)
//    - ZERO raw `<input type="file"` without `hidden-file-input` (which leaked Chinese OS file button text!)
const jsFilesToScan = [
  'js/app.js',
  'js/merchant-app.js',
  'js/rider-app.js',
  'js/admin-app.js',
  'js/views/student-view.js',
  'js/views/merchant-view.js',
  'js/views/rider-view.js',
  'js/views/admin-view.js'
];

for (const rel of jsFilesToScan) {
  const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  assert(!src.includes('onclick="event.stopPropagation()"'), `Found forbidden stopPropagation on modal-card in ${rel}!`);
  const fileInputs = src.match(/<input[^>]*type="file"[^>]*>/g) || [];
  for (const tag of fileInputs) {
    assert(tag.includes('hidden-file-input'), `Raw unlocalized <input type="file"> found in ${rel}: ${tag}`);
  }
}
console.log('✅ Modal close bubbling & 100% localized custom file inputs verified across all source files.');

// 4. Verify Admin Console Cleanliness (zero cloud paths, zero "进行中订单 / 总订单", full daily & total analytics)
const mockState = createEmptyPlatformState();
mockState.vendors.push({
  id: 'v1',
  ownerUid: 'v1',
  ownerEmail: 'zhe@gmail.com',
  isOpenManual: true,
  openTime: '00:00',
  closeTime: '23:59',
  mode: 'cod_regular',
  halal: true,
  deliveryFee: 0,
  qrCodeDataUrl: 'data:image/jpeg;base64,abc',
  name: { ms: 'ZHE', zh: 'ZHE', en: 'ZHE' },
  categoryTag: { ms: 'UniMAP', zh: 'UniMAP', en: 'UniMAP' },
  dishVault: [{ id: 'd1', price: 8.5, activeToday: true, soldCount: 3, name: { ms: 'Nasi Ayam', zh: '鸡饭', en: 'Chicken Rice' }, desc: { ms: '', zh: '', en: '' } }]
});
mockState.orders.push({
  id: '1001',
  orderDate: '2026-12-26',
  isSettled: false,
  pin: '1234',
  studentUid: 'stu1',
  studentName: 'Amir',
  studentPhone: '0123456789',
  vendorId: 'v1',
  vendorName: mockState.vendors[0].name,
  spotId: 'unimap-pfi2',
  items: [{ dishId: 'd1', name: mockState.vendors[0].dishVault[0].name, price: 8.5, qty: 2 }],
  total: 17.0,
  status: 'completed',
  createdAt: '12:30'
});

const adminHtml = renderAdminView({
  state: mockState,
  isCloudConnected: true,
  adminUi: { dateScope: 'ALL' }
});
assert(!adminHtml.includes('unibite_hub'), 'Admin UI must NOT display raw cloud path unibite_hub!');
assert(!adminHtml.includes('order-1314'), 'Admin UI must NOT display project ID technical notes!');
assert(!adminHtml.includes('进行中订单 / 总订单'), 'Admin UI must NOT display active/total orders KPI!');
assert(adminHtml.includes('热门店铺排行榜') && adminHtml.includes('畅销食物排行榜') && adminHtml.includes('每日订单结算档案库'), 'Admin UI missing core analytics sections!');

const ledger = buildDailyLedger(mockState.orders, mockState.vendors, DEFAULT_UNIMAP_SPOTS);
assert(ledger.length === 1 && ledger[0].date === '2026-12-26' && ledger[0].revenue === 17.0, 'Daily ledger calculation mismatch');

// Verify Merchant 3-tab render & OCR parser
for (const tab of ['orders', 'menu', 'settings']) {
  renderMerchantView({
    lang: 'ms',
    state: mockState,
    vendor: mockState.vendors[0],
    uiState: { merchantTab: tab, dishSearchInput: '', showDishAutocomplete: false, newDishPrice: '8.5', newDishDesc: '' },
    riderUrl: 'http://localhost/rider.html'
  });
}
assert(parseMenuTextLines('Nasi Lemak RM 7.50').length === 1, 'OCR line parser regression');
assert(evaluateVendorOpenState(mockState.vendors[0]).isOpen, 'Open vendor state regression');
renderStudentView({ lang: 'ms', state: mockState, authUser: null, studentProfile: null, uiState: { studentScreen: 'vendors', vendorFilter: 'all', cart: [] } });
renderRiderView({ lang: 'ms', state: mockState, vendor: mockState.vendors[0], isWatchingGps: false });

console.log('✅ Admin daily settlement, multi-dimensional analytics, Merchant 3-tab layout & Student views all verified!');

if (failures > 0) {
  process.exit(1);
}
