# UniBite UniMAP · 玻璃市大学 Pauh Putra 校区专属外卖点餐与配送平台

专为 **玻璃市大学（Universiti Malaysia Perlis - UniMAP Kampus Pauh Putra）** 学生与校园周边商家打造的无假数据正式版点餐平台，直连你的 Google Cloud Firebase（项目：`order-1314`）。

## 🌐 四端独立网址与权限架构

1. **学生点餐端 (`/index.html`)** — 默认语言：**马来文 (`Bahasa Melayu`)**（可随时切换 `中文` / `English`）
   - 必须使用 **Google 账号登录** 并保存联系电话后方可下单；
   - **未营业/已过截单的店铺自动变黑变灰且禁止点击**，并清晰展示营业时间与商家当日延迟开档通知；
   - **结账直接弹出商家收款 QR Code**：学生当场扫码转账并上传付款截图（或填写收据尾号），杜绝跑单，无需信任分；
   - **合理化骑手定位展示**：食物处于「已准备好，等待同批配送」时不提前暴露骑手位置，只有骑手真正出发进入 **「配送中」** 时才在真实街道地图（OpenStreetMap）显示实时位置。

2. **商家管理端 (`/merchant.html`)** — 默认语言：**马来文 (`Bahasa Melayu`)**（可切换 `中文` / `English`）
   - **1 个 Google 账号唯一永久绑定 1 家店面**；
   - 支持自由设置 **每日开档/收档时间**、**营业开关**、**当日延迟/临时通知** 与 **上传 DuitNow / TNG 收款 QR Code**；
   - 内置 **📷 拍照/上传纸质菜单照片 OCR 自动识别导入** 与批量文字识别，无需逐个手打菜单；保留 **历史放菜记忆库**。

3. **外送员专属免登配送端 (`/rider.html?m=...&token=...`)** — 解决外送员无需登录商家 Google 账号的问题！
   - 商家在后台一键复制专属配送链接发给外送员（随时可重置作废旧链接）；
   - 自动按 **UniMAP Pauh Putra 送达地点分组**，提醒同一宿舍是否还有正在煮的顺路订单，支持 **同地点一键合并拼单出发** 并共享手机真实 GPS！

4. **创始人管理总控后台 (`/admin.html`)** — **纯中文界面**（默认主密码：`9999`）
   - 专属于玻璃市大学 UniMAP Pauh Putra 校区，实时查看并管理所有商家账户文件、学生账户文件与校区送达点。

## ☁️ 云端数据存储位置说明（Google Cloud Firestore: `order-1314`）

所有数据实时存储在你的 Firebase 项目 **`order-1314`** ➔ **Firestore Database** ➔ **`unibite_hub`** 集合下，采用 **「每一个账户独立一个文件（Document）」** 的清晰结构：
- `unibite_hub/merchant_<GoogleUID>`：该商家账号的完整独立文件（含店名、营业时间、收款二维码图片、外送员通行码及全部菜单）
- `unibite_hub/student_<GoogleUID>`：该学生账号的完整独立文件（含姓名、邮箱、电话、默认宿舍及个人历史订单号）
- `unibite_hub/order_<订单号>`：每笔实时订单与骑手 GPS 定位数据
- `unibite_hub/config_unimap`：UniMAP Pauh Putra 校区送达点与平台配置
