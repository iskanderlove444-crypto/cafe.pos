    // ==================== DEFAULT SEED DATA ====================
    const EMOJI_OPTIONS = ['☕', '🧊', '🍰', '🥐', '🥤', '🍔', '🍵', '🥭', '🍊', '🍫', '💧', '🥪', '🍨', '💨'];

    const DEFAULT_USERS = [
      { id: 1, name: 'الأدمن (المدير)', role: 'admin', jobTitle: 'مدير الكافيه', phone: '', email: '', passwordHash: '', approvalPinHash: '', pinHash: '1234', avatar: '', active: true, isMain: true, createdAt: Date.now(), lastLoginAt: null },
      { id: 2, name: 'كاشير (عامل)', role: 'cashier', jobTitle: 'كاشير صباحي', phone: '', email: '', passwordHash: '', approvalPinHash: '', pinHash: '0000', avatar: '', active: true, isMain: false, createdAt: Date.now(), lastLoginAt: null }
    ];

    const DEFAULT_CATEGORIES = ['مشروبات ساخنة', 'مشروبات باردة', 'عصائر فريش', 'حلويات ومخبوزات', 'مياه ومشروبات'];

    const DEFAULT_MENU = [
      { id: 1, name: 'إسبريسو', category: 'مشروبات ساخنة', price: 45, cost: 12, icon: '☕', available: true, hasOptions: true },
      { id: 2, name: 'لاتيه', category: 'مشروبات ساخنة', price: 75, cost: 22, icon: '☕', available: true, hasOptions: true },
      { id: 3, name: 'كابتشينو', category: 'مشروبات ساخنة', price: 75, cost: 22, icon: '☕', available: true, hasOptions: true },
      { id: 4, name: 'فلات وايت', category: 'مشروبات ساخنة', price: 80, cost: 24, icon: '☕', available: true, hasOptions: true },
      { id: 5, name: 'شاي بالنعناع', category: 'مشروبات ساخنة', price: 30, cost: 6, icon: '🍵', available: true, hasOptions: true },
      { id: 6, name: 'أيس لاتيه', category: 'مشروبات باردة', price: 85, cost: 25, icon: '🧊', available: true, hasOptions: true },
      { id: 7, name: 'أيس سبانيش لاتيه', category: 'مشروبات باردة', price: 95, cost: 30, icon: '🧊', available: true, hasOptions: true },
      { id: 8, name: 'سموزي مانجو', category: 'عصائر فريش', price: 75, cost: 22, icon: '🥭', available: true, hasOptions: true },
      { id: 9, name: 'عصير برتقال فريش', category: 'عصائر فريش', price: 65, cost: 18, icon: '🍊', available: true, hasOptions: true },
      { id: 10, name: 'تشيز كيك', category: 'حلويات ومخبوزات', price: 95, cost: 38, icon: '🍰', available: true, hasOptions: false },
      { id: 11, name: 'مولتن كيك', category: 'حلويات ومخبوزات', price: 110, cost: 42, icon: '🍫', available: true, hasOptions: false },
      { id: 12, name: 'كرواسون جبنة', category: 'حلويات ومخبوزات', price: 55, cost: 20, icon: '🥐', available: true, hasOptions: false },
      { id: 13, name: 'مياه معدنية', category: 'مياه ومشروبات', price: 15, cost: 5, icon: '💧', available: true, hasOptions: false }
    ];

    function buildDefaultTables() {
      const arr = [];
      for (let i = 1; i <= 12; i++) {
        arr.push({
          id: `table-${i}`,
          name: `ترابيزة ${i}`,
          zone: i <= 8 ? 'صالة داخلية' : 'أوت دور',
          seats: 4
        });
      }
      return arr;
    }

    const DEFAULT_SETTINGS = {
      cafeName: 'كافيه الأصالة',
      phone: '0100-000-0000',
      address: 'القاهرة، مصر',
      receiptFooter: 'شكراً لزيارتكم كافيه الأصالة ☕ نتمنى لكم يوماً سعيداً',
      taxRate: 0
    };

    const DEFAULT_HR_SETTINGS = {
      workingDaysPerMonth: 26,
      enableGracePeriod: true,
      graceMinutes: 15,
      latePenaltyMultiplier: 1,
      overtimeMultiplier: 1.5,
      minOvertimeMinutes: 15
    };

    function normalizeHrSettings(raw) {
      const src = (raw && typeof raw === 'object') ? raw : {};
      const workingDaysRaw = Number(src.workingDaysPerMonth);
      const workingDaysPerMonth = Number.isFinite(workingDaysRaw)
        ? Math.min(31, Math.max(1, Math.round(workingDaysRaw)))
        : DEFAULT_HR_SETTINGS.workingDaysPerMonth;
      const enableGracePeriod = src.enableGracePeriod !== undefined
        ? Boolean(src.enableGracePeriod)
        : DEFAULT_HR_SETTINGS.enableGracePeriod;
      const graceRaw = Number(src.graceMinutes);
      const graceMinutes = Number.isFinite(graceRaw)
        ? Math.min(120, Math.max(0, Math.round(graceRaw)))
        : DEFAULT_HR_SETTINGS.graceMinutes;
      const lateMultRaw = Number(src.latePenaltyMultiplier);
      const latePenaltyMultiplier = Number.isFinite(lateMultRaw)
        ? Math.max(0, lateMultRaw)
        : DEFAULT_HR_SETTINGS.latePenaltyMultiplier;
      const otMultRaw = Number(src.overtimeMultiplier);
      const overtimeMultiplier = Number.isFinite(otMultRaw)
        ? Math.max(0, otMultRaw)
        : DEFAULT_HR_SETTINGS.overtimeMultiplier;
      const minOtRaw = Number(src.minOvertimeMinutes);
      const minOvertimeMinutes = Number.isFinite(minOtRaw)
        ? Math.min(180, Math.max(0, Math.round(minOtRaw)))
        : DEFAULT_HR_SETTINGS.minOvertimeMinutes;
      return {
        workingDaysPerMonth,
        enableGracePeriod,
        graceMinutes,
        latePenaltyMultiplier,
        overtimeMultiplier,
        minOvertimeMinutes
      };
    }

    const DEFAULT_MODIFIERS = {
      sizes: [
        { id: 'sz-reg', label: 'عادي', price: 0 },
        { id: 'sz-lg', label: 'كبير', price: 15 }
      ],
      addons: [
        { id: 'ad-1', label: 'إكسترا شوت إسبريسو', price: 20 },
        { id: 'ad-2', label: 'لبن شوفان', price: 25 },
        { id: 'ad-3', label: 'صوص كراميل', price: 15 }
      ]
    };

    function normalizeModifiers(raw) {
      const sizes = (raw && Array.isArray(raw.sizes) && raw.sizes.length)
        ? raw.sizes.map((s, i) => ({
            id: s.id || `sz-${i}`,
            label: String(s.label || '').trim() || 'عادي',
            price: Math.max(0, Number(s.price) || 0)
          }))
        : DEFAULT_MODIFIERS.sizes.map(s => ({ ...s }));
      const addons = (raw && Array.isArray(raw.addons))
        ? raw.addons.map((a, i) => ({
            id: a.id || `ad-${i}`,
            label: String(a.label || '').trim(),
            price: Math.max(0, Number(a.price) || 0)
          })).filter(a => a.label)
        : DEFAULT_MODIFIERS.addons.map(a => ({ ...a }));
      return { sizes, addons };
    }

    const STORAGE_KEY = 'cafe_pos_pro_v3';
    const REMEMBERED_PHONE_KEY = 'cafe_remembered_phone';
    const SESSION_UID_KEY = 'cafe_pos_session_uid';

    // ==================== STATE ====================
    let state = {
      users: [],
      categories: [],
      menu: [],
      tables: [],
      modifiers: normalizeModifiers(null),
      settings: { ...DEFAULT_SETTINGS },
      openOrders: {},
      completedOrders: [],
      currentShift: null,
      closedShifts: [],
      auditLog: [],
      inventory: [],
      inventoryLogs: [],
      modifierRecipes: {},
      stocktakeHistory: [],
      suppliers: [],
      supplierTransactions: [],
      fixedExpenses: [],
      attendanceLogs: [],
      staffTransactions: [],
      hrSettings: { ...DEFAULT_HR_SETTINGS },
      orderCounter: 1001,

      // UI / Session State
      currentUser: null,
      legacyMigrationMode: false,
      activeTarget: 'takeaway',
      activeCategory: 'الكل',
      selectedPaymentMethod: 'كاش',
      pendingAddonItem: null,
      selectedSize: { id: 'sz-reg', label: 'عادي', price: 0 },
      selectedSugar: 'بدون تحديد',
      pendingAdminAction: null,
      pendingSplitCheckout: null,
      pendingTransferTarget: null,
      splitDraft: [],
      reportFilterPreset: 'all',
      reportDateFrom: '',
      reportDateTo: '',
      pendingInvMove: null,
      pendingVoidInventory: null,
      recipeDraft: null,
      modifierRecipeDraft: null,
      activeInventorySubTab: 'stock',
      activeUsersSubTab: 'accounts',
      pendingSupplierPaymentId: null
    };

    function normalizeRecipeArray(arr) {
      if (!Array.isArray(arr)) return [];
      return arr
        .filter(e => e && e.itemId !== undefined && e.itemId !== null && Number(e.qty) > 0)
        .map(e => ({ itemId: String(e.itemId), qty: Number(e.qty) }));
    }

    function normalizeMenuItemRecord(m) {
      const sizeRecipes = {};
      if (m && m.sizeRecipes && typeof m.sizeRecipes === 'object' && !Array.isArray(m.sizeRecipes)) {
        Object.keys(m.sizeRecipes).forEach(k => {
          const cleaned = normalizeRecipeArray(m.sizeRecipes[k]);
          if (cleaned.length) sizeRecipes[k] = cleaned;
        });
      }
      return {
        ...m,
        recipe: normalizeRecipeArray(m && m.recipe),
        sizeRecipes
      };
    }

    function normalizeModifierRecipes(raw) {
      const out = {};
      if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
        Object.keys(raw).forEach(k => {
          const cleaned = normalizeRecipeArray(raw[k]);
          if (cleaned.length) out[k] = cleaned;
        });
      }
      return out;
    }

    function normalizeDigits(val) {
      return String(val ?? '')
        .replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x0660))
        .replace(/[۰-۹]/g, d => String(d.charCodeAt(0) - 0x06F0));
    }

    function normalizeUserRecord(u) {
      if (!u || typeof u !== 'object') {
        return {
          id: Date.now(),
          name: '',
          role: 'cashier',
          jobTitle: '',
          phone: '',
          email: '',
          passwordHash: '',
          approvalPinHash: '',
          pinHash: '',
          avatar: '',
          active: true,
          monthlySalary: 0,
          shiftStart: '',
          shiftHours: 8,
          createdAt: Date.now(),
          lastLoginAt: null,
          isMain: false
        };
      }
      const legacyPass = u.password ? String(u.password).trim() : '';
      const passwordHash = u.passwordHash ? String(u.passwordHash).trim() : legacyPass;
      const legacyPin = u.pinHash
        ? String(u.pinHash).trim()
        : (u.pin ? String(u.pin).trim() : '');
      const approvalPinHash = u.approvalPinHash ? String(u.approvalPinHash).trim() : '';
      return {
        id: u.id,
        name: String(u.name || '').trim(),
        role: u.role === 'admin' ? 'admin' : 'cashier',
        jobTitle: u.jobTitle ? String(u.jobTitle).trim() : '',
        phone: normalizePhone(u.phone || ''),
        email: u.email ? String(u.email).trim().toLowerCase() : '',
        passwordHash,
        approvalPinHash,
        pinHash: legacyPin,
        avatar: typeof u.avatar === 'string' ? u.avatar : '',
        active: u.active !== false,
        monthlySalary: Math.max(0, Number(u.monthlySalary) || 0),
        shiftStart: String(u.shiftStart || '').trim(),
        shiftHours: Math.max(0, Number(u.shiftHours) || 8),
        createdAt: Number(u.createdAt) || Date.now(),
        lastLoginAt: u.lastLoginAt ? Number(u.lastLoginAt) : null,
        isMain: Boolean(u.isMain)
      };
    }

    function normalizeSupplierRecord(s) {
      if (!s || typeof s !== 'object') return null;
      return {
        id: String(s.id || ('sup_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6))),
        name: String(s.name || '').trim(),
        phone: normalizePhone(s.phone || ''),
        category: String(s.category || '').trim(),
        notes: String(s.notes || '').trim(),
        createdAt: Number(s.createdAt) || Date.now()
      };
    }

    function normalizeSupplierTransaction(tx) {
      if (!tx || typeof tx !== 'object') return null;
      const type = tx.type === 'payment' ? 'payment' : 'purchase';
      const amount = Math.max(0, Number(tx.amount) || 0);
      const paidNow = type === 'purchase' ? Math.max(0, Number(tx.paidNow) || 0) : amount;
      return {
        id: String(tx.id || ('stx_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6))),
        timestamp: Number(tx.timestamp) || Date.now(),
        supplierId: String(tx.supplierId || ''),
        supplierName: String(tx.supplierName || '').trim(),
        type,
        amount,
        paidNow,
        paymentMethod: String(tx.paymentMethod || (type === 'payment' ? 'كاش' : 'آجل')).trim(),
        invLogId: tx.invLogId ? String(tx.invLogId) : '',
        user: String(tx.user || 'النظام').trim(),
        note: String(tx.note || '').trim()
      };
    }

    function normalizeFixedExpenseRecord(e) {
      if (!e || typeof e !== 'object') return null;
      let dateStr = String(e.dateStr || '').trim();
      let timestamp = Number(e.timestamp);
      if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
        if (!Number.isFinite(timestamp) || timestamp <= 0) {
          const [y, m, d] = dateStr.split('-').map(Number);
          timestamp = new Date(y, m - 1, d, 12, 0, 0, 0).getTime();
        }
      } else {
        if (!Number.isFinite(timestamp) || timestamp <= 0) timestamp = Date.now();
        const dt = new Date(timestamp);
        dateStr = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
      }
      const rec = {
        id: String(e.id || ('fexp_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6))),
        timestamp,
        dateStr,
        category: String(e.category || 'أخرى').trim(),
        title: String(e.title || '').trim(),
        amount: Math.max(0, Number(e.amount) || 0),
        paymentMethod: String(e.paymentMethod || 'خزنة الإدارة').trim(),
        user: String(e.user || 'النظام').trim(),
        note: String(e.note || '').trim()
      };
      if (e.hrPayrollUserId !== undefined && e.hrPayrollUserId !== null && String(e.hrPayrollUserId).trim() !== '') {
        rec.hrPayrollUserId = e.hrPayrollUserId;
      }
      if (e.hrPayrollMonth) {
        rec.hrPayrollMonth = String(e.hrPayrollMonth).trim();
      }
      return rec;
    }

    function normalizeAttendanceRecord(a) {
      if (!a || typeof a !== 'object') return null;
      const checkInAt = Number(a.checkInAt) || Date.now();
      const checkOutAt = a.checkOutAt ? Number(a.checkOutAt) : null;
      let dateStr = String(a.dateStr || '').trim();
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
        const dt = new Date(checkInAt);
        dateStr = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
      }
      let durationMinutes = Number(a.durationMinutes);
      if (!Number.isFinite(durationMinutes) || durationMinutes < 0) {
        durationMinutes = (checkOutAt && checkOutAt >= checkInAt)
          ? Math.max(0, Math.round((checkOutAt - checkInAt) / 60000))
          : 0;
      } else {
        durationMinutes = Math.round(durationMinutes);
      }
      return {
        id: String(a.id || ('att_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6))),
        userId: a.userId !== undefined && a.userId !== null ? a.userId : '',
        userName: String(a.userName || '').trim(),
        dateStr,
        checkInAt,
        checkOutAt,
        durationMinutes,
        lateMinutes: Math.max(0, Number(a.lateMinutes) || 0),
        overtimeMinutes: Math.max(0, Number(a.overtimeMinutes) || 0),
        note: String(a.note || '').trim()
      };
    }

    function normalizeStaffTransactionRecord(tx) {
      if (!tx || typeof tx !== 'object') return null;
      let dateStr = String(tx.dateStr || '').trim();
      let timestamp = Number(tx.timestamp);
      if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
        if (!Number.isFinite(timestamp) || timestamp <= 0) {
          const [y, m, d] = dateStr.split('-').map(Number);
          timestamp = new Date(y, m - 1, d, 12, 0, 0, 0).getTime();
        }
      } else {
        if (!Number.isFinite(timestamp) || timestamp <= 0) timestamp = Date.now();
        const dt = new Date(timestamp);
        dateStr = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
      }
      const type = ['advance', 'deduction', 'bonus'].includes(tx.type) ? tx.type : 'advance';
      return {
        id: String(tx.id || ('hrtx_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6))),
        timestamp,
        dateStr,
        userId: tx.userId !== undefined && tx.userId !== null ? tx.userId : '',
        userName: String(tx.userName || '').trim(),
        type,
        amount: Math.max(0, Number(tx.amount) || 0),
        user: String(tx.user || 'الإدارة').trim(),
        note: String(tx.note || '').trim()
      };
    }

    function loadState() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          state.users = (parsed.users && parsed.users.length ? parsed.users : [...DEFAULT_USERS]).map(normalizeUserRecord);
          state.categories = parsed.categories && parsed.categories.length ? parsed.categories : [...DEFAULT_CATEGORIES];
          state.menu = (parsed.menu && parsed.menu.length ? parsed.menu : [...DEFAULT_MENU]).map(normalizeMenuItemRecord);
          state.tables = parsed.tables && parsed.tables.length ? parsed.tables : buildDefaultTables();
          state.modifiers = normalizeModifiers(parsed.modifiers);
          state.settings = { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) };
          state.openOrders = parsed.openOrders || {};
          state.completedOrders = parsed.completedOrders || [];
          state.currentShift = parsed.currentShift || null;
          state.closedShifts = parsed.closedShifts || [];
          state.auditLog = parsed.auditLog || [];
          state.inventory = Array.isArray(parsed.inventory) ? parsed.inventory : [];
          state.inventoryLogs = Array.isArray(parsed.inventoryLogs) ? parsed.inventoryLogs : [];
          state.modifierRecipes = normalizeModifierRecipes(parsed.modifierRecipes);
          state.stocktakeHistory = Array.isArray(parsed.stocktakeHistory) ? parsed.stocktakeHistory : [];
          state.suppliers = Array.isArray(parsed.suppliers) ? parsed.suppliers.map(normalizeSupplierRecord).filter(Boolean) : [];
          state.supplierTransactions = Array.isArray(parsed.supplierTransactions) ? parsed.supplierTransactions.map(normalizeSupplierTransaction).filter(Boolean) : [];
          state.fixedExpenses = Array.isArray(parsed.fixedExpenses) ? parsed.fixedExpenses.map(normalizeFixedExpenseRecord).filter(Boolean) : [];
          state.attendanceLogs = Array.isArray(parsed.attendanceLogs) ? parsed.attendanceLogs.map(normalizeAttendanceRecord).filter(Boolean) : [];
          state.staffTransactions = Array.isArray(parsed.staffTransactions) ? parsed.staffTransactions.map(normalizeStaffTransactionRecord).filter(Boolean) : [];
          state.hrSettings = normalizeHrSettings(parsed.hrSettings);
          state.orderCounter = parsed.orderCounter || 1001;
        } else {
          state.users = DEFAULT_USERS.map(normalizeUserRecord);
          state.categories = [...DEFAULT_CATEGORIES];
          state.menu = DEFAULT_MENU.map(normalizeMenuItemRecord);
          state.tables = buildDefaultTables();
          state.modifiers = normalizeModifiers(null);
          state.inventory = [];
          state.inventoryLogs = [];
          state.modifierRecipes = {};
          state.stocktakeHistory = [];
          state.suppliers = [];
          state.supplierTransactions = [];
          state.fixedExpenses = [];
          state.attendanceLogs = [];
          state.staffTransactions = [];
          state.hrSettings = normalizeHrSettings(null);
        }
      } catch (e) {
        console.error('Load state error:', e);
        state.users = DEFAULT_USERS.map(normalizeUserRecord);
        state.categories = [...DEFAULT_CATEGORIES];
        state.menu = DEFAULT_MENU.map(normalizeMenuItemRecord);
        state.tables = buildDefaultTables();
        state.modifiers = normalizeModifiers(null);
        state.inventory = [];
        state.inventoryLogs = [];
        state.modifierRecipes = {};
        state.stocktakeHistory = [];
        state.suppliers = [];
        state.supplierTransactions = [];
        state.fixedExpenses = [];
        state.attendanceLogs = [];
        state.staffTransactions = [];
        state.hrSettings = normalizeHrSettings(null);
      }
      ensureOrderSlot(state.activeTarget);
      updateInventoryLowStockBadge();
      updateSuppliersDebtBadge();
    }

    // ==================== SUPABASE CLOUD DATABASE CONFIG ====================
    const SUPABASE_URL = 'https://qvnojcgvstvdpheexkvl.supabase.co';
    const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF2bm9qY2d2c3R2ZHBoZWV4a3ZsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYzMDE4MTQsImV4cCI6MjExMTg3NzgxNH0.7yB7mSWjXD-4g6I2WRaEJl8GmxMg03dawTmx_n40V2k';
    const CLOUD_ROW_ID = 'cafe_main_state';
    const supabaseClient = (window.supabase && window.supabase.createClient)
      ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY)
      : null;

    let cloudSyncTimer = null;
    const CLIENT_SESSION_ID = 'sess_' + Math.random().toString(36).slice(2, 10);
    let lastCloudUpdatedAt = null;

    async function hashSecret(value) {
      const trimmed = String(value ?? '').trim();
      if (!trimmed) return '';
      if (trimmed.startsWith('sha256:')) return trimmed;
      if (typeof crypto === 'undefined' || !crypto.subtle || typeof TextEncoder === 'undefined') {
        return trimmed;
      }
      try {
        const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(trimmed));
        const hex = Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
        return 'sha256:' + hex;
      } catch (e) {
        console.warn('SHA-256 hashing unavailable, falling back:', e);
        return trimmed;
      }
    }

    async function verifySecret(plain, stored) {
      if (!stored) return false;
      if (String(stored).startsWith('sha256:')) {
        return (await hashSecret(plain)) === stored;
      }
      return plain === stored;
    }

    function setCloudSyncStatus(status, text) {
      const el = document.getElementById('cloud-sync-pill');
      if (!el) return;
      el.textContent = text;
      if (status === 'synced') {
        el.className = 'text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40';
      } else if (status === 'syncing') {
        el.className = 'text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40';
      } else {
        el.className = 'text-[11px] font-bold px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40';
      }
    }

    function buildPersistPayload() {
      return {
        users: state.users.map(normalizeUserRecord),
        categories: state.categories,
        menu: state.menu,
        tables: state.tables,
        modifiers: state.modifiers,
        settings: state.settings,
        openOrders: state.openOrders,
        completedOrders: state.completedOrders,
        currentShift: state.currentShift,
        closedShifts: state.closedShifts,
        auditLog: state.auditLog.slice(0, 250),
        inventory: state.inventory,
        inventoryLogs: state.inventoryLogs,
        modifierRecipes: state.modifierRecipes,
        stocktakeHistory: state.stocktakeHistory,
        suppliers: state.suppliers,
        supplierTransactions: state.supplierTransactions,
        fixedExpenses: state.fixedExpenses,
        attendanceLogs: state.attendanceLogs,
        staffTransactions: state.staffTransactions,
        hrSettings: normalizeHrSettings(state.hrSettings),
        orderCounter: state.orderCounter,
        _lastClientId: CLIENT_SESSION_ID
      };
    }

    function applyParsedState(parsed) {
      if (!parsed || typeof parsed !== 'object') return;
      state.users = (parsed.users && parsed.users.length ? parsed.users : [...DEFAULT_USERS]).map(normalizeUserRecord);
      state.categories = parsed.categories && parsed.categories.length ? parsed.categories : [...DEFAULT_CATEGORIES];
      state.menu = (parsed.menu && parsed.menu.length ? parsed.menu : [...DEFAULT_MENU]).map(normalizeMenuItemRecord);
      state.tables = parsed.tables && parsed.tables.length ? parsed.tables : buildDefaultTables();
      state.modifiers = normalizeModifiers(parsed.modifiers);
      state.settings = { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) };
      state.openOrders = parsed.openOrders || {};
      state.completedOrders = parsed.completedOrders || [];
      state.currentShift = parsed.currentShift || null;
      state.closedShifts = parsed.closedShifts || [];
      state.auditLog = parsed.auditLog || [];
      state.inventory = Array.isArray(parsed.inventory) ? parsed.inventory : [];
      state.inventoryLogs = Array.isArray(parsed.inventoryLogs) ? parsed.inventoryLogs : [];
      state.modifierRecipes = normalizeModifierRecipes(parsed.modifierRecipes);
      state.stocktakeHistory = Array.isArray(parsed.stocktakeHistory) ? parsed.stocktakeHistory : [];
      state.suppliers = Array.isArray(parsed.suppliers) ? parsed.suppliers.map(normalizeSupplierRecord).filter(Boolean) : [];
      state.supplierTransactions = Array.isArray(parsed.supplierTransactions) ? parsed.supplierTransactions.map(normalizeSupplierTransaction).filter(Boolean) : [];
      state.fixedExpenses = Array.isArray(parsed.fixedExpenses) ? parsed.fixedExpenses.map(normalizeFixedExpenseRecord).filter(Boolean) : [];
      state.attendanceLogs = Array.isArray(parsed.attendanceLogs) ? parsed.attendanceLogs.map(normalizeAttendanceRecord).filter(Boolean) : [];
      state.staffTransactions = Array.isArray(parsed.staffTransactions) ? parsed.staffTransactions.map(normalizeStaffTransactionRecord).filter(Boolean) : [];
      state.hrSettings = normalizeHrSettings(parsed.hrSettings);
      state.orderCounter = parsed.orderCounter || 1001;
      ensureOrderSlot(state.activeTarget);
      updateInventoryLowStockBadge();
      updateSuppliersDebtBadge();
      const invView = document.getElementById('view-inventory');
      if (invView && !invView.classList.contains('hidden')) {
        renderInventory();
      }
    }

    function refreshCurrentView() {
      populateTableSelect();
      updateOccupiedTablesBadge();
      updateWorkerCountBadges();
      updateInventoryLowStockBadge();
      if (state.currentUser) {
        const refreshedUser = state.users.find(u => u.id === state.currentUser.id && u.active !== false);
        if (refreshedUser) {
          state.currentUser = refreshedUser;
          applyRoleUI();
          const tabs = ['pos', 'tables', 'shift', 'menu', 'inventory', 'reports', 'users', 'settings'];
          const visibleTab = tabs.find(t => {
            const el = document.getElementById(`view-${t}`);
            return el && !el.classList.contains('hidden');
          }) || 'pos';
          if (visibleTab === 'pos') { populateTableSelect(); renderCategoryPills(); renderMenuGrid(); renderCart(); }
          else if (visibleTab === 'tables') renderTablesGrid();
          else if (visibleTab === 'shift') renderShiftView();
          else if (visibleTab === 'menu') renderMenuManagement();
          else if (visibleTab === 'inventory') renderInventory();
          else if (visibleTab === 'reports') renderAdminReports();
          else if (visibleTab === 'users') renderUsersManagement();
          else if (visibleTab === 'settings') renderSettingsForm();
        } else {
          logoutUser(true);
        }
      } else {
        renderLoginScreen();
      }
    }

    async function pushStateToCloud(payload) {
      if (!supabaseClient) {
        setCloudSyncStatus('offline', '☁️ أوفلاين');
        return;
      }
      setCloudSyncStatus('syncing', '☁️ جاري الحفظ...');
      try {
        const { data: remoteRow, error: checkErr } = await supabaseClient
          .from('pos_state')
          .select('updated_at, data')
          .eq('id', CLOUD_ROW_ID)
          .maybeSingle();
        if (checkErr) throw checkErr;

        const remoteUpdatedAt = remoteRow ? remoteRow.updated_at : null;
        const remoteClientId = remoteRow && remoteRow.data ? remoteRow.data._lastClientId : null;
        if (
          remoteUpdatedAt &&
          remoteUpdatedAt !== lastCloudUpdatedAt &&
          remoteClientId !== CLIENT_SESSION_ID
        ) {
          await loadCloudState();
          showToast('تم تحديث البيانات من جهاز آخر، أعد المحاولة', 'info');
          return;
        }

        const nowIso = new Date().toISOString();
        const { error } = await supabaseClient
          .from('pos_state')
          .upsert({ id: CLOUD_ROW_ID, data: payload, updated_at: nowIso }, { onConflict: 'id' });
        if (error) throw error;
        lastCloudUpdatedAt = nowIso;
        setCloudSyncStatus('synced', '☁️ متصل بالسحابة');
      } catch (e) {
        console.error('Supabase sync error:', e);
        setCloudSyncStatus('offline', '☁️ حفظ محلي فقط');
      }
    }

    async function loadCloudState() {
      if (!supabaseClient) {
        setCloudSyncStatus('offline', '☁️ أوفلاين');
        return;
      }
      setCloudSyncStatus('syncing', '☁️ جاري المزامنة...');
      try {
        const { data, error } = await supabaseClient
          .from('pos_state')
          .select('data, updated_at')
          .eq('id', CLOUD_ROW_ID)
          .maybeSingle();

        if (error) throw error;

        if (data && data.data) {
          lastCloudUpdatedAt = data.updated_at || null;
          applyParsedState(data.data);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(buildPersistPayload()));
          refreshCurrentView();
          setCloudSyncStatus('synced', '☁️ متصل بالسحابة');
        } else {
          // First run: seed cloud database with current state
          await pushStateToCloud(buildPersistPayload());
        }
      } catch (e) {
        console.error('Supabase load error:', e);
        setCloudSyncStatus('offline', '☁️ أوفلاين');
      }
    }

    function initCloudRealtime() {
      if (!supabaseClient) return;
      try {
        supabaseClient
          .channel('pos_state_sync')
          .on(
            'postgres_changes',
            { event: 'UPDATE', schema: 'public', table: 'pos_state', filter: 'id=eq.' + CLOUD_ROW_ID },
            (payload) => {
              const newRow = payload && payload.new;
              if (!newRow || !newRow.data) return;
              if (newRow.data._lastClientId === CLIENT_SESSION_ID) return;
              lastCloudUpdatedAt = newRow.updated_at || lastCloudUpdatedAt;
              applyParsedState(newRow.data);
              try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(buildPersistPayload()));
              } catch (e) {
                console.error('Save state error:', e);
              }
              refreshCurrentView();
              setCloudSyncStatus('synced', '☁️ متصل بالسحابة');
            }
          )
          .subscribe();
      } catch (e) {
        console.error('Supabase realtime error:', e);
      }

      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          loadCloudState();
        }
      });
    }

    function saveState() {
      const payload = buildPersistPayload();
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      } catch (e) {
        console.error('Save state error:', e);
      }
      if (supabaseClient) {
        clearTimeout(cloudSyncTimer);
        cloudSyncTimer = setTimeout(() => pushStateToCloud(payload), 350);
      }
    }

    function logAudit(action, details, overrideUser = null) {
      const actor = overrideUser || (state.currentUser ? state.currentUser.name : 'النظام');
      state.auditLog.unshift({
        id: Date.now() + Math.random(),
        timestamp: Date.now(),
        user: actor,
        action,
        details
      });
      saveState();
    }

    // ==================== UTILITIES ====================
    function escapeHtml(str) {
      return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    function normalizePhone(val) {
      return normalizeDigits(val).replace(/[\s\-()+]/g, '').replace(/[^0-9]/g, '').trim();
    }

    function isValidPhone(val) {
      const cleaned = normalizePhone(val);
      return /^[0-9]{8,15}$/.test(cleaned);
    }

    function isValidEmail(val) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(val || '').trim());
    }

    function getUserInitials(name) {
      const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
      if (!parts.length) return '؟';
      if (parts.length === 1) return parts[0].slice(0, 2);
      return (parts[0][0] || '') + (parts[1][0] || '');
    }

    function renderUserAvatarContent(user) {
      if (user && user.avatar) {
        return `<img src="${escapeHtml(user.avatar)}" alt="${escapeHtml(user.name || '')}" class="w-full h-full object-cover" />`;
      }
      return escapeHtml(getUserInitials(user && user.name));
    }

    function compressImageFile(file, maxSize = 256, quality = 0.78) {
      return new Promise((resolve, reject) => {
        if (!file || !file.type || !file.type.startsWith('image/')) {
          reject(new Error('يرجى اختيار ملف صورة صالح'));
          return;
        }
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('تعذر قراءة ملف الصورة'));
        reader.onload = (ev) => {
          const img = new Image();
          img.onerror = () => reject(new Error('تعذر تحميل الصورة'));
          img.onload = () => {
            try {
              const srcWidth = img.naturalWidth || img.width;
              const srcHeight = img.naturalHeight || img.height;
              if (!srcWidth || !srcHeight) {
                reject(new Error('أبعاد الصورة غير صالحة'));
                return;
              }
              const scale = Math.min(1, maxSize / Math.max(srcWidth, srcHeight));
              const targetWidth = Math.max(1, Math.round(srcWidth * scale));
              const targetHeight = Math.max(1, Math.round(srcHeight * scale));

              const canvas = document.createElement('canvas');
              canvas.width = targetWidth;
              canvas.height = targetHeight;
              const ctx = canvas.getContext('2d');
              if (!ctx) {
                reject(new Error('تعذر تهيئة أداة ضغط الصورة'));
                return;
              }

              ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
              let dataUrl = canvas.toDataURL('image/webp', quality);
              if (!dataUrl || !dataUrl.startsWith('data:image/webp')) {
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(0, 0, targetWidth, targetHeight);
                ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
                dataUrl = canvas.toDataURL('image/jpeg', quality);
              }
              resolve(dataUrl);
            } catch (err) {
              reject(err);
            }
          };
          img.src = ev.target.result;
        };
        reader.readAsDataURL(file);
      });
    }

    function compressAvatarImage(file) {
      return compressImageFile(file, 256, 0.78);
    }

    function countUserShifts(user) {
      if (!user) return 0;
      let count = (state.closedShifts || []).filter(sh =>
        sh && (sh.cashierName === user.name || sh.openedBy === user.name || sh.openedById === user.id || sh.closedById === user.id)
      ).length;
      if (state.currentShift && (state.currentShift.openedBy === user.name || state.currentShift.openedById === user.id)) {
        count += 1;
      }
      return count;
    }

    function getActiveAdminsCount() {
      return state.users.filter(u => u.role === 'admin' && u.active !== false).length;
    }

    function getLegacyUnmigratedAdmins() {
      return state.users.filter(u =>
        u.role === 'admin' &&
        u.active !== false &&
        (!u.passwordHash || !u.phone) &&
        Boolean(u.pinHash || u.approvalPinHash)
      );
    }

    function togglePasswordVisibility(inputId, btn) {
      const input = document.getElementById(inputId);
      if (!input) return;
      const isHidden = input.type === 'password';
      input.type = isHidden ? 'text' : 'password';
      if (btn) btn.textContent = isHidden ? '🙈' : '👁️';
    }

    function findDuplicateContact(phone, email, ignoreUserId = null) {
      const normPhone = normalizePhone(phone);
      const normEmail = String(email || '').trim().toLowerCase();
      if (normPhone) {
        const match = state.users.find(u => u.id !== ignoreUserId && normalizePhone(u.phone) === normPhone);
        if (match) return 'رقم الهاتف مسجل بالفعل لحساب آخر';
      }
      if (normEmail) {
        const match = state.users.find(u => u.id !== ignoreUserId && (u.email || '').toLowerCase() === normEmail);
        if (match) return 'البريد الإلكتروني مسجل بالفعل لحساب آخر';
      }
      return null;
    }

    function updateWorkerCountBadges() {
      const activeUsersCount = state.users.filter(u => u.active !== false).length;
      const headerBadge = document.getElementById('header-workers-count-badge');
      if (headerBadge) headerBadge.textContent = activeUsersCount;
    }

    function formatEGP(val) {
      return `${Number(val || 0).toFixed(2)} ج.م`;
    }

    function formatDateTime(ts) {
      return new Date(ts).toLocaleString('ar-EG', {
        month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit'
      });
    }

    function formatTimeOnly(ts) {
      return new Date(ts).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
    }

    function getTargetLabel(targetId) {
      if (targetId === 'takeaway') return 'تيك أواي';
      const tbl = state.tables.find(t => t.id === targetId);
      return tbl ? tbl.name : targetId;
    }

    function showToast(message, type = 'success') {
      const container = document.getElementById('toast-container');
      const toast = document.createElement('div');
      const colors = type === 'error' ? 'bg-rose-600 text-white' : type === 'info' ? 'bg-slate-800 text-white' : 'bg-emerald-600 text-white';
      toast.className = `${colors} px-4 py-3 rounded-2xl shadow-lg font-bold text-sm flex items-center gap-2 transition-all transform translate-y-2 opacity-0`;
      toast.innerHTML = `<span>${type === 'error' ? '❌' : type === 'info' ? 'ℹ️' : '✅'}</span><span>${message}</span>`;
      container.appendChild(toast);
      requestAnimationFrame(() => toast.classList.remove('translate-y-2', 'opacity-0'));
      setTimeout(() => {
        toast.classList.add('opacity-0', 'translate-y-2');
        setTimeout(() => toast.remove(), 300);
      }, 2600);
    }

    function openModal(id) {
      const el = document.getElementById(id);
      el.classList.remove('hidden');
      el.classList.add('flex');
    }

    function closeModal(id) {
      const el = document.getElementById(id);
      if (!el) return;
      el.classList.add('hidden');
      el.classList.remove('flex');
      if (id === 'modal-checkout') state.pendingSplitCheckout = null;
      if (id === 'modal-void-inventory') state.pendingVoidInventory = null;
      if (id === 'modal-supplier-payment') state.pendingSupplierPaymentId = null;
    }

    function showConfirm(title, message, onConfirm) {
      document.getElementById('confirm-title').textContent = title;
      document.getElementById('confirm-message').textContent = message;
      document.getElementById('confirm-yes-btn').onclick = () => {
        closeModal('modal-confirm');
        onConfirm();
      };
      openModal('modal-confirm');
    }
