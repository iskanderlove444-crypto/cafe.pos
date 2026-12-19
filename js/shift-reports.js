    // ==================== SHIFT MANAGEMENT ====================
    function openNewShift() {
      const cash = Math.max(0, Number(document.getElementById('open-shift-cash-input').value) || 0);
      state.currentShift = {
        id: Date.now(),
        openedAt: Date.now(),
        openedBy: state.currentUser.name,
        openedById: state.currentUser.id,
        openingCash: cash,
        expenses: []
      };
      logAudit('فتح وردية', `فتح وردية جديدة بعهدة ${formatEGP(cash)}`);
      saveState();
      syncShiftRow(state.currentShift);
      updateShiftHeaderIndicator();
      renderShiftView();
      showToast('تم فتح الوردية بنجاح');
    }

    function getActiveShiftStats() {
      if (!state.currentShift) return null;
      const shiftOrders = state.completedOrders.filter(o => o.shiftId === state.currentShift.id && !o.voided && !o.isComp);
      const totalSales = shiftOrders.reduce((s, o) => s + (Number(o.total) || 0), 0);
      let cashSales = 0, digitalSales = 0;
      shiftOrders.forEach(o => {
        const bd = getOrderPaymentBreakdown(o);
        cashSales += bd.cash;
        digitalSales += bd.visa + bd.instapay;
      });
      const totalExpenses = state.currentShift.expenses.reduce((s, e) => s + e.amount, 0);
      const expectedCash = state.currentShift.openingCash + cashSales - totalExpenses;
      return { shiftOrders, totalSales, cashSales, digitalSales, totalExpenses, expectedCash };
    }

    function renderShiftView() {
      const closedPanel = document.getElementById('shift-closed-panel');
      const openPanel = document.getElementById('shift-open-panel');

      if (!state.currentShift) {
        closedPanel.classList.remove('hidden');
        openPanel.classList.add('hidden');
        return;
      }

      closedPanel.classList.add('hidden');
      openPanel.classList.remove('hidden');

      const stats = getActiveShiftStats();
      document.getElementById('shift-meta-info').textContent = `فتحت بواسطة: ${state.currentShift.openedBy} | منذ: ${formatDateTime(state.currentShift.openedAt)}`;
      document.getElementById('shift-kpi-opening').textContent = formatEGP(state.currentShift.openingCash);
      document.getElementById('shift-kpi-sales').textContent = formatEGP(stats.totalSales);
      document.getElementById('shift-kpi-cash').textContent = formatEGP(stats.cashSales);
      document.getElementById('shift-kpi-digital').textContent = formatEGP(stats.digitalSales);
      document.getElementById('shift-kpi-expenses').textContent = formatEGP(stats.totalExpenses);
      document.getElementById('shift-kpi-expected').textContent = formatEGP(stats.expectedCash);

      const expEl = document.getElementById('shift-expenses-list');
      expEl.innerHTML = !state.currentShift.expenses.length
        ? `<p class="text-xs text-slate-400 text-center py-4 font-bold">لا توجد مصروفات مسجلة</p>`
        : state.currentShift.expenses.map(ex => `
          <div class="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200">
            <div>
              <p class="text-sm font-bold text-slate-800">${escapeHtml(ex.desc || '')}</p>
              <p class="text-[11px] text-slate-400">${ex.category ? `${escapeHtml(ex.category)} · ` : ''}${escapeHtml(ex.user)} - ${formatDateTime(ex.timestamp)}</p>
            </div>
            <span class="font-black text-sm text-rose-600">-${ex.amount} ج.م</span>
          </div>
        `).join('');

      const tbody = document.getElementById('shift-orders-tbody');
      const allShiftOrders = state.completedOrders.filter(o => o.shiftId === state.currentShift.id);
      tbody.innerHTML = !allShiftOrders.length
        ? `<tr><td colspan="6" class="py-6 text-center text-slate-400 font-bold">لا توجد فواتير في هذه الوردية بعد</td></tr>`
        : allShiftOrders.map(ord => `
          <tr class="${ord.voided ? 'bg-rose-50/60 line-through text-slate-400' : 'hover:bg-slate-50'}">
            <td class="py-2.5 px-3 font-extrabold">#${ord.orderNo}</td>
            <td class="py-2.5 px-3 text-xs">${formatDateTime(ord.timestamp)}</td>
            <td class="py-2.5 px-3 font-bold">${ord.target}</td>
            <td class="py-2.5 px-3 text-xs font-bold">
              ${ord.isComp ? `<span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-purple-100 text-purple-800">ضيافة</span>` : ord.paymentMethod}
            </td>
            <td class="py-2.5 px-3 font-black text-amber-700">${formatEGP(ord.total)}</td>
            <td class="py-2.5 px-3 text-center flex items-center justify-center gap-1">
              <button onclick="reprintByOrderNo(${ord.orderNo})" class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-amber-100 text-xs font-bold">🖨️</button>
              ${!ord.voided ? `<button onclick="requestVoidInvoice(${ord.orderNo})" class="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold">إلغاء</button>` : ''}
            </td>
          </tr>
        `).join('');
    }

    function addExpense(e) {
      e.preventDefault();
      if (!state.currentShift) return;
      const desc = document.getElementById('expense-desc').value.trim();
      const amount = Number(document.getElementById('expense-amount').value) || 0;
      if (!desc || amount <= 0) return;

      const expense = {
        id: Date.now(), desc, amount, user: state.currentUser.name, timestamp: Date.now()
      };
      state.currentShift.expenses.unshift(expense);
      logAudit('مصروف نثري', `${desc} بمبلغ ${formatEGP(amount)}`);
      document.getElementById('expense-desc').value = '';
      document.getElementById('expense-amount').value = '';
      saveState();
      insertExpenseRow(expense, { expenseType: 'shift', shiftId: state.currentShift.id, category: 'نثرية وردية' });
      renderShiftView();
      showToast('تم تسجيل المصروف');
    }

    function openCloseShiftModal() {
      const stats = getActiveShiftStats();
      if (!stats) return;
      document.getElementById('close-shift-expected').textContent = formatEGP(stats.expectedCash);
      document.getElementById('close-shift-actual-input').value = stats.expectedCash.toFixed(2);
      document.getElementById('close-shift-next-float-input').value =
        String(Number(state.accountingSettings && state.accountingSettings.defaultDrawerFloat) || 0);
      previewShiftDiff();
      openModal('modal-close-shift');
    }

    function previewShiftDiff() {
      const stats = getActiveShiftStats();
      if (!stats) return;
      const actual = Number(document.getElementById('close-shift-actual-input').value) || 0;
      const nextShiftFloat = Number(document.getElementById('close-shift-next-float-input').value) || 0;
      document.getElementById('close-shift-handover').textContent =
        formatEGP(Math.max(0, actual - nextShiftFloat));
      const diff = actual - stats.expectedCash;
      const box = document.getElementById('close-shift-diff-box');
      if (Math.abs(diff) < 0.01) {
        box.textContent = 'الدرج مطابق تماماً (0.00 ج.م)';
        box.className = 'p-3 rounded-xl text-center text-sm font-extrabold bg-emerald-100 text-emerald-800';
      } else if (diff > 0) {
        box.textContent = `زيادة في الدرج: +${formatEGP(diff)}`;
        box.className = 'p-3 rounded-xl text-center text-sm font-extrabold bg-blue-100 text-blue-800';
      } else {
        box.textContent = `عجز في الدرج: -${formatEGP(Math.abs(diff))}`;
        box.className = 'p-3 rounded-xl text-center text-sm font-extrabold bg-rose-100 text-rose-800';
      }
    }

    function finalizeCloseShift() {
      if (!state.currentShift) return;
      const stats = getActiveShiftStats();
      const actualInput = document.getElementById('close-shift-actual-input');
      const floatInput = document.getElementById('close-shift-next-float-input');
      const actual = Number(actualInput.value);
      const nextShiftFloat = Number(floatInput.value);
      if (!actualInput.value.trim() || !floatInput.value.trim() ||
        !Number.isFinite(actual) || actual < 0 || !Number.isFinite(nextShiftFloat) || nextShiftFloat < 0) {
        showToast('أدخل المبلغ الفعلي والفكّة التالية بشكل صحيح', 'error');
        return;
      }
      const diff = actual - stats.expectedCash;
      const handoverToSafe = Math.max(0, actual - nextShiftFloat);

      const closedRecord = {
        id: state.currentShift.id,
        openedAt: state.currentShift.openedAt,
        closedAt: Date.now(),
        openedBy: state.currentShift.openedBy,
        openedById: state.currentShift.openedById || null,
        cashierName: state.currentUser.name,
        closedById: state.currentUser.id,
        openingCash: state.currentShift.openingCash,
        totalSales: stats.totalSales,
        cashSales: stats.cashSales,
        digitalSales: stats.digitalSales,
        totalExpenses: stats.totalExpenses,
        expenses: state.currentShift.expenses.slice(),
        expectedCash: stats.expectedCash,
        actualCash: actual,
        diff,
        nextShiftFloat,
        handoverToSafe,
        cashVariance: diff
      };

      state.closedShifts.unshift(closedRecord);
      state.currentShift = null;
      logAudit('إغلاق وردية (Z-Report)', `بواسطة ${closedRecord.cashierName} | المتوقع: ${formatEGP(closedRecord.expectedCash)} | الفعلي: ${formatEGP(actual)} | الفرق: ${formatEGP(diff)}`);
      saveState();
      syncShiftRow(closedRecord);
      closeModal('modal-close-shift');
      updateShiftHeaderIndicator();
      renderShiftView();
      const accountingView = document.getElementById('view-accounting');
      if (accountingView && !accountingView.classList.contains('hidden')) renderAccountingView();

      const html = `
        <div class="text-center border-b-2 border-dashed border-slate-800 pb-2.5 mb-2.5">
          <h2 class="text-base font-black">📑 تقرير إغلاق الوردية (Z-Report)</h2>
          <p class="font-bold text-xs mt-1">${state.settings.cafeName}</p>
          <p class="text-[10px]">الكاشير: ${closedRecord.cashierName}</p>
          <p class="text-[10px]">${formatDateTime(closedRecord.closedAt)}</p>
        </div>
        <div class="space-y-1.5 text-xs font-bold">
          <div class="flex justify-between"><span>إجمالي المبيعات:</span><span>${formatEGP(closedRecord.totalSales)}</span></div>
          <div class="flex justify-between"><span>مبيعات الكاش:</span><span>${formatEGP(closedRecord.cashSales)}</span></div>
          <div class="flex justify-between"><span>فيزا / إنستا باي:</span><span>${formatEGP(closedRecord.digitalSales)}</span></div>
          <div class="border-t border-dashed border-slate-400 my-1.5 pt-1.5 flex justify-between"><span>العهدة الافتتاحية:</span><span>${formatEGP(closedRecord.openingCash)}</span></div>
          <div class="flex justify-between"><span>مصروفات الدرج (تشمل مدفوعات الموردين):</span><span>-${formatEGP(closedRecord.totalExpenses)}</span></div>
          <div class="flex justify-between font-black pt-1 border-t border-slate-400"><span>المتوقع بالدرج:</span><span>${formatEGP(closedRecord.expectedCash)}</span></div>
          <div class="flex justify-between font-black"><span>الفعلي المعدود:</span><span>${formatEGP(closedRecord.actualCash)}</span></div>
          <div class="flex justify-between"><span>فكّة الوردية التالية:</span><span>${formatEGP(closedRecord.nextShiftFloat)}</span></div>
          <div class="flex justify-between"><span>المبلغ المورّد للخزنة الرئيسية:</span><span>${formatEGP(closedRecord.handoverToSafe)}</span></div>
          <div class="flex justify-between text-sm font-black pt-1 border-t-2 border-slate-800">
            <span>العجز / الزيادة:</span>
            <span>${diff >= 0 ? '+' : ''}${formatEGP(diff)}</span>
          </div>
        </div>
        <div class="text-center mt-5 pt-2 border-t border-dashed border-slate-400 text-[10px]">
          توقيع الكاشير: ............................
        </div>
      `;
      document.getElementById('receipt-modal-title').textContent = 'تقرير إغلاق الوردية (Z-Report)';
      document.getElementById('print-area').innerHTML = html;
      openModal('modal-receipt');
    }

    function reprintByOrderNo(orderNo) {
      const ord = state.completedOrders.find(o => o.orderNo === orderNo);
      if (ord) showReceiptModal(ord);
    }

    function finalizeVoidInvoice(ord, adminUser, extraToast) {
      if (!ord || ord.voided) return;
      ord.voided = true;
      ord.voidedBy = adminUser.name;
      logAudit('إلغاء فاتورة (Void)', `تم إلغاء الفاتورة #${ord.orderNo} (${formatEGP(ord.total)}) بواسطة ${adminUser.name}`);
      saveState();
      updateOrderStatusRow(ord.orderNo, 'voided', { voided: true, voidedBy: adminUser.name });
      updateInventoryLowStockBadge();
      const invView = document.getElementById('view-inventory');
      if (invView && !invView.classList.contains('hidden')) {
        renderInventory();
      }
      renderShiftView();
      renderAdminReports();
      showToast(extraToast || `تم إلغاء الفاتورة #${ord.orderNo}`, 'info');
    }

    function requestVoidInvoice(orderNo) {
      const ord = state.completedOrders.find(o => o.orderNo === orderNo);
      if (!ord || ord.voided) return;
      requireAdminApproval(`إلغاء الفاتورة رقم #${orderNo}`, (adminUser) => {
        if (Array.isArray(ord.inventoryDeductions) && ord.inventoryDeductions.length > 0 && !ord.inventoryVoidAction) {
          openVoidInventoryModal(ord, adminUser);
        } else {
          finalizeVoidInvoice(ord, adminUser);
        }
      });
    }

    // ==================== ADMIN REPORTS & AUDIT LOG ====================
    function getTodayDateInputValue() {
      const now = new Date();
      return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    }

    function switchReportSubTab(name) {
      const tabBtnIds = {
        invoices: 'subtab-invoices',
        topitems: 'subtab-topitems',
        shifts: 'subtab-shifts',
        audit: 'subtab-audit',
        fixed: 'subtab-fixed-expenses'
      };
      Object.keys(tabBtnIds).forEach(p => {
        const panel = document.getElementById(`rep-panel-${p}`);
        const btn = document.getElementById(tabBtnIds[p]);
        if (panel) panel.classList.add('hidden');
        if (btn) btn.className = 'rep-subtab px-4 py-2 rounded-xl text-sm font-extrabold bg-slate-100 text-slate-700 hover:bg-slate-200 transition';
      });
      const activePanel = document.getElementById(`rep-panel-${name}`);
      const activeBtn = document.getElementById(tabBtnIds[name]);
      if (activePanel) activePanel.classList.remove('hidden');
      if (activeBtn) activeBtn.className = 'rep-subtab px-4 py-2 rounded-xl text-sm font-extrabold bg-slate-900 text-white transition';
      if (name === 'fixed') {
        const dateEl = document.getElementById('fixed-exp-date');
        if (dateEl && !dateEl.value) dateEl.value = getTodayDateInputValue();
      }
    }

    function addFixedExpense(event) {
      event.preventDefault();
      const category = (document.getElementById('fixed-exp-category')?.value || 'أخرى').trim();
      const title = (document.getElementById('fixed-exp-title')?.value || '').trim();
      const amount = Number(document.getElementById('fixed-exp-amount')?.value);
      const dateStr = (document.getElementById('fixed-exp-date')?.value || getTodayDateInputValue()).trim();
      const paymentMethod = (document.getElementById('fixed-exp-method')?.value || 'خزنة الإدارة').trim();
      const note = (document.getElementById('fixed-exp-note')?.value || '').trim();

      if (!title) {
        showToast('أدخل بيان المصروف الثابت', 'error');
        return;
      }
      if (!Number.isFinite(amount) || amount <= 0) {
        showToast('أدخل مبلغاً صحيحاً أكبر من 0', 'error');
        return;
      }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
        showToast('اختر تاريخاً صحيحاً', 'error');
        return;
      }

      const todayStr = getTodayDateInputValue();
      let timestamp;
      if (dateStr === todayStr) {
        timestamp = Date.now();
      } else {
        const [y, m, d] = dateStr.split('-').map(Number);
        timestamp = new Date(y, m - 1, d, 12, 0, 0, 0).getTime();
      }

      const record = normalizeFixedExpenseRecord({
        id: 'fexp_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        timestamp,
        dateStr,
        category,
        title,
        amount,
        paymentMethod,
        user: state.currentUser ? state.currentUser.name : 'الإدارة',
        note
      });

      if (!Array.isArray(state.fixedExpenses)) state.fixedExpenses = [];
      state.fixedExpenses.unshift(record);
      logAudit('إضافة مصروف ثابت', `${record.category} — ${record.title} (${formatEGP(record.amount)}) [${record.paymentMethod}]`);
      saveState();
      insertExpenseRow(record, { expenseType: 'fixed' });

      const titleEl = document.getElementById('fixed-exp-title');
      const amountEl = document.getElementById('fixed-exp-amount');
      const noteEl = document.getElementById('fixed-exp-note');
      if (titleEl) titleEl.value = '';
      if (amountEl) amountEl.value = '';
      if (noteEl) noteEl.value = '';

      renderAdminReports();
      showToast('تم تسجيل المصروف الثابت بنجاح');
    }

    function deleteFixedExpense(id) {
      if (!Array.isArray(state.fixedExpenses)) return;
      const target = state.fixedExpenses.find(e => e.id === id);
      if (!target) return;
      showConfirm(
        'حذف مصروف ثابت',
        `هل أنت متأكد من حذف المصروف الثابت "${target.title}" بقيمة ${formatEGP(target.amount)}؟`,
        () => {
          state.fixedExpenses = state.fixedExpenses.filter(e => e.id !== id);
          logAudit('حذف مصروف ثابت', `${target.category} — ${target.title} (${formatEGP(target.amount)})`);
          saveState();
          deleteExpenseRow(target.cloudId || target.id);
          renderAdminReports();
          showToast('تم حذف المصروف الثابت');
        }
      );
    }

    function setReportFilterPreset(preset) {
      state.reportFilterPreset = preset;
      if (preset !== 'custom') {
        state.reportDateFrom = '';
        state.reportDateTo = '';
        const fromEl = document.getElementById('rep-date-from');
        const toEl = document.getElementById('rep-date-to');
        if (fromEl) fromEl.value = '';
        if (toEl) toEl.value = '';
      }
      renderAdminReports();
    }

    function onReportCustomDateChange() {
      state.reportDateFrom = document.getElementById('rep-date-from').value || '';
      state.reportDateTo = document.getElementById('rep-date-to').value || '';
      state.reportFilterPreset = (state.reportDateFrom || state.reportDateTo) ? 'custom' : 'all';
      renderAdminReports();
    }

    function getReportDateBounds() {
      const preset = state.reportFilterPreset || 'all';
      const now = new Date();
      const y = now.getFullYear(), m = now.getMonth(), d = now.getDate();
      if (preset === 'today') {
        return {
          startTs: new Date(y, m, d, 0, 0, 0, 0).getTime(),
          endTs: new Date(y, m, d, 23, 59, 59, 999).getTime()
        };
      }
      if (preset === 'yesterday') {
        return {
          startTs: new Date(y, m, d - 1, 0, 0, 0, 0).getTime(),
          endTs: new Date(y, m, d - 1, 23, 59, 59, 999).getTime()
        };
      }
      if (preset === 'week') {
        const daysSinceSat = (now.getDay() + 1) % 7;
        return {
          startTs: new Date(y, m, d - daysSinceSat, 0, 0, 0, 0).getTime(),
          endTs: new Date(y, m, d - daysSinceSat + 6, 23, 59, 59, 999).getTime()
        };
      }
      if (preset === 'month') {
        return {
          startTs: new Date(y, m, 1, 0, 0, 0, 0).getTime(),
          endTs: new Date(y, m + 1, 0, 23, 59, 59, 999).getTime()
        };
      }
      if (preset === 'custom') {
        let startTs = null, endTs = null;
        if (state.reportDateFrom) {
          const [fy, fm, fd] = state.reportDateFrom.split('-').map(Number);
          startTs = new Date(fy, fm - 1, fd, 0, 0, 0, 0).getTime();
        }
        if (state.reportDateTo) {
          const [ty, tm, td] = state.reportDateTo.split('-').map(Number);
          endTs = new Date(ty, tm - 1, td, 23, 59, 59, 999).getTime();
        }
        return { startTs, endTs };
      }
      return { startTs: null, endTs: null };
    }

    function isWithinReportBounds(ts, bounds) {
      if (bounds.startTs !== null && ts < bounds.startTs) return false;
      if (bounds.endTs !== null && ts > bounds.endTs) return false;
      return true;
    }

    function getFilteredReportData() {
      const bounds = getReportDateBounds();
      const filteredOrders = state.completedOrders.filter(o => isWithinReportBounds(o.timestamp, bounds));
      const paidOrders = filteredOrders.filter(o => !o.voided && !o.isComp);
      const compOrders = filteredOrders.filter(o => !o.voided && o.isComp);
      const filteredShifts = state.closedShifts.filter(sh => isWithinReportBounds(sh.closedAt, bounds));
      const filteredActiveExpenses = state.currentShift
        ? state.currentShift.expenses.filter(e => isWithinReportBounds(e.timestamp, bounds))
        : [];
      const filteredAudit = state.auditLog.filter(log => isWithinReportBounds(log.timestamp, bounds));

      const totalSales = paidOrders.reduce((s, o) => s + (Number(o.total) || 0), 0);
      const paidCOGS = paidOrders.reduce((s, o) => s + (Number(o.totalCost) || 0), 0);
      const compCOGS = compOrders.reduce((s, o) => s + (Number(o.totalCost) || 0), 0);
      const compOriginalValue = compOrders.reduce((s, o) => s + (Number(o.compOriginalValue) || Number(o.subtotal) || 0), 0);

      let cash = 0, visa = 0, instapay = 0;
      paidOrders.forEach(o => {
        const bd = getOrderPaymentBreakdown(o);
        cash += bd.cash;
        visa += bd.visa;
        instapay += bd.instapay;
      });

      const closedExp = state.closedShifts.reduce((sum, sh) => {
        if (Array.isArray(sh.expenses)) {
          return sum + sh.expenses
            .filter(expense => isWithinReportBounds(Number(expense.timestamp) || 0, bounds))
            .reduce((shiftSum, expense) => shiftSum + (Number(expense.amount) || 0), 0);
        }
        return isWithinReportBounds(Number(sh.closedAt) || 0, bounds)
          ? sum + (Number(sh.totalExpenses) || 0)
          : sum;
      }, 0);
      const activeExp = filteredActiveExpenses.reduce((s, e) => s + (Number(e.amount) || 0), 0);
      const filteredSupplierTransactions = (Array.isArray(state.supplierTransactions) ? state.supplierTransactions : [])
        .filter(tx => tx && isWithinReportBounds(Number(tx.timestamp) || 0, bounds));
      const supplierPaymentsTotal = filteredSupplierTransactions.reduce((sum, tx) => {
        if (tx.type === 'purchase') return sum + (Number(tx.paidNow) || 0);
        if (tx.type === 'payment' || tx.type === 'advance') return sum + (Number(tx.amount) || 0);
        return sum;
      }, 0);
      const safeSupplierPayments = filteredSupplierTransactions.reduce((sum, tx) => {
        if (tx.paymentSource === 'shift_drawer') return sum;
        if (tx.type === 'purchase') return sum + (Number(tx.paidNow) || 0);
        if (tx.type === 'payment' || tx.type === 'advance') return sum + (Number(tx.amount) || 0);
        return sum;
      }, 0);
      const totalExp = closedExp + activeExp + safeSupplierPayments;
      const filteredFixedExpenses = (Array.isArray(state.fixedExpenses) ? state.fixedExpenses : [])
        .filter(e => isWithinReportBounds(e.timestamp, bounds))
        .sort((a, b) => (Number(b.timestamp) || 0) - (Number(a.timestamp) || 0));
      const fixedExpTotal = filteredFixedExpenses.reduce((s, e) => s + (Number(e.amount) || 0), 0);
      const netProfit = totalSales - paidCOGS - compCOGS - totalExp - fixedExpTotal;

      return {
        filteredOrders, paidOrders, compOrders, filteredShifts, filteredAudit, filteredFixedExpenses,
        filteredSupplierTransactions,
        totalSales, paidCOGS, compCOGS, compOriginalValue, cash, visa, instapay, totalExp,
        supplierPaymentsTotal, fixedExpTotal, netProfit
      };
    }

    function renderAdminReports() {
      const presets = ['today', 'yesterday', 'week', 'month', 'all'];
      presets.forEach(p => {
        const btn = document.getElementById(`rep-filter-${p}`);
        if (!btn) return;
        btn.className = state.reportFilterPreset === p
          ? 'rep-filter-btn px-3 py-1.5 rounded-xl text-xs font-extrabold bg-slate-900 text-white transition'
          : 'rep-filter-btn px-3 py-1.5 rounded-xl text-xs font-extrabold bg-slate-100 text-slate-700 hover:bg-slate-200 transition';
      });
      const fromEl = document.getElementById('rep-date-from');
      const toEl = document.getElementById('rep-date-to');
      if (fromEl && fromEl.value !== (state.reportDateFrom || '')) fromEl.value = state.reportDateFrom || '';
      if (toEl && toEl.value !== (state.reportDateTo || '')) toEl.value = state.reportDateTo || '';

      const data = getFilteredReportData();

      document.getElementById('rep-total-sales').textContent = formatEGP(data.totalSales);
      document.getElementById('rep-orders-count').textContent = `${data.paidOrders.length} فاتورة مكتملة`;
      document.getElementById('rep-net-profit').textContent = formatEGP(data.netProfit);
      document.getElementById('rep-cash').textContent = formatEGP(data.cash);
      document.getElementById('rep-visa').textContent = formatEGP(data.visa);
      document.getElementById('rep-instapay').textContent = formatEGP(data.instapay);
      document.getElementById('rep-expenses').textContent = formatEGP(data.totalExp);
      const supplierPaymentsEl = document.getElementById('rep-supplier-payments');
      if (supplierPaymentsEl) supplierPaymentsEl.textContent = formatEGP(data.supplierPaymentsTotal);
      const fixedExpEl = document.getElementById('rep-fixed-expenses');
      if (fixedExpEl) fixedExpEl.textContent = formatEGP(data.fixedExpTotal);
      document.getElementById('rep-comps-cost').textContent = formatEGP(data.compCOGS);
      document.getElementById('rep-comps-meta').textContent = `${data.compOrders.length} طلب (قيمة ${formatEGP(data.compOriginalValue)})`;
      const fixedDateInput = document.getElementById('fixed-exp-date');
      if (fixedDateInput && !fixedDateInput.value) fixedDateInput.value = getTodayDateInputValue();

      document.getElementById('rep-invoices-tbody').innerHTML = !data.filteredOrders.length
        ? `<tr><td colspan="8" class="py-8 text-center text-slate-400 font-bold">لا توجد فواتير في هذه الفترة</td></tr>`
        : data.filteredOrders.map(ord => `
          <tr class="${ord.voided ? 'bg-rose-50/50 text-slate-400' : ord.isComp ? 'bg-purple-50/40 hover:bg-purple-50' : 'hover:bg-slate-50'}">
            <td class="py-3 px-3 font-extrabold">#${ord.orderNo}</td>
            <td class="py-3 px-3 text-xs">${formatDateTime(ord.timestamp)}</td>
            <td class="py-3 px-3 font-bold">${ord.cashierName}</td>
            <td class="py-3 px-3">${ord.target}</td>
            <td class="py-3 px-3 font-bold">${ord.paymentMethod}</td>
            <td class="py-3 px-3 font-black text-amber-700">${formatEGP(ord.total)}</td>
            <td class="py-3 px-3">
              ${ord.voided
                ? `<span class="px-2 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-700">ملغاة (${ord.voidedBy})</span>`
                : ord.isComp
                  ? `<span class="px-2 py-0.5 rounded-full text-xs font-bold bg-purple-100 text-purple-800" title="${ord.compReason || ''}">ضيافة</span>`
                  : `<span class="px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700">مكتملة</span>`}
            </td>
            <td class="py-3 px-3 text-center flex items-center justify-center gap-1.5">
              <button onclick="reprintByOrderNo(${ord.orderNo})" class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-amber-100 text-xs font-bold">🖨️ طباعة</button>
              ${!ord.voided ? `<button onclick="requestVoidInvoice(${ord.orderNo})" class="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold">إلغاء</button>` : ''}
            </td>
          </tr>
        `).join('');

      const counts = {};
      data.paidOrders.forEach(o => o.items.forEach(it => {
        if (!counts[it.name]) counts[it.name] = { qty: 0, rev: 0 };
        counts[it.name].qty += it.qty;
        counts[it.name].rev += it.unitPrice * it.qty;
      }));
      const sorted = Object.entries(counts).sort((a, b) => b[1].qty - a[1].qty).slice(0, 10);
      document.getElementById('rep-topitems-list').innerHTML = !sorted.length
        ? `<p class="text-sm text-slate-400 font-bold text-center py-6">لا توجد مبيعات كافية في هذه الفترة</p>`
        : sorted.map(([name, itemData], idx) => `
          <div class="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div class="flex items-center gap-3">
              <span class="w-7 h-7 rounded-lg bg-amber-500 text-slate-950 font-black text-xs flex items-center justify-center">${idx + 1}</span>
              <span class="font-extrabold text-slate-900">${name}</span>
            </div>
            <div class="text-left">
              <span class="text-xs font-bold text-slate-500 ml-3">الكمية: ${itemData.qty}</span>
              <span class="font-black text-amber-700">${formatEGP(itemData.rev)}</span>
            </div>
          </div>
        `).join('');

      document.getElementById('rep-shifts-tbody').innerHTML = !data.filteredShifts.length
        ? `<tr><td colspan="6" class="py-8 text-center text-slate-400 font-bold">لا توجد ورديات مغلقة في هذه الفترة</td></tr>`
        : data.filteredShifts.map(sh => `
          <tr class="hover:bg-slate-50">
            <td class="py-3 px-3 font-extrabold">${sh.cashierName}</td>
            <td class="py-3 px-3 text-xs">${formatDateTime(sh.closedAt)}</td>
            <td class="py-3 px-3 font-bold">${formatEGP(sh.openingCash)}</td>
            <td class="py-3 px-3 font-bold">${formatEGP(sh.expectedCash)}</td>
            <td class="py-3 px-3 font-bold">${formatEGP(sh.actualCash)}</td>
            <td class="py-3 px-3 font-black ${sh.diff < 0 ? 'text-rose-600' : sh.diff > 0 ? 'text-blue-600' : 'text-emerald-600'}">
              ${sh.diff > 0 ? '+' : ''}${formatEGP(sh.diff)}
            </td>
          </tr>
        `).join('');

      document.getElementById('rep-audit-tbody').innerHTML = !data.filteredAudit.length
        ? `<tr><td colspan="4" class="py-8 text-center text-slate-400 font-bold">لا توجد سجلات مراقبة في هذه الفترة</td></tr>`
        : data.filteredAudit.map(log => `
          <tr class="hover:bg-slate-50">
            <td class="py-2.5 px-3 text-xs text-slate-500 whitespace-nowrap">${formatDateTime(log.timestamp)}</td>
            <td class="py-2.5 px-3 font-extrabold text-slate-900">${log.user}</td>
            <td class="py-2.5 px-3"><span class="px-2 py-0.5 rounded-lg bg-slate-100 text-slate-800 text-xs font-bold">${log.action}</span></td>
            <td class="py-2.5 px-3 text-xs font-medium text-slate-600">${log.details}</td>
          </tr>
        `).join('');

      const fixedBadge = document.getElementById('rep-fixed-summary-badge');
      if (fixedBadge) {
        fixedBadge.textContent = `${data.filteredFixedExpenses.length} بند • ${formatEGP(data.fixedExpTotal)}`;
      }
      const fixedTbody = document.getElementById('rep-fixed-tbody');
      if (fixedTbody) {
        fixedTbody.innerHTML = !data.filteredFixedExpenses.length
          ? `<tr><td colspan="8" class="py-8 text-center text-slate-400 font-bold">لا توجد مصروفات ثابتة مسجلة في هذه الفترة</td></tr>`
          : data.filteredFixedExpenses.map(exp => `
            <tr class="hover:bg-slate-50">
              <td class="py-2.5 px-3 text-xs font-bold text-slate-600 whitespace-nowrap">${escapeHtml(exp.dateStr || '')}</td>
              <td class="py-2.5 px-3"><span class="px-2 py-0.5 rounded-lg bg-orange-50 text-orange-800 border border-orange-200 text-xs font-extrabold">${escapeHtml(exp.category)}</span></td>
              <td class="py-2.5 px-3 font-extrabold text-slate-900">${escapeHtml(exp.title)}</td>
              <td class="py-2.5 px-3 text-xs font-bold text-slate-600">${escapeHtml(exp.paymentMethod)}</td>
              <td class="py-2.5 px-3 font-black text-orange-700 whitespace-nowrap">${formatEGP(exp.amount)}</td>
              <td class="py-2.5 px-3 text-xs font-bold text-slate-700">${escapeHtml(exp.user)}</td>
              <td class="py-2.5 px-3 text-xs text-slate-500">${escapeHtml(exp.note || '—')}</td>
              <td class="py-2.5 px-3 text-center">
                <button type="button" onclick="deleteFixedExpense('${escapeHtml(exp.id)}')" class="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold transition">🗑️ حذف</button>
              </td>
            </tr>
          `).join('');
      }
    }

    function exportReportsCSV() {
      const data = getFilteredReportData();
      const esc = (v) => {
        const str = v === null || v === undefined ? '' : String(v);
        return /[",\n\r]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
      };
      const rows = [];
      rows.push([
        'رقم الفاتورة', 'التاريخ والوقت', 'الكاشير', 'النوع', 'طريقة الدفع',
        'كاش', 'فيزا', 'إنستا باي', 'الإجمالي الفرعي', 'الخدمة', 'الخصم',
        'الإجمالي النهائي', 'التكلفة', 'الحالة', 'ملاحظات الضيافة'
      ]);

      data.filteredOrders.forEach(ord => {
        const bd = getOrderPaymentBreakdown(ord);
        const status = ord.voided
          ? `ملغاة (${ord.voidedBy || ''})`
          : ord.isComp
            ? 'ضيافة'
            : 'مكتملة';
        const compNotes = ord.isComp
          ? [ord.compReason, ord.compApprovedBy ? `موافقة: ${ord.compApprovedBy}` : ''].filter(Boolean).join(' - ')
          : '';
        rows.push([
          `#${ord.orderNo}`,
          formatDateTime(ord.timestamp),
          ord.cashierName || '',
          ord.target || '',
          ord.paymentMethod || '',
          bd.cash.toFixed(2),
          bd.visa.toFixed(2),
          bd.instapay.toFixed(2),
          (Number(ord.subtotal) || 0).toFixed(2),
          (Number(ord.service) || 0).toFixed(2),
          (Number(ord.discount) || 0).toFixed(2),
          (Number(ord.total) || 0).toFixed(2),
          (Number(ord.totalCost) || 0).toFixed(2),
          status,
          compNotes
        ]);
      });

      rows.push([]);
      rows.push(['مدفوعات الموردين', 'التاريخ', 'المورد', 'نوع الحركة', 'المبلغ', 'مصدر السداد', 'ملاحظات']);
      data.filteredSupplierTransactions.forEach(tx => {
        const amount = tx.type === 'purchase'
          ? (Number(tx.paidNow) || 0)
          : (tx.type === 'payment' || tx.type === 'advance' ? (Number(tx.amount) || 0) : 0);
        if (amount <= 0) return;
        const typeLabel = tx.type === 'purchase' ? 'مدفوعات موردين' : tx.type === 'advance' ? 'عربون / دفعة مقدمة' : 'سداد دفعة';
        rows.push([
          '',
          formatDateTime(tx.timestamp),
          tx.supplierName || '',
          typeLabel,
          amount.toFixed(2),
          tx.paymentSource === 'shift_drawer' ? 'درج الوردية' : 'الخزنة الرئيسية',
          tx.note || ''
        ]);
      });

      rows.push([]);
      rows.push(['إجمالي المبيعات', data.totalSales.toFixed(2)]);
      rows.push(['الكاش', data.cash.toFixed(2)]);
      rows.push(['الفيزا', data.visa.toFixed(2)]);
      rows.push(['إنستا باي', data.instapay.toFixed(2)]);
      rows.push(['تكلفة الضيافة', data.compCOGS.toFixed(2)]);
      rows.push(['المصروفات', data.totalExp.toFixed(2)]);
      rows.push(['مدفوعات الموردين (ضمن المصروفات)', data.supplierPaymentsTotal.toFixed(2)]);
      rows.push(['صافي الربح', data.netProfit.toFixed(2)]);

      const csvContent = '\uFEFF' + rows.map(r => r.map(esc).join(',')).join('\r\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const now = new Date();
      const yyyy = now.getFullYear();
      const mm = String(now.getMonth() + 1).padStart(2, '0');
      const dd = String(now.getDate()).padStart(2, '0');
      const a = document.createElement('a');
      a.href = url;
      a.download = `cafe-report-${yyyy}-${mm}-${dd}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('تم تصدير التقرير بنجاح');
    }

    function getReportRangeLabel() {
      const presetLabels = {
        today: 'اليوم',
        yesterday: 'أمس',
        week: 'هذا الأسبوع',
        month: 'هذا الشهر',
        all: 'الكل'
      };
      return (state.reportDateFrom || state.reportDateTo)
        ? `من ${state.reportDateFrom || 'البداية'} إلى ${state.reportDateTo || 'الآن'}`
        : (presetLabels[state.reportFilterPreset] || 'الكل');
    }

    function openExcelExportModal(source = 'reports') {
      const rangePill = document.getElementById('excel-export-range-pill');
      if (rangePill) {
        rangePill.textContent = `نطاق التقارير الزمنية: ${getReportRangeLabel()}`;
      }
      const isInventory = source === 'inventory';
      const defaults = {
        'excel-opt-invoices': !isInventory,
        'excel-opt-summary': !isInventory,
        'excel-opt-inventory-stock': isInventory,
        'excel-opt-inventory-logs': isInventory,
        'excel-opt-stocktakes': isInventory,
        'excel-opt-suppliers': true
      };
      Object.entries(defaults).forEach(([id, checked]) => {
        const el = document.getElementById(id);
        if (el) el.checked = checked;
      });
      openModal('modal-excel-export');
    }

    function toggleAllExcelExportSheets(checked) {
      [
        'excel-opt-invoices',
        'excel-opt-summary',
        'excel-opt-inventory-stock',
        'excel-opt-inventory-logs',
        'excel-opt-stocktakes',
        'excel-opt-suppliers'
      ].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.checked = Boolean(checked);
      });
    }

    const EXCELJS_CDN_URL = 'https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js';
    let excelJSLoadPromise = null;

    function ensureExcelJSLoaded() {
      if (typeof window.ExcelJS !== 'undefined') {
        return Promise.resolve(window.ExcelJS);
      }
      if (excelJSLoadPromise) {
        return excelJSLoadPromise;
      }

      excelJSLoadPromise = new Promise((resolve, reject) => {
        if (typeof navigator !== 'undefined' && navigator.onLine === false) {
          excelJSLoadPromise = null;
          reject(new Error('لا يوجد اتصال بالإنترنت. يرجى الاتصال بالإنترنت لتحميل مكتبة تصدير Excel.'));
          return;
        }

        const existingScript = document.querySelector('script[data-exceljs-loader="true"]');
        if (existingScript) {
          existingScript.remove();
        }

        const script = document.createElement('script');
        script.src = EXCELJS_CDN_URL;
        script.async = true;
        script.dataset.exceljsLoader = 'true';

        script.onload = () => {
          if (typeof window.ExcelJS !== 'undefined') {
            resolve(window.ExcelJS);
          } else {
            excelJSLoadPromise = null;
            script.remove();
            reject(new Error('تعذر تهيئة مكتبة تصدير Excel. يرجى المحاولة مرة أخرى.'));
          }
        };

        script.onerror = () => {
          excelJSLoadPromise = null;
          script.remove();
          reject(new Error('تعذر تحميل مكتبة تصدير Excel. يرجى التحقق من الاتصال بالإنترنت والمحاولة مرة أخرى.'));
        };

        document.head.appendChild(script);
      });

      return excelJSLoadPromise;
    }

    async function submitExcelExportModal() {
      const selectedSheets = {
        invoices: Boolean(document.getElementById('excel-opt-invoices')?.checked),
        summary: Boolean(document.getElementById('excel-opt-summary')?.checked),
        inventoryStock: Boolean(document.getElementById('excel-opt-inventory-stock')?.checked),
        inventoryLogs: Boolean(document.getElementById('excel-opt-inventory-logs')?.checked),
        stocktakes: Boolean(document.getElementById('excel-opt-stocktakes')?.checked),
        suppliers: Boolean(document.getElementById('excel-opt-suppliers')?.checked)
      };
      if (!Object.values(selectedSheets).some(Boolean)) {
        showToast('اختر شيت واحد على الأقل للتصدير', 'error');
        return;
      }
      await exportReportsExcel(selectedSheets);
    }

    async function exportReportsExcel(selectedSheets = null) {
      const sheets = (selectedSheets && typeof selectedSheets === 'object')
        ? selectedSheets
        : { invoices: true, summary: true };

      if (!Object.values(sheets).some(Boolean)) {
        showToast('اختر شيت واحد على الأقل للتصدير', 'error');
        return;
      }

      try {
        if (typeof window.ExcelJS === 'undefined') {
          showToast('جاري تحميل مكتبة تصدير Excel...', 'info');
        }
        await ensureExcelJSLoaded();
      } catch (loadErr) {
        console.error('ExcelJS lazy-load failed:', loadErr);
        showToast(loadErr.message || 'تعذر تحميل مكتبة تصدير Excel. تحقق من الاتصال بالإنترنت.', 'error');
        return;
      }

      try {
        const bounds = getReportDateBounds();
        const data = (sheets.invoices || sheets.summary) ? getFilteredReportData() : null;
        const rangeLabel = getReportRangeLabel();
        const cafeName = (state.settings && state.settings.cafeName) ? state.settings.cafeName : 'كافيه الأصالة';

        const wb = new ExcelJS.Workbook();
        wb.creator = cafeName;
        wb.created = new Date();

        const thinBorder = {
          top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
          left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
          bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
          right: { style: 'thin', color: { argb: 'FFCBD5E1' } }
        };

        let exportedSheetsCount = 0;

        // ==================== Sheet 1: سجل الفواتير ====================
        if (sheets.invoices) {
          exportedSheetsCount += 1;
          const ws1 = wb.addWorksheet('سجل الفواتير', {
            views: [{ rightToLeft: true, showGridLines: false, state: 'frozen', ySplit: 2 }]
          });

          ws1.mergeCells('A1:O1');
          const titleCell1 = ws1.getCell('A1');
          titleCell1.value = `${cafeName} — سجل الفواتير (${rangeLabel})`;
          titleCell1.font = { name: 'Cairo', size: 14, bold: true, color: { argb: 'FFFFFFFF' } };
          titleCell1.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F172A' } };
          titleCell1.alignment = { horizontal: 'center', vertical: 'middle' };
          ws1.getRow(1).height = 32;

          const headers1 = [
            'رقم الفاتورة', 'التاريخ والوقت', 'الكاشير', 'النوع', 'طريقة الدفع',
            'كاش', 'فيزا', 'إنستا باي', 'الإجمالي الفرعي', 'الخدمة', 'الخصم',
            'الإجمالي النهائي', 'التكلفة', 'الحالة', 'ملاحظات الضيافة'
          ];
          const headerRow1 = ws1.addRow(headers1);
          headerRow1.height = 26;
          headerRow1.eachCell(cell => {
            cell.font = { name: 'Cairo', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E293B' } };
            cell.alignment = { horizontal: 'center', vertical: 'middle' };
            cell.border = thinBorder;
          });

          data.filteredOrders.forEach((ord, idx) => {
            const bd = getOrderPaymentBreakdown(ord);
            const status = ord.voided
              ? `ملغاة (${ord.voidedBy || ''})`
              : ord.isComp
                ? 'ضيافة'
                : 'مكتملة';
            const compNotes = ord.isComp
              ? [ord.compReason, ord.compApprovedBy ? `موافقة: ${ord.compApprovedBy}` : ''].filter(Boolean).join(' - ')
              : '';

            const row = ws1.addRow([
              `#${ord.orderNo}`,
              formatDateTime(ord.timestamp),
              ord.cashierName || '',
              ord.target || '',
              ord.paymentMethod || '',
              Number(bd.cash) || 0,
              Number(bd.visa) || 0,
              Number(bd.instapay) || 0,
              Number(ord.subtotal) || 0,
              Number(ord.service) || 0,
              Number(ord.discount) || 0,
              Number(ord.total) || 0,
              Number(ord.totalCost) || 0,
              status,
              compNotes
            ]);
            row.height = 22;

            let fillArgb = idx % 2 === 1 ? 'FFF8FAFC' : 'FFFFFFFF';
            let fontArgb = 'FF0F172A';
            if (ord.voided) {
              fillArgb = 'FFFEE2E2';
              fontArgb = 'FF991B1B';
            } else if (ord.isComp) {
              fillArgb = 'FFF3E8FF';
              fontArgb = 'FF6B21A8';
            }

            row.eachCell({ includeEmpty: true }, (cell, colNumber) => {
              cell.font = { name: 'Cairo', size: 10, bold: colNumber === 1 || colNumber === 12, color: { argb: fontArgb } };
              cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: fillArgb } };
              cell.border = thinBorder;
              if (colNumber >= 6 && colNumber <= 13) {
                cell.numFmt = '#,##0.00';
                cell.alignment = { horizontal: 'center', vertical: 'middle' };
              } else {
                cell.alignment = { horizontal: colNumber === 15 ? 'right' : 'center', vertical: 'middle' };
              }
            });
          });

          [14, 22, 18, 16, 15, 13, 13, 13, 16, 12, 12, 16, 13, 18, 28].forEach((w, i) => {
            ws1.getColumn(i + 1).width = w;
          });
        }

        // ==================== Sheet 2: الملخص والأكثر مبيعاً ====================
        if (sheets.summary) {
          exportedSheetsCount += 1;
          const ws2 = wb.addWorksheet('الملخص والأكثر مبيعاً', {
            views: [{ rightToLeft: true, showGridLines: false }]
          });

          ws2.mergeCells('A1:D1');
          const titleCell2 = ws2.getCell('A1');
          titleCell2.value = `${cafeName} — الملخص المالي والأكثر مبيعاً (${rangeLabel})`;
          titleCell2.font = { name: 'Cairo', size: 14, bold: true, color: { argb: 'FFFFFFFF' } };
          titleCell2.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F172A' } };
          titleCell2.alignment = { horizontal: 'center', vertical: 'middle' };
          ws2.getRow(1).height = 32;

          // (a) Financial KPIs Summary Table
          ws2.mergeCells('A3:B3');
          ws2.mergeCells('C3:D3');
          ws2.getCell('A3').value = 'البند المالي';
          ws2.getCell('C3').value = 'القيمة (ج.م)';
          const kpiHeaderRow = ws2.getRow(3);
          kpiHeaderRow.height = 26;
          for (let c = 1; c <= 4; c++) {
            const cell = kpiHeaderRow.getCell(c);
            cell.font = { name: 'Cairo', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E293B' } };
            cell.alignment = { horizontal: 'center', vertical: 'middle' };
            cell.border = thinBorder;
          }

          const kpiRows = [
            [`إجمالي المبيعات (${data.paidOrders.length} فاتورة مكتملة)`, Number(data.totalSales) || 0, false],
            ['الكاش', Number(data.cash) || 0, false],
            ['الفيزا', Number(data.visa) || 0, false],
            ['إنستا باي', Number(data.instapay) || 0, false],
            ['تكلفة البضاعة المباعة', Number(data.paidCOGS) || 0, false],
            [`تكلفة الضيافة (${data.compOrders.length} طلب)`, Number(data.compCOGS) || 0, false],
            ['إجمالي المصروفات', Number(data.totalExp) || 0, false],
            ['مدفوعات الموردين (ضمن إجمالي المصروفات)', Number(data.supplierPaymentsTotal) || 0, false],
            ['المصروفات الثابتة', Number(data.fixedExpTotal) || 0, false],
            ['صافي الربح', Number(data.netProfit) || 0, true]
          ];

          kpiRows.forEach(([label, val, isNetProfit], idx) => {
            const rNum = 4 + idx;
            ws2.mergeCells(`A${rNum}:B${rNum}`);
            ws2.mergeCells(`C${rNum}:D${rNum}`);
            const row = ws2.getRow(rNum);
            row.height = isNetProfit ? 26 : 22;
            row.getCell(1).value = label;
            row.getCell(3).value = val;

            const fillArgb = isNetProfit ? 'FFDCFCE7' : (idx % 2 === 1 ? 'FFF8FAFC' : 'FFFFFFFF');
            const fontArgb = isNetProfit ? 'FF166534' : 'FF0F172A';

            for (let c = 1; c <= 4; c++) {
              const cell = row.getCell(c);
              cell.font = { name: 'Cairo', size: isNetProfit ? 12 : 10, bold: isNetProfit || c >= 3, color: { argb: fontArgb } };
              cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: fillArgb } };
              cell.border = thinBorder;
              if (c <= 2) {
                cell.alignment = { horizontal: 'right', vertical: 'middle' };
              } else {
                cell.numFmt = '#,##0.00';
                cell.alignment = { horizontal: 'center', vertical: 'middle' };
              }
            }
          });

          // (b) Top Selling Items Table
          const topStartRow = 4 + kpiRows.length + 2;
          ws2.mergeCells(`A${topStartRow}:D${topStartRow}`);
          const topTitleCell = ws2.getCell(`A${topStartRow}`);
          topTitleCell.value = 'الأصناف الأكثر مبيعاً';
          topTitleCell.font = { name: 'Cairo', size: 12, bold: true, color: { argb: 'FFFFFFFF' } };
          topTitleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F172A' } };
          topTitleCell.alignment = { horizontal: 'center', vertical: 'middle' };
          ws2.getRow(topStartRow).height = 28;

          const topHeaderRow = ws2.getRow(topStartRow + 1);
          topHeaderRow.values = ['الترتيب', 'الصنف', 'الكمية', 'الإيراد'];
          topHeaderRow.height = 25;
          for (let c = 1; c <= 4; c++) {
            const cell = topHeaderRow.getCell(c);
            cell.font = { name: 'Cairo', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E293B' } };
            cell.alignment = { horizontal: 'center', vertical: 'middle' };
            cell.border = thinBorder;
          }

          const counts = {};
          data.paidOrders.forEach(o => o.items.forEach(it => {
            if (!counts[it.name]) counts[it.name] = { qty: 0, rev: 0 };
            counts[it.name].qty += it.qty;
            counts[it.name].rev += it.unitPrice * it.qty;
          }));
          const sortedTop = Object.entries(counts).sort((a, b) => b[1].qty - a[1].qty).slice(0, 10);

          if (!sortedTop.length) {
            const emptyRowNum = topStartRow + 2;
            ws2.mergeCells(`A${emptyRowNum}:D${emptyRowNum}`);
            const emptyRow = ws2.getRow(emptyRowNum);
            emptyRow.height = 24;
            emptyRow.getCell(1).value = 'لا توجد مبيعات كافية في هذه الفترة';
            for (let c = 1; c <= 4; c++) {
              const cell = emptyRow.getCell(c);
              cell.font = { name: 'Cairo', size: 10, color: { argb: 'FF64748B' } };
              cell.alignment = { horizontal: 'center', vertical: 'middle' };
              cell.border = thinBorder;
            }
          } else {
            sortedTop.forEach(([name, itemData], idx) => {
              const rNum = topStartRow + 2 + idx;
              const row = ws2.getRow(rNum);
              row.values = [idx + 1, name, Number(itemData.qty) || 0, Number(itemData.rev) || 0];
              row.height = 22;
              const fillArgb = idx % 2 === 1 ? 'FFF8FAFC' : 'FFFFFFFF';
              for (let c = 1; c <= 4; c++) {
                const cell = row.getCell(c);
                cell.font = { name: 'Cairo', size: 10, bold: c === 1 || c === 4, color: { argb: 'FF0F172A' } };
                cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: fillArgb } };
                cell.border = thinBorder;
                if (c === 3) {
                  cell.numFmt = '#,##0';
                  cell.alignment = { horizontal: 'center', vertical: 'middle' };
                } else if (c === 4) {
                  cell.numFmt = '#,##0.00';
                  cell.alignment = { horizontal: 'center', vertical: 'middle' };
                } else {
                  cell.alignment = { horizontal: c === 2 ? 'right' : 'center', vertical: 'middle' };
                }
              }
            });
          }

          [12, 34, 16, 20].forEach((w, i) => {
            ws2.getColumn(i + 1).width = w;
          });
        }

        // ==================== Sheet 3: أرصدة المخزن ====================
        if (sheets.inventoryStock) {
          exportedSheetsCount += 1;
          const ws3 = wb.addWorksheet('أرصدة المخزن', {
            views: [{ rightToLeft: true, showGridLines: false, state: 'frozen', ySplit: 2 }]
          });

          ws3.mergeCells('A1:G1');
          const titleCell3 = ws3.getCell('A1');
          titleCell3.value = `${cafeName} — أرصدة المخزن الحالية`;
          titleCell3.font = { name: 'Cairo', size: 14, bold: true, color: { argb: 'FFFFFFFF' } };
          titleCell3.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F172A' } };
          titleCell3.alignment = { horizontal: 'center', vertical: 'middle' };
          ws3.getRow(1).height = 32;

          const headers3 = ['الخامة', 'الوحدة', 'الرصيد الحالي', 'حد التنبيه', 'آخر سعر وحدة', 'قيمة الرصيد (ج.م)', 'الحالة'];
          const headerRow3 = ws3.addRow(headers3);
          headerRow3.height = 26;
          headerRow3.eachCell(cell => {
            cell.font = { name: 'Cairo', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E293B' } };
            cell.alignment = { horizontal: 'center', vertical: 'middle' };
            cell.border = thinBorder;
          });

          const invItems = Array.isArray(state.inventory) ? state.inventory : [];
          let totalInvValue = 0;

          if (!invItems.length) {
            const emptyRow = ws3.addRow(['لا توجد خامات مسجلة في المخزن', '', '', '', '', '', '']);
            ws3.mergeCells(`A${emptyRow.number}:G${emptyRow.number}`);
            emptyRow.height = 24;
            for (let c = 1; c <= 7; c++) {
              const cell = emptyRow.getCell(c);
              cell.font = { name: 'Cairo', size: 10, color: { argb: 'FF64748B' } };
              cell.alignment = { horizontal: 'center', vertical: 'middle' };
              cell.border = thinBorder;
            }
          } else {
            invItems.forEach((item, idx) => {
              const stock = Number(item.stock) || 0;
              const minStock = Number(item.minStock) || 0;
              const unitCost = Number(item.unitCost) || 0;
              const stockVal = stock * unitCost;
              totalInvValue += stockVal;
              const isLow = stock <= minStock;
              const statusLabel = isLow ? 'قرب يخلص' : 'متوفر';

              const row = ws3.addRow([
                item.name || '',
                item.unit || '',
                stock,
                minStock,
                unitCost,
                stockVal,
                statusLabel
              ]);
              row.height = 22;

              const fillArgb = isLow ? 'FFFEE2E2' : (idx % 2 === 1 ? 'FFF8FAFC' : 'FFFFFFFF');
              const fontArgb = isLow ? 'FF991B1B' : 'FF0F172A';

              row.eachCell({ includeEmpty: true }, (cell, colNumber) => {
                cell.font = { name: 'Cairo', size: 10, bold: colNumber === 1 || colNumber === 6 || (isLow && colNumber === 7), color: { argb: fontArgb } };
                cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: fillArgb } };
                cell.border = thinBorder;
                if (colNumber === 3 || colNumber === 4) {
                  cell.numFmt = '#,##0.##';
                  cell.alignment = { horizontal: 'center', vertical: 'middle' };
                } else if (colNumber === 5) {
                  cell.numFmt = '#,##0.####';
                  cell.alignment = { horizontal: 'center', vertical: 'middle' };
                } else if (colNumber === 6) {
                  cell.numFmt = '#,##0.00';
                  cell.alignment = { horizontal: 'center', vertical: 'middle' };
                } else {
                  cell.alignment = { horizontal: colNumber === 1 ? 'right' : 'center', vertical: 'middle' };
                }
              });
            });
          }

          const totalRow3 = ws3.addRow(['إجمالي قيمة المخزون (ج.م)', '', '', '', '', totalInvValue, `${invItems.length} خامة`]);
          ws3.mergeCells(`A${totalRow3.number}:E${totalRow3.number}`);
          totalRow3.height = 26;
          for (let c = 1; c <= 7; c++) {
            const cell = totalRow3.getCell(c);
            cell.font = { name: 'Cairo', size: 11, bold: true, color: { argb: 'FF0F172A' } };
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE2E8F0' } };
            cell.border = thinBorder;
            if (c === 6) {
              cell.numFmt = '#,##0.00';
              cell.alignment = { horizontal: 'center', vertical: 'middle' };
            } else {
              cell.alignment = { horizontal: c <= 5 ? 'right' : 'center', vertical: 'middle' };
            }
          }

          [28, 12, 16, 15, 16, 20, 16].forEach((w, i) => {
            ws3.getColumn(i + 1).width = w;
          });
        }

        // ==================== Sheet 4: حركات المخزن والهالك ====================
        if (sheets.inventoryLogs) {
          exportedSheetsCount += 1;
          const ws4 = wb.addWorksheet('حركات المخزن والهالك', {
            views: [{ rightToLeft: true, showGridLines: false, state: 'frozen', ySplit: 2 }]
          });

          ws4.mergeCells('A1:J1');
          const titleCell4 = ws4.getCell('A1');
          titleCell4.value = `${cafeName} — حركات المخزن والهالك (${rangeLabel})`;
          titleCell4.font = { name: 'Cairo', size: 14, bold: true, color: { argb: 'FFFFFFFF' } };
          titleCell4.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F172A' } };
          titleCell4.alignment = { horizontal: 'center', vertical: 'middle' };
          ws4.getRow(1).height = 32;

          const headers4 = [
            'التاريخ والوقت', 'الخامة', 'النوع', 'التغير في الكمية', 'الوحدة',
            'الرصيد بعد الحركة', 'سعر الوحدة', 'القيمة (ج.م)', 'المسؤول', 'ملاحظات'
          ];
          const headerRow4 = ws4.addRow(headers4);
          headerRow4.height = 26;
          headerRow4.eachCell(cell => {
            cell.font = { name: 'Cairo', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E293B' } };
            cell.alignment = { horizontal: 'center', vertical: 'middle' };
            cell.border = thinBorder;
          });

          const rawLogs = Array.isArray(state.inventoryLogs) ? state.inventoryLogs : [];
          const filteredLogs = rawLogs.filter(l => l && isWithinReportBounds(l.timestamp, bounds));
          const logTypeLabels = {
            purchase: 'توريد',
            waste: 'هالك',
            adjust: 'جرد',
            sale: 'استهلاك بيع'
          };

          let totalPurchasesVal = 0;
          let totalWasteVal = 0;

          if (!filteredLogs.length) {
            const emptyRow = ws4.addRow(['لا توجد حركات مخزون في هذه الفترة', '', '', '', '', '', '', '', '', '']);
            ws4.mergeCells(`A${emptyRow.number}:J${emptyRow.number}`);
            emptyRow.height = 24;
            for (let c = 1; c <= 10; c++) {
              const cell = emptyRow.getCell(c);
              cell.font = { name: 'Cairo', size: 10, color: { argb: 'FF64748B' } };
              cell.alignment = { horizontal: 'center', vertical: 'middle' };
              cell.border = thinBorder;
            }
          } else {
            filteredLogs.forEach((l, idx) => {
              const qtyDelta = Number(l.qtyDelta) || 0;
              const newStock = Number(l.newStock) || 0;
              const unitCost = Number(l.unitCost) || 0;
              const totalVal = Number(l.totalValue) || 0;
              if (l.type === 'purchase') totalPurchasesVal += Math.abs(totalVal);
              if (l.type === 'waste') totalWasteVal += Math.abs(totalVal);

              const row = ws4.addRow([
                formatDateTime(l.timestamp),
                l.itemName || '',
                logTypeLabels[l.type] || l.type || '',
                qtyDelta,
                l.unit || '',
                newStock,
                unitCost,
                totalVal,
                l.user || 'النظام',
                l.note || ''
              ]);
              row.height = 22;

              let fillArgb = idx % 2 === 1 ? 'FFF8FAFC' : 'FFFFFFFF';
              let fontArgb = 'FF0F172A';
              if (l.type === 'waste') {
                fillArgb = 'FFFEE2E2';
                fontArgb = 'FF991B1B';
              } else if (l.type === 'purchase') {
                fillArgb = 'FFECFDF5';
                fontArgb = 'FF065F46';
              }

              row.eachCell({ includeEmpty: true }, (cell, colNumber) => {
                cell.font = { name: 'Cairo', size: 10, bold: colNumber === 2 || colNumber === 3 || colNumber === 8, color: { argb: fontArgb } };
                cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: fillArgb } };
                cell.border = thinBorder;
                if (colNumber === 4) {
                  cell.numFmt = '+#,##0.##;-#,##0.##;0';
                  cell.alignment = { horizontal: 'center', vertical: 'middle' };
                } else if (colNumber === 6) {
                  cell.numFmt = '#,##0.##';
                  cell.alignment = { horizontal: 'center', vertical: 'middle' };
                } else if (colNumber === 7) {
                  cell.numFmt = '#,##0.####';
                  cell.alignment = { horizontal: 'center', vertical: 'middle' };
                } else if (colNumber === 8) {
                  cell.numFmt = '#,##0.00';
                  cell.alignment = { horizontal: 'center', vertical: 'middle' };
                } else {
                  cell.alignment = { horizontal: (colNumber === 2 || colNumber === 10) ? 'right' : 'center', vertical: 'middle' };
                }
              });
            });
          }

          // Summary block below table
          ws4.addRow([]);
          const sumHeader4 = ws4.addRow(['ملخص الفترة', '', '', 'القيمة (ج.م)']);
          ws4.mergeCells(`A${sumHeader4.number}:C${sumHeader4.number}`);
          ws4.mergeCells(`D${sumHeader4.number}:E${sumHeader4.number}`);
          sumHeader4.height = 25;
          for (let c = 1; c <= 5; c++) {
            const cell = sumHeader4.getCell(c);
            cell.font = { name: 'Cairo', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E293B' } };
            cell.alignment = { horizontal: 'center', vertical: 'middle' };
            cell.border = thinBorder;
          }

          const invSummaryRows = [
            ['إجمالي قيمة التوريدات خلال الفترة', totalPurchasesVal, 'FFECFDF5', 'FF065F46'],
            ['إجمالي قيمة الهالك خلال الفترة', totalWasteVal, 'FFFEE2E2', 'FF991B1B']
          ];
          invSummaryRows.forEach(([label, val, fillArgb, fontArgb]) => {
            const sRow = ws4.addRow([label, '', '', val]);
            ws4.mergeCells(`A${sRow.number}:C${sRow.number}`);
            ws4.mergeCells(`D${sRow.number}:E${sRow.number}`);
            sRow.height = 24;
            for (let c = 1; c <= 5; c++) {
              const cell = sRow.getCell(c);
              cell.font = { name: 'Cairo', size: 10, bold: true, color: { argb: fontArgb } };
              cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: fillArgb } };
              cell.border = thinBorder;
              if (c >= 4) {
                cell.numFmt = '#,##0.00';
                cell.alignment = { horizontal: 'center', vertical: 'middle' };
              } else {
                cell.alignment = { horizontal: 'right', vertical: 'middle' };
              }
            }
          });

          [22, 24, 15, 16, 11, 18, 15, 16, 16, 32].forEach((w, i) => {
            ws4.getColumn(i + 1).width = w;
          });
        }

        // ==================== Sheet 5: الجرد والعجز والزيادة ====================
        if (sheets.stocktakes) {
          exportedSheetsCount += 1;
          const ws5 = wb.addWorksheet('الجرد والعجز والزيادة', {
            views: [{ rightToLeft: true, showGridLines: false, state: 'frozen', ySplit: 2 }]
          });

          ws5.mergeCells('A1:I1');
          const titleCell5 = ws5.getCell('A1');
          titleCell5.value = `${cafeName} — سجل الجرد الدوري والفروقات (${rangeLabel})`;
          titleCell5.font = { name: 'Cairo', size: 14, bold: true, color: { argb: 'FFFFFFFF' } };
          titleCell5.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F172A' } };
          titleCell5.alignment = { horizontal: 'center', vertical: 'middle' };
          ws5.getRow(1).height = 32;

          const headers5 = [
            'التاريخ والوقت', 'المسؤول', 'الخامة', 'الرصيد الدفتري',
            'الرصيد الفعلي', 'الفرق', 'الوحدة', 'قيمة الفرق (ج.م)', 'ملاحظة الجرد'
          ];
          const headerRow5 = ws5.addRow(headers5);
          headerRow5.height = 26;
          headerRow5.eachCell(cell => {
            cell.font = { name: 'Cairo', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E293B' } };
            cell.alignment = { horizontal: 'center', vertical: 'middle' };
            cell.border = thinBorder;
          });

          const rawStocktakes = Array.isArray(state.stocktakeHistory) ? state.stocktakeHistory : [];
          const filteredStocktakes = rawStocktakes.filter(st => st && isWithinReportBounds(st.timestamp, bounds));
          const flatStocktakeRows = [];
          filteredStocktakes.forEach(rec => {
            const items = Array.isArray(rec.items) ? rec.items : [];
            items.forEach(it => {
              flatStocktakeRows.push({
                timestamp: rec.timestamp,
                user: rec.user || 'النظام',
                itemName: it.itemName || '',
                expectedStock: Number(it.expectedStock) || 0,
                actualStock: Number(it.actualStock) || 0,
                diffQty: Number(it.diffQty) || 0,
                unit: it.unit || '',
                diffValue: Number(it.diffValue) || 0,
                note: rec.note || ''
              });
            });
          });

          let netVarianceTotal = 0;

          if (!flatStocktakeRows.length) {
            const emptyRow = ws5.addRow(['لا توجد عمليات جرد في هذه الفترة', '', '', '', '', '', '', '', '']);
            ws5.mergeCells(`A${emptyRow.number}:I${emptyRow.number}`);
            emptyRow.height = 24;
            for (let c = 1; c <= 9; c++) {
              const cell = emptyRow.getCell(c);
              cell.font = { name: 'Cairo', size: 10, color: { argb: 'FF64748B' } };
              cell.alignment = { horizontal: 'center', vertical: 'middle' };
              cell.border = thinBorder;
            }
          } else {
            flatStocktakeRows.forEach((r, idx) => {
              netVarianceTotal += r.diffValue;
              const row = ws5.addRow([
                formatDateTime(r.timestamp),
                r.user,
                r.itemName,
                r.expectedStock,
                r.actualStock,
                r.diffQty,
                r.unit,
                r.diffValue,
                r.note
              ]);
              row.height = 22;

              let fillArgb = idx % 2 === 1 ? 'FFF8FAFC' : 'FFFFFFFF';
              let fontArgb = 'FF0F172A';
              if (r.diffQty < 0 || r.diffValue < 0) {
                fillArgb = 'FFFEE2E2';
                fontArgb = 'FF991B1B';
              } else if (r.diffQty > 0 || r.diffValue > 0) {
                fillArgb = 'FFDCFCE7';
                fontArgb = 'FF166534';
              }

              row.eachCell({ includeEmpty: true }, (cell, colNumber) => {
                cell.font = { name: 'Cairo', size: 10, bold: colNumber === 3 || colNumber === 6 || colNumber === 8, color: { argb: fontArgb } };
                cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: fillArgb } };
                cell.border = thinBorder;
                if (colNumber === 4 || colNumber === 5) {
                  cell.numFmt = '#,##0.##';
                  cell.alignment = { horizontal: 'center', vertical: 'middle' };
                } else if (colNumber === 6) {
                  cell.numFmt = '+#,##0.##;-#,##0.##;0';
                  cell.alignment = { horizontal: 'center', vertical: 'middle' };
                } else if (colNumber === 8) {
                  cell.numFmt = '+#,##0.00;-#,##0.00;0.00';
                  cell.alignment = { horizontal: 'center', vertical: 'middle' };
                } else {
                  cell.alignment = { horizontal: (colNumber === 3 || colNumber === 9) ? 'right' : 'center', vertical: 'middle' };
                }
              });
            });
          }

          const totalRow5 = ws5.addRow(['صافي قيمة فروقات الجرد (ج.م)', '', '', '', '', '', '', netVarianceTotal, `${flatStocktakeRows.length} سطر`]);
          ws5.mergeCells(`A${totalRow5.number}:G${totalRow5.number}`);
          totalRow5.height = 26;
          const netFill5 = netVarianceTotal < 0 ? 'FFFEE2E2' : netVarianceTotal > 0 ? 'FFDCFCE7' : 'FFE2E8F0';
          const netFont5 = netVarianceTotal < 0 ? 'FF991B1B' : netVarianceTotal > 0 ? 'FF166534' : 'FF0F172A';
          for (let c = 1; c <= 9; c++) {
            const cell = totalRow5.getCell(c);
            cell.font = { name: 'Cairo', size: 11, bold: true, color: { argb: netFont5 } };
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: netFill5 } };
            cell.border = thinBorder;
            if (c === 8) {
              cell.numFmt = '+#,##0.00;-#,##0.00;0.00';
              cell.alignment = { horizontal: 'center', vertical: 'middle' };
            } else {
              cell.alignment = { horizontal: c <= 7 ? 'right' : 'center', vertical: 'middle' };
            }
          }

          [22, 18, 24, 15, 15, 14, 11, 18, 28].forEach((w, i) => {
            ws5.getColumn(i + 1).width = w;
          });
        }

        // ==================== Sheet 6: الموردين والمديونيات ====================
        if (sheets.suppliers) {
          exportedSheetsCount += 1;
          const ws6 = wb.addWorksheet('الموردين والمديونيات', {
            views: [{ rightToLeft: true, showGridLines: false, state: 'frozen', ySplit: 2 }]
          });

          ws6.mergeCells('A1:H1');
          const titleCell6 = ws6.getCell('A1');
          titleCell6.value = `${cafeName} — الموردين والمديونيات (${rangeLabel})`;
          titleCell6.font = { name: 'Cairo', size: 14, bold: true, color: { argb: 'FFFFFFFF' } };
          titleCell6.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F172A' } };
          titleCell6.alignment = { horizontal: 'center', vertical: 'middle' };
          ws6.getRow(1).height = 32;

          // Top Table: Suppliers Summary
          const supHeaders = ['المورد', 'التليفون', 'التخصص', 'إجمالي المشتريات', 'إجمالي المدفوع', 'المديونية المستحقة', 'الحالة'];
          const supHeaderRow = ws6.addRow(supHeaders);
          supHeaderRow.height = 26;
          for (let c = 1; c <= 7; c++) {
            const cell = supHeaderRow.getCell(c);
            cell.font = { name: 'Cairo', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E293B' } };
            cell.alignment = { horizontal: 'center', vertical: 'middle' };
            cell.border = thinBorder;
          }

          const suppliersList = Array.isArray(state.suppliers) ? state.suppliers : [];
          let sumSupPurchases = 0;
          let sumSupPaid = 0;
          let sumSupBalance = 0;

          if (!suppliersList.length) {
            const emptySupRow = ws6.addRow(['لا يوجد موردين مسجلين بعد', '', '', '', '', '', '']);
            ws6.mergeCells(`A${emptySupRow.number}:G${emptySupRow.number}`);
            emptySupRow.height = 24;
            for (let c = 1; c <= 7; c++) {
              const cell = emptySupRow.getCell(c);
              cell.font = { name: 'Cairo', size: 10, color: { argb: 'FF64748B' } };
              cell.alignment = { horizontal: 'center', vertical: 'middle' };
              cell.border = thinBorder;
            }
          } else {
            suppliersList.forEach((s, idx) => {
              const st = getSupplierStats(s.id);
              const totalPurchases = Number(st.totalPurchases) || 0;
              const totalPaid = Number(st.totalPaid) || 0;
              const balance = Number(st.balance) || 0;
              sumSupPurchases += totalPurchases;
              sumSupPaid += totalPaid;
              sumSupBalance += balance;

              const hasDebt = balance > 0.01;
              const statusLabel = hasDebt ? 'مديونية مستحقة' : balance < -0.01 ? 'رصيد دائن' : 'خالص';

              const row = ws6.addRow([
                s.name || '',
                s.phone || '—',
                s.category || '—',
                totalPurchases,
                totalPaid,
                balance,
                statusLabel
              ]);
              row.height = 22;

              const fillArgb = hasDebt ? 'FFFEE2E2' : (idx % 2 === 1 ? 'FFF8FAFC' : 'FFFFFFFF');
              const fontArgb = hasDebt ? 'FF991B1B' : 'FF0F172A';

              for (let c = 1; c <= 7; c++) {
                const cell = row.getCell(c);
                cell.font = { name: 'Cairo', size: 10, bold: c === 1 || c === 6 || (hasDebt && c === 7), color: { argb: fontArgb } };
                cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: fillArgb } };
                cell.border = thinBorder;
                if (c >= 4 && c <= 6) {
                  cell.numFmt = '#,##0.00';
                  cell.alignment = { horizontal: 'center', vertical: 'middle' };
                } else {
                  cell.alignment = { horizontal: c === 1 ? 'right' : 'center', vertical: 'middle' };
                }
              }
            });
          }

          const supTotalRow = ws6.addRow(['الإجمالي', '', `${suppliersList.length} مورد`, sumSupPurchases, sumSupPaid, sumSupBalance, '']);
          ws6.mergeCells(`A${supTotalRow.number}:B${supTotalRow.number}`);
          supTotalRow.height = 26;
          for (let c = 1; c <= 7; c++) {
            const cell = supTotalRow.getCell(c);
            cell.font = { name: 'Cairo', size: 11, bold: true, color: { argb: 'FF0F172A' } };
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE2E8F0' } };
            cell.border = thinBorder;
            if (c >= 4 && c <= 6) {
              cell.numFmt = '#,##0.00';
              cell.alignment = { horizontal: 'center', vertical: 'middle' };
            } else {
              cell.alignment = { horizontal: c <= 2 ? 'right' : 'center', vertical: 'middle' };
            }
          }

          // 2 blank rows before Second Table: Supplier Transactions
          ws6.addRow([]);
          ws6.addRow([]);

          const txTitleRow = ws6.addRow([`سجل معاملات الموردين (${rangeLabel})`]);
          ws6.mergeCells(`A${txTitleRow.number}:H${txTitleRow.number}`);
          txTitleRow.height = 28;
          const txTitleCell = txTitleRow.getCell(1);
          txTitleCell.font = { name: 'Cairo', size: 12, bold: true, color: { argb: 'FFFFFFFF' } };
          txTitleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F172A' } };
          txTitleCell.alignment = { horizontal: 'center', vertical: 'middle' };

          const txHeaders = ['التاريخ والوقت', 'المورد', 'النوع', 'قيمة الفاتورة / الخصم', 'المدفوع نقداً', 'طريقة الدفع / المصدر', 'المسؤول', 'ملاحظات'];
          const txHeaderRow = ws6.addRow(txHeaders);
          txHeaderRow.height = 25;
          for (let c = 1; c <= 8; c++) {
            const cell = txHeaderRow.getCell(c);
            cell.font = { name: 'Cairo', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E293B' } };
            cell.alignment = { horizontal: 'center', vertical: 'middle' };
            cell.border = thinBorder;
          }

          const rawSupTxs = Array.isArray(state.supplierTransactions) ? state.supplierTransactions : [];
          const filteredSupTxs = rawSupTxs.filter(tx => tx && isWithinReportBounds(tx.timestamp, bounds));

          if (!filteredSupTxs.length) {
            const emptyTxRow = ws6.addRow(['لا توجد معاملات موردين في هذه الفترة', '', '', '', '', '', '', '']);
            ws6.mergeCells(`A${emptyTxRow.number}:H${emptyTxRow.number}`);
            emptyTxRow.height = 24;
            for (let c = 1; c <= 8; c++) {
              const cell = emptyTxRow.getCell(c);
              cell.font = { name: 'Cairo', size: 10, color: { argb: 'FF64748B' } };
              cell.alignment = { horizontal: 'center', vertical: 'middle' };
              cell.border = thinBorder;
            }
          } else {
            filteredSupTxs.forEach((tx, idx) => {
              const isPurchase = tx.type === 'purchase';
              const isDeduction = tx.type === 'deduction';
              const isCashOutflow = !isPurchase && !isDeduction;
              const typeLabel = isPurchase
                ? 'فاتورة شراء'
                : tx.type === 'advance'
                  ? 'عربون / دفعة مقدمة'
                  : isDeduction
                    ? 'خصم / مرتجع تالف'
                    : 'سداد دفعة من الحساب';
              const invoiceTotal = isPurchase || isDeduction ? (Number(tx.amount) || 0) : 0;
              const paidVal = isPurchase
                ? (Number(tx.paidNow) || 0)
                : (isCashOutflow ? (Number(tx.amount) || 0) : 0);
              const paymentSource = tx.paymentSource === 'shift_drawer' ? 'درج الوردية' : 'الخزنة الرئيسية';
              const paymentMethod = [tx.paymentMethod || '—', paidVal > 0 ? paymentSource : ''].filter(Boolean).join(' — ');

              const row = ws6.addRow([
                formatDateTime(tx.timestamp),
                tx.supplierName || '',
                typeLabel,
                invoiceTotal,
                paidVal,
                paymentMethod,
                tx.user || 'النظام',
                tx.note || ''
              ]);
              row.height = 22;

              const fillArgb = isCashOutflow ? 'FFECFDF5' : isDeduction ? 'FFFEF2F2' : (idx % 2 === 1 ? 'FFF8FAFC' : 'FFFFFFFF');
              const fontArgb = isCashOutflow ? 'FF065F46' : isDeduction ? 'FF991B1B' : 'FF0F172A';

              for (let c = 1; c <= 8; c++) {
                const cell = row.getCell(c);
                cell.font = { name: 'Cairo', size: 10, bold: c === 2 || c === 3 || c === 5, color: { argb: fontArgb } };
                cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: fillArgb } };
                cell.border = thinBorder;
                if (c === 4 || c === 5) {
                  cell.numFmt = '#,##0.00';
                  cell.alignment = { horizontal: 'center', vertical: 'middle' };
                } else {
                  cell.alignment = { horizontal: (c === 2 || c === 8) ? 'right' : 'center', vertical: 'middle' };
                }
              }
            });
          }

          [24, 20, 16, 18, 18, 18, 16, 30].forEach((w, i) => {
            ws6.getColumn(i + 1).width = w;
          });
        }

        const buffer = await wb.xlsx.writeBuffer();
        const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        const url = URL.createObjectURL(blob);
        const now = new Date();
        const yyyy = now.getFullYear();
        const mm = String(now.getMonth() + 1).padStart(2, '0');
        const dd = String(now.getDate()).padStart(2, '0');
        const a = document.createElement('a');
        a.href = url;
        a.download = `cafe-report-${yyyy}-${mm}-${dd}.xlsx`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        closeModal('modal-excel-export');
        const sheetsLabel = exportedSheetsCount === 1 ? 'شيت واحد' : exportedSheetsCount === 2 ? 'شيتين' : `${exportedSheetsCount} شيتات`;
        showToast(`تم تصدير تقرير Excel (.xlsx) بنجاح (${sheetsLabel})`);
      } catch (err) {
        console.error('Excel export failed, falling back to CSV:', err);
        exportReportsCSV();
      }
    }
