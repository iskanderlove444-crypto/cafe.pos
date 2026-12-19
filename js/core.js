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
    const ACCOUNTING_DEFAULTS = {
      visaFeePercent: 0,
      openingBalances: { cash: 0, bank: 0, instapay: 0 },
      defaultDrawerFloat: 0
    };
    const TREASURY_ACCOUNTS = ['cash', 'bank', 'instapay'];

    function normalizeAccountingSettings(raw) {
      const settings = raw && typeof raw === 'object' ? raw : {};
      const openingBalances = settings.openingBalances && typeof settings.openingBalances === 'object'
        ? settings.openingBalances
        : {};
      const visaFeePercent = Number(settings.visaFeePercent);
      const defaultDrawerFloat = Number(settings.defaultDrawerFloat);
      const cleanBalance = value => {
        const amount = Number(value);
        return Number.isFinite(amount) ? Math.max(0, amount) : 0;
      };
      return {
        visaFeePercent: Number.isFinite(visaFeePercent) ? Math.min(100, Math.max(0, visaFeePercent)) : 0,
        openingBalances: {
          cash: cleanBalance(openingBalances.cash),
          bank: cleanBalance(openingBalances.bank),
          instapay: cleanBalance(openingBalances.instapay)
        },
        defaultDrawerFloat: cleanBalance(defaultDrawerFloat)
      };
    }

    function normalizeTreasuryTransaction(tx) {
      if (!tx || typeof tx !== 'object') return null;
      const types = ['deposit', 'owner_draw', 'transfer', 'expense'];
      const type = types.includes(tx.type) ? tx.type : '';
      const account = TREASURY_ACCOUNTS.includes(tx.account) ? tx.account : '';
      const toAccount = TREASURY_ACCOUNTS.includes(tx.toAccount) ? tx.toAccount : '';
      const amount = Number(tx.amount);
      const date = String(tx.date || '').trim();
      const dateParts = /^\d{4}-\d{2}-\d{2}$/.test(date) ? date.split('-').map(Number) : [];
      const parsedDate = dateParts.length === 3 ? new Date(dateParts[0], dateParts[1] - 1, dateParts[2]) : null;
      if (!type || !account || !Number.isFinite(amount) || amount <= 0 ||
        !parsedDate || parsedDate.getFullYear() !== dateParts[0] ||
        parsedDate.getMonth() !== dateParts[1] - 1 || parsedDate.getDate() !== dateParts[2]) return null;
      if (type === 'transfer' && (!toAccount || toAccount === account)) return null;
      return {
        id: String(tx.id || ('treasury_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7))),
        date,
        type,
        account,
        toAccount: type === 'transfer' ? toAccount : '',
        amount,
        category: String(tx.category || '').trim(),
        partnerName: String(tx.partnerName || '').trim(),
        note: String(tx.note || '').trim(),
        createdBy: String(tx.createdBy || 'النظام').trim()
      };
    }

    function normalizeRecurringBill(bill) {
      if (!bill || typeof bill !== 'object') return null;
      const name = String(bill.name || '').trim();
      const amount = Number(bill.amount);
      const dueDay = Math.floor(Number(bill.dueDay));
      const defaultAccount = TREASURY_ACCOUNTS.includes(bill.defaultAccount) ? bill.defaultAccount : '';
      if (!name || !Number.isFinite(amount) || amount <= 0 ||
        !Number.isFinite(dueDay) || dueDay < 1 || dueDay > 31 || !defaultAccount) return null;
      const paidMonths = Array.isArray(bill.paidMonths)
        ? Array.from(new Set(bill.paidMonths.filter(month => /^\d{4}-(0[1-9]|1[0-2])$/.test(String(month)))))
        : [];
      return {
        id: String(bill.id || ('bill_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7))),
        name,
        amount,
        dueDay,
        defaultAccount,
        paidMonths
      };
    }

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
      supplierPurchases: [],
      fixedExpenses: [],
      attendanceLogs: [],
      staffTransactions: [],
      accountingSettings: normalizeAccountingSettings(ACCOUNTING_DEFAULTS),
      treasuryTransactions: [],
      recurringBills: [],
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
      const type = ['payment', 'advance', 'deduction'].includes(tx.type) ? tx.type : 'purchase';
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
        paymentSource: tx.paymentSource === 'shift_drawer' ? 'shift_drawer' : 'main_safe',
        paymentMethod: String(tx.paymentMethod || (
          type === 'payment' || type === 'advance'
            ? 'كاش'
            : type === 'deduction' ? 'خصم / مرتجع' : 'آجل'
        )).trim(),
        invLogId: tx.invLogId ? String(tx.invLogId) : '',
        purchaseId: tx.purchaseId ? String(tx.purchaseId) : '',
        invoiceDate: String(tx.invoiceDate || '').trim(),
        user: String(tx.user || 'النظام').trim(),
        note: String(tx.note || '').trim()
      };
    }

    function normalizeSupplierPurchaseRecord(purchase) {
      if (!purchase || typeof purchase !== 'object') return null;
      const items = Array.isArray(purchase.items) ? purchase.items.map(item => ({
        itemId: String(item && item.itemId || ''),
        itemName: String(item && item.itemName || '').trim(),
        unit: String(item && item.unit || '').trim(),
        quantity: Math.max(0, Number(item && item.quantity) || 0),
        unitCost: Math.max(0, Number(item && item.unitCost) || 0),
        lineTotal: Math.max(0, Number(item && item.lineTotal) || 0)
      })).filter(item => item.itemId && item.quantity > 0) : [];
      return {
        id: String(purchase.id || ('sp_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6))),
        timestamp: Number(purchase.timestamp) || Date.now(),
        invoiceDate: String(purchase.invoiceDate || '').trim(),
        supplierId: String(purchase.supplierId || ''),
        supplierName: String(purchase.supplierName || '').trim(),
        note: String(purchase.note || '').trim(),
        items,
        total: Math.max(0, Number(purchase.total) || 0),
        paidNow: Math.max(0, Number(purchase.paidNow) || 0),
        paymentType: String(purchase.paymentType || 'credit').trim(),
        paymentSource: purchase.paymentSource === 'shift_drawer' ? 'shift_drawer' : 'main_safe',
        user: String(purchase.user || 'النظام').trim()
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
          state.supplierPurchases = Array.isArray(parsed.supplierPurchases) ? parsed.supplierPurchases.map(normalizeSupplierPurchaseRecord).filter(Boolean) : [];
          state.fixedExpenses = Array.isArray(parsed.fixedExpenses) ? parsed.fixedExpenses.map(normalizeFixedExpenseRecord).filter(Boolean) : [];
          state.attendanceLogs = Array.isArray(parsed.attendanceLogs) ? parsed.attendanceLogs.map(normalizeAttendanceRecord).filter(Boolean) : [];
          state.staffTransactions = Array.isArray(parsed.staffTransactions) ? parsed.staffTransactions.map(normalizeStaffTransactionRecord).filter(Boolean) : [];
          state.accountingSettings = normalizeAccountingSettings(parsed.accountingSettings);
          state.treasuryTransactions = Array.isArray(parsed.treasuryTransactions) ? parsed.treasuryTransactions.map(normalizeTreasuryTransaction).filter(Boolean) : [];
          state.recurringBills = Array.isArray(parsed.recurringBills) ? parsed.recurringBills.map(normalizeRecurringBill).filter(Boolean) : [];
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
          state.supplierPurchases = [];
          state.fixedExpenses = [];
          state.attendanceLogs = [];
          state.staffTransactions = [];
          state.accountingSettings = normalizeAccountingSettings(null);
          state.treasuryTransactions = [];
          state.recurringBills = [];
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
        state.supplierPurchases = [];
        state.fixedExpenses = [];
        state.attendanceLogs = [];
        state.staffTransactions = [];
        state.accountingSettings = normalizeAccountingSettings(null);
        state.treasuryTransactions = [];
        state.recurringBills = [];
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
    const BRANCH_ID = (() => {
      try {
        return localStorage.getItem('cafe_branch_id') || 'main';
      } catch (e) {
        return 'main';
      }
    })();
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
        supplierPurchases: state.supplierPurchases,
        fixedExpenses: state.fixedExpenses,
        attendanceLogs: state.attendanceLogs,
        staffTransactions: state.staffTransactions,
        accountingSettings: normalizeAccountingSettings(state.accountingSettings),
        treasuryTransactions: (Array.isArray(state.treasuryTransactions) ? state.treasuryTransactions : [])
          .map(normalizeTreasuryTransaction).filter(Boolean),
        recurringBills: (Array.isArray(state.recurringBills) ? state.recurringBills : [])
          .map(normalizeRecurringBill).filter(Boolean),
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
      state.supplierPurchases = Array.isArray(parsed.supplierPurchases) ? parsed.supplierPurchases.map(normalizeSupplierPurchaseRecord).filter(Boolean) : [];
      state.fixedExpenses = Array.isArray(parsed.fixedExpenses) ? parsed.fixedExpenses.map(normalizeFixedExpenseRecord).filter(Boolean) : [];
      state.attendanceLogs = Array.isArray(parsed.attendanceLogs) ? parsed.attendanceLogs.map(normalizeAttendanceRecord).filter(Boolean) : [];
      state.staffTransactions = Array.isArray(parsed.staffTransactions) ? parsed.staffTransactions.map(normalizeStaffTransactionRecord).filter(Boolean) : [];
      state.accountingSettings = normalizeAccountingSettings(parsed.accountingSettings);
      state.treasuryTransactions = Array.isArray(parsed.treasuryTransactions) ? parsed.treasuryTransactions.map(normalizeTreasuryTransaction).filter(Boolean) : [];
      state.recurringBills = Array.isArray(parsed.recurringBills) ? parsed.recurringBills.map(normalizeRecurringBill).filter(Boolean) : [];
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
          const tabs = ['pos', 'tables', 'shift', 'menu', 'inventory', 'reports', 'accounting', 'users', 'settings'];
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
          else if (visibleTab === 'accounting') renderAccountingView();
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
          await loadBranchTablesAndOrders(true);
          await loadBranchShiftsAndExpenses(true);
          await loadBranchInventoryLogs(true);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(buildPersistPayload()));
          refreshCurrentView();
          setCloudSyncStatus('synced', '☁️ متصل بالسحابة');
        } else {
          // First run: seed cloud database with current state
          await loadBranchTablesAndOrders(true);
          await loadBranchShiftsAndExpenses(true);
          await loadBranchInventoryLogs(true);
          await pushStateToCloud(buildPersistPayload());
        }
      } catch (e) {
        console.error('Supabase load error:', e);
        setCloudSyncStatus('offline', '☁️ أوفلاين');
      }
    }

    // ==================== PHASE 2: ROW-LEVEL BRANCH SYNC (ACTIVE TABLES & ORDERS) ====================
    function mapActiveTableRowToOpenOrder(row) {
      const items = Array.isArray(row && row.cart) ? row.cart : [];
      let discountVal = 0;
      let discountType = 'fixed';
      if (row && row.discount && typeof row.discount === 'object') {
        discountVal = Math.max(0, Number(row.discount.val ?? row.discount.discountVal ?? row.discount.amount) || 0);
        discountType = row.discount.type || row.discount.discountType || 'fixed';
      } else if (row && row.discount !== null && row.discount !== undefined) {
        discountVal = Math.max(0, Number(row.discount) || 0);
      }
      let openedAt = null;
      if (row && row.opened_at) {
        const parsedTs = typeof row.opened_at === 'number' ? row.opened_at : Date.parse(row.opened_at);
        openedAt = Number.isFinite(parsedTs) ? parsedTs : Date.now();
      } else if (items.length) {
        openedAt = Date.now();
      }
      return {
        items,
        discountVal,
        discountType,
        openedAt,
        notes: (row && typeof row.notes === 'string') ? row.notes : '',
        status: (row && row.status) ? row.status : (items.length ? 'occupied' : 'available')
      };
    }

    function mapOrderRowToLocalOrder(row) {
      const meta = (row && row.meta && typeof row.meta === 'object') ? row.meta : {};
      const orderNo = Number(row.order_no);
      const createdTs = row.created_at ? Date.parse(row.created_at) : NaN;
      const timestamp = Number(meta.timestamp) || (Number.isFinite(createdTs) ? createdTs : Date.now());
      const target = meta.target || (row.table_id ? getTargetLabel(row.table_id) : 'تيك أواي');
      const statusStr = String(row.status || '').toLowerCase();
      const voided = statusStr === 'voided' || Boolean(meta.voided);
      const isComp = statusStr === 'comp' || Boolean(meta.isComp);
      const subtotal = Number(row.subtotal) || 0;
      const discount = Number(row.discount_amount) || 0;
      const service = (Number(row.service_amount) || 0) + (Number(row.tax_amount) || 0);
      const total = Number(row.total) || 0;
      const items = Array.isArray(row.items) ? row.items : [];
      const totalCost = meta.totalCost !== undefined
        ? Number(meta.totalCost) || 0
        : items.reduce((s, it) => s + ((Number(it.unitCost) || 0) * (Number(it.qty) || 0)), 0);
      const paymentMethod = row.payment_method || (isComp ? 'ضيافة' : 'كاش');
      let shiftId = row.shift_id !== null && row.shift_id !== undefined ? row.shift_id : null;
      if (typeof shiftId === 'string' && /^\d+$/.test(shiftId)) {
        shiftId = Number(shiftId);
      }
      const localOrder = {
        orderNo,
        shiftId,
        tableId: row.table_id || meta.tableId || null,
        timestamp,
        cashierName: row.cashier_name || '',
        target,
        items,
        subtotal,
        totalCost,
        service,
        discount,
        total,
        paymentMethod,
        paymentBreakdown: meta.paymentBreakdown || undefined,
        paidAmount: meta.paidAmount !== undefined ? Number(meta.paidAmount) || 0 : total,
        changeAmount: Number(meta.changeAmount) || 0,
        voided,
        voidedBy: meta.voidedBy || null
      };
      if (isComp) {
        localOrder.isComp = true;
        localOrder.compReason = meta.compReason || '';
        localOrder.compApprovedBy = meta.compApprovedBy || null;
        localOrder.compOriginalValue = Number(meta.compOriginalValue) || (subtotal + service);
      }
      return localOrder;
    }

    function mergeOrderIntoLocalState(localOrder) {
      if (!localOrder || !Number.isFinite(Number(localOrder.orderNo))) return false;
      const orderNo = Number(localOrder.orderNo);
      const idx = state.completedOrders.findIndex(o => Number(o.orderNo) === orderNo);
      if (idx >= 0) {
        state.completedOrders[idx] = { ...state.completedOrders[idx], ...localOrder };
      } else {
        state.completedOrders.unshift(localOrder);
      }
      state.completedOrders.sort((a, b) =>
        (Number(b.timestamp) || 0) - (Number(a.timestamp) || 0) ||
        (Number(b.orderNo) || 0) - (Number(a.orderNo) || 0)
      );
      if (orderNo >= (Number(state.orderCounter) || 1001)) {
        state.orderCounter = orderNo + 1;
      }
      return true;
    }

    function refreshTableSyncUI(tableId) {
      if (typeof populateTableSelect === 'function') populateTableSelect();
      if (typeof updateOccupiedTablesBadge === 'function') updateOccupiedTablesBadge();
      const tablesView = document.getElementById('view-tables');
      if (tablesView && !tablesView.classList.contains('hidden') && typeof renderTablesGrid === 'function') {
        renderTablesGrid();
      }
      const posView = document.getElementById('view-pos');
      if (posView && !posView.classList.contains('hidden') && state.activeTarget === tableId && typeof renderCart === 'function') {
        renderCart();
      }
    }

    function refreshOrdersSyncUI() {
      const shiftView = document.getElementById('view-shift');
      if (shiftView && !shiftView.classList.contains('hidden') && typeof renderShiftView === 'function') {
        renderShiftView();
      }
      const reportsView = document.getElementById('view-reports');
      if (reportsView && !reportsView.classList.contains('hidden') && typeof renderAdminReports === 'function') {
        renderAdminReports();
      }
      if (typeof updateShiftHeaderIndicator === 'function') {
        updateShiftHeaderIndicator();
      }
    }

    async function syncActiveTableRow(tableId) {
      if (!supabaseClient || !tableId || tableId === 'takeaway') return;
      try {
        const ord = state.openOrders[tableId];
        const hasItems = Boolean(ord && Array.isArray(ord.items) && ord.items.length > 0);
        const hasActiveStatus = Boolean(
          ord &&
          ord.status &&
          !['closed', 'available', 'cleared'].includes(String(ord.status).toLowerCase())
        );

        if (hasItems || hasActiveStatus) {
          const nowIso = new Date().toISOString();
          const openedAtIso = ord.openedAt
            ? (typeof ord.openedAt === 'number' ? new Date(ord.openedAt).toISOString() : String(ord.openedAt))
            : nowIso;
          const row = {
            branch_id: BRANCH_ID,
            table_id: String(tableId),
            status: ord.status || 'occupied',
            cart: Array.isArray(ord.items) ? ord.items : [],
            discount: {
              val: Math.max(0, Number(ord.discountVal) || 0),
              type: ord.discountType || 'fixed'
            },
            notes: typeof ord.notes === 'string' ? ord.notes : '',
            opened_at: openedAtIso,
            updated_at: nowIso,
            updated_by: (state.currentUser && state.currentUser.name) ? state.currentUser.name : CLIENT_SESSION_ID
          };
          const { error } = await supabaseClient
            .from('active_tables')
            .upsert(row, { onConflict: 'branch_id,table_id' });
          if (error) console.error('Supabase syncActiveTableRow upsert error:', error);
        } else {
          const { error } = await supabaseClient
            .from('active_tables')
            .delete()
            .eq('branch_id', BRANCH_ID)
            .eq('table_id', String(tableId));
          if (error) console.error('Supabase syncActiveTableRow delete error:', error);
        }
      } catch (e) {
        console.error('Supabase syncActiveTableRow error:', e);
      }
    }

    async function insertOrderRow(orderObj) {
      if (!supabaseClient || !orderObj || typeof orderObj !== 'object') return;
      try {
        let resolvedTableId = orderObj.tableId || null;
        if (!resolvedTableId && orderObj.target && orderObj.target !== 'تيك أواي') {
          const matchedTbl = state.tables.find(t => t.name === orderObj.target || String(orderObj.target).startsWith(t.name));
          if (matchedTbl) resolvedTableId = matchedTbl.id;
        }
        if (resolvedTableId === 'takeaway') resolvedTableId = null;

        const orderType = resolvedTableId ? 'dine_in' : 'takeaway';
        const status = orderObj.voided ? 'voided' : (orderObj.isComp ? 'comp' : 'completed');

        const row = {
          branch_id: BRANCH_ID,
          order_no: Number(orderObj.orderNo),
          shift_id: orderObj.shiftId !== null && orderObj.shiftId !== undefined ? String(orderObj.shiftId) : null,
          table_id: resolvedTableId ? String(resolvedTableId) : null,
          order_type: orderType,
          items: Array.isArray(orderObj.items) ? orderObj.items : [],
          subtotal: Number(orderObj.subtotal) || 0,
          discount_amount: Number(orderObj.discount) || 0,
          service_amount: Number(orderObj.service) || 0,
          tax_amount: Number(orderObj.tax) || 0,
          total: Number(orderObj.total) || 0,
          payment_method: String(orderObj.paymentMethod || 'كاش'),
          status,
          cashier_name: String(orderObj.cashierName || (state.currentUser && state.currentUser.name) || ''),
          meta: {
            target: orderObj.target || '',
            tableId: resolvedTableId,
            timestamp: Number(orderObj.timestamp) || Date.now(),
            totalCost: Number(orderObj.totalCost) || 0,
            paymentBreakdown: orderObj.paymentBreakdown || null,
            paidAmount: Number(orderObj.paidAmount) || 0,
            changeAmount: Number(orderObj.changeAmount) || 0,
            isComp: Boolean(orderObj.isComp),
            compReason: orderObj.compReason || '',
            compApprovedBy: orderObj.compApprovedBy || null,
            compOriginalValue: Number(orderObj.compOriginalValue) || 0,
            voided: Boolean(orderObj.voided),
            voidedBy: orderObj.voidedBy || null,
            clientSessionId: CLIENT_SESSION_ID
          }
        };

        const { error } = await supabaseClient
          .from('orders')
          .insert(row);
        if (error) {
          if (error.code === '23505') {
            const { error: updErr } = await supabaseClient
              .from('orders')
              .update(row)
              .eq('branch_id', BRANCH_ID)
              .eq('order_no', row.order_no);
            if (updErr) console.error('Supabase insertOrderRow update fallback error:', updErr);
          } else {
            console.error('Supabase insertOrderRow error:', error);
          }
        }
      } catch (e) {
        console.error('Supabase insertOrderRow error:', e);
      }
    }

    async function loadBranchTablesAndOrders(skipRefresh = false) {
      if (!supabaseClient) return;
      try {
        const [tablesRes, ordersRes] = await Promise.all([
          supabaseClient
            .from('active_tables')
            .select('branch_id, table_id, status, cart, discount, notes, opened_at, updated_at, updated_by')
            .eq('branch_id', BRANCH_ID),
          supabaseClient
            .from('orders')
            .select('branch_id, order_no, shift_id, table_id, order_type, items, subtotal, discount_amount, service_amount, tax_amount, total, payment_method, status, cashier_name, meta, created_at')
            .eq('branch_id', BRANCH_ID)
            .order('order_no', { ascending: false })
            .limit(200)
        ]);

        let changed = false;

        if (tablesRes && tablesRes.error) {
          console.error('Supabase loadBranchTablesAndOrders active_tables error:', tablesRes.error);
        } else if (tablesRes && Array.isArray(tablesRes.data) && tablesRes.data.length > 0) {
          tablesRes.data.forEach(row => {
            if (!row || !row.table_id || row.table_id === 'takeaway') return;
            state.openOrders[String(row.table_id)] = mapActiveTableRowToOpenOrder(row);
            changed = true;
          });
        }

        if (ordersRes && ordersRes.error) {
          console.error('Supabase loadBranchTablesAndOrders orders error:', ordersRes.error);
        } else if (ordersRes && Array.isArray(ordersRes.data) && ordersRes.data.length > 0) {
          ordersRes.data.forEach(row => {
            if (!row || row.order_no === null || row.order_no === undefined) return;
            if (mergeOrderIntoLocalState(mapOrderRowToLocalOrder(row))) {
              changed = true;
            }
          });
        }

        if (changed && !skipRefresh) {
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(buildPersistPayload()));
          } catch (e) {
            console.error('Save state error:', e);
          }
          refreshCurrentView();
        }
      } catch (e) {
        console.error('Supabase loadBranchTablesAndOrders error:', e);
      }
    }

    // ==================== PHASE 3: ROW-LEVEL BRANCH SYNC (SHIFTS, EXPENSES, AUDIT, VOID) ====================
    function toIsoDateOnly(tsOrStr) {
      if (typeof tsOrStr === 'string' && /^\d{4}-\d{2}-\d{2}/.test(tsOrStr.trim())) {
        return tsOrStr.trim().slice(0, 10);
      }
      const dt = new Date(Number(tsOrStr) || Date.now());
      return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
    }

    function mergeShiftIntoLocalState(row) {
      if (!row || row.id === null || row.id === undefined) return false;
      const summary = (row.summary && typeof row.summary === 'object') ? row.summary : {};
      let shiftId = row.id;
      if (typeof shiftId === 'string' && /^\d+$/.test(shiftId)) {
        shiftId = Number(shiftId);
      }
      const parsedOpened = row.opened_at ? Date.parse(row.opened_at) : NaN;
      const openedAt = Number(summary.openedAtMs) || (Number.isFinite(parsedOpened) ? parsedOpened : Date.now());
      const status = String(row.status || '').toLowerCase();
      const isClosed = status === 'closed' || Boolean(row.closed_at);

      if (!isClosed) {
        const incomingExpenses = Array.isArray(summary.expenses) ? summary.expenses : [];
        let mergedExpenses = incomingExpenses.slice();
        if (state.currentShift && String(state.currentShift.id) === String(shiftId) && Array.isArray(state.currentShift.expenses)) {
          state.currentShift.expenses.forEach(ex => {
            if (!mergedExpenses.some(m => String(m.id) === String(ex.id))) {
              mergedExpenses.push(ex);
            }
          });
        }
        mergedExpenses.sort((a, b) => (Number(b.timestamp) || 0) - (Number(a.timestamp) || 0));

        const openShift = {
          id: shiftId,
          openedAt,
          openedBy: row.opened_by || summary.cashierName || '',
          openedById: summary.openedById ?? null,
          openingCash: Number(row.opening_cash) || 0,
          expenses: mergedExpenses
        };

        if (!state.currentShift || String(state.currentShift.id) === String(shiftId) || Number(openShift.openedAt) >= (Number(state.currentShift.openedAt) || 0)) {
          state.currentShift = openShift;
          return true;
        }
        return false;
      }

      const parsedClosed = row.closed_at ? Date.parse(row.closed_at) : NaN;
      const closedAt = Number(summary.closedAtMs) || (Number.isFinite(parsedClosed) ? parsedClosed : Date.now());
      const closedRecord = {
        id: shiftId,
        openedAt,
        closedAt,
        openedBy: row.opened_by || '',
        openedById: summary.openedById ?? null,
        cashierName: row.closed_by || summary.cashierName || row.opened_by || '',
        closedById: summary.closedById ?? null,
        openingCash: Number(row.opening_cash) || 0,
        totalSales: Number(summary.totalSales) || 0,
        cashSales: Number(summary.cashSales) || 0,
        digitalSales: Number(summary.digitalSales) || 0,
        totalExpenses: Number(summary.totalExpenses) || 0,
        expectedCash: Number(row.expected_cash) || 0,
        actualCash: Number(row.closing_cash) || 0,
        diff: Number(row.cash_diff) || 0,
        nextShiftFloat: Number(summary.nextShiftFloat) || 0,
        handoverToSafe: Number(summary.handoverToSafe) || 0,
        cashVariance: Number(summary.cashVariance ?? row.cash_diff) || 0
      };
      if (Array.isArray(summary.expenses)) closedRecord.expenses = summary.expenses;

      const idx = state.closedShifts.findIndex(sh => String(sh.id) === String(shiftId));
      if (idx >= 0) {
        state.closedShifts[idx] = { ...state.closedShifts[idx], ...closedRecord };
      } else {
        state.closedShifts.unshift(closedRecord);
      }
      state.closedShifts.sort((a, b) => (Number(b.closedAt) || 0) - (Number(a.closedAt) || 0));

      if (state.currentShift && String(state.currentShift.id) === String(shiftId)) {
        state.currentShift = null;
      }
      return true;
    }

    function mergeExpenseRowIntoLocalState(row) {
      if (!row || typeof row !== 'object') return false;
      const expType = String(row.expense_type || '').toLowerCase();
      const amount = Math.max(0, Number(row.amount) || 0);
      const createdTs = row.created_at ? Date.parse(row.created_at) : NaN;
      const timestamp = Number.isFinite(createdTs) ? createdTs : Date.now();
      const rowId = row.id !== null && row.id !== undefined ? String(row.id) : ('exp_' + timestamp);

      if (expType === 'shift') {
        if (!state.currentShift || (row.shift_id !== null && row.shift_id !== undefined && String(state.currentShift.id) !== String(row.shift_id))) {
          return false;
        }
        if (!Array.isArray(state.currentShift.expenses)) state.currentShift.expenses = [];
        const desc = String(row.description || '').trim();
        const user = String(row.created_by || 'النظام').trim();
        const existingIdx = state.currentShift.expenses.findIndex(ex =>
          String(ex.id) === rowId ||
          String(ex.cloudId || '') === rowId ||
          (ex.desc === desc && Number(ex.amount) === amount && Math.abs((Number(ex.timestamp) || 0) - timestamp) < 10000)
        );
        const mapped = {
          id: existingIdx >= 0 ? state.currentShift.expenses[existingIdx].id : rowId,
          cloudId: rowId,
          desc,
          category: String(row.category || 'نثرية وردية').trim(),
          amount,
          user,
          timestamp: existingIdx >= 0 ? state.currentShift.expenses[existingIdx].timestamp : timestamp
        };
        if (existingIdx >= 0) {
          state.currentShift.expenses[existingIdx] = { ...state.currentShift.expenses[existingIdx], ...mapped };
        } else {
          state.currentShift.expenses.unshift(mapped);
        }
        state.currentShift.expenses.sort((a, b) => (Number(b.timestamp) || 0) - (Number(a.timestamp) || 0));
        return true;
      }

      if (!Array.isArray(state.fixedExpenses)) state.fixedExpenses = [];
      const dateStr = toIsoDateOnly(row.expense_date || timestamp);
      const category = String(row.category || 'أخرى').trim();
      const title = String(row.description || '').trim();
      const user = String(row.created_by || 'الإدارة').trim();
      const existingIdx = state.fixedExpenses.findIndex(ex =>
        String(ex.id) === rowId ||
        String(ex.cloudId || '') === rowId ||
        (ex.dateStr === dateStr && ex.category === category && ex.title === title && Number(ex.amount) === amount)
      );
      const baseRec = normalizeFixedExpenseRecord({
        id: existingIdx >= 0 ? state.fixedExpenses[existingIdx].id : rowId,
        timestamp: existingIdx >= 0 ? state.fixedExpenses[existingIdx].timestamp : timestamp,
        dateStr,
        category,
        title,
        amount,
        paymentMethod: existingIdx >= 0 ? state.fixedExpenses[existingIdx].paymentMethod : 'خزنة الإدارة',
        user,
        note: existingIdx >= 0 ? state.fixedExpenses[existingIdx].note : ''
      });
      if (!baseRec) return false;
      baseRec.cloudId = rowId;
      if (existingIdx >= 0) {
        state.fixedExpenses[existingIdx] = { ...state.fixedExpenses[existingIdx], ...baseRec };
      } else {
        state.fixedExpenses.unshift(baseRec);
      }
      state.fixedExpenses.sort((a, b) => (Number(b.timestamp) || 0) - (Number(a.timestamp) || 0));
      return true;
    }

    function removeExpenseFromLocalState(oldRow) {
      if (!oldRow || oldRow.id === null || oldRow.id === undefined) return false;
      const rowId = String(oldRow.id);
      let changed = false;
      if (Array.isArray(state.fixedExpenses)) {
        const before = state.fixedExpenses.length;
        state.fixedExpenses = state.fixedExpenses.filter(ex => String(ex.id) !== rowId && String(ex.cloudId || '') !== rowId);
        if (state.fixedExpenses.length !== before) changed = true;
      }
      if (state.currentShift && Array.isArray(state.currentShift.expenses)) {
        const before = state.currentShift.expenses.length;
        state.currentShift.expenses = state.currentShift.expenses.filter(ex => String(ex.id) !== rowId && String(ex.cloudId || '') !== rowId);
        if (state.currentShift.expenses.length !== before) changed = true;
      }
      return changed;
    }

    function mergeAuditLogRowIntoLocalState(row) {
      if (!row || typeof row !== 'object') return false;
      const createdTs = row.created_at ? Date.parse(row.created_at) : NaN;
      const timestamp = Number.isFinite(createdTs) ? createdTs : Date.now();
      const action = String(row.action || '').trim();
      const user = String(row.actor || 'النظام').trim();
      const details = String(row.details || '').trim();
      const rowId = row.id !== null && row.id !== undefined ? String(row.id) : null;

      const exists = state.auditLog.some(l =>
        (rowId && (String(l.id) === rowId || String(l.cloudId || '') === rowId)) ||
        (l.action === action && l.user === user && l.details === details && Math.abs((Number(l.timestamp) || 0) - timestamp) < 10000)
      );
      if (exists) return false;

      state.auditLog.push({
        id: rowId || (timestamp + Math.random()),
        cloudId: rowId || undefined,
        timestamp,
        user,
        action,
        details
      });
      return true;
    }

    async function syncShiftRow(shiftObj) {
      if (!supabaseClient || !shiftObj || typeof shiftObj !== 'object' || shiftObj.id === null || shiftObj.id === undefined) return;
      try {
        const isClosed = Boolean(shiftObj.closedAt) || String(shiftObj.status || '').toLowerCase() === 'closed';
        const openedAtMs = Number(shiftObj.openedAt) || Date.now();
        const closedAtMs = isClosed ? (Number(shiftObj.closedAt) || Date.now()) : null;
        const row = {
          id: String(shiftObj.id),
          branch_id: BRANCH_ID,
          status: isClosed ? 'closed' : 'open',
          opened_by: String(shiftObj.openedBy || (state.currentUser && state.currentUser.name) || ''),
          closed_by: isClosed ? String(shiftObj.cashierName || shiftObj.closedBy || (state.currentUser && state.currentUser.name) || '') : null,
          opening_cash: Number(shiftObj.openingCash) || 0,
          closing_cash: isClosed ? (Number(shiftObj.actualCash ?? shiftObj.closingCash) || 0) : null,
          expected_cash: isClosed ? (Number(shiftObj.expectedCash) || 0) : null,
          cash_diff: isClosed ? (Number(shiftObj.diff ?? shiftObj.cashDiff) || 0) : null,
          summary: {
            openedById: shiftObj.openedById ?? null,
            closedById: shiftObj.closedById ?? null,
            cashierName: shiftObj.cashierName || shiftObj.openedBy || '',
            totalSales: Number(shiftObj.totalSales) || 0,
            cashSales: Number(shiftObj.cashSales) || 0,
            digitalSales: Number(shiftObj.digitalSales) || 0,
            totalExpenses: Number(shiftObj.totalExpenses) || 0,
            expenses: Array.isArray(shiftObj.expenses) ? shiftObj.expenses : [],
            nextShiftFloat: Number(shiftObj.nextShiftFloat) || 0,
            handoverToSafe: Number(shiftObj.handoverToSafe) || 0,
            cashVariance: Number(shiftObj.cashVariance ?? shiftObj.diff) || 0,
            openedAtMs,
            closedAtMs
          },
          opened_at: new Date(openedAtMs).toISOString(),
          closed_at: closedAtMs ? new Date(closedAtMs).toISOString() : null
        };

        const { error } = await supabaseClient
          .from('shifts')
          .upsert(row, { onConflict: 'id' });
        if (error) console.error('Supabase syncShiftRow error:', error);
      } catch (e) {
        console.error('Supabase syncShiftRow error:', e);
      }
    }

    async function insertExpenseRow(expenseObj, opts = {}) {
      if (!supabaseClient || !expenseObj || typeof expenseObj !== 'object') return;
      try {
        const expenseType = opts.expenseType || expenseObj.expenseType || (expenseObj.dateStr ? 'fixed' : 'shift');
        const shiftId = opts.shiftId !== undefined
          ? opts.shiftId
          : (expenseObj.shiftId !== undefined ? expenseObj.shiftId : (expenseType === 'shift' && state.currentShift ? state.currentShift.id : null));
        const row = {
          branch_id: BRANCH_ID,
          shift_id: shiftId !== null && shiftId !== undefined ? String(shiftId) : null,
          expense_type: String(expenseType),
          category: String(opts.category || expenseObj.category || (expenseType === 'shift' ? 'نثرية وردية' : 'أخرى')),
          description: String(expenseObj.title || expenseObj.desc || expenseObj.description || '').trim(),
          amount: Math.max(0, Number(expenseObj.amount) || 0),
          expense_date: toIsoDateOnly(expenseObj.dateStr || expenseObj.timestamp || Date.now()),
          created_by: String(expenseObj.user || expenseObj.createdBy || (state.currentUser && state.currentUser.name) || 'النظام')
        };

        const payloadWithId = (expenseObj.id !== null && expenseObj.id !== undefined)
          ? { id: String(expenseObj.id), ...row }
          : row;

        let { data, error } = await supabaseClient
          .from('expenses')
          .insert(payloadWithId)
          .select('id')
          .maybeSingle();

        if (error && error.code === '22P02' && payloadWithId.id !== undefined) {
          const retry = await supabaseClient
            .from('expenses')
            .insert(row)
            .select('id')
            .maybeSingle();
          data = retry.data;
          error = retry.error;
        }

        if (error) {
          console.error('Supabase insertExpenseRow error:', error);
        } else if (data && data.id !== null && data.id !== undefined) {
          expenseObj.cloudId = String(data.id);
        }
      } catch (e) {
        console.error('Supabase insertExpenseRow error:', e);
      }
    }

    async function deleteExpenseRow(expenseId) {
      if (!supabaseClient || expenseId === null || expenseId === undefined || String(expenseId).trim() === '') return;
      try {
        const { error } = await supabaseClient
          .from('expenses')
          .delete()
          .eq('branch_id', BRANCH_ID)
          .eq('id', String(expenseId));
        if (error) console.error('Supabase deleteExpenseRow error:', error);
      } catch (e) {
        console.error('Supabase deleteExpenseRow error:', e);
      }
    }

    async function insertAuditLogRow(logObj) {
      if (!supabaseClient || !logObj || typeof logObj !== 'object') return;
      try {
        const row = {
          branch_id: BRANCH_ID,
          action: String(logObj.action || ''),
          actor: String(logObj.user || logObj.actor || (state.currentUser && state.currentUser.name) || 'النظام'),
          approved_by: logObj.approvedBy ? String(logObj.approvedBy) : null,
          details: String(logObj.details || '')
        };
        const { error } = await supabaseClient
          .from('audit_logs')
          .insert(row);
        if (error) console.error('Supabase insertAuditLogRow error:', error);
      } catch (e) {
        console.error('Supabase insertAuditLogRow error:', e);
      }
    }

    async function updateOrderStatusRow(orderNo, status, metaPatch = {}) {
      if (!supabaseClient || orderNo === null || orderNo === undefined) return;
      try {
        const numOrderNo = Number(orderNo);
        const { data: existing, error: fetchErr } = await supabaseClient
          .from('orders')
          .select('meta')
          .eq('branch_id', BRANCH_ID)
          .eq('order_no', numOrderNo)
          .maybeSingle();
        if (fetchErr) {
          console.error('Supabase updateOrderStatusRow fetch error:', fetchErr);
          return;
        }
        const existingMeta = (existing && existing.meta && typeof existing.meta === 'object') ? existing.meta : {};
        const mergedMeta = {
          ...existingMeta,
          ...(metaPatch && typeof metaPatch === 'object' ? metaPatch : {}),
          clientSessionId: CLIENT_SESSION_ID
        };
        const { error: updErr } = await supabaseClient
          .from('orders')
          .update({
            status: String(status || 'completed'),
            meta: mergedMeta
          })
          .eq('branch_id', BRANCH_ID)
          .eq('order_no', numOrderNo);
        if (updErr) console.error('Supabase updateOrderStatusRow update error:', updErr);
      } catch (e) {
        console.error('Supabase updateOrderStatusRow error:', e);
      }
    }

    async function loadBranchShiftsAndExpenses(skipRefresh = false) {
      if (!supabaseClient) return;
      try {
        const [shiftsRes, expensesRes, auditRes] = await Promise.all([
          supabaseClient
            .from('shifts')
            .select('id, branch_id, status, opened_by, closed_by, opening_cash, closing_cash, expected_cash, cash_diff, summary, opened_at, closed_at')
            .eq('branch_id', BRANCH_ID)
            .order('opened_at', { ascending: false })
            .limit(100),
          supabaseClient
            .from('expenses')
            .select('id, branch_id, shift_id, expense_type, category, description, amount, expense_date, created_by, created_at')
            .eq('branch_id', BRANCH_ID)
            .order('created_at', { ascending: false })
            .limit(200),
          supabaseClient
            .from('audit_logs')
            .select('id, branch_id, action, actor, approved_by, details, created_at')
            .eq('branch_id', BRANCH_ID)
            .order('created_at', { ascending: false })
            .limit(200)
        ]);

        let changed = false;

        if (shiftsRes && shiftsRes.error) {
          console.error('Supabase loadBranchShiftsAndExpenses shifts error:', shiftsRes.error);
        } else if (shiftsRes && Array.isArray(shiftsRes.data) && shiftsRes.data.length > 0) {
          shiftsRes.data.forEach(row => {
            if (mergeShiftIntoLocalState(row)) changed = true;
          });
        }

        if (expensesRes && expensesRes.error) {
          console.error('Supabase loadBranchShiftsAndExpenses expenses error:', expensesRes.error);
        } else if (expensesRes && Array.isArray(expensesRes.data) && expensesRes.data.length > 0) {
          expensesRes.data.forEach(row => {
            if (mergeExpenseRowIntoLocalState(row)) changed = true;
          });
        }

        if (auditRes && auditRes.error) {
          console.error('Supabase loadBranchShiftsAndExpenses audit_logs error:', auditRes.error);
        } else if (auditRes && Array.isArray(auditRes.data) && auditRes.data.length > 0) {
          let auditAdded = false;
          auditRes.data.forEach(row => {
            if (mergeAuditLogRowIntoLocalState(row)) auditAdded = true;
          });
          if (auditAdded) {
            state.auditLog.sort((a, b) => (Number(b.timestamp) || 0) - (Number(a.timestamp) || 0));
            if (state.auditLog.length > 250) state.auditLog = state.auditLog.slice(0, 250);
            changed = true;
          }
        }

        if (changed && !skipRefresh) {
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(buildPersistPayload()));
          } catch (e) {
            console.error('Save state error:', e);
          }
          refreshCurrentView();
        }
      } catch (e) {
        console.error('Supabase loadBranchShiftsAndExpenses error:', e);
      }
    }

    // ==================== PHASE 4: ROW-LEVEL BRANCH SYNC (INVENTORY LOGS) ====================
    function mapInventoryLogReason(logObj) {
      const validReasons = ['sale', 'restock', 'waste', 'stocktake', 'void_return'];
      const explicit = String((logObj && logObj.reason) || '').trim().toLowerCase();
      if (validReasons.includes(explicit)) return explicit;
      const rawType = String((logObj && logObj.type) || '').trim().toLowerCase();
      if (rawType === 'sale') return 'sale';
      if (rawType === 'purchase' || rawType === 'restock') return 'restock';
      if (rawType === 'waste') return 'waste';
      if (rawType === 'void_return') return 'void_return';
      if (rawType === 'stocktake') return 'stocktake';
      if (rawType === 'adjust') {
        const noteStr = String((logObj && logObj.note) || '');
        if (noteStr.includes('استرجاع إلغاء فاتورة')) return 'void_return';
        return 'stocktake';
      }
      return 'stocktake';
    }

    function mapInventoryReasonToLocalType(reason) {
      const r = String(reason || '').trim().toLowerCase();
      if (r === 'sale') return 'sale';
      if (r === 'restock') return 'purchase';
      if (r === 'waste') return 'waste';
      return 'adjust';
    }

    function buildInventoryLogRowPayload(logObj) {
      if (!logObj || typeof logObj !== 'object') return null;
      const itemId = logObj.itemId !== undefined && logObj.itemId !== null
        ? String(logObj.itemId)
        : (logObj.item_id !== undefined && logObj.item_id !== null ? String(logObj.item_id) : '');
      if (!itemId) return null;
      const changeQty = Number(logObj.qtyDelta ?? logObj.change_qty ?? logObj.changeQty ?? 0);
      const refRaw = logObj.refId ?? logObj.ref_id ?? logObj.id ?? null;
      const refId = (refRaw !== null && refRaw !== undefined && String(refRaw).trim() !== '')
        ? String(refRaw)
        : null;
      return {
        branch_id: BRANCH_ID,
        item_id: itemId,
        change_qty: Number.isFinite(changeQty) ? changeQty : 0,
        reason: mapInventoryLogReason(logObj),
        ref_id: refId,
        actor: String(logObj.user || logObj.actor || (state.currentUser && state.currentUser.name) || 'النظام')
      };
    }

    function mergeInventoryLogRowIntoLocalState(row) {
      if (!row || typeof row !== 'object') return false;
      const itemId = row.item_id !== null && row.item_id !== undefined ? String(row.item_id) : '';
      if (!itemId) return false;
      if (!Array.isArray(state.inventoryLogs)) state.inventoryLogs = [];

      const rowId = row.id !== null && row.id !== undefined ? String(row.id) : null;
      const refId = row.ref_id !== null && row.ref_id !== undefined && String(row.ref_id).trim() !== ''
        ? String(row.ref_id)
        : '';
      const reason = mapInventoryLogReason({ reason: row.reason });
      const qtyDelta = Number(row.change_qty) || 0;
      const createdTs = row.created_at ? Date.parse(row.created_at) : NaN;
      const timestamp = Number.isFinite(createdTs) ? createdTs : Date.now();
      const actor = String(row.actor || 'النظام').trim();

      const existing = state.inventoryLogs.find(l => {
        if (!l) return false;
        if (rowId && (String(l.id) === rowId || String(l.cloudId || '') === rowId)) return true;
        if (refId) {
          if (String(l.id) === refId) return true;
          if (String(l.refId || '') === refId && String(l.itemId) === itemId && mapInventoryLogReason(l) === reason) {
            return true;
          }
        }
        return (
          String(l.itemId) === itemId &&
          mapInventoryLogReason(l) === reason &&
          Math.abs((Number(l.qtyDelta) || 0) - qtyDelta) < 1e-4 &&
          Math.abs((Number(l.timestamp) || 0) - timestamp) < 15000
        );
      });

      if (existing) {
        if (rowId && !existing.cloudId) existing.cloudId = rowId;
        return false;
      }

      const invItem = (Array.isArray(state.inventory) ? state.inventory : []).find(i => String(i.id) === itemId);
      const unitCost = invItem ? (Number(invItem.unitCost) || 0) : 0;
      const totalValue = Number((qtyDelta * unitCost).toFixed(2));
      const reasonLabels = {
        sale: 'استهلاك بيع',
        restock: 'توريد مخزن',
        waste: 'هالك مخزن',
        stocktake: 'جرد وتعديل مخزن',
        void_return: 'استرجاع إلغاء فاتورة'
      };
      const note = refId
        ? `${reasonLabels[reason] || 'حركة مخزن'} (${refId})`
        : (reasonLabels[reason] || 'حركة مخزن');

      state.inventoryLogs.push({
        id: rowId || ('invlog_' + timestamp + '_' + Math.random().toString(36).slice(2, 6)),
        cloudId: rowId || undefined,
        refId: refId || undefined,
        reason,
        timestamp,
        itemId: invItem ? invItem.id : itemId,
        itemName: invItem ? invItem.name : itemId,
        unit: invItem ? (invItem.unit || '') : '',
        type: mapInventoryReasonToLocalType(reason),
        qtyDelta,
        newStock: invItem ? (Number(invItem.stock) || 0) : 0,
        unitCost,
        totalValue,
        user: actor,
        note
      });
      return true;
    }

    async function insertInventoryLogRow(logObj) {
      if (!supabaseClient || !logObj || typeof logObj !== 'object') return;
      try {
        const row = buildInventoryLogRowPayload(logObj);
        if (!row) return;
        const { error } = await supabaseClient
          .from('inventory_logs')
          .insert(row);
        if (error) console.error('Supabase insertInventoryLogRow error:', error);
      } catch (e) {
        console.error('Supabase insertInventoryLogRow error:', e);
      }
    }

    async function insertInventoryLogBatch(logsArray) {
      if (!supabaseClient || !Array.isArray(logsArray) || !logsArray.length) return;
      try {
        const rows = logsArray
          .map(buildInventoryLogRowPayload)
          .filter(Boolean);
        if (!rows.length) return;
        const { error } = await supabaseClient
          .from('inventory_logs')
          .insert(rows);
        if (error) console.error('Supabase insertInventoryLogBatch error:', error);
      } catch (e) {
        console.error('Supabase insertInventoryLogBatch error:', e);
      }
    }

    async function loadBranchInventoryLogs(skipRefresh = false) {
      if (!supabaseClient) return;
      try {
        const { data, error } = await supabaseClient
          .from('inventory_logs')
          .select('id, branch_id, item_id, change_qty, reason, ref_id, actor, created_at')
          .eq('branch_id', BRANCH_ID)
          .order('created_at', { ascending: false })
          .limit(300);

        if (error) {
          console.error('Supabase loadBranchInventoryLogs error:', error);
          return;
        }
        if (!Array.isArray(data) || data.length === 0) return;

        let changed = false;
        data.forEach(row => {
          if (mergeInventoryLogRowIntoLocalState(row)) changed = true;
        });

        if (changed) {
          state.inventoryLogs.sort((a, b) => (Number(b.timestamp) || 0) - (Number(a.timestamp) || 0));
          if (!skipRefresh) {
            try {
              localStorage.setItem(STORAGE_KEY, JSON.stringify(buildPersistPayload()));
            } catch (e) {
              console.error('Save state error:', e);
            }
            refreshCurrentView();
          }
        }
      } catch (e) {
        console.error('Supabase loadBranchInventoryLogs error:', e);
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

        supabaseClient
          .channel('branch_tables_orders_sync_' + BRANCH_ID)
          .on(
            'postgres_changes',
            { event: '*', schema: 'public', table: 'active_tables', filter: 'branch_id=eq.' + BRANCH_ID },
            (payload) => {
              try {
                const evType = payload && payload.eventType;
                if (evType === 'DELETE') {
                  const oldRow = payload && payload.old;
                  const tableId = oldRow && oldRow.table_id ? String(oldRow.table_id) : null;
                  if (!tableId || tableId === 'takeaway') return;
                  state.openOrders[tableId] = { items: [], discountVal: 0, discountType: 'fixed', openedAt: null };
                  try {
                    localStorage.setItem(STORAGE_KEY, JSON.stringify(buildPersistPayload()));
                  } catch (e) {
                    console.error('Save state error:', e);
                  }
                  refreshTableSyncUI(tableId);
                  setCloudSyncStatus('synced', '☁️ متصل بالسحابة');
                  return;
                }
                if (evType === 'INSERT' || evType === 'UPDATE') {
                  const newRow = payload && payload.new;
                  if (!newRow || !newRow.table_id) return;
                  const tableId = String(newRow.table_id);
                  if (tableId === 'takeaway') return;
                  state.openOrders[tableId] = mapActiveTableRowToOpenOrder(newRow);
                  try {
                    localStorage.setItem(STORAGE_KEY, JSON.stringify(buildPersistPayload()));
                  } catch (e) {
                    console.error('Save state error:', e);
                  }
                  refreshTableSyncUI(tableId);
                  setCloudSyncStatus('synced', '☁️ متصل بالسحابة');
                }
              } catch (e) {
                console.error('Supabase active_tables realtime handler error:', e);
              }
            }
          )
          .on(
            'postgres_changes',
            { event: '*', schema: 'public', table: 'orders', filter: 'branch_id=eq.' + BRANCH_ID },
            (payload) => {
              try {
                const evType = payload && payload.eventType;
                if (evType !== 'INSERT' && evType !== 'UPDATE') return;
                const newRow = payload && payload.new;
                if (!newRow || newRow.order_no === null || newRow.order_no === undefined) return;
                mergeOrderIntoLocalState(mapOrderRowToLocalOrder(newRow));
                try {
                  localStorage.setItem(STORAGE_KEY, JSON.stringify(buildPersistPayload()));
                } catch (e) {
                  console.error('Save state error:', e);
                }
                refreshOrdersSyncUI();
                setCloudSyncStatus('synced', '☁️ متصل بالسحابة');
              } catch (e) {
                console.error('Supabase orders realtime handler error:', e);
              }
            }
          )
          .on(
            'postgres_changes',
            { event: '*', schema: 'public', table: 'shifts', filter: 'branch_id=eq.' + BRANCH_ID },
            (payload) => {
              try {
                const evType = payload && payload.eventType;
                if (evType !== 'INSERT' && evType !== 'UPDATE') return;
                const newRow = payload && payload.new;
                if (!newRow || newRow.id === null || newRow.id === undefined) return;
                if (mergeShiftIntoLocalState(newRow)) {
                  try {
                    localStorage.setItem(STORAGE_KEY, JSON.stringify(buildPersistPayload()));
                  } catch (e) {
                    console.error('Save state error:', e);
                  }
                  refreshOrdersSyncUI();
                  setCloudSyncStatus('synced', '☁️ متصل بالسحابة');
                }
              } catch (e) {
                console.error('Supabase shifts realtime handler error:', e);
              }
            }
          )
          .on(
            'postgres_changes',
            { event: '*', schema: 'public', table: 'expenses', filter: 'branch_id=eq.' + BRANCH_ID },
            (payload) => {
              try {
                const evType = payload && payload.eventType;
                let changed = false;
                if (evType === 'DELETE') {
                  changed = removeExpenseFromLocalState(payload && payload.old);
                } else if (evType === 'INSERT' || evType === 'UPDATE') {
                  changed = mergeExpenseRowIntoLocalState(payload && payload.new);
                }
                if (changed) {
                  try {
                    localStorage.setItem(STORAGE_KEY, JSON.stringify(buildPersistPayload()));
                  } catch (e) {
                    console.error('Save state error:', e);
                  }
                  refreshOrdersSyncUI();
                  setCloudSyncStatus('synced', '☁️ متصل بالسحابة');
                }
              } catch (e) {
                console.error('Supabase expenses realtime handler error:', e);
              }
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
      const entry = {
        id: Date.now() + Math.random(),
        timestamp: Date.now(),
        user: actor,
        action,
        details
      };
      state.auditLog.unshift(entry);
      saveState();
      insertAuditLogRow(entry);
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
