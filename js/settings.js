    // ==================== SETTINGS & RESET ====================
    function updateThemeToggleUI(mode) {
      const toggle = document.getElementById('settings-theme-toggle');
      if (!toggle) return;
      const isDark = mode === 'dark' || (mode !== 'light' && document.body.classList.contains('theme-dark'));
      toggle.textContent = isDark ? 'الوضع الليلي 🌙' : 'الوضع النهاري ☀️';
      toggle.setAttribute('aria-pressed', String(isDark));
      toggle.className = isDark
        ? 'min-w-44 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-extrabold transition shadow-sm'
        : 'min-w-44 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-sm font-extrabold transition shadow-sm';
    }

    function renderSettingsForm() {
      updateThemeToggleUI();
      document.getElementById('set-cafe-name').value = state.settings.cafeName;
      document.getElementById('set-cafe-phone').value = state.settings.phone;
      document.getElementById('set-cafe-address').value = state.settings.address;
      document.getElementById('set-receipt-footer').value = state.settings.receiptFooter;
      document.getElementById('set-tax-rate').value = state.settings.taxRate;
    }

    function saveCafeSettings(e) {
      e.preventDefault();
      state.settings.cafeName = document.getElementById('set-cafe-name').value.trim() || 'كافيه الأصالة';
      state.settings.phone = document.getElementById('set-cafe-phone').value.trim();
      state.settings.address = document.getElementById('set-cafe-address').value.trim();
      state.settings.receiptFooter = document.getElementById('set-receipt-footer').value.trim();
      state.settings.taxRate = Math.max(0, Number(document.getElementById('set-tax-rate').value) || 0);

      document.getElementById('header-cafe-name').textContent = state.settings.cafeName;
      logAudit('تحديث الإعدادات', `تم تحديث إعدادات الكافيه (${state.settings.cafeName})`);
      saveState();
      showToast('تم حفظ إعدادات الكافيه');
    }

    function exportBackupJSON() {
      const payload = buildPersistPayload();
      const now = new Date();
      const yyyy = now.getFullYear();
      const mm = String(now.getMonth() + 1).padStart(2, '0');
      const dd = String(now.getDate()).padStart(2, '0');
      const filename = `cafe-backup-${yyyy}-${mm}-${dd}.json`;
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      logAudit('نسخة احتياطية', 'تم تحميل نسخة احتياطية للبيانات');
      showToast('تم تحميل النسخة الاحتياطية بنجاح');
    }

    async function importBackupJSON(event) {
      const input = event.target;
      const file = input.files && input.files[0];
      if (!file) {
        input.value = '';
        return;
      }
      try {
        const text = await file.text();
        let parsed;
        try {
          parsed = JSON.parse(text);
        } catch {
          showToast('ملف النسخة الاحتياطية غير صالح (خطأ في صيغة JSON)', 'error');
          return;
        }
        if (!(parsed && Array.isArray(parsed.users) && parsed.users.length > 0 && Array.isArray(parsed.menu))) {
          showToast('ملف النسخة الاحتياطية غير صالح أو ينقصه بيانات أساسية', 'error');
          return;
        }
        showConfirm(
          'استعادة نسخة احتياطية',
          'سيتم استبدال جميع البيانات الحالية بالنسخة المختارة (محلياً وعلى السحابة). هل أنت متأكد؟',
          async () => {
            applyParsedState(parsed);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(buildPersistPayload()));
            if (supabaseClient) {
              try {
                await supabaseClient
                  .from('pos_state')
                  .upsert({ id: CLOUD_ROW_ID, data: buildPersistPayload(), updated_at: new Date().toISOString() }, { onConflict: 'id' });
              } catch (e) {
                console.error('Cloud restore error:', e);
              }
            }
            location.reload();
          }
        );
      } finally {
        input.value = '';
      }
    }

    const CLEAR_TEST_DATA_CHECKBOX_IDS = [
      'clear-opt-sales',
      'clear-opt-inv-logs',
      'clear-opt-inv-zero',
      'clear-opt-supplier-tx',
      'clear-opt-suppliers-list',
      'clear-opt-fixed-expenses',
      'clear-opt-hr',
      'clear-opt-audit'
    ];

    function toggleClearTestDataOptions(checked) {
      CLEAR_TEST_DATA_CHECKBOX_IDS.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.checked = Boolean(checked);
      });
    }

    function openClearTestDataModal() {
      toggleClearTestDataOptions(false);
      openModal('modal-clear-test-data');
    }

    function submitClearTestData() {
      const clearSales = Boolean(document.getElementById('clear-opt-sales')?.checked);
      const clearInvLogs = Boolean(document.getElementById('clear-opt-inv-logs')?.checked);
      const clearInvZero = Boolean(document.getElementById('clear-opt-inv-zero')?.checked);
      const clearSupplierTx = Boolean(document.getElementById('clear-opt-supplier-tx')?.checked);
      const clearSuppliersList = Boolean(document.getElementById('clear-opt-suppliers-list')?.checked);
      const clearFixedExpenses = Boolean(document.getElementById('clear-opt-fixed-expenses')?.checked);
      const clearHR = Boolean(document.getElementById('clear-opt-hr')?.checked);
      const clearAudit = Boolean(document.getElementById('clear-opt-audit')?.checked);

      if (!clearSales && !clearInvLogs && !clearInvZero && !clearSupplierTx && !clearSuppliersList && !clearFixedExpenses && !clearHR && !clearAudit) {
        showToast('اختر بنداً واحداً على الأقل للمسح', 'error');
        return;
      }

      const selectedLabels = [];
      if (clearSales) selectedLabels.push('الفواتير والورديات والطلبات المفتوحة');
      if (clearInvLogs) selectedLabels.push('سجل حركات المخزن والجرد الدوري');
      if (clearInvZero) selectedLabels.push('تصفير أرصدة الخامات الحالية إلى 0');
      if (clearSupplierTx) selectedLabels.push('معاملات ومديونيات الموردين');
      if (clearSuppliersList) selectedLabels.push('قائمة الموردين المسجلين');
      if (clearFixedExpenses) selectedLabels.push('المصروفات الثابتة');
      if (clearHR) selectedLabels.push('سجلات الحضور والسلف والرواتب');
      if (clearAudit) selectedLabels.push('سجل المراقبة');

      requireAdminApproval('مسح بيانات التجارب المحددة', (adminUser) => {
        showConfirm(
          'تأكيد مسح بيانات التجارب',
          `سيتم مسح البنود التالية نهائياً: ${selectedLabels.join('، ')}. لن يتم المساس بالمستخدمين أو المنيو أو الوصفات أو الترابيزات أو الإعدادات. هل أنت متأكد؟`,
          async () => {
            if (clearSales) {
              state.completedOrders = [];
              state.openOrders = {};
              state.currentShift = null;
              state.closedShifts = [];
              state.orderCounter = 1001;
              state.activeTarget = 'takeaway';
              ensureOrderSlot('takeaway');
            }
            if (clearInvLogs) {
              state.inventoryLogs = [];
              state.stocktakeHistory = [];
            }
            if (clearInvZero && Array.isArray(state.inventory)) {
              const now = Date.now();
              state.inventory.forEach(item => {
                item.stock = 0;
                item.updatedAt = now;
              });
            }
            if (clearSupplierTx) {
              state.supplierTransactions = [];
              state.supplierPurchases = [];
            }
            if (clearSuppliersList) {
              state.suppliers = [];
              state.supplierTransactions = [];
              state.supplierPurchases = [];
            }
            if (clearFixedExpenses) {
              state.fixedExpenses = [];
            }
            if (clearHR) {
              state.attendanceLogs = [];
              state.staffTransactions = [];
            }
            if (clearAudit) {
              state.auditLog = [];
            } else {
              logAudit('مسح بيانات التجارب', `تم مسح: ${selectedLabels.join('، ')}`, adminUser ? adminUser.name : null);
            }

            saveState();

            if (supabaseClient) {
              const runBranchDelete = async (table, extraFilter = null) => {
                try {
                  let query = supabaseClient
                    .from(table)
                    .delete()
                    .eq('branch_id', BRANCH_ID);
                  if (extraFilter) query = query.eq(extraFilter.column, extraFilter.value);
                  const { error } = await query;
                  if (error) console.error(`Supabase clear test data (${table}) error:`, error);
                } catch (e) {
                  console.error(`Supabase clear test data (${table}) error:`, e);
                }
              };
              try {
                const deleteTasks = [];
                if (clearSales) {
                  deleteTasks.push(runBranchDelete('orders'));
                  deleteTasks.push(runBranchDelete('shifts'));
                  deleteTasks.push(runBranchDelete('active_tables'));
                  deleteTasks.push(runBranchDelete('expenses', { column: 'expense_type', value: 'shift' }));
                }
                if (clearInvLogs) {
                  deleteTasks.push(runBranchDelete('inventory_logs'));
                }
                if (clearFixedExpenses) {
                  deleteTasks.push(runBranchDelete('expenses', { column: 'expense_type', value: 'fixed' }));
                }
                if (clearAudit) {
                  deleteTasks.push(runBranchDelete('audit_logs'));
                }
                await Promise.all(deleteTasks);
              } catch (e) {
                console.error('Supabase clear test data error:', e);
              }
            }

            closeModal('modal-clear-test-data');
            updateShiftHeaderIndicator();
            updateOccupiedTablesBadge();
            updateInventoryLowStockBadge();
            updateSuppliersDebtBadge();
            refreshCurrentView();
            showToast('تم مسح بيانات التجارب المحددة ومزامنة التحديث بنجاح');
          }
        );
      }, true);
    }

    function resetDemoDataPrompt() {
      requireAdminApproval('إعادة ضبط جميع بيانات النظام بالكامل', () => {
        showConfirm('إعادة ضبط البيانات', 'سيتم مسح جميع الفواتير وإرجاع المنيو والترابيزات للوضع الافتراضي (محلياً وعلى قاعدة البيانات). هل أنت متأكد؟', async () => {
          localStorage.removeItem(STORAGE_KEY);
          if (supabaseClient) {
            try {
              await supabaseClient.from('pos_state').delete().eq('id', CLOUD_ROW_ID);
            } catch (e) {
              console.error('Cloud reset error:', e);
            }
          }
          location.reload();
        });
      }, true);
    }
