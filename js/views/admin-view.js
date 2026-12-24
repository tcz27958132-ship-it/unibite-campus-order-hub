// Order Call Center & Founder Master Console:
// - Platform Revenue & Founder Commission Calculator (RM 0.50 / order side-hustle estimator)
// - Campus-wide Best-Seller Food Analytics
// - Student Phone Verification & Anti-No-Show Blacklist Registry

import { translate, localizeField, formatMoney } from '../i18n.js';
import { getGlobalBestSellers } from './student-view.js';

function esc(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function renderAdminView({ lang, state }) {
  const totalOrders = state.orders.length;
  const activeOrders = state.orders.filter((o) => o.status !== 'completed').length;
  const grossVolume = state.orders.reduce((s, o) => s + Number(o.total || 0), 0);
  // Estimate historical orders from dish soldCount + live orders for realistic side-hustle projection
  const totalDishSales = state.vendors.reduce(
    (sum, v) => sum + v.dishVault.reduce((s2, d) => s2 + (d.soldCount || 0), 0),
    0
  );
  const estPlatformCommission = (totalOrders + Math.round(totalDishSales * 0.65)) * 0.50;

  const topCampusDishes = getGlobalBestSellers(state.vendors, 8);
  const maxCampusSold = Math.max(1, ...topCampusDishes.map((x) => x.dish.soldCount || 1));

  return `
    <section class="hero-banner" style="background: linear-gradient(125deg, #1e1b4b 0%, #312e81 55%, #0f766e 100%);">
      <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:0.8rem;">
        <div>
          <h1>🎧 ${esc(translate(lang, 'adminHeaderTitle'))}</h1>
          <p>${esc(translate(lang, 'adminHeaderDesc'))}</p>
        </div>
        <button class="btn-secondary btn-sm" data-action="reset-demo-data">
          🔄 ${esc(translate(lang, 'adminResetDemoBtn'))}
        </button>
      </div>
    </section>

    <div class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-label">${esc(translate(lang, 'adminKpiTotalOrders'))}</div>
        <div class="kpi-val">${totalOrders + Math.round(totalDishSales * 0.65)}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">${esc(translate(lang, 'adminKpiActiveDeliveries'))}</div>
        <div class="kpi-val" style="color:var(--accent-orange);">${activeOrders}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">${esc(translate(lang, 'adminKpiGrossVolume'))}</div>
        <div class="kpi-val">${esc(formatMoney(lang, grossVolume + totalDishSales * 8.2))}</div>
      </div>
      <div class="kpi-card" style="border-color:#86efac; background:#f0fdf4;">
        <div class="kpi-label" style="color:#15803d;">${esc(translate(lang, 'adminKpiFounderIncome'))}</div>
        <div class="kpi-val" style="color:#15803d;">${esc(formatMoney(lang, estPlatformCommission))}</div>
      </div>
    </div>

    <div class="merchant-two-col">
      <!-- Campus-wide Best-Seller Big Data -->
      <section class="section-card">
        <div class="section-head">
          <h2>🔥 ${esc(translate(lang, 'adminGlobalRankingTitle'))}</h2>
        </div>
        ${topCampusDishes.map(({ dish, vendor }, idx) => {
          const pct = Math.max(10, Math.round(((dish.soldCount || 0) / maxCampusSold) * 100));
          return `
            <div class="bar-row">
              <div class="bar-meta">
                <span>
                  <strong>#${idx + 1}</strong> ${esc(dish.emoji)} ${esc(localizeField(lang, dish.name))}
                  <small style="color:#64748b;">(${esc(localizeField(lang, vendor.name))})</small>
                </span>
                <span>${esc(translate(lang, 'soldCountText', { count: dish.soldCount || 0 }))}</span>
              </div>
              <div class="bar-track">
                <div class="bar-fill" style="width:${pct}%;"></div>
              </div>
            </div>
          `;
        }).join('')}
      </section>

      <!-- Phone Binding & Anti-No-Show Risk Control Registry -->
      <section class="section-card">
        <div class="section-head">
          <h2>🛡️ ${esc(translate(lang, 'adminTrustRegistryTitle'))}</h2>
        </div>
        <div style="overflow-x:auto;">
          <table class="data-table">
            <thead>
              <tr>
                <th>${esc(translate(lang, 'adminColStudent'))}</th>
                <th>${esc(translate(lang, 'adminColPhone'))}</th>
                <th>${esc(translate(lang, 'adminColAccountType'))}</th>
                <th>${esc(translate(lang, 'adminColTrust'))}</th>
                <th>${esc(translate(lang, 'adminColAction'))}</th>
              </tr>
            </thead>
            <tbody>
              ${state.users.map((u) => `
                <tr>
                  <td><strong>${esc(localizeField(lang, u.name))}</strong></td>
                  <td>${esc(u.phone || '—')}</td>
                  <td>
                    <span class="tag ${u.authType === 'google' ? 'halal' : 'cutoff-open'}">
                      ${esc(translate(lang, u.authType === 'google' ? 'accountTypeGoogle' : 'accountTypeGuest'))}
                    </span>
                  </td>
                  <td>
                    <strong style="color:${u.blocked ? '#dc2626' : '#15803d'};">
                      ${u.blocked ? '0' : u.trustScore}
                    </strong>
                  </td>
                  <td>
                    <button
                      class="${u.blocked ? 'btn-primary' : 'btn-danger-outline'} btn-sm"
                      data-action="toggle-block-user"
                      data-uid="${esc(u.uid)}"
                    >
                      ${esc(translate(lang, u.blocked ? 'adminUnflagBtn' : 'adminFlagNoShowBtn'))}
                    </button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  `;
}
