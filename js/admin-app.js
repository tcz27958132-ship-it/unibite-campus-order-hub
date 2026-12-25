// Pure Chinese Founder Master Admin Controller (admin.html — Exclusively for UniMAP Pauh Putra)

import { getCampusSpots } from './seed-data.js';
import { cloudStore } from './cloud-store.js';
import { renderAdminView } from './views/admin-view.js';

const ADMIN_AUTH_KEY = 'unibite_founder_unimap_v3';

const uiState = {
  isAuthenticated: sessionStorage.getItem(ADMIN_AUTH_KEY) === 'true'
};

function showToast(message) {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => el.remove(), 3400);
}

function renderAdminLoginGate() {
  return `
    <div class="login-gate-wrap">
      <div style="display:flex; align-items:center; gap:0.75rem; margin-bottom:0.85rem;">
        <div class="brand-logo">🎧</div>
        <h2 style="font-size:1.2rem; font-weight:800;">UniMAP Pauh 校区 · 创始人总控登录</h2>
      </div>
      <p class="section-sub" style="margin-bottom:1.1rem;">本后台为纯中文界面，仅供平台创始人管理入驻商家、学生账户与 UniMAP Pauh Putra 校区送达点。</p>

      <div class="form-group">
        <label for="admin-master-pin">创始人管理主密码</label>
        <input id="admin-master-pin" type="password" class="form-control" placeholder="请输入管理员主密码" />
      </div>

      <button class="btn-primary btn-block" style="margin-top:1.15rem;" data-action="admin-login-submit">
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
            <div class="brand-sub">Google Cloud Firestore (order-1314) 实时连接状态：${cloudStore.isFirebaseLive ? '🟢 已连通云端' : '🟡 连接中'}</div>
          </div>
        </div>

        <div class="navbar-controls">
          ${uiState.isAuthenticated ? `
            <button class="btn-secondary btn-sm" data-action="admin-logout">退出后台</button>
          ` : ''}
        </div>
      </div>
    </header>

    <main class="main-container">
      ${!uiState.isAuthenticated ? renderAdminLoginGate() : renderAdminView({ state })}
    </main>
  `;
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
    uiState.isAuthenticated = true;
    sessionStorage.setItem(ADMIN_AUTH_KEY, 'true');
    // Clean up any legacy single-blob demo doc in Firestore automatically
    cloudStore.purgeLegacyDemoDoc().catch(() => {});
    renderAdminApp();
    return;
  }

  if (action === 'admin-logout') {
    uiState.isAuthenticated = false;
    sessionStorage.removeItem(ADMIN_AUTH_KEY);
    renderAdminApp();
    return;
  }

  if (!uiState.isAuthenticated) return;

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
    if (window.confirm('确定要从云端彻底删除该商家账户文件吗？')) {
      await cloudStore.deleteMerchantStore(vid);
      showToast('已从云端删除该商家文件。');
    }
    return;
  }

  if (action === 'admin-toggle-block-user') {
    await cloudStore.toggleStudentBlock(btn.dataset.uid);
    showToast('学生账户权限已更新！');
    return;
  }

  if (action === 'admin-add-spot') {
    const msName = (document.getElementById('new-spot-ms')?.value || '').trim();
    const zhName = (document.getElementById('new-spot-zh')?.value || '').trim();
    const lat = Number(document.getElementById('new-spot-lat')?.value || 6.4595);
    const lng = Number(document.getElementById('new-spot-lng')?.value || 100.3548);
    if (!msName) {
      showToast('请填写地点名称。');
      return;
    }
    const nextSpots = [
      ...getCampusSpots(state),
      {
        id: 'unimap-spot-' + Date.now(),
        lat,
        lng,
        name: {
          ms: msName,
          zh: zhName || msName,
          en: msName
        }
      }
    ];
    await cloudStore.savePlatformConfig({ customSpots: nextSpots });
    showToast('已添加新的 UniMAP 送达点！');
    return;
  }

  if (action === 'admin-remove-spot') {
    const sid = btn.dataset.spotId;
    const nextSpots = getCampusSpots(state).filter((s) => s.id !== sid);
    await cloudStore.savePlatformConfig({ customSpots: nextSpots });
    showToast('已移除该送达点。');
  }
});

cloudStore.subscribe(() => {
  renderAdminApp();
});

renderAdminApp();
