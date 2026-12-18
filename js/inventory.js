    // ==================== INVENTORY & RAW MATERIALS (PHASE 1) ====================
    function formatInvQty(val) {
      const num = Number(val || 0);
      return Number.isInteger(num) ? String(num) : String(Number(num.toFixed(3)));
    }

    function formatInvUnitCost(val) {
      return `${Number(val || 0).toFixed(4)} ج.م`;
    }

    function updateInventoryLowStockBadge() {
      const badge = document.getElementById('inventory-low-stock-badge');
      if (!badge) return;
      const items = Array.isArray(state.inventory) ? state.inventory : [];
      const lowCount = items.filter(i => Number(i.stock) <= Number(i.minStock)).length;
      badge.textContent = lowCount;
      badge.classList.toggle('hidden', lowCount === 0);
    }

    function renderInventory() {
      const items = Array.isArray(state.inventory) ? state.inventory : [];
      const logs = Array.isArray(state.inventoryLogs) ? state.inventoryLogs : [];

      const totalCount = items.length;
      const lowCount = items.filter(i => Number(i.stock) <= Number(i.minStock)).length;
      const totalValue = items.reduce((sum, i) => sum + Math.max(0, Number(i.stock) || 0) * (Number(i.unitCost) || 0), 0);
      const totalWaste = logs
        .filter(l => l.type === 'waste')
        .reduce((sum, l) => sum + Math.abs(Number(l.totalValue) || 0), 0);

      const countBadge = document.getElementById('inv-count-badge');
      if (countBadge) countBadge.textContent = `${totalCount} خامة`;

      const kpiTotal = document.getElementById('inv-kpi-total');
      if (kpiTotal) kpiTotal.textContent = totalCount;

      const kpiLow = document.getElementById('inv-kpi-low');
      const kpiLowCard = document.getElementById('inv-kpi-low-card');
      const kpiLowLabel = document.getElementById('inv-kpi-low-label');
      if (kpiLow) {
        kpiLow.textContent = lowCount;
        kpiLow.className = lowCount > 0 ? 'text-2xl font-black text-rose-600' : 'text-2xl font-black text-slate-900';
      }
      if (kpiLowCard) {
        kpiLowCard.className = lowCount > 0
          ? 'bg-rose-50 p-4 rounded-2xl border border-rose-300 shadow-sm transition'
          : 'bg-white p-4 rounded-2xl border border-slate-200 shadow-sm transition';
      }
      if (kpiLowLabel) {
        kpiLowLabel.className = lowCount > 0 ? 'text-xs font-bold text-rose-700 mb-1' : 'text-xs font-bold text-slate-500 mb-1';
      }

      const kpiValue = document.getElementById('inv-kpi-value');
      if (kpiValue) kpiValue.textContent = formatEGP(totalValue);

      const kpiWaste = document.getElementById('inv-kpi-waste');
      if (kpiWaste) kpiWaste.textContent = formatEGP(totalWaste);

      updateInventoryLowStockBadge();

      const tbody = document.getElementById('inv-items-tbody');
      if (tbody) {
        if (!items.length) {
          tbody.innerHTML = `
            <tr>
              <td colspan="7" class="py-8 text-center text-slate-400 font-bold">
                لا توجد خامات مسجلة بعد. أضف أول خامة من النموذج أعلاه.
              </td>
            </tr>
          `;
        } else {
          tbody.innerHTML = items.map(item => {
            const stock = Number(item.stock) || 0;
            const minStock = Number(item.minStock) || 0;
            const unitCost = Number(item.unitCost) || 0;
            const isLow = stock <= minStock;
            const rowVal = Math.max(0, stock) * unitCost;
            const safeId = escapeHtml(String(item.id));
            return `
              <tr class="${isLow ? 'bg-rose-50/40' : 'hover:bg-slate-50/70'} transition">
                <td class="py-3 px-3 font-extrabold text-slate-900">${escapeHtml(item.name)}</td>
                <td class="py-3 px-3 font-black ${isLow ? 'text-rose-600' : 'text-slate-800'}">
                  ${formatInvQty(stock)} <span class="text-xs font-bold text-slate-500">${escapeHtml(item.unit)}</span>
                </td>
                <td class="py-3 px-3 font-bold text-slate-600">
                  ${formatInvQty(minStock)} <span class="text-xs text-slate-400">${escapeHtml(item.unit)}</span>
                </td>
                <td class="py-3 px-3 font-bold text-slate-700">${formatInvUnitCost(unitCost)}</td>
                <td class="py-3 px-3 font-extrabold text-emerald-700">${formatEGP(rowVal)}</td>
                <td class="py-3 px-3">
                  ${isLow
                    ? '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-rose-100 text-rose-700">قرب يخلص</span>'
                    : '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-700">متوفر</span>'
                  }
                </td>
                <td class="py-3 px-3">
                  <div class="flex flex-wrap items-center justify-center gap-1.5">
                    <button type="button" onclick="openInvMoveModal('${safeId}', 'purchase')" class="px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-extrabold transition">
                      ➕ توريد
                    </button>
                    <button type="button" onclick="openInvMoveModal('${safeId}', 'waste')" class="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-extrabold transition">
                      🗑️ هالك
                    </button>
                    <button type="button" onclick="openInvMoveModal('${safeId}', 'adjust')" class="px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-extrabold transition">
                      ⚖️ جرد
                    </button>
                    <button type="button" onclick="openEditInventoryModal('${safeId}')" title="تعديل" class="px-2 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition">
                      ✏️
                    </button>
                    <button type="button" onclick="deleteInventoryItem('${safeId}')" title="حذف" class="px-2 py-1.5 rounded-lg bg-slate-100 hover:bg-rose-100 text-rose-600 text-xs font-bold transition">
                      ✕
                    </button>
                  </div>
                </td>
              </tr>
            `;
          }).join('');
        }
      }

      const itemFilter = document.getElementById('inv-log-item-filter');
      if (itemFilter) {
        const prevVal = itemFilter.value || 'all';
        const seen = new Map();
        items.forEach(i => seen.set(String(i.id), i.name));
        logs.forEach(l => {
          if (l.itemId && !seen.has(String(l.itemId))) seen.set(String(l.itemId), l.itemName || String(l.itemId));
        });
        let opts = '<option value="all">كل الخامات</option>';
        seen.forEach((name, id) => {
          opts += `<option value="${escapeHtml(id)}">${escapeHtml(name)}</option>`;
        });
        itemFilter.innerHTML = opts;
        itemFilter.value = seen.has(prevVal) ? prevVal : 'all';
      }

      renderInventoryLogs();
      renderStocktakeHistory();
      updateSuppliersDebtBadge();
      if (state.activeInventorySubTab === 'suppliers') {
        renderSuppliers();
      }
      const stockPanel = document.getElementById('inv-panel-stock');
      const supPanel = document.getElementById('inv-panel-suppliers');
      const stockBtn = document.getElementById('inv-subtab-stock');
      const supBtn = document.getElementById('inv-subtab-suppliers');
      const isSuppliers = state.activeInventorySubTab === 'suppliers';
      if (stockPanel) stockPanel.classList.toggle('hidden', isSuppliers);
      if (supPanel) supPanel.classList.toggle('hidden', !isSuppliers);
      if (stockBtn) {
        stockBtn.className = !isSuppliers
          ? 'px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold bg-slate-900 text-white shadow-sm transition flex items-center gap-2'
          : 'px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold bg-slate-100 text-slate-700 hover:bg-slate-200 transition flex items-center gap-2';
      }
      if (supBtn) {
        supBtn.className = isSuppliers
          ? 'px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold bg-slate-900 text-white shadow-sm transition flex items-center gap-2'
          : 'px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold bg-slate-100 text-slate-700 hover:bg-slate-200 transition flex items-center gap-2';
      }
    }

    function renderInventoryLogs() {
      const tbody = document.getElementById('inv-logs-tbody');
      if (!tbody) return;
      const itemFilterVal = (document.getElementById('inv-log-item-filter')?.value) || 'all';
      const typeFilterVal = (document.getElementById('inv-log-type-filter')?.value) || 'all';
      const logs = Array.isArray(state.inventoryLogs) ? state.inventoryLogs : [];

      const filtered = logs
        .filter(l => (itemFilterVal === 'all' || String(l.itemId) === itemFilterVal))
        .filter(l => (typeFilterVal === 'all' || l.type === typeFilterVal))
        .slice(0, 100);

      if (!filtered.length) {
        tbody.innerHTML = `
          <tr>
            <td colspan="8" class="py-6 text-center text-slate-400 font-bold">
              لا توجد حركات مخزون مطابقة للفلتر المحدد.
            </td>
          </tr>
        `;
        return;
      }

      const typeBadgeMap = {
        purchase: '<span class="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-100 text-emerald-800">توريد</span>',
        waste: '<span class="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-rose-100 text-rose-800">هالك</span>',
        adjust: '<span class="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-amber-100 text-amber-800">جرد</span>',
        sale: '<span class="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-sky-100 text-sky-800">استهلاك بيع</span>'
      };

      tbody.innerHTML = filtered.map(l => {
        const delta = Number(l.qtyDelta) || 0;
        const deltaPrefix = delta > 0 ? '+' : '';
        const deltaClass = delta > 0 ? 'text-emerald-700' : delta < 0 ? 'text-rose-600' : 'text-slate-500';
        const valNum = Number(l.totalValue) || 0;
        const valDisplay = l.type === 'adjust' && valNum < 0
          ? `-${formatEGP(Math.abs(valNum))}`
          : formatEGP(Math.abs(valNum));
        return `
          <tr class="hover:bg-slate-50/70 transition">
            <td class="py-2.5 px-3 text-slate-500 font-medium whitespace-nowrap">${formatDateTime(l.timestamp)}</td>
            <td class="py-2.5 px-3 font-extrabold text-slate-900">${escapeHtml(l.itemName)}</td>
            <td class="py-2.5 px-3">${typeBadgeMap[l.type] || escapeHtml(l.type)}</td>
            <td class="py-2.5 px-3 font-black ${deltaClass} whitespace-nowrap">${deltaPrefix}${formatInvQty(delta)} ${escapeHtml(l.unit || '')}</td>
            <td class="py-2.5 px-3 font-bold text-slate-700 whitespace-nowrap">${formatInvUnitCost(l.unitCost)}</td>
            <td class="py-2.5 px-3 font-extrabold text-slate-800 whitespace-nowrap">${valDisplay}</td>
            <td class="py-2.5 px-3 font-bold text-slate-600">${escapeHtml(l.user || 'النظام')}</td>
            <td class="py-2.5 px-3 text-slate-600">${escapeHtml(l.note || '—')}</td>
          </tr>
        `;
      }).join('');
    }

    function addInventoryItem(event) {
      event.preventDefault();
      const nameEl = document.getElementById('inv-form-name');
      const unitEl = document.getElementById('inv-form-unit');
      const stockEl = document.getElementById('inv-form-stock');
      const minEl = document.getElementById('inv-form-min');
      const costEl = document.getElementById('inv-form-cost');

      const name = String(nameEl.value || '').trim();
      const unit = ['جم', 'مل', 'قطعة'].includes(unitEl.value) ? unitEl.value : 'جم';
      const stock = Math.max(0, Number(stockEl.value) || 0);
      const minStock = Math.max(0, Number(minEl.value) || 0);
      const unitCost = Math.max(0, Number(costEl.value) || 0);

      if (!name) {
        showToast('يرجى إدخال اسم الخامة', 'error');
        return;
      }

      const now = Date.now();
      const newItem = {
        id: 'inv_' + now + '_' + Math.random().toString(36).slice(2, 6),
        name,
        unit,
        stock,
        minStock,
        unitCost,
        updatedAt: now
      };

      state.inventory.push(newItem);

      if (stock > 0) {
        const invLogId = 'invlog_' + now + '_' + Math.random().toString(36).slice(2, 6);
        const invLog = {
          id: invLogId,
          refId: invLogId,
          reason: 'restock',
          timestamp: now,
          itemId: newItem.id,
          itemName: newItem.name,
          unit: newItem.unit,
          type: 'purchase',
          qtyDelta: stock,
          newStock: stock,
          unitCost,
          totalValue: stock * unitCost,
          user: state.currentUser ? state.currentUser.name : 'النظام',
          note: 'رصيد افتتاحي'
        };
        state.inventoryLogs.unshift(invLog);
        if (typeof insertInventoryLogRow === 'function') insertInventoryLogRow(invLog);
      }

      logAudit('إضافة خامة للمخزن', `إضافة "${name}" برصيد ${formatInvQty(stock)} ${unit} (حد التنبيه: ${formatInvQty(minStock)}، سعر الوحدة: ${formatInvUnitCost(unitCost)})`);
      saveState();

      nameEl.value = '';
      stockEl.value = '0';
      minEl.value = '0';
      costEl.value = '0';
      renderInventory();
      showToast(`تمت إضافة الخامة "${name}" بنجاح`);
    }

    function openEditInventoryModal(itemId) {
      const item = state.inventory.find(i => String(i.id) === String(itemId));
      if (!item) return;
      document.getElementById('inv-edit-id').value = item.id;
      document.getElementById('inv-edit-name').value = item.name;
      document.getElementById('inv-edit-unit').value = ['جم', 'مل', 'قطعة'].includes(item.unit) ? item.unit : 'جم';
      document.getElementById('inv-edit-min').value = Number(item.minStock) || 0;
      document.getElementById('inv-edit-cost').value = Number(item.unitCost) || 0;
      openModal('modal-inv-edit');
    }

    function saveEditInventoryItem(event) {
      event.preventDefault();
      const id = document.getElementById('inv-edit-id').value;
      const item = state.inventory.find(i => String(i.id) === String(id));
      if (!item) return;

      const name = String(document.getElementById('inv-edit-name').value || '').trim();
      const unit = ['جم', 'مل', 'قطعة'].includes(document.getElementById('inv-edit-unit').value) ? document.getElementById('inv-edit-unit').value : 'جم';
      const minStock = Math.max(0, Number(document.getElementById('inv-edit-min').value) || 0);
      const unitCost = Math.max(0, Number(document.getElementById('inv-edit-cost').value) || 0);

      if (!name) {
        showToast('يرجى إدخال اسم الخامة', 'error');
        return;
      }

      item.name = name;
      item.unit = unit;
      item.minStock = minStock;
      item.unitCost = unitCost;
      item.updatedAt = Date.now();

      syncMenuCostsFromRecipes();
      logAudit('تعديل خامة بالمخزن', `تحديث بيانات "${name}" (الوحدة: ${unit}، حد التنبيه: ${formatInvQty(minStock)}، سعر الوحدة: ${formatInvUnitCost(unitCost)})`);
      saveState();
      closeModal('modal-inv-edit');
      renderInventory();
      showToast('تم تحديث بيانات الخامة بنجاح');
    }

    function deleteInventoryItem(itemId) {
      const item = state.inventory.find(i => String(i.id) === String(itemId));
      if (!item) return;
      showConfirm('حذف خامة من المخزن', `هل أنت متأكد من حذف الخامة "${item.name}" نهائياً من قائمة المخزن؟`, () => {
        state.inventory = state.inventory.filter(i => String(i.id) !== String(itemId));
        syncMenuCostsFromRecipes();
        logAudit('حذف خامة من المخزن', `تم حذف الخامة "${item.name}" (آخر رصيد: ${formatInvQty(item.stock)} ${item.unit})`);
        saveState();
        renderInventory();
        showToast(`تم حذف "${item.name}" من المخزن`);
      });
    }

    function openInvMoveModal(itemId, mode) {
      const item = state.inventory.find(i => String(i.id) === String(itemId));
      if (!item) return;
      state.pendingInvMove = { itemId: item.id, mode };

      const titleEl = document.getElementById('inv-move-modal-title');
      const subEl = document.getElementById('inv-move-modal-subtitle');
      const qtyWrap = document.getElementById('inv-move-qty-wrap');
      const qtyLabel = document.getElementById('inv-move-qty-label');
      const qtyInput = document.getElementById('inv-move-qty');
      const costWrap = document.getElementById('inv-move-cost-wrap');
      const costInput = document.getElementById('inv-move-total-cost');
      const actualWrap = document.getElementById('inv-move-actual-wrap');
      const actualInput = document.getElementById('inv-move-actual');
      const noteLabel = document.getElementById('inv-move-note-label');
      const noteInput = document.getElementById('inv-move-note');
      const submitBtn = document.getElementById('inv-move-submit-btn');
      const supWrap = document.getElementById('inv-move-supplier-wrap');
      const supSelect = document.getElementById('inv-move-supplier');
      const payStatusWrap = document.getElementById('inv-move-pay-status-wrap');
      const payStatusSelect = document.getElementById('inv-move-pay-status');
      const partialWrap = document.getElementById('inv-move-partial-wrap');
      const paidNowInput = document.getElementById('inv-move-paid-now');

      subEl.textContent = `${item.name} — الرصيد الحالي: ${formatInvQty(item.stock)} ${item.unit}`;
      qtyInput.value = '';
      costInput.value = '';
      actualInput.value = Number(item.stock) || 0;
      noteInput.value = '';
      if (paidNowInput) paidNowInput.value = '';
      const sourceSelect = document.getElementById('inv-move-source');
      if (sourceSelect) sourceSelect.value = 'main_safe';
      if (payStatusSelect) payStatusSelect.value = 'cash';
      if (payStatusWrap) payStatusWrap.classList.add('hidden');
      if (partialWrap) partialWrap.classList.add('hidden');

      if (mode === 'purchase') {
        titleEl.textContent = '➕ توريد / شراء جديد';
        qtyWrap.classList.remove('hidden');
        qtyInput.required = true;
        qtyLabel.textContent = `الكمية المشتراة (${item.unit})`;
        costWrap.classList.remove('hidden');
        if (supWrap && supSelect) {
          const suppliers = Array.isArray(state.suppliers) ? state.suppliers : [];
          supSelect.innerHTML = '<option value="">-- بدون مورد (شراء مباشر) --</option>' +
            suppliers.map(s => `<option value="${escapeHtml(String(s.id))}">${escapeHtml(s.name)}${s.category ? ` (${escapeHtml(s.category)})` : ''}</option>`).join('');
          supSelect.value = '';
          supWrap.classList.remove('hidden');
        }
        actualWrap.classList.add('hidden');
        actualInput.required = false;
        noteLabel.textContent = 'ملاحظة / رقم الفاتورة (اختياري)';
        noteInput.placeholder = 'رقم الفاتورة أو ملاحظات التوريد...';
        noteInput.required = false;
        submitBtn.className = 'flex-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm shadow-sm transition';
        submitBtn.textContent = 'تأكيد التوريد';
        updateInvMovePreview();
      } else if (mode === 'waste') {
        titleEl.textContent = '🗑️ تسجيل هالك / تالف';
        qtyWrap.classList.remove('hidden');
        qtyInput.required = true;
        qtyLabel.textContent = `الكمية المهدرة (${item.unit})`;
        costWrap.classList.add('hidden');
        if (supWrap) supWrap.classList.add('hidden');
        actualWrap.classList.add('hidden');
        actualInput.required = false;
        noteLabel.textContent = 'سبب الهالك (مطلوب)';
        noteInput.placeholder = 'مثلاً: انتهاء صلاحية، انسكاب، تلف تخزين...';
        noteInput.required = true;
        submitBtn.className = 'flex-1 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-sm shadow-sm transition';
        submitBtn.textContent = 'تسجيل الهالك';
      } else {
        titleEl.textContent = '⚖️ جرد وتعديل رصيد';
        qtyWrap.classList.add('hidden');
        qtyInput.required = false;
        costWrap.classList.add('hidden');
        if (supWrap) supWrap.classList.add('hidden');
        actualWrap.classList.remove('hidden');
        actualInput.required = true;
        noteLabel.textContent = 'السبب / ملاحظة';
        noteInput.placeholder = 'مثلاً: جرد نهاية الأسبوع...';
        noteInput.required = false;
        submitBtn.className = 'flex-1 py-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-extrabold text-sm shadow-sm transition';
        submitBtn.textContent = 'اعتماد الجرد';
      }

      openModal('modal-inv-move');
      setTimeout(() => {
        (mode === 'adjust' ? actualInput : qtyInput).focus();
      }, 80);
    }

    function updateInvMovePreview() {
      const previewEl = document.getElementById('inv-move-cost-preview');
      if (!previewEl || !state.pendingInvMove) return;
      const item = state.inventory.find(i => String(i.id) === String(state.pendingInvMove.itemId));
      if (!item) return;
      const qty = Number(document.getElementById('inv-move-qty').value) || 0;
      const totalCost = Number(document.getElementById('inv-move-total-cost').value) || 0;
      const nextUnitCost = (qty > 0 && totalCost > 0) ? (totalCost / qty) : (Number(item.unitCost) || 0);
      previewEl.textContent = `سعر الوحدة الجديد: ${nextUnitCost.toFixed(4)} ج.م / ${item.unit}`;
    }

    function onInvMoveSupplierChange() {
      const supId = document.getElementById('inv-move-supplier')?.value || '';
      const payStatusWrap = document.getElementById('inv-move-pay-status-wrap');
      const partialWrap = document.getElementById('inv-move-partial-wrap');
      const paidNowInput = document.getElementById('inv-move-paid-now');
      const sourceWrap = document.getElementById('inv-move-source-wrap');
      if (payStatusWrap) payStatusWrap.classList.toggle('hidden', !supId);
      if (!supId) {
        if (partialWrap) partialWrap.classList.add('hidden');
        if (sourceWrap) sourceWrap.classList.add('hidden');
        if (paidNowInput) paidNowInput.value = '';
      } else {
        onInvMovePayStatusChange();
      }
    }

    function onInvMovePayStatusChange() {
      const status = document.getElementById('inv-move-pay-status')?.value || 'cash';
      const partialWrap = document.getElementById('inv-move-partial-wrap');
      const paidNowInput = document.getElementById('inv-move-paid-now');
      const sourceWrap = document.getElementById('inv-move-source-wrap');
      const isPartial = status === 'partial';
      if (partialWrap) partialWrap.classList.toggle('hidden', !isPartial);
      if (paidNowInput) paidNowInput.required = isPartial;
      if (sourceWrap) sourceWrap.classList.toggle('hidden', status === 'credit');
      if (!isPartial && paidNowInput) paidNowInput.value = '';
    }

    function validateSupplierPaymentSource(source, amount) {
      if (Number(amount) > 0 && source === 'shift_drawer' && !state.currentShift) {
        showToast('لا يمكن السداد من درج الوردية بدون وجود وردية نشطة', 'error');
        return false;
      }
      return true;
    }

    function recordSupplierDrawerExpense(transaction, description) {
      if (!transaction || transaction.paymentSource !== 'shift_drawer' || Number(transaction.paidNow ?? transaction.amount) <= 0) return;
      const expense = {
        id: 'sup-exp_' + transaction.id,
        supplierTransactionId: transaction.id,
        category: 'مدفوعات موردين',
        desc: description,
        amount: Number(transaction.paidNow ?? transaction.amount),
        user: transaction.user || 'النظام',
        timestamp: Number(transaction.timestamp) || Date.now(),
        paymentSource: 'shift_drawer'
      };
      if (!Array.isArray(state.currentShift.expenses)) state.currentShift.expenses = [];
      state.currentShift.expenses.unshift(expense);
      if (typeof insertExpenseRow === 'function') {
        insertExpenseRow(expense, {
          expenseType: 'shift',
          shiftId: state.currentShift.id,
          category: 'مدفوعات موردين'
        });
      }
      if (typeof renderShiftView === 'function') renderShiftView();
    }

    function submitInvMove(event) {
      event.preventDefault();
      if (!state.pendingInvMove) return;
      const { itemId, mode } = state.pendingInvMove;
      const item = state.inventory.find(i => String(i.id) === String(itemId));
      if (!item) return;

      const note = String(document.getElementById('inv-move-note').value || '').trim();
      const actor = state.currentUser ? state.currentUser.name : 'النظام';
      const now = Date.now();

      if (mode === 'purchase') {
        const qty = Number(document.getElementById('inv-move-qty').value) || 0;
        const totalCost = Math.max(0, Number(document.getElementById('inv-move-total-cost').value) || 0);
        if (qty <= 0) {
          showToast('يرجى إدخال كمية مشتراة أكبر من صفر', 'error');
          return;
        }

        const selectedSupplierId = document.getElementById('inv-move-supplier')?.value || '';
        const supplier = selectedSupplierId
          ? (state.suppliers || []).find(s => String(s.id) === String(selectedSupplierId))
          : null;
        if (selectedSupplierId && !supplier) {
          showToast('المورد المحدد غير موجود', 'error');
          return;
        }

        const nextUnitCost = totalCost > 0 ? (totalCost / qty) : (Number(item.unitCost) || 0);
        const logTotalVal = totalCost > 0 ? totalCost : qty * nextUnitCost;

        let paidNow = 0;
        let paymentMethodLabel = '';
        const paymentSource = document.getElementById('inv-move-source')?.value === 'shift_drawer' ? 'shift_drawer' : 'main_safe';
        if (supplier) {
          if (logTotalVal <= 0) {
            showToast('يرجى إدخال إجمالي تكلفة الشراء (أكبر من صفر) عند ربط التوريد بمورد', 'error');
            return;
          }
          const payStatus = document.getElementById('inv-move-pay-status')?.value || 'cash';
          if (payStatus === 'cash') {
            paidNow = logTotalVal;
            paymentMethodLabel = 'كاش';
          } else if (payStatus === 'credit') {
            paidNow = 0;
            paymentMethodLabel = 'آجل';
          } else {
            const partialVal = Number(document.getElementById('inv-move-paid-now')?.value) || 0;
            if (partialVal <= 0 || partialVal >= logTotalVal) {
              showToast('في الدفع الجزئي يجب أن يكون المبلغ المدفوع الآن أكبر من صفر وأقل من إجمالي الفاتورة', 'error');
              return;
            }
            paidNow = partialVal;
            paymentMethodLabel = 'دفع جزئي';
          }
          if (!validateSupplierPaymentSource(paymentSource, paidNow)) return;
        }

        item.stock = (Number(item.stock) || 0) + qty;
        if (totalCost > 0) {
          item.unitCost = totalCost / qty;
          syncMenuCostsFromRecipes();
        }
        item.updatedAt = now;

        const invLogId = 'invlog_' + now + '_' + Math.random().toString(36).slice(2, 6);
        const supplierSuffix = supplier
          ? `المورد: ${supplier.name} (${paymentMethodLabel}${paymentMethodLabel === 'دفع جزئي' ? ` — مدفوع ${formatEGP(paidNow)}` : ''})`
          : '';
        const finalLogNote = [supplierSuffix, note].filter(Boolean).join(' — ');

        const invLog = {
          id: invLogId,
          refId: invLogId,
          reason: 'restock',
          timestamp: now,
          itemId: item.id,
          itemName: item.name,
          unit: item.unit,
          type: 'purchase',
          qtyDelta: qty,
          newStock: item.stock,
          unitCost: item.unitCost,
          totalValue: logTotalVal,
          user: actor,
          note: finalLogNote
        };
        state.inventoryLogs.unshift(invLog);
        if (typeof insertInventoryLogRow === 'function') insertInventoryLogRow(invLog);

        if (supplier) {
          if (!Array.isArray(state.supplierTransactions)) state.supplierTransactions = [];
          const transaction = {
            id: 'stx_' + now + '_' + Math.random().toString(36).slice(2, 6),
            timestamp: now,
            supplierId: supplier.id,
            supplierName: supplier.name,
            type: 'purchase',
            amount: logTotalVal,
            paidNow,
            paymentSource,
            paymentMethod: paymentMethodLabel,
            invLogId,
            user: actor,
            note: `توريد ${formatInvQty(qty)} ${item.unit} ${item.name}${note ? ' — ' + note : ''}`
          };
          state.supplierTransactions.unshift(transaction);
          recordSupplierDrawerExpense(transaction, `مدفوعات موردين — ${supplier.name} (توريد ${item.name})`);
        }

        logAudit('توريد مخزن', `توريد +${formatInvQty(qty)} ${item.unit} من "${item.name}" بتكلفة ${formatEGP(logTotalVal)} (سعر الوحدة: ${formatInvUnitCost(item.unitCost)})${finalLogNote ? ' — ' + finalLogNote : ''}`);
        saveState();
        showToast(supplier
          ? `تم توريد ${formatInvQty(qty)} ${item.unit} من "${item.name}" عبر المورد ${supplier.name}`
          : `تم توريد ${formatInvQty(qty)} ${item.unit} إلى "${item.name}"`);
      } else if (mode === 'waste') {
        const qty = Number(document.getElementById('inv-move-qty').value) || 0;
        if (qty <= 0) {
          showToast('يرجى إدخال الكمية المهدرة أكبر من صفر', 'error');
          return;
        }
        if (!note) {
          showToast('يرجى كتابة سبب الهالك', 'error');
          return;
        }
        item.stock = Math.max(0, (Number(item.stock) || 0) - qty);
        item.updatedAt = now;
        const wasteValue = qty * (Number(item.unitCost) || 0);
        const wasteLogId = 'invlog_' + now + '_' + Math.random().toString(36).slice(2, 6);
        const wasteLog = {
          id: wasteLogId,
          refId: wasteLogId,
          reason: 'waste',
          timestamp: now,
          itemId: item.id,
          itemName: item.name,
          unit: item.unit,
          type: 'waste',
          qtyDelta: -qty,
          newStock: item.stock,
          unitCost: item.unitCost,
          totalValue: wasteValue,
          user: actor,
          note
        };
        state.inventoryLogs.unshift(wasteLog);
        if (typeof insertInventoryLogRow === 'function') insertInventoryLogRow(wasteLog);
        logAudit('تسجيل هالك مخزن', `هالك -${formatInvQty(qty)} ${item.unit} من "${item.name}" بقيمة ${formatEGP(wasteValue)} — السبب: ${note}`);
        saveState();
        showToast(`تم تسجيل هالك ${formatInvQty(qty)} ${item.unit} من "${item.name}"`);
      } else {
        const rawActual = document.getElementById('inv-move-actual').value;
        const actualStock = Number(rawActual);
        if (rawActual === '' || isNaN(actualStock) || actualStock < 0) {
          showToast('يرجى إدخال رصيد فعلي صحيح (0 أو أكثر)', 'error');
          return;
        }
        const prevStock = Number(item.stock) || 0;
        const diff = actualStock - prevStock;
        item.stock = actualStock;
        item.updatedAt = now;
        const diffValue = diff * (Number(item.unitCost) || 0);
        const adjustLogId = 'invlog_' + now + '_' + Math.random().toString(36).slice(2, 6);
        const adjustLog = {
          id: adjustLogId,
          refId: adjustLogId,
          reason: 'stocktake',
          timestamp: now,
          itemId: item.id,
          itemName: item.name,
          unit: item.unit,
          type: 'adjust',
          qtyDelta: diff,
          newStock: item.stock,
          unitCost: item.unitCost,
          totalValue: diffValue,
          user: actor,
          note
        };
        state.inventoryLogs.unshift(adjustLog);
        if (typeof insertInventoryLogRow === 'function') insertInventoryLogRow(adjustLog);
        logAudit('جرد وتعديل مخزن', `جرد "${item.name}" من ${formatInvQty(prevStock)} إلى ${formatInvQty(actualStock)} ${item.unit} (الفرق: ${diff > 0 ? '+' : ''}${formatInvQty(diff)})${note ? ' — ' + note : ''}`);
        saveState();
        showToast(`تم اعتماد الجرد لـ "${item.name}"`);
      }

      state.pendingInvMove = null;
      closeModal('modal-inv-move');
      renderInventory();
      if (typeof renderAdminReports === 'function') renderAdminReports();
    }

    // ==================== SUPPLIERS & ACCOUNTS PAYABLE MODULE ====================
    function getSupplierStats(supplierId) {
      const txs = Array.isArray(state.supplierTransactions) ? state.supplierTransactions : [];
      let totalPurchases = 0;
      let totalPaid = 0;
      let balance = 0;
      txs.forEach(tx => {
        if (!tx || String(tx.supplierId) !== String(supplierId)) return;
        const amt = Number(tx.amount) || 0;
        if (tx.type === 'purchase') {
          const paid = Number(tx.paidNow) || 0;
          totalPurchases += amt;
          totalPaid += paid;
          balance += (amt - paid);
        } else if (tx.type === 'payment' || tx.type === 'advance') {
          totalPaid += amt;
          balance -= amt;
        } else if (tx.type === 'deduction') {
          balance -= amt;
        }
      });
      return { totalPurchases, totalPaid, balance };
    }

    function updateSuppliersDebtBadge() {
      const badge = document.getElementById('suppliers-debt-badge');
      if (!badge) return;
      const suppliers = Array.isArray(state.suppliers) ? state.suppliers : [];
      let indebtedCount = 0;
      suppliers.forEach(s => {
        if (getSupplierStats(s.id).balance > 0.01) indebtedCount += 1;
      });
      badge.textContent = indebtedCount;
      badge.classList.toggle('hidden', indebtedCount === 0);
    }

    function switchInventorySubTab(subTab) {
      state.activeInventorySubTab = subTab === 'suppliers' ? 'suppliers' : 'stock';
      renderInventory();
    }

    function renderSuppliers() {
      const suppliers = Array.isArray(state.suppliers) ? state.suppliers : [];
      const txs = Array.isArray(state.supplierTransactions) ? state.supplierTransactions : [];

      let totalPositiveDebt = 0;
      let indebtedCount = 0;
      suppliers.forEach(s => {
        const st = getSupplierStats(s.id);
        if (st.balance > 0.01) {
          totalPositiveDebt += st.balance;
          indebtedCount += 1;
        }
      });

      const totalPaidAll = txs.reduce((sum, tx) => {
        if (!tx) return sum;
        if (tx.type === 'purchase') return sum + (Number(tx.paidNow) || 0);
        if (tx.type === 'payment' || tx.type === 'advance') return sum + (Number(tx.amount) || 0);
        return sum;
      }, 0);

      const countEl = document.getElementById('sup-kpi-count');
      if (countEl) countEl.textContent = suppliers.length;

      const debtEl = document.getElementById('sup-kpi-debt');
      const debtCard = document.getElementById('sup-kpi-debt-card');
      const debtLabel = document.getElementById('sup-kpi-debt-label');
      if (debtEl) {
        debtEl.textContent = formatEGP(totalPositiveDebt);
        debtEl.className = totalPositiveDebt > 0.01 ? 'text-2xl font-black text-rose-600' : 'text-2xl font-black text-slate-900';
      }
      if (debtCard) {
        debtCard.className = totalPositiveDebt > 0.01
          ? 'bg-rose-50 p-4 rounded-2xl border border-rose-300 shadow-sm transition'
          : 'bg-white p-4 rounded-2xl border border-slate-200 shadow-sm transition';
      }
      if (debtLabel) {
        debtLabel.className = totalPositiveDebt > 0.01 ? 'text-xs font-bold text-rose-700 mb-1' : 'text-xs font-bold text-slate-500 mb-1';
      }

      const paidEl = document.getElementById('sup-kpi-paid');
      if (paidEl) paidEl.textContent = formatEGP(totalPaidAll);

      const summaryEl = document.getElementById('sup-table-summary');
      if (summaryEl) {
        summaryEl.textContent = `${suppliers.length} مورد${indebtedCount ? ` • ${indebtedCount} لهم مديونية مستحقة` : ''}`;
      }

      updateSuppliersDebtBadge();

      const tbody = document.getElementById('sup-list-tbody');
      if (!tbody) return;

      if (!suppliers.length) {
        tbody.innerHTML = `
          <tr>
            <td colspan="6" class="py-8 text-center text-slate-400 font-bold">
              لا يوجد موردين مسجلين بعد. أضف أول مورد من النموذج أعلاه.
            </td>
          </tr>
        `;
        return;
      }

      tbody.innerHTML = suppliers.map(s => {
        const st = getSupplierStats(s.id);
        const safeId = escapeHtml(String(s.id));
        let balanceBadge = '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-800">خالص</span>';
        if (st.balance > 0.01) {
          balanceBadge = `<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-rose-100 text-rose-700">مديونية: ${formatEGP(st.balance)}</span>`;
        } else if (st.balance < -0.01) {
          balanceBadge = `<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-blue-100 text-blue-800">رصيد لنا عند المورد: ${formatEGP(Math.abs(st.balance))}</span>`;
        }

        return `
          <tr class="${st.balance > 0.01 ? 'bg-rose-50/30' : 'hover:bg-slate-50/70'} transition">
            <td class="py-3 px-3">
              <p class="font-extrabold text-slate-900">${escapeHtml(s.name)}</p>
              ${s.notes ? `<p class="text-[11px] font-semibold text-slate-400 mt-0.5">${escapeHtml(s.notes)}</p>` : ''}
            </td>
            <td class="py-3 px-3 space-y-0.5">
              ${s.category ? `<p class="text-xs font-bold text-slate-700">🏷️ ${escapeHtml(s.category)}</p>` : ''}
              ${s.phone ? `<p class="text-xs font-mono font-bold text-slate-500" dir="ltr">📱 ${escapeHtml(s.phone)}</p>` : (!s.category ? '<span class="text-xs text-slate-400">—</span>' : '')}
            </td>
            <td class="py-3 px-3 font-extrabold text-slate-800">${formatEGP(st.totalPurchases)}</td>
            <td class="py-3 px-3 font-extrabold text-emerald-700">${formatEGP(st.totalPaid)}</td>
            <td class="py-3 px-3">${balanceBadge}</td>
            <td class="py-3 px-3">
              <div class="flex flex-wrap items-center justify-center gap-1.5">
                <button type="button" onclick="openSupplierPaymentModal('${safeId}')" class="px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-extrabold transition">
                  💵 حركة مالية
                </button>
                <button type="button" onclick="openSupplierStatementModal('${safeId}')" class="px-2.5 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 text-xs font-extrabold transition">
                  📜 كشف حساب
                </button>
                <button type="button" onclick="editSupplier('${safeId}')" title="تعديل" class="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-amber-100 text-slate-700 text-xs font-bold transition">
                  ✏️ تعديل
                </button>
                <button type="button" onclick="deleteSupplier('${safeId}')" title="حذف" class="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold transition">
                  🗑️ حذف
                </button>
              </div>
            </td>
          </tr>
        `;
      }).join('');
    }

    function resetSupplierForm() {
      const editIdEl = document.getElementById('sup-edit-id');
      if (editIdEl) editIdEl.value = '';
      const titleEl = document.getElementById('sup-form-title');
      if (titleEl) titleEl.textContent = '➕ إضافة مورد جديد';
      const submitBtn = document.getElementById('sup-form-submit-btn');
      if (submitBtn) submitBtn.textContent = '+ حفظ المورد';
      const cancelBtn = document.getElementById('sup-form-cancel-btn');
      if (cancelBtn) cancelBtn.classList.add('hidden');
      const nameEl = document.getElementById('sup-form-name');
      if (nameEl) nameEl.value = '';
      const phoneEl = document.getElementById('sup-form-phone');
      if (phoneEl) phoneEl.value = '';
      const catEl = document.getElementById('sup-form-category');
      if (catEl) catEl.value = '';
      const notesEl = document.getElementById('sup-form-notes');
      if (notesEl) notesEl.value = '';
    }

    function editSupplier(id) {
      const s = (state.suppliers || []).find(x => String(x.id) === String(id));
      if (!s) return;
      document.getElementById('sup-edit-id').value = String(s.id);
      document.getElementById('sup-form-title').textContent = `✏️ تعديل بيانات المورد: ${s.name}`;
      document.getElementById('sup-form-submit-btn').textContent = '💾 حفظ التعديلات';
      document.getElementById('sup-form-cancel-btn').classList.remove('hidden');
      document.getElementById('sup-form-name').value = s.name || '';
      document.getElementById('sup-form-phone').value = s.phone || '';
      document.getElementById('sup-form-category').value = s.category || '';
      document.getElementById('sup-form-notes').value = s.notes || '';
      document.getElementById('sup-form-name').focus();
    }

    function saveSupplierForm(e) {
      e.preventDefault();
      const editId = document.getElementById('sup-edit-id').value.trim();
      const name = document.getElementById('sup-form-name').value.trim();
      const phone = normalizePhone(document.getElementById('sup-form-phone').value);
      const category = document.getElementById('sup-form-category').value.trim();
      const notes = document.getElementById('sup-form-notes').value.trim();

      if (!name) return showToast('يرجى إدخال اسم المورد', 'error');

      if (!Array.isArray(state.suppliers)) state.suppliers = [];

      if (editId) {
        const existing = state.suppliers.find(s => String(s.id) === String(editId));
        if (!existing) return;
        existing.name = name;
        existing.phone = phone;
        existing.category = category;
        existing.notes = notes;
        (state.supplierTransactions || []).forEach(tx => {
          if (String(tx.supplierId) === String(existing.id)) tx.supplierName = name;
        });
        (state.supplierPurchases || []).forEach(purchase => {
          if (String(purchase.supplierId) === String(existing.id)) purchase.supplierName = name;
        });
        logAudit('تعديل مورد', `تحديث بيانات المورد "${name}"${category ? ` (${category})` : ''}`);
        showToast(`تم تحديث بيانات المورد "${name}"`);
      } else {
        const newSupplier = normalizeSupplierRecord({
          id: 'sup_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
          name,
          phone,
          category,
          notes,
          createdAt: Date.now()
        });
        state.suppliers.unshift(newSupplier);
        logAudit('إضافة مورد', `إضافة المورد "${name}"${category ? ` (${category})` : ''}`);
        showToast(`تمت إضافة المورد "${name}" بنجاح`);
      }

      saveState();
      resetSupplierForm();
      renderSuppliers();
    }

    function deleteSupplier(id) {
      const s = (state.suppliers || []).find(x => String(x.id) === String(id));
      if (!s) return;
      const stats = getSupplierStats(s.id);
      if (Math.abs(stats.balance) > 0.01) {
        showToast(`لا يمكن حذف المورد "${s.name}" لوجود رصيد غير مسوّى (${formatEGP(Math.abs(stats.balance))})`, 'error');
        return;
      }
      showConfirm('حذف مورد', `هل تريد حذف المورد "${s.name}" من الدليل؟`, () => {
        state.suppliers = state.suppliers.filter(x => String(x.id) !== String(id));
        if (document.getElementById('sup-edit-id')?.value === String(id)) {
          resetSupplierForm();
        }
        logAudit('حذف مورد', `تم حذف المورد "${s.name}"`);
        saveState();
        renderSuppliers();
        showToast(`تم حذف المورد "${s.name}"`, 'info');
      });
    }

    function openSupplierPurchaseModal() {
      const suppliers = Array.isArray(state.suppliers) ? state.suppliers : [];
      const inventory = Array.isArray(state.inventory) ? state.inventory : [];
      if (!suppliers.length) {
        showToast('أضف مورداً أولاً لتسجيل فاتورة شراء', 'error');
        return;
      }
      if (!inventory.length) {
        showToast('أضف خامة واحدة على الأقل إلى المخزن أولاً', 'error');
        return;
      }
      const supplierSelect = document.getElementById('sup-purchase-supplier');
      supplierSelect.innerHTML = suppliers.map(s =>
        `<option value="${escapeHtml(String(s.id))}">${escapeHtml(s.name)}</option>`
      ).join('');
      document.getElementById('sup-purchase-date').value = getTodayDateInputValue();
      document.getElementById('sup-purchase-payment-type').value = 'credit';
      document.getElementById('sup-purchase-paid').value = '';
      document.getElementById('sup-purchase-source').value = 'main_safe';
      document.getElementById('sup-purchase-note').value = '';
      document.getElementById('sup-purchase-items').innerHTML = '';
      addSupplierPurchaseRow();
      onSupplierPurchasePaymentTypeChange();
      openModal('modal-supplier-purchase');
    }

    function addSupplierPurchaseRow() {
      const container = document.getElementById('sup-purchase-items');
      if (!container) return;
      const options = ['<option value="">-- اختر خامة --</option>']
        .concat((state.inventory || []).map(item =>
          `<option value="${escapeHtml(String(item.id))}">${escapeHtml(item.name)} (${escapeHtml(item.unit)})</option>`
        )).join('');
      const row = document.createElement('div');
      row.className = 'supplier-purchase-row grid grid-cols-1 sm:grid-cols-12 gap-2 p-3 rounded-xl border border-slate-200 bg-slate-50';
      row.innerHTML = `
        <div class="sm:col-span-4">
          <label class="block text-[11px] font-bold text-slate-600 mb-1">الخامة</label>
          <select class="sup-purchase-item w-full px-2.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-bold" onchange="onSupplierPurchaseItemChange(this)" required>${options}</select>
        </div>
        <div class="sm:col-span-2">
          <label class="block text-[11px] font-bold text-slate-600 mb-1">الكمية</label>
          <input type="number" class="sup-purchase-qty w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs font-bold" min="0.001" step="any" value="1" oninput="updateSupplierPurchaseTotals()" required />
        </div>
        <div class="sm:col-span-2">
          <label class="block text-[11px] font-bold text-slate-600 mb-1">سعر الوحدة</label>
          <input type="number" class="sup-purchase-cost w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs font-bold" min="0" step="any" value="0" oninput="updateSupplierPurchaseTotals()" required />
        </div>
        <div class="sm:col-span-3 flex flex-col justify-end">
          <span class="text-[11px] font-bold text-slate-500">الإجمالي</span>
          <span class="sup-purchase-line-total text-sm font-black text-slate-800">0.00 ج.م</span>
        </div>
        <div class="sm:col-span-1 flex items-end justify-end">
          <button type="button" onclick="removeSupplierPurchaseRow(this)" class="px-2.5 py-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-extrabold" aria-label="حذف الصنف">✕</button>
        </div>
      `;
      container.appendChild(row);
      updateSupplierPurchaseTotals();
    }

    function removeSupplierPurchaseRow(button) {
      const rows = document.querySelectorAll('#sup-purchase-items .supplier-purchase-row');
      if (rows.length <= 1) {
        showToast('يجب أن تحتوي الفاتورة على خامة واحدة على الأقل', 'error');
        return;
      }
      button.closest('.supplier-purchase-row').remove();
      updateSupplierPurchaseTotals();
    }

    function onSupplierPurchaseItemChange(select) {
      const item = (state.inventory || []).find(i => String(i.id) === String(select.value));
      const row = select.closest('.supplier-purchase-row');
      if (item && row) row.querySelector('.sup-purchase-cost').value = Number(item.unitCost) || 0;
      updateSupplierPurchaseTotals();
    }

    function updateSupplierPurchaseTotals() {
      let total = 0;
      document.querySelectorAll('#sup-purchase-items .supplier-purchase-row').forEach(row => {
        const quantity = Number(row.querySelector('.sup-purchase-qty').value) || 0;
        const unitCost = Number(row.querySelector('.sup-purchase-cost').value) || 0;
        const lineTotal = quantity * unitCost;
        total += lineTotal;
        row.querySelector('.sup-purchase-line-total').textContent = formatEGP(lineTotal);
      });
      document.getElementById('sup-purchase-total').textContent = formatEGP(total);
      return total;
    }

    function onSupplierPurchasePaymentTypeChange() {
      const type = document.getElementById('sup-purchase-payment-type')?.value || 'credit';
      const paidWrap = document.getElementById('sup-purchase-paid-wrap');
      const sourceWrap = document.getElementById('sup-purchase-source-wrap');
      const paidInput = document.getElementById('sup-purchase-paid');
      const hasPayment = type !== 'credit';
      if (paidWrap) paidWrap.classList.toggle('hidden', type !== 'partial');
      if (sourceWrap) sourceWrap.classList.toggle('hidden', !hasPayment);
      if (paidInput) {
        paidInput.required = type === 'partial';
        if (type !== 'partial') paidInput.value = '';
      }
    }

    function submitSupplierPurchase(event) {
      event.preventDefault();
      const supplierId = document.getElementById('sup-purchase-supplier').value;
      const supplier = (state.suppliers || []).find(s => String(s.id) === String(supplierId));
      const invoiceDate = String(document.getElementById('sup-purchase-date').value || '').trim();
      const paymentType = document.getElementById('sup-purchase-payment-type').value;
      const source = document.getElementById('sup-purchase-source').value === 'shift_drawer' ? 'shift_drawer' : 'main_safe';
      const note = String(document.getElementById('sup-purchase-note').value || '').trim();
      if (!supplier) return showToast('اختر مورداً صحيحاً', 'error');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(invoiceDate)) return showToast('اختر تاريخاً صحيحاً للفاتورة', 'error');

      const lines = [];
      let total = 0;
      let invalidLine = false;
      document.querySelectorAll('#sup-purchase-items .supplier-purchase-row').forEach(row => {
        const itemId = row.querySelector('.sup-purchase-item').value;
        const item = (state.inventory || []).find(i => String(i.id) === String(itemId));
        const quantity = Number(row.querySelector('.sup-purchase-qty').value);
        const unitCost = Number(row.querySelector('.sup-purchase-cost').value);
        if (!item || !Number.isFinite(quantity) || quantity <= 0 || !Number.isFinite(unitCost) || unitCost < 0 || !Number.isFinite(quantity * unitCost)) {
          invalidLine = true;
          return;
        }
        const lineTotal = quantity * unitCost;
        total += lineTotal;
        lines.push({
          itemId: String(item.id),
          itemName: item.name,
          unit: item.unit,
          quantity,
          unitCost,
          lineTotal
        });
      });
      if (invalidLine || !lines.length) return showToast('تحقق من اختيار الخامة وإدخال كمية وسعر صحيحين لكل صنف', 'error');
      if (!Number.isFinite(total) || total <= 0) return showToast('يجب أن يكون إجمالي الفاتورة أكبر من صفر', 'error');

      let paidNow = 0;
      if (paymentType === 'paid') {
        paidNow = total;
      } else if (paymentType === 'partial') {
        paidNow = Number(document.getElementById('sup-purchase-paid').value);
        if (!Number.isFinite(paidNow) || paidNow <= 0 || paidNow >= total) {
          return showToast('في الدفع الجزئي يجب أن يكون المبلغ أكبر من صفر وأقل من إجمالي الفاتورة', 'error');
        }
      } else if (paymentType !== 'credit') {
        return showToast('اختر نوع دفع صحيحاً', 'error');
      }
      if (!validateSupplierPaymentSource(source, paidNow)) return;

      const now = Date.now();
      const [year, month, day] = invoiceDate.split('-').map(Number);
      const timestamp = new Date(year, month - 1, day, 12, 0, 0, 0).getTime();
      const actor = state.currentUser ? state.currentUser.name : 'النظام';
      const purchaseId = 'sp_' + now + '_' + Math.random().toString(36).slice(2, 6);
      const transaction = {
        id: 'stx_' + now + '_' + Math.random().toString(36).slice(2, 6),
        purchaseId,
        invoiceDate,
        timestamp,
        supplierId: supplier.id,
        supplierName: supplier.name,
        type: 'purchase',
        amount: total,
        paidNow,
        paymentSource: source,
        paymentMethod: paymentType === 'credit' ? 'آجل' : paymentType === 'paid' ? 'مدفوع بالكامل' : 'دفع جزئي',
        user: actor,
        note: [note, lines.map(line => `${line.itemName} × ${formatInvQty(line.quantity)} ${line.unit}`).join('، ')].filter(Boolean).join(' — ')
      };

      lines.forEach(line => {
        const item = state.inventory.find(i => String(i.id) === line.itemId);
        item.stock = (Number(item.stock) || 0) + line.quantity;
        item.unitCost = line.unitCost;
        item.updatedAt = now;
        const invLogId = 'invlog_' + now + '_' + Math.random().toString(36).slice(2, 6);
        const invLog = {
          id: invLogId,
          refId: invLogId,
          reason: 'restock',
          timestamp: now,
          itemId: item.id,
          itemName: item.name,
          unit: item.unit,
          type: 'purchase',
          qtyDelta: line.quantity,
          newStock: item.stock,
          unitCost: line.unitCost,
          totalValue: line.lineTotal,
          user: actor,
          note: `فاتورة شراء ${supplier.name}${note ? ' — ' + note : ''}`
        };
        state.inventoryLogs.unshift(invLog);
        if (typeof insertInventoryLogRow === 'function') insertInventoryLogRow(invLog);
      });
      syncMenuCostsFromRecipes();

      if (!Array.isArray(state.supplierTransactions)) state.supplierTransactions = [];
      if (!Array.isArray(state.supplierPurchases)) state.supplierPurchases = [];
      state.supplierTransactions.unshift(transaction);
      state.supplierPurchases.unshift({
        id: purchaseId,
        timestamp,
        invoiceDate,
        supplierId: supplier.id,
        supplierName: supplier.name,
        note,
        items: lines,
        total,
        paidNow,
        paymentType,
        paymentSource: source,
        user: actor
      });
      if (paidNow > 0) {
        recordSupplierDrawerExpense(transaction, `مدفوعات موردين — ${supplier.name} (فاتورة شراء)`);
      }

      logAudit('فاتورة شراء مورد', `فاتورة بقيمة ${formatEGP(total)} من "${supplier.name}" (${lines.length} صنف، ${transaction.paymentMethod})${note ? ' — ' + note : ''}`);
      saveState();
      closeModal('modal-supplier-purchase');
      renderInventory();
      renderSuppliers();
      if (typeof renderAdminReports === 'function') renderAdminReports();
      showToast(`تم حفظ فاتورة الشراء للمورد "${supplier.name}" وإضافة الخامات للمخزن`);
    }

    function openSupplierPaymentModal(id) {
      const s = (state.suppliers || []).find(x => String(x.id) === String(id));
      if (!s) return;
      const stats = getSupplierStats(s.id);
      state.pendingSupplierPaymentId = s.id;

      document.getElementById('sup-pay-modal-name').textContent = s.name;
      document.getElementById('sup-pay-current-debt').textContent = stats.balance > 0.01
        ? `مديونية: ${formatEGP(stats.balance)}`
        : (stats.balance < -0.01 ? `رصيد لنا عند المورد: ${formatEGP(Math.abs(stats.balance))}` : '0.00 ج.م (خالص)');
      document.getElementById('sup-pay-amount').value = '';
      document.getElementById('sup-pay-method').value = 'كاش';
      document.getElementById('sup-pay-source').value = 'main_safe';
      document.getElementById('sup-pay-type').value = 'payment';
      document.getElementById('sup-pay-note').value = '';

      const fillBtn = document.getElementById('sup-pay-fill-full-btn');
      if (fillBtn) fillBtn.classList.toggle('hidden', stats.balance <= 0.01);
      onSupplierTransactionTypeChange();
      openModal('modal-supplier-payment');
      setTimeout(() => document.getElementById('sup-pay-amount')?.focus(), 80);
    }

    function onSupplierTransactionTypeChange() {
      const type = document.getElementById('sup-pay-type')?.value || 'payment';
      const isDeduction = type === 'deduction';
      const methodWrap = document.getElementById('sup-pay-method-wrap');
      const sourceWrap = document.getElementById('sup-pay-source-wrap');
      const note = document.getElementById('sup-pay-note');
      const noteLabel = document.getElementById('sup-pay-note-label');
      const amountLabel = document.getElementById('sup-pay-amount-label');
      const fillBtn = document.getElementById('sup-pay-fill-full-btn');
      if (methodWrap) methodWrap.classList.toggle('hidden', isDeduction);
      if (sourceWrap) sourceWrap.classList.toggle('hidden', isDeduction);
      if (note) note.required = isDeduction;
      if (noteLabel) noteLabel.textContent = isDeduction ? 'سبب الخصم / المرتجع (مطلوب)' : 'ملاحظة / رقم إيصال (اختياري)';
      if (amountLabel) amountLabel.textContent = isDeduction ? 'قيمة الخصم (ج.م) *' : 'المبلغ (ج.م) *';
      if (fillBtn) fillBtn.classList.toggle('hidden', isDeduction || getSupplierStats(state.pendingSupplierPaymentId).balance <= 0.01);
    }

    function fillFullSupplierDebt() {
      if (!state.pendingSupplierPaymentId) return;
      const stats = getSupplierStats(state.pendingSupplierPaymentId);
      if (stats.balance > 0.01) {
        document.getElementById('sup-pay-amount').value = Number(stats.balance.toFixed(2));
      }
    }

    function submitSupplierPayment(e) {
      e.preventDefault();
      if (!state.pendingSupplierPaymentId) return;
      const s = (state.suppliers || []).find(x => String(x.id) === String(state.pendingSupplierPaymentId));
      if (!s) return;

      const amount = Number(document.getElementById('sup-pay-amount').value);
      const type = document.getElementById('sup-pay-type').value;
      const paymentMethod = document.getElementById('sup-pay-method').value || 'كاش';
      const paymentSource = document.getElementById('sup-pay-source').value === 'shift_drawer' ? 'shift_drawer' : 'main_safe';
      const note = String(document.getElementById('sup-pay-note').value || '').trim();
      if (!Number.isFinite(amount) || amount <= 0) {
        showToast('يرجى إدخال مبلغ أكبر من صفر', 'error');
        return;
      }
      if (!['payment', 'advance', 'deduction'].includes(type)) {
        showToast('اختر نوع حركة مالية صحيحاً', 'error');
        return;
      }
      if (type === 'deduction' && !note) {
        showToast('يرجى كتابة سبب الخصم أو المرتجع', 'error');
        return;
      }
      if (type !== 'deduction' && !validateSupplierPaymentSource(paymentSource, amount)) return;

      const actor = state.currentUser ? state.currentUser.name : 'النظام';
      const now = Date.now();
      if (!Array.isArray(state.supplierTransactions)) state.supplierTransactions = [];
      const transaction = {
        id: 'stx_' + now + '_' + Math.random().toString(36).slice(2, 6),
        timestamp: now,
        supplierId: s.id,
        supplierName: s.name,
        type,
        amount,
        paidNow: amount,
        paymentSource: type === 'deduction' ? 'main_safe' : paymentSource,
        paymentMethod: type === 'deduction' ? 'خصم / مرتجع' : paymentMethod,
        invLogId: '',
        user: actor,
        note
      };
      state.supplierTransactions.unshift(transaction);
      if (type !== 'deduction') {
        recordSupplierDrawerExpense(transaction, `مدفوعات موردين — ${s.name}`);
      }

      const actionLabel = type === 'payment' ? 'سداد دفعة' : type === 'advance' ? 'عربون / دفعة مقدمة' : 'خصم / مرتجع بضاعة تالفة';
      logAudit(`حركة مالية لمورد (${actionLabel})`, `${formatEGP(amount)} للمورد "${s.name}"${type !== 'deduction' ? ` (${paymentMethod} — ${paymentSource === 'shift_drawer' ? 'درج الوردية' : 'الخزنة الرئيسية'})` : ''}${note ? ' — ' + note : ''}`);
      saveState();
      closeModal('modal-supplier-payment');
      renderSuppliers();
      if (typeof renderAdminReports === 'function') renderAdminReports();
      showToast(`تم تسجيل ${actionLabel} بقيمة ${formatEGP(amount)} للمورد "${s.name}"`);
    }

    function openSupplierStatementModal(id) {
      const s = (state.suppliers || []).find(x => String(x.id) === String(id));
      if (!s) return;
      const stats = getSupplierStats(s.id);

      document.getElementById('sup-stmt-subtitle').textContent = `${s.name}${s.category ? ` — ${s.category}` : ''}${s.phone ? ` (${s.phone})` : ''}`;
      document.getElementById('sup-stmt-purchases').textContent = formatEGP(stats.totalPurchases);
      document.getElementById('sup-stmt-paid').textContent = formatEGP(stats.totalPaid);

      const balEl = document.getElementById('sup-stmt-balance');
      const balCard = document.getElementById('sup-stmt-balance-card');
      if (stats.balance > 0.01) {
        balEl.textContent = `مديونية: ${formatEGP(stats.balance)}`;
        balEl.className = 'text-lg font-black text-rose-700 mt-0.5';
        balCard.className = 'p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-center';
      } else if (stats.balance < -0.01) {
        balEl.textContent = `رصيد دائن: ${formatEGP(Math.abs(stats.balance))}`;
        balEl.className = 'text-lg font-black text-blue-700 mt-0.5';
        balCard.className = 'p-3.5 rounded-2xl bg-blue-50 border border-blue-200 text-center';
      } else {
        balEl.textContent = '0.00 ج.م (خالص)';
        balEl.className = 'text-lg font-black text-emerald-700 mt-0.5';
        balCard.className = 'p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-center';
      }

      const txs = (state.supplierTransactions || [])
        .filter(tx => tx && String(tx.supplierId) === String(s.id))
        .slice()
        .sort((a, b) => (Number(a.timestamp) || 0) - (Number(b.timestamp) || 0));

      const tbody = document.getElementById('sup-stmt-tbody');
      if (!txs.length) {
        tbody.innerHTML = `
          <tr>
            <td colspan="8" class="py-8 text-center text-slate-400 font-bold">
              لا توجد حركات مسجلة لهذا المورد حتى الآن.
            </td>
          </tr>
        `;
      } else {
        let runningBalance = 0;
        tbody.innerHTML = txs.map(tx => {
          const isPurchase = tx.type === 'purchase';
          const amt = Number(tx.amount) || 0;
          const paid = isPurchase ? (Number(tx.paidNow) || 0) : (tx.type === 'deduction' ? 0 : amt);
          if (isPurchase) {
            runningBalance += (amt - paid);
          } else {
            runningBalance -= amt;
          }

          const typeBadge = isPurchase
            ? '<span class="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-amber-100 text-amber-900">فاتورة شراء</span>'
            : tx.type === 'payment'
              ? '<span class="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-100 text-emerald-800">سداد دفعة من الحساب</span>'
              : tx.type === 'advance'
                ? '<span class="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-blue-100 text-blue-800">عربون / دفعة مقدمة</span>'
                : '<span class="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-rose-100 text-rose-800">خصم / مرتجع تالف</span>';

          const balText = runningBalance > 0.01
            ? `<span class="font-extrabold text-rose-600">${formatEGP(runningBalance)}</span>`
            : runningBalance < -0.01
              ? `<span class="font-extrabold text-blue-700">رصيد لنا ${formatEGP(Math.abs(runningBalance))}</span>`
              : `<span class="font-extrabold text-emerald-700">0.00 ج.م</span>`;
          const paymentSourceLabel = tx.paymentSource === 'shift_drawer' ? 'درج الوردية' : 'الخزنة الرئيسية';
          const paymentLabel = [tx.paymentMethod || '—', paid > 0 ? paymentSourceLabel : ''].filter(Boolean).join(' — ');

          return `
            <tr class="hover:bg-slate-50/70">
              <td class="py-2.5 px-3 font-semibold text-slate-600 whitespace-nowrap">${formatDateTime(tx.timestamp)}</td>
              <td class="py-2.5 px-3 whitespace-nowrap">${typeBadge}</td>
              <td class="py-2.5 px-3 font-bold text-slate-800 whitespace-nowrap">${isPurchase || tx.type === 'deduction' ? formatEGP(amt) : '—'}</td>
              <td class="py-2.5 px-3 font-extrabold text-emerald-700 whitespace-nowrap">${paid > 0 ? formatEGP(paid) : '—'}</td>
              <td class="py-2.5 px-3 whitespace-nowrap">${balText}</td>
              <td class="py-2.5 px-3 font-bold text-slate-700 whitespace-nowrap">${escapeHtml(paymentLabel)}</td>
              <td class="py-2.5 px-3 font-semibold text-slate-600 whitespace-nowrap">${escapeHtml(tx.user || '—')}</td>
              <td class="py-2.5 px-3 text-slate-600">${escapeHtml(tx.note || '—')}</td>
            </tr>
          `;
        }).join('');
      }

      openModal('modal-supplier-statement');
    }

    // ==================== RECIPES (BOM) & COST ENGINE (PHASE 2) ====================
    function calculateRecipeCost(recipeArr) {
      if (!Array.isArray(recipeArr) || !recipeArr.length) return 0;
      const invList = Array.isArray(state.inventory) ? state.inventory : [];
      let total = 0;
      recipeArr.forEach(entry => {
        if (!entry || entry.itemId === undefined || entry.itemId === null) return;
        const qty = Number(entry.qty) || 0;
        if (qty <= 0) return;
        const invItem = invList.find(i => String(i.id) === String(entry.itemId));
        if (!invItem) return;
        total += qty * (Number(invItem.unitCost) || 0);
      });
      return total;
    }

    function getMenuItemCost(menuItem, sizeKey = null, selectedModifiers = []) {
      if (!menuItem) return 0;
      const sizes = (state.modifiers && Array.isArray(state.modifiers.sizes)) ? state.modifiers.sizes : DEFAULT_MODIFIERS.sizes;
      const addonsList = (state.modifiers && Array.isArray(state.modifiers.addons)) ? state.modifiers.addons : DEFAULT_MODIFIERS.addons;
      const sizeRecipes = (menuItem.sizeRecipes && typeof menuItem.sizeRecipes === 'object') ? menuItem.sizeRecipes : {};

      let resolvedSizeRecipe = null;
      if (sizeKey) {
        const candidateKeys = [];
        if (typeof sizeKey === 'object') {
          if (sizeKey.id) candidateKeys.push(String(sizeKey.id));
          if (sizeKey.label) {
            candidateKeys.push(String(sizeKey.label));
            const matchedSz = sizes.find(s => s.label === sizeKey.label);
            if (matchedSz && matchedSz.id) candidateKeys.push(String(matchedSz.id));
          }
        } else {
          const strKey = String(sizeKey);
          candidateKeys.push(strKey);
          const matchedSz = sizes.find(s => s.id === strKey || s.label === strKey);
          if (matchedSz && matchedSz.id) candidateKeys.push(String(matchedSz.id));
        }
        for (const k of candidateKeys) {
          if (Array.isArray(sizeRecipes[k]) && sizeRecipes[k].length > 0) {
            resolvedSizeRecipe = sizeRecipes[k];
            break;
          }
        }
      }

      let baseCost = 0;
      if (resolvedSizeRecipe) {
        baseCost = calculateRecipeCost(resolvedSizeRecipe);
      } else if (Array.isArray(menuItem.recipe) && menuItem.recipe.length > 0) {
        baseCost = calculateRecipeCost(menuItem.recipe);
      } else {
        baseCost = Number(menuItem.cost) || 0;
      }

      let modifiersCost = 0;
      const modRecipes = (state.modifierRecipes && typeof state.modifierRecipes === 'object') ? state.modifierRecipes : {};
      if (Array.isArray(selectedModifiers) && selectedModifiers.length) {
        selectedModifiers.forEach(mod => {
          if (!mod) return;
          const keys = [];
          if (typeof mod === 'object') {
            if (mod.id) keys.push(String(mod.id));
            if (mod.label) {
              const matchedAd = addonsList.find(a => a.label === mod.label);
              if (matchedAd && matchedAd.id) keys.push(String(matchedAd.id));
              keys.push(String(mod.label));
            }
          } else {
            const s = String(mod);
            keys.push(s);
            const matchedAd = addonsList.find(a => a.id === s || a.label === s);
            if (matchedAd && matchedAd.id) keys.push(String(matchedAd.id));
          }
          for (const k of keys) {
            if (Array.isArray(modRecipes[k]) && modRecipes[k].length > 0) {
              modifiersCost += calculateRecipeCost(modRecipes[k]);
              break;
            }
          }
        });
      }

      return Number((baseCost + modifiersCost).toFixed(2));
    }

    function syncMenuCostsFromRecipes() {
      if (!Array.isArray(state.menu)) return;
      state.menu.forEach(item => {
        if (item && Array.isArray(item.recipe) && item.recipe.length > 0) {
          item.cost = Number(calculateRecipeCost(item.recipe).toFixed(2));
        }
      });
    }

    function getNonRegularDrinkSizes() {
      const sizes = (state.modifiers && Array.isArray(state.modifiers.sizes) && state.modifiers.sizes.length)
        ? state.modifiers.sizes
        : DEFAULT_MODIFIERS.sizes;
      return sizes.filter((sz, idx) => {
        if (sz.id === 'sz-reg' || sz.label === 'عادي') return false;
        if (idx === 0 && Number(sz.price) === 0 && !sizes.some(s => s.id === 'sz-reg' || s.label === 'عادي')) return false;
        return true;
      });
    }

    function populateRecipeInventorySelect(selectId) {
      const sel = document.getElementById(selectId);
      if (!sel) return;
      const items = Array.isArray(state.inventory) ? state.inventory : [];
      if (!items.length) {
        sel.innerHTML = `<option value="">-- لا توجد خامات بالمخزن --</option>`;
        return;
      }
      sel.innerHTML = `<option value="">-- اختر خامة --</option>` + items.map(i =>
        `<option value="${escapeHtml(i.id)}">${escapeHtml(i.name)} (${escapeHtml(i.unit)})</option>`
      ).join('');
    }

    function openRecipeModal(itemId) {
      const item = state.menu.find(m => m.id === itemId);
      if (!item) return;

      const sizeRecipesCopy = {};
      if (item.sizeRecipes && typeof item.sizeRecipes === 'object') {
        Object.keys(item.sizeRecipes).forEach(k => {
          sizeRecipesCopy[k] = normalizeRecipeArray(item.sizeRecipes[k]);
        });
      }

      state.recipeDraft = {
        itemId: item.id,
        activeSizeKey: '__base__',
        base: normalizeRecipeArray(item.recipe),
        sizes: sizeRecipesCopy
      };

      document.getElementById('recipe-item-icon').textContent = item.icon || '☕';
      document.getElementById('recipe-item-name').textContent = `وصفة: ${item.name}`;
      document.getElementById('recipe-item-price').textContent = `سعر البيع الأساسي: ${item.price} ج.م`;
      document.getElementById('recipe-qty-input').value = '';
      populateRecipeInventorySelect('recipe-inv-select');

      renderRecipeModalBody();
      openModal('modal-recipe');
    }

    function switchRecipeSizeTab(sizeKey) {
      if (!state.recipeDraft) return;
      state.recipeDraft.activeSizeKey = sizeKey;
      document.getElementById('recipe-qty-input').value = '';
      renderRecipeModalBody();
    }

    function getActiveRecipeDraftList() {
      if (!state.recipeDraft) return [];
      const key = state.recipeDraft.activeSizeKey;
      if (key === '__base__') return state.recipeDraft.base;
      if (!Array.isArray(state.recipeDraft.sizes[key])) {
        state.recipeDraft.sizes[key] = [];
      }
      return state.recipeDraft.sizes[key];
    }

    function copyBaseRecipeToActiveSize() {
      if (!state.recipeDraft || state.recipeDraft.activeSizeKey === '__base__') return;
      if (!state.recipeDraft.base.length) {
        showToast('لا توجد مكونات في الحجم العادي لنسخها', 'info');
        return;
      }
      state.recipeDraft.sizes[state.recipeDraft.activeSizeKey] = state.recipeDraft.base.map(e => ({ ...e }));
      renderRecipeModalBody();
      showToast('تم نسخ مكونات الحجم العادي بنجاح');
    }

    function renderRecipeModalBody() {
      if (!state.recipeDraft) return;
      const item = state.menu.find(m => m.id === state.recipeDraft.itemId);
      if (!item) return;

      const activeKey = state.recipeDraft.activeSizeKey;
      const extraSizes = getNonRegularDrinkSizes();
      const tabsEl = document.getElementById('recipe-size-tabs');

      const baseCount = state.recipeDraft.base.length;
      const tabsHtml = [
        `<button type="button" onclick="switchRecipeSizeTab('__base__')" class="px-3.5 py-2 rounded-xl text-xs font-extrabold border-2 transition ${
          activeKey === '__base__'
            ? 'border-amber-500 bg-amber-50 text-amber-900'
            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
        }">الحجم العادي (الأساسي)${baseCount ? ` <span class="mr-1 px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px]">${baseCount}</span>` : ''}</button>`
      ];

      extraSizes.forEach(sz => {
        const cnt = Array.isArray(state.recipeDraft.sizes[sz.id]) ? state.recipeDraft.sizes[sz.id].length : 0;
        const isActive = activeKey === sz.id;
        tabsHtml.push(`
          <button type="button" onclick="switchRecipeSizeTab('${escapeHtml(sz.id)}')" class="px-3.5 py-2 rounded-xl text-xs font-extrabold border-2 transition ${
            isActive
              ? 'border-amber-500 bg-amber-50 text-amber-900'
              : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
          }">${escapeHtml(sz.label)}${Number(sz.price) > 0 ? ` (+${sz.price} ج.م)` : ''}${cnt ? ` <span class="mr-1 px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px]">${cnt}</span>` : ''}</button>
        `);
      });
      tabsEl.innerHTML = tabsHtml.join('');

      const copyBtn = document.getElementById('recipe-copy-base-btn');
      if (copyBtn) {
        copyBtn.classList.toggle('hidden', activeKey === '__base__');
      }

      const list = getActiveRecipeDraftList();
      const invList = Array.isArray(state.inventory) ? state.inventory : [];
      const tbody = document.getElementById('recipe-ingredients-tbody');

      if (!list.length) {
        tbody.innerHTML = `<tr><td colspan="4" class="py-6 text-center text-xs font-bold text-slate-400">لا توجد مكونات مضافة لهذا الحجم بعد</td></tr>`;
      } else {
        tbody.innerHTML = list.map((entry, idx) => {
          const invItem = invList.find(i => String(i.id) === String(entry.itemId));
          const subCost = invItem ? (Number(entry.qty) || 0) * (Number(invItem.unitCost) || 0) : 0;
          return `
            <tr class="hover:bg-slate-50">
              <td class="py-2.5 px-3 font-extrabold text-slate-800 text-xs">
                ${invItem ? escapeHtml(invItem.name) : `<span class="text-rose-600">خامة محذوفة</span>`}
              </td>
              <td class="py-2.5 px-3 font-bold text-slate-700 text-xs">
                ${formatInvQty(entry.qty)} ${invItem ? escapeHtml(invItem.unit) : ''}
              </td>
              <td class="py-2.5 px-3 font-black text-slate-900 text-xs">
                ${subCost.toFixed(2)} ج.م
              </td>
              <td class="py-2.5 px-3 text-center">
                <button type="button" onclick="removeRecipeIngredient(${idx})" class="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-extrabold transition">🗑️</button>
              </td>
            </tr>
          `;
        }).join('');
      }

      const activeSizeObj = activeKey === '__base__' ? null : extraSizes.find(s => s.id === activeKey);
      const sellingPrice = (Number(item.price) || 0) + (activeSizeObj ? (Number(activeSizeObj.price) || 0) : 0);
      const recipeCost = calculateRecipeCost(list);
      const profit = sellingPrice - recipeCost;
      const marginPct = sellingPrice > 0 ? (profit / sellingPrice) * 100 : 0;
      const marginColor = marginPct >= 60 ? 'text-emerald-400' : (marginPct >= 35 ? 'text-amber-400' : 'text-rose-400');

      document.getElementById('recipe-summary-cost').textContent = `${recipeCost.toFixed(2)} ج.م`;
      document.getElementById('recipe-summary-price').textContent = `${sellingPrice.toFixed(2)} ج.م`;
      const profitEl = document.getElementById('recipe-summary-profit');
      profitEl.textContent = `${profit.toFixed(2)} ج.م`;
      profitEl.className = `text-base font-black mt-0.5 ${profit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`;
      const marginEl = document.getElementById('recipe-summary-margin');
      marginEl.textContent = `${marginPct.toFixed(1)}%`;
      marginEl.className = `text-base font-black mt-0.5 ${marginColor}`;
    }

    function addRecipeIngredient() {
      if (!state.recipeDraft) return;
      const sel = document.getElementById('recipe-inv-select');
      const qtyInput = document.getElementById('recipe-qty-input');
      const itemId = sel ? String(sel.value || '').trim() : '';
      const qty = Number(qtyInput ? qtyInput.value : 0);

      if (!itemId) {
        showToast('يرجى اختيار خامة من المخزن أولاً', 'error');
        return;
      }
      if (isNaN(qty) || qty <= 0) {
        showToast('يرجى إدخال كمية صحيحة أكبر من صفر', 'error');
        return;
      }

      const list = getActiveRecipeDraftList();
      const existing = list.find(e => String(e.itemId) === itemId);
      if (existing) {
        existing.qty = Number((existing.qty + qty).toFixed(4));
      } else {
        list.push({ itemId, qty });
      }

      qtyInput.value = '';
      renderRecipeModalBody();
    }

    function removeRecipeIngredient(idx) {
      if (!state.recipeDraft) return;
      const list = getActiveRecipeDraftList();
      list.splice(idx, 1);
      renderRecipeModalBody();
    }

    function saveItemRecipe() {
      if (!state.recipeDraft) return;
      const item = state.menu.find(m => m.id === state.recipeDraft.itemId);
      if (!item) return;

      item.recipe = normalizeRecipeArray(state.recipeDraft.base);
      const cleanedSizes = {};
      Object.keys(state.recipeDraft.sizes || {}).forEach(k => {
        const arr = normalizeRecipeArray(state.recipeDraft.sizes[k]);
        if (arr.length) cleanedSizes[k] = arr;
      });
      item.sizeRecipes = cleanedSizes;

      syncMenuCostsFromRecipes();
      const sizesCount = Object.keys(cleanedSizes).length;
      logAudit('حفظ وصفة صنف', `حفظ وصفة "${item.name}" (العادي: ${item.recipe.length} مكون، أحجام إضافية: ${sizesCount}، التكلفة: ${item.cost} ج.م)`);
      saveState();
      state.recipeDraft = null;
      closeModal('modal-recipe');
      renderMenuManagement();
      showToast(`تم حفظ وصفة "${item.name}" بنجاح`);
    }

    function openModifierRecipesModal() {
      const addons = (state.modifiers && Array.isArray(state.modifiers.addons)) ? state.modifiers.addons : [];
      const draftMap = {};
      Object.keys(state.modifierRecipes || {}).forEach(k => {
        draftMap[k] = normalizeRecipeArray(state.modifierRecipes[k]);
      });

      state.modifierRecipeDraft = {
        activeAddonId: addons.length ? addons[0].id : null,
        recipes: draftMap
      };

      document.getElementById('mod-recipe-qty-input').value = '';
      populateRecipeInventorySelect('mod-recipe-inv-select');
      renderModifierRecipeModalBody();
      openModal('modal-modifier-recipes');
    }

    function selectModifierRecipeTab(addonId) {
      if (!state.modifierRecipeDraft) return;
      state.modifierRecipeDraft.activeAddonId = addonId;
      document.getElementById('mod-recipe-qty-input').value = '';
      renderModifierRecipeModalBody();
    }

    function renderModifierRecipeModalBody() {
      if (!state.modifierRecipeDraft) return;
      const addons = (state.modifiers && Array.isArray(state.modifiers.addons)) ? state.modifiers.addons : [];
      const tabsEl = document.getElementById('mod-recipe-tabs');
      const editorWrap = document.getElementById('mod-recipe-editor-wrap');

      if (!addons.length) {
        tabsEl.innerHTML = `<p class="text-xs font-bold text-slate-400 py-2">لا توجد إضافات مسجلة حالياً. أضف إضافات من قسم "إدارة الأحجام والإضافات" أولاً.</p>`;
        if (editorWrap) editorWrap.classList.add('hidden');
        return;
      }

      if (editorWrap) editorWrap.classList.remove('hidden');
      if (!state.modifierRecipeDraft.activeAddonId || !addons.some(a => a.id === state.modifierRecipeDraft.activeAddonId)) {
        state.modifierRecipeDraft.activeAddonId = addons[0].id;
      }

      const activeId = state.modifierRecipeDraft.activeAddonId;
      const activeAddon = addons.find(a => a.id === activeId) || addons[0];

      tabsEl.innerHTML = addons.map(ad => {
        const cnt = Array.isArray(state.modifierRecipeDraft.recipes[ad.id]) ? state.modifierRecipeDraft.recipes[ad.id].length : 0;
        const isActive = ad.id === activeAddon.id;
        return `
          <button type="button" onclick="selectModifierRecipeTab('${escapeHtml(ad.id)}')" class="px-3.5 py-2 rounded-xl text-xs font-extrabold border-2 transition ${
            isActive
              ? 'border-amber-500 bg-amber-50 text-amber-900'
              : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
          }">${escapeHtml(ad.label)} (+${Number(ad.price) || 0} ج.م)${cnt ? ` <span class="mr-1 px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px]">${cnt}</span>` : ''}</button>
        `;
      }).join('');

      document.getElementById('mod-recipe-active-title').textContent = `➕ إضافة مكون لـ "${activeAddon.label}"`;
      document.getElementById('mod-recipe-active-price').textContent = `سعر الإضافة: +${Number(activeAddon.price) || 0} ج.م`;

      if (!Array.isArray(state.modifierRecipeDraft.recipes[activeAddon.id])) {
        state.modifierRecipeDraft.recipes[activeAddon.id] = [];
      }
      const list = state.modifierRecipeDraft.recipes[activeAddon.id];
      const invList = Array.isArray(state.inventory) ? state.inventory : [];
      const tbody = document.getElementById('mod-recipe-ingredients-tbody');

      if (!list.length) {
        tbody.innerHTML = `<tr><td colspan="4" class="py-6 text-center text-xs font-bold text-slate-400">لا توجد خامات مرتبطة بهذه الإضافة بعد</td></tr>`;
      } else {
        tbody.innerHTML = list.map((entry, idx) => {
          const invItem = invList.find(i => String(i.id) === String(entry.itemId));
          const subCost = invItem ? (Number(entry.qty) || 0) * (Number(invItem.unitCost) || 0) : 0;
          return `
            <tr class="hover:bg-slate-50">
              <td class="py-2.5 px-3 font-extrabold text-slate-800 text-xs">
                ${invItem ? escapeHtml(invItem.name) : `<span class="text-rose-600">خامة محذوفة</span>`}
              </td>
              <td class="py-2.5 px-3 font-bold text-slate-700 text-xs">
                ${formatInvQty(entry.qty)} ${invItem ? escapeHtml(invItem.unit) : ''}
              </td>
              <td class="py-2.5 px-3 font-black text-slate-900 text-xs">
                ${subCost.toFixed(2)} ج.م
              </td>
              <td class="py-2.5 px-3 text-center">
                <button type="button" onclick="removeModifierRecipeIngredient(${idx})" class="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-extrabold transition">🗑️</button>
              </td>
            </tr>
          `;
        }).join('');
      }

      const addonPrice = Number(activeAddon.price) || 0;
      const addonCost = calculateRecipeCost(list);
      const profit = addonPrice - addonCost;
      const marginPct = addonPrice > 0 ? (profit / addonPrice) * 100 : 0;
      const marginColor = marginPct >= 60 ? 'text-emerald-400' : (marginPct >= 35 ? 'text-amber-400' : 'text-rose-400');

      document.getElementById('mod-recipe-summary-cost').textContent = `${addonCost.toFixed(2)} ج.م`;
      document.getElementById('mod-recipe-summary-price').textContent = `${addonPrice.toFixed(2)} ج.م`;
      const profitEl = document.getElementById('mod-recipe-summary-profit');
      profitEl.textContent = `${profit.toFixed(2)} ج.م`;
      profitEl.className = `text-base font-black mt-0.5 ${profit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`;
      const marginEl = document.getElementById('mod-recipe-summary-margin');
      marginEl.textContent = `${marginPct.toFixed(1)}%`;
      marginEl.className = `text-base font-black mt-0.5 ${marginColor}`;
    }

    function addModifierRecipeIngredient() {
      if (!state.modifierRecipeDraft || !state.modifierRecipeDraft.activeAddonId) return;
      const sel = document.getElementById('mod-recipe-inv-select');
      const qtyInput = document.getElementById('mod-recipe-qty-input');
      const itemId = sel ? String(sel.value || '').trim() : '';
      const qty = Number(qtyInput ? qtyInput.value : 0);

      if (!itemId) {
        showToast('يرجى اختيار خامة من المخزن أولاً', 'error');
        return;
      }
      if (isNaN(qty) || qty <= 0) {
        showToast('يرجى إدخال كمية صحيحة أكبر من صفر', 'error');
        return;
      }

      const id = state.modifierRecipeDraft.activeAddonId;
      if (!Array.isArray(state.modifierRecipeDraft.recipes[id])) {
        state.modifierRecipeDraft.recipes[id] = [];
      }
      const list = state.modifierRecipeDraft.recipes[id];
      const existing = list.find(e => String(e.itemId) === itemId);
      if (existing) {
        existing.qty = Number((existing.qty + qty).toFixed(4));
      } else {
        list.push({ itemId, qty });
      }

      qtyInput.value = '';
      renderModifierRecipeModalBody();
    }

    function removeModifierRecipeIngredient(idx) {
      if (!state.modifierRecipeDraft || !state.modifierRecipeDraft.activeAddonId) return;
      const list = state.modifierRecipeDraft.recipes[state.modifierRecipeDraft.activeAddonId];
      if (!Array.isArray(list)) return;
      list.splice(idx, 1);
      renderModifierRecipeModalBody();
    }

    function saveModifierRecipes() {
      if (!state.modifierRecipeDraft) return;
      const cleaned = {};
      Object.keys(state.modifierRecipeDraft.recipes || {}).forEach(k => {
        const arr = normalizeRecipeArray(state.modifierRecipeDraft.recipes[k]);
        if (arr.length) cleaned[k] = arr;
      });
      state.modifierRecipes = cleaned;
      const configuredCount = Object.keys(cleaned).length;
      logAudit('حفظ وصفات الإضافات', `تحديث وصفات الإضافات الاختيارية (${configuredCount} إضافة مرتبطة بالخامات)`);
      saveState();
      state.modifierRecipeDraft = null;
      closeModal('modal-modifier-recipes');
      showToast('تم حفظ وصفات الإضافات بنجاح');
    }

    // ==================== INVENTORY PHASE 3: AUTO DEDUCTION, SMART VOID & STOCKTAKE ====================
    function computeOrderInventoryUsage(orderItems) {
      if (!Array.isArray(orderItems) || !orderItems.length) return [];
      const invList = Array.isArray(state.inventory) ? state.inventory : [];
      const menuList = Array.isArray(state.menu) ? state.menu : [];
      const sizes = (state.modifiers && Array.isArray(state.modifiers.sizes)) ? state.modifiers.sizes : DEFAULT_MODIFIERS.sizes;
      const addonsList = (state.modifiers && Array.isArray(state.modifiers.addons)) ? state.modifiers.addons : DEFAULT_MODIFIERS.addons;
      const modRecipes = (state.modifierRecipes && typeof state.modifierRecipes === 'object') ? state.modifierRecipes : {};

      const totalsMap = new Map();
      const addRecipeUsage = (recipeArr, multiplier) => {
        if (!Array.isArray(recipeArr) || !recipeArr.length || multiplier <= 0) return;
        recipeArr.forEach(entry => {
          if (!entry || entry.itemId === undefined || entry.itemId === null) return;
          const entryQty = Number(entry.qty) || 0;
          if (entryQty <= 0) return;
          const key = String(entry.itemId);
          totalsMap.set(key, (totalsMap.get(key) || 0) + (entryQty * multiplier));
        });
      };

      orderItems.forEach(orderItem => {
        if (!orderItem) return;
        const itemQty = Number(orderItem.qty) || 0;
        if (itemQty <= 0) return;

        const menuItem = menuList.find(m => String(m.id) === String(orderItem.id));
        if (menuItem) {
          const sizeRecipes = (menuItem.sizeRecipes && typeof menuItem.sizeRecipes === 'object') ? menuItem.sizeRecipes : {};
          let resolvedSizeRecipe = null;
          if (orderItem.size) {
            const candidateKeys = [];
            if (typeof orderItem.size === 'object') {
              if (orderItem.size.id) candidateKeys.push(String(orderItem.size.id));
              if (orderItem.size.label) {
                candidateKeys.push(String(orderItem.size.label));
                const matchedSz = sizes.find(s => s.label === orderItem.size.label);
                if (matchedSz && matchedSz.id) candidateKeys.push(String(matchedSz.id));
              }
            } else {
              const strKey = String(orderItem.size);
              candidateKeys.push(strKey);
              const matchedSz = sizes.find(s => s.id === strKey || s.label === strKey);
              if (matchedSz && matchedSz.id) candidateKeys.push(String(matchedSz.id));
            }
            for (const k of candidateKeys) {
              if (Array.isArray(sizeRecipes[k]) && sizeRecipes[k].length > 0) {
                resolvedSizeRecipe = sizeRecipes[k];
                break;
              }
            }
          }

          if (resolvedSizeRecipe) {
            addRecipeUsage(resolvedSizeRecipe, itemQty);
          } else if (Array.isArray(menuItem.recipe) && menuItem.recipe.length > 0) {
            addRecipeUsage(menuItem.recipe, itemQty);
          }
        }

        if (Array.isArray(orderItem.addons) && orderItem.addons.length) {
          orderItem.addons.forEach(mod => {
            if (!mod) return;
            const keys = [];
            if (typeof mod === 'object') {
              if (mod.id) keys.push(String(mod.id));
              if (mod.label) {
                const matchedAd = addonsList.find(a => a.label === mod.label);
                if (matchedAd && matchedAd.id) keys.push(String(matchedAd.id));
                keys.push(String(mod.label));
              }
            } else {
              const s = String(mod);
              keys.push(s);
              const matchedAd = addonsList.find(a => a.id === s || a.label === s);
              if (matchedAd && matchedAd.id) keys.push(String(matchedAd.id));
            }
            for (const k of keys) {
              if (Array.isArray(modRecipes[k]) && modRecipes[k].length > 0) {
                addRecipeUsage(modRecipes[k], itemQty);
                break;
              }
            }
          });
        }
      });

      const result = [];
      totalsMap.forEach((rawQty, itemId) => {
        const invItem = invList.find(i => String(i.id) === String(itemId));
        if (!invItem || rawQty <= 0) return;
        const cleanQty = Number(rawQty.toFixed(6));
        result.push({
          itemId: invItem.id,
          itemName: invItem.name,
          unit: invItem.unit,
          qty: cleanQty,
          unitCost: Number(invItem.unitCost) || 0
        });
      });

      return result;
    }

    function deductInventoryForOrder(order) {
      if (!order || !Array.isArray(order.items)) return;
      const usageList = computeOrderInventoryUsage(order.items);
      if (!usageList.length) return;

      const now = Date.now();
      const actor = state.currentUser ? state.currentUser.name : 'النظام';
      const orderRef = order.orderNo !== undefined && order.orderNo !== null ? order.orderNo : (order.id ?? '');
      const noteText = (order.isComp ? 'ضيافة إدارة - فاتورة #' : 'بيع - فاتورة #') + orderRef;
      const batchLogs = [];

      usageList.forEach(usage => {
        const invItem = state.inventory.find(i => String(i.id) === String(usage.itemId));
        if (!invItem) return;
        invItem.stock = Number(((Number(invItem.stock) || 0) - usage.qty).toFixed(6));
        invItem.updatedAt = now;
        const logId = 'invlog_' + now + '_' + Math.random().toString(36).slice(2, 6);
        const logEntry = {
          id: logId,
          refId: orderRef !== '' ? ('order_' + orderRef) : logId,
          reason: 'sale',
          timestamp: now,
          itemId: invItem.id,
          itemName: usage.itemName,
          unit: usage.unit,
          type: 'sale',
          qtyDelta: -usage.qty,
          newStock: invItem.stock,
          unitCost: usage.unitCost,
          totalValue: -(usage.qty * usage.unitCost),
          user: actor,
          note: noteText
        };
        state.inventoryLogs.unshift(logEntry);
        batchLogs.push(logEntry);
      });

      if (batchLogs.length && typeof insertInventoryLogBatch === 'function') {
        insertInventoryLogBatch(batchLogs);
      }

      order.inventoryDeductions = usageList;
      order.inventoryVoidAction = null;

      updateInventoryLowStockBadge();
      const invView = document.getElementById('view-inventory');
      if (invView && !invView.classList.contains('hidden')) {
        renderInventory();
      }
    }

    function openVoidInventoryModal(ord, adminUser) {
      if (!ord) return;
      const orderRef = ord.orderNo !== undefined && ord.orderNo !== null ? ord.orderNo : (ord.id ?? '');
      state.pendingVoidInventory = { orderNo: ord.orderNo, adminUser };

      const qEl = document.getElementById('void-inv-question');
      const subEl = document.getElementById('void-inv-subtitle');
      const listEl = document.getElementById('void-inv-items-summary');

      if (qEl) qEl.textContent = `هل تم تحضير مشروبات الفاتورة #${orderRef} بالفعل؟`;
      if (subEl) subEl.textContent = `الفاتورة #${orderRef} — القيمة: ${formatEGP(ord.total)} | موافقة: ${adminUser.name}`;
      if (listEl) {
        const deductions = Array.isArray(ord.inventoryDeductions) ? ord.inventoryDeductions : [];
        listEl.innerHTML = deductions.map(d => `
          <div class="px-3 py-2 flex items-center justify-between gap-2 bg-white">
            <span class="font-extrabold text-slate-800">${escapeHtml(d.itemName)}</span>
            <span class="font-bold text-slate-600">${formatInvQty(d.qty)} ${escapeHtml(d.unit)} <span class="text-slate-400">(${formatEGP((Number(d.qty) || 0) * (Number(d.unitCost) || 0))})</span></span>
          </div>
        `).join('');
      }

      openModal('modal-void-inventory');
    }

    function confirmVoidInventoryAction(action) {
      if (!state.pendingVoidInventory) return;
      const { orderNo, adminUser } = state.pendingVoidInventory;
      const ord = state.completedOrders.find(o => o.orderNo === orderNo);
      if (!ord || ord.voided) {
        closeModal('modal-void-inventory');
        return;
      }

      const deductions = Array.isArray(ord.inventoryDeductions) ? ord.inventoryDeductions : [];
      const orderRef = ord.orderNo !== undefined && ord.orderNo !== null ? ord.orderNo : (ord.id ?? '');
      const now = Date.now();
      const actor = adminUser ? adminUser.name : (state.currentUser ? state.currentUser.name : 'النظام');

      if (action === 'restock') {
        const batchLogs = [];
        deductions.forEach(d => {
          const qty = Number(d.qty) || 0;
          const unitCost = Number(d.unitCost) || 0;
          if (qty <= 0) return;
          const invItem = state.inventory.find(i => String(i.id) === String(d.itemId));
          if (!invItem) return;
          invItem.stock = Number(((Number(invItem.stock) || 0) + qty).toFixed(6));
          invItem.updatedAt = now;
          const logId = 'invlog_' + now + '_' + Math.random().toString(36).slice(2, 6);
          const logEntry = {
            id: logId,
            refId: orderRef !== '' ? ('void_' + orderRef) : logId,
            reason: 'void_return',
            timestamp: now,
            itemId: invItem.id,
            itemName: invItem.name,
            unit: invItem.unit,
            type: 'adjust',
            qtyDelta: qty,
            newStock: invItem.stock,
            unitCost,
            totalValue: qty * unitCost,
            user: actor,
            note: 'استرجاع إلغاء فاتورة #' + orderRef
          };
          state.inventoryLogs.unshift(logEntry);
          batchLogs.push(logEntry);
        });
        if (batchLogs.length && typeof insertInventoryLogBatch === 'function') {
          insertInventoryLogBatch(batchLogs);
        }
        ord.inventoryVoidAction = 'restocked';
        logAudit('استرجاع خامات إلغاء فاتورة', `تم إرجاع خامات الفاتورة #${orderRef} للمخزن (${deductions.length} خامة) بواسطة ${actor}`);
        closeModal('modal-void-inventory');
        finalizeVoidInvoice(ord, adminUser, `تم إلغاء الفاتورة #${orderRef} وإرجاع الخامات للمخزن`);
      } else if (action === 'waste') {
        let totalWasteVal = 0;
        const batchLogs = [];
        deductions.forEach(d => {
          const qty = Number(d.qty) || 0;
          const unitCost = Number(d.unitCost) || 0;
          if (qty <= 0) return;
          const invItem = state.inventory.find(i => String(i.id) === String(d.itemId));
          const currentStock = invItem ? (Number(invItem.stock) || 0) : 0;
          const lossVal = qty * unitCost;
          totalWasteVal += lossVal;
          const logId = 'invlog_' + now + '_' + Math.random().toString(36).slice(2, 6);
          const logEntry = {
            id: logId,
            refId: orderRef !== '' ? ('void_waste_' + orderRef) : logId,
            reason: 'waste',
            timestamp: now,
            itemId: invItem ? invItem.id : d.itemId,
            itemName: invItem ? invItem.name : d.itemName,
            unit: invItem ? invItem.unit : d.unit,
            type: 'waste',
            qtyDelta: 0,
            newStock: currentStock,
            unitCost,
            totalValue: -lossVal,
            user: actor,
            note: 'هالك إلغاء فاتورة بعد التحضير #' + orderRef
          };
          state.inventoryLogs.unshift(logEntry);
          batchLogs.push(logEntry);
        });
        if (batchLogs.length && typeof insertInventoryLogBatch === 'function') {
          insertInventoryLogBatch(batchLogs);
        }
        ord.inventoryVoidAction = 'waste';
        logAudit('تسجيل هالك إلغاء فاتورة', `تم تسجيل خامات الفاتورة #${orderRef} كهالك بعد التحضير بقيمة ${formatEGP(totalWasteVal)} بواسطة ${actor}`);
        closeModal('modal-void-inventory');
        finalizeVoidInvoice(ord, adminUser, `تم إلغاء الفاتورة #${orderRef} وتسجيل الخامات كهالك`);
      }
    }

    function openStocktakeModal() {
      const items = Array.isArray(state.inventory) ? state.inventory : [];
      if (!items.length) {
        showToast('لا توجد خامات في المخزن لإجراء الجرد الشامل', 'info');
        return;
      }

      const tbody = document.getElementById('stocktake-items-tbody');
      if (tbody) {
        tbody.innerHTML = items.map(item => {
          const safeId = escapeHtml(String(item.id));
          const expected = Number(item.stock) || 0;
          return `
            <tr class="hover:bg-slate-50/70 transition">
              <td class="py-2.5 px-3 font-extrabold text-slate-900">
                ${escapeHtml(item.name)}
                <div class="text-[11px] font-bold text-slate-400">${formatInvUnitCost(item.unitCost)} / ${escapeHtml(item.unit)}</div>
              </td>
              <td class="py-2.5 px-3 font-black ${expected < 0 ? 'text-rose-600' : 'text-slate-700'} whitespace-nowrap">
                ${formatInvQty(expected)} <span class="text-xs font-bold text-slate-400">${escapeHtml(item.unit)}</span>
              </td>
              <td class="py-2.5 px-3">
                <input
                  type="number"
                  min="0"
                  step="any"
                  data-stocktake-item-id="${safeId}"
                  oninput="updateStocktakeRow('${safeId}')"
                  placeholder="${formatInvQty(expected)}"
                  class="stocktake-actual-input w-28 sm:w-32 px-3 py-1.5 rounded-xl border border-slate-300 font-extrabold text-sm outline-none focus:border-amber-500 bg-white"
                />
              </td>
              <td id="st-diff-qty-${safeId}" class="py-2.5 px-3 font-black text-slate-400 whitespace-nowrap">—</td>
              <td id="st-diff-val-${safeId}" class="py-2.5 px-3 font-extrabold text-slate-400 whitespace-nowrap">—</td>
            </tr>
          `;
        }).join('');
      }

      const noteEl = document.getElementById('stocktake-note-input');
      if (noteEl) noteEl.value = '';
      updateStocktakeSummary();
      openModal('modal-stocktake');
    }

    function updateStocktakeRow(itemId) {
      const item = state.inventory.find(i => String(i.id) === String(itemId));
      if (!item) return;
      const input = document.querySelector(`.stocktake-actual-input[data-stocktake-item-id="${CSS.escape(String(itemId))}"]`);
      const qtyCell = document.getElementById(`st-diff-qty-${itemId}`);
      const valCell = document.getElementById(`st-diff-val-${itemId}`);
      if (!input || !qtyCell || !valCell) return;

      const raw = String(input.value).trim();
      if (raw === '') {
        qtyCell.textContent = '—';
        qtyCell.className = 'py-2.5 px-3 font-black text-slate-400 whitespace-nowrap';
        valCell.textContent = '—';
        valCell.className = 'py-2.5 px-3 font-extrabold text-slate-400 whitespace-nowrap';
        updateStocktakeSummary();
        return;
      }

      const actual = Number(raw);
      if (isNaN(actual) || actual < 0) {
        qtyCell.textContent = 'قيمة غير صالحة';
        qtyCell.className = 'py-2.5 px-3 font-bold text-rose-600 whitespace-nowrap';
        valCell.textContent = '—';
        valCell.className = 'py-2.5 px-3 font-extrabold text-slate-400 whitespace-nowrap';
        updateStocktakeSummary();
        return;
      }

      const expected = Number(item.stock) || 0;
      const diff = Number((actual - expected).toFixed(6));
      const diffVal = diff * (Number(item.unitCost) || 0);
      const sign = diff > 0 ? '+' : '';
      const colorClass = diff < 0 ? 'text-rose-600' : diff > 0 ? 'text-emerald-700' : 'text-slate-500';

      qtyCell.textContent = `${sign}${formatInvQty(diff)} ${item.unit}`;
      qtyCell.className = `py-2.5 px-3 font-black ${colorClass} whitespace-nowrap`;

      const valPrefix = diffVal > 0 ? '+' : diffVal < 0 ? '-' : '';
      valCell.textContent = `${valPrefix}${formatEGP(Math.abs(diffVal))}`;
      valCell.className = `py-2.5 px-3 font-extrabold ${colorClass} whitespace-nowrap`;

      updateStocktakeSummary();
    }

    function updateStocktakeSummary() {
      const inputs = document.querySelectorAll('.stocktake-actual-input');
      let modifiedCount = 0;
      let netVariance = 0;

      inputs.forEach(inp => {
        const raw = String(inp.value).trim();
        if (raw === '') return;
        const actual = Number(raw);
        if (isNaN(actual) || actual < 0) return;
        const itemId = inp.dataset.stocktakeItemId;
        const item = state.inventory.find(i => String(i.id) === String(itemId));
        if (!item) return;
        const expected = Number(item.stock) || 0;
        const diff = Number((actual - expected).toFixed(6));
        if (diff !== 0) {
          modifiedCount += 1;
          netVariance += diff * (Number(item.unitCost) || 0);
        }
      });

      const countEl = document.getElementById('stocktake-summary-count');
      const varEl = document.getElementById('stocktake-summary-variance');
      if (countEl) countEl.textContent = String(modifiedCount);
      if (varEl) {
        const prefix = netVariance > 0 ? '+' : netVariance < 0 ? '-' : '';
        varEl.textContent = `${prefix}${formatEGP(Math.abs(netVariance))}`;
        varEl.className = netVariance < 0
          ? 'text-base font-black text-rose-600'
          : netVariance > 0
            ? 'text-base font-black text-emerald-700'
            : 'text-base font-black text-slate-800';
      }
    }

    function submitStocktake() {
      const inputs = document.querySelectorAll('.stocktake-actual-input');
      const note = String(document.getElementById('stocktake-note-input')?.value || '').trim();
      const changes = [];

      for (const inp of inputs) {
        const raw = String(inp.value).trim();
        if (raw === '') continue;
        const actual = Number(raw);
        if (isNaN(actual) || actual < 0) {
          showToast('يرجى إدخال أرصدة فعلية صحيحة (0 أو أكثر)', 'error');
          inp.focus();
          return;
        }
        const itemId = inp.dataset.stocktakeItemId;
        const invItem = state.inventory.find(i => String(i.id) === String(itemId));
        if (!invItem) continue;
        const expected = Number(invItem.stock) || 0;
        const diffQty = Number((actual - expected).toFixed(6));
        if (diffQty !== 0) {
          changes.push({ invItem, expected, actual, diffQty });
        }
      }

      if (!changes.length) {
        showToast('لا توجد فروقات مسجلة لاعتماد الجرد', 'info');
        return;
      }

      const now = Date.now();
      const actor = state.currentUser ? state.currentUser.name : 'النظام';
      const stocktakeId = 'st_' + now + '_' + Math.random().toString(36).slice(2, 6);
      const logNote = 'جرد شامل' + (note ? ' - ' + note : '');
      const recordItems = [];
      const batchLogs = [];
      let totalVarianceValue = 0;

      changes.forEach(({ invItem, expected, actual, diffQty }) => {
        const unitCost = Number(invItem.unitCost) || 0;
        const diffValue = Number((diffQty * unitCost).toFixed(2));
        totalVarianceValue += diffValue;

        invItem.stock = actual;
        invItem.updatedAt = now;

        const logEntry = {
          id: 'invlog_' + now + '_' + Math.random().toString(36).slice(2, 6),
          refId: stocktakeId,
          reason: 'stocktake',
          timestamp: now,
          itemId: invItem.id,
          itemName: invItem.name,
          unit: invItem.unit,
          type: 'adjust',
          qtyDelta: diffQty,
          newStock: actual,
          unitCost,
          totalValue: diffValue,
          user: actor,
          note: logNote
        };
        state.inventoryLogs.unshift(logEntry);
        batchLogs.push(logEntry);

        recordItems.push({
          itemId: invItem.id,
          itemName: invItem.name,
          unit: invItem.unit,
          expectedStock: expected,
          actualStock: actual,
          diffQty,
          unitCost,
          diffValue
        });
      });

      if (batchLogs.length && typeof insertInventoryLogBatch === 'function') {
        insertInventoryLogBatch(batchLogs);
      }

      totalVarianceValue = Number(totalVarianceValue.toFixed(2));
      if (!Array.isArray(state.stocktakeHistory)) state.stocktakeHistory = [];
      state.stocktakeHistory.unshift({
        id: stocktakeId,
        timestamp: now,
        user: actor,
        note,
        totalVarianceValue,
        items: recordItems
      });

      const varSign = totalVarianceValue > 0 ? '+' : totalVarianceValue < 0 ? '-' : '';
      logAudit('جرد شامل للمخزن', `تسوية ${recordItems.length} خامة بصافي فرق ${varSign}${formatEGP(Math.abs(totalVarianceValue))} بواسطة ${actor}${note ? ' — ' + note : ''}`);
      saveState();
      closeModal('modal-stocktake');
      renderInventory();
      showToast(`تم اعتماد الجرد الشامل وتسوية ${recordItems.length} خامة`);
    }

    function renderStocktakeHistory() {
      const tbody = document.getElementById('inv-stocktake-history-tbody');
      if (!tbody) return;
      const list = Array.isArray(state.stocktakeHistory) ? state.stocktakeHistory.slice(0, 20) : [];

      if (!list.length) {
        tbody.innerHTML = `
          <tr>
            <td colspan="6" class="py-6 text-center text-slate-400 font-bold">
              لا توجد عمليات جرد شامل مسجلة بعد.
            </td>
          </tr>
        `;
        return;
      }

      tbody.innerHTML = list.map(rec => {
        const val = Number(rec.totalVarianceValue) || 0;
        const valClass = val < 0 ? 'text-rose-600' : val > 0 ? 'text-emerald-700' : 'text-slate-600';
        const valPrefix = val > 0 ? '+' : val < 0 ? '-' : '';
        const itemCount = Array.isArray(rec.items) ? rec.items.length : 0;
        const safeId = escapeHtml(String(rec.id));
        return `
          <tr class="hover:bg-slate-50/70 transition">
            <td class="py-2.5 px-3 text-slate-500 font-medium whitespace-nowrap">${formatDateTime(rec.timestamp)}</td>
            <td class="py-2.5 px-3 font-bold text-slate-700">${escapeHtml(rec.user || 'النظام')}</td>
            <td class="py-2.5 px-3 font-extrabold text-slate-800">${itemCount} خامة</td>
            <td class="py-2.5 px-3 font-black ${valClass} whitespace-nowrap">${valPrefix}${formatEGP(Math.abs(val))}</td>
            <td class="py-2.5 px-3 text-slate-600">${escapeHtml(rec.note || '—')}</td>
            <td class="py-2.5 px-3 text-center">
              <button type="button" onclick="openStocktakeDetailsModal('${safeId}')" class="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-extrabold transition">
                عرض التفاصيل
              </button>
            </td>
          </tr>
        `;
      }).join('');
    }

    function openStocktakeDetailsModal(stocktakeId) {
      const list = Array.isArray(state.stocktakeHistory) ? state.stocktakeHistory : [];
      const rec = list.find(r => String(r.id) === String(stocktakeId));
      if (!rec) return;

      const metaEl = document.getElementById('stocktake-details-meta');
      const noteEl = document.getElementById('stocktake-details-note');
      const tbody = document.getElementById('stocktake-details-tbody');
      const totalEl = document.getElementById('stocktake-details-total');

      if (metaEl) metaEl.textContent = `${formatDateTime(rec.timestamp)} — المسؤول: ${rec.user || 'النظام'}`;
      if (noteEl) {
        if (rec.note) {
          noteEl.textContent = `ملاحظة: ${rec.note}`;
          noteEl.classList.remove('hidden');
        } else {
          noteEl.classList.add('hidden');
        }
      }

      const items = Array.isArray(rec.items) ? rec.items : [];
      if (tbody) {
        tbody.innerHTML = items.map(it => {
          const diff = Number(it.diffQty) || 0;
          const diffVal = Number(it.diffValue) || 0;
          const cClass = diff < 0 ? 'text-rose-600' : diff > 0 ? 'text-emerald-700' : 'text-slate-600';
          const qPrefix = diff > 0 ? '+' : '';
          const vPrefix = diffVal > 0 ? '+' : diffVal < 0 ? '-' : '';
          return `
            <tr class="hover:bg-slate-50/70">
              <td class="py-2.5 px-3 font-extrabold text-slate-900">${escapeHtml(it.itemName)}</td>
              <td class="py-2.5 px-3 font-bold text-slate-600 whitespace-nowrap">${formatInvQty(it.expectedStock)} ${escapeHtml(it.unit || '')}</td>
              <td class="py-2.5 px-3 font-black text-slate-900 whitespace-nowrap">${formatInvQty(it.actualStock)} ${escapeHtml(it.unit || '')}</td>
              <td class="py-2.5 px-3 font-black ${cClass} whitespace-nowrap">${qPrefix}${formatInvQty(diff)} ${escapeHtml(it.unit || '')}</td>
              <td class="py-2.5 px-3 font-extrabold ${cClass} whitespace-nowrap">${vPrefix}${formatEGP(Math.abs(diffVal))}</td>
            </tr>
          `;
        }).join('');
      }

      if (totalEl) {
        const val = Number(rec.totalVarianceValue) || 0;
        const prefix = val > 0 ? '+' : val < 0 ? '-' : '';
        totalEl.textContent = `${prefix}${formatEGP(Math.abs(val))}`;
        totalEl.className = val < 0 ? 'font-black text-rose-600' : val > 0 ? 'font-black text-emerald-700' : 'font-black text-slate-800';
      }

      openModal('modal-stocktake-details');
    }
