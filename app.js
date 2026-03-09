'use strict';

/** 
 * ═══════════════════════════════════════════════════════════════
 * CONFIG  — central place to tune all gateway parameters
 * ═══════════════════════════════════════════════════════════════ */
const CONFIG = {
  SESSION_TIMEOUT_MS : 10 * 60 * 1000,   // 10 min idle → auto logout
  SESSION_WARN_MS    :  2 * 60 * 1000,   // warn 2 min before expiry
  OTP_EXPIRY_MS      :  5 * 60 * 1000,   // OTP valid for 5 min
  OTP_LENGTH         : 6,
  MAX_PAY_ATTEMPTS   : 3,                 // failures before lockout
  MAX_OTP_ATTEMPTS   : 3,
  LOCKOUT_MS         :  5 * 60 * 1000,   // 5 min lockout after exceeded attempts
  CONV_FEE_RATE      : 0.005,            // 0.5% convenience fee
  TX_PREFIX          : 'UPAY',
  DEFAULT_THEME      : 'dark',
  ADMIN_API_KEY      : 'UNI-PAY-ADMIN-SECRET-KEY-DEMO' // Demo key, should be in a secure config
};

/**
 * ═══════════════════════════════════════════════════════════════
 * L10N (LOCALIZATION) — all user-facing strings
 * ═══════════════════════════════════════════════════════════════ */
const L10N = {
  _lang: 'en',
  _strings: {
    en: {
      sessionExpires: (m, s) => `Session expires in ${m}:${String(s).padStart(2, '0')}`,
      welcomeBack: (name) => `✅ Welcome back, ${name}!`,
      loginTitle: 'Login to UNI-Pay',
      createTitle: '⓪ Create UNI-Pay Account',
      loginSubtext: 'Enter your phone number and password to access your dashboard.',
      createSubtext: 'New to UNI-Pay? Create an account to get started.',
      sessionExpired: 'Session expired for security.',
      loggedInWelcome: (name) => `✅ Logged in! Welcome, ${name}`,
      accountCreated: (name) => `✅ Account created! Welcome, ${name}`,
      loggedOut: 'Logged out successfully.',
      otpSent: (phone) => `OTP sent to ${phone}`,
      otpSending: 'Sending new OTP...',
      pdfGenerating: 'Generating PDF...',
      pdfGenerated: 'PDF downloaded successfully.',
      validPhone: '✓ Valid phone number format',
      phoneHint: 'Malawi: +265xxxxxxxxx or 09xxxxxxxx',
      fetching: 'Fetching Balance...',
      processing: 'Processing Payment...',
      cleared: 'CLEARED',
      awaitingPayment: 'Awaiting payment',
      smsMock: (invId, txId) => `Notification: Your fees for ${invId} are CLEARED. Ref: ${txId}`,
      errors: {
        phoneAndPasswordRequired: 'Please enter your phone number and password.',
        incorrectPassword: 'Incorrect password.',
        accountNotFound: 'No account found with this phone number.',
        userExists: 'Account with this phone number already exists.',
        incorrectCredentials: 'Incorrect phone number or password.',
        allFieldsRequired: 'Please fill in your name, phone number, and password.',
        passwordLength: 'Password must be at least 6 characters long.',
        nameRequired: 'Please enter your name to log in.',
        nameAndPhoneRequired: 'Please enter your name and phone number.',
        invalidPhone: 'Enter a valid Malawi phone number.',
        invoiceRequired: 'Enter invoice number.',
        tooManyFailures: (s) => `Too many failures. Wait ${Math.ceil(s/1000)}s`,
        selectProvider: 'Select a provider.',
        pdfLibraryMissing: 'PDF library missing.',
        pdfFailed: 'PDF generation failed.',
        shareNotSupported: 'Web Share not supported on this browser.',
        noTxnToShare: 'No transaction data to share.',
        shareFailed: (msg) => `Could not share: ${msg}`,
        otpVerifyFailed: (attempts) => `Incorrect OTP — ${attempts} attempts left.`,
      }
    }
  },
  get(key, ...args) {
    const keys = key.split('.');
    const str = keys.reduce((o, k) => (o && o[k] !== undefined) ? o[k] : key, this._strings[this._lang]);
    return typeof str === 'function' ? str(...args) : str;
  }
};

const UNI_NAMES = {
  LUANAR : 'LUANAR (Bunda)',
  UNIMA  : 'UNIMA',
  MUST   : 'MUST (Malawi University of Science and Technology)',
  MUBAS  : 'MUBAS',
};

const MOCK_DB = {
  LUANAR: {
    'INV-2026-001': { name: 'Alex Banda', student: 'BUN/IRR/2025/001', semester: '2026/1', balance: 250000, due: '2026-04-15' },
    'INV-2026-002': { name: 'Jane Phiri', student: 'BUN/AGR/2025/045', semester: '2026/1', balance: 180000, due: '2026-03-20' }
  },
  UNIMA: {
    'INV-UNI-456': { name: 'John Smith', student: 'UNIMA/ENG/2024/123', semester: '2026/1', balance: 320000, due: '2026-04-10' },
    'INV-UNI-457': { name: 'Grace Mwale', student: 'UNIMA/LAW/2024/078', semester: '2026/1', balance: 290000, due: '2026-04-05' }
  },
  MUST: {
    'INV-MST-901': { name: 'Kelvin Chalamira', student: 'MUST/BIT/2025/001', semester: '2026/1', balance: 450000, due: '2026-05-10' },
    'INV-MST-902': { name: 'Loveness Kapichi', student: 'MUST/BSC/2025/045', semester: '2026/1', balance: 400000, due: '2026-04-20' }
  },
  MUBAS: {
    'INV-MUB-101': { name: 'Patrick Chirwa', student: 'MUBAS/BUS/2025/034', semester: '2026/1', balance: 195000, due: '2026-04-20' },
    'INV-MUB-102': { name: 'Veronica Lungu', student: 'MUBAS/IT/2025/067', semester: '2026/1', balance: 210000, due: '2026-04-12' }
  }
};

/** 
 * ═══════════════════════════════════════════════════════════════
 * ERROR REGISTRY  — every error has a code and human message
 * ═══════════════════════════════════════════════════════════════ */
const ERR = {
  E001 : 'Insufficient funds — check your mobile money balance.',
  E002 : 'Network timeout — please try again in a moment.',
  E003 : 'Provider temporarily unavailable — try another network.',
  E004 : 'Invoice or student record not found.',
  E005 : 'Session expired — please login again.',
  E006 : 'Too many failed attempts — account locked for 5 minutes.',
  E007 : 'Incorrect OTP — please check the code and retry.',
  E008 : 'Duplicate transaction detected — this payment was already processed.',
  E009 : 'Payment cancelled by user.',
  E010 : 'Phone number not registered with the selected provider.',
  E011 : 'An account with this phone number already exists.',
  E012 : 'No account found with this phone number.',
  E013 : 'Incorrect password.',
};

/** 
 * ═══════════════════════════════════════════════════════════════
 * SECURITY HELPERS
 * ═══════════════════════════════════════════════════════════════ */
const Security = {
  token(byteLen = 16) {
    const buf = new Uint8Array(byteLen);
    (self.crypto || self.msCrypto).getRandomValues(buf);
    return Array.from(buf, b => b.toString(16).padStart(2, '0')).join('');
  },
  async sha256(str) {
    // NOTE: In a real-world, production application, password hashing should be
    // performed on the server-side using a slow, salted hashing algorithm
    // like Argon2 or bcrypt to protect against rainbow table and brute-force attacks.
    // This client-side SHA-256 is for demonstration purposes only.
    const buf = new TextEncoder().encode(str);
    const hashBuffer = await (self.crypto || self.msCrypto).subtle.digest('SHA-256', buf);
    return Array.from(new Uint8Array(hashBuffer), b => b.toString(16).padStart(2, '0')).join('');
  },
  otp() {
    const buf = new Uint8Array(4);
    (self.crypto || self.msCrypto).getRandomValues(buf);
    const n = new DataView(buf.buffer).getUint32(0) % 1_000_000;
    return String(n).padStart(6, '0');
  },
  hash(str) {
    // FNV-1a (non-cryptographic hash). Good for checksums/integrity, not for security.
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
      h = Math.imul(h ^ str.charCodeAt(i), 0x01000193) >>> 0;
    }
    return h.toString(16).toUpperCase().padStart(8, '0');
  },
  maskPhone(p = '') {
    // Guard against null or undefined values which would cause .replace to fail.
    // Also ensure p is a string (handles cases where phone is stored as a number).
    const d = String(p || '').replace(/\D/g, '');
    if (d.length < 6) return '•••••••••••';
    return d.slice(0, 3) + '•'.repeat(Math.max(0, d.length - 5)) + d.slice(-2);
  },
  maskAccount(acc = '') {
    const d = String(acc || '').replace(/\D/g, '');
    if (d.length < 6) return '••••';
    return d.slice(0, 2) + '•'.repeat(Math.max(0, d.length - 4)) + d.slice(-2);
  },
  validPhone(p) {
    const c = (p || '').replace(/[\s\-]/g, '');
    return /^\+265\d{9}$/.test(c) || /^0[89]\d{8}$/.test(c);
  }
};

/** 
 * ═══════════════════════════════════════════════════════════════
 * AUDIT LOG & RATE LIMITER
 * ═══════════════════════════════════════════════════════════════ */
const Audit = {
  KEY: 'unipay_audit_v1',
  add(event, data = {}) {
    try {
      const log = JSON.parse(localStorage.getItem(this.KEY) || '[]');
      log.push({ event, data, ts: new Date().toISOString(), sid: State.sessionId });
      if (log.length > 500) log.splice(0, log.length - 500);
      localStorage.setItem(this.KEY, JSON.stringify(log));
    } catch (_) {}
  }
};

const Rate = {
  KEY: 'unipay_rate_v1',
  _get()     { try { return JSON.parse(localStorage.getItem(this.KEY)) || { n: 0, until: 0 }; } catch (_) { return { n: 0, until: 0 }; } },
  _save(d)   { try { localStorage.setItem(this.KEY, JSON.stringify(d)); } catch (_) {} },
  locked()   { return this._get().until > Date.now(); },
  fail() {
    const d = this._get();
    d.n = (d.n || 0) + 1;
    if (d.n >= CONFIG.MAX_PAY_ATTEMPTS) { d.until = Date.now() + CONFIG.LOCKOUT_MS; d.n = 0; }
    this._save(d);
    return d;
  },
  reset() { this._save({ n: 0, until: 0 }); },
};

/** 
 * ═══════════════════════════════════════════════════════════════
 * IDEMPOTENCY & OTP SERVICE
 * ═══════════════════════════════════════════════════════════════ */
const Idem = {
  KEY: 'unipay_idem_v1',
  make(invoice, amount, provider) {
    const window = new Date().toISOString().slice(0, 16);
    return 'idem_' + Security.hash(`${invoice}|${amount}|${provider}|${window}`);
  },
  done(key) {
    try { return !!(JSON.parse(localStorage.getItem(this.KEY) || '{}')[key]); } catch (_) { return false; }
  },
  mark(key, txId) {
    try {
      const m = JSON.parse(localStorage.getItem(this.KEY) || '{}');
      m[key] = { txId, ts: new Date().toISOString() };
      localStorage.setItem(this.KEY, JSON.stringify(m));
    } catch (_) {}
  }
};

const OTP = {
  _cur: null,
  send(phone) {
    const code = Security.otp();
    this._cur = { code, phone, at: Date.now(), tries: 0 };
    console.log(
      `%c📱 [UNI-Pay SIMULATED SMS → ${phone}]\n` +
      `  OTP: ${code}\n  Valid for 5 minutes. Never share this code.`,
      'background:#071f2b;color:#00d0a1;font-size:13px;padding:8px 12px;border-radius:6px;line-height:1.8'
    );
    Audit.add('OTP_SENT', { phone: Security.maskPhone(phone) });
    UI.text('otpPhoneDisplay', Security.maskPhone(phone));
    UI.text('otpDevHint', `DEMO: Code is ${code}`);
    return code; 
  },
  verify(entered) {
    if (!this._cur) return { ok: false, msg: 'No OTP pending. Request a new one.' };
    if (Date.now() - this._cur.at > CONFIG.OTP_EXPIRY_MS) {
      this._cur = null;
      return { ok: false, msg: 'OTP expired. Please request a new one.' };
    }
    this._cur.tries++;
    if (entered === this._cur.code) { const p = this._cur.phone; this._cur = null; return { ok: true, phone: p }; }
    if (this._cur.tries >= CONFIG.MAX_OTP_ATTEMPTS) { this._cur = null; return { ok: false, msg: ERR.E006 }; } // Lockout
    return { ok: false, msg: L10N.get('errors.otpVerifyFailed', CONFIG.MAX_OTP_ATTEMPTS - this._cur.tries) };
  }
};

/** 
 * ═══════════════════════════════════════════════════════════════
 * APPLICATION STATE & API
 * ═══════════════════════════════════════════════════════════════ */
const State = {
  sessionId   : null,
  user        : JSON.parse(localStorage.getItem('unipay_user')),
  currInv     : null,
  prov        : null,
  phone       : null,
  bankAccount : null,
  total       : 0,
  idemKey     : null,
  paying      : false,
  forceFail   : false,
  adminToken  : localStorage.getItem('unipay_admin_token'),
  adminLoginTime : localStorage.getItem('unipay_admin_login_time'),

  reset() {
    this.currInv = this.prov = this.phone = this.idemKey = this.bankAccount = null;
    this.total = 0;
    this.paying = false;
  },

  isAdminSessionValid() {
    if (!this.adminToken || !this.adminLoginTime) return false;
    const elapsed = Date.now() - parseInt(this.adminLoginTime);
    return elapsed < 10 * 60 * 1000; // 10 minutes
  },

  clearAdminSession() {
    this.adminToken = null;
    this.adminLoginTime = null;
    localStorage.removeItem('unipay_admin_token');
    localStorage.removeItem('unipay_admin_login_time');
  }
};

/** 
 * ═══════════════════════════════════════════════════════════════
 * MOCK AUTH (for offline fallback)
 * ═══════════════════════════════════════════════════════════════ */
const MockAuth = {
  DB_KEY: 'unipay_mock_users_db',
  _getDB() { try { return JSON.parse(localStorage.getItem(this.DB_KEY) || '{}'); } catch(e) { return {}; } },
  _saveDB(db) { localStorage.setItem(this.DB_KEY, JSON.stringify(db)); },

  async register({ name, phone, email, password }) {
    const db = this._getDB();
    if (db[phone]) {
      throw { code: 'E011', msg: L10N.get('errors.userExists') };
    }
    const passwordHash = await Security.sha256(password);
    const newUser = { name, phone, email, passwordHash, joined: new Date().toISOString() };
    db[phone] = newUser;
    this._saveDB(db);
    const { passwordHash: _, ...safeUser } = newUser;
    return safeUser;
  },

  async login({ phone, password }) {
    const db = this._getDB();
    const user = db[phone];
    if (!user) throw { code: 'E012', msg: L10N.get('errors.accountNotFound') };
    
    const passwordHash = await Security.sha256(password);
    if (user.passwordHash !== passwordHash) throw { code: 'E013', msg: L10N.get('errors.incorrectPassword') };
    
    const { passwordHash: _, ...safeUser } = user;
    return safeUser;
  }
};

const API = {
  // The base URL for our new backend server
  BASE_URL: 'http://localhost:3000/api',

  async init() {
    try {
      const res = await fetch(`${this.BASE_URL}/health`);
      if (res.ok) console.log('%c✅ Backend Connected', 'color:#2ee59d;font-weight:bold;font-size:12px');
      else throw new Error('Health check failed');
    } catch (e) {
      console.log('%c⚠️ Backend Offline — Using Mock Data', 'color:#ffd166;font-weight:bold;font-size:12px');
    }
  },

  async sendOtp(phone) {
    try {
      const response = await fetch(`${this.BASE_URL}/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone }),
      });
      const data = await response.json();
      if (!response.ok) throw data;
      // The backend might send back the simulated OTP for the demo
      if (data.simulatedOtp) {
        UI.text('otpDevHint', `DEMO: Code is ${data.simulatedOtp}`);
      } else {
        UI.hide('otpDevHint'); // Hide hint if using real Twilio
      }
      return data;
    } catch (e) {
      console.warn('Backend unavailable, simulating OTP send:', e.message);
      OTP.send(phone); // Use the local simulation
      return { success: true, msg: `OTP sent to ${phone} (simulated)` };
    }
  },

  async lookup(uni, invNum) {
    try {
      // Try fetching from backend
      const response = await fetch(`${this.BASE_URL}/lookup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uni, invId: invNum }),
      });
      const data = await response.json();
      if (!response.ok) throw data;
      return data;
    } catch (e) {
      // Fallback to mock if server is down (for demo purposes)
      console.warn('Backend unavailable, using mock data:', e);
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          const inv = MOCK_DB[uni]?.[invNum];
          inv ? resolve({ ...inv, id: invNum, uni }) : reject({ code: 'E004', msg: ERR.E004 });
        }, 800);
      });
    }
  },

  async getTransactions(page = 1, limit = 10, search = '') {
    try {
      const response = await fetch(`${this.BASE_URL}/admin/transactions?page=${page}&limit=${limit}&search=${encodeURIComponent(search)}`, {
        headers: {
          'X-Admin-API-Key': CONFIG.ADMIN_API_KEY
        }
      });
      if (!response.ok) {
        if (response.status === 403) throw new Error('Access Denied. Invalid Admin Key.');
        throw new Error('Failed to fetch transactions');
      }
      return await response.json();
    } catch (e) {
      console.error('Could not fetch admin transactions:', e.message);
      // Fallback for offline demo
      let all = JSON.parse(localStorage.getItem('unipay_history') || '[]');
      
      if (search) {
        const s = search.toLowerCase();
        all = all.filter(t => 
          t.txId.toLowerCase().includes(s) ||
          t.invId.toLowerCase().includes(s) ||
          (t.phone && t.phone.includes(s)) ||
          t.provider.toLowerCase().includes(s)
        );
      }

      const start = (page - 1) * limit;
      return {
        data: all.slice(start, start + limit),
        meta: {
          total: all.length,
          page,
          limit,
          totalPages: Math.ceil(all.length / limit) || 1
        }
      };
    }
  },

  async adminLogin({ username, password }) {
    try {
      const response = await fetch(`${this.BASE_URL}/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      
      const data = await response.json();
      if (!response.ok) throw data;
      return data;
    } catch (e) {
      throw e;
    }
  },

  async login({ phone, password }) {
    try {
      const response = await fetch(`${this.BASE_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, password }),
      });
      
      const ct = response.headers.get('content-type');
      if (!ct || !ct.includes('application/json')) throw new Error('Non-JSON response');

      const data = await response.json();
      if (!response.ok) throw data;
      return data;
    } catch (e) {
      console.warn('Backend unavailable, using mock login:', e.message || e);
      return MockAuth.login({ phone, password });
    }
  },

  async register({ name, phone, email, password }) {
    try {
      const response = await fetch(`${this.BASE_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, email, password }),
      });

      const ct = response.headers.get('content-type');
      if (!ct || !ct.includes('application/json')) throw new Error('Non-JSON response');

      const data = await response.json();
      if (!response.ok) throw data;
      return data;
    } catch (e) {
      console.warn('Backend unavailable, using mock registration:', e.message || e);
      return MockAuth.register({ name, phone, email, password });
    }
  },

  async process({ invId, amount, provider, idemKey, phone, otp }) {
    try {
      const response = await fetch(`${this.BASE_URL}/pay`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ invId, amount, provider, idemKey, phone, otp }),
      });
      const data = await response.json();
      if (!response.ok) {
        if (response.status === 429) Rate.fail();
        throw data;
      }
      Rate.reset();
      const history = JSON.parse(localStorage.getItem('unipay_history') || '[]');
      history.unshift(data);
      localStorage.setItem('unipay_history', JSON.stringify(history));
      return data;
    } catch (e) {
      // Fallback to mock with OTP verification
      console.warn('Backend unavailable, using mock payment:', e.message);
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          // Verify OTP using local simulation
          const otpResult = OTP.verify(otp);
          if (!otpResult.ok) {
            return reject({ code: 'E007', msg: otpResult.msg });
          }

          if (State.forceFail) return reject({ code: 'E002', msg: ERR.E002 });
          const txId = CONFIG.TX_PREFIX + Security.token(4).toUpperCase();
          const txn = {
            txId, invId, amount, provider, phone,
            timestamp: new Date().toISOString(),
            integrity: Security.hash(`${txId}|${invId}|${amount}|${provider}`)
          };
          const historyLog = JSON.parse(localStorage.getItem('unipay_history') || '[]');
          historyLog.unshift(txn);
          localStorage.setItem('unipay_history', JSON.stringify(historyLog));
          resolve(txn);
        }, 1200);
      });
    }
  }
};

/** 
 * ═══════════════════════════════════════════════════════════════
 * SESSION MANAGER
 * ═══════════════════════════════════════════════════════════════ */
const Session = {
  _tExpire: null, _tWarn: null, _tCD: null,
  start() {
    State.sessionId = Security.token(8);
    this._arm();
    ['click', 'keydown', 'touchstart'].forEach(ev => document.addEventListener(ev, () => this._arm(), { passive: true }));
    Audit.add('SESSION_START');
  },
  _arm() {
    clearTimeout(this._tExpire); clearTimeout(this._tWarn); UI.hideWarn();
    this._tWarn = setTimeout(() => this._warn(), CONFIG.SESSION_TIMEOUT_MS - CONFIG.SESSION_WARN_MS);
    this._tExpire = setTimeout(() => this._expire(), CONFIG.SESSION_TIMEOUT_MS);
  },
  _warn() {
    let s = Math.floor(CONFIG.SESSION_WARN_MS / 1000);
    UI.showWarn();
    clearInterval(this._tCD);
    this._tCD = setInterval(() => {      
      UI.text('sessionCountdown', L10N.get('sessionExpires', Math.floor(s / 60), s % 60));
      if (s-- <= 0) clearInterval(this._tCD);
    }, 1000);
  },
  _expire() {
    Audit.add('SESSION_EXPIRED');
    UI.hideWarn();
    State.user = null; localStorage.removeItem('unipay_user');
    UI.refresh();
    UI.toast(L10N.get('sessionExpired'), false);
  }
};

/** 
 * ═══════════════════════════════════════════════════════════════
 * UI LAYER
 * ═══════════════════════════════════════════════════════════════ */
const UI = {
  $(id) { return document.getElementById(id); },
  hide(id) { const el = this.$(id); if(el) el.style.display = 'none'; },
  show(id, block = 'block') { const el = this.$(id); if(el) el.style.display = block; },
  text(id, txt) { const el = this.$(id); if(el) el.textContent = txt; },
  val(id) { const el = this.$(id); return el ? el.value.trim() : ''; },
  toast(msg, good = true) {
    const el = this.$('toast');
    if(!el) return;
    el.className = `toast ${good ? 'good' : 'bad'}`;
    el.textContent = msg;
    el.style.display = 'block';
    setTimeout(() => el.style.display = 'none', 4000);
  },
  hideWarn() { this.$('sessionWarning').classList.remove('show'); },
  showWarn() { this.$('sessionWarning').classList.add('show'); },

  _activeCard: null,
  _viewMap: {
    DASHBOARD: 'loginCard',
    PAYMENT: 'paymentCard',
    SLIP: 'clearCard',
    AUTH: 'accountCard',
    ADMIN: 'adminCard'
  },

  _showCard(cardId) {
    // Deactivate previous card
    if (this._activeCard) {
      this._activeCard.classList.remove('is-active');
    }
    // Activate new card
    const card = this.$(cardId);
    if (card) {
      card.classList.add('is-active');
      this._activeCard = card;
    }
  },

  loading(show, msg = 'Processing...') {
    const el = this.$('loadingOverlay');
    if (show) { this.text('loadingText', msg); el.classList.add('active'); }
    else { el.classList.remove('active'); }
  },

  setView(view) {
    const grid = document.querySelector('.grid');
    if (!grid) return; // Guard against missing element
    
    if (view === 'LANDING') {
      grid.classList.remove('is-single-view');
      // Hide any active card when returning to landing
      if (this._activeCard) {
        this._activeCard.classList.remove('is-active');
        this._activeCard = null;
      }
    } else {
      grid.classList.add('is-single-view');
      const cardId = this._viewMap[view];
      if (cardId) this._showCard(cardId);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  toggleAuth(isLogin) {
    const title = this.$('accCardTitle');
    const btn = this.$('createAccBtn');
    const subtext = this.$('accCardSubtext');

    if (isLogin) {
      if (title) title.textContent = L10N.get('loginTitle');
      if (btn) btn.textContent = 'Login';
      if (subtext) subtext.textContent = L10N.get('loginSubtext');
      this.hide('reg-extras');
    } else {
      if (title) title.textContent = L10N.get('createTitle');
      if (btn) btn.textContent = 'Create Account';
      if (subtext) subtext.textContent = L10N.get('createSubtext');
      this.show('reg-extras', 'block');
    }
    this.setView('AUTH');
  },

  refresh() {
    if (State.user) {
      this.text('dashWelcome', `① Welcome, ${State.user.name}`);
      this.show('logoutBtn', 'inline-flex');
      this.hide('toCreateBtn'); this.hide('toLoginBtn'); // These are in the hero
      // The "dashboard" is the view with the invoice lookup.
      this.setView('DASHBOARD');
    } else {
      this.text('dashWelcome', '① Dashboard');
      this.hide('logoutBtn');
      this.show('toCreateBtn', 'inline-flex'); this.show('toLoginBtn', 'inline-flex');
      this.setView('LANDING');
    }
  },

  renderPaymentView() {
    const inv = State.currInv;
    const fee = Math.round(inv.balance * CONFIG.CONV_FEE_RATE);
    State.total = inv.balance + fee;

    // Reset bank account UI on entering payment view
    const grp = this.$('bankAccountGroup');
    const inp = this.$('bankAccountInput');
    if (grp) grp.style.display = 'none';
    if (inp) { inp.value = ''; inp.classList.remove('is-invalid'); }

    this.text('payCardTitle', `② Payment — ${inv.id}`);
    this.text('invInvNum', inv.id);
    this.text('invName', inv.name);
    this.text('invStudId', inv.student);
    this.text('invUni', UNI_NAMES[inv.uni] || inv.uni);
    this.text('invSem', inv.semester);
    this.text('invDue', inv.due
      ? new Date(inv.due + 'T00:00:00').toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
      : '—');
    // Fee breakdown
    this.text('tuitionTxt', `MK ${inv.balance.toLocaleString()}`);
    this.text('feeTxt', `MK ${fee.toLocaleString()}`);
    this.text('totalTxt', `MK ${State.total.toLocaleString()}`);

    this.setView('PAYMENT');
  },

  renderSlip(txn) {
    this.setView('SLIP');
    this.text('stampTxt', L10N.get('cleared'));
    const s = this.$('stamp'); s.style.background = 'rgba(46,229,157,.15)'; s.style.color = '#2ee59d';
    
    this.text('sName', State.currInv.name); this.text('sId', State.currInv.student);
    this.text('sSem', State.currInv.semester || '2026/1'); this.text('sPaid', `MK ${txn.amount.toLocaleString()}`);
    this.text('sProv', txn.provider); this.text('sRef', txn.txId);
    this.text('sTime', new Date(txn.timestamp).toLocaleString('en-GB'));
    this.text('sIntegrity', txn.integrity);

    this.$('downloadBtn').disabled = this.$('printBtn').disabled = this.$('shareBtn').disabled = false;
    this.renderHistory();
    this.text('smsMock', L10N.get('smsMock', txn.invId, txn.txId));
    this.drawQR(txn.txId);
  },

  renderHistory() {
    const history = JSON.parse(localStorage.getItem('unipay_history') || '[]');
    if (!history.length) return;
    this.show('historyPanel');
    this.$('historyList').innerHTML = history.slice(0, 3).map(t => `
      <div class="slip-detail-row">
        <span>${new Date(t.timestamp).toLocaleDateString()} · ${t.invId}</span>
        <strong>MK ${t.amount.toLocaleString()}</strong>
      </div>
    `).join('');
  },

  renderAdminDashboard({ data, meta }) {
    const container = this.$('adminTableContainer');
    if (!container) return;

    if (!data || data.length === 0) {
      container.innerHTML = '<p>No transactions found.</p>';
      return;
    }

    const tableHTML = `
      <table class="admin-table">
        <thead>
          <tr>
            <th>Timestamp</th>
            <th>Txn ID</th>
            <th>Invoice ID</th>
            <th>Amount</th>
            <th>Provider</th>
            <th>Phone</th>
          </tr>
        </thead>
        <tbody>
          ${data.map(t => `
            <tr>
              <td>${new Date(t.timestamp).toLocaleString('en-GB')}</td>
              <td><code>${t.txId}</code></td>
              <td>${t.invId}</td>
              <td>MK ${t.amount.toLocaleString()}</td>
              <td>${t.provider}</td>
              <td>${Security.maskPhone(t.phone)}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
      <div style="display:flex; justify-content:space-between; align-items:center; margin-top:16px; padding-top:16px; border-top:1px solid var(--line);">
        <button id="adminPrevBtn" class="btn ghost small" ${meta.page <= 1 ? 'disabled' : ''}>← Previous</button>
        <span style="font-size:13px; color:var(--muted)">Page <b>${meta.page}</b> of ${meta.totalPages}</span>
        <button id="adminNextBtn" class="btn ghost small" ${meta.page >= meta.totalPages ? 'disabled' : ''}>Next →</button>
      </div>
    `;
    container.innerHTML = tableHTML;

    const prev = this.$('adminPrevBtn');
    const next = this.$('adminNextBtn');
    if (prev) prev.onclick = () => App.showAdminDashboard(meta.page - 1);
    if (next) next.onclick = () => App.showAdminDashboard(meta.page + 1);
  },

  drawQR(txt) {
    const qrContainer = this.$('qrContainer');
    if (!qrContainer || typeof QRCode === 'undefined') {
      console.error('QR code container not found or qrcode.js library is missing.');
      return;
    }

    // Clear any previous QR code to prevent duplicates
    qrContainer.innerHTML = '';

    const verificationUrl = `https://uni-pay.mw/verify?tx=${txt}`;

    // Create a new QR Code instance
    new QRCode(qrContainer, {
      text: verificationUrl,
      width: 140,
      height: 140,
      colorDark: '#0b2a3a',
      colorLight: '#ffffff',
      correctLevel: QRCode.CorrectLevel.H
    });
  },

  _otpTimerInterval: null,
  _startOTPTimer() {
    clearInterval(this._otpTimerInterval);
    const timerEl = this.$('otpTimer');
    if (timerEl) timerEl.style.color = 'var(--muted)';
    let s = Math.floor(CONFIG.OTP_EXPIRY_MS / 1000);
    const tick = () => {
      const m = Math.floor(s / 60), r = s % 60;
      UI.text('otpTimer', `Code expires in ${m}:${String(r).padStart(2, '0')}`);
      if (s <= 30 && timerEl) timerEl.style.color = 'var(--bad)';
      if (--s < 0) {
        clearInterval(UI._otpTimerInterval);
        UI.text('otpTimer', 'OTP expired — please request a new code.');
      }
    };
    tick();
    this._otpTimerInterval = setInterval(tick, 1000);
  }
};

/**
 * ═══════════════════════════════════════════════════════════════
 * THEME MANAGER
 * ═══════════════════════════════════════════════════════════════ */
const Theme = {
  init() {
    const savedTheme = localStorage.getItem('unipay_theme') || CONFIG.DEFAULT_THEME;
    this.set(savedTheme);

    const toggleBtn = UI.$('themeToggleBtn');
    if (toggleBtn) {
      toggleBtn.onclick = () => {
        const newTheme = document.body.classList.contains('light-theme') ? 'dark' : 'light';
        this.set(newTheme);
      };
    }
  },
  set(theme) {
    document.body.classList.toggle('light-theme', theme === 'light');
    localStorage.setItem('unipay_theme', theme);
    
    // Update icon visibility
    const sun = UI.$('themeIconSun');
    const moon = UI.$('themeIconMoon');
    if (sun && moon) {
      sun.style.display = theme === 'light' ? 'none' : 'block';
      moon.style.display = theme === 'light' ? 'block' : 'none';
    }
  }
};

/** 
 * ═══════════════════════════════════════════════════════════════
 * APP CONTROLLER
 * ═══════════════════════════════════════════════════════════════ */
const App = {
  async init() {
    await API.init();
    UI.refresh();
    Theme.init();
    Session.start();

    UI.$('toCreateBtn').onclick = () => UI.toggleAuth(false);
    UI.$('toLoginBtn').onclick = () => UI.toggleAuth(true);
    UI.$('extendSessionBtn').onclick = () => Session._arm();

    UI.$('createAccBtn').onclick = () => this.handleAuth();
    UI.$('logoutBtn').onclick = () => this.logout();
    UI.$('fetchBtn').onclick = () => this.lookupInvoice();

    // Navigation buttons
    UI.$('payBackBtn').onclick = () => UI.setView('DASHBOARD');
    UI.$('slipHomeBtn').onclick = () => this.goHome();
    UI.$('authBackBtn').onclick = () => UI.setView('LANDING');

    document.getElementsByName('provider').forEach(el => {
      el.onchange = () => {
        State.prov = el.value;
        UI.$('payBtn').disabled = false;
        const grp = UI.$('bankAccountGroup');
        const inp = UI.$('bankAccountInput');
        if (el.value === 'National Bank') {
          if (grp) grp.style.display = 'block';
        } else {
          if (grp) grp.style.display = 'none';
          if (inp) { inp.value = ''; inp.classList.remove('is-invalid'); }
          State.bankAccount = null;
        }
      };
    });

    UI.$('payBtn').onclick = () => this.initiatePayment();
    UI.$('cancelPayBtn').onclick = () => UI.$('confirmModal').classList.remove('active');
    UI.$('confirmPayBtn').onclick = () => this.confirmPayment();
    UI.$('otpCancelBtn').onclick = () => {
      UI.$('otpModal').classList.remove('active');
      clearInterval(UI._otpTimerInterval);
    };
    UI.$('otpResendBtn').onclick = () => this.resendOtp();
    UI.$('otpSubmitBtn').onclick = () => this.verifyOtpAndPay();
    UI.$('failToggleBtn').onclick = () => {
      State.forceFail = !State.forceFail;
      UI.text('failToggleBtn', `Failure: ${State.forceFail ? 'ON' : 'OFF'}`);
    };

    // Real-time phone number validation
    UI.$('phoneInput').oninput = () => this.validatePhoneRealtime();

    // OTP inputs auto-advance
    for(let i=0; i<6; i++) {
      const el = UI.$('otp_'+i);
      el.oninput = () => { if(el.value && i<5) UI.$('otp_'+(i+1)).focus(); this.verifyOtpAndPay(); };
      el.onkeydown = (e) => { if(e.key==='Backspace' && !el.value && i>0) UI.$('otp_'+(i-1)).focus(); };
    }

    UI.$('printBtn').onclick = () => window.print();
    UI.$('downloadBtn').onclick = () => this.downloadPdf();
    UI.$('shareBtn').onclick = () => this.shareSlip();

    // Admin Dashboard
    const adminLink = UI.$('adminLink');
    if (adminLink) adminLink.onclick = (e) => { e.preventDefault(); this.promptAdminLogin(); };
    
    const adminBackBtn = UI.$('adminBackBtn');
    if (adminBackBtn) adminBackBtn.onclick = () => this.goHome();
    
    const adminRefreshBtn = UI.$('adminRefreshBtn');
    if (adminRefreshBtn) adminRefreshBtn.onclick = () => this.showAdminDashboard(this._adminPage);

    const adminSearch = UI.$('adminSearchInput');
    if (adminSearch) {
      let debounce;
      adminSearch.oninput = () => {
        clearTimeout(debounce);
        debounce = setTimeout(() => {
          this._adminSearch = adminSearch.value.trim();
          this.showAdminDashboard(1);
        }, 300);
      };
    }

    // Admin Login Modal
    const adminLoginBtn = UI.$('adminLoginBtn');
    if (adminLoginBtn) adminLoginBtn.onclick = () => this.handleAdminLogin();
    
    const adminLoginCloseBtn = UI.$('adminLoginCloseBtn');
    if (adminLoginCloseBtn) adminLoginCloseBtn.onclick = () => UI.$('adminLoginModal').classList.remove('active');
    
    const adminPasswordInput = UI.$('adminPassword');
    if (adminPasswordInput) {
      adminPasswordInput.onkeydown = (e) => {
        if (e.key === 'Enter') this.handleAdminLogin();
      };
    }
  },

  _adminPage: 1,
  _adminSearch: '',

  promptAdminLogin() {
    // Check if session is still valid
    if (State.isAdminSessionValid()) {
      this.showAdminDashboard();
      return;
    }
    
    // Clear expired session
    State.clearAdminSession();
    
    // Clear previous inputs
    UI.$('adminUsername').value = '';
    UI.$('adminPassword').value = '';
    UI.hide('adminLoginError');
    
    // Show login modal
    UI.$('adminLoginModal').classList.add('active');
    UI.$('adminUsername').focus();
  },

  async handleAdminLogin() {
    const username = UI.val('adminUsername');
    const password = UI.val('adminPassword');
    
    if (!username || !password) {
      UI.show('adminLoginError');
      UI.text('adminLoginError', 'Please enter both username and password.');
      return;
    }
    
    UI.loading(true, 'Authenticating...');
    
    try {
      const result = await API.adminLogin({ username, password });
      const loginTime = Date.now().toString();
      
      State.adminToken = result.token;
      State.adminLoginTime = loginTime;
      localStorage.setItem('unipay_admin_token', result.token);
      localStorage.setItem('unipay_admin_login_time', loginTime);
      
      UI.$('adminLoginModal').classList.remove('active');
      UI.toast('Admin login successful! Session valid for 10 minutes.');
      
      this.showAdminDashboard();
    } catch (err) {
      UI.show('adminLoginError');
      UI.text('adminLoginError', err.msg || 'Invalid credentials. Please try again.');
    } finally {
      UI.loading(false);
    }
  },

  async showAdminDashboard(page = 1) {
    // Check if admin session is valid
    if (!State.isAdminSessionValid()) {
      State.clearAdminSession();
      UI.toast('Admin session expired. Please login again.', false);
      this.promptAdminLogin();
      return;
    }
    
    this._adminPage = page;
    UI.loading(true, 'Fetching transactions...');
    try {
      const result = await API.getTransactions(page, 10, this._adminSearch);
      UI.renderAdminDashboard(result);
      UI.setView('ADMIN');
    } catch (err) {
      UI.toast(err.message || 'Failed to load admin data.', false);
    } finally {
      UI.loading(false);
    }
  },

  async handleAuth() {
    const isLogin = UI.$('createAccBtn').textContent === 'Login';
    UI.loading(true, isLogin ? 'Logging in...' : 'Creating account...');

    try {
      const phone = UI.val('regPhone');
      const password = UI.val('regPassword');

      if (isLogin) {
        // --- LOGIN FLOW ---
        if (!phone || !password) throw new Error(L10N.get('errors.phoneAndPasswordRequired'));
        const user = await API.login({ phone, password });
        State.user = user;
        localStorage.setItem('unipay_user', JSON.stringify(user));
        UI.toast(L10N.get('welcomeBack', State.user.name));
      } else {
        // --- REGISTRATION FLOW ---
        const name = UI.val('regName');
        const email = UI.val('regEmail');

        if (!name || !phone || !password) throw new Error(L10N.get('errors.allFieldsRequired'));
        if (!Security.validPhone(phone)) throw new Error(L10N.get('errors.invalidPhone'));
        if (password.length < 6) throw new Error(L10N.get('errors.passwordLength'));

        const user = await API.register({ name, phone, email, password });
        State.user = user;
        localStorage.setItem('unipay_user', JSON.stringify(user));
        UI.toast(L10N.get('accountCreated', user.name));
      }

      UI.refresh();
      setTimeout(() => { const el = UI.$('invoiceNum'); if(el) el.focus(); }, 100);
    } catch (err) {
      UI.toast(err.msg || err.message, false);
    } finally {
      UI.loading(false);
    }
  },

  logout() {
    localStorage.removeItem('unipay_user'); State.user = null;
    State.reset();
    UI.refresh();
    UI.toast(L10N.get('loggedOut'));
  },

  goHome() {
    State.reset();
    UI.refresh();
  },

  async lookupInvoice() {
    if (Rate.locked()) return UI.toast(L10N.get('errors.tooManyFailures', (Rate._get().until - Date.now())/1000), false);
    
    const uni = UI.val('uniSelect'), invId = UI.val('invoiceNum').toUpperCase();
    if (!invId) return UI.toast(L10N.get('errors.invoiceRequired'), false);

    UI.hide('loginErr');
    UI.loading(true, L10N.get('fetching'));
    
    try {
      State.currInv = await API.lookup(uni, invId);
      UI.renderPaymentView();
    } catch (e) {
      UI.show('loginErr'); UI.text('loginErr', e.msg || 'Connection failed');
      Rate.fail();
    } finally {
      UI.loading(false);
    }
  },

  initiatePayment() {
    const rawPhone = UI.val('phoneInput');
    if (!Security.validPhone(rawPhone)) return UI.toast(L10N.get('errors.invalidPhone'), false);
    if (!State.prov) return UI.toast(L10N.get('errors.selectProvider'), false);

    // If bank transfer, require bank account number (8–16 digits)
    if (State.prov === 'National Bank') {
      const bankRaw = UI.val('bankAccountInput');
      const bank = (bankRaw || '').replace(/\D/g, '');
      const inp = UI.$('bankAccountInput');
      if (bank.length < 8 || bank.length > 16) {
        if (inp) inp.classList.add('is-invalid');
        return UI.toast('Enter a valid bank account number (8–16 digits).', false);
      }
      if (inp) inp.classList.remove('is-invalid');
      State.bankAccount = bank;
    }

    const phone = rawPhone.replace(/[\s\-]/g, '');
    const inv = State.currInv;
    UI.text('cnfName', inv.name); UI.text('cnfId', inv.student); UI.text('cnfSem', inv.semester || '2026/1');
    UI.text('cnfProvider', State.prov); UI.text('cnfPhone', Security.maskPhone(phone));
    if (State.prov === 'National Bank') {
      UI.show('cnfBankRow');
      UI.text('cnfBankAccount', Security.maskAccount(State.bankAccount));
    } else {
      UI.hide('cnfBankRow');
    }
    UI.text('cnfTuition', `MK ${inv.balance.toLocaleString()}`);
    UI.text('cnfFee', `MK ${(Math.round(inv.balance * CONFIG.CONV_FEE_RATE)).toLocaleString()}`);
    UI.text('cnfTotal', `MK ${State.total.toLocaleString()}`);
    
    State.phone = phone;
    State.idemKey = Idem.make(inv.id, State.total, State.prov);
    UI.$('confirmModal').classList.add('active');
  },

  async confirmPayment() {
    UI.$('confirmModal').classList.remove('active');
    for(let i=0; i<6; i++) { UI.$('otp_'+i).value = ''; }

    UI.loading(true, 'Sending OTP...');
    try {
      await API.sendOtp(State.phone);
      UI.toast(L10N.get('otpSent', Security.maskPhone(State.phone)));
      UI.$('otpModal').classList.add('active');
      UI.$('otp_0').focus();
      UI._startOTPTimer();
    } catch (err) {
      UI.toast(err.message, false);
    } finally {
      UI.loading(false);
    }
  },

  async resendOtp() {
    if (!State.phone) return;
    UI.toast(L10N.get('otpSending'));
    try {
      await API.sendOtp(State.phone);
      UI._startOTPTimer();
    } catch (err) {
      UI.toast(err.message, false);
    }
  },

  async verifyOtpAndPay() {
    const otp = Array.from({length:6}, (_,i) => UI.val('otp_'+i)).join('');
    if (otp.length < 6) return;

    UI.$('otpModal').classList.remove('active');
    UI.loading(true, L10N.get('processing'));

    try {
      const txn = await API.process({ 
        invId: State.currInv.id, amount: State.total, 
        provider: State.prov, idemKey: State.idemKey, phone: State.phone,
        bankAccount: State.prov === 'National Bank' ? State.bankAccount : undefined,
        otp: otp
      });
      UI.renderSlip(txn);
      Rate.reset();
    } catch (e) {
      // Handle OTP errors gracefully by re-opening the modal
      if (e.code === 'E007' || (e.msg && e.msg.includes('OTP'))) {
        UI.toast(e.msg || 'Incorrect OTP.', false);
        // Re-open modal if not locked out
        if (!e.msg.includes('locked')) {
          UI.$('otpModal').classList.add('active');
          for(let i=0; i<6; i++) { UI.$('otp_'+i).value = ''; }
          UI.$('otp_0').focus();
        }
      } else {
        UI.show('payErr'); UI.text('payErr', e.msg || 'Payment failed');
      }
      Rate.fail();
    } finally {
      UI.loading(false);
    }
  },

  validatePhoneRealtime() {
    const phoneInput = UI.$('phoneInput');
    const phoneHint = UI.$('phoneHint');
    if (Security.validPhone(phoneInput.value)) {
      phoneHint.style.color = 'var(--good)';
      phoneHint.textContent = L10N.get('validPhone');
    } else {
      phoneHint.style.color = 'var(--muted)';
      phoneHint.textContent = L10N.get('phoneHint');
    }
  },

  downloadPdf() {
    if (typeof html2pdf === 'undefined') return UI.toast(L10N.get('errors.pdfLibraryMissing'), false);
    
    const element = UI.$('slipArea');
    element.classList.add('pdf-mode'); // Force light theme for PDF

    const opt = {
      margin: 10,
      filename: `UNI-Pay_Clearance_${State.currInv ? State.currInv.id : 'Slip'}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, scrollY: 0 },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    UI.toast(L10N.get('pdfGenerating'));
    html2pdf().set(opt).from(element).save()
      .then(() => { UI.toast(L10N.get('pdfGenerated')); element.classList.remove('pdf-mode'); })
      .catch(() => { UI.toast(L10N.get('errors.pdfFailed'), false); element.classList.remove('pdf-mode'); });
  },

  async shareSlip() {
    if (!navigator.share) return UI.toast(L10N.get('errors.shareNotSupported'), false);
    
    const inv = State.currInv;
    const txn = (JSON.parse(localStorage.getItem('unipay_history') || '[]'))[0];
    if (!inv || !txn) return UI.toast(L10N.get('errors.noTxnToShare'), false);

    const shareData = {
      title: `UNI-Pay Clearance: ${inv.id}`,
      text: `Fee payment cleared for ${inv.name} (Ref: ${txn.txId}). Amount: MK ${txn.amount.toLocaleString()}.`,
      url: window.location.href // In a real app, this would be a link to a verifiable receipt page
    };

    try {
      await navigator.share(shareData);
      Audit.add('SLIP_SHARED', { txId: txn.txId });
    } catch (err) {
      if (err.name !== 'AbortError') UI.toast(L10N.get('errors.shareFailed', err.message), false);
    }
  }
};

/** 
 * ═══════════════════════════════════════════════════════════════
 * INITIALIZATION
 * ═══════════════════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => App.init());
