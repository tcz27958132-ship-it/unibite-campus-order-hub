// Per-Account Document Cloud Firestore Engine (Connected to Google Cloud Firebase Project: order-1314)
// Architecture ("每一个账户一个独立云端文件"):
//   - unibite_hub/merchant_<googleUid> : 1 consolidated document per Merchant Google Account (1 Google Account = 1 Store!)
//   - unibite_hub/student_<googleUid>  : 1 consolidated document per Student Google Account
//   - unibite_hub/order_<orderId>      : 1 real-time document per Order (linked to studentUid & vendorId)
//   - unibite_hub/config_unimap        : UniMAP Pauh Putra campus drop-off points & founder admin settings

import { createEmptyPlatformState, DEFAULT_UNIMAP_SPOTS, UNIMAP_SPOTS_VERSION, getMalaysiaDateString } from './seed-data.js';
import { FIREBASE_CONFIG } from './firebase-config.js';

const LOCAL_CACHE_KEY = 'unibite_unimap_clean_v3';
const LOCAL_AUTH_FALLBACK_KEY = 'unibite_local_auth_v3';
const COLLECTION_NAME = 'unibite_hub';

function generateRiderToken() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 6; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

class CloudStore {
  constructor() {
    this.listeners = new Set();
    this.state = this._loadCachedState();
    this.authUser = this._loadFallbackAuth(); // { uid, email, displayName, photoURL } or null
    this.authReady = false;
    this.isFirebaseLive = false;
    this.lastAuthError = null;

    this._fb = null;
    this._initFirebase();
  }

  _loadCachedState() {
    try {
      if (typeof localStorage !== 'undefined') {
        const raw = localStorage.getItem(LOCAL_CACHE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && Array.isArray(parsed.vendors) && Array.isArray(parsed.orders)) {
            return parsed;
          }
        }
      }
    } catch (_) {}
    return createEmptyPlatformState();
  }

  _saveCachedState() {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(this.state));
      }
    } catch (_) {}
  }

  _loadFallbackAuth() {
    try {
      if (typeof sessionStorage !== 'undefined') {
        const raw = sessionStorage.getItem(LOCAL_AUTH_FALLBACK_KEY);
        if (raw) return JSON.parse(raw);
      }
    } catch (_) {}
    return null;
  }

  async _initFirebase() {
    if (typeof window === 'undefined' || !FIREBASE_CONFIG || !FIREBASE_CONFIG.apiKey) {
      this.authReady = true;
      this._notify();
      return;
    }

    try {
      const [
        { initializeApp },
        { getFirestore, collection, doc, onSnapshot, setDoc, deleteDoc },
        { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged }
      ] = await Promise.all([
        import('https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js'),
        import('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js'),
        import('https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js')
      ]);

      const app = initializeApp(FIREBASE_CONFIG, 'unibite-order-1314');
      const db = getFirestore(app);
      const auth = getAuth(app);
      const googleProvider = new GoogleAuthProvider();
      googleProvider.setCustomParameters({ prompt: 'select_account' });

      this._fb = { db, auth, googleProvider, collection, doc, setDoc, deleteDoc, signInWithPopup, signOut };

      // Listen to real Google Account auth state
      onAuthStateChanged(auth, (user) => {
        if (user) {
          this.authUser = {
            uid: user.uid,
            email: user.email || '',
            displayName: user.displayName || (user.email ? user.email.split('@')[0] : 'Google User'),
            photoURL: user.photoURL || ''
          };
        } else if (!this._loadFallbackAuth()) {
          this.authUser = null;
        }
        this.authReady = true;
        this._notify();
      });

      // Real-time listener on per-account documents in collection `unibite_hub`
      const colRef = collection(db, COLLECTION_NAME);
      onSnapshot(
        colRef,
        (snapshot) => {
          const vendors = [];
          const users = [];
          const orders = [];
          const dailySettlements = [];
          let founderAdminPin = this.state.founderAdminPin || '9999';
          let spotsVersion = UNIMAP_SPOTS_VERSION;
          let customSpots = DEFAULT_UNIMAP_SPOTS;

          snapshot.forEach((docSnap) => {
            const id = docSnap.id;
            const data = docSnap.data();
            if (!data) return;

            if (id.startsWith('merchant_') || data.docType === 'merchant') {
              vendors.push(data);
            } else if (id.startsWith('student_') || data.docType === 'student') {
              users.push(data);
            } else if (id.startsWith('order_') || data.docType === 'order') {
              orders.push(data);
            } else if (id.startsWith('settlement_') || data.docType === 'settlement') {
              dailySettlements.push(data);
            } else if (id === 'config_unimap' || data.docType === 'config') {
              if (data.founderAdminPin) founderAdminPin = data.founderAdminPin;
              if (data.spotsVersion === UNIMAP_SPOTS_VERSION && Array.isArray(data.customSpots) && data.customSpots.length > 0) {
                customSpots = data.customSpots;
              }
            }
          });

          orders.sort((a, b) => (b.createdTimestamp || 0) - (a.createdTimestamp || 0));
          vendors.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
          dailySettlements.sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));

          this.state = {
            founderAdminPin,
            spotsVersion,
            customSpots,
            vendors,
            users,
            orders,
            dailySettlements
          };
          this.isFirebaseLive = true;
          this._saveCachedState();
          this._notify();
        },
        (err) => {
          console.warn('Firestore collection listener error:', err);
          this.isFirebaseLive = false;
          this._notify();
        }
      );
    } catch (err) {
      console.warn('Firebase SDK load error:', err);
      this.authReady = true;
      this._notify();
    }
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  _notify() {
    for (const fn of this.listeners) {
      fn(this.state, this.authUser);
    }
  }

  getState() {
    return this.state;
  }

  getAuthUser() {
    return this.authUser;
  }

  // Real Google Sign-In via Firebase Authentication (order-1314)
  async signInWithGoogle() {
    this.lastAuthError = null;
    if (this._fb && this._fb.signInWithPopup) {
      try {
        const result = await this._fb.signInWithPopup(this._fb.auth, this._fb.googleProvider);
        const u = result.user;
        this.authUser = {
          uid: u.uid,
          email: u.email || '',
          displayName: u.displayName || (u.email ? u.email.split('@')[0] : 'Pengguna'),
          photoURL: u.photoURL || ''
        };
        this._notify();
        return { ok: true, user: this.authUser };
      } catch (err) {
        this.lastAuthError = err.code || err.message || 'auth-error';
        return { ok: false, code: err.code || 'unknown', message: err.message || '' };
      }
    }
    return { ok: false, code: 'sdk-not-loaded', message: 'Firebase Auth SDK not loaded' };
  }

  // Local dev test login fallback ONLY when testing on 127.0.0.1 if domain not whitelisted in Firebase Auth yet
  devLocalSignIn(emailStr, displayNameStr) {
    const cleanEmail = String(emailStr || '').trim().toLowerCase();
    if (!cleanEmail) return { ok: false };
    const safeUid = 'uid_' + cleanEmail.replace(/[^a-z0-9]/g, '_');
    this.authUser = {
      uid: safeUid,
      email: cleanEmail,
      displayName: displayNameStr || cleanEmail.split('@')[0],
      photoURL: ''
    };
    try {
      sessionStorage.setItem(LOCAL_AUTH_FALLBACK_KEY, JSON.stringify(this.authUser));
    } catch (_) {}
    this._notify();
    return { ok: true, user: this.authUser };
  }

  async signOutAccount() {
    try {
      sessionStorage.removeItem(LOCAL_AUTH_FALLBACK_KEY);
    } catch (_) {}
    if (this._fb && this._fb.signOut) {
      try {
        await this._fb.signOut(this._fb.auth);
      } catch (_) {}
    }
    this.authUser = null;
    this._notify();
  }

  // Write a single document to `unibite_hub/<docId>` in Cloud Firestore (and update local cache optimistically)
  async _writeDoc(docId, payload) {
    if (this._fb && this._fb.setDoc) {
      const ref = this._fb.doc(this._fb.db, COLLECTION_NAME, docId);
      await this._fb.setDoc(ref, payload);
    }
  }

  async _deleteDoc(docId) {
    if (this._fb && this._fb.deleteDoc) {
      const ref = this._fb.doc(this._fb.db, COLLECTION_NAME, docId);
      await this._fb.deleteDoc(ref);
    }
  }

  // =========================================================================
  // 1. STUDENT ACCOUNT FILE: `unibite_hub/student_<uid>` (1 Account = 1 File)
  // =========================================================================
  getStudentProfile(uid) {
    if (!uid) return null;
    return this.state.users.find((u) => u.uid === uid) || null;
  }

  async saveStudentProfile({ name, phone, defaultSpotId }) {
    if (!this.authUser) return { ok: false, reason: 'not-logged-in' };
    const existing = this.getStudentProfile(this.authUser.uid);
    if (existing && existing.blocked) {
      return { ok: false, reason: 'blocked' };
    }

    const studentDoc = {
      docType: 'student',
      uid: this.authUser.uid,
      email: this.authUser.email || '',
      name: String(name || this.authUser.displayName || '').trim(),
      phone: String(phone || '').trim(),
      phoneVerified: true,
      defaultSpotId: defaultSpotId || 'unimap-pfi2',
      blocked: existing ? Boolean(existing.blocked) : false,
      orderHistoryIds: existing && Array.isArray(existing.orderHistoryIds) ? existing.orderHistoryIds : [],
      updatedAt: Date.now()
    };

    const idx = this.state.users.findIndex((u) => u.uid === studentDoc.uid);
    if (idx >= 0) this.state.users[idx] = studentDoc;
    else this.state.users.push(studentDoc);
    this._saveCachedState();
    this._notify();

    await this._writeDoc(`student_${studentDoc.uid}`, studentDoc);
    return { ok: true, student: studentDoc };
  }

  // =========================================================================
  // 2. MERCHANT ACCOUNT FILE: `unibite_hub/merchant_<uid>` (1 Google Account = 1 Store!)
  // =========================================================================
  getMerchantStoreByOwner(uid) {
    if (!uid) return null;
    return this.state.vendors.find((v) => v.ownerUid === uid || v.id === uid) || null;
  }

  getMerchantStoreById(vendorId) {
    return this.state.vendors.find((v) => v.id === vendorId) || null;
  }

  async upsertMerchantStore(storeData) {
    if (!this.authUser && !storeData.ownerUid) {
      return { ok: false, reason: 'not-logged-in' };
    }
    const uid = storeData.ownerUid || this.authUser.uid;
    const existing = this.getMerchantStoreByOwner(uid);

    const merged = {
      docType: 'merchant',
      id: uid, // Strictly 1 Google Account UID = 1 Store ID!
      ownerUid: uid,
      ownerEmail: (existing && existing.ownerEmail) || (this.authUser && this.authUser.email) || '',
      emoji: storeData.emoji || (existing && existing.emoji) || '🍱',
      name: storeData.name || (existing && existing.name) || { ms: '', zh: '', en: '' },
      categoryTag: storeData.categoryTag || (existing && existing.categoryTag) || { ms: '', zh: '', en: '' },
      halal: storeData.halal !== undefined ? Boolean(storeData.halal) : (existing ? Boolean(existing.halal) : true),
      mode: storeData.mode || (existing && existing.mode) || 'cod_regular',
      cutoffTime: storeData.cutoffTime !== undefined ? storeData.cutoffTime : ((existing && existing.cutoffTime) || '18:00'),
      isOpenManual: storeData.isOpenManual !== undefined ? Boolean(storeData.isOpenManual) : (existing ? Boolean(existing.isOpenManual) : true),
      openTime: storeData.openTime !== undefined ? storeData.openTime : ((existing && existing.openTime) || '09:00'),
      closeTime: storeData.closeTime !== undefined ? storeData.closeTime : ((existing && existing.closeTime) || '22:00'),
      todayNotice: storeData.todayNotice !== undefined ? storeData.todayNotice : ((existing && existing.todayNotice) || ''),
      deliveryFee: storeData.deliveryFee !== undefined ? Number(storeData.deliveryFee || 0) : Number((existing && existing.deliveryFee) || 0),
      qrCodeDataUrl: storeData.qrCodeDataUrl !== undefined ? storeData.qrCodeDataUrl : ((existing && existing.qrCodeDataUrl) || ''),
      riderToken: storeData.riderToken || (existing && existing.riderToken) || generateRiderToken(),
      kitchenLat: storeData.kitchenLat !== undefined ? Number(storeData.kitchenLat) : Number((existing && existing.kitchenLat) || 6.4535),
      kitchenLng: storeData.kitchenLng !== undefined ? Number(storeData.kitchenLng) : Number((existing && existing.kitchenLng) || 100.3518),
      dishVault: storeData.dishVault !== undefined ? storeData.dishVault : ((existing && existing.dishVault) || []),
      createdAt: (existing && existing.createdAt) || Date.now(),
      updatedAt: Date.now()
    };

    const idx = this.state.vendors.findIndex((v) => v.id === uid);
    if (idx >= 0) this.state.vendors[idx] = merged;
    else this.state.vendors.push(merged);
    this._saveCachedState();
    this._notify();

    await this._writeDoc(`merchant_${uid}`, merged);
    return { ok: true, vendor: merged };
  }

  async rotateRiderToken(vendorId) {
    const vendor = this.getMerchantStoreById(vendorId);
    if (!vendor) return null;
    const newToken = generateRiderToken();
    await this.upsertMerchantStore({ ...vendor, ownerUid: vendor.ownerUid, riderToken: newToken });
    return newToken;
  }

  async deleteMerchantStore(vendorId) {
    this.state.vendors = this.state.vendors.filter((v) => v.id !== vendorId);
    this._saveCachedState();
    this._notify();
    await this._deleteDoc(`merchant_${vendorId}`);
  }

  // =========================================================================
  // 3. REAL-TIME ORDER DOCUMENTS: `unibite_hub/order_<orderId>`
  // =========================================================================
  async createOrder(orderPayload) {
    const nowTs = Date.now();
    const orderDoc = {
      ...orderPayload,
      docType: 'order',
      orderDate: orderPayload.orderDate || getMalaysiaDateString(nowTs),
      isSettled: false,
      createdTimestamp: nowTs
    };

    this.state.orders.unshift(orderDoc);

    // Also record orderId inside the student's consolidated document & increment merchant dish soldCount
    const student = this.getStudentProfile(orderDoc.studentUid);
    if (student) {
      const nextIds = [orderDoc.id, ...(student.orderHistoryIds || [])];
      student.orderHistoryIds = [...new Set(nextIds)];
      this._writeDoc(`student_${student.uid}`, student).catch(() => {});
    }

    const vendor = this.getMerchantStoreById(orderDoc.vendorId);
    if (vendor) {
      for (const item of orderDoc.items) {
        const dish = vendor.dishVault.find((d) => d.id === item.dishId);
        if (dish) dish.soldCount = (dish.soldCount || 0) + item.qty;
      }
      this._writeDoc(`merchant_${vendor.id}`, vendor).catch(() => {});
    }

    this._saveCachedState();
    this._notify();
    await this._writeDoc(`order_${orderDoc.id}`, orderDoc);
    return orderDoc;
  }

  async updateOrder(orderId, updaterFn) {
    const idx = this.state.orders.findIndex((o) => o.id === orderId);
    if (idx < 0) return null;
    const copy = structuredClone(this.state.orders[idx]);
    updaterFn(copy);
    copy.updatedAt = Date.now();
    this.state.orders[idx] = copy;
    this._saveCachedState();
    this._notify();
    await this._writeDoc(`order_${orderId}`, copy);
    return copy;
  }

  async updateBatchOrders(orderIds, updaterFn) {
    const promises = [];
    for (const id of orderIds) {
      promises.push(this.updateOrder(id, updaterFn));
    }
    await Promise.all(promises);
  }

  // =========================================================================
  // 4. PLATFORM CONFIG & FOUNDER ADMIN ACTIONS (`unibite_hub/config_unimap`)
  // =========================================================================
  async toggleStudentBlock(uid) {
    const student = this.getStudentProfile(uid);
    if (!student) return;
    student.blocked = !student.blocked;
    student.updatedAt = Date.now();
    this._saveCachedState();
    this._notify();
    await this._writeDoc(`student_${uid}`, student);
  }

  async savePlatformConfig({ founderAdminPin, customSpots }) {
    if (founderAdminPin) this.state.founderAdminPin = founderAdminPin;
    if (customSpots) {
      this.state.customSpots = customSpots;
      this.state.spotsVersion = UNIMAP_SPOTS_VERSION;
    }
    this._saveCachedState();
    this._notify();
    await this._writeDoc('config_unimap', {
      docType: 'config',
      founderAdminPin: this.state.founderAdminPin,
      spotsVersion: UNIMAP_SPOTS_VERSION,
      customSpots: this.state.customSpots,
      updatedAt: Date.now()
    });
  }

  // Daily Settlement & Archive: folds settled orders out of merchant daily working queue & records daily summary doc
  async settleAndArchiveOrdersByDate(targetDateStr, summaryPayload) {
    const targetOrders = this.state.orders.filter(
      (o) => (o.orderDate || getMalaysiaDateString(o.createdTimestamp || Date.now())) === targetDateStr && !o.isSettled
    );
    const ids = targetOrders.map((o) => o.id);
    await this.updateBatchOrders(ids, (ord) => {
      ord.isSettled = true;
      ord.settledAt = Date.now();
    });

    const settlementDoc = {
      docType: 'settlement',
      date: targetDateStr,
      ...summaryPayload,
      settledOrderCount: ids.length,
      settledAt: Date.now()
    };
    const existingIdx = (this.state.dailySettlements || []).findIndex((s) => s.date === targetDateStr);
    if (!this.state.dailySettlements) this.state.dailySettlements = [];
    if (existingIdx >= 0) this.state.dailySettlements[existingIdx] = settlementDoc;
    else this.state.dailySettlements.unshift(settlementDoc);
    this._saveCachedState();
    this._notify();
    await this._writeDoc(`settlement_${targetDateStr}`, settlementDoc);
    return ids.length;
  }

  // Delete legacy demo document `campus_live_state` if it ever existed in Firestore
  async purgeLegacyDemoDoc() {
    await this._deleteDoc('campus_live_state');
  }
}

export const cloudStore = new CloudStore();
