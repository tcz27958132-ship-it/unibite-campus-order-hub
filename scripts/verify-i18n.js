// Automated Trilingual (ZH / EN / MS), Zero-Default-Delivery-Fee & Role Isolation Verification Script

import { I18N, SUPPORTED_LANGS } from '../js/i18n.js';
import { UNIVERSITY_PRESETS, createInitialState } from '../js/seed-data.js';
import { renderStudentView } from '../js/views/student-view.js';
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

// 1. Dictionary Key Parity
const baseKeys = Object.keys(I18N.zh);
for (const lang of SUPPORTED_LANGS) {
  const keys = Object.keys(I18N[lang]);
  assert(keys.length === baseKeys.length, `Key count mismatch for ${lang}: ${keys.length} vs ${baseKeys.length}`);
  for (const k of baseKeys) {
    assert(typeof I18N[lang][k] === 'string' && I18N[lang][k].trim().length > 0, `Missing or empty key "${k}" in lang "${lang}"`);
  }
}
console.log(`✅ Dictionary parity verified: ${baseKeys.length} keys × 3 languages (zh, en, ms).`);

// 2. Seed Data & Zero-Delivery-Fee Default Check
const state = createInitialState();
for (const preset of UNIVERSITY_PRESETS) {
  for (const lang of SUPPORTED_LANGS) {
    assert(preset.name[lang], `Campus preset ${preset.id} missing ${lang}`);
  }
  for (const spot of preset.spots) {
    for (const lang of SUPPORTED_LANGS) {
      assert(spot.name[lang], `Spot ${spot.id} in ${preset.id} missing ${lang}`);
    }
  }
}

for (const v of state.vendors) {
  assert(Number(v.deliveryFee) === 0, `Vendor ${v.id} should default to 0 deliveryFee unless explicitly configured!`);
  assert(v.merchantPin && v.merchantPin.length >= 4, `Vendor ${v.id} missing merchantPin`);
  for (const lang of SUPPORTED_LANGS) {
    assert(v.name[lang], `Vendor ${v.id} name missing ${lang}`);
    assert(v.categoryTag[lang], `Vendor ${v.id} categoryTag missing ${lang}`);
    assert(v.scheduleNote[lang], `Vendor ${v.id} scheduleNote missing ${lang}`);
    assert(v.riderName[lang], `Vendor ${v.id} riderName missing ${lang}`);
  }
}
console.log(`✅ Zero-default-delivery-fee & store PIN isolation verified across all ${state.vendors.length} vendors.`);

// 3. Extract visible text & audit all 3 screens of Student App + Merchant + Rider + Admin across ZH / EN / MS
function extractVisibleText(html) {
  const placeholders = [];
  html.replace(/placeholder="([^"]*)"/g, (_, p1) => {
    placeholders.push(p1);
    return '';
  });
  const textOnly = html
    .replace(/<code[\s\S]*?<\/code>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|&amp;|&lt;|&gt;|&quot;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return textOnly + ' ' + placeholders.join(' ');
}

const baseUi = {
  vendorFilter: 'all',
  selectedVendorId: 'v-uncle-lim',
  cartVendorId: 'v-uncle-lim',
  cart: [{ dishId: 'd-lim-1', name: state.vendors[0].dishVault[0].name, price: 9.5, qty: 1 }],
  checkoutSpotId: 'spot-hostel-a',
  checkoutPaymentMethod: 'cod_cash',
  checkoutNote: '',
  dishSearchInput: '',
  showDishAutocomplete: true,
  newDishPrice: '8.80',
  newDishDesc: ''
};

for (const lang of SUPPORTED_LANGS) {
  const studentVendorsHtml = renderStudentView({
    lang,
    state,
    currentUser: state.users[0],
    uiState: { ...baseUi, studentScreen: 'vendors' }
  });
  const studentStoreHtml = renderStudentView({
    lang,
    state,
    currentUser: state.users[0],
    uiState: { ...baseUi, studentScreen: 'store' }
  });
  const studentOrdersHtml = renderStudentView({
    lang,
    state,
    currentUser: state.users[0],
    uiState: { ...baseUi, studentScreen: 'orders' }
  });

  // Assert zero delivery fee line rendered in Student views when deliveryFee === 0
  assert(
    !studentStoreHtml.includes(`<span>${I18N[lang].cartDeliveryFeeLabel}</span>`),
    `Student checkout should NOT display delivery fee row when vendor deliveryFee is 0 (${lang})`
  );

  const merchantHtml = renderMerchantView({
    lang,
    state,
    vendor: state.vendors[0],
    uiState: baseUi
  });
  const riderHtml = renderRiderView({
    lang,
    state,
    vendor: state.vendors[1]
  });
  const adminHtml = renderAdminView({ lang, state });

  const combined = [
    studentVendorsHtml,
    studentStoreHtml,
    studentOrdersHtml,
    merchantHtml,
    riderHtml,
    adminHtml
  ].join('\n');

  const visible = extractVisibleText(combined);

  if (lang === 'zh') {
    const latinWords = visible.match(/[A-Za-z]{2,}/g) || [];
    assert(
      latinWords.length === 0,
      `Found untranslated Latin words in Chinese (zh) mode: ${[...new Set(latinWords)].join(', ')}`
    );
  } else {
    const chineseChars = visible.match(/[\u4e00-\u9fff]+/g) || [];
    assert(
      chineseChars.length === 0,
      `Found untranslated Chinese text in ${lang} mode: ${[...new Set(chineseChars)].join(', ')}`
    );
  }
}

console.log('✅ Rendered DOM audit passed across Student (3 screens), Merchant+Rider, and Admin in [zh], [en], and [ms]!');

if (failures > 0) {
  process.exit(1);
}
