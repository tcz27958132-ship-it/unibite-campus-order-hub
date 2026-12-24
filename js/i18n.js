// Complete 100% Trilingual Localization Dictionary: Chinese (zh), English (en), Bahasa Melayu (ms)
// Every single UI label, status, toast, placeholder, button, and badge is strictly localized with zero leftover mixed-language text.

export const SUPPORTED_LANGS = ['zh', 'en', 'ms'];

export const I18N = {
  zh: {
    pageTitle: '校园食刻 · 大学外卖订单呼叫中心',
    brandName: '校园食刻',
    brandSubtitle: '大学外卖群与货到付款一站式呼叫中心',
    cloudBadgeLive: '谷歌云实时同步已就绪',
    cloudBadgeSandbox: '云端实时同步模式（可接入谷歌云）',
    cloudConfigBtn: '云端设置',

    // Role navigation
    roleStudent: '学生点餐',
    roleMerchant: '商家后台',
    roleRider: '外卖员端',
    roleAdmin: '呼叫总控',
    roleSwitchHint: '切换视角体验完整闭环（支持多标签页实时同步）：',

    // Auth & Phone verification
    authGoogleLogin: '谷歌账号登录',
    authGuestMode: '游客浏览中',
    authSwitchAccount: '账号与防跑单绑定',
    authLoggedGoogle: '已登录谷歌账号',
    authPhoneBound: '已绑手机',
    authPhoneUnbound: '未绑手机',
    authTrustScore: '信用分',
    authModalTitle: '账号登录与学生防跑单认证',
    authModalDesc: '为保护商家免受恶意跑单损失：游客可自由浏览菜单，下单前需登录账号并验证学生手机号码。每个谷歌账号拥有独立的个人资料、常用宿舍与订单记录分区。',
    authSignInGoogleBtn: '使用谷歌账号一键登录',
    authContinueGuestBtn: '以游客身份继续浏览',
    authLogoutBtn: '退出当前账号',
    authAccountUidLabel: '个人云端数据分区编号',
    authStudentNameLabel: '学生姓名 / 称呼',
    authStudentNamePlaceholder: '请输入你的姓名（例如：陈同学）',
    authPhoneLabel: '绑定学生手机号码（防跑单必填）',
    authPhonePlaceholder: '例如：012-3456789',
    authDefaultSpotLabel: '默认宿舍 / 校园收餐地点',
    authOtpLabel: '短信验证码（演示可直接填 8888）',
    authOtpPlaceholder: '输入 4 位验证码：8888',
    authSendOtpBtn: '获取验证码',
    authSaveProfileBtn: '保存并完成手机绑定',
    authOtpSentToast: '演示验证码已发送：请输入 8888 完成绑定',
    authBindSuccessToast: '账号与手机号码绑定成功！已开通货到付款下单权限。',
    authInvalidPhoneToast: '请输入有效的手机号码（至少 8 位数字）与姓名。',
    authInvalidOtpToast: '验证码不正确，演示环境请输入 8888。',
    authBlockedWarning: '该手机号因多次跑单已被暂停货到付款权限，请联系呼叫中心管理员。',

    // Student View - Hero & Best Sellers
    studentHeroTitle: '告别繁琐群接龙，全校美食一键直达宿舍',
    studentHeroDesc: '聚合校园各大每日配菜群与货到付款档口 · 实时查看厨房进度与外卖员位置 · 送达打卡后再付款更安心',
    bestSellerTitle: '全校大学生最常点 · 畅销热榜',
    bestSellerSubtitle: '根据全校真实订单实时统计，不知道吃什么看这里',
    soldCountText: '已售 {count} 份',
    rankBadgeText: '热销第 {rank} 名',
    accountTypeGoogle: '谷歌账号',
    accountTypeGuest: '游客账号',
    fromVendorText: '来自：{vendor}',
    addToCartBtn: '加入餐篮',
    addedToast: '已加入餐篮：{dish}',

    // Vendor Filters & Cards
    vendorSectionTitle: '入驻外卖群与货到付款商家',
    filterAll: '全部商家',
    filterDailyCutoff: '每日换菜（定时截单）',
    filterCodRegular: '常驻货到付款（免截单）',
    badgeDailyMode: '每日配菜 · 定时截单',
    badgeCodMode: '常驻菜单 · 随时货到付款',
    badgeHalal: '清真认证',
    badgeNonHalal: '非清真',
    badgeTopDish: '畅销招牌',
    cutoffLabel: '今日截单时间',
    cutoffRemaining: '距截单还剩 {time}',
    cutoffClosed: '今日已截单（明日再约）',
    noCutoffNeeded: '无需截单 · 接单即做 / 固定时段专送',
    deliveryScheduleLabel: '配送安排',
    minOrderLabel: '配送费',
    freeDelivery: '校内免配送费',
    selectVendorBtn: '查看今日菜单',
    currentlyViewing: '当前浏览中',
    menuTodayHeader: '今日供应菜单',
    menuDishCount: '共 {count} 道菜品在线',
    menuClosedNotice: '该商家今日已过截单时间，暂时无法下单，请选择其他货到付款商家。',

    // Cart & Checkout
    cartTitle: '我的点餐篮',
    cartEmpty: '餐篮还是空的，快从左侧菜单或畅销榜挑选美食吧！',
    cartVendorNotice: '当前餐篮商家：{vendor}',
    cartClearBtn: '清空',
    cartPickupSpotLabel: '选择校园配送地点（骑手将导航至此）',
    cartPaymentMethodLabel: '送达后付款方式',
    payMethodCodCash: '现金货到付款（骑手打卡送达后当面付现）',
    payMethodQrWallet: '电子钱包扫码（骑手打卡送达后扫码转账）',
    cartNoteLabel: '口味备注',
    cartNotePlaceholder: '例如：少饭、加辣、不要葱、到了请打给我',
    cartSubtotalLabel: '餐品小计',
    cartDeliveryFeeLabel: '校园配送费',
    cartTotalLabel: '应付总额',
    cartPhoneGuardWarn: '提示：提交货到付款订单前需绑定手机号码以防跑单',
    cartSubmitBtn: '立即提交订单',
    cartBindAndOrderBtn: '先绑定手机号并下单',
    cartSwitchVendorConfirm: '餐篮中已有其他商家的菜品，是否清空并切换为新商家的菜品？',
    orderSuccessToast: '下单成功！商家呼叫看板已实时收到你的订单。',

    // Active Orders & Grab-style Live Tracking
    myOrdersTitle: '我的外卖实时追踪',
    myOrdersEmpty: '暂无进行中或历史订单，下一单试试实时地图追踪吧！',
    orderIdLabel: '订单号',
    orderPinLabel: '防冒领取餐码',
    orderTimeLabel: '下单时间',
    orderSpotLabel: '送达地点',
    orderPayMethodTag: '付款方式',

    // 5+1 Strict Status Machine
    statusPending: '待商家接单',
    statusPreparing: '准备中',
    statusReadyPickup: '已准备好，等待配送',
    statusDelivering: '配送中（实时显示驾驶员位置）',
    statusDeliveredUnpaid: '已送达（骑手已打卡，请付款）',
    statusCompleted: '已付款完结',

    step1Short: '已下单',
    step2Short: '准备中',
    step3Short: '待配送',
    step4Short: '配送中',
    step5Short: '打卡送达',
    step6Short: '已付款',

    statusBannerPending: '订单已发往商家呼叫台，等待厨房确认接单…',
    statusBannerPreparing: '厨房正在为你现做餐品，请耐心稍候…',
    statusBannerReady: '餐品已打包完毕！正在等待外卖员取餐出发…',
    statusBannerDelivering: '外卖员正在火速赶往你的配送点，可在下方地图查看实时位置！',
    statusBannerDelivered: '外卖员已到达并完成送达打卡证明！核对餐品无误后请点击下方按钮付款。',
    statusBannerCompleted: '本次订单已收款完结，祝你用餐愉快！',

    // Payment Lock / Unlock
    paymentLockedHint: '安全保障：需等待外卖员送达并完成「打卡证明」后，此处才会解锁付款按钮。',
    riderProofCardTitle: '外卖员送达打卡证明',
    riderProofTime: '打卡时间',
    riderProofNote: '现场证明备注',
    studentPayNowBtn: '我已核对餐品并完成付款',
    studentPaidWaitingRider: '已提交付款确认，等待外卖员/商家核销收款…',
    studentPaidToast: '已标记付款！等待外卖员最终确认收款。',

    // Campus GPS Map labels
    mapHeaderTitle: '校园配送实时卫星矢量地图',
    mapLegendVendor: '商家出餐点',
    mapLegendRider: '驾驶员实时位置',
    mapLegendDest: '学生收餐点',
    mapDistanceEta: '距你约 {meters} 米 · 预计 {mins} 分钟送达',
    mapArrivedText: '驾驶员已抵达目的地楼下！',
    mapLastPing: '位置更新于 {sec} 秒前',
    mapRiderNameLabel: '配送员',

    // Merchant Portal
    merchantSelectLabel: '当前管理的入驻商家后台：',
    merchantStatsOrders: '今日总单数',
    merchantStatsRevenue: '今日营业额',
    merchantStatsTopDish: '本店畅销冠军',
    merchantStatsPendingPrep: '待处理订单',
    merchantShareWaBtn: '生成今日菜单群通知文案',
    merchantModeCardTitle: '营业模式与截单时间设置',
    merchantModeSelectLabel: '配送与截单模式',
    merchantModeOptionCutoff: '每日更换配菜模式（显示截单时间与倒计时）',
    merchantModeOptionCod: '固定货到付款模式（无需截单时间，全天或固定时段接单）',
    merchantCutoffInputLabel: '每日截单时间',
    merchantScheduleInputLabel: '预计配送时段说明',
    merchantSaveSettingsBtn: '保存店铺设置',
    merchantSettingsSavedToast: '店铺营业模式与截单设置已实时同步更新！',

    // Merchant Live Orders & Kitchen Tally
    merchantLiveOrdersTitle: '实时订单呼叫看板',
    merchantTallyTitle: '厨房待做菜品自动汇总（免人工数群消息）',
    merchantTallyEmpty: '当前没有待制作的菜品汇总',
    merchantNoOrders: '暂无订单，学生下单后将在此处秒级弹出提醒。',
    merchantCustomerInfo: '学生：{name}（手机：{phone} · 信用 {trust}）',
    merchantActionAcceptPrep: '接单并开始准备',
    merchantActionMarkReady: '已准备好，等待配送',
    merchantActionConfirmCash: '确认已收到学生货款（完结订单）',
    merchantWaitingRiderHint: '等待外卖员取餐配送中…',
    merchantDeliveringHint: '外卖员配送途中（进度 {pct}%）…',
    merchantWaitingStudentPay: '外卖员已打卡送达，等待学生付款或直接确认收现金',

    // Merchant Smart Daily Menu & Saved Dish History Vault
    merchantMenuMgrTitle: '今日菜单更新与「历史放菜记忆库」',
    merchantMenuMgrDesc: '专为每日换菜商家设计：在输入框打字会自动跳出以前做过的放菜；也可以直接在右侧「历史放菜记忆库」一键勾选上架，无需重复输入！',
    merchantQuickAddTitle: '添加今日放菜（输入即自动联想历史菜品）',
    merchantDishInputLabel: '菜品名称（点击或输入关键字自动跳出以前做过的菜）',
    merchantDishInputPlaceholder: '试着输入：鸡、咖喱、豆腐、椰浆饭… 或直接点击查看历史记录',
    merchantAutocompleteHeader: '匹配到你以前做过的历史放菜（点击一键填入）：',
    merchantDishNameEnLabel: '英文菜名（供英文界面显示）',
    merchantDishNameEnPlaceholder: '例如：Kung Pao Chicken Rice',
    merchantDishNameMsLabel: '马来文菜名（供马来文界面显示）',
    merchantDishNameMsPlaceholder: '例如：Nasi Ayam Kung Pao',
    merchantDishPriceLabel: '单价（令吉）',
    merchantDishDescLabel: '配菜简介',
    merchantDishDescPlaceholder: '例如：附荷包蛋与时蔬',
    merchantAddDishSubmitBtn: '上架到今日菜单（并自动存入历史库）',
    merchantTodayActiveTitle: '今日正在售卖的菜单',
    merchantRemoveFromTodayBtn: '从今日下架（保留在历史库）',
    merchantVaultTitle: '已保留的历史放菜记忆库（点击一键重新上架）',
    merchantVaultSubtitle: '以前做过的菜都会永久保存在这里，下次再煮同一道菜只需点一下！',
    merchantVaultOnMenuTag: '今日已上架',
    merchantVaultRestoreBtn: '一键加入今日菜单',
    merchantDishRestoredToast: '已从历史放菜库一键恢复上架：{dish}',
    merchantDishRemovedToast: '已从今日菜单下架（仍保存在右侧历史放菜库中）：{dish}',
    merchantDishCreatedToast: '新菜品已上架今日菜单，并永久存入历史放菜记忆库！',
    merchantDishValidationWarn: '请填写完整的菜品名称与有效价格。',
    merchantBestSellerChartTitle: '本店畅销菜品数据排行（帮助备料决策）',

    // WhatsApp Share Modal
    waModalTitle: '一键复制到原本的外卖群（零门槛引流）',
    waModalDesc: '将下方自动排版的今日菜单与直达链接发进原本的群聊，学生点开即可直接看图下单，无需再接龙刷屏！',
    waCopyBtn: '一键复制群公告文案',
    waCopiedToast: '群通知文案已复制！可直接粘贴发送至外卖群。',

    // Rider Portal
    riderHeaderTitle: '外卖员配送导航与送达打卡端',
    riderHeaderDesc: '取餐后开启实时位置共享，让学生清楚看到外卖到哪了；送达后必须完成打卡证明，系统才会开启学生付款通道。',
    riderReadyQueueTitle: '待取餐配送订单（厨房已准备好）',
    riderActiveQueueTitle: '正在配送与待收款核销订单',
    riderEmptyReady: '目前没有等待取餐的订单。',
    riderEmptyActive: '目前没有正在配送中的订单。',
    riderStartDeliveryBtn: '取餐出发 · 开启实时位置展示',
    riderSimControlsTitle: '驾驶员位置移动控制台（实时同步至学生端地图）',
    riderAdvance25Btn: '向前推进一段路程',
    riderJumpMidwayBtn: '途经校园中心地标',
    riderJumpArrivedBtn: '立即抵达学生宿舍楼下',
    riderRealGpsBtn: '读取设备真实定位',
    riderGpsUpdatedToast: '已更新驾驶员实时位置，学生端地图已同步刷新！',
    riderCheckinBoxTitle: '送达打卡证明（完成后解锁学生付款）',
    riderProofSelectLabel: '选择送达打卡凭证类型',
    riderProofOptHandover: '已抵达指定楼栋当面核对取餐码交接',
    riderProofOptDesk: '已放置于宿舍大厅外卖架并电话通知学生',
    riderProofOptGuard: '已送达保安亭指定取餐点并拍照留档',
    riderProofNotePlaceholder: '补充打卡说明（例如：已放在一号桌保温箱）',
    riderCheckinSubmitBtn: '确认送达打卡（通知学生并开启付款）',
    riderCheckinSuccessToast: '送达打卡成功！学生端已收到送达证明并解锁付款按钮。',
    riderConfirmCashReceivedBtn: '确认已收到货款 · 完结此单',
    riderOrderCompletedToast: '收款核销完成！订单已圆满结束。',

    // Admin / Call Center Overview
    adminHeaderTitle: '校园外卖订单呼叫中心 · 创始人总控台',
    adminHeaderDesc: '全局监控所有入驻外卖群实时订单、全校骑手位置分布、防跑单手机信用库，以及你作为平台创始人的副业收益测算。',
    adminKpiTotalOrders: '全平台累计订单',
    adminKpiActiveDeliveries: '配送中活跃订单',
    adminKpiGrossVolume: '平台交易总额',
    adminKpiFounderIncome: '预计平台服务费收入（每单 0.50 令吉）',
    adminGlobalRankingTitle: '全校畅销菜品大数据总榜（商家与学生双向可见）',
    adminTrustRegistryTitle: '学生手机绑定与防跑单风控名册',
    adminColStudent: '学生姓名',
    adminColPhone: '绑定手机号',
    adminColAccountType: '登录方式',
    adminColTrust: '信用分',
    adminColAction: '风控操作',
    adminFlagNoShowBtn: '标记跑单冻结',
    adminUnflagBtn: '解除冻结',
    adminResetDemoBtn: '重置演示数据',
    adminResetDoneToast: '已恢复初始完整演示数据！',

    // Cloud Config Modal
    cloudModalTitle: '谷歌云数据库连接配置',
    cloudModalDesc: '平台已内置完整的谷歌云认证与实时数据库接口。当前默认运行在零配置多标签页实时同步模式；粘贴你的谷歌云项目配置后即可一键切换至真实云端储存。',
    cloudJsonLabel: '谷歌云项目配置参数',
    cloudSaveBtn: '保存并连接谷歌云',
    cloudClearBtn: '切回本地多标签实时同步模式',
    cloudSavedToast: '云端配置已更新！',
    cloudInvalidFormatToast: '配置格式有误，请检查括号与引号是否完整。',
    langGroupAria: '语言切换',
    closeBtn: '关闭',
    currencyFormat: '{amount} 令吉'
  },

  en: {
    pageTitle: 'UniBite · Campus Food Order Call Center',
    brandName: 'UniBite Hub',
    brandSubtitle: 'All-in-One Campus WhatsApp Group & Cash-on-Delivery Order Call Center',
    cloudBadgeLive: 'Google Cloud Live Sync Connected',
    cloudBadgeSandbox: 'Real-Time Cloud Sync Mode (Google Cloud Ready)',
    cloudConfigBtn: 'Cloud Setup',

    // Role navigation
    roleStudent: 'Student Order',
    roleMerchant: 'Merchant Hub',
    roleRider: 'Rider App',
    roleAdmin: 'Call Center',
    roleSwitchHint: 'Switch roles to test the full workflow (real-time sync across tabs):',

    // Auth & Phone verification
    authGoogleLogin: 'Google Sign-In',
    authGuestMode: 'Browsing as Guest',
    authSwitchAccount: 'Account & Phone Verification',
    authLoggedGoogle: 'Signed in with Google',
    authPhoneBound: 'Phone Verified',
    authPhoneUnbound: 'Phone Unverified',
    authTrustScore: 'Trust Score',
    authModalTitle: 'Account Sign-In & Anti-No-Show Phone Verification',
    authModalDesc: 'To protect campus vendors against ghost orders: guests can browse freely, while placing Cash-on-Delivery orders requires signing in and verifying your student phone number. Each Google account gets its own profile, hostel address, and order partition.',
    authSignInGoogleBtn: 'Sign In with Google Account',
    authContinueGuestBtn: 'Continue Browsing as Guest',
    authLogoutBtn: 'Sign Out',
    authAccountUidLabel: 'Personal Cloud Partition ID',
    authStudentNameLabel: 'Student Full Name',
    authStudentNamePlaceholder: 'Enter your name (e.g. Jason Tan)',
    authPhoneLabel: 'Student Mobile Number (Required against ghost orders)',
    authPhonePlaceholder: 'e.g. 012-3456789',
    authDefaultSpotLabel: 'Default Hostel / Campus Drop-off Point',
    authOtpLabel: 'SMS Verification Code (Enter 8888 for demo)',
    authOtpPlaceholder: 'Enter 4-digit code: 8888',
    authSendOtpBtn: 'Send Code',
    authSaveProfileBtn: 'Verify & Save Phone Binding',
    authOtpSentToast: 'Demo verification code sent: enter 8888 to verify.',
    authBindSuccessToast: 'Google account and phone number verified! Cash-on-Delivery ordering enabled.',
    authInvalidPhoneToast: 'Please enter your name and a valid mobile number (at least 8 digits).',
    authInvalidOtpToast: 'Invalid verification code. Please enter 8888 for the demo.',
    authBlockedWarning: 'This phone number is suspended due to previous no-show orders. Please contact Call Center support.',

    // Student View - Hero & Best Sellers
    studentHeroTitle: 'Skip Messy Group Chats — Order From Every Campus Vendor in One Place',
    studentHeroDesc: 'Unifying campus daily-menu groups & Cash-on-Delivery food stalls · Track live kitchen status & rider GPS location · Pay only after rider delivery check-in',
    bestSellerTitle: 'Campus Most-Ordered · Best-Seller Chart',
    bestSellerSubtitle: 'Live ranking of what students order most across campus — easy picks every day',
    soldCountText: '{count} ordered',
    rankBadgeText: 'Top #{rank}',
    accountTypeGoogle: 'Google Account',
    accountTypeGuest: 'Guest Account',
    fromVendorText: 'By: {vendor}',
    addToCartBtn: 'Add to Basket',
    addedToast: 'Added to basket: {dish}',

    // Vendor Filters & Cards
    vendorSectionTitle: 'Campus Food Groups & Cash-on-Delivery Vendors',
    filterAll: 'All Vendors',
    filterDailyCutoff: 'Daily Rotating Menu (Cutoff Time)',
    filterCodRegular: 'All-Day Cash on Delivery (No Cutoff)',
    badgeDailyMode: 'Daily Menu · Cutoff Schedule',
    badgeCodMode: 'Regular Menu · Cash on Delivery',
    badgeHalal: 'Halal Certified',
    badgeNonHalal: 'Non-Halal',
    badgeTopDish: 'Best Seller',
    cutoffLabel: 'Order Cutoff Time',
    cutoffRemaining: '{time} left before cutoff',
    cutoffClosed: 'Cutoff Passed for Today',
    noCutoffNeeded: 'No Cutoff Needed · Fixed/On-Demand Delivery',
    deliveryScheduleLabel: 'Delivery Window',
    minOrderLabel: 'Delivery Fee',
    freeDelivery: 'Free Campus Delivery',
    selectVendorBtn: 'View Today Menu',
    currentlyViewing: 'Viewing Menu',
    menuTodayHeader: 'Today Available Menu',
    menuDishCount: '{count} dishes available now',
    menuClosedNotice: 'Today cutoff time has passed for this vendor. Please order from an all-day Cash-on-Delivery vendor.',

    // Cart & Checkout
    cartTitle: 'My Order Basket',
    cartEmpty: 'Your basket is empty. Pick a dish from the menu or the Campus Best-Sellers chart!',
    cartVendorNotice: 'Ordering from: {vendor}',
    cartClearBtn: 'Clear',
    cartPickupSpotLabel: 'Campus Drop-off Location (Rider GPS Target)',
    cartPaymentMethodLabel: 'Payment Method Upon Arrival',
    payMethodCodCash: 'Cash on Delivery (Pay cash after rider check-in)',
    payMethodQrWallet: 'QR e-Wallet Transfer (Scan after rider check-in)',
    cartNoteLabel: 'Special Instructions',
    cartNotePlaceholder: 'e.g. Less rice, extra spicy, call upon arrival',
    cartSubtotalLabel: 'Items Subtotal',
    cartDeliveryFeeLabel: 'Campus Delivery',
    cartTotalLabel: 'Total Payable',
    cartPhoneGuardWarn: 'Note: Verified phone number required before placing Cash-on-Delivery orders',
    cartSubmitBtn: 'Place Order Now',
    cartBindAndOrderBtn: 'Verify Phone & Place Order',
    cartSwitchVendorConfirm: 'Your basket contains items from another vendor. Clear basket and switch to this vendor?',
    orderSuccessToast: 'Order placed! Sent instantaneously to the merchant live call board.',

    // Active Orders & Grab-style Live Tracking
    myOrdersTitle: 'My Live Order & Rider Tracker',
    myOrdersEmpty: 'No orders yet — place an order to test live Grab-style status & rider GPS tracking!',
    orderIdLabel: 'Order ID',
    orderPinLabel: 'Pickup PIN',
    orderTimeLabel: 'Ordered At',
    orderSpotLabel: 'Drop-off Point',
    orderPayMethodTag: 'Payment',

    // 5+1 Strict Status Machine
    statusPending: 'Awaiting Merchant Confirmation',
    statusPreparing: 'Preparing in Kitchen',
    statusReadyPickup: 'Ready, Waiting for Delivery',
    statusDelivering: 'Out for Delivery (Live Driver Location)',
    statusDeliveredUnpaid: 'Delivered (Rider Checked In — Ready to Pay)',
    statusCompleted: 'Paid & Completed',

    step1Short: 'Placed',
    step2Short: 'Preparing',
    step3Short: 'Ready',
    step4Short: 'On the Way',
    step5Short: 'Checked In',
    step6Short: 'Paid',

    statusBannerPending: 'Order transmitted to merchant board — awaiting kitchen confirmation…',
    statusBannerPreparing: 'Your meal is currently being prepared fresh in the kitchen…',
    statusBannerReady: 'Your food is packed and ready! Waiting for the rider to pick up…',
    statusBannerDelivering: 'Your rider is on the way! Track the live driver position on the campus map below.',
    statusBannerDelivered: 'Rider has arrived and submitted proof of delivery check-in! Please settle your payment below.',
    statusBannerCompleted: 'Payment verified and order completed. Enjoy your meal!',

    // Payment Lock / Unlock
    paymentLockedHint: 'Protected Checkout: The payment button unlocks only after the rider arrives and completes delivery check-in proof.',
    riderProofCardTitle: 'Rider Proof of Delivery Check-In',
    riderProofTime: 'Checked In At',
    riderProofNote: 'Delivery Proof Note',
    studentPayNowBtn: 'I Have Received Food & Completed Payment',
    studentPaidWaitingRider: 'Payment marked by student — awaiting rider/merchant final confirmation…',
    studentPaidToast: 'Payment submitted! Waiting for rider/merchant final receipt confirmation.',

    // Campus GPS Map labels
    mapHeaderTitle: 'Live Campus Delivery GPS Map',
    mapLegendVendor: 'Vendor Kitchen',
    mapLegendRider: 'Live Driver Position',
    mapLegendDest: 'Student Drop-off',
    mapDistanceEta: '~{meters}m away · Est. arrival in {mins} min',
    mapArrivedText: 'Driver has arrived at your building drop-off point!',
    mapLastPing: 'GPS updated {sec}s ago',
    mapRiderNameLabel: 'Driver',

    // Merchant Portal
    merchantSelectLabel: 'Managing Campus Vendor Store:',
    merchantStatsOrders: 'Orders Today',
    merchantStatsRevenue: 'Revenue Today',
    merchantStatsTopDish: 'Store Best-Seller',
    merchantStatsPendingPrep: 'Active Queue',
    merchantShareWaBtn: 'Generate Group Menu Post',
    merchantModeCardTitle: 'Delivery Mode & Cutoff Schedule Settings',
    merchantModeSelectLabel: 'Operating & Cutoff Mode',
    merchantModeOptionCutoff: 'Daily Rotating Menu (Show cutoff timer & countdown)',
    merchantModeOptionCod: 'Fixed Cash-on-Delivery Mode (No cutoff needed, fixed/all-day delivery)',
    merchantCutoffInputLabel: 'Daily Cutoff Time',
    merchantScheduleInputLabel: 'Delivery Schedule Notice',
    merchantSaveSettingsBtn: 'Save Store Settings',
    merchantSettingsSavedToast: 'Store mode and cutoff schedule updated live!',

    // Merchant Live Orders & Kitchen Tally
    merchantLiveOrdersTitle: 'Live Incoming Order Call Board',
    merchantTallyTitle: 'Auto Kitchen Dish Tally (No Manual Chat Counting)',
    merchantTallyEmpty: 'No pending kitchen items to tally right now',
    merchantNoOrders: 'No orders yet. Incoming student orders appear here instantaneously.',
    merchantCustomerInfo: 'Student: {name} (Phone: {phone} · Trust {trust})',
    merchantActionAcceptPrep: 'Accept & Start Preparing',
    merchantActionMarkReady: 'Mark Ready, Waiting for Delivery',
    merchantActionConfirmCash: 'Confirm Payment Received (Close Order)',
    merchantWaitingRiderHint: 'Ready & waiting for rider pickup…',
    merchantDeliveringHint: 'Rider out for delivery ({pct}% along route)…',
    merchantWaitingStudentPay: 'Rider checked in at destination — awaiting payment confirmation',

    // Merchant Smart Daily Menu & Saved Dish History Vault
    merchantMenuMgrTitle: 'Today Menu Builder & Saved Dish History Vault',
    merchantMenuMgrDesc: 'Built for daily-changing menus: start typing below to auto-suggest dishes you cooked before, or restore any saved dish with one click from your Saved Dish Vault!',
    merchantQuickAddTitle: 'Add Dish to Today Menu (With Past-Dish Autocomplete)',
    merchantDishInputLabel: 'Dish Name (Click or type keywords to pop up previously cooked dishes)',
    merchantDishInputPlaceholder: 'Try typing: Chicken, Curry, Tofu, Coconut… or click to view past dishes',
    merchantAutocompleteHeader: 'Matched from your Saved Dish History (Click to auto-fill):',
    merchantDishNameEnLabel: 'Chinese Dish Name (For Chinese UI)',
    merchantDishNameEnPlaceholder: 'e.g. 宫保鸡丁饭',
    merchantDishNameMsLabel: 'Malay Dish Name (For Malay UI)',
    merchantDishNameMsPlaceholder: 'e.g. Nasi Ayam Kung Pao',
    merchantDishPriceLabel: 'Price (RM)',
    merchantDishDescLabel: 'Short Description',
    merchantDishDescPlaceholder: 'e.g. Served with fried egg & greens',
    merchantAddDishSubmitBtn: 'Publish to Today Menu (& Save to Vault)',
    merchantTodayActiveTitle: 'Active Dishes on Today Menu',
    merchantRemoveFromTodayBtn: 'Remove from Today (Keep in Vault)',
    merchantVaultTitle: 'Saved Dish History Vault (One-Click Re-Activate)',
    merchantVaultSubtitle: 'Every dish you ever cooked stays visible here — re-activate anytime without re-typing!',
    merchantVaultOnMenuTag: 'Active Today',
    merchantVaultRestoreBtn: 'Add to Today Menu',
    merchantDishRestoredToast: 'Restored from Saved Dish Vault to today menu: {dish}',
    merchantDishRemovedToast: 'Removed from today menu (safely kept in your Saved Dish Vault): {dish}',
    merchantDishCreatedToast: 'New dish published to today menu and saved permanently to your History Vault!',
    merchantDishValidationWarn: 'Please enter a dish name and a valid price.',
    merchantBestSellerChartTitle: 'Store Best-Selling Dishes Analytics',

    // WhatsApp Share Modal
    waModalTitle: 'One-Click Post for Your Existing Food Group',
    waModalDesc: 'Copy this formatted today menu & direct order link into your existing group chat so students order cleanly on your web page!',
    waCopyBtn: 'Copy Group Menu Announcement',
    waCopiedToast: 'Announcement copied! Paste it directly into your food group chat.',

    // Rider Portal
    riderHeaderTitle: 'Rider Delivery Navigation & Proof Check-In App',
    riderHeaderDesc: 'Share live route progress so students see exactly where their food is; complete Arrival Check-In at drop-off to unlock student payment.',
    riderReadyQueueTitle: 'Ready for Pickup Queue (Packed by Kitchen)',
    riderActiveQueueTitle: 'Active Deliveries & Payment Settlement',
    riderEmptyReady: 'No packed orders waiting for pickup right now.',
    riderEmptyActive: 'No active deliveries on the road right now.',
    riderStartDeliveryBtn: 'Pick Up & Start Live GPS Delivery',
    riderSimControlsTitle: 'Live Driver GPS Position Controls (Syncs to Student Map)',
    riderAdvance25Btn: 'Advance Rider Along Route',
    riderJumpMidwayBtn: 'Pass Central Campus Landmark',
    riderJumpArrivedBtn: 'Arrive at Student Hostel Drop-off',
    riderRealGpsBtn: 'Use Device Real GPS',
    riderGpsUpdatedToast: 'Driver live position updated on the student map!',
    riderCheckinBoxTitle: 'Proof of Delivery Check-In (Unlocks Student Payment)',
    riderProofSelectLabel: 'Select Proof of Delivery Method',
    riderProofOptHandover: 'Handed over in person after verifying 4-digit Pickup PIN',
    riderProofOptDesk: 'Placed at hostel lobby food shelf & notified student by phone',
    riderProofOptGuard: 'Delivered to guardhouse pickup counter with timestamp log',
    riderProofNotePlaceholder: 'Optional arrival note (e.g. Placed on Shelf B2)',
    riderCheckinSubmitBtn: 'Complete Arrival Check-In (Unlock Payment)',
    riderCheckinSuccessToast: 'Arrival check-in recorded! Student payment button is now unlocked.',
    riderConfirmCashReceivedBtn: 'Confirm Payment Collected · Complete Order',
    riderOrderCompletedToast: 'Payment confirmed and order completed!',

    // Admin / Call Center Overview
    adminHeaderTitle: 'Campus Order Call Center · Founder Master Console',
    adminHeaderDesc: 'Monitor all migrated food groups, live campus deliveries, phone-verified anti-no-show registry, and your platform commission earnings.',
    adminKpiTotalOrders: 'Total Platform Orders',
    adminKpiActiveDeliveries: 'Live Active Orders',
    adminKpiGrossVolume: 'Gross Order Value',
    adminKpiFounderIncome: 'Est. Platform Fee Revenue (RM 0.50 / order)',
    adminGlobalRankingTitle: 'Campus-Wide Best-Seller Food Analytics (Visible to Vendors & Students)',
    adminTrustRegistryTitle: 'Verified Student Phone & Anti-No-Show Registry',
    adminColStudent: 'Student Name',
    adminColPhone: 'Verified Phone',
    adminColAccountType: 'Auth Type',
    adminColTrust: 'Trust Score',
    adminColAction: 'Risk Control',
    adminFlagNoShowBtn: 'Flag No-Show & Freeze',
    adminUnflagBtn: 'Unfreeze Account',
    adminResetDemoBtn: 'Reset Demo Data',
    adminResetDoneToast: 'Demo dataset restored to initial state!',

    // Cloud Config Modal
    cloudModalTitle: 'Google Cloud (Firebase) Connection Settings',
    cloudModalDesc: 'Built with full Google Sign-In & Cloud Firestore real-time listeners. Runs out-of-the-box in zero-config multi-tab cloud sync mode, or paste your Firebase project config JSON below to connect your own Google Cloud database.',
    cloudJsonLabel: 'Firebase Project Configuration (JSON)',
    cloudSaveBtn: 'Save & Connect Google Cloud',
    cloudClearBtn: 'Use Built-In Multi-Tab Real-Time Sync',
    cloudSavedToast: 'Cloud connection settings updated!',
    cloudInvalidFormatToast: 'Invalid configuration format. Please provide valid JSON.',
    langGroupAria: 'Language Switcher',
    closeBtn: 'Close',
    currencyFormat: 'RM {amount}'
  },

  ms: {
    pageTitle: 'UniBite · Pusat Panggilan Pesanan Makanan Kampus',
    brandName: 'UniBite Kampus',
    brandSubtitle: 'Platform Sehenti Pesanan Kumpulan Makanan & Bayar Waktu Terima Universiti',
    cloudBadgeLive: 'Segerak Awan Google Aktif',
    cloudBadgeSandbox: 'Mod Segerak Awan Masa Nyata (Sedia Awan Google)',
    cloudConfigBtn: 'Tetapan Awan',

    // Role navigation
    roleStudent: 'Pesanan Pelajar',
    roleMerchant: 'Panel Peniaga',
    roleRider: 'Penghantar',
    roleAdmin: 'Pusat Kawalan',
    roleSwitchHint: 'Tukar peranan untuk menguji aliran penuh (segerak masa nyata antara tab):',

    // Auth & Phone verification
    authGoogleLogin: 'Log Masuk Google',
    authGuestMode: 'Melayar Sebagai Tetamu',
    authSwitchAccount: 'Akaun & Pengesahan Telefon',
    authLoggedGoogle: 'Log Masuk Akaun Google',
    authPhoneBound: 'Telefon Disahkan',
    authPhoneUnbound: 'Belum Sahkan Telefon',
    authTrustScore: 'Skor Amanah',
    authModalTitle: 'Log Masuk Akaun & Pengesahan Telefon Anti-Pesanan Palsu',
    authModalDesc: 'Bagi melindungi peniaga daripada pesanan palsu (lari pesanan): tetamu boleh melihat menu secara bebas, manakala pesanan Bayar Waktu Terima memerlukan log masuk dan pengesahan nombor telefon pelajar. Setiap akaun Google mempunyai ruang profil, asrama dan rekod pesanan tersendiri.',
    authSignInGoogleBtn: 'Log Masuk Dengan Akaun Google',
    authContinueGuestBtn: 'Teruskan Melayar Sebagai Tetamu',
    authLogoutBtn: 'Log Keluar',
    authAccountUidLabel: 'ID Ruang Data Awan Peribadi',
    authStudentNameLabel: 'Nama Penuh Pelajar',
    authStudentNamePlaceholder: 'Masukkan nama anda (cth: Amirul Hakimi)',
    authPhoneLabel: 'Nombor Telefon Pelajar (Wajib elak pesanan palsu)',
    authPhonePlaceholder: 'cth: 012-3456789',
    authDefaultSpotLabel: 'Lokasi Asrama / Penghantaran Utama',
    authOtpLabel: 'Kod Pengesahan SMS (Masukkan 8888 untuk demo)',
    authOtpPlaceholder: 'Masukkan kod 4 digit: 8888',
    authSendOtpBtn: 'Dapatkan Kod',
    authSaveProfileBtn: 'Sahkan & Simpan Nombor Telefon',
    authOtpSentToast: 'Kod pengesahan demo dihantar: sila masukkan 8888.',
    authBindSuccessToast: 'Akaun dan nombor telefon berjaya disahkan! Pesanan Bayar Waktu Terima telah diaktifkan.',
    authInvalidPhoneToast: 'Sila masukkan nama dan nombor telefon yang sah (sekurang-kurangnya 8 digit).',
    authInvalidOtpToast: 'Kod pengesahan tidak tepat. Sila masukkan 8888 untuk demo.',
    authBlockedWarning: 'Nombor telefon ini digantung kerana rekod tidak mengambil pesanan. Sila hubungi pentadbir Pusat Panggilan.',

    // Student View - Hero & Best Sellers
    studentHeroTitle: 'Tiada Lagi Kekeliruan Kumpulan Mesej — Pesan Semua Makanan Kampus Di Satu Tempat',
    studentHeroDesc: 'Menyatukan semua kumpulan menu harian & gerai Bayar Waktu Terima kampus · Pantau status dapur & lokasi langsung penghantar · Bayar hanya selepas daftar tiba penghantar',
    bestSellerTitle: 'Paling Kerap Dipesan Pelajar · Carta Terlaris Kampus',
    bestSellerSubtitle: 'Kedudukan masa nyata hidangan paling popular di seluruh universiti — mudah pilih setiap hari',
    soldCountText: '{count} terjual',
    rankBadgeText: 'Terlaris #{rank}',
    accountTypeGoogle: 'Akaun Google',
    accountTypeGuest: 'Akaun Tetamu',
    fromVendorText: 'Gerai: {vendor}',
    addToCartBtn: 'Tambah Bakul',
    addedToast: 'Ditambah ke bakul: {dish}',

    // Vendor Filters & Cards
    vendorSectionTitle: 'Senarai Peniaga Kumpulan Makanan & Bayar Waktu Terima',
    filterAll: 'Semua Peniaga',
    filterDailyCutoff: 'Menu Harian Berubah (Masa Tutup)',
    filterCodRegular: 'Bayar Waktu Terima Tetap (Tanpa Masa Tutup)',
    badgeDailyMode: 'Menu Harian · Ada Masa Tutup',
    badgeCodMode: 'Menu Tetap · Bayar Waktu Terima',
    badgeHalal: 'Disahkan Halal',
    badgeNonHalal: 'Bukan Halal',
    badgeTopDish: 'Hidangan Terlaris',
    cutoffLabel: 'Masa Tutup Pesanan',
    cutoffRemaining: '{time} lagi sebelum tutup',
    cutoffClosed: 'Pesanan Hari Ini Ditutup',
    noCutoffNeeded: 'Tiada Masa Tutup · Penghantaran Mengikut Jadual / Terus',
    deliveryScheduleLabel: 'Jadual Penghantaran',
    minOrderLabel: 'Caj Penghantaran',
    freeDelivery: 'Penghantaran Kampus Percuma',
    selectVendorBtn: 'Lihat Menu Hari Ini',
    currentlyViewing: 'Sedang Dilihat',
    menuTodayHeader: 'Menu Tersedia Hari Ini',
    menuDishCount: '{count} hidangan sedia dipesan',
    menuClosedNotice: 'Masa tutup pesanan peniaga ini telah tamat untuk hari ini. Sila pilih peniaga Bayar Waktu Terima yang lain.',

    // Cart & Checkout
    cartTitle: 'Bakul Pesanan Saya',
    cartEmpty: 'Bakul anda masih kosong. Pilih makanan daripada menu atau Carta Terlaris Kampus!',
    cartVendorNotice: 'Pesanan daripada: {vendor}',
    cartClearBtn: 'Kosongkan',
    cartPickupSpotLabel: 'Lokasi Penghantaran Kampus (Sasaran Peta Penghantar)',
    cartPaymentMethodLabel: 'Kaedah Bayaran Selepas Tiba',
    payMethodCodCash: 'Tunai Semasa Terima (Bayar tunai selepas daftar tiba penghantar)',
    payMethodQrWallet: 'Imbas QR e-Dompet (Pindah bayaran selepas daftar tiba penghantar)',
    cartNoteLabel: 'Catatan Tambahan',
    cartNotePlaceholder: 'cth: Kurang nasi, lebih pedas, hubungi apabila sampai',
    cartSubtotalLabel: 'Jumlah Makanan',
    cartDeliveryFeeLabel: 'Penghantaran Kampus',
    cartTotalLabel: 'Jumlah Perlu Dibayar',
    cartPhoneGuardWarn: 'Perhatian: Pengesahan nombor telefon diperlukan sebelum menghantar pesanan Bayar Waktu Terima',
    cartSubmitBtn: 'Hantar Pesanan Sekarang',
    cartBindAndOrderBtn: 'Sahkan Telefon & Hantar Pesanan',
    cartSwitchVendorConfirm: 'Bakul anda mempunyai makanan daripada peniaga lain. Kosongkan bakul dan tukar kepada peniaga ini?',
    orderSuccessToast: 'Pesanan berjaya dihantar! Terus dipaparkan pada papan panggilan peniaga.',

    // Active Orders & Grab-style Live Tracking
    myOrdersTitle: 'Penjejak Pesanan & Lokasi Penghantar Masa Nyata',
    myOrdersEmpty: 'Tiada pesanan lagi — buat satu pesanan untuk mencuba jejak status & peta penghantar secara langsung!',
    orderIdLabel: 'No. Pesanan',
    orderPinLabel: 'Kod Ambil 4-Digit',
    orderTimeLabel: 'Masa Pesan',
    orderSpotLabel: 'Lokasi Hantar',
    orderPayMethodTag: 'Bayaran',

    // 5+1 Strict Status Machine
    statusPending: 'Menunggu Pengesahan Peniaga',
    statusPreparing: 'Sedang Disediakan',
    statusReadyPickup: 'Sedia, Menunggu Penghantaran',
    statusDelivering: 'Dalam Penghantaran (Lokasi Pemandu Langsung)',
    statusDeliveredUnpaid: 'Telah Sampai (Penghantar Daftar Tiba — Sila Bayar)',
    statusCompleted: 'Telah Dibayar & Selesai',

    step1Short: 'Dipesan',
    step2Short: 'Disediakan',
    step3Short: 'Sedia Hantar',
    step4Short: 'Dalam Perjalanan',
    step5Short: 'Daftar Tiba',
    step6Short: 'Selesai Bayar',

    statusBannerPending: 'Pesanan telah dihantar ke papan peniaga — menunggu pengesahan dapur…',
    statusBannerPreparing: 'Makanan anda sedang dimasak segar di dapur sekarang…',
    statusBannerReady: 'Makanan telah siap dibungkus! Menunggu penghantar mengambil pesanan…',
    statusBannerDelivering: 'Penghantar sedang menuju ke lokasi anda! Lihat kedudukan langsung pada peta kampus di bawah.',
    statusBannerDelivered: 'Penghantar telah tiba dan mengesahkan bukti penghantaran! Sila buat bayaran di bawah.',
    statusBannerCompleted: 'Bayaran disahkan dan pesanan selesai. Selamat menjamu selera!',

    // Payment Lock / Unlock
    paymentLockedHint: 'Perlindungan Selamat: Butang bayaran hanya dibuka selepas penghantar tiba dan melengkapkan bukti daftar tiba.',
    riderProofCardTitle: 'Bukti Daftar Tiba Penghantar',
    riderProofTime: 'Masa Daftar Tiba',
    riderProofNote: 'Catatan Bukti Hantaran',
    studentPayNowBtn: 'Saya Telah Terima Makanan & Selesai Membayar',
    studentPaidWaitingRider: 'Bayaran ditandakan oleh pelajar — menunggu pengesahan terima wang oleh penghantar/peniaga…',
    studentPaidToast: 'Bayaran dihantar! Menunggu pengesahan akhir penerimaan bayaran.',

    // Campus GPS Map labels
    mapHeaderTitle: 'Peta Langsung Lokasi Penghantaran Kampus',
    mapLegendVendor: 'Dapur Peniaga',
    mapLegendRider: 'Kedudukan Pemandu',
    mapLegendDest: 'Lokasi Pelajar',
    mapDistanceEta: '~{meters}m lagi · Anggaran tiba {mins} minit',
    mapArrivedText: 'Pemandu telah tiba di bawah bangunan anda!',
    mapLastPing: 'Lokasi dikemas kini {sec}s lalu',
    mapRiderNameLabel: 'Pemandu',

    // Merchant Portal
    merchantSelectLabel: 'Mengurus Kedai Peniaga Kampus:',
    merchantStatsOrders: 'Pesanan Hari Ini',
    merchantStatsRevenue: 'Jualan Hari Ini',
    merchantStatsTopDish: 'Juara Terlaris Kedai',
    merchantStatsPendingPrep: 'Pesanan Aktif',
    merchantShareWaBtn: 'Jana Teks Pengumuman Kumpulan',
    merchantModeCardTitle: 'Tetapan Mod Penghantaran & Masa Tutup Pesanan',
    merchantModeSelectLabel: 'Mod Operasi & Masa Tutup',
    merchantModeOptionCutoff: 'Menu Harian Berubah (Papar masa tutup pesanan & kiraan detik)',
    merchantModeOptionCod: 'Mod Bayar Waktu Terima Tetap (Tiada masa tutup, pesanan sepanjang hari)',
    merchantCutoffInputLabel: 'Masa Tutup Harian',
    merchantScheduleInputLabel: 'Maklumat Jadual Penghantaran',
    merchantSaveSettingsBtn: 'Simpan Tetapan Kedai',
    merchantSettingsSavedToast: 'Mod operasi dan jadual masa tutup kedai berjaya dikemas kini!',

    // Merchant Live Orders & Kitchen Tally
    merchantLiveOrdersTitle: 'Papan Panggilan Pesanan Masuk Langsung',
    merchantTallyTitle: 'Ringkasan Kiraan Lauk Dapur Automatik (Tanpa Kira Mesej Manual)',
    merchantTallyEmpty: 'Tiada lauk menunggu penyediaan buat masa ini',
    merchantNoOrders: 'Belum ada pesanan. Pesanan pelajar akan muncul di sini serta-merta.',
    merchantCustomerInfo: 'Pelajar: {name} (Telefon: {phone} · Amanah {trust})',
    merchantActionAcceptPrep: 'Terima & Mula Masak',
    merchantActionMarkReady: 'Siap Masak, Menunggu Penghantaran',
    merchantActionConfirmCash: 'Sahkan Terima Bayaran (Tutup Pesanan)',
    merchantWaitingRiderHint: 'Siap dibungkus & menunggu penghantar ambil…',
    merchantDeliveringHint: 'Penghantar sedang menghantar ({pct}% perjalanan)…',
    merchantWaitingStudentPay: 'Penghantar sudah daftar tiba — menunggu pengesahan bayaran',

    // Merchant Smart Daily Menu & Saved Dish History Vault
    merchantMenuMgrTitle: 'Pengurus Menu Hari Ini & Peti Simpanan Sejarah Lauk',
    merchantMenuMgrDesc: 'Khas untuk peniaga menu harian berubah: taip nama lauk untuk cadangan automatik lauk lama, atau klik terus daripada Peti Sejarah Lauk di sebelah kanan tanpa perlu menaip semula!',
    merchantQuickAddTitle: 'Tambah Lauk Hari Ini (Cadangan Automatik Lauk Lama)',
    merchantDishInputLabel: 'Nama Hidangan (Klik atau taip kata kunci untuk pilih lauk pernah dimasak)',
    merchantDishInputPlaceholder: 'Cuba taip: Ayam, Kari, Tauhu, Nasi… atau klik untuk lihat sejarah lauk',
    merchantAutocompleteHeader: 'Padanan daripada Sejarah Lauk Pernah Dimasak (Klik untuk isi terus):',
    merchantDishNameEnLabel: 'Nama Bahasa Inggeris (Untuk paparan Inggeris)',
    merchantDishNameEnPlaceholder: 'cth: Kung Pao Chicken Rice',
    merchantDishNameMsLabel: 'Nama Bahasa Cina (Untuk paparan Cina)',
    merchantDishNameMsPlaceholder: 'cth: 宫保鸡丁饭',
    merchantDishPriceLabel: 'Harga Seunit (RM)',
    merchantDishDescLabel: 'Penerangan Ringkas',
    merchantDishDescPlaceholder: 'cth: Dihidang bersama telur mata & sayur',
    merchantAddDishSubmitBtn: 'Terbitkan Ke Menu Hari Ini (& Simpan Dalam Sejarah)',
    merchantTodayActiveTitle: 'Senarai Hidangan Aktif Hari Ini',
    merchantRemoveFromTodayBtn: 'Keluarkan Hari Ini (Kekal Dalam Sejarah)',
    merchantVaultTitle: 'Peti Simpanan Sejarah Lauk Pernah Dimasak (Aktif Semula Satu Klik)',
    merchantVaultSubtitle: 'Semua lauk yang pernah anda masak disimpan kekal di sini — pilih semula bila-bila masa tanpa menaip lagi!',
    merchantVaultOnMenuTag: 'Aktif Hari Ini',
    merchantVaultRestoreBtn: 'Masukkan Ke Menu Hari Ini',
    merchantDishRestoredToast: 'Lauk dipulihkan daripada Peti Sejarah Lauk ke menu hari ini: {dish}',
    merchantDishRemovedToast: 'Lauk dikeluarkan daripada menu hari ini (masih tersimpan dalam Peti Sejarah): {dish}',
    merchantDishCreatedToast: 'Hidangan baharu diterbitkan ke menu hari ini dan disimpan kekal dalam Peti Sejarah!',
    merchantDishValidationWarn: 'Sila isi nama hidangan dan harga yang sah.',
    merchantBestSellerChartTitle: 'Analitik Hidangan Terlaris Kedai Ini',

    // WhatsApp Share Modal
    waModalTitle: 'Salin Satu Klik Ke Kumpulan Makanan Sedia Ada',
    waModalDesc: 'Salin pengumuman menu hari ini berserta pautan pesanan terus ke kumpulan sembang anda supaya pelajar terus memesan di laman web!',
    waCopyBtn: 'Salin Pengumuman Menu Kumpulan',
    waCopiedToast: 'Teks pengumuman berjaya disalin! Tampal terus ke dalam kumpulan makanan anda.',

    // Rider Portal
    riderHeaderTitle: 'Aplikasi Navigasi Penghantar & Bukti Daftar Tiba',
    riderHeaderDesc: 'Kongsi kedudukan langsung supaya pelajar tahu lokasi makanan mereka; lengkapkan Bukti Daftar Tiba di destinasi untuk membuka butang bayaran pelajar.',
    riderReadyQueueTitle: 'Senarai Sedia Diambil (Siap Dibungkus Dapur)',
    riderActiveQueueTitle: 'Penghantaran Aktif & Pengesahan Kutipan Bayaran',
    riderEmptyReady: 'Tiada bungkusan menunggu untuk diambil buat masa ini.',
    riderEmptyActive: 'Tiada penghantaran sedang berjalan buat masa ini.',
    riderStartDeliveryBtn: 'Ambil Makanan & Mula Kongsi Lokasi',
    riderSimControlsTitle: 'Kawalan Pergerakan Lokasi Pemandu (Segerak Ke Peta Pelajar)',
    riderAdvance25Btn: 'Gerakkan Pemandu Ke Hadapan',
    riderJumpMidwayBtn: 'Melalui Mercu Tanda Tengah Kampus',
    riderJumpArrivedBtn: 'Tiba Terus Di Asrama Pelajar',
    riderRealGpsBtn: 'Guna Lokasi Peranti Sebenar',
    riderGpsUpdatedToast: 'Kedudukan langsung pemandu dikemas kini pada peta pelajar!',
    riderCheckinBoxTitle: 'Bukti Daftar Tiba Penghantaran (Buka Bayaran Pelajar)',
    riderProofSelectLabel: 'Pilih Kaedah Bukti Daftar Tiba',
    riderProofOptHandover: 'Diserahkan terus selepas semak Kod Ambil 4-Digit pelajar',
    riderProofOptDesk: 'Diletakkan di rak makanan lobi asrama & pelajar dihubungi',
    riderProofOptGuard: 'Dihantar ke kaunter pondok pengawal dengan rekod masa',
    riderProofNotePlaceholder: 'Catatan tambahan ketibaan (cth: Diletakkan di Rak Meja B2)',
    riderCheckinSubmitBtn: 'Sahkan Daftar Tiba (Buka Butang Bayaran Pelajar)',
    riderCheckinSuccessToast: 'Daftar tiba direkodkan! Butang bayaran pada skrin pelajar kini dibuka.',
    riderConfirmCashReceivedBtn: 'Sahkan Bayaran Diterima · Selesaikan Pesanan',
    riderOrderCompletedToast: 'Kutipan bayaran disahkan dan pesanan selesai sepenuhnya!',

    // Admin / Call Center Overview
    adminHeaderTitle: 'Pusat Panggilan Pesanan Kampus · Konsol Utama Pengasas',
    adminHeaderDesc: 'Pantau semua kumpulan makanan kampus, peta penghantaran aktif, pangkalan data telefon anti-pesanan palsu serta anggaran pendapatan komisen platform anda.',
    adminKpiTotalOrders: 'Jumlah Pesanan Platform',
    adminKpiActiveDeliveries: 'Pesanan Sedang Aktif',
    adminKpiGrossVolume: 'Jumlah Nilai Jualan',
    adminKpiFounderIncome: 'Anggaran Hasil Caj Platform (RM 0.50 / pesanan)',
    adminGlobalRankingTitle: 'Analitik Hidangan Terlaris Seluruh Kampus (Paparan Peniaga & Pelajar)',
    adminTrustRegistryTitle: 'Senarai Telefon Pelajar Disahkan & Kawalan Anti-Lari Pesanan',
    adminColStudent: 'Nama Pelajar',
    adminColPhone: 'No. Telefon',
    adminColAccountType: 'Jenis Akaun',
    adminColTrust: 'Skor Amanah',
    adminColAction: 'Tindakan Kawalan',
    adminFlagNoShowBtn: 'Tanda Lari Pesanan & Beku',
    adminUnflagBtn: 'Nyahbeku Akaun',
    adminResetDemoBtn: 'Tetap Semula Data Demo',
    adminResetDoneToast: 'Data demo telah dipulihkan kepada keadaan asal!',

    // Cloud Config Modal
    cloudModalTitle: 'Tetapan Sambungan Awan Google (Firebase)',
    cloudModalDesc: 'Dibina lengkap dengan log masuk Google & pangkalan data masa nyata Cloud Firestore. Berfungsi serta-merta dalam mod segerak antara tab, atau tampal konfigurasi JSON projek Firebase anda di bawah untuk sambungan awan sebenar.',
    cloudJsonLabel: 'Konfigurasi Projek Firebase (JSON)',
    cloudSaveBtn: 'Simpan & Sambung Awan Google',
    cloudClearBtn: 'Guna Segerak Masa Nyata Terbina Dalam',
    cloudSavedToast: 'Tetapan sambungan awan telah dikemas kini!',
    cloudInvalidFormatToast: 'Format konfigurasi tidak sah. Sila semak semula.',
    langGroupAria: 'Pilihan Bahasa',
    closeBtn: 'Tutup',
    currencyFormat: 'RM {amount}'
  }
};

export function translate(lang, key, vars = {}) {
  const activeLang = SUPPORTED_LANGS.includes(lang) ? lang : 'zh';
  const dict = I18N[activeLang] || I18N.zh;
  let template = dict[key];
  if (template === undefined) {
    template = I18N.en[key] || I18N.zh[key] || key;
  }
  return Object.entries(vars).reduce(
    (str, [k, v]) => str.replaceAll(`{${k}}`, String(v)),
    template
  );
}

export function localizeField(lang, obj) {
  if (!obj) return '';
  if (typeof obj === 'string') return obj;
  const activeLang = SUPPORTED_LANGS.includes(lang) ? lang : 'zh';
  return obj[activeLang] || obj.en || obj.zh || obj.ms || '';
}

export function formatMoney(lang, amount) {
  const formatted = Number(amount || 0).toFixed(2);
  return translate(lang, 'currencyFormat', { amount: formatted });
}

export function formatCountdownText(lang, minsLeft) {
  const hrs = Math.floor(minsLeft / 60);
  const mins = minsLeft % 60;
  if (lang === 'zh') {
    return hrs > 0 ? `${hrs} 小时 ${mins} 分钟` : `${mins} 分钟`;
  }
  if (lang === 'ms') {
    return hrs > 0 ? `${hrs} jam ${mins} minit` : `${mins} minit`;
  }
  return hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
}

const FOOD_GLOSSARY = [
  { zh: '咸蛋', en: 'Salted Egg', ms: 'Telur Masin' },
  { zh: '宫保', en: 'Kung Pao', ms: 'Kung Pao' },
  { zh: '咖喱', en: 'Curry', ms: 'Kari' },
  { zh: '椰浆饭', en: 'Coconut Rice', ms: 'Nasi Lemak' },
  { zh: '炸鸡', en: 'Fried Chicken', ms: 'Ayam Goreng' },
  { zh: '鸡', en: 'Chicken', ms: 'Ayam' },
  { zh: '牛肉', en: 'Beef', ms: 'Daging Lembu' },
  { zh: '羊肉', en: 'Mutton', ms: 'Kambing' },
  { zh: '鱼', en: 'Fish', ms: 'Ikan' },
  { zh: '虾', en: 'Prawn', ms: 'Udang' },
  { zh: '豆腐', en: 'Tofu', ms: 'Tauhu' },
  { zh: '荷包蛋', en: 'Fried Egg', ms: 'Telur Mata' },
  { zh: '蛋', en: 'Egg', ms: 'Telur' },
  { zh: '时蔬', en: 'Seasonal Greens', ms: 'Sayur Segar' },
  { zh: '菜', en: 'Vegetables', ms: 'Sayur' },
  { zh: '饭', en: 'Rice', ms: 'Nasi' },
  { zh: '面', en: 'Noodles', ms: 'Mee' },
  { zh: '奶茶', en: 'Milk Tea', ms: 'Teh Susu' },
  { zh: '冰', en: 'Iced', ms: 'Ais' },
  { zh: '辣', en: 'Spicy', ms: 'Pedas' }
];

export function buildTrilingualText(rawText, sourceLang) {
  const clean = String(rawText || '').trim();
  if (!clean) {
    return { zh: '', en: '', ms: '' };
  }
  const result = { zh: clean, en: clean, ms: clean };
  for (const targetLang of ['zh', 'en', 'ms']) {
    if (targetLang === sourceLang) continue;
    let mapped = clean;
    let matchedAny = false;
    for (const term of FOOD_GLOSSARY) {
      if (mapped.toLowerCase().includes(term[sourceLang].toLowerCase())) {
        const regex = new RegExp(term[sourceLang], 'gi');
        mapped = mapped.replace(regex, (targetLang === 'zh' ? '' : ' ') + term[targetLang]);
        matchedAny = true;
      }
    }
    if (matchedAny) {
      result[targetLang] = mapped.replace(/\s+/g, ' ').trim();
    } else if (targetLang === 'zh') {
      result.zh = `特色餐品（${clean}）`;
    } else if (targetLang === 'en') {
      result.en = 'Chef Special Campus Dish';
    } else {
      result.ms = 'Hidangan Istimewa Kampus';
    }
  }
  return result;
}
