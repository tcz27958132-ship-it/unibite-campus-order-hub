// Complete 100% Trilingual Localization Dictionary for UniMAP Pauh Putra Campus Platform
// Default language for Student & Merchant/Rider pages: Bahasa Melayu ('ms'), with full 'zh' & 'en' support!

export const SUPPORTED_LANGS = ['ms', 'zh', 'en'];
export const DEFAULT_USER_LANG = 'ms';

export const I18N = {
  ms: {
    pageTitle: 'UniBite · Platform Pesanan Makanan UniMAP Pauh Putra',
    brandName: 'UniBite UniMAP',
    brandSubtitle: 'Platform Pesanan Makanan Kampus Pauh Putra, Perlis',
    langGroupAria: 'Pilihan Bahasa',
    closeBtn: 'Tutup',
    currencyFormat: 'RM {amount}',
    fileChooseQrBtn: 'Pilih Gambar Kod QR',
    fileChooseReceiptBtn: 'Pilih Gambar Resit',
    fileChooseMenuPhotoBtn: 'Pilih / Tangkap Gambar Menu',
    fileStatusSelected: 'Gambar telah dimuat naik',
    fileStatusNone: 'Tiada gambar dipilih',
    merchantQrRequiredToCreateToast: 'Wajib: Sila muat naik gambar Kod QR bayaran kedai terlebih dahulu!',
    mTabOrders: 'Pesanan Masuk',
    mTabMenu: 'Menu & Imbasan',
    mTabSettings: 'Tetapan, QR & Penghantar',
    waNoActiveDishesNote: '(Belum ada hidangan aktif dalam menu hari ini)',

    // Navigation & Auth (Mandatory Google Account Login — No Trust Score!)
    navChooseVendorTab: 'Pilih Kedai',
    navMyOrdersTab: 'Pesanan Saya',
    authSignInBtn: 'Log Masuk Google',
    authModalTitle: 'Log Masuk Akaun Pelajar (Wajib Untuk Memesan)',
    authModalDesc: 'Sila log masuk menggunakan akaun Google anda dan simpan nombor telefon supaya penghantar mudah menghubungi anda apabila tiba di kolej kediaman.',
    authGoogleActionBtn: 'Log Masuk Dengan Akaun Google',
    authLogoutBtn: 'Log Keluar',
    authNameLabel: 'Nama Pelajar',
    authNamePlaceholder: 'Contoh: Muhammad Amirul',
    authPhoneLabel: 'Nombor Telefon / WhatsApp (Wajib)',
    authPhonePlaceholder: 'Contoh: 012-3456789',
    authDefaultSpotLabel: 'Lokasi Penghantaran Utama (UniMAP Pauh Putra)',
    authSaveProfileBtn: 'Simpan Profil Pelajar',
    authProfileSavedToast: 'Profil pelajar berjaya disimpan! Anda kini boleh membuat pesanan.',
    authNeedLoginToast: 'Sila log masuk akaun Google dan lengkapkan nombor telefon terlebih dahulu sebelum memesan.',
    authInvalidPhoneToast: 'Sila masukkan nama dan nombor telefon yang sah (sekurang-kurangnya 8 digit).',
    authBlockedWarning: 'Akaun ini telah digantung oleh pentadbir platform.',
    authDomainHelp: 'Sila pastikan Google Sign-In telah diaktifkan dan domain laman web ini ditambah dalam Firebase Console -> Authentication -> Settings -> Authorized domains.',
    devLocalLoginTitle: 'Mod Ujian Tempatan (Hanya untuk ujian pembangunan)',
    devLocalEmailPlaceholder: 'Masukkan e-mel ujian (cth: peniaga@gmail.com)',
    devLocalLoginBtn: 'Log Masuk Ujian',

    // Student Vendor Selection & Greyed-Out Closed Stores
    studentChooseVendorTitle: 'Pilih Kedai Makanan Kampus UniMAP Pauh Putra',
    studentChooseVendorDesc: 'Kedai yang sedang dibuka boleh terus diklik; kedai berwarna kelabu sedang ditutup atau tamat masa pesanan.',
    emptyVendorsNotice: 'Belum ada kedai berdaftar buat masa ini. Peniaga kampus boleh mendaftar kedai mereka di halaman Peniaga.',
    filterAll: 'Semua Kedai',
    filterDailyCutoff: 'Menu Harian (Ada Masa Tutup)',
    filterCodRegular: 'Menu Tetap Sepanjang Hari',
    badgeOpenNow: 'Sedang Dibuka',
    badgeClosedNow: 'Ditutup Sementara',
    badgeDailyMode: 'Menu Harian · Masa Tutup',
    badgeCodMode: 'Menu Tetap',
    badgeHalal: 'Halal',
    badgeNonHalal: 'Bukan Halal',
    badgeTopDish: 'Terlaris',
    hoursLabel: 'Waktu Operasi',
    todayDelayNoticeLabel: 'Notis Hari Ini',
    cutoffLabel: 'Tutup Pesanan',
    cutoffRemaining: '{time} lagi',
    cutoffClosed: 'Masa Pesanan Tamat',
    storeTopDishesLabel: 'Hidangan Popular:',
    deliveryFeeLabel: 'Caj Penghantaran',
    enterStoreMenuBtn: 'Buka Menu & Pesan',
    storeClosedBtnText: 'Kedai Sedang Ditutup',
    backToVendorsBtn: 'Kembali Ke Senarai Kedai',

    // Menu & Basket
    menuTodayHeader: 'Menu Hari Ini',
    menuDishCount: '{count} hidangan tersedia',
    soldCountText: '{count} terjual',
    addToCartBtn: 'Tambah',
    addedToast: 'Ditambah ke bakul: {dish}',
    cartTitle: 'Bakul Pesanan',
    cartEmpty: 'Bakul masih kosong. Sila pilih makanan daripada menu di sebelah kiri.',
    cartVendorNotice: 'Kedai: {vendor}',
    cartClearBtn: 'Kosongkan',
    cartPickupSpotLabel: 'Lokasi Penghantaran (UniMAP Pauh Putra)',
    cartNoteLabel: 'Catatan Pesanan',
    cartNotePlaceholder: 'Contoh: Kurang nasi, lebih pedas, hubungi bila sampai',
    cartSubtotalLabel: 'Jumlah Makanan',
    cartTotalLabel: 'Jumlah Bayaran',
    cartSwitchVendorConfirm: 'Bakul mengandungi makanan kedai lain. Kosongkan bakul dan tukar ke kedai ini?',
    cartProceedQrBtn: 'Teruskan Imbas QR & Bayar',

    // QR Code Checkout Payment Modal
    qrPayModalTitle: 'Imbas Kod QR Peniaga Untuk Membayar',
    qrPayModalDesc: 'Sila imbas kod QR peniaga di bawah dan buat bayaran tepat mengikut jumlah pesanan, kemudian muat naik tangkap layar resit atau masukkan nombor rujukan resit.',
    qrDownloadBtn: 'Muat Turun Gambar Kod QR',
    qrAmountToPay: 'Jumlah Perlu Dibayar',
    qrUploadReceiptLabel: 'Muat Naik Gambar Resit Bayaran (Disyorkan)',
    qrRefNumberLabel: 'Atau Nombor Rujukan / 4 Digit Terakhir Resit',
    qrRefNumberPlaceholder: 'Contoh: 8942',
    qrConfirmSubmitOrderBtn: 'Saya Sudah Membayar · Hantar Pesanan',
    qrMissingProofToast: 'Sila muat naik gambar resit bayaran atau isi nombor rujukan resit sebelum menghantar pesanan.',
    qrNoMerchantQrToast: 'Peniaga ini belum memuat naik kod QR bayaran.',
    orderSuccessToast: 'Pesanan berjaya dihantar! Peniaga akan mengesahkan resit bayaran anda sebentar lagi.',

    // Order Status & Batch Delivery / Live Map Rules
    myOrdersTitle: 'Status Pesanan & Penjejak Penghantaran',
    myOrdersEmpty: 'Anda belum mempunyai sebarang pesanan.',
    orderIdLabel: 'Pesanan',
    orderPinLabel: 'Kod Ambil',
    orderSpotLabel: 'Lokasi Hantar',
    orderReceiptRefLabel: 'Rujukan Resit',
    viewReceiptImgBtn: 'Lihat Gambar Resit',

    statusAwaitingVerify: 'Menunggu Pengesahan Bayaran Peniaga',
    statusPreparing: 'Bayaran Disahkan · Sedang Disediakan',
    statusReadyBatch: 'Siap Dimasak · Menunggu Penghantaran Kelompok',
    statusDelivering: 'Dalam Penghantaran (Lokasi Pemandu Langsung)',
    statusCompleted: 'Telah Dihantar & Selesai',

    step1Short: 'Resit Dihantar',
    step2Short: 'Disediakan',
    step3Short: 'Sedia Hantar',
    step4Short: 'Dalam Perjalanan',
    step5Short: 'Selesai Tiba',

    bannerAwaitingVerify: 'Resit bayaran anda telah diterima — menunggu peniaga mengesahkan bayaran untuk mula memasak…',
    bannerPreparing: 'Bayaran disahkan! Dapur sedang menyediakan makanan anda…',
    bannerReadyBatch: 'Makanan anda sudah siap dibungkus! Menunggu pesanan lokasi sama untuk dihantar bersama. Peta lokasi penghantar akan dipaparkan sebaik sahaja penghantar bertolak.',
    bannerDelivering: 'Penghantar sedang menuju ke lokasi anda! Pantau kedudukan jalan sebenar pada peta di bawah.',
    bannerCompleted: 'Penghantar telah melengkapkan bukti daftar tiba. Selamat menjamu selera!',

    // Map & Proof
    mapRealTitle: 'Peta Jalan Sebenar UniMAP Pauh Putra',
    mapLegendVendor: 'Lokasi Kedai',
    mapLegendRider: 'Kedudukan Penghantar',
    mapLegendDest: 'Destinasi Pelajar',
    mapDistanceEta: '~{meters}m lagi · Anggaran tiba {mins} minit',
    mapArrivedText: 'Penghantar telah tiba di destinasi anda!',
    mapLastPing: 'Dikemas kini {sec}s lalu',
    riderProofCardTitle: 'Bukti Penghantaran Selesai',
    riderProofTime: 'Masa Tiba',
    riderProofNote: 'Catatan Penghantar',

    // Merchant Workspace (merchant.html — 1 Google Account = 1 Store)
    merchantPageTitle: 'Panel Urus Kedai Peniaga · UniBite UniMAP',
    merchantAuthGateTitle: 'Log Masuk Peniaga (1 Akaun Google = 1 Kedai)',
    merchantAuthGateDesc: 'Log masuk dengan akaun Google anda untuk mengurus kedai, waktu operasi, kod QR bayaran dan menu harian. Satu akaun Google hanya diikat kepada satu kedai secara kekal.',
    merchantSetupTitle: 'Daftar Kedai Anda (Ikatan Kekal Akaun Google Ini)',
    merchantSetupDesc: 'Akaun Google ({email}) belum mempunyai kedai. Lengkapkan maklumat di bawah untuk membuka kedai anda di UniMAP Pauh Putra.',
    merchantStoreNameLabel: 'Nama Kedai',
    merchantStoreNamePlaceholder: 'Contoh: Nasi Ayam Crispy Pauh Jaya',
    merchantCategoryLabel: 'Kategori Makanan',
    merchantCategoryPlaceholder: 'Contoh: Masakan Panas & Nasi Campur',
    merchantCreateStoreBtn: 'Daftar & Buka Panel Kedai Saya',
    merchantStoreCreatedToast: 'Kedai anda berjaya didaftarkan dan diikat pada akaun Google ini!',

    // Merchant Dashboard Controls
    merchantStatsOrders: 'Jumlah Pesanan',
    merchantStatsRevenue: 'Jumlah Jualan',
    merchantStatsPending: 'Perlu Tindakan',
    merchantShareWaBtn: 'Salin Pengumuman Menu WhatsApp',
    merchantOpenStatusCardTitle: 'Status Kedai, Waktu Operasi & Kod QR Bayaran',
    merchantToggleOpenLabel: 'Status Semasa Kedai',
    merchantStatusOpenOpt: 'Dibuka (Pelajar boleh memesan)',
    merchantStatusClosedOpt: 'Ditutup (Kedai dikelabukan & tidak boleh diklik)',
    merchantOpenTimeLabel: 'Waktu Buka',
    merchantCloseTimeLabel: 'Waktu Tutup',
    merchantDelayNoticeLabel: 'Notis Kelewatan / Pengumuman Hari Ini (Pilihan)',
    merchantDelayNoticePlaceholder: 'Contoh: Hari ini lewat buka jam 12:30 tengah hari kerana hujan lebat',
    merchantModeSelectLabel: 'Mod Pesanan',
    merchantModeOptionCutoff: 'Menu Harian Berubah (Ada masa tutup pesanan)',
    merchantModeOptionCod: 'Menu Tetap (Tiada masa tutup pesanan)',
    merchantCutoffInputLabel: 'Masa Tutup Pesanan Harian',
    merchantOptionalFeeLabel: 'Caj Penghantaran Pilihan (Biarkan 0 jika tiada caj)',
    merchantQrUploadLabel: 'Kod QR Bayaran Kedai (DuitNow / Touch n Go eWallet — Wajib)',
    merchantQrMissingWarn: 'Sila muat naik gambar Kod QR bayaran anda supaya pelajar boleh mengimbas semasa memesan!',
    merchantSaveSettingsBtn: 'Simpan Semua Tetapan Kedai',
    merchantSettingsSavedToast: 'Tetapan kedai, waktu operasi dan Kod QR berjaya disimpan!',

    // Rider Link Sharing Card (Solves Rider Login Bug!)
    merchantRiderCardTitle: 'Pautan Khas Penghantar (Tanpa Perlu Log Masuk Google Peniaga)',
    merchantRiderCardDesc: 'Hantar pautan khas ini kepada penghantar makanan anda. Penghantar hanya boleh melihat pesanan siap dibungkus, menggabungkan penghantaran lokasi sama, berkongsi GPS dan daftar tiba — tanpa akses kepada menu atau akaun Google anda!',
    merchantCopyRiderLinkBtn: 'Salin Pautan Penghantar',
    merchantOpenRiderPageBtn: 'Buka Halaman Penghantar',
    merchantResetRiderLinkBtn: 'Tukar Kod Pautan Baharu',
    merchantRiderLinkCopiedToast: 'Pautan khas penghantar berjaya disalin! Hantar kepada penghantar di WhatsApp.',
    merchantRiderTokenResetToast: 'Pautan penghantar lama telah dibatalkan dan diganti baharu!',

    // Merchant Orders & Receipt Verification
    merchantLiveOrdersTitle: 'Senarai Pesanan Masuk & Pengesahan Resit',
    merchantTallyTitle: 'Kiraan Automatik Lauk Perlu Dimasak',
    merchantTallyEmpty: 'Tiada makanan sedang menunggu dimasak',
    merchantNoOrders: 'Belum ada pesanan masuk.',
    merchantVerifyPayBtn: 'Sahkan Terima Bayaran & Mula Masak',
    merchantMarkReadyBtn: 'Siap Dimasak · Masuk Giliran Penghantaran',
    merchantWaitingBatchHint: 'Siap dibungkus — sedia dihantar melalui Halaman Penghantar',

    // Merchant Menu, Saved Dish Vault & AI/OCR Menu Scanner!
    merchantMenuMgrTitle: 'Pengurus Menu, Sejarah Lauk & Imbasan Gambar Menu Pintar',
    merchantScanMenuBtn: 'Imbas Gambar Menu / Import Pukal',
    merchantDishInputLabel: 'Nama Hidangan (Klik atau taip untuk cadangan lauk pernah dimasak)',
    merchantDishInputPlaceholder: 'Taip nama hidangan atau pilih daripada sejarah lauk…',
    merchantAutocompleteHeader: 'Sejarah Lauk Pernah Dimasak (Klik untuk aktifkan semula):',
    merchantDishPriceLabel: 'Harga (RM)',
    merchantDishDescLabel: 'Penerangan Ringkas (Pilihan)',
    merchantDishDescPlaceholder: 'Contoh: Bersama telur mata & sambal',
    merchantAddDishSubmitBtn: 'Tambah Ke Menu Hari Ini (& Simpan Sejarah)',
    merchantTodayActiveTitle: 'Hidangan Aktif Hari Ini',
    merchantRemoveFromTodayBtn: 'Keluarkan Hari Ini',
    merchantVaultTitle: 'Peti Simpanan Sejarah Lauk',
    merchantVaultOnMenuTag: 'Aktif',
    merchantVaultRestoreBtn: 'Aktifkan',
    merchantDishRestoredToast: 'Hidangan diaktifkan semula: {dish}',
    merchantDishRemovedToast: 'Dikeluarkan daripada menu hari ini (masih disimpan dalam sejarah): {dish}',
    merchantDishCreatedToast: 'Hidangan berjaya ditambah ke menu dan sejarah lauk!',
    merchantDishValidationWarn: 'Sila masukkan nama hidangan dan harga yang sah.',
    merchantBestSellerChartTitle: 'Carta Hidangan Terlaris Kedai',

    // OCR Menu Scanner Modal
    scanModalTitle: 'Imbas Gambar Menu Atau Tampal Teks Menu (Import Pantas)',
    scanModalDesc: 'Tangkap gambar / muat naik foto kertas menu kedai anda untuk pengecaman teks automatik (OCR), atau tampal senarai teks menu daripada WhatsApp. Sistem akan mengesan nama makanan dan harga secara automatik!',
    scanUploadPhotoLabel: 'Langkah 1: Pilih / Tangkap Gambar Menu Kertas',
    scanOcrRunningText: 'Sedang mengecam tulisan pada gambar menu ({pct}%)… Sila tunggu sebentar.',
    scanRawTextLabel: 'Atau Tampal / Semak Senarai Baris Menu (Contoh: Nasi Lemak Ayam RM 8.50)',
    scanRawTextPlaceholder: 'Nasi Lemak Ayam RM 8.50\nMee Goreng Mamak RM 7.00\nTeh Tarik Ais RM 3.00',
    scanParseBtn: 'Kesan Hidangan & Harga',
    scanPreviewHeader: 'Senarai Hidangan Dikesan ({count} item):',
    scanImportAllBtn: 'Import Semua Ke Menu Hari Ini',
    scanImportedToast: 'Berjaya mengimport {count} hidangan terus ke dalam menu kedai!',
    scanNoItemsWarn: 'Tiada baris "Nama Makanan + Harga" dikesan. Pastikan setiap baris mempunyai harga seperti "Nasi Ayam 8.50".',

    // WhatsApp Share Modal
    waModalTitle: 'Salin Pengumuman Menu Ke Kumpulan WhatsApp',
    waModalDesc: 'Tampal pengumuman ini ke kumpulan WhatsApp supaya pelajar terus klik pautan kedai anda untuk memesan dan mengimbas QR!',
    waCopyBtn: 'Salin Teks Pengumuman',
    waCopiedToast: 'Pengumuman menu disalin!',

    // Rider Standalone Page (rider.html — Same-Location Batch Delivery!)
    riderPageTitle: 'Panel Penghantar Makanan · UniBite UniMAP',
    riderInvalidLinkTitle: 'Pautan Penghantar Tidak Sah Atau Telah Ditukar',
    riderInvalidLinkDesc: 'Sila minta pautan penghantar terkini daripada pemilik kedai untuk mengakses senarai penghantaran.',
    riderStoreBanner: 'Penghantar Rasmi Kedai: {store}',
    riderBatchSectionTitle: 'Pesanan Mengikut Lokasi Kampus (Gabung Penghantaran Lokasi Sama)',
    riderBatchSectionDesc: 'Pesanan dikumpulkan secara automatik mengikut lokasi asrama/fakulti UniMAP Pauh Putra. Anda boleh tunggu pesanan lokasi sama siap dimasak dan tekan "Mula Hantar Semua Lokasi Ini" serentak!',
    riderEmptyBatch: 'Tiada pesanan menunggu penghantaran buat masa ini.',
    riderCookingAtSameSpot: 'Perhatian: Ada {count} lagi pesanan ke lokasi sama masih sedang dimasak di dapur!',
    riderStartBatchBtn: 'Mula Hantar Semua Pesanan Siap Di Lokasi Ini ({count})',
    riderStartSingleBtn: 'Mula Hantar Pesanan Ini',
    riderActiveSectionTitle: 'Penghantaran Sedang Berjalan (Kongsi GPS & Daftar Tiba)',
    riderEmptyActive: 'Tiada penghantaran aktif di jalan raya sekarang.',
    riderLiveWatchStartBtn: 'Hidupkan Perkongsian GPS Telefon Sebenar (Semua Pesanan Aktif)',
    riderLiveWatchStopBtn: 'Henti Kongsi GPS',
    riderLiveWatchingBadge: 'GPS Telefon Sebenar Sedang Dikongsi Secara Langsung…',
    riderOpenGoogleMapsNav: 'Navigasi Peta Google',
    riderTestMoveLabel: 'Kawalan Ujian Pergerakan Jalan:',
    riderGpsUpdatedToast: 'Kedudukan GPS penghantar dikemas kini kepada pelajar!',
    riderCheckinNotePlaceholder: 'Catatan ketibaan (cth: Diserahkan di lobi asrama)',
    riderCheckinSubmitBtn: 'Sahkan Daftar Tiba & Selesaikan Pesanan',
    riderCheckinSuccessToast: 'Daftar tiba disahkan! Pesanan telah ditandakan selesai.'
  },

  zh: {
    pageTitle: '校园食刻 · 玻璃市大学 UniMAP Pauh 校区外卖平台',
    brandName: '校园食刻 UniMAP',
    brandSubtitle: '玻璃市大学 Pauh Putra 校区专属点餐与配送平台',
    langGroupAria: '语言切换',
    closeBtn: '关闭',
    currencyFormat: '{amount} 令吉',
    fileChooseQrBtn: '选择收款二维码图片',
    fileChooseReceiptBtn: '选择付款截图图片',
    fileChooseMenuPhotoBtn: '拍照或选择菜单图片',
    fileStatusSelected: '图片已成功载入',
    fileStatusNone: '尚未选择图片',
    merchantQrRequiredToCreateToast: '必填提示：请先上传你的商家收款二维码图片后才能创建店铺！',
    mTabOrders: '实时接单',
    mTabMenu: '今日菜单与扫菜单',
    mTabSettings: '店铺设置·收款码·骑手',
    waNoActiveDishesNote: '（今日菜单暂未上架菜品，请先在菜单页添加）',

    // Navigation & Auth
    navChooseVendorTab: '选择商家',
    navMyOrdersTab: '我的订单',
    authSignInBtn: '谷歌账号登录',
    authModalTitle: '学生账号登录（登录后即可下单）',
    authModalDesc: '请使用你的 Google 账号登录，并填写联系电话以便外卖员送达宿舍楼下时联系你。',
    authGoogleActionBtn: '使用 Google 账号一键登录',
    authLogoutBtn: '退出账号',
    authNameLabel: '学生姓名 / 称呼',
    authNamePlaceholder: '例如：陈同学',
    authPhoneLabel: '联系电话 / WhatsApp（必填）',
    authPhonePlaceholder: '例如：012-3456789',
    authDefaultSpotLabel: '默认送达地点（UniMAP Pauh 校区）',
    authSaveProfileBtn: '保存学生资料',
    authProfileSavedToast: '个人资料已保存至你的云端账户文件！现在可以开始下单了。',
    authNeedLoginToast: '请先登录 Google 账号并保存联系电话后再下单。',
    authInvalidPhoneToast: '请填写真实姓名与至少 8 位有效电话号码。',
    authBlockedWarning: '该账号已被平台管理员暂停下单权限。',
    authDomainHelp: '请确认已在 Firebase 控制台 -> Authentication 开启 Google 登录，并在 Settings -> Authorized domains 添加当前网站域名。',
    devLocalLoginTitle: '本地开发测试登录（仅本地调试使用）',
    devLocalEmailPlaceholder: '输入测试邮箱（如 merchant1@gmail.com）',
    devLocalLoginBtn: '测试登录',

    // Student Vendor Selection & Greyed-Out Closed Stores
    studentChooseVendorTitle: '选择 UniMAP Pauh 校区外卖商家',
    studentChooseVendorDesc: '营业中的商家可直接点击点餐；灰色暗淡的商家代表目前已打烊休息或已过今日截单时间，无法点击。',
    emptyVendorsNotice: '目前暂无商家开店上架。商家可前往商家后台使用 Google 账号一键绑定开店。',
    filterAll: '全部商家',
    filterDailyCutoff: '每日换菜（定时截单）',
    filterCodRegular: '常驻菜单商家',
    badgeOpenNow: '营业中',
    badgeClosedNow: '已打烊 / 休息中',
    badgeDailyMode: '每日配菜 · 定时截单',
    badgeCodMode: '常驻菜单',
    badgeHalal: '清真',
    badgeNonHalal: '非清真',
    badgeTopDish: '畅销',
    hoursLabel: '营业时间',
    todayDelayNoticeLabel: '今日营业动态',
    cutoffLabel: '截单时间',
    cutoffRemaining: '还剩 {time}',
    cutoffClosed: '今日已截单',
    storeTopDishesLabel: '本店畅销：',
    deliveryFeeLabel: '配送费',
    enterStoreMenuBtn: '进入看菜单下单',
    storeClosedBtnText: '当前休息中 · 暂停点餐',
    backToVendorsBtn: '返回商家列表',

    // Menu & Basket
    menuTodayHeader: '今日供应菜单',
    menuDishCount: '共 {count} 道餐品可点',
    soldCountText: '已售 {count} 份',
    addToCartBtn: '加购',
    addedToast: '已加入餐篮：{dish}',
    cartTitle: '我的点餐篮',
    cartEmpty: '餐篮为空，请从左侧菜单选择想吃的食物。',
    cartVendorNotice: '当前商家：{vendor}',
    cartClearBtn: '清空',
    cartPickupSpotLabel: '选择校园送达地点（UniMAP Pauh 校区）',
    cartNoteLabel: '口味或配送备注',
    cartNotePlaceholder: '例如：少饭、加辣、到了请打给我',
    cartSubtotalLabel: '餐品小计',
    cartTotalLabel: '应付总额',
    cartSwitchVendorConfirm: '餐篮里已有另一家店的餐品，是否清空并切换为当前商家？',
    cartProceedQrBtn: '下一步：扫码向商家付款',

    // QR Code Checkout Payment Modal
    qrPayModalTitle: '请扫描商家收款二维码完成付款',
    qrPayModalDesc: '下单直接扫码付款给商家，保障商家零坏账：请按下方应付金额扫码转账，然后上传付款成功截图（或填写收据参考尾号）即可提交订单！',
    qrDownloadBtn: '保存收款二维码图片',
    qrAmountToPay: '本次应付金额',
    qrUploadReceiptLabel: '上传付款成功截图凭证（推荐，商家一眼核实）',
    qrRefNumberLabel: '或填写转账单号后 4 位 / 参考编号',
    qrRefNumberPlaceholder: '例如：8942',
    qrConfirmSubmitOrderBtn: '我已完成扫码付款 · 立即提交订单',
    qrMissingProofToast: '请先上传付款截图或填写转账参考尾号，以便商家确认收款！',
    qrNoMerchantQrToast: '该商家尚未上传收款二维码，暂时无法结账。',
    orderSuccessToast: '订单与付款凭证已提交！商家确认收款后将立即为你制作。',

    // Order Status & Batch Delivery / Live Map Rules
    myOrdersTitle: '我的外卖进度与实时地图追踪',
    myOrdersEmpty: '你目前还没有下过订单。',
    orderIdLabel: '订单号',
    orderPinLabel: '取餐码',
    orderSpotLabel: '送达地点',
    orderReceiptRefLabel: '付款凭证尾号',
    viewReceiptImgBtn: '查看已传付款截图',

    statusAwaitingVerify: '已付待商家核实收款',
    statusPreparing: '已核实收款 · 厨房准备中',
    statusReadyBatch: '已准备好，等待配送（等候同路线拼单出发）',
    statusDelivering: '配送中（实时显示外卖员真实位置）',
    statusCompleted: '外卖员已打卡送达 · 已完成',

    step1Short: '已付待核',
    step2Short: '准备中',
    step3Short: '等待配送',
    step4Short: '配送中',
    step5Short: '打卡送达',

    bannerAwaitingVerify: '你的扫码付款凭证已送达商家后台，等待商家确认收款后开始制作…',
    bannerPreparing: '商家已核实收款！厨房正在为你现做餐品…',
    bannerReadyBatch: '餐品已做好打包保温中！正在等待同地点顺路订单一起装车；一旦外卖员点击出发进入「配送中」，下方将立即为你开启实时街道地图定位。',
    bannerDelivering: '外卖员已出发正在赶往你的宿舍/学院！可在下方真实街道地图查看外卖员实时位置。',
    bannerCompleted: '外卖员已抵达并完成送达打卡证明，祝你用餐愉快！',

    // Map & Proof
    mapRealTitle: 'UniMAP Pauh 校区实时街道地图',
    mapLegendVendor: '商家位置',
    mapLegendRider: '外卖员实时位置',
    mapLegendDest: '送达地点',
    mapDistanceEta: '距你约 {meters} 米 · 预计 {mins} 分钟送达',
    mapArrivedText: '外卖员已抵达你的目的地附近！',
    mapLastPing: '{sec} 秒前更新定位',
    riderProofCardTitle: '外卖员送达打卡证明',
    riderProofTime: '送达打卡时间',
    riderProofNote: '送达备注',

    // Merchant Workspace
    merchantPageTitle: '商家店铺管理后台 · 校园食刻 UniMAP',
    merchantAuthGateTitle: '商家 Google 账号登录（一号一店唯一绑定）',
    merchantAuthGateDesc: '请使用商家本人的 Google 账号登录。每个 Google 账号永久唯一绑定一家店面，所有店铺资料、二维码与菜单独立保存在你的云端账户文件中。',
    merchantSetupTitle: '首次开店登记（将永久绑定你当前的 Google 账号）',
    merchantSetupDesc: '当前 Google 账号（{email}）尚未绑定店铺，填写以下资料即可在 UniMAP Pauh 校区开店接单。',
    merchantStoreNameLabel: '店铺名称',
    merchantStoreNamePlaceholder: '例如：Pauh 香脆炸鸡椰浆饭档',
    merchantCategoryLabel: '主打餐品简介',
    merchantCategoryPlaceholder: '例如：每日现做便当 / 马来经济饭',
    merchantCreateStoreBtn: '立即创建并绑定我的唯一店铺',
    merchantStoreCreatedToast: '开店成功！该店铺已唯一绑定至你的 Google 账号。',

    // Merchant Dashboard Controls
    merchantStatsOrders: '累计订单数',
    merchantStatsRevenue: '累计营业额',
    merchantStatsPending: '待处理订单',
    merchantShareWaBtn: '生成 WhatsApp 群菜单通知',
    merchantOpenStatusCardTitle: '营业开关、具体营业时间、延迟通知与收款二维码',
    merchantToggleOpenLabel: '当前开店状态',
    merchantStatusOpenOpt: '正常营业中（学生可点击下单）',
    merchantStatusClosedOpt: '暂停营业 / 已打烊（学生端自动变灰不可点）',
    merchantOpenTimeLabel: '每日开档时间',
    merchantCloseTimeLabel: '每日收档时间',
    merchantDelayNoticeLabel: '今日临时动态 / 延迟营业通知（选填，学生端直接可见）',
    merchantDelayNoticePlaceholder: '例如：今日因大雨延迟至 12:30 开档 / 今日提早卖完收档',
    merchantModeSelectLabel: '接单模式',
    merchantModeOptionCutoff: '每日换菜模式（设每日截单时间）',
    merchantModeOptionCod: '常驻菜单模式（营业时间内随时可点）',
    merchantCutoffInputLabel: '每日截单时间',
    merchantOptionalFeeLabel: '配送费（留空或填 0 则无配送费，学生端不显示）',
    merchantQrUploadLabel: '上传商家收款二维码图片（DuitNow / TNG QR — 必传，学生下单时弹出扫码）',
    merchantQrMissingWarn: '请务必上传你的收款二维码图片，否则学生结账时无法扫码付款！',
    merchantSaveSettingsBtn: '保存全部营业设置与收款码',
    merchantSettingsSavedToast: '营业时间、今日动态与收款二维码已实时保存至云端！',

    // Rider Link Sharing Card
    merchantRiderCardTitle: '外送员专属免登配送链接（解决外送员无需登录商家账号问题）',
    merchantRiderCardDesc: '无需把你的 Google 账号密码给外送员！直接复制下方专属链接发给跑腿/外送员，他点开只能看已打包待送订单、同地点合并拼单出发、共享手机 GPS 与送达打卡，无法修改你的菜单和收款码！',
    merchantCopyRiderLinkBtn: '一键复制外送员专属链接',
    merchantOpenRiderPageBtn: '直接打开外送员配送页',
    merchantResetRiderLinkBtn: '更换新链接（作废旧链接）',
    merchantRiderLinkCopiedToast: '外送员专属链接已复制！直接发到外送员 WhatsApp 即可。',
    merchantRiderTokenResetToast: '已生成全新外送员通行链接，旧链接已立即失效！',

    // Merchant Orders & Receipt Verification
    merchantLiveOrdersTitle: '实时订单与扫码收款核实看板',
    merchantTallyTitle: '厨房待制作菜品自动汇总',
    merchantTallyEmpty: '当前没有待制作的菜品',
    merchantNoOrders: '目前还没有收到订单。',
    merchantVerifyPayBtn: '已核实收款 · 开始准备制作',
    merchantMarkReadyBtn: '已做好打包 · 移交等待配送池',
    merchantWaitingBatchHint: '已打包就绪 — 可在外送员配送页按同地点一键合并出发',

    // Merchant Menu, Vault & OCR Scanner
    merchantMenuMgrTitle: '今日菜单管理、历史放菜记忆库与「拍照扫菜单自动导入」',
    merchantScanMenuBtn: '拍照扫菜单图片 / 批量识别导入',
    merchantDishInputLabel: '菜品名称（点击或输入自动跳出以前做过的历史放菜）',
    merchantDishInputPlaceholder: '输入菜名，或直接点击选择以前做过的放菜…',
    merchantAutocompleteHeader: '匹配到历史放菜库（点击一键重新上架）：',
    merchantDishPriceLabel: '单价（令吉）',
    merchantDishDescLabel: '配菜说明（选填）',
    merchantDishDescPlaceholder: '例如：附荷包蛋与青菜',
    merchantAddDishSubmitBtn: '上架今日菜单（并存入历史库）',
    merchantTodayActiveTitle: '今日正在售卖菜单',
    merchantRemoveFromTodayBtn: '今日下架',
    merchantVaultTitle: '已保存的历史放菜记忆库',
    merchantVaultOnMenuTag: '上架中',
    merchantVaultRestoreBtn: '一键上架',
    merchantDishRestoredToast: '已从历史库恢复上架：{dish}',
    merchantDishRemovedToast: '已从今日下架（仍保留在历史库中）：{dish}',
    merchantDishCreatedToast: '菜品已上架并永久存入历史记忆库！',
    merchantDishValidationWarn: '请填写完整的菜品名称与有效价格。',
    merchantBestSellerChartTitle: '本店畅销菜品销量排行',

    // OCR Menu Scanner Modal
    scanModalTitle: '智能扫描纸质菜单图片 / 批量文字一键导入系统',
    scanModalDesc: '上传或拍照你的实体菜单照片（自动运行免费中英马 OCR 文字识别），或直接粘贴以前发在 WhatsApp 群的菜单文字，系统会自动拆分菜名与价格，无需逐个手打！',
    scanUploadPhotoLabel: '第一步：拍照或选择菜单图片进行自动文字识别',
    scanOcrRunningText: '正在扫描识别菜单图片中的文字与价格（{pct}%），请稍候…',
    scanRawTextLabel: '识别结果 / 或直接在此粘贴群菜单文字（每行一道菜+价格）',
    scanRawTextPlaceholder: '咸蛋鸡丁饭 RM 9.50\n宫保鸡丁饭 RM 8.80\n印度拉茶 RM 3.50',
    scanParseBtn: '智能提取菜名与价格',
    scanPreviewHeader: '已识别出 {count} 道菜品（可直接微调后一键导入）：',
    scanImportAllBtn: '一键全部导入今日菜单与历史库',
    scanImportedToast: '太棒了！已成功批量导入 {count} 道菜品！',
    scanNoItemsWarn: '未识别到包含价格的菜品行，请确保每行末尾带有数字价格（如：椰浆饭 8.50）。',

    // WhatsApp Share Modal
    waModalTitle: '一键复制今日菜单到 WhatsApp 外卖群',
    waModalDesc: '将自动排版好的今日菜单与本店直达链接发进群里，学生点开直接扫码付款下单！',
    waCopyBtn: '复制群通知文案',
    waCopiedToast: '菜单文案已复制！',

    // Rider Standalone Page
    riderPageTitle: '外送员专属配送与同地拼单端 · 校园食刻 UniMAP',
    riderInvalidLinkTitle: '外送员配送链接无效或已被商家重置',
    riderInvalidLinkDesc: '请向店铺老板索取最新的外送员专属配送链接。',
    riderStoreBanner: '当前服务店铺：{store}',
    riderBatchSectionTitle: '待配送池 · 按 UniMAP 送达地点自动归类拼单',
    riderBatchSectionDesc: '系统已将做好打包的订单按宿舍/学院地点自动归组。若同一地点还有厨房正在煮的订单也会提醒你，做好后即可一键同批装车出发！',
    riderEmptyBatch: '目前没有等待取餐出发的订单。',
    riderCookingAtSameSpot: '同地点拼单提醒：厨房还有 {count} 单送往该同一地点的食物正在准备中，可稍候一起送！',
    riderStartBatchBtn: '同地点一键合并出发配送（共 {count} 单）',
    riderStartSingleBtn: '单独配送此单',
    riderActiveSectionTitle: '配送中订单（实时共享手机 GPS 与送达打卡）',
    riderEmptyActive: '当前没有正在路上的配送单。',
    riderLiveWatchStartBtn: '开启手机真实 GPS 持续定位（同步给所有配送中学生）',
    riderLiveWatchStopBtn: '停止共享 GPS',
    riderLiveWatchingBadge: '正在实时上传你的手机真实道路 GPS 位置…',
    riderOpenGoogleMapsNav: '打开 Google Maps 导航',
    riderTestMoveLabel: '室内测试路线推进控制：',
    riderGpsUpdatedToast: '已向配送中订单实时同步最新地图位置！',
    riderCheckinNotePlaceholder: '选填送达说明（如：已放宿舍大厅取餐台并通知）',
    riderCheckinSubmitBtn: '确认已送达打卡 · 完结此单',
    riderCheckinSuccessToast: '送达打卡成功！该订单已完结。'
  },

  en: {
    pageTitle: 'UniBite · UniMAP Pauh Putra Campus Food Platform',
    brandName: 'UniBite UniMAP',
    brandSubtitle: 'Campus Food Ordering & Delivery Hub for UniMAP Pauh Putra, Perlis',
    langGroupAria: 'Language Switcher',
    closeBtn: 'Close',
    currencyFormat: 'RM {amount}',
    fileChooseQrBtn: 'Choose QR Code Image',
    fileChooseReceiptBtn: 'Choose Receipt Image',
    fileChooseMenuPhotoBtn: 'Snap / Choose Menu Photo',
    fileStatusSelected: 'Image uploaded & ready',
    fileStatusNone: 'No image selected',
    merchantQrRequiredToCreateToast: 'Required: Please upload your Payment QR Code image before creating your store!',
    mTabOrders: 'Live Orders',
    mTabMenu: 'Menu & Scanner',
    mTabSettings: 'Settings, QR & Rider',
    waNoActiveDishesNote: '(No active dishes published on today menu yet)',

    // Navigation & Auth
    navChooseVendorTab: 'Choose Store',
    navMyOrdersTab: 'My Orders',
    authSignInBtn: 'Google Sign-In',
    authModalTitle: 'Student Account Sign-In (Required to Order)',
    authModalDesc: 'Sign in with your Google account and save your phone number so the delivery rider can reach you upon arriving at your hostel.',
    authGoogleActionBtn: 'Sign In with Google Account',
    authLogoutBtn: 'Sign Out',
    authNameLabel: 'Student Full Name',
    authNamePlaceholder: 'e.g. Jason Lim',
    authPhoneLabel: 'Mobile / WhatsApp Number (Required)',
    authPhonePlaceholder: 'e.g. 012-3456789',
    authDefaultSpotLabel: 'Default Drop-off Point (UniMAP Pauh Putra)',
    authSaveProfileBtn: 'Save Student Profile',
    authProfileSavedToast: 'Profile saved to your personal cloud document! You can now place orders.',
    authNeedLoginToast: 'Please sign in with Google and save your phone number before placing an order.',
    authInvalidPhoneToast: 'Please enter your name and a valid phone number (at least 8 digits).',
    authBlockedWarning: 'This account has been suspended by the platform administrator.',
    authDomainHelp: 'Ensure Google Sign-In is enabled and this website domain is added under Firebase Console -> Authentication -> Settings -> Authorized domains.',
    devLocalLoginTitle: 'Local Dev Test Login (For development testing only)',
    devLocalEmailPlaceholder: 'Enter test email (e.g. store1@gmail.com)',
    devLocalLoginBtn: 'Test Sign In',

    // Student Vendor Selection & Greyed-Out Closed Stores
    studentChooseVendorTitle: 'Choose a UniMAP Pauh Putra Food Vendor',
    studentChooseVendorDesc: 'Open stores can be clicked to order; greyed-out stores are currently closed or past today order cutoff.',
    emptyVendorsNotice: 'No vendors registered yet. Campus vendors can sign in on the Merchant page to open their store.',
    filterAll: 'All Vendors',
    filterDailyCutoff: 'Daily Rotating Menu (Cutoff)',
    filterCodRegular: 'Regular Menu',
    badgeOpenNow: 'Open Now',
    badgeClosedNow: 'Closed Now',
    badgeDailyMode: 'Daily Menu · Cutoff',
    badgeCodMode: 'Regular Menu',
    badgeHalal: 'Halal',
    badgeNonHalal: 'Non-Halal',
    badgeTopDish: 'Best Seller',
    hoursLabel: 'Business Hours',
    todayDelayNoticeLabel: 'Today Notice',
    cutoffLabel: 'Order Cutoff',
    cutoffRemaining: '{time} left',
    cutoffClosed: 'Cutoff Passed',
    storeTopDishesLabel: 'Popular:',
    deliveryFeeLabel: 'Delivery Fee',
    enterStoreMenuBtn: 'Open Menu & Order',
    storeClosedBtnText: 'Currently Closed',
    backToVendorsBtn: 'Back to All Vendors',

    // Menu & Basket
    menuTodayHeader: 'Today Available Menu',
    menuDishCount: '{count} dishes available',
    soldCountText: '{count} sold',
    addToCartBtn: 'Add',
    addedToast: 'Added to basket: {dish}',
    cartTitle: 'Order Basket',
    cartEmpty: 'Your basket is empty. Pick dishes from the menu on the left.',
    cartVendorNotice: 'Vendor: {vendor}',
    cartClearBtn: 'Clear',
    cartPickupSpotLabel: 'Drop-off Point (UniMAP Pauh Putra)',
    cartNoteLabel: 'Order Remarks',
    cartNotePlaceholder: 'e.g. Less rice, extra spicy, call on arrival',
    cartSubtotalLabel: 'Items Subtotal',
    cartTotalLabel: 'Total Payable',
    cartSwitchVendorConfirm: 'Your basket contains dishes from another store. Clear basket and switch to this store?',
    cartProceedQrBtn: 'Proceed to Scan Merchant QR & Pay',

    // QR Code Checkout Payment Modal
    qrPayModalTitle: 'Scan Merchant Payment QR Code',
    qrPayModalDesc: 'Scan the merchant QR code below to pay the exact order total directly to the vendor, then upload your payment receipt screenshot or enter the receipt reference digits.',
    qrDownloadBtn: 'Download QR Image',
    qrAmountToPay: 'Total Amount to Pay',
    qrUploadReceiptLabel: 'Upload Payment Receipt Screenshot (Recommended)',
    qrRefNumberLabel: 'Or Enter Receipt Reference / Last 4 Digits',
    qrRefNumberPlaceholder: 'e.g. 8942',
    qrConfirmSubmitOrderBtn: 'I Have Paid · Submit Order Now',
    qrMissingProofToast: 'Please upload your payment receipt screenshot or enter the receipt reference number first.',
    qrNoMerchantQrToast: 'This merchant has not uploaded a payment QR code yet.',
    orderSuccessToast: 'Order & payment proof submitted! The merchant will verify and start preparing shortly.',

    // Order Status & Batch Delivery / Live Map Rules
    myOrdersTitle: 'My Orders & Live Delivery Tracker',
    myOrdersEmpty: 'You have not placed any orders yet.',
    orderIdLabel: 'Order',
    orderPinLabel: 'Pickup PIN',
    orderSpotLabel: 'Drop-off Point',
    orderReceiptRefLabel: 'Receipt Ref',
    viewReceiptImgBtn: 'View Receipt Image',

    statusAwaitingVerify: 'Awaiting Merchant Payment Verification',
    statusPreparing: 'Payment Verified · Preparing in Kitchen',
    statusReadyBatch: 'Ready & Packed · Waiting for Batch Dispatch',
    statusDelivering: 'Out for Delivery (Live Driver GPS Active)',
    statusCompleted: 'Delivered & Checked In',

    step1Short: 'Paid',
    step2Short: 'Preparing',
    step3Short: 'Ready',
    step4Short: 'On the Way',
    step5Short: 'Delivered',

    bannerAwaitingVerify: 'Your QR payment proof was sent — waiting for the merchant to confirm receipt…',
    bannerPreparing: 'Payment verified! Kitchen is preparing your food fresh…',
    bannerReadyBatch: 'Your food is packed and ready! Waiting for same-route orders to load together. Live driver street map activates automatically once the rider departs.',
    bannerDelivering: 'Your rider is on the road! Track the live driver position on the UniMAP Pauh Putra street map below.',
    bannerCompleted: 'Rider has arrived and completed delivery check-in. Enjoy your meal!',

    // Map & Proof
    mapRealTitle: 'UniMAP Pauh Putra Live Street Map',
    mapLegendVendor: 'Store Kitchen',
    mapLegendRider: 'Live Driver GPS',
    mapLegendDest: 'Student Drop-off',
    mapDistanceEta: '~{meters}m away · Est. arrival in {mins} min',
    mapArrivedText: 'Driver has arrived at your drop-off location!',
    mapLastPing: 'GPS updated {sec}s ago',
    riderProofCardTitle: 'Proof of Delivery Check-In',
    riderProofTime: 'Delivered At',
    riderProofNote: 'Delivery Note',

    // Merchant Workspace
    merchantPageTitle: 'Merchant Store Hub · UniBite UniMAP',
    merchantAuthGateTitle: 'Merchant Sign-In (1 Google Account = 1 Store)',
    merchantAuthGateDesc: 'Sign in with your Google account to manage your store, operating hours, payment QR code, and daily menu. One Google account permanently binds to one store.',
    merchantSetupTitle: 'Register Your Store (Permanently Bound to This Google Account)',
    merchantSetupDesc: 'Your Google account ({email}) does not have a store yet. Fill in the details below to open your store for UniMAP Pauh Putra.',
    merchantStoreNameLabel: 'Store Name',
    merchantStoreNamePlaceholder: 'e.g. Pauh Crispy Chicken Rice',
    merchantCategoryLabel: 'Food Category / Tagline',
    merchantCategoryPlaceholder: 'e.g. Daily Home Bento & Local Favorites',
    merchantCreateStoreBtn: 'Create & Bind My Store',
    merchantStoreCreatedToast: 'Store created and permanently bound to your Google account!',

    // Merchant Dashboard Controls
    merchantStatsOrders: 'Total Orders',
    merchantStatsRevenue: 'Total Revenue',
    merchantStatsPending: 'Action Needed',
    merchantShareWaBtn: 'Copy WhatsApp Menu Post',
    merchantOpenStatusCardTitle: 'Open Status, Business Hours, Delay Notice & Payment QR',
    merchantToggleOpenLabel: 'Current Store Status',
    merchantStatusOpenOpt: 'Open for Orders',
    merchantStatusClosedOpt: 'Closed (Greyed out & disabled for students)',
    merchantOpenTimeLabel: 'Opening Time',
    merchantCloseTimeLabel: 'Closing Time',
    merchantDelayNoticeLabel: 'Today Delay / Special Notice (Optional)',
    merchantDelayNoticePlaceholder: 'e.g. Opening delayed to 12:30 PM today due to heavy rain',
    merchantModeSelectLabel: 'Ordering Mode',
    merchantModeOptionCutoff: 'Daily Rotating Menu (With daily cutoff time)',
    merchantModeOptionCod: 'Regular Menu (No cutoff restriction)',
    merchantCutoffInputLabel: 'Daily Cutoff Time',
    merchantOptionalFeeLabel: 'Optional Delivery Fee (Leave 0 for no delivery fee)',
    merchantQrUploadLabel: 'Merchant Payment QR Code (DuitNow / TNG eWallet — Required)',
    merchantQrMissingWarn: 'Please upload your Payment QR Code image so students can scan and pay at checkout!',
    merchantSaveSettingsBtn: 'Save Store Settings & QR Code',
    merchantSettingsSavedToast: 'Store hours, status notice, and Payment QR saved live!',

    // Rider Link Sharing Card
    merchantRiderCardTitle: 'Dedicated Rider Dispatch Link (No Google Login Required for Riders)',
    merchantRiderCardDesc: 'Never share your personal Google login with riders! Send this dedicated dispatch link to your runner: they can only view packed orders, batch same-location deliveries, stream live GPS, and submit arrival check-ins.',
    merchantCopyRiderLinkBtn: 'Copy Rider Dispatch Link',
    merchantOpenRiderPageBtn: 'Open Rider Dispatch Page',
    merchantResetRiderLinkBtn: 'Reset Link (Revoke Old)',
    merchantRiderLinkCopiedToast: 'Rider dispatch link copied! Share it with your rider on WhatsApp.',
    merchantRiderTokenResetToast: 'Generated a new rider link — previous link is now revoked!',

    // Merchant Orders & Receipt Verification
    merchantLiveOrdersTitle: 'Incoming Orders & QR Receipt Verification',
    merchantTallyTitle: 'Auto Kitchen Dish Tally',
    merchantTallyEmpty: 'No dishes currently waiting to be cooked',
    merchantNoOrders: 'No orders received yet.',
    merchantVerifyPayBtn: 'Confirm Payment Received & Start Cooking',
    merchantMarkReadyBtn: 'Mark Packed & Ready for Dispatch',
    merchantWaitingBatchHint: 'Packed & ready — dispatch singly or in a same-spot batch via Rider Page',

    // Merchant Menu, Vault & OCR Scanner
    merchantMenuMgrTitle: 'Daily Menu, Saved Dish Vault & Smart Menu Photo Scanner',
    merchantScanMenuBtn: 'Scan Menu Photo / Bulk Import',
    merchantDishInputLabel: 'Dish Name (Click or type to suggest previously cooked dishes)',
    merchantDishInputPlaceholder: 'Type dish name or pick from your saved history…',
    merchantAutocompleteHeader: 'Matched from Saved Dish Vault (Click to re-activate):',
    merchantDishPriceLabel: 'Price (RM)',
    merchantDishDescLabel: 'Short Description (Optional)',
    merchantDishDescPlaceholder: 'e.g. Served with fried egg & greens',
    merchantAddDishSubmitBtn: 'Publish to Today Menu (& Save to Vault)',
    merchantTodayActiveTitle: 'Active Today Menu',
    merchantRemoveFromTodayBtn: 'Remove Today',
    merchantVaultTitle: 'Saved Dish History Vault',
    merchantVaultOnMenuTag: 'Active',
    merchantVaultRestoreBtn: 'Activate',
    merchantDishRestoredToast: 'Restored dish to today menu: {dish}',
    merchantDishRemovedToast: 'Removed from today menu (kept in history vault): {dish}',
    merchantDishCreatedToast: 'Dish published and saved to your history vault!',
    merchantDishValidationWarn: 'Please enter a valid dish name and price.',
    merchantBestSellerChartTitle: 'Store Best-Selling Dishes',

    // OCR Menu Scanner Modal
    scanModalTitle: 'Smart Menu Photo OCR Scanner & Bulk Text Importer',
    scanModalDesc: 'Snap or upload a photo of your printed/written menu for automatic OCR text recognition, or paste a text menu list from WhatsApp to auto-extract dish names and prices!',
    scanUploadPhotoLabel: 'Step 1: Snap or Select Menu Photo for Auto-OCR',
    scanOcrRunningText: 'Scanning menu image text ({pct}%)… Please wait.',
    scanRawTextLabel: 'Recognized Lines / Or Paste Menu List (One dish + price per line)',
    scanRawTextPlaceholder: 'Salted Egg Chicken Rice RM 9.50\nKung Pao Chicken Rice RM 8.80\nIced Milk Tea RM 3.50',
    scanParseBtn: 'Detect Dishes & Prices',
    scanPreviewHeader: 'Detected Menu Items ({count} dishes):',
    scanImportAllBtn: 'Import All to Today Menu',
    scanImportedToast: 'Successfully imported {count} dishes into your menu!',
    scanNoItemsWarn: 'No "Dish Name + Price" lines detected. Make sure each line ends with a price like "Chicken Rice 8.50".',

    // WhatsApp Share Modal
    waModalTitle: 'Copy Today Menu Announcement to WhatsApp Group',
    waModalDesc: 'Share this formatted menu & direct store link into your WhatsApp group so students order and scan your QR directly!',
    waCopyBtn: 'Copy Announcement Text',
    waCopiedToast: 'Menu announcement copied!',

    // Rider Standalone Page
    riderPageTitle: 'Rider Delivery & Batch Dispatch · UniBite UniMAP',
    riderInvalidLinkTitle: 'Invalid or Revoked Rider Dispatch Link',
    riderInvalidLinkDesc: 'Please request the latest rider dispatch link from the store owner.',
    riderStoreBanner: 'Active Delivery Store: {store}',
    riderBatchSectionTitle: 'Packed Queue Grouped by UniMAP Drop-off Spot (Batch Delivery)',
    riderBatchSectionDesc: 'Orders are automatically grouped by UniMAP Pauh Putra destination. If another order for the exact same hostel is still cooking, you can wait and dispatch them together in one trip!',
    riderEmptyBatch: 'No packed orders waiting for pickup right now.',
    riderCookingAtSameSpot: 'Same-Spot Alert: {count} more order(s) for this exact drop-off spot are still being cooked!',
    riderStartBatchBtn: 'Start Batch Delivery for All Ready Orders Here ({count})',
    riderStartSingleBtn: 'Deliver This Order Now',
    riderActiveSectionTitle: 'Out for Delivery (Live Phone GPS & Arrival Check-In)',
    riderEmptyActive: 'No active deliveries on the road right now.',
    riderLiveWatchStartBtn: 'Start Live Phone GPS Streaming (Updates All Active Orders)',
    riderLiveWatchStopBtn: 'Stop Live GPS',
    riderLiveWatchingBadge: 'Streaming real smartphone GPS coordinates live…',
    riderOpenGoogleMapsNav: 'Open Google Maps Nav',
    riderTestMoveLabel: 'Indoor Route Movement Test:',
    riderGpsUpdatedToast: 'Live rider GPS position updated on student maps!',
    riderCheckinNotePlaceholder: 'Optional arrival note (e.g. Handed over at hostel lobby)',
    riderCheckinSubmitBtn: 'Confirm Arrival Check-In · Complete Order',
    riderCheckinSuccessToast: 'Arrival check-in recorded! Order marked completed.'
  }
};

export function translate(lang, key, vars = {}) {
  const activeLang = SUPPORTED_LANGS.includes(lang) ? lang : DEFAULT_USER_LANG;
  const dict = I18N[activeLang] || I18N[DEFAULT_USER_LANG];
  let template = dict[key];
  if (template === undefined) {
    template = I18N.ms[key] || I18N.en[key] || I18N.zh[key] || key;
  }
  return Object.entries(vars).reduce(
    (str, [k, v]) => str.replaceAll(`{${k}}`, String(v)),
    template
  );
}

export function localizeField(lang, obj) {
  if (!obj) return '';
  if (typeof obj === 'string') return obj;
  const activeLang = SUPPORTED_LANGS.includes(lang) ? lang : DEFAULT_USER_LANG;
  return obj[activeLang] || obj.ms || obj.en || obj.zh || '';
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
  { ms: 'Nasi Lemak', zh: '椰浆饭', en: 'Coconut Rice' },
  { ms: 'Ayam Goreng', zh: '炸鸡', en: 'Fried Chicken' },
  { ms: 'Telur Masin', zh: '咸蛋', en: 'Salted Egg' },
  { ms: 'Kung Pao', zh: '宫保', en: 'Kung Pao' },
  { ms: 'Kari', zh: '咖喱', en: 'Curry' },
  { ms: 'Ayam', zh: '鸡肉', en: 'Chicken' },
  { ms: 'Daging', zh: '牛肉', en: 'Beef' },
  { ms: 'Kambing', zh: '羊肉', en: 'Mutton' },
  { ms: 'Ikan', zh: '鱼', en: 'Fish' },
  { ms: 'Udang', zh: '虾', en: 'Prawn' },
  { ms: 'Tauhu', zh: '豆腐', en: 'Tofu' },
  { ms: 'Telur', zh: '鸡蛋', en: 'Egg' },
  { ms: 'Sayur', zh: '时蔬', en: 'Greens' },
  { ms: 'Nasi', zh: '饭', en: 'Rice' },
  { ms: 'Mee', zh: '面', en: 'Noodles' },
  { ms: 'Teh', zh: '茶', en: 'Tea' },
  { ms: 'Ais', zh: '冰', en: 'Iced' },
  { ms: 'Pedas', zh: '香辣', en: 'Spicy' }
];

export function buildTrilingualText(rawText, sourceLang = DEFAULT_USER_LANG) {
  const clean = String(rawText || '').trim();
  if (!clean) return { ms: '', zh: '', en: '' };

  // Keep user's exact dish/store name cleanly while mapping recognized food words when switching languages
  const result = { ms: clean, zh: clean, en: clean };
  for (const targetLang of SUPPORTED_LANGS) {
    if (targetLang === sourceLang) continue;
    let mapped = clean;
    let matched = false;
    for (const term of FOOD_GLOSSARY) {
      if (mapped.toLowerCase().includes(term[sourceLang].toLowerCase())) {
        const regex = new RegExp(term[sourceLang], 'gi');
        mapped = mapped.replace(regex, (targetLang === 'zh' ? '' : ' ') + term[targetLang]);
        matched = true;
      }
    }
    if (matched) {
      result[targetLang] = mapped.replace(/\s+/g, ' ').trim();
    }
  }
  return result;
}
