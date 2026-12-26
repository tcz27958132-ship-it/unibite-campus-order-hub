// Pure Chinese Founder Master Admin Controller (admin.html — UniMAP Pauh Putra)
// Handles Daily Settlement & Folding Archive, Date-Scoped Multi-Dimensional Analytics, CSV Export, and Store Governance

import { getCampusSpots, getMalaysiaDateString, UNIMAP_SPOTS_VERSION, DEFAULT_UNIMAP_SPOTS } from './seed-data.js';
import { cloudStore } from './cloud-store.js';
import { renderAdminView, computeAnalyticsForOrders } from './views/admin-view.js';

const ADMIN_AUTH_KEY = 'unibite_founder_unimap_v3';

const adminUi = {
  isAuthenticated: sessionStorage.getItem(ADMIN_AUTH_KEY) === 'true',
  dateScope: 'ALL' // 'ALL' or 'YYYY-MM-DD'
};

function showToast(message) {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => el.remove(), 3600);
}

function renderAdminLoginGate() {
  return `
    <div class="login-gate-wrap">
      <div style="display:flex; align-items:center; gap:0.75rem; margin-bottom:0.85rem;">
        <div class="brand-logo">🎧</div>
        <h2 style="font-size:1.2rem; font-weight:800;">UniMAP Pauh 校区 · 创始人总控登录</h2>
      </div>
      <p class="section-sub" style="margin-bottom:1.1rem;">本后台为纯中文界面，用于监控平台运行健康状态、执行每日订单结算归档及查看全维运营数据。</p>

      <div class="form-group">
        <label for="admin-master-pin">创始人管理主密码</label>
        <input id="admin-master-pin" type="password" class="form-control" placeholder="请输入管理员主密码" />
      </div>

      <button type="button" class="btn-primary btn-block" style="margin-top:1.15rem;" data-action="admin-login-submit">
        🔐 进入创始人总控后台
      </button>
    </div>
  `;
}

export function renderAdminApp() {
  const root = document.getElementById('app');
  if (!root) return;

  const state = cloudStore.getState();

  root.innerHTML = `
    <header class="top-navbar">
      <div class="navbar-inner">
        <div class="brand-block">
          <div class="brand-logo">🎧</div>
          <div>
            <div class="brand-title">校园食刻 · UniMAP Pauh 创始人总控台</div>
            <div class="brand-sub">平台运行监控 · 每日订单结算归档 · 全维数据报表</div>
          </div>
        </div>

        <div class="navbar-controls">
          ${adminUi.isAuthenticated ? `
            <button type="button" class="btn-secondary btn-sm" data-action="admin-logout">退出后台</button>
          ` : ''}
        </div>
      </div>
    </header>

    <main class="main-container">
      ${!adminUi.isAuthenticated
        ? renderAdminLoginGate()
        : renderAdminView({
            state,
            isCloudConnected: cloudStore.isFirebaseLive,
            adminUi
          })
      }
    </main>
  `;
}

function exportOrdersToCsv(state) {
  const spots = getCampusSpots(state);
  const headers = ['日期', '下单时间', '订单号', '商家名称', '学生姓名', '学生电话', '送达地点', '订购餐品明细', '订单总额(RM)', '当前状态', '是否已日结归档'];
  const rows = state.orders.map((o) => {
    const dateStr = o.orderDate || getMalaysiaDateString(o.createdTimestamp || Date.now());
    const vName = o.vendorName?.zh || o.vendorName?.ms || '';
    const spotName = spots.find((s) => s.id === o.spotId)?.name?.ms || o.spotId || '';
    const itemsText = (o.items || []).map((i) => `${i.name?.ms || i.name?.zh || ''}x${i.qty}`).join(' + ');
    return [
      dateStr,
      o.createdAt || '',
      o.id,
      vName,
      o.studentName || '',
      o.studentPhone || '',
      spotName,
      itemsText,
      Number(o.total || 0).toFixed(2),
      o.status || '',
      o.isSettled ? '已日结归档' : '未日结'
    ];
  });

  const csvLines = [headers, ...rows]
    .map((cols) => cols.map((c) => `"${String(c ?? '').replaceAll('"', '""')}"`).join(','))
    .join('\r\n');

  const blob = new Blob(['\uFEFF' + csvLines], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `UniBite_UniMAP_运营总报表_${getMalaysiaDateString()}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

document.addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;

  const action = btn.dataset.action;
  const state = cloudStore.getState();

  if (action === 'admin-login-submit') {
    const entered = (document.getElementById('admin-master-pin')?.value || '').trim();
    if (entered !== String(state.founderAdminPin || '9999')) {
      showToast('管理员主密码错误，请重试。');
      return;
    }
    adminUi.isAuthenticated = true;
    sessionStorage.setItem(ADMIN_AUTH_KEY, 'true');
    // Ensure Firestore config_unimap upgrades cleanly to the exact 4 verified UniMAP locations!
    cloudStore.savePlatformConfig({
      customSpots: DEFAULT_UNIMAP_SPOTS,
      spotsVersion: UNIMAP_SPOTS_VERSION
    }).catch(() => {});
    cloudStore.purgeLegacyDemoDoc().catch(() => {});
    renderAdminApp();
    return;
  }

  if (action === 'admin-logout') {
    adminUi.isAuthenticated = false;
    sessionStorage.removeItem(ADMIN_AUTH_KEY);
    renderAdminApp();
    return;
  }

  if (!adminUi.isAuthenticated) return;

  if (action === 'admin-set-date-scope') {
    adminUi.dateScope = btn.dataset.scope || 'ALL';
    renderAdminApp();
    return;
  }

  if (action === 'admin-settle-today') {
    const targetDate = btn.dataset.date || getMalaysiaDateString();
    const spots = getCampusSpots(state);
    const dayOrders = state.orders.filter(
      (o) => (o.orderDate || getMalaysiaDateString(o.createdTimestamp || Date.now())) === targetDate
    );
    const stats = computeAnalyticsForOrders(dayOrders, state.vendors, spots);

    const count = await cloudStore.settleAndArchiveOrdersByDate(targetDate, {
      totalOrders: dayOrders.length,
      totalRevenue: Number(stats.totalRevenue.toFixed(2)),
      topVendor: stats.topVendors[0]?.name || '',
      topDish: stats.topDishes[0]?.name || '',
      topSpot: stats.spotRanking[0]?.name || ''
    });
    showToast(`已完成 ${targetDate} 日结归档（共收起 ${count} 单），数据已永久存入历史报表！`);
    renderAdminApp();
    return;
  }

  if (action === 'admin-export-csv') {
    exportOrdersToCsv(state);
    showToast('已导出 Excel (CSV) 完整运营数据报表！');
    return;
  }

  if (action === 'admin-toggle-store') {
    const vendor = cloudStore.getMerchantStoreById(btn.dataset.vendorId);
    if (vendor) {
      await cloudStore.upsertMerchantStore({
        ...vendor,
        isOpenManual: vendor.isOpenManual === false
      });
      showToast('店铺营业状态已更新！');
    }
    return;
  }

  if (action === 'admin-delete-vendor') {
    const vid = btn.dataset.vendorId;
    if (window.confirm('确定要删除该商家吗？')) {
      await cloudStore.deleteMerchantStore(vid);
      showToast('已删除该商家。');
    }
    return;
  }

  if (action === 'admin-toggle-block-user') {
    await cloudStore.toggleStudentBlock(btn.dataset.uid);
    showToast('学生账户状态已更新！');
  }
});

cloudStore.subscribe(() => {
  renderAdminApp();
});

renderAdminApp();
