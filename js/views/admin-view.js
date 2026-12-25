// Pure Chinese Founder Master Admin View — Exclusively for UniMAP Pauh Putra Campus (Perlis)
// Shows live per-account Cloud Firestore (`order-1314`) documents:
//   - unibite_hub/merchant_<uid>
//   - unibite_hub/student_<uid>
//   - unibite_hub/order_<id>

import { getCampusSpots } from '../seed-data.js';

function esc(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function renderAdminView({ state }) {
  const spots = getCampusSpots(state);
  const totalOrders = state.orders.length;
  const activeOrders = state.orders.filter((o) => o.status !== 'completed').length;
  const grossVolume = state.orders.reduce((s, o) => s + Number(o.total || 0), 0);

  return `
    <section class="hero-banner" style="background: linear-gradient(125deg, #0f172a 0%, #1e293b 55%, #0f766e 100%);">
      <div>
        <h1>🎧 玻璃市大学 UniMAP Pauh Putra 校区 · 创始人管理总控台</h1>
        <p>已直连你的谷歌云 Firebase 数据库（项目 ID：order-1314 · 集合：unibite_hub · 每个 Google 账户独立一个云端文件）</p>
      </div>
    </section>

    <div class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-label">已绑定入驻商家数</div>
        <div class="kpi-val">${state.vendors.length}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">注册学生账户数</div>
        <div class="kpi-val">${state.users.length}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">进行中订单 / 总订单</div>
        <div class="kpi-val" style="color:var(--accent-orange);">${activeOrders} / ${totalOrders}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">平台累计交易总额</div>
        <div class="kpi-val" style="color:var(--brand-green-dark);">RM ${grossVolume.toFixed(2)}</div>
      </div>
    </div>

    <!-- Section 1: Merchant Account Documents (1 Google Account = 1 Store Document) -->
    <section class="section-card">
      <div class="section-head">
        <h2>🏪 入驻商家账户文件列表（云端路径：unibite_hub/merchant_&lt;GoogleUID&gt;）</h2>
      </div>
      ${state.vendors.length === 0 ? `
        <p class="section-sub">目前暂无入驻商家（旧伪造演示数据已全部清空）。让真实商家打开 <code>merchant.html</code> 用 Google 账号登录即可自动创建独立商家文件。</p>
      ` : `
        <div style="overflow-x:auto;">
          <table class="data-table">
            <thead>
              <tr>
                <th>云端独立文件名</th>
                <th>店铺名称</th>
                <th>绑定 Google 邮箱</th>
                <th>营业时间 / 状态</th>
                <th>收款码</th>
                <th>菜品数</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              ${state.vendors.map((v) => `
                <tr>
                  <td><code>merchant_${esc(v.id.slice(0, 10))}…</code></td>
                  <td><strong>${esc(v.name?.zh || v.name?.ms || '')}</strong></td>
                  <td>${esc(v.ownerEmail || '—')}</td>
                  <td>
                    ${v.isOpenManual !== false
                      ? `<span class="tag mode-cod">营业中 (${esc(v.openTime)}-${esc(v.closeTime)})</span>`
                      : `<span class="tag cutoff-closed">已打烊 (${esc(v.openTime)}-${esc(v.closeTime)})</span>`
                    }
                  </td>
                  <td>${v.qrCodeDataUrl ? '✅ 已上传' : '⚠️ 未上传'}</td>
                  <td>${(v.dishVault || []).length} 道</td>
                  <td style="display:flex; gap:0.4rem;">
                    <button class="btn-secondary btn-sm" data-action="admin-toggle-store" data-vendor-id="${esc(v.id)}">
                      ${v.isOpenManual !== false ? '强制打烊' : '恢复营业'}
                    </button>
                    <button class="btn-danger-outline btn-sm" data-action="admin-delete-vendor" data-vendor-id="${esc(v.id)}">
                      删除店铺
                    </button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `}
    </section>

    <!-- Section 2: Student Account Documents + UniMAP Pauh Putra Delivery Spots -->
    <div class="merchant-two-col">
      <section class="section-card">
        <div class="section-head">
          <h2>🎓 学生账户文件列表（unibite_hub/student_&lt;GoogleUID&gt;）</h2>
        </div>
        ${state.users.length === 0 ? `
          <p class="section-sub">目前暂无学生注册记录。学生在首页登录 Google 账号后会自动在此生成独立学生文件。</p>
        ` : `
          <div style="overflow-x:auto;">
            <table class="data-table">
              <thead>
                <tr>
                  <th>学生姓名</th>
                  <th>Google 邮箱</th>
                  <th>电话</th>
                  <th>累计下单</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                ${state.users.map((u) => `
                  <tr>
                    <td><strong>${esc(u.name)}</strong></td>
                    <td>${esc(u.email || '—')}</td>
                    <td>${esc(u.phone || '—')}</td>
                    <td>${(u.orderHistoryIds || []).length} 单</td>
                    <td>
                      <button
                        class="${u.blocked ? 'btn-primary' : 'btn-danger-outline'} btn-sm"
                        data-action="admin-toggle-block-user"
                        data-uid="${esc(u.uid)}"
                      >
                        ${u.blocked ? '解除停用' : '停用账号'}
                      </button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        `}
      </section>

      <!-- UniMAP Pauh Putra Campus Delivery Points Management -->
      <section class="section-card">
        <div class="section-head">
          <h2>📍 UniMAP Pauh Putra 校区送达地点管理（${spots.length} 个点）</h2>
        </div>
        <div style="margin-bottom:0.95rem;">
          ${spots.map((s) => `
            <div class="vault-item">
              <div>
                <div style="font-weight:700; font-size:0.88rem;">${esc(s.name.ms)}</div>
                <div style="font-size:0.76rem; color:#64748b;">${esc(s.name.zh)} · (${s.lat}, ${s.lng})</div>
              </div>
              ${spots.length > 1 ? `
                <button class="btn-danger-outline btn-sm" data-action="admin-remove-spot" data-spot-id="${esc(s.id)}">移除</button>
              ` : ''}
            </div>
          `).join('')}
        </div>

        <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:10px; padding:0.85rem;">
          <div style="font-weight:800; font-size:0.88rem; margin-bottom:0.5rem;">➕ 新增 UniMAP Pauh / 周边学生送达点</div>
          <div class="form-group" style="margin-top:0;">
            <label>马来文/通用地点名称（向学生默认展示）</label>
            <input id="new-spot-ms" type="text" class="form-control" placeholder="例如：Taman Pauh Jaya的学生宿舍区" />
          </div>
          <div class="form-group">
            <label>中文备注名称</label>
            <input id="new-spot-zh" type="text" class="form-control" placeholder="例如：Pauh Jaya 校外学生住宅区" />
          </div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:0.5rem;">
            <div class="form-group">
              <label>纬度 (Lat)</label>
              <input id="new-spot-lat" type="number" step="0.0001" class="form-control" value="6.4565" />
            </div>
            <div class="form-group">
              <label>经度 (Lng)</label>
              <input id="new-spot-lng" type="number" step="0.0001" class="form-control" value="100.3515" />
            </div>
          </div>
          <button class="btn-primary btn-block" style="margin-top:0.75rem;" data-action="admin-add-spot">
            + 添加送达点至云端
          </button>
        </div>
      </section>
    </div>
  `;
}
