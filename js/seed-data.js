// 100% Trilingual (zh / en / ms) Campus Vendors, Saved Dish Vaults, Campus GPS Locations & Initial Live Orders

export const CAMPUS_SPOTS = [
  {
    id: 'spot-hostel-a',
    name: {
      zh: '第一学生宿舍楼大厅',
      en: 'Student Hostel Block A Lobby',
      ms: 'Lobi Kolej Kediaman Blok A'
    },
    shortName: {
      zh: '第一宿舍楼',
      en: 'Hostel Block A',
      ms: 'Kolej Blok A'
    },
    x: 78,
    y: 26,
    lat: 3.1209,
    lng: 101.6538
  },
  {
    id: 'spot-hostel-b',
    name: {
      zh: '第二学生宿舍楼取餐架',
      en: 'Student Hostel Block B Pickup Shelf',
      ms: 'Rak Makanan Kolej Kediaman Blok B'
    },
    shortName: {
      zh: '第二宿舍楼',
      en: 'Hostel Block B',
      ms: 'Kolej Blok B'
    },
    x: 84,
    y: 54,
    lat: 3.1194,
    lng: 101.6552
  },
  {
    id: 'spot-hostel-c',
    name: {
      zh: '国际学生公寓南门',
      en: 'International Residence South Entrance',
      ms: 'Pintu Selatan Kediaman Antarabangsa'
    },
    shortName: {
      zh: '国际生公寓',
      en: 'Intl Residence',
      ms: 'Kediaman Antarabangsa'
    },
    x: 70,
    y: 78,
    lat: 3.1175,
    lng: 101.6541
  },
  {
    id: 'spot-library',
    name: {
      zh: '中央图书馆侧门休息区',
      en: 'Central Library Side Lounge',
      ms: 'Ruang Rehat Pintu Sisi Perpustakaan Utama'
    },
    shortName: {
      zh: '中央图书馆',
      en: 'Central Library',
      ms: 'Perpustakaan Utama'
    },
    x: 50,
    y: 44,
    lat: 3.1201,
    lng: 101.6519
  },
  {
    id: 'spot-eng',
    name: {
      zh: '工程与计算机学院走廊',
      en: 'Faculty of Engineering & Computing Concourse',
      ms: 'Ruang Legar Fakulti Kejuruteraan & Komputeran'
    },
    shortName: {
      zh: '工程学院楼',
      en: 'Engineering Faculty',
      ms: 'Fakulti Kejuruteraan'
    },
    x: 56,
    y: 16,
    lat: 3.1221,
    lng: 101.6523
  },
  {
    id: 'spot-guard',
    name: {
      zh: '大学北门保安亭外卖台',
      en: 'North Gate Guardhouse Delivery Counter',
      ms: 'Kaunter Penghantaran Pondok Pengawal Pintu Utara'
    },
    shortName: {
      zh: '北门保安亭',
      en: 'North Gate',
      ms: 'Pintu Utara'
    },
    x: 34,
    y: 18,
    lat: 3.1230,
    lng: 101.6501
  }
];

export function createInitialState() {
  return {
    vendors: [
      {
        id: 'v-uncle-lim',
        emoji: '🍱',
        mode: 'daily_cutoff', // daily changing menu with cutoff time & historical dish vault
        halal: false,
        cutoffTime: '17:30', // Late afternoon cutoff so it stays open for afternoon/evening testing
        deliveryFee: 0,
        kitchenCoords: { x: 18, y: 64 },
        name: {
          zh: '阿林叔每日家常便当（原三号宿舍外卖群）',
          en: 'Uncle Lim Daily Home Bento (Ex-Hostel 3 Group)',
          ms: 'Set Masakan Rumah Harian Pak Cik Lim (Kumpulan Asrama 3)'
        },
        categoryTag: {
          zh: '中式家常每日换菜 · 盒饭团购',
          en: 'Chinese Home-Style Daily Rotating Bento',
          ms: 'Set Lauk Masakan Cina Bertukar Setiap Hari'
        },
        scheduleNote: {
          zh: '每日截单后统一现炒，18:00 准时分批送达各宿舍楼',
          en: 'Cooked fresh right after cutoff, batch delivered to hostels at 18:00',
          ms: 'Dimasak segar selepas masa tutup, dihantar ke semua asrama pada 18:00'
        },
        riderName: {
          zh: '志豪（校园专线骑手）',
          en: 'Zhi Hao (Campus Express Rider)',
          ms: 'Zhi Hao (Penghantar Ekspres Kampus)'
        },
        // Saved Dish Vault: includes BOTH active dishes today AND historical dishes previously cooked!
        dishVault: [
          {
            id: 'd-lim-1',
            emoji: '🍗',
            price: 9.50,
            soldCount: 186,
            activeToday: true,
            name: {
              zh: '招牌咸蛋黄酥炸鸡丁饭',
              en: 'Signature Salted Egg Crispy Chicken Rice',
              ms: 'Nasi Ayam Rangup Telur Masin Istimewa'
            },
            desc: {
              zh: '金沙咸蛋黄现炒无骨鸡丁，附流心荷包蛋与清炒时蔬',
              en: 'Boneless crispy chicken coated in creamy salted egg sauce, with fried egg & greens',
              ms: 'Ayam rangup tanpa tulang bersalut sos telur masin berkrim, bersama telur mata & sayur'
            }
          },
          {
            id: 'd-lim-2',
            emoji: '🌶️',
            price: 8.80,
            soldCount: 152,
            activeToday: true,
            name: {
              zh: '宫保腰果鸡丁盖饭',
              en: 'Kung Pao Cashew Chicken Rice Bowl',
              ms: 'Nasi Ayam Kung Pao Kacang Gajus'
            },
            desc: {
              zh: '微辣香浓酱汁爆炒鸡腿肉配香脆腰果与青椒',
              en: 'Wok-seared chicken thigh in savory spicy glaze with roasted cashews & peppers',
              ms: 'Isi paha ayam masak sos pedas manis bersama kacang gajus panggang & lada benggala'
            }
          },
          {
            id: 'd-lim-3',
            emoji: '🥘',
            price: 7.90,
            soldCount: 118,
            activeToday: true,
            name: {
              zh: '肉碎麻婆嫩豆腐便当',
              en: 'Minced Meat Mapo Silken Tofu Bento',
              ms: 'Set Tauhu Lembut Mapo Daging Cincang'
            },
            desc: {
              zh: '超下饭香麻肉碎烩嫩豆腐，附卤蛋半颗与蒜蓉油麦菜',
              en: 'Aromatic braised silken tofu with minced meat sauce, braised egg & garlic greens',
              ms: 'Tauhu lembut masak sos daging cincang beraroma, telur rebus berempah & sayur bawang putih'
            }
          },
          {
            id: 'd-lim-4',
            emoji: '🍍',
            price: 9.00,
            soldCount: 94,
            activeToday: false, // Saved in Historical Dish Vault for 1-click re-add or autocomplete!
            name: {
              zh: '酸甜菠萝咕咾肉饭',
              en: 'Sweet & Sour Pineapple Crispy Meat Rice',
              ms: 'Nasi Daging Rangup Masam Manis Nanas'
            },
            desc: {
              zh: '鲜甜凤梨配外酥里嫩咕咾肉，开胃首选',
              en: 'Crispy tender bites tossed with juicy pineapple chunks in tangy sweet-sour glaze',
              ms: 'Ketulan daging rangup dimasak sos masam manis bersama potongan nanas segar'
            }
          },
          {
            id: 'd-lim-5',
            emoji: '🧈',
            price: 9.50,
            soldCount: 141,
            activeToday: false, // Saved in Historical Dish Vault!
            name: {
              zh: '奶香咖喱叶湿奶油鸡饭',
              en: 'Creamy Curry-Leaf Butter Milk Chicken Rice',
              ms: 'Nasi Ayam Mentega Susu Daun Kari'
            },
            desc: {
              zh: '浓郁奶香融合咖喱叶与指天椒微香，学生最爱放菜之一',
              en: 'Rich velvety butter milk sauce infused with fragrant curry leaves & mild chili',
              ms: 'Kuah susu mentega pekat wangi dengan daun kari segar dan cili padi sederhana'
            }
          },
          {
            id: 'd-lim-6',
            emoji: '🥦',
            price: 7.50,
            soldCount: 73,
            activeToday: false, // Saved in Historical Dish Vault!
            name: {
              zh: '蒜香蚝油西兰花香菇滑鸡饭',
              en: 'Garlic Oyster Broccoli & Mushroom Chicken Rice',
              ms: 'Nasi Ayam Cendawan & Brokoli Sos Tiram'
            },
            desc: {
              zh: '健康少油清甜西兰花烩鲜香菇与嫩滑鸡片',
              en: 'Healthy stir-fried broccoli florets, shiitake mushrooms & tender sliced chicken',
              ms: 'Brokoli segar dimasak bersama cendawan shiitake dan hirisan ayam lembut kurang minyak'
            }
          },
          {
            id: 'd-lim-7',
            emoji: '🍳',
            price: 8.20,
            soldCount: 89,
            activeToday: false, // Saved in Historical Dish Vault!
            name: {
              zh: '古早味梅菜扣肉卤蛋饭',
              en: 'Traditional Preserved Vegetable Braised Belly Rice',
              ms: 'Nasi Daging Perut Rebus Sayur Masin Tradisional'
            },
            desc: {
              zh: '慢火焖煮入味梅菜配秘制五香卤蛋',
              en: 'Slow-braised savory preserved greens & tender meat served with five-spice egg',
              ms: 'Dimasak perlahan penuh perisa dengan sayur masin manis serta telur herba lima rempah'
            }
          }
        ]
      },

      {
        id: 'v-raja-banana-leaf',
        emoji: '🍛',
        mode: 'cod_regular', // All-day COD vendor — NO cutoff time restriction needed!
        halal: true,
        cutoffTime: '',
        deliveryFee: 1.00,
        kitchenCoords: { x: 16, y: 34 },
        name: {
          zh: '拉惹印度香蕉叶咖喱屋（全天货到付款）',
          en: 'Raja Indian Banana Leaf & Curry House (All-Day Cash on Delivery)',
          ms: 'Restoran Daun Pisang & Kari India Raja (Bayar Waktu Terima)'
        },
        categoryTag: {
          zh: '正宗印度香蕉叶饭 · 坦都里烤鸡 · 全天随点随送',
          en: 'Authentic Indian Banana Leaf Rice & Tandoori Grill',
          ms: 'Nasi Daun Pisang India Asli & Ayam Panggang Tandoori'
        },
        scheduleNote: {
          zh: '11:00 - 22:30 接单即送，约 25 分钟直达宿舍，支持货到付款',
          en: '11:00 - 22:30 on-demand delivery (~25 mins to hostels), Cash on Delivery',
          ms: '11:00 - 22:30 penghantaran terus (~25 minit ke asrama), Bayar Waktu Terima'
        },
        riderName: {
          zh: '古玛（南区专送员）',
          en: 'Kumar (South Zone Rider)',
          ms: 'Kumar (Penghantar Zon Selatan)'
        },
        dishVault: [
          {
            id: 'd-raja-1',
            emoji: '🍛',
            price: 10.50,
            soldCount: 214,
            activeToday: true,
            name: {
              zh: '印度香料炸鸡香蕉叶咖喱饭套餐',
              en: 'Spiced Fried Chicken Banana Leaf Rice Set',
              ms: 'Set Nasi Daun Pisang Ayam Goreng Berempah'
            },
            desc: {
              zh: '配三种印度蔬菜、脆薄饼、扁豆咖喱或浓香鸡肉咖喱汁',
              en: 'Served with 3 daily vegetables, crispy papadom, dhal & rich masala curry gravy',
              ms: 'Dihidang bersama 3 sayur harian, papadom rangup, kuah dhal & kari masala pekat'
            }
          },
          {
            id: 'd-raja-2',
            emoji: '🍗',
            price: 11.50,
            soldCount: 168,
            activeToday: true,
            name: {
              zh: '炭烤坦都里鸡腿配黄油蒜香烤饼',
              en: 'Charcoal Tandoori Quarter Chicken & Garlic Naan',
              ms: 'Ayam Tandoori Panggang Arang & Roti Naan Bawang Putih'
            },
            desc: {
              zh: '现烤酸奶香料腌制大鸡腿，附薄荷酸奶酱与松软蒜香烤饼',
              en: 'Yogurt-spiced tandoor roasted chicken leg with mint chutney & fluffy garlic naan',
              ms: 'Paha ayam perapan rempah yogurt panggang arang bersama sos pudina & naan lembut'
            }
          },
          {
            id: 'd-raja-3',
            emoji: '🥘',
            price: 12.90,
            soldCount: 127,
            activeToday: true,
            name: {
              zh: '干炒香料羊肉印度香米饭',
              en: 'Mutton Varuval Basmati Briyani Set',
              ms: 'Set Nasi Briyani Basmati Kambing Varuval'
            },
            desc: {
              zh: '软烂入味干香黑胡椒咖喱羊肉配藏红花印度长粒香米',
              en: 'Tender dry-spiced black pepper mutton served over fragrant basmati briyani rice',
              ms: 'Daging kambing empuk masak rempah lada hitam kering bersama nasi briyani basmati wangi'
            }
          },
          {
            id: 'd-raja-4',
            emoji: '🧋',
            price: 3.50,
            soldCount: 245,
            activeToday: true,
            name: {
              zh: '正宗印度拉茶（冰 / 热）',
              en: 'Classic Pulled Milk Tea (Iced / Hot)',
              ms: 'Teh Tarik Klasik Pekat (Ais / Panas)'
            },
            desc: {
              zh: '香醇锡兰红茶撞炼乳拉出绵密奶泡',
              en: 'Frothy aromatic black tea pulled with rich condensed milk',
              ms: 'Teh wangi ditarik berbuih halus bersama susu pekat manis berkrim'
            }
          }
        ]
      },

      {
        id: 'v-makcik-sari',
        emoji: '🥥',
        mode: 'daily_cutoff',
        halal: true,
        cutoffTime: '18:30',
        deliveryFee: 0,
        kitchenCoords: { x: 24, y: 82 },
        name: {
          zh: '莎丽阿姨椰浆饭与脆皮炸鸡（每日截单群）',
          en: 'Mak Cik Sari Coconut Rice & Crispy Chicken (Daily Batch Group)',
          ms: 'Nasi Lemak & Ayam Goreng Rangup Mak Cik Sari (Kumpulan Sesi Harian)'
        },
        categoryTag: {
          zh: '马来传统椰浆饭 · 手工参巴辣酱 · 每日限量',
          en: 'Traditional Malay Coconut Rice & Handcrafted Chili Paste',
          ms: 'Nasi Lemak Tradisional & Sambal Tumis Air Tangan'
        },
        scheduleNote: {
          zh: '晚餐团 18:30 截单，19:00 统一配送至各学院与宿舍区',
          en: 'Dinner batch closes at 18:30, delivered across faculties & hostels at 19:00',
          ms: 'Sesi makan malam tutup 18:30, dihantar ke semua fakulti & kolej pada 19:00'
        },
        riderName: {
          zh: '哈金（校园摩哆骑士）',
          en: 'Hakim (Campus Motor Rider)',
          ms: 'Hakim (Penghantar Motosikal Kampus)'
        },
        dishVault: [
          {
            id: 'd-sari-1',
            emoji: '🍗',
            price: 8.90,
            soldCount: 198,
            activeToday: true,
            name: {
              zh: '脆皮砸碎辣炸鸡椰浆饭',
              en: 'Smashed Crispy Chili Chicken Coconut Rice',
              ms: 'Nasi Lemak Ayam Goreng Rangup Sambal Gesek'
            },
            desc: {
              zh: '斑斓叶椰浆香饭配现炸脆皮大鸡排、江鱼仔花生与特制劲辣酱',
              en: 'Pandan coconut rice topped with crispy smashed chicken cutlet, anchovies & fiery chili',
              ms: 'Nasi lemak pandan wangi bersama ayam goreng rangup, ikan bilis kacang & sambal padu'
            }
          },
          {
            id: 'd-sari-2',
            emoji: '🦑',
            price: 10.20,
            soldCount: 134,
            activeToday: true,
            name: {
              zh: '香辣参巴鲜鱿鱼椰浆饭',
              en: 'Spicy Chili Squid Pandan Coconut Rice',
              ms: 'Nasi Lemak Sambal Sotong Segar'
            },
            desc: {
              zh: '慢火熬制甜辣洋葱参巴酱爆炒鲜嫩鱿鱼圈配水煮蛋',
              en: 'Tender squid rings simmered in caramelized onion chili sambal with boiled egg',
              ms: 'Gegelang sotong segar dimasak sambal tumis bawang manis pedas bersama telur rebus'
            }
          },
          {
            id: 'd-sari-3',
            emoji: '🥩',
            price: 11.00,
            soldCount: 109,
            activeToday: false, // Saved in Historical Vault!
            name: {
              zh: '巴东慢炖仁当牛肉椰浆饭',
              en: 'Slow-Simmered Rendang Beef Coconut Rice',
              ms: 'Nasi Lemak Daging Rendang Tok Berempah'
            },
            desc: {
              zh: '椰丝与十余种香料慢炖三小时酥软牛肉块',
              en: 'Beef chunks slow-cooked for 3 hours in toasted coconut kerisik & aromatic spices',
              ms: 'Daging lembu empuk dimasak 3 jam bersama kerisik kelapa dan campuran rempah tradisional'
            }
          }
        ]
      },

      {
        id: 'v-starlight-cod',
        emoji: '🧋',
        mode: 'cod_regular',
        halal: true,
        cutoffTime: '',
        deliveryFee: 1.50,
        kitchenCoords: { x: 30, y: 50 },
        name: {
          zh: '星光校园奶茶与宵夜炸物（固定时段货到付款）',
          en: 'Starlight Bubble Tea & Night Snacks (Fixed-Hour Cash on Delivery)',
          ms: 'Teh Boba & Snek Malam Cahaya Bintang (Bayar Waktu Terima)'
        },
        categoryTag: {
          zh: '黑糖珍珠鲜奶 · 盐酥鸡宵夜 · 货到付款专送',
          en: 'Brown Sugar Boba Milk & Crispy Night Snacks',
          ms: 'Susu Segar Boba Gula Perang & Ayam Gunting Malam'
        },
        scheduleNote: {
          zh: '每日 14:00 - 23:45 随时下单，每半小时一趟直送宿舍楼下',
          en: 'Open 14:00 - 23:45 daily, dispatched every 30 mins straight to hostels',
          ms: 'Dibuka 14:00 - 23:45 setiap hari, penghantaran setiap 30 minit terus ke asrama'
        },
        riderName: {
          zh: '俊杰（夜班快送员）',
          en: 'Jun Jie (Night Shift Runner)',
          ms: 'Jun Jie (Penghantar Syif Malam)'
        },
        dishVault: [
          {
            id: 'd-star-1',
            emoji: '🧋',
            price: 6.90,
            soldCount: 231,
            activeToday: true,
            name: {
              zh: '手炒黑糖珍珠厚鲜奶',
              en: 'Handcrafted Brown Sugar Boba Fresh Milk',
              ms: 'Susu Segar Boba Gula Perang Masak Tangan'
            },
            desc: {
              zh: '温热软糯黑糖珍珠撞入冰镇牧场鲜奶，甜度可选',
              en: 'Warm chewy brown sugar tapioca pearls swirled with chilled farm fresh milk',
              ms: 'Boba kenyal gula perang suam digabung bersama susu segar ladang sejuk'
            }
          },
          {
            id: 'd-star-2',
            emoji: '🍟',
            price: 8.50,
            soldCount: 164,
            activeToday: true,
            name: {
              zh: '夜市九层塔盐酥鸡拼甘梅薯条',
              en: 'Basil Popcorn Chicken & Plum Sweet Potato Fries',
              ms: 'Ayam Popcorn Daun Selasih & Kentang Keledek Asam Boi'
            },
            desc: {
              zh: '赶作业熬夜必备酥脆双拼，撒甘梅粉或椒盐粉',
              en: 'Crispy late-night study combo dusted with savory pepper salt & sweet plum powder',
              ms: 'Kombo rangup ulang kaji malam ditabur serbuk lada garam dan asam boi manis'
            }
          }
        ]
      }
    ],

    // Verified student profiles & anti-no-show trust registry
    users: [
      {
        uid: 'google-uid-student-demo',
        authType: 'google',
        name: {
          zh: '林伟杰同学',
          en: 'Wei Jie Lim',
          ms: 'Wei Jie Lim'
        },
        phone: '012-8893412',
        phoneVerified: true,
        defaultSpotId: 'spot-hostel-a',
        trustScore: 100,
        blocked: false
      },
      {
        uid: 'google-uid-aisyah',
        authType: 'google',
        name: {
          zh: '艾莎同学',
          en: 'Nurul Aisyah',
          ms: 'Nurul Aisyah'
        },
        phone: '017-4429103',
        phoneVerified: true,
        defaultSpotId: 'spot-library',
        trustScore: 105,
        blocked: false
      },
      {
        uid: 'google-uid-rajesh',
        authType: 'google',
        name: {
          zh: '拉杰什同学',
          en: 'Rajeshwar Nair',
          ms: 'Rajeshwar Nair'
        },
        phone: '016-5501928',
        phoneVerified: true,
        defaultSpotId: 'spot-eng',
        trustScore: 100,
        blocked: false
      }
    ],

    // Pre-seeded realistic live orders across stages so the user can test every stage immediately
    orders: [
      {
        id: '2081',
        pin: '4829',
        studentUid: 'google-uid-student-demo',
        studentName: {
          zh: '林伟杰同学',
          en: 'Wei Jie Lim',
          ms: 'Wei Jie Lim'
        },
        studentPhone: '012-8893412',
        studentTrust: 100,
        vendorId: 'v-raja-banana-leaf',
        vendorName: {
          zh: '拉惹印度香蕉叶咖喱屋（全天货到付款）',
          en: 'Raja Indian Banana Leaf & Curry House (All-Day Cash on Delivery)',
          ms: 'Restoran Daun Pisang & Kari India Raja (Bayar Waktu Terima)'
        },
        riderName: {
          zh: '古玛（南区专送员）',
          en: 'Kumar (South Zone Rider)',
          ms: 'Kumar (Penghantar Zon Selatan)'
        },
        spotId: 'spot-hostel-a',
        paymentMethod: 'cod_cash',
        note: {
          zh: '咖喱汁多一点，到了请打给我',
          en: 'Extra curry gravy please, call me on arrival',
          ms: 'Kuah kari lebih sedikit, hubungi saya bila tiba'
        },
        items: [
          {
            dishId: 'd-raja-1',
            qty: 1,
            price: 10.50,
            name: {
              zh: '印度香料炸鸡香蕉叶咖喱饭套餐',
              en: 'Spiced Fried Chicken Banana Leaf Rice Set',
              ms: 'Set Nasi Daun Pisang Ayam Goreng Berempah'
            }
          },
          {
            dishId: 'd-raja-4',
            qty: 1,
            price: 3.50,
            name: {
              zh: '正宗印度拉茶（冰 / 热）',
              en: 'Classic Pulled Milk Tea (Iced / Hot)',
              ms: 'Teh Tarik Klasik Pekat (Ais / Panas)'
            }
          }
        ],
        subtotal: 14.00,
        deliveryFee: 1.00,
        total: 15.00,
        status: 'delivering', // Live on the Campus GPS Map right now!
        riderProgress: 64, // 64% along route from kitchen to Hostel A
        lastGpsTimestamp: Date.now() - 4000,
        deliveryProof: null,
        studentMarkedPaid: false,
        createdAt: '13:35'
      },
      {
        id: '2080',
        pin: '7315',
        studentUid: 'google-uid-student-demo',
        studentName: {
          zh: '林伟杰同学',
          en: 'Wei Jie Lim',
          ms: 'Wei Jie Lim'
        },
        studentPhone: '012-8893412',
        studentTrust: 100,
        vendorId: 'v-uncle-lim',
        vendorName: {
          zh: '阿林叔每日家常便当（原三号宿舍外卖群）',
          en: 'Uncle Lim Daily Home Bento (Ex-Hostel 3 Group)',
          ms: 'Set Masakan Rumah Harian Pak Cik Lim (Kumpulan Asrama 3)'
        },
        riderName: {
          zh: '志豪（校园专线骑手）',
          en: 'Zhi Hao (Campus Express Rider)',
          ms: 'Zhi Hao (Penghantar Ekspres Kampus)'
        },
        spotId: 'spot-hostel-b',
        paymentMethod: 'qr_wallet',
        note: {
          zh: '不要葱花，谢谢叔',
          en: 'No spring onions please, thank you',
          ms: 'Tanpa daun bawang, terima kasih'
        },
        items: [
          {
            dishId: 'd-lim-1',
            qty: 1,
            price: 9.50,
            name: {
              zh: '招牌咸蛋黄酥炸鸡丁饭',
              en: 'Signature Salted Egg Crispy Chicken Rice',
              ms: 'Nasi Ayam Rangup Telur Masin Istimewa'
            }
          }
        ],
        subtotal: 9.50,
        deliveryFee: 0,
        total: 9.50,
        status: 'ready_pickup', // Packed & ready, waiting for rider to start delivery!
        riderProgress: 0,
        lastGpsTimestamp: Date.now() - 25000,
        deliveryProof: null,
        studentMarkedPaid: false,
        createdAt: '13:22'
      },
      {
        id: '2079',
        pin: '9104',
        studentUid: 'google-uid-aisyah',
        studentName: {
          zh: '艾莎同学',
          en: 'Nurul Aisyah',
          ms: 'Nurul Aisyah'
        },
        studentPhone: '017-4429103',
        studentTrust: 105,
        vendorId: 'v-makcik-sari',
        vendorName: {
          zh: '莎丽阿姨椰浆饭与脆皮炸鸡（每日截单群）',
          en: 'Mak Cik Sari Coconut Rice & Crispy Chicken (Daily Batch Group)',
          ms: 'Nasi Lemak & Ayam Goreng Rangup Mak Cik Sari (Kumpulan Sesi Harian)'
        },
        riderName: {
          zh: '哈金（校园摩哆骑士）',
          en: 'Hakim (Campus Motor Rider)',
          ms: 'Hakim (Penghantar Motosikal Kampus)'
        },
        spotId: 'spot-library',
        paymentMethod: 'cod_cash',
        note: {
          zh: '辣酱另外打包',
          en: 'Pack chili sambal separately please',
          ms: 'Asingkan sambal pedas'
        },
        items: [
          {
            dishId: 'd-sari-1',
            qty: 2,
            price: 8.90,
            name: {
              zh: '脆皮砸碎辣炸鸡椰浆饭',
              en: 'Smashed Crispy Chili Chicken Coconut Rice',
              ms: 'Nasi Lemak Ayam Goreng Rangup Sambal Gesek'
            }
          }
        ],
        subtotal: 17.80,
        deliveryFee: 0,
        total: 17.80,
        status: 'preparing',
        riderProgress: 0,
        lastGpsTimestamp: Date.now() - 60000,
        deliveryProof: null,
        studentMarkedPaid: false,
        createdAt: '13:18'
      }
    ]
  };
}
