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

      const balances = calculateAccountingBalances();
      document.getElementById('accounting-cash-balance').textContent = formatEGP(balances.cash);
      document.getElementById('accounting-bank-balance').textContent = formatEGP(balances.bank);
      document.getElementById('accounting-instapay-balance').textContent = formatEGP(balances.instapay);
      document.getElementById('accounting-total-balance').textContent = formatEGP(balances.cash + balances.bank + balances.instapay);

      const bounds = getAccountingDateBounds();
      const profit = calculateAccountingProfit(bounds);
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

      const supplierPaid = getAccountingSupplierTransactions(bounds).reduce((sum, tx) =>
        sum + (tx.type === 'purchase'
          ? Math.max(0, Number(tx.paidNow) || 0)
          : Math.max(0, Number(tx.amount) || 0)), 0);
      const ownerDraws = getAllAccountingTransactions()
        .filter(tx => tx.type === 'owner_draw' && isAccountingDateInBounds(tx.date, bounds))
        .reduce((sum, tx) => sum + (Number(tx.amount) || 0), 0);
      const cashBridgeAfterSettlements = profit.netProfit - supplierPaid - ownerDraws;
      document.getElementById('accounting-cash-bridge').innerHTML = `
        <div class="flex justify-between gap-3 py-2"><span class="text-xs font-bold text-slate-600">صافي الربح للفترة</span><strong class="text-sm text-slate-900">${formatEGP(profit.netProfit)}</strong></div>
        <div class="flex justify-between gap-3 py-2"><span class="text-xs font-bold text-slate-600">(-) مشتريات / سداد موردين من النقد</span><strong class="text-sm text-rose-600">${formatEGP(-supplierPaid)}</strong></div>
        <div class="flex justify-between gap-3 py-2"><span class="text-xs font-bold text-slate-600">(-) مسحوبات المالك والشركاء</span><strong class="text-sm text-rose-600">${formatEGP(-ownerDraws)}</strong></div>
        <div class="flex justify-between gap-3 border-t border-slate-200 pt-3 mt-1"><span class="text-xs font-black text-slate-900">الربح بعد هذه الحركات النقدية</span><strong class="text-sm font-black text-emerald-700">${formatEGP(cashBridgeAfterSettlements)}</strong></div>
        <p class="text-[11px] leading-5 text-slate-500 pt-1">الربح لا يساوي الرصيد النقدي بسبب توقيت تحصيل المبيعات وشراء المخزون وسداد الديون. الأرصدة الفعلية موضحة أعلى الصفحة.</p>
      `;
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
      const typeFilter = document.getElementById('accounting-ledger-type').value;
      const accountFilter = document.getElementById('accounting-ledger-account').value;
      const bounds = getAccountingDateBounds();
      const transactions = getAllAccountingTransactions()
        .filter(tx => tx && isAccountingDateInBounds(tx.date, bounds))
        .filter(tx => typeFilter === 'all' || getAccountingTransactionImpact(tx) === typeFilter)
        .filter(tx => accountFilter === 'all' || tx.account === accountFilter || (tx.type === 'transfer' && tx.toAccount === accountFilter))
        .slice()
        .sort((a, b) => String(b.date).localeCompare(String(a.date)));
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
