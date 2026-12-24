// Google Cloud (Firebase Auth + Cloud Firestore) & Real-Time Multi-Tab Sync Engine
// Supports:
// 1. Out-of-the-box Zero-Config Real-Time Sync across browser tabs (BroadcastChannel + localStorage)
// 2. Live Google Cloud Firebase connection (GoogleAuthProvider + Anonymous Guest + Cloud Firestore onSnapshot)
//    whenever valid Firebase project credentials are configured via the Cloud Setup modal.

import { createInitialState } from './seed-data.js';

const STORAGE_KEY = 'unibite_cloud_state_v1';
const SESSION_KEY = 'unibite_auth_session_v1';
const FIREBASE_CFG_KEY = 'unibite_firebase_config_v1';
const CHANNEL_NAME = 'unibite_realtime_sync_v1';

class CloudStore {
  constructor() {
    this.listeners = new Set();
    this.state = this._loadLocalState();
    this.session = this._loadSession();
    this.firebaseConfig = this._loadFirebaseConfig();
    this.isFirebaseLive = false;
    this.firestoreDb = null;
    this.firebaseAuth = null;

    if (typeof BroadcastChannel !== 'undefined') {
      this.channel = new BroadcastChannel(CHANNEL_NAME);
      this.channel.onmessage = (event) => {
        if (event.data && event.data.type === 'STATE_UPDATED') {
          this.state = this._loadLocalState();
          this._notify();
        }
      };
    }

    if (typeof window !== 'undefined') {
      window.addEventListener('storage', (e) => {
        if (e.key === STORAGE_KEY) {
          this.state = this._loadLocalState();
          this._notify();
        }
      });
    }

    if (this.firebaseConfig && this.firebaseConfig.apiKey && this.firebaseConfig.projectId) {
      this._initFirebase(this.firebaseConfig);
    }
  }

  _loadLocalState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.vendors) && Array.isArray(parsed.orders)) {
          return parsed;
        }
      }
    } catch (_) {
      // Fallback to seed state
    }
    const seed = createInitialState();
    this._saveLocalState(seed, false);
    return seed;
  }

  _saveLocalState(nextState, broadcast = true) {
    this.state = nextState;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    } catch (_) {
      // Ignore quota issues
    }
    if (broadcast && this.channel) {
      this.channel.postMessage({ type: 'STATE_UPDATED', ts: Date.now() });
    }
    if (this.isFirebaseLive && this.firestoreDocRef && this._firestoreSetDoc) {
      this._firestoreSetDoc(this.firestoreDocRef, {
        payload: JSON.stringify(nextState),
        updatedAt: Date.now()
      }).catch(() => {});
    }
    this._notify();
  }

  _loadSession() {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    // Default signed-in demo Google student account so first impression works seamlessly,
    // while allowing 1-click switch to Guest Mode or a brand-new Google Account!
    return {
      uid: 'google-uid-student-demo',
      mode: 'google' // 'google' | 'guest'
    };
  }

  _saveSession(nextSession) {
    this.session = nextSession;
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(nextSession));
      localStorage.setItem(SESSION_KEY, JSON.stringify(nextSession));
    } catch (_) {}
    this._notify();
  }

  _loadFirebaseConfig() {
    try {
      const raw = localStorage.getItem(FIREBASE_CFG_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  async _initFirebase(config) {
    try {
      const [{ initializeApp }, { getFirestore, doc, onSnapshot, setDoc }, { getAuth, GoogleAuthProvider, signInWithPopup, signInAnonymously }] = await Promise.all([
        import('https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js'),
        import('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js'),
        import('https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js')
      ]);
      const app = initializeApp(config, 'unibite-cloud');
      this.firestoreDb = getFirestore(app);
      this.firebaseAuth = getAuth(app);
      this._googleProvider = new GoogleAuthProvider();
      this._signInWithPopup = signInWithPopup;
      this._signInAnonymously = signInAnonymously;
      this._firestoreSetDoc = setDoc;
      this.firestoreDocRef = doc(this.firestoreDb, 'unibite_hub', 'campus_live_state');

      onSnapshot(this.firestoreDocRef, (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          if (data && data.payload) {
            try {
              const parsed = JSON.parse(data.payload);
              this.state = parsed;
              localStorage.setItem(STORAGE_KEY, data.payload);
              this._notify();
            } catch (_) {}
          }
        } else {
          setDoc(this.firestoreDocRef, {
            payload: JSON.stringify(this.state),
            updatedAt: Date.now()
          }).catch(() => {});
        }
      });

      this.isFirebaseLive = true;
      this._notify();
    } catch (err) {
      console.warn('Firebase live connection fallback to local sync:', err);
      this.isFirebaseLive = false;
      this._notify();
    }
  }

  saveFirebaseConfig(configObj) {
    if (!configObj) {
      localStorage.removeItem(FIREBASE_CFG_KEY);
      this.firebaseConfig = null;
      this.isFirebaseLive = false;
      this._notify();
      return;
    }
    localStorage.setItem(FIREBASE_CFG_KEY, JSON.stringify(configObj));
    this.firebaseConfig = configObj;
    this._initFirebase(configObj);
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  _notify() {
    for (const fn of this.listeners) {
      fn(this.state, this.session);
    }
  }

  getState() {
    return this.state;
  }

  getSession() {
    return this.session;
  }

  getCurrentUser() {
    if (this.session.mode === 'guest') {
      const existing = this.state.users.find((u) => u.uid === this.session.uid);
      if (existing) return existing;
      return {
        uid: this.session.uid || 'guest-temp',
        authType: 'guest',
        name: { zh: '游客同学', en: 'Guest Student', ms: 'Pelajar Tetamu' },
        phone: '',
        phoneVerified: false,
        defaultSpotId: 'spot-hostel-a',
        trustScore: 80,
        blocked: false
      };
    }
    return (
      this.state.users.find((u) => u.uid === this.session.uid) ||
      this.state.users[0]
    );
  }

  async signInWithGoogleAccount(customNameStr) {
    if (this.isFirebaseLive && this.firebaseAuth && this._signInWithPopup) {
      try {
        const cred = await this._signInWithPopup(this.firebaseAuth, this._googleProvider);
        const fbUser = cred.user;
        this._ensureUserPartition(fbUser.uid, 'google', fbUser.displayName || customNameStr || 'Google Student');
        this._saveSession({ uid: fbUser.uid, mode: 'google' });
        return;
      } catch (_) {
        // Fallback to simulated Google OAuth partition if popup blocked
      }
    }
    const uid = this.session.mode === 'google' && this.session.uid
      ? this.session.uid
      : 'google-uid-student-demo';
    if (customNameStr) {
      this._ensureUserPartition(uid, 'google', customNameStr);
    }
    this._saveSession({ uid, mode: 'google' });
  }

  async switchToGuestMode() {
    if (this.isFirebaseLive && this.firebaseAuth && this._signInAnonymously) {
      try {
        const cred = await this._signInAnonymously(this.firebaseAuth);
        this._saveSession({ uid: cred.user.uid, mode: 'guest' });
        return;
      } catch (_) {}
    }
    this._saveSession({ uid: 'guest-' + Math.floor(1000 + Math.random() * 9000), mode: 'guest' });
  }

  _ensureUserPartition(uid, authType, displayName) {
    const next = structuredClone(this.state);
    let user = next.users.find((u) => u.uid === uid);
    if (!user) {
      user = {
        uid,
        authType,
        name: { zh: displayName, en: displayName, ms: displayName },
        phone: '',
        phoneVerified: false,
        defaultSpotId: 'spot-hostel-a',
        trustScore: 95,
        blocked: false
      };
      next.users.push(user);
      this._saveLocalState(next);
    }
  }

  bindPhoneAndProfile({ nameStr, phoneStr, defaultSpotId, promoteToGoogle = true }) {
    const next = structuredClone(this.state);
    const targetMode = promoteToGoogle ? 'google' : this.session.mode;
    const uid =
      this.session.uid && !this.session.uid.startsWith('guest-')
        ? this.session.uid
        : 'google-uid-' + phoneStr.replace(/\D/g, '').slice(-6);

    let user = next.users.find((u) => u.uid === uid || (u.phone && u.phone === phoneStr));
    if (user && user.blocked) {
      return { ok: false, reason: 'blocked' };
    }

    if (!user) {
      user = {
        uid,
        authType: targetMode,
        name: { zh: nameStr, en: nameStr, ms: nameStr },
        phone: phoneStr,
        phoneVerified: true,
        defaultSpotId: defaultSpotId || 'spot-hostel-a',
        trustScore: 100,
        blocked: false
      };
      next.users.push(user);
    } else {
      user.authType = targetMode;
      user.name = { zh: nameStr, en: nameStr, ms: nameStr };
      user.phone = phoneStr;
      user.phoneVerified = true;
      user.defaultSpotId = defaultSpotId || user.defaultSpotId;
    }

    this._saveLocalState(next);
    this._saveSession({ uid: user.uid, mode: targetMode });
    return { ok: true, user };
  }

  mutate(mutatorFn) {
    const next = structuredClone(this.state);
    const result = mutatorFn(next);
    if (result !== false) {
      this._saveLocalState(next);
    }
    return result;
  }

  resetDemoData() {
    const seed = createInitialState();
    this._saveLocalState(seed);
    this._saveSession({ uid: 'google-uid-student-demo', mode: 'google' });
  }
}

export const cloudStore = new CloudStore();
