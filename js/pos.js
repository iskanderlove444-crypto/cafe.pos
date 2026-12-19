    // ==================== NAVIGATION ====================
    function switchTab(tabName) {
      const adminTabs = ['menu', 'inventory', 'reports', 'accounting', 'users', 'settings'];
      if (adminTabs.includes(tabName) && (!state.currentUser || state.currentUser.role !== 'admin')) {
        showToast('هذه الصفحة متاحة للأدمن فقط', 'error');
        return;
      }

      ['pos', 'tables', 'shift', 'menu', 'inventory', 'reports', 'accounting', 'users', 'settings'].forEach(t => {
        const view = document.getElementById(`view-${t}`);
        if (view) view.classList.add('hidden');
        const btn = document.getElementById(`tab-${t}`);
        if (btn) {
          btn.classList.remove('bg-amber-500', 'text-slate-950');
          btn.classList.add('bg-slate-800', 'text-slate-200');
        }
      });

      document.getElementById(`view-${tabName}`).classList.remove('hidden');
      const activeBtn = document.getElementById(`tab-${tabName}`);
      if (activeBtn) {
        activeBtn.classList.remove('bg-slate-800', 'text-slate-200');
        activeBtn.classList.add('bg-amber-500', 'text-slate-950');
      }

      if (tabName === 'pos') { populateTableSelect(); renderCategoryPills(); renderMenuGrid(); renderCart(); }
      if (tabName === 'tables') renderTablesGrid();
      if (tabName === 'shift') renderShiftView();
      if (tabName === 'menu') renderMenuManagement();
      if (tabName === 'inventory') renderInventory();
      if (tabName === 'reports') renderAdminReports();
      if (tabName === 'accounting') renderAccountingView();
      if (tabName === 'users') renderUsersManagement();
      if (tabName === 'settings') renderSettingsForm();
    }

    // ==================== DYNAMIC TABLES MANAGEMENT ====================
    function populateTableSelect() {
      const sel = document.getElementById('pos-table-select');
      let html = '<option value="takeaway">-- اختر ترابيزة --</option>';
      state.tables.forEach(t => {
        const ord = state.openOrders[t.id];
        const isOcc = ord && ord.items && ord.items.length > 0;
        html += `<option value="${t.id}">🪑 ${t.name} ${isOcc ? '(مشغولة)' : ''}</option>`;
      });
      sel.innerHTML = html;
      sel.value = state.activeTarget === 'takeaway' || state.tables.some(t => t.id === state.activeTarget)
        ? state.activeTarget : 'takeaway';
    }

    function updateOccupiedTablesBadge() {
      let count = 0;
      state.tables.forEach(t => {
        const ord = state.openOrders[t.id];
        if (ord && ord.items && ord.items.length > 0) count++;
      });
      const badge = document.getElementById('occupied-tables-badge');
      badge.textContent = count;
      badge.classList.toggle('hidden', count === 0);
    }

    function renderTablesGrid() {
      document.getElementById('tables-total-count-badge').textContent = `${state.tables.length} ترابيزة`;
      const grid = document.getElementById('tables-grid');

      if (!state.tables.length) {
        grid.innerHTML = `<div class="col-span-full bg-white p-10 rounded-2xl text-center text-slate-400 font-bold">لا توجد ترابيزات. أضف ترابيزة جديدة من الأعلى.</div>`;
        return;
      }

      grid.innerHTML = state.tables.map(t => {
        const ord = state.openOrders[t.id];
        const isOcc = ord && ord.items && ord.items.length > 0;
        const totals = isOcc ? calculateOrderTotals(ord) : { total: 0 };
        const qty = isOcc ? ord.items.reduce((s, it) => s + it.qty, 0) : 0;

        return `
          <div
            onclick="selectOrderTarget('${t.id}'); switchTab('pos');"
            class="cursor-pointer rounded-2xl p-4 border-2 transition shadow-sm hover:shadow-md flex flex-col justify-between min-h-[155px] ${
              isOcc ? 'bg-amber-50 border-amber-400' : 'bg-white border-emerald-200 hover:border-emerald-400'
            }"
          >
            <div class="space-y-1.5">
              <div class="flex items-center justify-between gap-1">
                <span class="text-base font-black text-slate-900 truncate">${t.name}</span>
                <span class="px-2 py-0.5 rounded-full text-[11px] font-extrabold shrink-0 ${isOcc ? 'bg-amber-500 text-white' : 'bg-emerald-100 text-emerald-800'}">
                  ${isOcc ? 'مشغولة' : 'متاحة'}
                </span>
              </div>
              <div class="flex items-center gap-1.5 text-[11px] font-bold text-slate-500">
                <span class="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">${t.zone || 'صالة داخلية'}</span>
                <span>• ${t.seats || 4} كراسي</span>
              </div>
            </div>

            ${isOcc ? `
              <div class="mt-3 pt-2 border-t border-amber-200">
                <div class="flex justify-between text-[11px] font-bold text-slate-600">
                  <span>الأصناف: ${qty}</span>
                  <span>${ord.openedAt ? formatTimeOnly(ord.openedAt) : ''}</span>
                </div>
                <p class="text-lg font-black text-amber-700 mt-0.5">${formatEGP(totals.total)}</p>
              </div>
            ` : `<p class="mt-4 text-center text-xs font-bold text-emerald-600/70">🪑 اضغط لفتح طلب</p>`}
          </div>
        `;
      }).join('');
    }

    function getNextTableNumber() {
      let maxNum = state.tables.length;
      state.tables.forEach(t => {
        const m = t.name.match(/\d+/);
        if (m) {
          const n = parseInt(m[0], 10);
          if (n > maxNum) maxNum = n;
        }
      });
      return maxNum + 1;
    }

    function quickAddNumberedTable() {
      const nextNum = getNextTableNumber();
      const newTable = {
        id: `table-${Date.now()}-${nextNum}`,
        name: `ترابيزة ${nextNum}`,
        zone: 'صالة داخلية',
        seats: 4
      };
      state.tables.push(newTable);
      logAudit('إضافة ترابيزة', `تم إضافة ${newTable.name}`);
      saveState();
      populateTableSelect();
      renderTablesGrid();
      renderTablesManageList();
      showToast(`تم إضافة ${newTable.name}`);
    }

    function bulkAddTables(e) {
      e.preventDefault();
      const count = Math.min(30, Math.max(1, parseInt(document.getElementById('bulk-tables-count').value, 10) || 1));
      let nextNum = getNextTableNumber();
      for (let i = 0; i < count; i++) {
        state.tables.push({
          id: `table-${Date.now()}-${i}-${nextNum}`,
          name: `ترابيزة ${nextNum}`,
          zone: 'صالة داخلية',
          seats: 4
        });
        nextNum++;
      }
      logAudit('إضافة مجموعة ترابيزات', `تم إضافة ${count} ترابيزات جديدة`);
      saveState();
      populateTableSelect();
      renderTablesGrid();
      renderTablesManageList();
      showToast(`تم إضافة ${count} ترابيزات بنجاح`);
    }

    function addCustomTable(e) {
      e.preventDefault();
      const name = document.getElementById('custom-table-name').value.trim();
      const zone = document.getElementById('custom-table-zone').value;
      const seats = Math.max(1, parseInt(document.getElementById('custom-table-seats').value, 10) || 4);
      if (!name) return;

      const newTable = { id: `table-${Date.now()}`, name, zone, seats };
      state.tables.push(newTable);
      logAudit('إضافة ترابيزة مخصصة', `إضافة ${name} (${zone} - ${seats} كراسي)`);
      document.getElementById('custom-table-name').value = '';
      saveState();
      populateTableSelect();
      renderTablesGrid();
      renderTablesManageList();
      showToast(`تم إضافة "${name}"`);
    }

    function openTablesManageModal() {
      renderTablesManageList();
      openModal('modal-tables-manage');
    }

    function renderTablesManageList() {
      const el = document.getElementById('tables-manage-list');
      if (!el) return;
      el.innerHTML = state.tables.map(t => {
        const ord = state.openOrders[t.id];
        const isOcc = ord && ord.items && ord.items.length > 0;
        return `
          <div class="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200">
            <div class="flex flex-wrap items-center gap-2 flex-1">
              <input type="text" value="${t.name}" onchange="updateTableField('${t.id}', 'name', this.value)" class="w-32 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-extrabold bg-white outline-none focus:border-amber-500" />
              <select onchange="updateTableField('${t.id}', 'zone', this.value)" class="px-2 py-1.5 rounded-lg border border-slate-300 text-xs font-bold bg-white outline-none">
                <option value="صالة داخلية" ${t.zone === 'صالة داخلية' ? 'selected' : ''}>صالة داخلية</option>
                <option value="أوت دور" ${t.zone === 'أوت دور' ? 'selected' : ''}>أوت دور</option>
                <option value="VIP" ${t.zone === 'VIP' ? 'selected' : ''}>VIP</option>
              </select>
              <div class="flex items-center gap-1 text-xs font-bold text-slate-600">
                <span>كراسي:</span>
                <input type="number" min="1" max="20" value="${t.seats || 4}" onchange="updateTableField('${t.id}', 'seats', Number(this.value))" class="w-14 px-2 py-1.5 rounded-lg border border-slate-300 text-xs font-bold text-center bg-white outline-none" />
              </div>
              ${isOcc ? `<span class="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">عليها طلب</span>` : ''}
            </div>
            <button onclick="deleteTable('${t.id}')" class="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-extrabold transition">
              🗑️ حذف
            </button>
          </div>
        `;
      }).join('');
    }

    function updateTableField(id, field, val) {
      const t = state.tables.find(x => x.id === id);
      if (!t || (field === 'name' && !String(val).trim())) return;
      t[field] = val;
      logAudit('تعديل ترابيزة', `تحديث ${t.name} (${field})`);
      saveState();
      populateTableSelect();
      renderTablesGrid();
      showToast('تم تحديث بيانات الترابيزة');
    }

    function deleteTable(id) {
      const ord = state.openOrders[id];
      if (ord && ord.items && ord.items.length > 0) {
        return showToast('لا يمكن حذف ترابيزة عليها طلب مفتوح غير مدفوع!', 'error');
      }
      const t = state.tables.find(x => x.id === id);
      if (!t) return;
      showConfirm('حذف ترابيزة', `هل تريد حذف "${t.name}" نهائياً؟`, () => {
        state.tables = state.tables.filter(x => x.id !== id);
        delete state.openOrders[id];
        if (state.activeTarget === id) state.activeTarget = 'takeaway';
        logAudit('حذف ترابيزة', `تم حذف ${t.name}`);
        saveState();
        syncActiveTableRow(id);
        populateTableSelect();
        renderTablesGrid();
        renderTablesManageList();
        showToast('تم حذف الترابيزة', 'info');
      });
    }

    // ==================== POS & CART LOGIC ====================
    function ensureOrderSlot(target) {
      if (!state.openOrders[target]) {
        state.openOrders[target] = { items: [], discountVal: 0, discountType: 'fixed', openedAt: null };
      }
    }

    function getCurrentOrder() {
      ensureOrderSlot(state.activeTarget);
      return state.openOrders[state.activeTarget];
    }

    function selectOrderTarget(target) {
      state.activeTarget = target;
      ensureOrderSlot(target);
      const takeawayBtn = document.getElementById('btn-target-takeaway');
      const tableSelect = document.getElementById('pos-table-select');
      const badge = document.getElementById('current-order-badge');

      if (target === 'takeaway') {
        takeawayBtn.className = 'py-2 px-3 rounded-xl text-sm font-bold transition bg-amber-500 text-slate-950';
        tableSelect.value = 'takeaway';
        badge.textContent = 'تيك أواي';
      } else {
        takeawayBtn.className = 'py-2 px-3 rounded-xl text-sm font-bold transition bg-slate-800 text-slate-300 hover:bg-slate-700';
        tableSelect.value = target;
        badge.textContent = getTargetLabel(target);
      }
      renderCart();
    }

    function renderCategoryPills() {
      const cats = ['الكل', ...state.categories];
      if (!cats.includes(state.activeCategory)) state.activeCategory = 'الكل';
      document.getElementById('category-pills').innerHTML = cats.map(cat => `
        <button
          onclick="state.activeCategory='${cat}'; renderCategoryPills(); renderMenuGrid();"
          class="whitespace-nowrap px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition ${
            state.activeCategory === cat ? 'bg-amber-600 text-white shadow-sm' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }"
        >${cat}</button>
      `).join('');
    }

    function renderMenuGrid() {
      const q = (document.getElementById('pos-search').value || '').trim().toLowerCase();
      const filtered = state.menu.filter(m =>
        (state.activeCategory === 'الكل' || m.category === state.activeCategory) &&
        (m.name.toLowerCase().includes(q) || m.category.toLowerCase().includes(q))
      );

      const grid = document.getElementById('pos-menu-grid');
      if (!filtered.length) {
        grid.innerHTML = `<div class="col-span-full bg-white rounded-2xl p-10 text-center border border-slate-200 font-bold text-slate-400">لا توجد أصناف مطابقة</div>`;
        return;
      }

      grid.innerHTML = filtered.map(item => {
        const isOut = item.available === false;
        return `
          <div
            onclick="${isOut ? '' : (item.hasOptions !== false ? `openAddonModal(${item.id})` : `quickAddItem(${item.id})`)}"
            class="pos-product-card bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col justify-between gap-3 select-none transition ${
              isOut ? 'opacity-45 grayscale cursor-not-allowed' : 'hover:border-amber-400/90 hover:shadow-md cursor-pointer group'
            }"
          >
            <div class="flex items-start justify-between gap-2">
              <div class="pos-product-icon w-11 h-11 rounded-xl bg-amber-50/90 flex items-center justify-center text-2xl group-hover:scale-105 transition">
                ${item.icon || '☕'}
              </div>
              ${isOut
                ? `<span class="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700">غير متاح</span>`
                : `<button type="button" onclick="event.stopPropagation(); quickAddItem(${item.id})" title="إضافة سريعة" class="pos-quick-add-btn w-9 h-9 rounded-xl bg-amber-100/90 hover:bg-amber-600 text-amber-800 hover:text-white font-black text-lg flex items-center justify-center transition">+</button>`
              }
            </div>
            <div class="space-y-0.5">
              <h3 class="pos-product-title font-extrabold text-slate-900 text-sm sm:text-base leading-snug">${item.name}</h3>
              <p class="pos-product-cat text-[11px] font-semibold text-slate-400">${item.category}</p>
            </div>
            <div class="pos-product-footer pt-2.5 border-t border-slate-100 flex items-center justify-between">
              <span class="pos-product-price font-black text-amber-700 text-sm sm:text-base">${item.price} ج.م</span>
              ${!isOut && item.hasOptions !== false ? `<span class="text-[11px] font-bold text-slate-400 group-hover:text-amber-600 transition">تخصيص ⚙</span>` : ''}
            </div>
          </div>
        `;
      }).join('');
    }

    function quickAddItem(itemId) {
      const item = state.menu.find(m => m.id === itemId);
      if (!item || item.available === false) return;
      const defaultSize = (state.modifiers && state.modifiers.sizes && state.modifiers.sizes[0]) || { id: 'sz-reg', label: 'عادي', price: 0 };
      addItemToCart(item, { id: defaultSize.id, label: 'عادي', price: 0 }, [], 'بدون تحديد', '');
      showToast(`تم إضافة ${item.name}`);
    }

    function openAddonModal(itemId) {
      const item = state.menu.find(m => m.id === itemId);
      if (!item || item.available === false) return;
      state.pendingAddonItem = item;
      document.getElementById('addon-item-icon').textContent = item.icon || '☕';
      document.getElementById('addon-item-name').textContent = item.name;
      document.getElementById('addon-item-base-price').textContent = `${item.price} ج.م`;
      document.getElementById('addon-notes').value = '';

      const sizes = state.modifiers && state.modifiers.sizes && state.modifiers.sizes.length
        ? state.modifiers.sizes
        : DEFAULT_MODIFIERS.sizes;
      const addons = state.modifiers && Array.isArray(state.modifiers.addons)
        ? state.modifiers.addons
        : DEFAULT_MODIFIERS.addons;

      document.getElementById('addon-sizes-list').innerHTML = sizes.map(sz => `
        <button
          type="button"
          data-size-id="${escapeHtml(sz.id)}"
          onclick="selectSize('${escapeHtml(sz.id)}')"
          class="size-btn py-2.5 rounded-xl text-xs font-extrabold border-2 border-slate-200 bg-white text-slate-700 transition"
        >${escapeHtml(sz.label)}${Number(sz.price) > 0 ? ` (+${sz.price} ج.م)` : ''}</button>
      `).join('');

      document.getElementById('addon-options-list').innerHTML = addons.length
        ? addons.map(ad => `
          <label class="flex items-center justify-between p-2.5 rounded-xl border border-slate-200 hover:bg-amber-50 cursor-pointer">
            <span class="flex items-center gap-2 text-sm font-bold text-slate-700">
              <input type="checkbox" class="addon-checkbox w-4 h-4 accent-amber-600" data-id="${escapeHtml(ad.id)}" data-label="${escapeHtml(ad.label)}" data-price="${Number(ad.price) || 0}" />
              ${escapeHtml(ad.label)}
            </span>
            <span class="text-xs font-extrabold text-amber-700">+${Number(ad.price) || 0} ج.م</span>
          </label>
        `).join('')
        : `<p class="text-xs text-slate-400 font-bold text-center py-2">لا توجد إضافات حالياً</p>`;

      selectSize(sizes[0].id);
      selectSugar('بدون تحديد');
      openModal('modal-addon');
    }

    function selectSize(sizeId) {
      const sizes = state.modifiers && state.modifiers.sizes && state.modifiers.sizes.length
        ? state.modifiers.sizes
        : DEFAULT_MODIFIERS.sizes;
      const sz = sizes.find(s => s.id === sizeId) || sizes[0] || { id: 'sz-reg', label: 'عادي', price: 0 };
      state.selectedSize = { id: sz.id, label: sz.label, price: Number(sz.price) || 0 };
      document.querySelectorAll('.size-btn').forEach(btn => {
        const active = btn.dataset.sizeId === sz.id;
        btn.className = active
          ? 'size-btn py-2.5 rounded-xl text-xs font-extrabold border-2 border-amber-500 bg-amber-50 text-amber-900 transition'
          : 'size-btn py-2.5 rounded-xl text-xs font-extrabold border-2 border-slate-200 bg-white text-slate-700 transition';
      });
    }

    function selectSugar(level) {
      state.selectedSugar = level;
      document.querySelectorAll('.sugar-btn').forEach(btn => {
        const match = (level === 'بدون تحديد' && btn.textContent.trim() === 'عادي') || btn.textContent.trim() === level;
        btn.className = match
          ? 'sugar-btn py-2 rounded-xl text-xs font-bold border border-amber-500 bg-amber-50 text-amber-900'
          : 'sugar-btn py-2 rounded-xl text-xs font-bold border border-slate-200 bg-white text-slate-700';
      });
    }

    function confirmAddWithAddons() {
      if (!state.pendingAddonItem) return;
      const addons = [];
      document.querySelectorAll('.addon-checkbox:checked').forEach(cb => {
        addons.push({ id: cb.dataset.id || '', label: cb.dataset.label, price: Number(cb.dataset.price) || 0 });
      });
      const notes = document.getElementById('addon-notes').value.trim();
      addItemToCart(state.pendingAddonItem, state.selectedSize, addons, state.selectedSugar, notes);
      closeModal('modal-addon');
      showToast(`تم إضافة ${state.pendingAddonItem.name} للطلب`);
    }

    function addItemToCart(item, size, addons, sugar, notes) {
      const order = getCurrentOrder();
      if (!order.openedAt) order.openedAt = Date.now();

      const addonsTotal = addons.reduce((s, a) => s + a.price, 0) + (size.price || 0);
      const unitPrice = item.price + addonsTotal;
      const unitCost = getMenuItemCost(item, size, addons);
      const sig = `${item.id}|${size.label}|${addons.map(a => a.label).sort().join(',')}|${sugar}|${notes}`;
      const existing = order.items.find(i => i.sig === sig);

      if (existing) {
        existing.qty += 1;
      } else {
        order.items.push({
          sig, id: item.id, name: item.name, size, addons, sugar, notes, unitPrice, unitCost, qty: 1, sentToBarQty: 0
        });
      }
      saveState();
      syncActiveTableRow(state.activeTarget);
      renderCart();
      populateTableSelect();
      updateOccupiedTablesBadge();
    }

    function calculateOrderTotals(order) {
      const subtotal = order.items.reduce((s, it) => s + (it.unitPrice * it.qty), 0);
      const totalCost = order.items.reduce((s, it) => s + ((Number(it.unitCost) || 0) * it.qty), 0);
      const taxRate = Number(state.settings.taxRate) || 0;
      const service = taxRate > 0 ? (subtotal * taxRate) / 100 : 0;

      let discount = 0;
      const dVal = Number(order.discountVal) || 0;
      if (dVal > 0) {
        discount = order.discountType === 'percent'
          ? (subtotal * Math.min(dVal, 100)) / 100
          : Math.min(dVal, subtotal + service);
      }
      const total = Math.max(0, subtotal + service - discount);
      return { subtotal, totalCost, service, discount, total };
    }

    function renderCart() {
      const order = getCurrentOrder();
      const listEl = document.getElementById('cart-items-list');

      if (!order.items.length) {
        listEl.innerHTML = `<div class="py-10 text-center text-slate-400"><div class="text-4xl mb-2">🛒</div><p class="font-bold text-sm">السلة فارغة</p></div>`;
      } else {
        listEl.innerHTML = order.items.map((it, idx) => {
          const tags = [];
          if (it.size && it.size.label !== 'عادي') tags.push(`حجم ${it.size.label}`);
          if (it.addons && it.addons.length) tags.push(it.addons.map(a => a.label).join('، '));
          if (it.sugar && it.sugar !== 'بدون تحديد') tags.push(`سكر ${it.sugar}`);
          if (it.notes) tags.push(`ملاحظة: ${it.notes}`);

          return `
            <div class="pt-2.5 first:pt-0 flex items-start justify-between gap-2">
              <div class="flex-1 min-w-0">
                <p class="font-extrabold text-sm text-slate-900 truncate">${it.name}</p>
                ${tags.length ? `<p class="text-[11px] font-semibold text-amber-700 mt-0.5">${tags.join(' | ')}</p>` : ''}
                ${(it.sentToBarQty || 0) > 0 ? `<span class="inline-block text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 mt-1">✓ أُرسل للبار (${it.sentToBarQty})</span>` : ''}
                <p class="text-xs font-bold text-slate-500 mt-1">${formatEGP(it.unitPrice * it.qty)}</p>
              </div>
              <div class="flex items-center gap-1 shrink-0">
                <button onclick="changeCartQty(${idx}, -1)" class="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 font-black">-</button>
                <span class="w-6 text-center font-extrabold text-sm">${it.qty}</span>
                <button onclick="changeCartQty(${idx}, 1)" class="w-7 h-7 rounded-lg bg-amber-100 hover:bg-amber-200 font-black text-amber-900">+</button>
                <button onclick="removeCartItem(${idx})" class="w-7 h-7 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs mr-1">✕</button>
              </div>
            </div>
          `;
        }).join('');
      }

      const totals = calculateOrderTotals(order);
      document.getElementById('cart-subtotal').textContent = formatEGP(totals.subtotal);
      document.getElementById('cart-service-label').textContent = `الخدمة / الضريبة (${state.settings.taxRate}%):`;
      document.getElementById('cart-service').textContent = formatEGP(totals.service);
      document.getElementById('cart-discount').textContent = `-${formatEGP(totals.discount)}`;
      document.getElementById('cart-total').textContent = formatEGP(totals.total);

      document.getElementById('row-service').classList.toggle('hidden', totals.service <= 0);
      document.getElementById('row-discount').classList.toggle('hidden', totals.discount <= 0);
      document.getElementById('discount-btn-label').textContent = totals.discount > 0 ? 'تعديل الخصم' : 'إضافة خصم';
      const tableActionsEl = document.getElementById('cart-table-actions');
      if (tableActionsEl) {
        tableActionsEl.classList.toggle('hidden', state.activeTarget === 'takeaway' || !order.items.length);
      }
    }

    function changeCartQty(idx, delta) {
      const order = getCurrentOrder();
      if (!order.items[idx]) return;
      order.items[idx].qty += delta;
      if (order.items[idx].qty <= 0) {
        order.items.splice(idx, 1);
      } else if (delta < 0) {
        order.items[idx].sentToBarQty = Math.min(order.items[idx].sentToBarQty || 0, order.items[idx].qty);
      }
      if (!order.items.length) order.openedAt = null;
      saveState();
      syncActiveTableRow(state.activeTarget);
      renderCart();
      populateTableSelect();
      updateOccupiedTablesBadge();
    }

    function removeCartItem(idx) {
      const order = getCurrentOrder();
      order.items.splice(idx, 1);
      if (!order.items.length) order.openedAt = null;
      saveState();
      syncActiveTableRow(state.activeTarget);
      renderCart();
      populateTableSelect();
      updateOccupiedTablesBadge();
    }

    function clearCurrentCartPrompt() {
      const order = getCurrentOrder();
      if (!order.items.length) return;
      const doClear = () => {
        showConfirm('تفريغ السلة', `هل تريد مسح جميع الأصناف في (${getTargetLabel(state.activeTarget)})؟`, () => {
          order.items = [];
          order.discountVal = 0;
          order.openedAt = null;
          saveState();
          syncActiveTableRow(state.activeTarget);
          renderCart();
          populateTableSelect();
          updateOccupiedTablesBadge();
          showToast('تم تفريغ السلة', 'info');
        });
      };

      // Require Admin PIN if cashier tries to clear an occupied table
      if (state.activeTarget !== 'takeaway' && state.currentUser.role !== 'admin') {
        requireAdminApproval(`تفريغ طلب ${getTargetLabel(state.activeTarget)}`, doClear);
      } else {
        doClear();
      }
    }

    function saveTableOrder() {
      const order = getCurrentOrder();
      if (!order.items.length) return showToast('السلة فارغة', 'error');
      saveState();
      syncActiveTableRow(state.activeTarget);
      populateTableSelect();
      updateOccupiedTablesBadge();
      showToast(`تم حفظ طلب ${getTargetLabel(state.activeTarget)}`);
    }

    function requestDiscountAction() {
      const order = getCurrentOrder();
      if (!order.items.length) return showToast('أضف أصنافاً أولاً', 'error');
      requireAdminApproval('تطبيق خصم يدوي على الطلب', () => {
        document.getElementById('modal-discount-val').value = order.discountVal || 0;
        document.getElementById('modal-discount-type').value = order.discountType || 'fixed';
        openModal('modal-discount');
      });
    }

    function applyOrderDiscount() {
      const order = getCurrentOrder();
      order.discountVal = Math.max(0, Number(document.getElementById('modal-discount-val').value) || 0);
      order.discountType = document.getElementById('modal-discount-type').value;
      saveState();
      syncActiveTableRow(state.activeTarget);
      renderCart();
      closeModal('modal-discount');
      logAudit('تطبيق خصم', `خصم ${order.discountVal} (${order.discountType === 'percent' ? '%' : 'ج.م'}) على ${getTargetLabel(state.activeTarget)}`);
      showToast('تم تطبيق الخصم');
    }

    // ==================== MENU, PRODUCTS & CATEGORIES MANAGEMENT (ADMIN) ====================
    function renderMenuManagement() {
      document.getElementById('menu-count-badge').textContent = `${state.menu.length} صنف`;
      renderModifiersManagement();

      // Categories pills with delete for empty categories
      document.getElementById('manage-categories-list').innerHTML = state.categories.map(cat => {
        const count = state.menu.filter(m => m.category === cat).length;
        return `
          <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-800 text-xs font-extrabold border border-slate-200">
            ${cat} <span class="text-slate-400">(${count})</span>
            ${count === 0 ? `<button onclick="deleteCategory('${cat}')" class="text-rose-500 hover:text-rose-700 font-black mr-1" title="حذف التصنيف">✕</button>` : ''}
          </span>
        `;
      }).join('');

      // Category Filter Dropdown
      const filterSel = document.getElementById('menu-manage-cat-filter');
      const currentFilter = filterSel.value || 'الكل';
      filterSel.innerHTML = `<option value="الكل">كل التصنيفات</option>` + state.categories.map(c => `<option value="${c}">${c}</option>`).join('');
      filterSel.value = state.categories.includes(currentFilter) ? currentFilter : 'الكل';

      const q = (document.getElementById('menu-manage-search').value || '').trim().toLowerCase();
      const filtered = state.menu.filter(item =>
        (filterSel.value === 'الكل' || item.category === filterSel.value) &&
        (item.name.toLowerCase().includes(q) || item.category.toLowerCase().includes(q))
      );

      const tbody = document.getElementById('menu-manage-tbody');
      if (!filtered.length) {
        tbody.innerHTML = `<tr><td colspan="6" class="py-8 text-center text-slate-400 font-bold">لا توجد أصناف مطابقة</td></tr>`;
        return;
      }

      tbody.innerHTML = filtered.map(item => {
        const costVal = Number(item.cost) || 0;
        const priceVal = Number(item.price) || 0;
        const hasBaseRecipe = Array.isArray(item.recipe) && item.recipe.length > 0;
        const hasSizeRecipes = Boolean(item.sizeRecipes && Object.values(item.sizeRecipes).some(r => Array.isArray(r) && r.length > 0));
        const hasRecipe = hasBaseRecipe || hasSizeRecipes;
        const marginPct = priceVal > 0 ? ((priceVal - costVal) / priceVal) * 100 : 0;
        const marginCls = marginPct >= 60 ? 'text-emerald-600' : (marginPct >= 35 ? 'text-amber-600' : 'text-rose-600');
        return `
        <tr class="hover:bg-slate-50">
          <td class="py-3 px-3 font-extrabold text-slate-900">
            <span class="ml-1.5 text-lg">${item.icon || '☕'}</span>${item.name}
          </td>
          <td class="py-3 px-3 text-xs font-bold text-slate-600">${item.category}</td>
          <td class="py-3 px-3">
            <div class="flex items-center gap-1.5 flex-wrap">
              <span class="text-xs font-extrabold text-slate-700">${Number(costVal.toFixed(2))} ج.م</span>
              ${hasRecipe ? `<span class="text-[10px] font-extrabold px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">تلقائي</span>` : ''}
            </div>
            <div class="text-[11px] font-bold ${marginCls} mt-0.5">هامش ${marginPct.toFixed(0)}%</div>
          </td>
          <td class="py-3 px-3">
            <div class="flex items-center gap-1.5">
              <input
                type="number"
                id="inline-price-${item.id}"
                min="1"
                step="0.5"
                value="${item.price}"
                onkeydown="if(event.key==='Enter') saveInlinePrice(${item.id})"
                class="w-24 px-2.5 py-1.5 rounded-lg border border-slate-300 font-black text-slate-900 focus:border-amber-500 outline-none"
              />
              <button
                onclick="saveInlinePrice(${item.id})"
                class="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold transition"
              >حفظ</button>
            </div>
          </td>
          <td class="py-3 px-3">
            <button onclick="toggleMenuAvailability(${item.id})" class="px-2.5 py-1 rounded-full text-xs font-extrabold ${item.available !== false ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-700'}">
              ${item.available !== false ? 'متاح' : 'غير متاح'}
            </button>
          </td>
          <td class="py-3 px-3 text-center">
            <div class="flex items-center justify-center gap-1.5">
              <button onclick="openRecipeModal(${item.id})" class="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-extrabold transition">🧪 الوصفة</button>
              <button onclick="openProductModal(${item.id})" class="px-2.5 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-extrabold">✏️ تعديل</button>
              <button onclick="deleteMenuItem(${item.id})" class="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-extrabold">🗑️</button>
            </div>
          </td>
        </tr>
      `;
      }).join('');
    }

    function saveInlinePrice(itemId) {
      const input = document.getElementById(`inline-price-${itemId}`);
      const newPrice = Number(input.value);
      if (isNaN(newPrice) || newPrice <= 0) return showToast('أدخل سعراً صحيحاً', 'error');
      const item = state.menu.find(m => m.id === itemId);
      if (!item) return;
      if (item.price === newPrice) return showToast('السعر لم يتغير', 'info');

      const oldPrice = item.price;
      item.price = newPrice;
      logAudit('تعديل سعر منتج', `تعديل سعر ${item.name} من ${oldPrice} إلى ${newPrice} ج.م`);
      saveState();
      renderMenuManagement();
      showToast(`تم تحديث سعر "${item.name}" إلى ${newPrice} ج.م`);
    }

    function addCustomCategory(e) {
      e.preventDefault();
      const name = document.getElementById('new-category-input').value.trim();
      if (!name) return;
      if (state.categories.includes(name)) return showToast('التصنيف موجود بالفعل', 'error');
      state.categories.push(name);
      logAudit('إضافة تصنيف', `تم إضافة تصنيف "${name}"`);
      document.getElementById('new-category-input').value = '';
      saveState();
      renderMenuManagement();
      showToast(`تم إضافة تصنيف "${name}"`);
    }

    function deleteCategory(catName) {
      const count = state.menu.filter(m => m.category === catName).length;
      if (count > 0) return showToast('لا يمكن حذف تصنيف يحتوي على أصناف', 'error');
      state.categories = state.categories.filter(c => c !== catName);
      logAudit('حذف تصنيف', `تم حذف تصنيف "${catName}"`);
      saveState();
      renderMenuManagement();
      showToast('تم حذف التصنيف', 'info');
    }

    function renderEmojiPicker(selectedEmoji) {
      document.getElementById('prod-icon').value = selectedEmoji;
      document.getElementById('emoji-picker').innerHTML = EMOJI_OPTIONS.map(em => `
        <button
          type="button"
          onclick="renderEmojiPicker('${em}')"
          class="w-10 h-10 rounded-xl text-xl flex items-center justify-center border-2 transition ${
            em === selectedEmoji ? 'border-amber-500 bg-amber-50 scale-105' : 'border-slate-200 bg-white hover:bg-slate-50'
          }"
        >${em}</button>
      `).join('');
    }

    function openProductModal(itemId) {
      const catSel = document.getElementById('prod-category');
      catSel.innerHTML = state.categories.map(c => `<option value="${c}">${c}</option>`).join('');

      if (itemId) {
        const item = state.menu.find(m => m.id === itemId);
        if (!item) return;
        document.getElementById('product-modal-title').textContent = `✏️ تعديل: ${item.name}`;
        document.getElementById('prod-edit-id').value = item.id;
        document.getElementById('prod-name').value = item.name;
        catSel.value = item.category;
        document.getElementById('prod-price').value = item.price;
        document.getElementById('prod-cost').value = item.cost || 0;
        document.getElementById('prod-has-options').checked = item.hasOptions !== false;
        renderEmojiPicker(item.icon || '☕');
      } else {
        document.getElementById('product-modal-title').textContent = '➕ إضافة صنف جديد';
        document.getElementById('prod-edit-id').value = '';
        document.getElementById('prod-name').value = '';
        document.getElementById('prod-price').value = '';
        document.getElementById('prod-cost').value = '20';
        document.getElementById('prod-has-options').checked = true;
        renderEmojiPicker('☕');
      }
      openModal('modal-product');
    }

    function saveProductForm(e) {
      e.preventDefault();
      const editId = document.getElementById('prod-edit-id').value;
      const name = document.getElementById('prod-name').value.trim();
      const category = document.getElementById('prod-category').value;
      const price = Number(document.getElementById('prod-price').value);
      const cost = Math.max(0, Number(document.getElementById('prod-cost').value) || 0);
      const icon = document.getElementById('prod-icon').value || '☕';
      const hasOptions = document.getElementById('prod-has-options').checked;

      if (!name || price <= 0) return;

      if (editId) {
        const item = state.menu.find(m => m.id === Number(editId));
        if (item) {
          const oldPrice = item.price;
          item.name = name;
          item.category = category;
          item.price = price;
          item.cost = cost;
          item.icon = icon;
          item.hasOptions = hasOptions;
          logAudit('تعديل منتج', `تعديل ${name}${oldPrice !== price ? ` (السعر من ${oldPrice} إلى ${price})` : ''}`);
          showToast(`تم تحديث "${name}"`);
        }
      } else {
        state.menu.push({ id: Date.now(), name, category, price, cost, icon, available: true, hasOptions, recipe: [], sizeRecipes: {} });
        logAudit('إضافة منتج جديد', `إضافة ${name} بسعر ${price} ج.م (${category})`);
        showToast(`تم إضافة "${name}" للمنيو`);
      }

      saveState();
      closeModal('modal-product');
      renderMenuManagement();
    }

    function toggleMenuAvailability(id) {
      const item = state.menu.find(m => m.id === id);
      if (item) {
        item.available = item.available === false ? true : false;
        saveState();
        renderMenuManagement();
      }
    }

    function deleteMenuItem(id) {
      const item = state.menu.find(m => m.id === id);
      if (!item) return;
      showConfirm('حذف صنف', `هل تريد حذف "${item.name}" من المنيو؟`, () => {
        state.menu = state.menu.filter(m => m.id !== id);
        logAudit('حذف منتج', `حذف ${item.name} من المنيو`);
        saveState();
        renderMenuManagement();
        showToast('تم حذف الصنف', 'info');
      });
    }

    function renderModifiersManagement() {
      const sizesEl = document.getElementById('manage-sizes-list');
      const addonsEl = document.getElementById('manage-addons-list');
      if (!sizesEl || !addonsEl) return;

      sizesEl.innerHTML = state.modifiers.sizes.map(sz => `
        <div class="flex items-center justify-between gap-2 p-2 rounded-xl bg-white border border-slate-200">
          <span class="font-extrabold text-xs text-slate-900 truncate flex-1">${escapeHtml(sz.label)}</span>
          <div class="flex items-center gap-1.5 shrink-0">
            <input type="number" id="mod-price-sizes-${escapeHtml(sz.id)}" min="0" step="0.5" value="${sz.price}" onkeydown="if(event.key==='Enter') updateModifierPrice('sizes', '${escapeHtml(sz.id)}')" class="w-16 px-2 py-1 rounded-lg border border-slate-300 text-xs font-black text-center outline-none focus:border-amber-500" />
            <button type="button" onclick="updateModifierPrice('sizes', '${escapeHtml(sz.id)}')" class="px-2 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-extrabold transition">حفظ</button>
            <button type="button" onclick="deleteModifierItem('sizes', '${escapeHtml(sz.id)}')" class="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold transition">🗑️</button>
          </div>
        </div>
      `).join('');

      addonsEl.innerHTML = state.modifiers.addons.length
        ? state.modifiers.addons.map(ad => `
          <div class="flex items-center justify-between gap-2 p-2 rounded-xl bg-white border border-slate-200">
            <span class="font-extrabold text-xs text-slate-900 truncate flex-1">${escapeHtml(ad.label)}</span>
            <div class="flex items-center gap-1.5 shrink-0">
              <input type="number" id="mod-price-addons-${escapeHtml(ad.id)}" min="0" step="0.5" value="${ad.price}" onkeydown="if(event.key==='Enter') updateModifierPrice('addons', '${escapeHtml(ad.id)}')" class="w-16 px-2 py-1 rounded-lg border border-slate-300 text-xs font-black text-center outline-none focus:border-amber-500" />
              <button type="button" onclick="updateModifierPrice('addons', '${escapeHtml(ad.id)}')" class="px-2 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-extrabold transition">حفظ</button>
              <button type="button" onclick="deleteModifierItem('addons', '${escapeHtml(ad.id)}')" class="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold transition">🗑️</button>
            </div>
          </div>
        `).join('')
        : `<p class="text-xs text-slate-400 font-bold text-center py-3">لا توجد إضافات مسجلة</p>`;
    }

    function addModifierItem(e, type) {
      e.preventDefault();
      const isSize = type === 'sizes';
      const labelInput = document.getElementById(isSize ? 'new-size-label' : 'new-addon-label');
      const priceInput = document.getElementById(isSize ? 'new-size-price' : 'new-addon-price');
      const label = labelInput.value.trim();
      const price = Math.max(0, Number(priceInput.value) || 0);
      if (!label) return;
      const list = state.modifiers[type];
      if (list.some(x => x.label === label)) {
        return showToast(isSize ? 'هذا الحجم موجود بالفعل' : 'هذه الإضافة موجودة بالفعل', 'error');
      }
      list.push({ id: `${isSize ? 'sz' : 'ad'}-${Date.now()}`, label, price });
      logAudit(isSize ? 'إضافة حجم' : 'إضافة خيار إضافي', `إضافة "${label}" بسعر +${price} ج.م`);
      labelInput.value = '';
      priceInput.value = isSize ? '0' : '10';
      saveState();
      renderModifiersManagement();
      showToast(`تم إضافة "${label}"`);
    }

    function updateModifierPrice(type, id) {
      const list = state.modifiers[type];
      const item = list.find(x => x.id === id);
      if (!item) return;
      const input = document.getElementById(`mod-price-${type}-${id}`);
      const newPrice = Number(input.value);
      if (isNaN(newPrice) || newPrice < 0) return showToast('أدخل سعراً صحيحاً', 'error');
      if (item.price === newPrice) return showToast('السعر لم يتغير', 'info');
      const oldPrice = item.price;
      item.price = newPrice;
      logAudit(type === 'sizes' ? 'تعديل سعر حجم' : 'تعديل سعر إضافة', `تعديل سعر "${item.label}" من ${oldPrice} إلى ${newPrice} ج.م`);
      saveState();
      renderModifiersManagement();
      showToast(`تم تحديث سعر "${item.label}"`);
    }

    function deleteModifierItem(type, id) {
      const list = state.modifiers[type];
      if (type === 'sizes' && list.length <= 1) {
        return showToast('لا يمكن حذف آخر حجم متبقي', 'error');
      }
      const item = list.find(x => x.id === id);
      if (!item) return;
      state.modifiers[type] = list.filter(x => x.id !== id);
      if (type === 'addons' && state.modifierRecipes && state.modifierRecipes[id]) {
        delete state.modifierRecipes[id];
      }
      logAudit(type === 'sizes' ? 'حذف حجم' : 'حذف إضافة', `تم حذف "${item.label}"`);
      saveState();
      renderModifiersManagement();
      showToast(`تم حذف "${item.label}"`, 'info');
    }

    // ==================== BAR TICKET, TRANSFER, SPLIT & CHECKOUT ====================
    function openBarTicketModal(forceFull = false) {
      const order = getCurrentOrder();
      if (!order.items.length) return showToast('السلة فارغة', 'error');

      const deltaItems = order.items
        .map(it => ({ ...it, deltaQty: it.qty - (it.sentToBarQty || 0) }))
        .filter(it => it.deltaQty > 0);

      if (!forceFull && deltaItems.length === 0) {
        showConfirm(
          'إعادة طباعة أوردر البار',
          'جميع الأصناف الحالية تم إرسالها للبار بالفعل. هل تريد إعادة طباعة الأوردر بالكامل؟',
          () => openBarTicketModal(true)
        );
        return;
      }

      const hadPrevSent = order.items.some(it => (it.sentToBarQty || 0) > 0);
      const headerTitle = (!forceFull && hadPrevSent) ? '☕ أوردر بار (إضافات جديدة)' : '☕ أوردر بار / مطبخ';
      const itemsToPrint = forceFull ? order.items : deltaItems;

      const html = `
        <div class="text-center border-b-2 border-dashed border-slate-800 pb-2 mb-2">
          <h2 class="text-base font-black">${headerTitle}</h2>
          <p class="font-bold text-sm mt-1">${getTargetLabel(state.activeTarget)}</p>
          <p class="text-[11px]">الكاشير: ${state.currentUser.name} | ${formatDateTime(Date.now())}</p>
        </div>
        <div class="space-y-2">
          ${itemsToPrint.map(it => `
            <div class="border-b border-dotted border-slate-300 pb-1.5">
              <div class="flex justify-between font-black text-sm">
                <span>${it.name} ${it.size && it.size.label !== 'عادي' ? `(${it.size.label})` : ''}</span>
                <span>× ${forceFull ? it.qty : it.deltaQty}</span>
              </div>
              ${it.addons.length ? `<p class="text-[11px] font-bold">+ ${it.addons.map(a => a.label).join('، ')}</p>` : ''}
              ${it.sugar !== 'بدون تحديد' ? `<p class="text-[11px] font-bold">السكر: ${it.sugar}</p>` : ''}
              ${it.notes ? `<p class="text-[11px] font-bold">ملاحظة: ${it.notes}</p>` : ''}
            </div>
          `).join('')}
        </div>
      `;
      document.getElementById('receipt-modal-title').textContent = 'أوردر بار (80mm)';
      document.getElementById('print-area').innerHTML = html;
      order.items.forEach(it => { it.sentToBarQty = it.qty; });
      saveState();
      syncActiveTableRow(state.activeTarget);
      renderCart();
      openModal('modal-receipt');
    }

    function openTransferTableModal() {
      if (state.activeTarget === 'takeaway') return;
      const order = getCurrentOrder();
      if (!order.items.length) return showToast('السلة فارغة', 'error');
      const otherTables = state.tables.filter(t => t.id !== state.activeTarget);
      if (!otherTables.length) return showToast('لا توجد ترابيزات أخرى متاحة للنقل', 'error');

      state.pendingTransferTarget = null;
      document.getElementById('transfer-source-label').textContent = `نقل الطلب من: ${getTargetLabel(state.activeTarget)}`;
      document.getElementById('confirm-transfer-btn').disabled = true;
      renderTransferTablesList();
      openModal('modal-transfer-table');
    }

    function renderTransferTablesList() {
      const otherTables = state.tables.filter(t => t.id !== state.activeTarget);
      document.getElementById('transfer-tables-list').innerHTML = otherTables.map(t => {
        const ord = state.openOrders[t.id];
        const isOcc = ord && ord.items && ord.items.length > 0;
        const selected = state.pendingTransferTarget === t.id;
        return `
          <button
            type="button"
            onclick="selectTransferTarget('${escapeHtml(t.id)}')"
            class="p-3 rounded-2xl border-2 text-right transition flex flex-col justify-between gap-1.5 ${
              selected
                ? 'border-sky-500 bg-sky-50 shadow-sm'
                : isOcc
                  ? 'border-amber-200 bg-amber-50/50 hover:border-amber-400'
                  : 'border-slate-200 bg-white hover:border-emerald-400'
            }"
          >
            <span class="font-extrabold text-sm text-slate-900 truncate">${escapeHtml(t.name)}</span>
            <span class="inline-block w-fit px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
              isOcc ? 'bg-amber-200 text-amber-900' : 'bg-emerald-100 text-emerald-800'
            }">
              ${isOcc ? 'مشغولة (دمج)' : 'متاحة'}
            </span>
          </button>
        `;
      }).join('');
    }

    function selectTransferTarget(targetId) {
      state.pendingTransferTarget = targetId;
      document.getElementById('confirm-transfer-btn').disabled = false;
      renderTransferTablesList();
    }

    function confirmTransferTable() {
      const from = state.activeTarget;
      const to = state.pendingTransferTarget;
      if (!to || from === 'takeaway' || from === to) return;

      const fromOrder = state.openOrders[from];
      if (!fromOrder || !fromOrder.items || !fromOrder.items.length) return;

      ensureOrderSlot(to);
      const toOrder = state.openOrders[to];
      const toIsEmpty = !toOrder.items || toOrder.items.length === 0;

      if (toIsEmpty) {
        state.openOrders[to] = JSON.parse(JSON.stringify(fromOrder));
      } else {
        fromOrder.items.forEach(it => {
          const existing = toOrder.items.find(x => x.sig === it.sig);
          if (existing) {
            existing.qty += it.qty;
            existing.sentToBarQty = (existing.sentToBarQty || 0) + (it.sentToBarQty || 0);
          } else {
            toOrder.items.push(JSON.parse(JSON.stringify(it)));
          }
        });
        if (fromOrder.openedAt && toOrder.openedAt) {
          toOrder.openedAt = Math.min(fromOrder.openedAt, toOrder.openedAt);
        } else {
          toOrder.openedAt = toOrder.openedAt || fromOrder.openedAt || Date.now();
        }
        const fromFixed = fromOrder.discountType === 'fixed' ? (Number(fromOrder.discountVal) || 0) : 0;
        const toFixed = toOrder.discountType === 'fixed' ? (Number(toOrder.discountVal) || 0) : 0;
        if (fromFixed > 0 && (toOrder.discountType === 'fixed' || !(Number(toOrder.discountVal) || 0))) {
          toOrder.discountType = 'fixed';
          toOrder.discountVal = toFixed + fromFixed;
        }
      }

      state.openOrders[from] = { items: [], discountVal: 0, discountType: 'fixed', openedAt: null };
      state.pendingTransferTarget = null;
      logAudit('نقل ترابيزة', `${toIsEmpty ? 'نقل' : 'دمج'} طلب ${getTargetLabel(from)} إلى ${getTargetLabel(to)}`);
      saveState();
      syncActiveTableRow(from);
      syncActiveTableRow(to);
      closeModal('modal-transfer-table');
      populateTableSelect();
      updateOccupiedTablesBadge();
      selectOrderTarget(to);
      showToast(toIsEmpty ? `تم نقل الطلب إلى ${getTargetLabel(to)}` : `تم دمج الطلب مع ${getTargetLabel(to)}`);
    }

    function openSplitBillModal() {
      if (state.activeTarget === 'takeaway') return;
      const order = getCurrentOrder();
      if (!order.items.length) return showToast('السلة فارغة', 'error');
      state.splitDraft = order.items.map(() => 0);
      document.getElementById('split-source-label').textContent = `اختر الأصناف والكميات للدفع من: ${getTargetLabel(state.activeTarget)}`;
      renderSplitBillList();
      openModal('modal-split-bill');
    }

    function renderSplitBillList() {
      const order = getCurrentOrder();
      const listEl = document.getElementById('split-items-list');
      listEl.innerHTML = order.items.map((it, idx) => {
        const chosen = state.splitDraft[idx] || 0;
        return `
          <div class="pt-2.5 first:pt-0 flex items-center justify-between gap-2">
            <div class="flex-1 min-w-0">
              <p class="font-extrabold text-sm text-slate-900 truncate">${escapeHtml(it.name)}</p>
              <p class="text-[11px] font-bold text-slate-500">المتاح: ${it.qty} × ${formatEGP(it.unitPrice)}</p>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
              <button type="button" onclick="changeSplitQty(${idx}, -1)" class="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 font-black">-</button>
              <span class="w-8 text-center font-black text-sm ${chosen > 0 ? 'text-amber-700' : 'text-slate-400'}">${chosen}</span>
              <button type="button" onclick="changeSplitQty(${idx}, 1)" class="w-8 h-8 rounded-lg bg-amber-100 hover:bg-amber-200 font-black text-amber-900">+</button>
            </div>
          </div>
        `;
      }).join('');

      const subtotal = order.items.reduce((s, it, idx) => s + (it.unitPrice * (state.splitDraft[idx] || 0)), 0);
      const taxRate = Number(state.settings.taxRate) || 0;
      const service = taxRate > 0 ? (subtotal * taxRate) / 100 : 0;
      const total = subtotal + service;

      document.getElementById('split-subtotal-preview').textContent = formatEGP(subtotal);
      document.getElementById('split-service-label').textContent = `الخدمة / الضريبة (${taxRate}%):`;
      document.getElementById('split-service-preview').textContent = formatEGP(service);
      document.getElementById('split-service-row').classList.toggle('hidden', service <= 0);
      document.getElementById('split-total-preview').textContent = formatEGP(total);
    }

    function changeSplitQty(idx, delta) {
      const order = getCurrentOrder();
      const it = order.items[idx];
      if (!it) return;
      const cur = state.splitDraft[idx] || 0;
      state.splitDraft[idx] = Math.max(0, Math.min(it.qty, cur + delta));
      renderSplitBillList();
    }

    function proceedSplitCheckout() {
      if (!state.currentShift) {
        closeModal('modal-split-bill');
        showToast('يجب فتح الوردية أولاً قبل إتمام الدفع', 'error');
        switchTab('shift');
        return;
      }
      const order = getCurrentOrder();
      const selectedItems = [];
      order.items.forEach((it, idx) => {
        const q = state.splitDraft[idx] || 0;
        if (q > 0) {
          selectedItems.push({ ...JSON.parse(JSON.stringify(it)), qty: q });
        }
      });
      if (!selectedItems.length) return showToast('اختر صنفاً واحداً على الأقل للدفع', 'error');
      state.pendingSplitCheckout = { sourceTarget: state.activeTarget, items: selectedItems };
      closeModal('modal-split-bill');
      openCheckoutModal();
    }

    function getCheckoutOrder() {
      if (state.pendingSplitCheckout) {
        return { items: state.pendingSplitCheckout.items, discountVal: 0, discountType: 'fixed' };
      }
      return getCurrentOrder();
    }

    function getOrderPaymentBreakdown(ord) {
      if (!ord || ord.isComp || ord.voided) return { cash: 0, visa: 0, instapay: 0 };
      if (ord.paymentBreakdown && typeof ord.paymentBreakdown === 'object') {
        return {
          cash: Number(ord.paymentBreakdown.cash) || 0,
          visa: Number(ord.paymentBreakdown.visa) || 0,
          instapay: Number(ord.paymentBreakdown.instapay) || 0
        };
      }
      const total = Number(ord.total) || 0;
      if (ord.paymentMethod === 'كاش') return { cash: total, visa: 0, instapay: 0 };
      if (ord.paymentMethod === 'فيزا') return { cash: 0, visa: total, instapay: 0 };
      if (ord.paymentMethod === 'إنستا باي') return { cash: 0, visa: 0, instapay: total };
      return { cash: 0, visa: 0, instapay: 0 };
    }

    function openCheckoutModal() {
      if (!state.currentShift) {
        state.pendingSplitCheckout = null;
        showToast('يجب فتح الوردية أولاً قبل إتمام الدفع', 'error');
        switchTab('shift');
        return;
      }
      const order = getCheckoutOrder();
      if (!order.items.length) return showToast('السلة فارغة', 'error');
      const totals = calculateOrderTotals(order);
      document.getElementById('checkout-total-display').textContent = formatEGP(totals.total);
      document.getElementById('cash-received-input').value = Math.ceil(totals.total);
      document.getElementById('mixed-cash-input').value = '';
      document.getElementById('mixed-visa-input').value = '';
      document.getElementById('mixed-instapay-input').value = '';
      document.getElementById('comp-reason-input').value = '';
      selectPaymentMethod('كاش');
      calculateChange();
      calculateMixedPayment();
      openModal('modal-checkout');
    }

    function selectPaymentMethod(method) {
      state.selectedPaymentMethod = method;
      const map = { 'كاش': 'pay-btn-cash', 'فيزا': 'pay-btn-visa', 'إنستا باي': 'pay-btn-instapay', 'مختلط': 'pay-btn-mixed' };
      Object.entries(map).forEach(([m, id]) => {
        document.getElementById(id).className = m === method
          ? 'py-3 rounded-xl font-extrabold text-xs sm:text-sm border-2 border-amber-600 bg-amber-50 text-amber-900 transition'
          : 'py-3 rounded-xl font-extrabold text-xs sm:text-sm border-2 border-slate-200 bg-white text-slate-700 transition';
      });
      document.getElementById('cash-payment-section').classList.toggle('hidden', method !== 'كاش');
      document.getElementById('mixed-payment-section').classList.toggle('hidden', method !== 'مختلط');
      if (method === 'مختلط') calculateMixedPayment();
    }

    function calculateMixedPayment() {
      const totals = calculateOrderTotals(getCheckoutOrder());
      const mCash = Math.max(0, Number(document.getElementById('mixed-cash-input').value) || 0);
      const mVisa = Math.max(0, Number(document.getElementById('mixed-visa-input').value) || 0);
      const mInstapay = Math.max(0, Number(document.getElementById('mixed-instapay-input').value) || 0);
      const digital = mVisa + mInstapay;
      const sum = mCash + digital;
      const diff = sum - totals.total;
      const labelEl = document.getElementById('mixed-status-label');
      const valEl = document.getElementById('mixed-status-display');
      if (digital > totals.total + 0.01) {
        labelEl.textContent = 'تنبيه:';
        valEl.textContent = 'الفيزا وإنستا باي تتجاوز الإجمالي';
        valEl.className = 'text-xs font-black text-rose-600';
      } else if (diff < -0.01) {
        labelEl.textContent = 'المتبقي:';
        valEl.textContent = formatEGP(Math.abs(diff));
        valEl.className = 'text-base font-black text-rose-600';
      } else if (diff > 0.01) {
        labelEl.textContent = 'الباقي للعميل (كاش):';
        valEl.textContent = formatEGP(diff);
        valEl.className = 'text-base font-black text-emerald-600';
      } else {
        labelEl.textContent = 'الحالة:';
        valEl.textContent = 'المبلغ مطابق تماماً';
        valEl.className = 'text-sm font-black text-emerald-600';
      }
    }

    function setQuickCash(val) {
      const totals = calculateOrderTotals(getCheckoutOrder());
      document.getElementById('cash-received-input').value = val === 'exact' ? totals.total.toFixed(2) : val;
      calculateChange();
    }

    function calculateChange() {
      const totals = calculateOrderTotals(getCheckoutOrder());
      const received = Number(document.getElementById('cash-received-input').value) || 0;
      const diff = received - totals.total;
      const el = document.getElementById('cash-change-display');
      if (diff < 0) {
        el.textContent = `متبقي ${formatEGP(Math.abs(diff))}`;
        el.className = 'text-lg font-black text-rose-600';
      } else {
        el.textContent = formatEGP(diff);
        el.className = 'text-xl font-black text-emerald-600';
      }
    }

    let isCheckoutProcessing = false;

    function setCheckoutButtonsBusy(busy) {
      document.querySelectorAll('.pos-quick-checkout-btn, #btn-pos-checkout-options').forEach(btn => {
        btn.disabled = busy;
        btn.classList.toggle('opacity-60', busy);
        btn.classList.toggle('pointer-events-none', busy);
      });
    }

    function quickDirectCheckout(method) {
      if (isCheckoutProcessing) return;
      if (!state.currentShift) {
        state.pendingSplitCheckout = null;
        showToast('يجب فتح الوردية أولاً قبل إتمام الدفع', 'error');
        switchTab('shift');
        return;
      }
      state.pendingSplitCheckout = null;
      const order = getCurrentOrder();
      if (!order.items.length) return showToast('السلة فارغة', 'error');

      const normalizedMethod = method === 'إنستاباي' ? 'إنستا باي' : method;
      isCheckoutProcessing = true;
      setCheckoutButtonsBusy(true);
      try {
        state.selectedPaymentMethod = normalizedMethod;
        completePayment({ direct: true, method: normalizedMethod });
      } finally {
        setTimeout(() => {
          isCheckoutProcessing = false;
          setCheckoutButtonsBusy(false);
        }, 450);
      }
    }

    function completePayment(opts = null) {
      const isDirect = Boolean(opts && opts.direct);
      if (!isDirect && isCheckoutProcessing) return;
      if (!state.currentShift) {
        if (!isDirect) closeModal('modal-checkout');
        showToast('يجب فتح الوردية أولاً قبل إتمام الدفع', 'error');
        switchTab('shift');
        return;
      }
      const split = isDirect ? null : state.pendingSplitCheckout;
      const order = isDirect ? getCurrentOrder() : getCheckoutOrder();
      if (!order || !order.items || !order.items.length) {
        return showToast('السلة فارغة', 'error');
      }
      const totals = calculateOrderTotals(order);
      const method = (isDirect && opts.method) ? opts.method : state.selectedPaymentMethod;
      let paid = totals.total, change = 0;
      let paymentBreakdown = { cash: 0, visa: 0, instapay: 0 };

      if (method === 'كاش') {
        if (isDirect) {
          paid = totals.total;
          change = 0;
        } else {
          paid = Number(document.getElementById('cash-received-input').value) || 0;
          if (paid < totals.total - 0.01) return showToast('المبلغ المدفوع أقل من المطلوب', 'error');
          change = Math.max(0, paid - totals.total);
        }
        paymentBreakdown = { cash: totals.total, visa: 0, instapay: 0 };
      } else if (method === 'فيزا') {
        paymentBreakdown = { cash: 0, visa: totals.total, instapay: 0 };
      } else if (method === 'إنستا باي') {
        paymentBreakdown = { cash: 0, visa: 0, instapay: totals.total };
      } else if (method === 'مختلط') {
        const mCash = Math.max(0, Number(document.getElementById('mixed-cash-input').value) || 0);
        const mVisa = Math.max(0, Number(document.getElementById('mixed-visa-input').value) || 0);
        const mInstapay = Math.max(0, Number(document.getElementById('mixed-instapay-input').value) || 0);
        const sum = mCash + mVisa + mInstapay;
        if (mVisa + mInstapay > totals.total + 0.01) {
          return showToast('مبلغ الفيزا وإنستا باي لا يمكن أن يتجاوز الإجمالي', 'error');
        }
        if (sum < totals.total - 0.01) {
          return showToast('إجمالي المبلغ المدفوع أقل من المطلوب', 'error');
        }
        paid = sum;
        change = Math.max(0, sum - totals.total);
        const cashRecorded = Math.max(0, mCash - change);
        paymentBreakdown = { cash: cashRecorded, visa: mVisa, instapay: mInstapay };
      }

      if (!isDirect) {
        isCheckoutProcessing = true;
        setCheckoutButtonsBusy(true);
        setTimeout(() => {
          isCheckoutProcessing = false;
          setCheckoutButtonsBusy(false);
        }, 450);
      }

      const affectedTarget = split ? split.sourceTarget : state.activeTarget;
      const completed = {
        orderNo: state.orderCounter++,
        shiftId: state.currentShift ? state.currentShift.id : null,
        tableId: affectedTarget !== 'takeaway' ? affectedTarget : null,
        timestamp: Date.now(),
        cashierName: state.currentUser.name,
        target: split ? `${getTargetLabel(split.sourceTarget)} (حساب منفصل)` : getTargetLabel(state.activeTarget),
        items: JSON.parse(JSON.stringify(order.items)),
        subtotal: totals.subtotal,
        totalCost: totals.totalCost,
        service: totals.service,
        discount: totals.discount,
        total: totals.total,
        paymentMethod: method,
        paymentBreakdown,
        paidAmount: paid,
        changeAmount: change,
        voided: false,
        voidedBy: null
      };

      state.completedOrders.unshift(completed);
      if (split) {
        const srcOrder = state.openOrders[split.sourceTarget];
        if (srcOrder && srcOrder.items) {
          split.items.forEach(paidIt => {
            const match = srcOrder.items.find(x => x.sig === paidIt.sig);
            if (match) {
              match.qty -= paidIt.qty;
              match.sentToBarQty = Math.min(match.sentToBarQty || 0, Math.max(0, match.qty));
            }
          });
          srcOrder.items = srcOrder.items.filter(it => it.qty > 0);
          if (!srcOrder.items.length) {
            srcOrder.openedAt = null;
            srcOrder.discountVal = 0;
          }
        }
        state.pendingSplitCheckout = null;
      } else {
        state.openOrders[state.activeTarget] = { items: [], discountVal: 0, discountType: 'fixed', openedAt: null };
      }
      deductInventoryForOrder(completed);
      saveState();
      insertOrderRow(completed);
      syncActiveTableRow(affectedTarget);
      if (split && state.activeTarget !== affectedTarget) {
        syncActiveTableRow(state.activeTarget);
      }
      closeModal('modal-checkout');
      renderCart();
      populateTableSelect();
      updateOccupiedTablesBadge();
      showToast(`تم إصدار الفاتورة #${completed.orderNo}`);
      showReceiptModal(completed);
    }

    function requestCompOrder() {
      if (!state.currentShift) {
        closeModal('modal-checkout');
        showToast('يجب فتح الوردية أولاً قبل تسجيل الضيافة', 'error');
        switchTab('shift');
        return;
      }
      const order = getCheckoutOrder();
      if (!order.items.length) return showToast('السلة فارغة', 'error');
      requireAdminApproval('تسجيل الطلب كضيافة إدارة (مجاني)', (adminUser) => completeCompOrder(adminUser));
    }

    function completeCompOrder(adminUser) {
      if (!state.currentShift) {
        closeModal('modal-checkout');
        showToast('يجب فتح الوردية أولاً قبل تسجيل الضيافة', 'error');
        switchTab('shift');
        return;
      }
      const split = state.pendingSplitCheckout;
      const order = getCheckoutOrder();
      if (!order.items.length) return showToast('السلة فارغة', 'error');
      const totals = calculateOrderTotals(order);
      const compReason = (document.getElementById('comp-reason-input').value || '').trim();

      const affectedTarget = split ? split.sourceTarget : state.activeTarget;
      const completed = {
        orderNo: state.orderCounter++,
        shiftId: state.currentShift ? state.currentShift.id : null,
        tableId: affectedTarget !== 'takeaway' ? affectedTarget : null,
        timestamp: Date.now(),
        cashierName: state.currentUser.name,
        target: split ? `${getTargetLabel(split.sourceTarget)} (حساب منفصل)` : getTargetLabel(state.activeTarget),
        items: JSON.parse(JSON.stringify(order.items)),
        isComp: true,
        compReason,
        compApprovedBy: adminUser.name,
        compOriginalValue: totals.subtotal + totals.service,
        subtotal: totals.subtotal,
        totalCost: totals.totalCost,
        service: 0,
        discount: 0,
        total: 0,
        paymentMethod: 'ضيافة',
        paymentBreakdown: { cash: 0, visa: 0, instapay: 0 },
        paidAmount: 0,
        changeAmount: 0,
        voided: false,
        voidedBy: null
      };

      state.completedOrders.unshift(completed);
      if (split) {
        const srcOrder = state.openOrders[split.sourceTarget];
        if (srcOrder && srcOrder.items) {
          split.items.forEach(paidIt => {
            const match = srcOrder.items.find(x => x.sig === paidIt.sig);
            if (match) {
              match.qty -= paidIt.qty;
              match.sentToBarQty = Math.min(match.sentToBarQty || 0, Math.max(0, match.qty));
            }
          });
          srcOrder.items = srcOrder.items.filter(it => it.qty > 0);
          if (!srcOrder.items.length) {
            srcOrder.openedAt = null;
            srcOrder.discountVal = 0;
          }
        }
        state.pendingSplitCheckout = null;
      } else {
        state.openOrders[state.activeTarget] = { items: [], discountVal: 0, discountType: 'fixed', openedAt: null };
      }

      logAudit('ضيافة إدارة', `فاتورة #${completed.orderNo} — القيمة الأصلية: ${formatEGP(completed.compOriginalValue)} | التكلفة: ${formatEGP(completed.totalCost)} | موافقة: ${adminUser.name}${compReason ? ` | السبب: ${compReason}` : ''}`);
      deductInventoryForOrder(completed);
      saveState();
      insertOrderRow(completed);
      syncActiveTableRow(affectedTarget);
      if (split && state.activeTarget !== affectedTarget) {
        syncActiveTableRow(state.activeTarget);
      }
      closeModal('modal-checkout');
      renderCart();
      populateTableSelect();
      updateOccupiedTablesBadge();
      showToast(`تم تسجيل ضيافة الإدارة #${completed.orderNo}`, 'info');
      showReceiptModal(completed);
    }

    function showReceiptModal(ord) {
      const s = state.settings;
      const bd = getOrderPaymentBreakdown(ord);
      const html = `
        <div class="text-center border-b-2 border-dashed border-slate-800 pb-2.5 mb-2.5">
          <div class="text-2xl">☕</div>
          <h2 class="text-base font-black">${s.cafeName}</h2>
          ${s.address ? `<p class="text-[10px]">${s.address}</p>` : ''}
          ${s.phone ? `<p class="text-[10px]" dir="ltr">${s.phone}</p>` : ''}
          ${ord.voided ? `<p class="mt-1 bg-rose-100 text-rose-800 font-black py-0.5">*** فاتورة ملغاة ***</p>` : ''}
          ${ord.isComp ? `<p class="mt-1 bg-purple-100 text-purple-900 font-black py-0.5">*** ضيافة إدارة (مجاني) ***</p>` : ''}
          <div class="mt-2 text-[11px] flex justify-between font-bold">
            <span>فاتورة #${ord.orderNo}</span>
            <span>${ord.target}</span>
          </div>
          <div class="text-[10px] flex justify-between text-slate-600">
            <span>الكاشير: ${ord.cashierName}</span>
            <span>${formatDateTime(ord.timestamp)}</span>
          </div>
        </div>

        <table class="w-full text-[11px] mb-2.5">
          <thead>
            <tr class="border-b border-slate-400">
              <th class="text-right py-1">الصنف</th>
              <th class="text-center py-1">ك</th>
              <th class="text-left py-1">السعر</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-dotted divide-slate-300">
            ${ord.items.map(it => `
              <tr>
                <td class="py-1.5">
                  <div class="font-bold">${it.name} ${it.size && it.size.label !== 'عادي' ? `(${it.size.label})` : ''}</div>
                  ${it.addons && it.addons.length ? `<div class="text-[10px] text-slate-600">+ ${it.addons.map(a => a.label).join('، ')}</div>` : ''}
                </td>
                <td class="text-center font-bold">${it.qty}</td>
                <td class="text-left font-bold">${(it.unitPrice * it.qty).toFixed(2)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div class="border-t-2 border-dashed border-slate-800 pt-2 space-y-1 text-[11px] font-bold">
          <div class="flex justify-between"><span>الإجمالي الفرعي:</span><span>${formatEGP(ord.subtotal)}</span></div>
          ${ord.service > 0 ? `<div class="flex justify-between"><span>الخدمة / الضريبة:</span><span>${formatEGP(ord.service)}</span></div>` : ''}
          ${ord.discount > 0 ? `<div class="flex justify-between"><span>الخصم:</span><span>-${formatEGP(ord.discount)}</span></div>` : ''}
          <div class="flex justify-between text-sm font-black pt-1 border-t border-slate-300"><span>الإجمالي النهائي:</span><span>${formatEGP(ord.total)}</span></div>
          <div class="flex justify-between pt-1"><span>طريقة الدفع:</span><span>${ord.paymentMethod}</span></div>
          ${ord.isComp ? `
            ${ord.compApprovedBy ? `<div class="flex justify-between text-[10px]"><span>موافقة الإدارة:</span><span>${ord.compApprovedBy}</span></div>` : ''}
            ${ord.compReason ? `<div class="flex justify-between text-[10px]"><span>السبب:</span><span>${ord.compReason}</span></div>` : ''}
          ` : ''}
          ${ord.paymentMethod === 'كاش' ? `
            <div class="flex justify-between"><span>المدفوع:</span><span>${formatEGP(ord.paidAmount)}</span></div>
            <div class="flex justify-between"><span>الباقي:</span><span>${formatEGP(ord.changeAmount)}</span></div>
          ` : ''}
          ${ord.paymentMethod === 'مختلط' ? `
            ${bd.cash > 0 ? `<div class="flex justify-between text-[10px]"><span>• كاش:</span><span>${formatEGP(bd.cash)}</span></div>` : ''}
            ${bd.visa > 0 ? `<div class="flex justify-between text-[10px]"><span>• فيزا:</span><span>${formatEGP(bd.visa)}</span></div>` : ''}
            ${bd.instapay > 0 ? `<div class="flex justify-between text-[10px]"><span>• إنستا باي:</span><span>${formatEGP(bd.instapay)}</span></div>` : ''}
            ${ord.changeAmount > 0 ? `<div class="flex justify-between text-[10px]"><span>الباقي (كاش):</span><span>${formatEGP(ord.changeAmount)}</span></div>` : ''}
          ` : ''}
        </div>

        <div class="text-center mt-4 pt-2 border-t border-dashed border-slate-400 text-[10px] font-bold">
          <p>${s.receiptFooter}</p>
        </div>
      `;
      document.getElementById('receipt-modal-title').textContent = `فاتورة #${ord.orderNo} (80mm)`;
      document.getElementById('print-area').innerHTML = html;
      openModal('modal-receipt');
    }
