// Pure Chinese Founder Master Admin View — UniMAP Pauh Putra
// Focused on:
// 1. Platform Operational Health & Zero-Error Anomaly Detection (NO meaningless "active/total orders" KPI)
// 2. Daily Order Settlement & Folding Archive (settles each day's orders so merchant boards stay clean while preserving 100% of history)
// 3. Comprehensive Total & Daily Multi-Dimensional Data:
//    - Top Vendors (which stores get the most orders & revenue)
//    - Top Dishes (what food students order most)
//    - Top 4 UniMAP Delivery Locations (PFI2, Bumita A&B, Bumita C, Library demand share)
//    - Peak Ordering Hours & Student Repeat-Purchase Loyalty
//    - Daily Settlement Historical Ledger & Expandable Archived Order Details

import { getCampusSpots, getMalaysiaDateString } from '../seed-data.js';

function esc(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function computeAnalyticsForOrders(orders, vendors, spots) {
  const totalCount = orders.length;
  const totalRevenue = orders.reduce((s, o) => s + Number(o.total || 0), 0);
  const avgOrderValue = totalCount > 0 ? totalRevenue / totalCount : 0;

  // 1. Top Vendors Ranking
  const vendorStatsMap = new Map();
  for (const v of vendors) {
    vendorStatsMap.set(v.id, {
      id: v.id,
      name: v.name?.zh || v.name?.ms || v.name?.en || '未命名店铺',
      orderCount: 0,
      revenue: 0,
      completedCount: 0
    });
  }
  for (const ord of orders) {
    const vName = ord.vendorName?.zh || ord.vendorName?.ms || '店铺';
    const entry = vendorStatsMap.get(ord.vendorId) || {
      id: ord.vendorId,
      name: vName,
      orderCount: 0,
      revenue: 0,
      completedCount: 0
    };
    entry.orderCount += 1;
    entry.revenue += Number(ord.total || 0);
    if (ord.status === 'completed') entry.completedCount += 1;
    vendorStatsMap.set(ord.vendorId, entry);
  }
  const topVendors = Array.from(vendorStatsMap.values())
    .filter((v) => v.orderCount > 0 || vendors.some((x) => x.id === v.id))
    .sort((a, b) => b.orderCount - a.orderCount || b.revenue - a.revenue);

  // 2. Top Dishes Ranking (What students order most)
  const dishMap = new Map();
  for (const ord of orders) {
    const vName = ord.vendorName?.zh || ord.vendorName?.ms || '';
    for (const it of ord.items || []) {
      const dName = it.name?.ms || it.name?.zh || it.name?.en || '餐品';
      const key = `${ord.vendorId}::${dName}`;
      const prev = dishMap.get(key) || {
        name: dName,
        vendorName: vName,
        qty: 0,
        revenue: 0
      };
      prev.qty += Number(it.qty || 1);
      prev.revenue += Number(it.price || 0) * Number(it.qty || 1);
      dishMap.set(key, prev);
    }
  }
  const topDishes = Array.from(dishMap.values()).sort(
    (a, b) => b.qty - a.qty || b.revenue - a.revenue
  );

  // 3. 4 UniMAP Delivery Spots Demand Distribution
  const spotMap = new Map();
  for (const s of spots) {
    spotMap.set(s.id, {
      id: s.id,
      name: s.name.ms,
      orderCount: 0,
      revenue: 0
    });
  }
  for (const ord of orders) {
    const entry = spotMap.get(ord.spotId) || {
      id: ord.spotId,
      name: ord.spotId || '其他地点',
      orderCount: 0,
      revenue: 0
    };
    entry.orderCount += 1;
    entry.revenue += Number(ord.total || 0);
    spotMap.set(ord.spotId, entry);
  }
  const spotRanking = Array.from(spotMap.values()).sort(
    (a, b) => b.orderCount - a.orderCount
  );

  // 4. Peak Ordering Time Slots
  const slots = [
    { id: 'morning', label: '上午时段 (06:00 - 11:00)', count: 0 },
    { id: 'lunch', label: '午餐高峰 (11:00 - 14:30)', count: 0 },
    { id: 'tea', label: '下午时段 (14:30 - 17:30)', count: 0 },
    { id: 'dinner', label: '晚餐高峰 (17:30 - 21:00)', count: 0 },
    { id: 'supper', label: '宵夜时段 (21:00 - 06:00)', count: 0 }
  ];
  for (const ord of orders) {
    const [hh, mm] = String(ord.createdAt || '12:00').split(':').map(Number);
    const mins = (Number.isNaN(hh) ? 12 : hh) * 60 + (Number.isNaN(mm) ? 0 : mm);
    if (mins >= 360 && mins < 660) slots[0].count++;
    else if (mins >= 660 && mins < 870) slots[1].count++;
    else if (mins >= 870 && mins < 1050) slots[2].count++;
    else if (mins >= 1050 && mins < 1260) slots[3].count++;
    else slots[4].count++;
  }

  // 5. Student Frequency & Repeat Purchase Rate
  const stuOrderMap = new Map();
  for (const ord of orders) {
    if (!ord.studentUid) continue;
    const prev = stuOrderMap.get(ord.studentUid) || {
      uid: ord.studentUid,
      name: ord.studentName || '学生',
      phone: ord.studentPhone || '',
      count: 0,
      spent: 0
    };
    prev.count += 1;
    prev.spent += Number(ord.total || 0);
    stuOrderMap.set(ord.studentUid, prev);
  }
  const activeStudents = Array.from(stuOrderMap.values()).sort(
    (a, b) => b.count - a.count || b.spent - a.spent
  );
  const repeatStudents = activeStudents.filter((s) => s.count >= 2).length;
  const repeatRatePct = activeStudents.length > 0
    ? Math.round((repeatStudents / activeStudents.length) * 100)
    : 0;

  return {
    totalCount,
    totalRevenue,
    avgOrderValue,
    topVendors,
    topDishes,
    spotRanking,
    slots,
    activeStudents,
    repeatRatePct
  };
}

// Group all orders by YYYY-MM-DD to generate the Daily Ledger automatically
export function buildDailyLedger(allOrders, vendors, spots) {
  const byDate = new Map();
  for (const ord of allOrders) {
    const d = ord.orderDate || getMalaysiaDateString(ord.createdTimestamp || Date.now());
    if (!byDate.has(d)) byDate.set(d, []);
    byDate.get(d).push(ord);
  }
  const dates = Array.from(byDate.keys()).sort((a, b) => b.localeCompare(a));
  return dates.map((dateStr) => {
    const dayOrders = byDate.get(dateStr);
    const stats = computeAnalyticsForOrders(dayOrders, vendors, spots);
    const unsettledCount = dayOrders.filter((o) => !o.isSettled).length;
    return {
      date: dateStr,
      orderCount: dayOrders.length,
      revenue: stats.totalRevenue,
      topVendor: stats.topVendors[0]?.orderCount > 0 ? stats.topVendors[0].name : '—',
      topDish: stats.topDishes[0] ? `${stats.topDishes[0].name} (${stats.topDishes[0].qty}份)` : '—',
      topSpot: stats.spotRanking[0]?.orderCount > 0 ? stats.spotRanking[0].name : '—',
      allSettled: unsettledCount === 0,
      unsettledCount,
      orders: dayOrders
    };
  });
}

// Detect operational anomalies so the founder can guarantee 100% smooth platform operation
function detectSystemAnomalies(state) {
  const issues = [];
  const now = Date.now();

  for (const v of state.vendors) {
    const vName = v.name?.zh || v.name?.ms || '未命名商家';
    if (!v.qrCodeDataUrl) {
      issues.push({
        level: 'warn',
        text: `商家「${vName}」尚未上传收款二维码（学生结账将被拦截，请提醒商家上传收款码）`
      });
    }
    const activeDishes = (v.dishVault || []).filter((d) => d.activeToday);
    if (v.isOpenManual !== false && activeDishes.length === 0) {
      issues.push({
        level: 'info',
        text: `商家「${vName}」处于开启状态，但今日菜单尚未上架任何菜品`
      });
    }
  }

  for (const ord of state.orders) {
    if (ord.isSettled || ord.status === 'completed') continue;
    const ageMins = Math.round((now - (ord.createdTimestamp || now)) / 60000);
    if (ord.status === 'awaiting_verify' && ageMins >= 20) {
      issues.push({
        level: 'danger',
        text: `订单 #${ord.id} 已等待商家核实收款超过 ${ageMins} 分钟，请及时提醒商家接单`
      });
    } else if (ord.status !== 'completed' && ageMins >= 90) {
      issues.push({
        level: 'danger',
        text: `订单 #${ord.id} 下单已逾 ${ageMins} 分钟仍未完成送达打卡，请检查配送进度`
      });
    }
  }

  return issues;
}

export function renderAdminView({ state, isCloudConnected, adminUi }) {
  const spots = getCampusSpots(state);
  const todayStr = getMalaysiaDateString();
  const anomalies = detectSystemAnomalies(state);
  const openVendorsCount = state.vendors.filter((v) => v.isOpenManual !== false).length;

  // Date scope filtering: 'ALL' (历史总数据) or 'YYYY-MM-DD' (某一天的数据)
  const selectedScope = adminUi.dateScope || 'ALL';
  const scopedOrders = selectedScope === 'ALL'
    ? state.orders
    : state.orders.filter(
        (o) => (o.orderDate || getMalaysiaDateString(o.createdTimestamp || Date.now())) === selectedScope
      );

  const analytics = computeAnalyticsForOrders(scopedOrders, state.vendors, spots);
  const dailyLedger = buildDailyLedger(state.orders, state.vendors, spots);
  const todayUnsettledOrders = state.orders.filter(
    (o) => (o.orderDate || getMalaysiaDateString(o.createdTimestamp || Date.now())) === todayStr && !o.isSettled
  );

  // Build available date filter options (always include Today + any historical dates)
  const allDateKeys = [...new Set([todayStr, ...dailyLedger.map((d) => d.date)])].sort((a, b) =>
    b.localeCompare(a)
  );

  const maxDishQty = Math.max(1, ...analytics.topDishes.map((d) => d.qty || 1));
  const maxSpotCount = Math.max(1, ...analytics.spotRanking.map((s) => s.orderCount || 1));
  const maxSlotCount = Math.max(1, ...analytics.slots.map((s) => s.count || 1));

  return `
    <!-- Section 0: Platform System Health & Operational Monitor (No "active/total orders") -->
    <div class="kpi-grid">
      <div class="kpi-card" style="border-color:${isCloudConnected ? '#86efac' : '#fde68a'}; background:${isCloudConnected ? '#f0fdf4' : '#fffbeb'};">
        <div class="kpi-label">平台系统运行状态</div>
        <div class="kpi-val" style="font-size:1.18rem; color:${isCloudConnected ? '#15803d' : '#b45309'};">
          ${isCloudConnected ? '🟢 正常运行中 · 云端实时连通' : '🟡 正在同步连接云端…'}
        </div>
      </div>

      <div class="kpi-card" style="border-color:${anomalies.length === 0 ? '#86efac' : '#fecdd3'}; background:${anomalies.length === 0 ? '#f0fdf4' : '#fff1f2'};">
        <div class="kpi-label">全平台异常与卡单巡检</div>
        <div class="kpi-val" style="font-size:1.18rem; color:${anomalies.length === 0 ? '#15803d' : '#be123c'};">
          ${anomalies.length === 0 ? '🟢 0 项异常 · 无错误' : `⚠️ 发现 ${anomalies.length} 项待处理提醒`}
        </div>
      </div>

      <div class="kpi-card">
        <div class="kpi-label">当前开启店铺 / 入驻总商家</div>
        <div class="kpi-val">${openVendorsCount} <span style="font-size:0.95rem; color:#64748b; font-weight:600;">/ ${state.vendors.length} 家</span></div>
      </div>

      <div class="kpi-card">
        <div class="kpi-label">历史累计总交易额（客单均价 RM ${analytics.avgOrderValue.toFixed(2)}）</div>
        <div class="kpi-val" style="color:var(--brand-green-dark);">
          RM ${state.orders.reduce((s, o) => s + Number(o.total || 0), 0).toFixed(2)}
        </div>
      </div>
    </div>

    ${anomalies.length > 0 ? `
      <section class="section-card" style="border-color:#fda4af; background:#fff1f2;">
        <div class="section-head" style="margin-bottom:0.55rem;">
          <h2 style="color:#9f1239; font-size:1.02rem;">🛠️ 平台运行巡检提醒（处理完毕后自动清零）</h2>
        </div>
        <div style="display:grid; gap:0.4rem; font-size:0.86rem; color:#881337;">
          ${anomalies.map((a) => `<div>• ${esc(a.text)}</div>`).join('')}
        </div>
      </section>
    ` : ''}

    <!-- Section 1: Daily Settlement & Data Scope Toolbar -->
    <section class="section-card" style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:0.9rem;">
      <div>
        <h2 style="font-size:1.1rem; font-weight:800; margin-bottom:0.25rem;">📅 每日结算归档与全维度数据中心</h2>
        <p class="section-sub">点击「今日一键日结收起」可将当天订单从商家接单台清爽收起归档，所有数据永久保存在下方总账与每日报表中。</p>
      </div>

      <div style="display:flex; flex-wrap:wrap; gap:0.55rem; align-items:center;">
        <button
          type="button"
          class="btn-primary btn-sm"
          data-action="admin-settle-today"
          data-date="${esc(todayStr)}"
          ${todayUnsettledOrders.length === 0 ? 'disabled' : ''}
        >
          ✅ 今日一键日结收起（待收起 ${todayUnsettledOrders.length} 单）
        </button>
        <button type="button" class="btn-secondary btn-sm" data-action="admin-export-csv">
          📥 导出 Excel (CSV) 总报表
        </button>
      </div>

      <!-- Scope Switcher: Total All-Time Data vs Individual Day Data -->
      <div style="width:100%; padding-top:0.75rem; border-top:1px solid #f1f5f9; display:flex; flex-wrap:wrap; align-items:center; gap:0.45rem;">
        <span style="font-size:0.82rem; font-weight:700; color:#475569;">当前查看数据范围：</span>
        <button
          type="button"
          class="filter-pill ${selectedScope === 'ALL' ? 'active' : ''}"
          data-action="admin-set-date-scope"
          data-scope="ALL"
        >
          📊 历史累计总数据（共 ${state.orders.length} 单）
        </button>
        ${allDateKeys.map((d) => `
          <button
            type="button"
            class="filter-pill ${selectedScope === d ? 'active' : ''}"
            data-action="admin-set-date-scope"
            data-scope="${esc(d)}"
          >
            🗓️ ${esc(d)}${d === todayStr ? ' (今日)' : ''}
          </button>
        `).join('')}
      </div>
    </section>

    <!-- Section 2: Top Vendors (什么店下单最多) & Top Dishes (学生下什么单最多) -->
    <div class="merchant-two-col" style="margin-bottom:1.35rem;">
      <section class="section-card" style="margin-bottom:0;">
        <div class="section-head">
          <h2>🏪 热门店铺排行榜（什么店下单最多）</h2>
          <span class="section-sub">${selectedScope === 'ALL' ? '累计总榜' : selectedScope + ' 当日'}</span>
        </div>
        ${analytics.topVendors.length === 0 ? `
          <p class="section-sub">当前范围内暂无店铺订单数据。</p>
        ` : `
          <div style="overflow-x:auto;">
            <table class="data-table">
              <thead>
                <tr>
                  <th>排名</th>
                  <th>店铺名称</th>
                  <th>下单数</th>
                  <th>营业额</th>
                  <th>客单均价</th>
                </tr>
              </thead>
              <tbody>
                ${analytics.topVendors.map((v, i) => `
                  <tr>
                    <td><strong>#${i + 1}</strong></td>
                    <td><strong>${esc(v.name)}</strong></td>
                    <td><strong>${v.orderCount} 单</strong></td>
                    <td style="color:var(--brand-green-dark); font-weight:700;">RM ${v.revenue.toFixed(2)}</td>
                    <td>RM ${(v.orderCount > 0 ? v.revenue / v.orderCount : 0).toFixed(2)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        `}
      </section>

      <section class="section-card" style="margin-bottom:0;">
        <div class="section-head">
          <h2>🍛 畅销食物排行榜（学生下什么单最多）</h2>
          <span class="section-sub">${selectedScope === 'ALL' ? '累计总榜' : selectedScope + ' 当日'}</span>
        </div>
        ${analytics.topDishes.length === 0 ? `
          <p class="section-sub">当前范围内暂无菜品销量数据。</p>
        ` : analytics.topDishes.slice(0, 10).map((d, i) => {
          const pct = Math.max(8, Math.round((d.qty / maxDishQty) * 100));
          return `
            <div class="bar-row">
              <div class="bar-meta">
                <span><strong>#${i + 1}</strong> ${esc(d.name)} <small style="color:#64748b;">(${esc(d.vendorName)})</small></span>
                <span><strong>${d.qty} 份</strong> · RM ${d.revenue.toFixed(2)}</span>
              </div>
              <div class="bar-track">
                <div class="bar-fill" style="width:${pct}%;"></div>
              </div>
            </div>
          `;
        }).join('')}
      </section>
    </div>

    <!-- Section 3: 4 UniMAP Delivery Spots Demand & Peak Ordering Time Slots -->
    <div class="merchant-two-col" style="margin-bottom:1.35rem;">
      <section class="section-card" style="margin-bottom:0;">
        <div class="section-head">
          <h2>📍 四大校园送达地点点单热度</h2>
          <span class="section-sub">精确核准 UniMAP Pauh 坐标</span>
        </div>
        ${analytics.spotRanking.map((s) => {
          const pct = s.orderCount > 0 ? Math.max(8, Math.round((s.orderCount / maxSpotCount) * 100)) : 0;
          return `
            <div class="bar-row">
              <div class="bar-meta">
                <span>${esc(s.name)}</span>
                <span><strong>${s.orderCount} 单</strong> · RM ${s.revenue.toFixed(2)}</span>
              </div>
              <div class="bar-track">
                <div class="bar-fill" style="width:${pct}%;"></div>
              </div>
            </div>
          `;
        }).join('')}
      </section>

      <section class="section-card" style="margin-bottom:0;">
        <div class="section-head">
          <h2>⏰ 下单高峰时段与学生复购粘性</h2>
          <span class="section-sub">复购率：<strong>${analytics.repeatRatePct}%</strong>（共 ${analytics.activeStudents.length} 位活跃下单学生）</span>
        </div>
        ${analytics.slots.map((slot) => {
          const pct = slot.count > 0 ? Math.max(8, Math.round((slot.count / maxSlotCount) * 100)) : 0;
          return `
            <div class="bar-row">
              <div class="bar-meta">
                <span>${esc(slot.label)}</span>
                <span><strong>${slot.count} 单</strong></span>
              </div>
              <div class="bar-track">
                <div class="bar-fill" style="width:${pct}%; background:linear-gradient(90deg, #ff6b35, #f59e0b);"></div>
              </div>
            </div>
          `;
        }).join('')}
      </section>
    </div>

    <!-- Section 4: Daily Historical Ledger (每一天的结算总账与已收起订单查看) -->
    <section class="section-card">
      <div class="section-head">
        <h2>🗓️ 每日订单结算档案库（按天归档汇总）</h2>
      </div>
      ${dailyLedger.length === 0 ? `
        <p class="section-sub">目前暂无历史每日订单档案。当平台产生真实订单后，系统会自动按每一天归类汇总于此。</p>
      ` : `
        <div style="overflow-x:auto;">
          <table class="data-table">
            <thead>
              <tr>
                <th>日期</th>
                <th>当日单量</th>
                <th>当日交易额</th>
                <th>当日销冠商家</th>
                <th>当日最热餐品</th>
                <th>最集中送达点</th>
                <th>日结状态</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              ${dailyLedger.map((day) => `
                <tr>
                  <td><strong>${esc(day.date)}</strong></td>
                  <td>${day.orderCount} 单</td>
                  <td style="font-weight:700; color:var(--brand-green-dark);">RM ${day.revenue.toFixed(2)}</td>
                  <td>${esc(day.topVendor)}</td>
                  <td>${esc(day.topDish)}</td>
                  <td>${esc(day.topSpot)}</td>
                  <td>
                    ${day.allSettled
                      ? '<span class="tag mode-cod">✓ 已日结收起</span>'
                      : `<span class="tag cutoff-open">待日结 (${day.unsettledCount} 单)</span>`
                    }
                  </td>
                  <td style="display:flex; gap:0.4rem;">
                    <button type="button" class="btn-secondary btn-sm" data-action="admin-set-date-scope" data-scope="${esc(day.date)}">
                      查看当日报表
                    </button>
                    ${!day.allSettled ? `
                      <button type="button" class="btn-primary btn-sm" data-action="admin-settle-today" data-date="${esc(day.date)}">
                        结算收起
                      </button>
                    ` : ''}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `}
    </section>

    <!-- Section 5: Merchant Store Management & Student Account Control -->
    <div class="merchant-two-col">
      <section class="section-card">
        <div class="section-head">
          <h2>🏪 入驻商家监管（${state.vendors.length} 家）</h2>
        </div>
        ${state.vendors.length === 0 ? `
          <p class="section-sub">暂无已注册商家。</p>
        ` : `
          <div style="overflow-x:auto;">
            <table class="data-table">
              <thead>
                <tr>
                  <th>店铺名称</th>
                  <th>绑定邮箱</th>
                  <th>状态 / 营业时间</th>
                  <th>收款码</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                ${state.vendors.map((v) => `
                  <tr>
                    <td><strong>${esc(v.name?.zh || v.name?.ms || '')}</strong></td>
                    <td>${esc(v.ownerEmail || '—')}</td>
                    <td>
                      ${v.isOpenManual !== false
                        ? `<span class="tag mode-cod">营业 (${esc(v.openTime)}-${esc(v.closeTime)})</span>`
                        : `<span class="tag cutoff-closed">休息 (${esc(v.openTime)}-${esc(v.closeTime)})</span>`
                      }
                    </td>
                    <td>${v.qrCodeDataUrl ? '✅ 正常' : '<span style="color:#dc2626;font-weight:700;">⚠️ 缺失</span>'}</td>
                    <td style="display:flex; gap:0.4rem;">
                      <button type="button" class="btn-secondary btn-sm" data-action="admin-toggle-store" data-vendor-id="${esc(v.id)}">
                        ${v.isOpenManual !== false ? '强制打烊' : '恢复营业'}
                      </button>
                      <button type="button" class="btn-danger-outline btn-sm" data-action="admin-delete-vendor" data-vendor-id="${esc(v.id)}">
                        删除
                      </button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        `}
      </section>

      <section class="section-card">
        <div class="section-head">
          <h2>🎓 注册学生名册与高频榜（${state.users.length} 人）</h2>
        </div>
        ${state.users.length === 0 ? `
          <p class="section-sub">暂无已注册学生。</p>
        ` : `
          <div style="overflow-x:auto;">
            <table class="data-table">
              <thead>
                <tr>
                  <th>学生姓名</th>
                  <th>联系电话</th>
                  <th>累计下单</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                ${state.users.map((u) => {
                  const stuStat = analytics.activeStudents.find((s) => s.uid === u.uid);
                  return `
                    <tr>
                      <td>
                        <strong>${esc(u.name)}</strong>
                        <div style="font-size:0.74rem; color:#64748b;">${esc(u.email || '')}</div>
                      </td>
                      <td>${esc(u.phone || '—')}</td>
                      <td>${stuStat ? `${stuStat.count} 单 (RM ${stuStat.spent.toFixed(2)})` : '0 单'}</td>
                      <td>
                        <button
                          type="button"
                          class="${u.blocked ? 'btn-primary' : 'btn-danger-outline'} btn-sm"
                          data-action="admin-toggle-block-user"
                          data-uid="${esc(u.uid)}"
                        >
                          ${u.blocked ? '解除停用' : '停用账号'}
                        </button>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        `}
      </section>
    </div>
  `;
}
