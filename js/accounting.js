// ==================== ACCOUNTING & TREASURY ====================
    let accountingPeriod = 'all';
    let accountingDateFrom = '';
    let accountingDateTo = '';

    const ACCOUNTING_ACCOUNT_LABELS = {
      cash: 'الخزنة الرئيسية',
      bank: 'البنك / الفيزا',
      instapay: 'إنستاباي'
    };

    function getAccountingDateBounds() {
      const now = new Date();
      const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
      if (accountingPeriod === 'today') {
        return { startTs: todayStart, endTs: todayStart + 86400000 - 1 };
      }
      if (accountingPeriod === 'month') {
        return {
          startTs: new Date(now.getFullYear(), now.getMonth(), 1).getTime(),
          endTs: new Date(now.getFullYear(), now.getMonth() + 1, 1).getTime() - 1
        };
      }
      if (accountingPeriod === 'last-month') {
        return {
          startTs: new Date(now.getFullYear(), now.getMonth() - 1, 1).getTime(),
          endTs: new Date(now.getFullYear(), now.getMonth(), 1).getTime() - 1
        };
      }
      if (accountingPeriod === 'custom') {
        const startTs = /^\d{4}-\d{2}-\d{2}$/.test(accountingDateFrom)
          ? new Date(accountingDateFrom + 'T00:00:00').getTime()
          : null;
        const endTs = /^\d{4}-\d{2}-\d{2}$/.test(accountingDateTo)
          ? new Date(accountingDateTo + 'T23:59:59.999').getTime()
          : null;
        return { startTs, endTs };
      }
      return { startTs: null, endTs: null };
    }

    function accountingDateTimestamp(value) {
      if (typeof value === 'number' && Number.isFinite(value)) return value;
      if (/^\d{4}-\d{2}-\d{2}$/.test(String(value || ''))) {
        return new Date(value + 'T12:00:00').getTime();
      }
      const parsed = Date.parse(value || '');
      return Number.isFinite(parsed) ? parsed : 0;
    }

    function isAccountingDateInBounds(value, bounds) {
      const ts = accountingDateTimestamp(value);
      if (bounds.startTs !== null && ts < bounds.startTs) return false;
      if (bounds.endTs !== null && ts > bounds.endTs) return false;
      return true;
    }

    function getAccountingOrders(bounds) {
      return (Array.isArray(state.completedOrders) ? state.completedOrders : [])
        .filter(order => order && !order.voided && !order.isComp && isAccountingDateInBounds(order.timestamp, bounds));
    }

    function accountingExpenseAccount(method) {
      const value = String(method || '').toLowerCase();
      if (value.includes('فيزا') || value.includes('بنك') || value.includes('bank') || value.includes('visa')) return 'bank';
      if (value.includes('إنستا') || value.includes('انستا') || value.includes('insta')) return 'instapay';
      return 'cash';
    }

    function getAccountingShiftExpenses(bounds) {
      const records = [];
      const seen = new Set();
      const shifts = (Array.isArray(state.closedShifts) ? state.closedShifts : []).slice();
      if (state.currentShift) shifts.push(state.currentShift);
      shifts.forEach(shift => {
        (Array.isArray(shift.expenses) ? shift.expenses : []).forEach(expense => {
          if (!expense) return;
          const key = expense.id !== undefined ? String(expense.id) : `${shift.id || ''}_${expense.timestamp}_${expense.amount}_${expense.desc || ''}`;
          if (seen.has(key)) return;
          seen.add(key);
          if (isAccountingDateInBounds(expense.timestamp, bounds)) records.push(expense);
        });
      });
      return records;
    }

    function getAccountingSupplierTransactions(bounds) {
      return (Array.isArray(state.supplierTransactions) ? state.supplierTransactions : [])
        .filter(tx => tx && isAccountingDateInBounds(tx.timestamp, bounds) &&
          (tx.type === 'payment' || tx.type === 'advance' || tx.type === 'purchase'));
    }

    function getAccountingFixedExpenses(bounds) {
      return (Array.isArray(state.fixedExpenses) ? state.fixedExpenses : [])
        .filter(expense => expense && isAccountingDateInBounds(expense.timestamp || expense.dateStr, bounds));
    }

    function getAccountingStaffAdvances(bounds) {
      return (Array.isArray(state.staffTransactions) ? state.staffTransactions : [])
        .filter(tx => tx && tx.type === 'advance' && isAccountingDateInBounds(tx.timestamp || tx.dateStr, bounds));
    }

    function getAllAccountingTransactions() {
      return Array.isArray(state.treasuryTransactions) ? state.treasuryTransactions : [];
    }

    function getAccountingCurrentMonth() {
      const now = new Date();
      return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    }

    function getAccountingShiftVariance(bounds) {
      return (Array.isArray(state.closedShifts) ? state.closedShifts : [])
        .filter(shift => shift && isAccountingDateInBounds(shift.closedAt, bounds))
        .reduce((sum, shift) => sum + (Number(shift.cashVariance ?? shift.diff) || 0), 0);
    }

    function getAccountingObligations(bounds) {
      let supplierDebt = 0;
      let supplierCredit = 0;
      (Array.isArray(state.suppliers) ? state.suppliers : []).forEach(supplier => {
        if (typeof getSupplierStats !== 'function') return;
        const balance = Number(getSupplierStats(supplier.id).balance) || 0;
        if (balance > 0) supplierDebt += balance;
        else if (balance < 0) supplierCredit += Math.abs(balance);
      });

      let staffAdvances = 0;
      let unpaidPayroll = 0;
      const month = getAccountingCurrentMonth();
      (Array.isArray(state.users) ? state.users : [])
        .filter(user => user && user.active !== false)
        .forEach(user => {
          if (typeof computeUserMonthlyPayroll !== 'function') return;
          const payroll = computeUserMonthlyPayroll(user, month);
          staffAdvances += Math.max(0, Number(payroll.advances) || 0);
          if (!payroll.isPaid) unpaidPayroll += Math.max(0, Number(payroll.netPayable) || 0);
        });

      return {
        supplierDebt,
        supplierCredit,
        staffAdvances,
        unpaidPayroll,
        staffTotal: staffAdvances + unpaidPayroll,
        shiftVariance: getAccountingShiftVariance(bounds)
      };
    }

    function calculateAccountingBalances() {
      const opening = (state.accountingSettings && state.accountingSettings.openingBalances) || {};
      const balances = {
        cash: Number(opening.cash) || 0,
        bank: Number(opening.bank) || 0,
        instapay: Number(opening.instapay) || 0
      };
      const salesOrders = getAccountingOrders({ startTs: null, endTs: null });
      salesOrders.forEach(order => {
        const breakdown = getOrderPaymentBreakdown(order);
        balances.cash += breakdown.cash;
        balances.bank += breakdown.visa * (1 - (Number(state.accountingSettings.visaFeePercent) || 0) / 100);
        balances.instapay += breakdown.instapay;
      });

      getAccountingShiftExpenses({ startTs: null, endTs: null }).forEach(expense => {
        balances.cash -= Math.max(0, Number(expense.amount) || 0);
      });

      (Array.isArray(state.fixedExpenses) ? state.fixedExpenses : []).forEach(expense => {
        if (!expense) return;
        balances[accountingExpenseAccount(expense.paymentMethod)] -= Math.max(0, Number(expense.amount) || 0);
      });
      getAccountingStaffAdvances({ startTs: null, endTs: null }).forEach(tx => {
        balances.cash -= Math.max(0, Number(tx.amount) || 0);
      });

      (Array.isArray(state.supplierTransactions) ? state.supplierTransactions : []).forEach(tx => {
        if (!tx || tx.paymentSource === 'shift_drawer' ||
          !['payment', 'advance', 'purchase'].includes(tx.type)) return;
        const amount = tx.type === 'purchase'
          ? Math.max(0, Number(tx.paidNow) || 0)
          : Math.max(0, Number(tx.amount) || 0);
        balances[accountingExpenseAccount(tx.paymentMethod)] -= amount;
      });

      getAllAccountingTransactions().forEach(tx => {
        const amount = Number(tx.amount) || 0;
        if (tx.type === 'deposit') balances[tx.account] += amount;
        else if (tx.type === 'owner_draw' || tx.type === 'expense') balances[tx.account] -= amount;
        else if (tx.type === 'transfer') {
          balances[tx.account] -= amount;
          balances[tx.toAccount] += amount;
        }
      });
      return balances;
    }

    function calculateAccountingProfit(bounds) {
      const orders = getAccountingOrders(bounds);
      const netSales = orders.reduce((sum, order) => {
        const subtotal = Number(order.subtotal);
        const salesValue = Number.isFinite(subtotal)
          ? subtotal - (Number(order.discount) || 0)
          : (Number(order.total) || 0) - (Number(order.service) || 0);
        return sum + Math.max(0, salesValue);
      }, 0);
      const cogs = orders.reduce((sum, order) => sum + Math.max(0, Number(order.totalCost) || 0), 0);
      const grossProfit = netSales - cogs;
      const shiftExpenses = getAccountingShiftExpenses(bounds)
        .filter(expense => !expense.supplierTransactionId && !String(expense.desc || '').includes('مدفوعات موردين'))
        .reduce((sum, expense) => sum + Math.max(0, Number(expense.amount) || 0), 0);
      const fixedExpenses = getAccountingFixedExpenses(bounds)
        .reduce((sum, expense) => sum + Math.max(0, Number(expense.amount) || 0), 0);
      const staffAdvances = getAccountingStaffAdvances(bounds)
        .reduce((sum, tx) => sum + Math.max(0, Number(tx.amount) || 0), 0);
      const visaSales = orders.reduce((sum, order) => sum + getOrderPaymentBreakdown(order).visa, 0);
      const visaFee = visaSales * (Number(state.accountingSettings.visaFeePercent) || 0) / 100;
      const operatingExpenses = shiftExpenses + fixedExpenses + staffAdvances + visaFee;
      const netProfit = grossProfit - operatingExpenses;
      return {
        netSales,
        cogs,
        grossProfit,
        grossMargin: netSales > 0 ? grossProfit / netSales * 100 : 0,
        shiftExpenses,
        fixedExpenses,
        staffAdvances,
        visaFee,
        operatingExpenses,
        netProfit
      };
    }

    function getAccountingProfitCashBridge(bounds, profit) {
      const supplierPaid = getAccountingSupplierTransactions(bounds).reduce((sum, tx) =>
        sum + (tx.type === 'purchase'
          ? Math.max(0, Number(tx.paidNow) || 0)
          : Math.max(0, Number(tx.amount) || 0)), 0);
      const ownerDraws = getAllAccountingTransactions()
        .filter(tx => tx.type === 'owner_draw' && isAccountingDateInBounds(tx.date, bounds))
        .reduce((sum, tx) => sum + (Number(tx.amount) || 0), 0);
      return {
        supplierPaid,
        ownerDraws,
        afterSettlements: profit.netProfit - supplierPaid - ownerDraws
      };
    }

    function getAccountingTypeLabel(type) {
      return {
        deposit: 'إيداع / رأس مال',
        owner_draw: 'مسحوبات مالك / شركاء',
        transfer: 'تحويل بين الصناديق',
        expense: 'مصروف مباشر'
      }[type] || type;
    }

    function getAccountingTransactionImpact(tx) {
      if (tx.type === 'deposit') return 'in';
      if (tx.type === 'transfer') return 'transfer';
      return tx.type === 'owner_draw' ? 'draw' : 'out';
    }

    function renderAccountingView() {
      const view = document.getElementById('view-accounting');
      if (!view) return;
      if (!state.accountingSettings || typeof state.accountingSettings !== 'object') {
        state.accountingSettings = normalizeAccountingSettings(null);
      }
      if (!Array.isArray(state.treasuryTransactions)) state.treasuryTransactions = [];

      const periodEl = document.getElementById('accounting-period');
      if (periodEl) periodEl.value = accountingPeriod;
      const datesWrap = document.getElementById('accounting-custom-dates');
      if (datesWrap) datesWrap.classList.toggle('hidden', accountingPeriod !== 'custom');
      if (datesWrap) datesWrap.classList.toggle('flex', accountingPeriod === 'custom');
      const fromEl = document.getElementById('accounting-date-from');
      const toEl = document.getElementById('accounting-date-to');
      if (fromEl) fromEl.value = accountingDateFrom;
      if (toEl) toEl.value = accountingDateTo;
      const visaInput = document.getElementById('accounting-visa-fee');
      if (visaInput) visaInput.value = String(Number(state.accountingSettings.visaFeePercent) || 0);
      const floatInput = document.getElementById('accounting-default-drawer-float');
      if (floatInput) floatInput.value = String(Number(state.accountingSettings.defaultDrawerFloat) || 0);

      const balances = calculateAccountingBalances();
      document.getElementById('accounting-cash-balance').textContent = formatEGP(balances.cash);
      document.getElementById('accounting-bank-balance').textContent = formatEGP(balances.bank);
      document.getElementById('accounting-instapay-balance').textContent = formatEGP(balances.instapay);
      document.getElementById('accounting-total-balance').textContent = formatEGP(balances.cash + balances.bank + balances.instapay);

      const bounds = getAccountingDateBounds();
      const profit = calculateAccountingProfit(bounds);
      const bridge = getAccountingProfitCashBridge(bounds, profit);
      const obligations = getAccountingObligations(bounds);
      document.getElementById('accounting-profit-lines').innerHTML = [
        ['صافي المبيعات (بعد الخصومات، دون الضيافة والخدمة)', profit.netSales, 'normal'],
        ['(-) تكلفة الخامات (تكلفة الوصفة المسجلة)', -profit.cogs, 'negative'],
        ['(=) مجمل الربح', profit.grossProfit, 'strong'],
        ['هامش مجمل الربح', profit.grossMargin, 'percent'],
        ['(-) مصروفات التشغيل والرواتب', -profit.shiftExpenses - profit.fixedExpenses - profit.staffAdvances, 'negative'],
        ['(-) رسوم عمولة الفيزا البنكية', -profit.visaFee, 'negative'],
        ['(=) صافي الربح الحقيقي', profit.netProfit, 'profit']
      ].map(([label, amount, style]) => `
        <div class="flex items-center justify-between gap-3 py-2 ${style === 'strong' || style === 'profit' ? 'border-t border-slate-200 mt-1 pt-3' : ''}">
          <span class="text-xs ${style === 'strong' || style === 'profit' ? 'font-black text-slate-900' : 'font-bold text-slate-600'}">${label}</span>
          <span class="text-sm ${style === 'profit' ? 'text-emerald-700 font-black' : style === 'negative' ? 'text-rose-600 font-extrabold' : 'text-slate-900 font-black'}">${style === 'percent' ? `${Number(amount).toFixed(1)}%` : formatEGP(amount)}</span>
        </div>
      `).join('');

      document.getElementById('accounting-cash-bridge').innerHTML = `
        <div class="flex justify-between gap-3 py-2"><span class="text-xs font-bold text-slate-600">صافي الربح للفترة</span><strong class="text-sm text-slate-900">${formatEGP(profit.netProfit)}</strong></div>
        <div class="flex justify-between gap-3 py-2"><span class="text-xs font-bold text-slate-600">(-) مشتريات / سداد موردين من النقد</span><strong class="text-sm text-rose-600">${formatEGP(-bridge.supplierPaid)}</strong></div>
        <div class="flex justify-between gap-3 py-2"><span class="text-xs font-bold text-slate-600">(-) مسحوبات المالك والشركاء</span><strong class="text-sm text-rose-600">${formatEGP(-bridge.ownerDraws)}</strong></div>
        <div class="flex justify-between gap-3 border-t border-slate-200 pt-3 mt-1"><span class="text-xs font-black text-slate-900">الربح بعد هذه الحركات النقدية</span><strong class="text-sm font-black text-emerald-700">${formatEGP(bridge.afterSettlements)}</strong></div>
        <p class="text-[11px] leading-5 text-slate-500 pt-1">الربح لا يساوي الرصيد النقدي بسبب توقيت تحصيل المبيعات وشراء المخزون وسداد الديون. الأرصدة الفعلية موضحة أعلى الصفحة.</p>
      `;
      document.getElementById('accounting-obligations').innerHTML = `
        <div class="flex justify-between gap-3 py-1.5"><span class="text-xs font-bold text-slate-600">مديونيات الموردين (علينا)</span><strong class="text-sm font-black text-rose-700">${formatEGP(obligations.supplierDebt)}</strong></div>
        <div class="flex justify-between gap-3 py-1.5"><span class="text-xs font-bold text-slate-600">رصيد لنا عند الموردين (عربون)</span><strong class="text-sm font-black text-blue-700">${formatEGP(obligations.supplierCredit)}</strong></div>
        <div class="flex justify-between gap-3 py-1.5"><span class="text-xs font-bold text-slate-600">سلف العمال المسجلة هذا الشهر</span><strong class="text-sm font-black text-slate-900">${formatEGP(obligations.staffAdvances)}</strong></div>
        <div class="flex justify-between gap-3 py-1.5"><span class="text-xs font-bold text-slate-600">رواتب صافية غير مصروفة</span><strong class="text-sm font-black text-slate-900">${formatEGP(obligations.unpaidPayroll)}</strong></div>
        <div class="flex justify-between gap-3 border-t border-slate-200 pt-2 mt-1"><span class="text-xs font-black text-slate-900">إجمالي سلف العمال / التزامات الرواتب</span><strong class="text-sm font-black text-amber-700">${formatEGP(obligations.staffTotal)}</strong></div>
        <div class="flex justify-between gap-3 border-t border-slate-200 pt-2 mt-1"><span class="text-xs font-black text-slate-900">صافي فروق الورديات (عجز / زيادة)</span><strong class="text-sm font-black ${obligations.shiftVariance < 0 ? 'text-rose-700' : obligations.shiftVariance > 0 ? 'text-blue-700' : 'text-emerald-700'}">${obligations.shiftVariance > 0 ? '+' : ''}${formatEGP(obligations.shiftVariance)}</strong></div>
      `;
      renderRecurringBills();
      renderAccountingLedger();
    }

    function setAccountingPeriod(period) {
      accountingPeriod = ['today', 'month', 'last-month', 'all', 'custom'].includes(period) ? period : 'all';
      renderAccountingView();
    }

    function setAccountingCustomDates() {
      accountingDateFrom = document.getElementById('accounting-date-from').value || '';
      accountingDateTo = document.getElementById('accounting-date-to').value || '';
      renderAccountingView();
    }

    function saveAccountingVisaFee(value) {
      const fee = Number(value);
      if (!Number.isFinite(fee) || fee < 0 || fee > 100) {
        showToast('أدخل نسبة عمولة بين 0 و100', 'error');
        renderAccountingView();
        return;
      }
      state.accountingSettings.visaFeePercent = fee;
      saveState();
      renderAccountingView();
      showToast('تم تحديث عمولة الفيزا');
    }

    function saveDefaultDrawerFloat(value) {
      const amount = Number(value);
      if (!Number.isFinite(amount) || amount < 0) {
        showToast('أدخل قيمة فكّة صحيحة لا تقل عن صفر', 'error');
        renderAccountingView();
        return;
      }
      state.accountingSettings.defaultDrawerFloat = amount;
      saveState();
      showToast('تم تحديث فكّة الوردية الثابتة');
    }

    function openAccountingBalancesModal() {
      const balances = (state.accountingSettings && state.accountingSettings.openingBalances) || {};
      document.getElementById('opening-cash').value = String(Number(balances.cash) || 0);
      document.getElementById('opening-bank').value = String(Number(balances.bank) || 0);
      document.getElementById('opening-instapay').value = String(Number(balances.instapay) || 0);
      openModal('modal-accounting-balances');
    }

    function saveAccountingOpeningBalances(event) {
      event.preventDefault();
      const balances = {
        cash: Number(document.getElementById('opening-cash').value),
        bank: Number(document.getElementById('opening-bank').value),
        instapay: Number(document.getElementById('opening-instapay').value)
      };
      if (Object.values(balances).some(value => !Number.isFinite(value) || value < 0)) {
        showToast('أدخل أرصدة افتتاحية صحيحة', 'error');
        return;
      }
      state.accountingSettings.openingBalances = balances;
      saveState();
      closeModal('modal-accounting-balances');
      renderAccountingView();
      showToast('تم حفظ الأرصدة الافتتاحية');
    }

    function openTreasuryTransactionModal() {
      if (!state.currentUser || state.currentUser.role !== 'admin') {
        showToast('هذه الصفحة متاحة للأدمن فقط', 'error');
        return;
      }
      document.getElementById('treasury-type').value = 'deposit';
      renderTreasuryTransactionFields();
      openModal('modal-treasury-transaction');
    }

    function renderTreasuryTransactionFields() {
      const type = document.getElementById('treasury-type').value;
      const today = getTodayDateInputValue();
      const accountSelect = (id, label) => `
        <label class="text-xs font-bold text-slate-600 block">${label}
          <select id="${id}" class="accounting-input mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 bg-white">
            <option value="cash">الخزنة الرئيسية (كاش)</option><option value="bank">البنك / الفيزا</option><option value="instapay">محفظة إنستاباي</option>
          </select>
        </label>`;
      let extraFields = '';
      if (type === 'transfer') extraFields = accountSelect('treasury-to-account', 'إلى حساب');
      if (type === 'owner_draw') {
        extraFields = '<label class="text-xs font-bold text-slate-600 block">اسم المالك / الشريك<input id="treasury-partner" maxlength="100" required class="accounting-input mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 bg-white" /></label>';
      } else if (type === 'expense') {
        extraFields = '<label class="text-xs font-bold text-slate-600 block">تصنيف المصروف<input id="treasury-category" maxlength="80" required class="accounting-input mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 bg-white" /></label>';
      }
      document.getElementById('treasury-transaction-fields').innerHTML = `
        ${accountSelect('treasury-account', type === 'transfer' ? 'من حساب' : 'الحساب')}
        ${extraFields}
        <label class="text-xs font-bold text-slate-600 block">المبلغ<input id="treasury-amount" type="number" min="0.01" step="0.01" required class="accounting-input mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 bg-white" /></label>
        <label class="text-xs font-bold text-slate-600 block">التاريخ<input id="treasury-date" type="date" value="${today}" required class="accounting-input mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 bg-white" /></label>
        <label class="text-xs font-bold text-slate-600 block sm:col-span-2">ملاحظة (اختياري)<input id="treasury-note" maxlength="250" class="accounting-input mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 bg-white" /></label>
      `;
    }

    function saveTreasuryTransaction(event) {
      event.preventDefault();
      if (!state.currentUser || state.currentUser.role !== 'admin') {
        showToast('هذه الصفحة متاحة للأدمن فقط', 'error');
        return;
      }
      const type = document.getElementById('treasury-type').value;
      const account = document.getElementById('treasury-account').value;
      const toAccountEl = document.getElementById('treasury-to-account');
      const amount = Number(document.getElementById('treasury-amount').value);
      const date = document.getElementById('treasury-date').value;
      const transaction = {
        id: 'treasury_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
        date,
        type,
        account,
        toAccount: toAccountEl ? toAccountEl.value : '',
        amount,
        category: type === 'expense' ? (document.getElementById('treasury-category').value || '').trim() : '',
        partnerName: type === 'owner_draw' ? (document.getElementById('treasury-partner').value || '').trim() : '',
        note: (document.getElementById('treasury-note').value || '').trim(),
        createdBy: state.currentUser.name
      };
      if (!['deposit', 'owner_draw', 'transfer', 'expense'].includes(type) ||
        !['cash', 'bank', 'instapay'].includes(account) ||
        (type === 'transfer' && (!['cash', 'bank', 'instapay'].includes(transaction.toAccount) || transaction.toAccount === account)) ||
        !Number.isFinite(amount) || amount <= 0 ||
        !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        (type === 'owner_draw' && !transaction.partnerName) ||
        (type === 'expense' && !transaction.category)) {
        showToast('راجع بيانات حركة الخزينة', 'error');
        return;
      }
      state.treasuryTransactions.unshift(transaction);
      logAudit('حركة خزينة', `${getAccountingTypeLabel(type)} — ${formatEGP(amount)}`);
      saveState();
      closeModal('modal-treasury-transaction');
      renderAccountingView();
      showToast('تم حفظ حركة الخزينة');
    }

    function renderAccountingLedger() {
      const tbody = document.getElementById('accounting-ledger-body');
      if (!tbody) return;
      const transactions = getFilteredTreasuryTransactions();
      document.getElementById('accounting-ledger-count').textContent = `${transactions.length} حركة`;
      tbody.innerHTML = transactions.length ? transactions.map(tx => {
        const details = [
          tx.type === 'transfer' ? `${ACCOUNTING_ACCOUNT_LABELS[tx.account]} ← ${ACCOUNTING_ACCOUNT_LABELS[tx.toAccount]}` : '',
          tx.partnerName,
          tx.category,
          tx.note
        ].filter(Boolean).join(' — ');
        return `<tr class="hover:bg-slate-50/70">
          <td class="p-3 text-xs whitespace-nowrap">${escapeHtml(tx.date)}</td>
          <td class="p-3 text-xs font-bold">${escapeHtml(getAccountingTypeLabel(tx.type))}</td>
          <td class="p-3 text-xs">${escapeHtml(ACCOUNTING_ACCOUNT_LABELS[tx.account] || '')}</td>
          <td class="p-3 text-xs">${escapeHtml(details || '—')}</td>
          <td class="p-3 font-black whitespace-nowrap">${formatEGP(tx.amount)}</td>
          <td class="p-3 text-xs">${escapeHtml(tx.createdBy || '—')}</td>
          <td class="p-3 text-center"><button type="button" onclick="deleteTreasuryTransaction(decodeURIComponent('${encodeURIComponent(String(tx.id))}'))" class="text-rose-600 hover:text-rose-800 text-xs font-extrabold">حذف</button></td>
        </tr>`;
      }).join('') : '<tr><td colspan="7" class="p-8 text-center text-sm font-bold text-slate-400">لا توجد حركات لهذه الفترة</td></tr>';
    }

    function deleteTreasuryTransaction(id) {
      if (!state.currentUser || state.currentUser.role !== 'admin') {
        showToast('حذف الحركات متاح للأدمن فقط', 'error');
        return;
      }
      const target = getAllAccountingTransactions().find(tx => String(tx.id) === String(id));
      if (!target) return;
      showConfirm('حذف حركة خزينة', `هل تريد حذف "${getAccountingTypeLabel(target.type)}" بقيمة ${formatEGP(target.amount)}؟`, () => {
        state.treasuryTransactions = state.treasuryTransactions.filter(tx => String(tx.id) !== String(id));
        logAudit('حذف حركة خزينة', `${getAccountingTypeLabel(target.type)} — ${formatEGP(target.amount)}`);
        saveState();
        renderAccountingView();
        showToast('تم حذف حركة الخزينة');
      });
    }

    function getFilteredTreasuryTransactions() {
      const typeFilter = document.getElementById('accounting-ledger-type').value;
      const accountFilter = document.getElementById('accounting-ledger-account').value;
      const bounds = getAccountingDateBounds();
      return getAllAccountingTransactions()
        .filter(tx => tx && isAccountingDateInBounds(tx.date, bounds))
        .filter(tx => typeFilter === 'all' || getAccountingTransactionImpact(tx) === typeFilter)
        .filter(tx => accountFilter === 'all' || tx.account === accountFilter || (tx.type === 'transfer' && tx.toAccount === accountFilter))
        .slice()
        .sort((a, b) => String(b.date).localeCompare(String(a.date)));
    }

    function getRecurringBillStatus(bill, month = getAccountingCurrentMonth()) {
      return Array.isArray(bill.paidMonths) && bill.paidMonths.includes(month)
        ? 'مدفوع هذا الشهر ✓'
        : `مستحق يوم ${bill.dueDay}`;
    }

    function renderRecurringBills() {
      const container = document.getElementById('recurring-bills-list');
      if (!container) return;
      if (!Array.isArray(state.recurringBills)) state.recurringBills = [];
      const month = getAccountingCurrentMonth();
      container.innerHTML = state.recurringBills.length ? state.recurringBills.map(bill => {
        const isPaid = Array.isArray(bill.paidMonths) && bill.paidMonths.includes(month);
        const accountLabel = ACCOUNTING_ACCOUNT_LABELS[bill.defaultAccount] || '';
        return `<div class="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0">
              <p class="font-black text-slate-900 truncate">${escapeHtml(bill.name)}</p>
              <p class="text-xs font-bold text-slate-600 mt-1">${formatEGP(bill.amount)} · ${escapeHtml(accountLabel)}</p>
            </div>
            <button type="button" onclick="deleteRecurringBill(decodeURIComponent('${encodeURIComponent(String(bill.id))}'))" class="shrink-0 text-rose-600 hover:text-rose-800 text-xs font-extrabold">حذف</button>
          </div>
          <div class="mt-3 flex flex-wrap items-center justify-between gap-2">
            <span class="px-2.5 py-1 rounded-full text-[11px] font-extrabold ${isPaid ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">${escapeHtml(getRecurringBillStatus(bill, month))}</span>
            <button type="button" ${isPaid ? 'disabled' : ''} onclick="payRecurringBill(decodeURIComponent('${encodeURIComponent(String(bill.id))}'))" class="px-3 py-1.5 rounded-lg text-xs font-extrabold ${isPaid ? 'bg-slate-200 text-slate-500 cursor-not-allowed' : 'bg-emerald-600 hover:bg-emerald-700 text-white'}">دفع الآن</button>
          </div>
        </div>`;
      }).join('') : '<p class="md:col-span-2 rounded-xl border border-dashed border-slate-300 p-5 text-center text-xs font-bold text-slate-400">لا توجد مصروفات شهرية ثابتة مسجلة.</p>';
    }

    function addRecurringBill(event) {
      event.preventDefault();
      if (!state.currentUser || state.currentUser.role !== 'admin') {
        showToast('إدارة المصروفات الثابتة متاحة للأدمن فقط', 'error');
        return;
      }
      const bill = normalizeRecurringBill({
        id: 'bill_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
        name: document.getElementById('recurring-bill-name').value,
        amount: Number(document.getElementById('recurring-bill-amount').value),
        dueDay: Number(document.getElementById('recurring-bill-due-day').value),
        defaultAccount: document.getElementById('recurring-bill-account').value,
        paidMonths: []
      });
      if (!bill) {
        showToast('أدخل اسم المصروف ومبلغاً ويوم استحقاق وحساباً صحيحاً', 'error');
        return;
      }
      if (!Array.isArray(state.recurringBills)) state.recurringBills = [];
      state.recurringBills.unshift(bill);
      logAudit('إضافة مصروف ثابت شهري', `${bill.name} — ${formatEGP(bill.amount)} يوم ${bill.dueDay}`);
      saveState();
      document.getElementById('recurring-bill-name').value = '';
      document.getElementById('recurring-bill-amount').value = '';
      renderAccountingView();
      showToast('تمت إضافة المصروف الثابت الشهري');
    }

    function deleteRecurringBill(id) {
      if (!state.currentUser || state.currentUser.role !== 'admin') {
        showToast('حذف المصروفات الثابتة متاح للأدمن فقط', 'error');
        return;
      }
      const bill = (Array.isArray(state.recurringBills) ? state.recurringBills : [])
        .find(item => String(item.id) === String(id));
      if (!bill) return;
      showConfirm('حذف مصروف ثابت شهري', `هل تريد حذف "${bill.name}"؟`, () => {
        state.recurringBills = state.recurringBills.filter(item => String(item.id) !== String(id));
        logAudit('حذف مصروف ثابت شهري', bill.name);
        saveState();
        renderAccountingView();
        showToast('تم حذف المصروف الثابت الشهري');
      });
    }

    function payRecurringBill(id) {
      if (!state.currentUser || state.currentUser.role !== 'admin') {
        showToast('سداد المصروفات الثابتة متاح للأدمن فقط', 'error');
        return;
      }
      const bill = (Array.isArray(state.recurringBills) ? state.recurringBills : [])
        .find(item => String(item.id) === String(id));
      if (!bill) return;
      const month = getAccountingCurrentMonth();
      if (Array.isArray(bill.paidMonths) && bill.paidMonths.includes(month)) {
        showToast('تم دفع هذا المصروف لهذا الشهر بالفعل', 'info');
        renderAccountingView();
        return;
      }
      const paymentMethods = {
        cash: 'خزنة الإدارة',
        bank: 'البنك / الفيزا',
        instapay: 'إنستا باي'
      };
      const dateStr = getTodayDateInputValue();
      const expense = normalizeFixedExpenseRecord({
        id: 'fexp_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
        timestamp: Date.now(),
        dateStr,
        category: 'فواتير ثابتة',
        title: bill.name,
        amount: bill.amount,
        paymentMethod: paymentMethods[bill.defaultAccount],
        user: state.currentUser.name,
        note: `سداد المصروف الشهري عن ${month}`
      });
      if (!expense) {
        showToast('تعذر تجهيز حركة سداد المصروف الثابت', 'error');
        return;
      }
      if (!Array.isArray(state.fixedExpenses)) state.fixedExpenses = [];
      if (!Array.isArray(bill.paidMonths)) bill.paidMonths = [];
      state.fixedExpenses.unshift(expense);
      bill.paidMonths.push(month);
      logAudit('سداد مصروف ثابت شهري', `${bill.name} — ${formatEGP(bill.amount)} عن ${month}`);
      saveState();
      if (typeof insertExpenseRow === 'function') insertExpenseRow(expense, { expenseType: 'fixed' });
      renderAccountingView();
      showToast('تم سداد المصروف الثابت وتسجيله');
    }

    function addAccountingExportSheet(workbook, name, title, headers, rows, widths) {
      const sheet = workbook.addWorksheet(name, {
        views: [{ rightToLeft: true, showGridLines: false, state: 'frozen', ySplit: 2 }]
      });
      sheet.mergeCells(1, 1, 1, headers.length);
      const titleCell = sheet.getCell(1, 1);
      titleCell.value = title;
      titleCell.font = { name: 'Cairo', size: 14, bold: true, color: { argb: 'FFFFFFFF' } };
      titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F172A' } };
      titleCell.alignment = { horizontal: 'center', vertical: 'middle' };
      sheet.getRow(1).height = 32;

      const headerRow = sheet.addRow(headers);
      headerRow.height = 25;
      headerRow.eachCell({ includeEmpty: true }, cell => {
        cell.font = { name: 'Cairo', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF047857' } };
        cell.alignment = { horizontal: 'center', vertical: 'middle' };
        cell.border = {
          top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
          bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
          left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
          right: { style: 'thin', color: { argb: 'FFCBD5E1' } }
        };
      });

      rows.forEach(values => {
        const row = sheet.addRow(values);
        const isSection = values.length === 1 || (values[1] === '' && values[2] === '');
        if (isSection) sheet.mergeCells(row.number, 1, row.number, headers.length);
        row.height = isSection ? 23 : 21;
        row.eachCell({ includeEmpty: true }, (cell, column) => {
          cell.font = { name: 'Cairo', size: 10, bold: isSection || column === 1, color: { argb: isSection ? 'FF065F46' : 'FF0F172A' } };
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: isSection ? 'FFD1FAE5' : row.number % 2 ? 'FFF8FAFC' : 'FFFFFFFF' } };
          cell.alignment = { horizontal: column === 1 ? 'right' : 'center', vertical: 'middle' };
          cell.border = {
            top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
            bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
            left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
            right: { style: 'thin', color: { argb: 'FFE2E8F0' } }
          };
          if (typeof cell.value === 'number') cell.numFmt = '#,##0.00;[Red]-#,##0.00;0.00';
        });
      });
      widths.forEach((width, index) => { sheet.getColumn(index + 1).width = width; });
      return sheet;
    }

    function getAccountingPeriodLabel() {
      if (accountingPeriod === 'custom') return `${accountingDateFrom || '—'} إلى ${accountingDateTo || '—'}`;
      return {
        today: 'اليوم',
        month: 'هذا الشهر',
        'last-month': 'الشهر الماضي',
        all: 'كل الفترات'
      }[accountingPeriod] || 'كل الفترات';
    }

    async function exportAccountingExcel() {
      if (!state.currentUser || state.currentUser.role !== 'admin') {
        showToast('تصدير الحسابات متاح للأدمن فقط', 'error');
        return;
      }
      let ExcelJS;
      try {
        if (typeof ensureExcelJSLoaded !== 'function') throw new Error('مكوّن تصدير Excel غير متاح.');
        ExcelJS = await ensureExcelJSLoaded();
      } catch (error) {
        console.error('Accounting ExcelJS load failed:', error);
        showToast(error.message || 'تعذر تحميل مكتبة تصدير Excel', 'error');
        return;
      }

      try {
        const bounds = getAccountingDateBounds();
        const balances = calculateAccountingBalances();
        const profit = calculateAccountingProfit(bounds);
        const bridge = getAccountingProfitCashBridge(bounds, profit);
        const obligations = getAccountingObligations(bounds);
        const periodLabel = getAccountingPeriodLabel();
        const workbook = new ExcelJS.Workbook();
        workbook.creator = state.settings && state.settings.cafeName ? state.settings.cafeName : 'كافيه';
        workbook.created = new Date();

        addAccountingExportSheet(workbook, 'ملخص الخزينة وقائمة الدخل',
          `ملخص الخزينة وقائمة الدخل — ${periodLabel}`,
          ['القسم', 'البند', 'القيمة'],
          [
            ['ملخص الخزينة', '', ''],
            ['', 'الخزنة الرئيسية (كاش)', balances.cash],
            ['', 'البنك / الفيزا', balances.bank],
            ['', 'محفظة إنستاباي', balances.instapay],
            ['', 'إجمالي السيولة المتاحة', balances.cash + balances.bank + balances.instapay],
            ['قائمة الدخل', '', ''],
            ['', 'صافي المبيعات (بعد الخصومات، دون الضيافة والخدمة)', profit.netSales],
            ['', '(-) تكلفة الخامات (تكلفة الوصفة المسجلة)', -profit.cogs],
            ['', '(=) مجمل الربح', profit.grossProfit],
            ['', 'هامش مجمل الربح', `${profit.grossMargin.toFixed(2)}%`],
            ['', '(-) مصروفات التشغيل والرواتب', -(profit.shiftExpenses + profit.fixedExpenses + profit.staffAdvances)],
            ['', '(-) رسوم عمولة الفيزا', -profit.visaFee],
            ['', '(=) صافي الربح الحقيقي', profit.netProfit],
            ['جسر الربح إلى النقد', '', ''],
            ['', 'صافي الربح للفترة', profit.netProfit],
            ['', '(-) مشتريات / سداد موردين', -bridge.supplierPaid],
            ['', '(-) مسحوبات المالك والشركاء', -bridge.ownerDraws],
            ['', 'الربح بعد هذه الحركات النقدية', bridge.afterSettlements],
            ['الذمم والالتزامات', '', ''],
            ['', 'مديونيات الموردين (علينا)', obligations.supplierDebt],
            ['', 'رصيد لنا عند الموردين (عربون)', obligations.supplierCredit],
            ['', 'سلف العمال المسجلة هذا الشهر', obligations.staffAdvances],
            ['', 'رواتب صافية غير مصروفة', obligations.unpaidPayroll],
            ['', 'إجمالي سلف العمال / التزامات الرواتب', obligations.staffTotal],
            ['', 'صافي فروق الورديات (عجز / زيادة)', obligations.shiftVariance]
          ],
          [18, 58, 20]);

        const ledgerRows = getFilteredTreasuryTransactions().map(tx => [
          tx.date,
          getAccountingTypeLabel(tx.type),
          tx.type === 'transfer'
            ? `${ACCOUNTING_ACCOUNT_LABELS[tx.account]} ← ${ACCOUNTING_ACCOUNT_LABELS[tx.toAccount]}`
            : ACCOUNTING_ACCOUNT_LABELS[tx.account] || '',
          [tx.partnerName, tx.category, tx.note].filter(Boolean).join(' — '),
          Number(tx.amount) || 0,
          tx.createdBy || ''
        ]);
        addAccountingExportSheet(workbook, 'سجل حركات الخزينة',
          `سجل حركات الخزينة — ${periodLabel}`,
          ['التاريخ', 'النوع', 'الحساب / التحويل', 'البيان', 'المبلغ', 'المستخدم'],
          ledgerRows.length ? ledgerRows : [['لا توجد حركات مطابقة للفلاتر']],
          [16, 25, 30, 42, 18, 20]);

        const month = getAccountingCurrentMonth();
        const billRows = (Array.isArray(state.recurringBills) ? state.recurringBills : []).map(bill => [
          bill.name,
          Number(bill.amount) || 0,
          Number(bill.dueDay) || 0,
          ACCOUNTING_ACCOUNT_LABELS[bill.defaultAccount] || '',
          getRecurringBillStatus(bill, month),
          (Array.isArray(bill.paidMonths) ? bill.paidMonths : []).join('، ')
        ]);
        addAccountingExportSheet(workbook, 'المصروفات الثابتة',
          `المصروفات الثابتة — حالة ${month}`,
          ['اسم المصروف', 'المبلغ الشهري', 'يوم الاستحقاق', 'حساب الدفع', 'حالة الشهر الحالي', 'الأشهر المدفوعة'],
          billRows.length ? billRows : [['لا توجد مصروفات ثابتة مسجلة']],
          [30, 20, 18, 24, 25, 36]);

        const buffer = await workbook.xlsx.writeBuffer();
        const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        const url = URL.createObjectURL(blob);
        const now = new Date();
        const dateSuffix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
        const link = document.createElement('a');
        link.href = url;
        link.download = `cafe-accounting-${dateSuffix}.xlsx`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        showToast('تم تصدير تقرير الحسابات Excel بنجاح');
      } catch (error) {
        console.error('Accounting Excel export failed:', error);
        showToast(error.message || 'تعذر إنشاء تقرير الحسابات Excel', 'error');
      }
    }
