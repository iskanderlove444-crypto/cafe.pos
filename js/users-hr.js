    // ==================== ADMIN USERS MANAGEMENT (#view-users) ====================
    function openWorkerSetupModal() {
      switchTab('users');
    }

    function toggleUserFormAdminFields() {
      const role = document.getElementById('user-form-role').value;
      const pinWrap = document.getElementById('user-form-approval-pin-wrap');
      if (pinWrap) {
        pinWrap.classList.toggle('hidden', role !== 'admin');
      }
    }

    function renderAdminUserAvatarPreview(avatarData, name = '') {
      const preview = document.getElementById('user-form-avatar-preview');
      const removeBtn = document.getElementById('user-form-avatar-remove-btn');
      if (!preview) return;
      if (avatarData) {
        preview.innerHTML = `<img src="${escapeHtml(avatarData)}" alt="${escapeHtml(name)}" class="w-full h-full object-cover" />`;
      } else {
        preview.textContent = name ? getUserInitials(name) : '👤';
      }
      if (removeBtn) removeBtn.classList.toggle('hidden', !avatarData);
    }

    async function handleAdminUserAvatarChange(e) {
      const file = e.target && e.target.files && e.target.files[0];
      e.target.value = '';
      if (!file) return;
      if (!file.type || !file.type.startsWith('image/')) {
        showToast('يرجى اختيار ملف صورة صالح', 'error');
        return;
      }
      try {
        let dataUrl;
        try {
          dataUrl = await compressImageFile(file, 256, 0.78);
        } catch (compressErr) {
          console.warn('Avatar compression failed, falling back to original image:', compressErr);
          dataUrl = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (ev) => resolve(ev.target.result);
            reader.onerror = () => reject(new Error('تعذر قراءة ملف الصورة'));
            reader.readAsDataURL(file);
          });
        }
        document.getElementById('user-form-avatar-data').value = dataUrl;
        const nameVal = document.getElementById('user-form-name').value.trim();
        renderAdminUserAvatarPreview(dataUrl, nameVal);
      } catch (err) {
        showToast(err.message || 'تعذر معالجة الصورة', 'error');
      }
    }

    function clearAdminUserAvatar() {
      document.getElementById('user-form-avatar-data').value = '';
      const nameVal = document.getElementById('user-form-name').value.trim();
      renderAdminUserAvatarPreview('', nameVal);
    }

    function resetUserAccountForm() {
      document.getElementById('user-edit-id').value = '';
      document.getElementById('user-form-avatar-data').value = '';
      document.getElementById('user-form-heading').textContent = 'إضافة مستخدم / عامل جديد';
      document.getElementById('user-form-submit-btn').textContent = '+ إنشاء الحساب';
      document.getElementById('user-form-cancel-btn').classList.add('hidden');
      document.getElementById('user-form-name').value = '';
      document.getElementById('user-form-role').value = 'cashier';
      document.getElementById('user-form-active').value = 'true';
      document.getElementById('user-form-job-title').value = '';
      const salaryInput = document.getElementById('user-form-salary');
      if (salaryInput) salaryInput.value = '';
      const shiftStartInput = document.getElementById('user-form-shift-start');
      if (shiftStartInput) shiftStartInput.value = '';
      const shiftHoursInput = document.getElementById('user-form-shift-hours');
      if (shiftHoursInput) shiftHoursInput.value = '8';
      document.getElementById('user-form-phone').value = '';
      document.getElementById('user-form-email').value = '';
      const passInput = document.getElementById('user-form-password');
      passInput.value = '';
      passInput.placeholder = '6 أحرف فأكثر';
      document.getElementById('user-form-password-label').textContent = 'كلمة المرور *';
      const pinInput = document.getElementById('user-form-approval-pin');
      pinInput.value = '';
      pinInput.placeholder = 'مثلاً 1234';
      document.getElementById('user-form-pin-label').textContent = 'رمز الموافقة السريع - 4 أرقام (للأدمن)';
      renderAdminUserAvatarPreview('', '');
      toggleUserFormAdminFields();
    }

    function editUserAccount(id) {
      const u = state.users.find(x => x.id === id);
      if (!u) return;
      document.getElementById('user-edit-id').value = String(u.id);
      document.getElementById('user-form-avatar-data').value = u.avatar || '';
      document.getElementById('user-form-heading').textContent = `تعديل حساب: ${u.name}`;
      document.getElementById('user-form-submit-btn').textContent = '💾 حفظ التعديلات';
      document.getElementById('user-form-cancel-btn').classList.remove('hidden');
      document.getElementById('user-form-name').value = u.name || '';
      document.getElementById('user-form-role').value = u.role || 'cashier';
      document.getElementById('user-form-active').value = u.active === false ? 'false' : 'true';
      document.getElementById('user-form-job-title').value = u.jobTitle || '';
      const salaryInput = document.getElementById('user-form-salary');
      if (salaryInput) salaryInput.value = u.monthlySalary > 0 ? String(u.monthlySalary) : '';
      const shiftStartInput = document.getElementById('user-form-shift-start');
      if (shiftStartInput) shiftStartInput.value = u.shiftStart || '';
      const shiftHoursInput = document.getElementById('user-form-shift-hours');
      if (shiftHoursInput) shiftHoursInput.value = u.shiftHours > 0 ? String(u.shiftHours) : '8';
      document.getElementById('user-form-phone').value = u.phone || '';
      document.getElementById('user-form-email').value = u.email || '';

      const passInput = document.getElementById('user-form-password');
      passInput.value = '';
      if (u.passwordHash) {
        document.getElementById('user-form-password-label').textContent = 'إعادة تعيين كلمة المرور (اختياري)';
        passInput.placeholder = 'اتركه فارغاً للإبقاء على كلمة المرور الحالية';
      } else {
        document.getElementById('user-form-password-label').textContent = 'تعيين كلمة المرور الأولية *';
        passInput.placeholder = '6 أحرف فأكثر (مطلوبة لاستكمال الحساب)';
      }

      const pinInput = document.getElementById('user-form-approval-pin');
      pinInput.value = '';
      document.getElementById('user-form-pin-label').textContent = u.approvalPinHash
        ? 'تغيير رمز الموافقة السريع - 4 أرقام (اختياري)'
        : 'رمز الموافقة السريع - 4 أرقام (للأدمن)';
      pinInput.placeholder = u.approvalPinHash ? 'اتركه فارغاً للإبقاء على الحالي' : 'مثلاً 1234';

      renderAdminUserAvatarPreview(u.avatar || '', u.name || '');
      toggleUserFormAdminFields();
      document.getElementById('user-form-name').focus();
    }

    async function saveUserAccountForm(e) {
      e.preventDefault();
      const editIdRaw = document.getElementById('user-edit-id').value;
      const editId = editIdRaw ? Number(editIdRaw) : null;
      const existing = editId ? state.users.find(x => x.id === editId) : null;

      const name = document.getElementById('user-form-name').value.trim();
      const role = document.getElementById('user-form-role').value === 'admin' ? 'admin' : 'cashier';
      const active = document.getElementById('user-form-active').value !== 'false';
      const jobTitle = document.getElementById('user-form-job-title').value.trim();
      const monthlySalary = Math.max(0, Number(document.getElementById('user-form-salary')?.value) || 0);
      const shiftStart = (document.getElementById('user-form-shift-start')?.value || '').trim();
      const shiftHours = Math.max(0, Number(document.getElementById('user-form-shift-hours')?.value) || 8);
      const phone = normalizePhone(document.getElementById('user-form-phone').value);
      const email = document.getElementById('user-form-email').value.trim().toLowerCase();
      const password = document.getElementById('user-form-password').value;
      const approvalPin = normalizeDigits(document.getElementById('user-form-approval-pin').value).trim();
      const avatar = document.getElementById('user-form-avatar-data').value || '';

      if (!name) return showToast('يرجى إدخال الاسم', 'error');
      if (!isValidPhone(phone)) return showToast('يرجى إدخال رقم تليفون صحيح (8 إلى 15 رقماً)', 'error');
      if (email && !isValidEmail(email)) return showToast('البريد الإلكتروني غير صحيح', 'error');

      const dupErr = findDuplicateContact(phone, email, editId);
      if (dupErr) return showToast(dupErr, 'error');

      const needsPassword = !existing || !existing.passwordHash;
      if (password) {
        if (password.length < 6) return showToast('كلمة المرور يجب أن تكون 6 أحرف أو أرقام على الأقل', 'error');
      } else if (needsPassword) {
        return showToast('يرجى تعيين كلمة مرور (6 أحرف أو أرقام على الأقل)', 'error');
      }

      if (role === 'admin') {
        const needsApprovalPin = !existing || (!existing.approvalPinHash && !existing.pinHash);
        if (approvalPin) {
          if (!/^\d{4}$/.test(approvalPin)) return showToast('رمز الموافقة السريع يجب أن يتكون من 4 أرقام', 'error');
        } else if (needsApprovalPin) {
          return showToast('يرجى تعيين رمز موافقة سريع مكون من 4 أرقام للأدمن', 'error');
        }
      }

      if (existing) {
        // Protect currently logged-in user and last active admin from being disabled or demoted
        const isCurrentUser = state.currentUser && existing.id === state.currentUser.id;
        const isLastActiveAdmin = existing.role === 'admin' && existing.active !== false && getActiveAdminsCount() <= 1;
        if (!active && (isCurrentUser || isLastActiveAdmin)) {
          return showToast('لا يمكن إيقاف الحساب الحالي أو آخر أدمن نشط في النظام', 'error');
        }
        if (role !== 'admin' && isLastActiveAdmin) {
          return showToast('لا يمكن تغيير صلاحية آخر أدمن نشط في النظام', 'error');
        }

        existing.name = name;
        existing.role = role;
        existing.active = active;
        existing.jobTitle = jobTitle;
        existing.monthlySalary = monthlySalary;
        existing.shiftStart = shiftStart;
        existing.shiftHours = shiftHours;
        existing.phone = phone;
        existing.email = email;
        existing.avatar = avatar;
        if (password) {
          existing.passwordHash = await hashSecret(password);
        }
        if (role === 'admin' && approvalPin) {
          existing.approvalPinHash = await hashSecret(approvalPin);
        } else if (role !== 'admin') {
          existing.approvalPinHash = '';
        }

        if (isCurrentUser) {
          state.currentUser = existing;
          applyRoleUI();
        }
        logAudit('تعديل حساب مستخدم', `تحديث بيانات ${name} (${role === 'admin' ? 'أدمن' : 'كاشير'}${jobTitle ? ` — ${jobTitle}` : ''})`);
        showToast(`تم تحديث حساب ${name} بنجاح`);
      } else {
        const newId = Date.now();
        const passwordHash = await hashSecret(password);
        const approvalPinHash = (role === 'admin' && approvalPin) ? await hashSecret(approvalPin) : '';
        const newUser = normalizeUserRecord({
          id: newId,
          name,
          role,
          jobTitle,
          monthlySalary,
          shiftStart,
          shiftHours,
          phone,
          email,
          passwordHash,
          approvalPinHash,
          pinHash: '',
          avatar,
          active,
          createdAt: Date.now(),
          lastLoginAt: null,
          isMain: false
        });
        state.users.push(newUser);
        logAudit('إضافة مستخدم', `إنشاء حساب ${name} (${role === 'admin' ? 'أدمن' : 'كاشير'}${jobTitle ? ` — ${jobTitle}` : ''}) برقم ${phone}`);
        showToast(`تم إنشاء حساب ${name} بنجاح`);
      }

      saveState();
      resetUserAccountForm();
      renderUsersManagement();
      updateWorkerCountBadges();
    }

    function toggleUserActive(id) {
      const u = state.users.find(x => x.id === id);
      if (!u) return;
      const isCurrentUser = state.currentUser && u.id === state.currentUser.id;
      const isLastActiveAdmin = u.role === 'admin' && u.active !== false && getActiveAdminsCount() <= 1;
      if (u.active !== false && (isCurrentUser || isLastActiveAdmin)) {
        return showToast('لا يمكن إيقاف الحساب الحالي أو آخر أدمن نشط في النظام', 'error');
      }
      u.active = u.active === false ? true : false;
      logAudit('تغيير حالة مستخدم', `${u.active ? 'تفعيل' : 'إيقاف'} حساب ${u.name}`);
      saveState();
      renderUsersManagement();
      updateWorkerCountBadges();
      showToast(u.active ? `تم تفعيل حساب ${u.name}` : `تم إيقاف حساب ${u.name}`, 'info');
    }

    function deleteUserAccount(id) {
      const u = state.users.find(x => x.id === id);
      if (!u) return;
      const isCurrentUser = state.currentUser && u.id === state.currentUser.id;
      const isLastActiveAdmin = u.role === 'admin' && u.active !== false && getActiveAdminsCount() <= 1;
      if (isCurrentUser || isLastActiveAdmin) {
        return showToast('لا يمكن حذف الحساب الحالي أو آخر أدمن نشط في النظام', 'error');
      }
      showConfirm('حذف حساب المستخدم', `هل تريد حذف حساب "${u.name}" نهائياً؟`, () => {
        state.users = state.users.filter(x => x.id !== id);
        if (String(document.getElementById('user-edit-id').value) === String(id)) {
          resetUserAccountForm();
        }
        logAudit('حذف مستخدم', `حذف حساب ${u.name}`);
        saveState();
        renderUsersManagement();
        updateWorkerCountBadges();
        showToast('تم حذف الحساب', 'info');
      });
    }

    function switchUsersSubTab(subTab) {
      state.activeUsersSubTab = subTab === 'hr' ? 'hr' : 'accounts';
      renderUsersManagement();
    }

    function getCurrentMonthInputValue() {
      const now = new Date();
      return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    }

    function formatTimeHHMM(ts) {
      const d = new Date(ts);
      return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    }

    function toggleHrGraceMinutesInput() {
      const cb = document.getElementById('hr-set-grace-enabled');
      const minsEl = document.getElementById('hr-set-grace-mins');
      if (cb && minsEl) {
        minsEl.disabled = !cb.checked;
      }
    }

    function saveHrSettings(event) {
      if (event) event.preventDefault();
      const nextSettings = normalizeHrSettings({
        workingDaysPerMonth: document.getElementById('hr-set-working-days')?.value,
        enableGracePeriod: Boolean(document.getElementById('hr-set-grace-enabled')?.checked),
        graceMinutes: document.getElementById('hr-set-grace-mins')?.value,
        latePenaltyMultiplier: document.getElementById('hr-set-late-mult')?.value,
        overtimeMultiplier: document.getElementById('hr-set-ot-mult')?.value,
        minOvertimeMinutes: document.getElementById('hr-set-min-ot')?.value
      });
      state.hrSettings = nextSettings;
      logAudit(
        'تعديل إعدادات الرواتب',
        `أيام العمل: ${nextSettings.workingDaysPerMonth} | سماح التأخير: ${nextSettings.enableGracePeriod ? nextSettings.graceMinutes + ' د' : 'معطل'} | معامل التأخير: ${nextSettings.latePenaltyMultiplier} | معامل الإضافي: ${nextSettings.overtimeMultiplier} (أدنى ${nextSettings.minOvertimeMinutes} د)`
      );
      saveState();
      renderStaffHR();
      showToast('تم حفظ إعدادات الرواتب والتأخير والإضافي بنجاح');
    }

    function calculateAttendanceMetrics(user, checkInAt, checkOutAt) {
      const hr = normalizeHrSettings(state.hrSettings);
      let lateMinutes = 0;
      const shiftStartStr = user && user.shiftStart ? String(user.shiftStart).trim() : '';
      const timeMatch = shiftStartStr.match(/^(\d{1,2}):(\d{2})$/);
      if (timeMatch && checkInAt) {
        const hh = Number(timeMatch[1]);
        const mm = Number(timeMatch[2]);
        if (hh >= 0 && hh <= 23 && mm >= 0 && mm <= 59) {
          const inDate = new Date(checkInAt);
          const expectedStart = new Date(
            inDate.getFullYear(),
            inDate.getMonth(),
            inDate.getDate(),
            hh,
            mm,
            0,
            0
          ).getTime();
          const rawLateMins = Math.round((checkInAt - expectedStart) / 60000);
          if (rawLateMins > 0) {
            lateMinutes = (hr.enableGracePeriod && rawLateMins <= hr.graceMinutes) ? 0 : rawLateMins;
          }
        }
      }

      let durationMinutes = 0;
      let overtimeMinutes = 0;
      if (checkOutAt && checkInAt && checkOutAt >= checkInAt) {
        durationMinutes = Math.max(0, Math.round((checkOutAt - checkInAt) / 60000));
        const shiftHours = Number(user && user.shiftHours) || 0;
        if (shiftHours > 0) {
          const rawOt = Math.max(0, durationMinutes - Math.round(shiftHours * 60));
          overtimeMinutes = rawOt >= hr.minOvertimeMinutes ? rawOt : 0;
        }
      }

      return { lateMinutes, durationMinutes, overtimeMinutes };
    }

    function staffCheckIn(userId) {
      const u = state.users.find(x => String(x.id) === String(userId));
      if (!u) return;
      if (!Array.isArray(state.attendanceLogs)) state.attendanceLogs = [];
      const openLog = state.attendanceLogs.find(a => String(a.userId) === String(u.id) && !a.checkOutAt);
      if (openLog) {
        showToast(`${u.name} مسجل حضور بالفعل`, 'info');
        return;
      }
      const now = Date.now();
      const metrics = calculateAttendanceMetrics(u, now, null);
      const rec = normalizeAttendanceRecord({
        id: 'att_' + now + '_' + Math.random().toString(36).slice(2, 6),
        userId: u.id,
        userName: u.name,
        dateStr: getTodayDateInputValue(),
        checkInAt: now,
        checkOutAt: null,
        durationMinutes: 0,
        lateMinutes: metrics.lateMinutes,
        overtimeMinutes: 0,
        note: ''
      });
      state.attendanceLogs.unshift(rec);
      logAudit(
        'تسجيل حضور',
        `تسجيل حضور ${u.name} الساعة ${formatTimeHHMM(now)}${metrics.lateMinutes > 0 ? ` (تأخير ${metrics.lateMinutes} دقيقة)` : ''}`
      );
      saveState();
      renderStaffHR();
      if (metrics.lateMinutes > 0) {
        showToast(`تم تسجيل حضور ${u.name} — تأخير ${metrics.lateMinutes} دقيقة`, 'info');
      } else {
        showToast(`تم تسجيل حضور ${u.name}`);
      }
    }

    function staffCheckOut(userId) {
      const u = state.users.find(x => String(x.id) === String(userId));
      if (!u || !Array.isArray(state.attendanceLogs)) return;
      const openLog = state.attendanceLogs.find(a => String(a.userId) === String(u.id) && !a.checkOutAt);
      if (!openLog) {
        showToast(`${u.name} غير مسجل حضور حالياً`, 'error');
        return;
      }
      const now = Date.now();
      const metrics = calculateAttendanceMetrics(u, openLog.checkInAt, now);
      openLog.checkOutAt = now;
      openLog.durationMinutes = metrics.durationMinutes;
      openLog.overtimeMinutes = metrics.overtimeMinutes;
      const hrs = (openLog.durationMinutes / 60).toFixed(1);
      logAudit(
        'تسجيل انصراف',
        `تسجيل انصراف ${u.name} الساعة ${formatTimeHHMM(now)} (مدة ${hrs} ساعة${metrics.overtimeMinutes > 0 ? ` | إضافي ${metrics.overtimeMinutes} دقيقة` : ''})`
      );
      saveState();
      renderStaffHR();
      showToast(`تم تسجيل انصراف ${u.name} (${hrs} ساعة${metrics.overtimeMinutes > 0 ? ` • إضافي ${metrics.overtimeMinutes} د` : ''})`);
    }

    function editAttendanceCheckOut(logId) {
      if (!Array.isArray(state.attendanceLogs)) return;
      const log = state.attendanceLogs.find(a => a.id === logId);
      if (!log) return;
      const defaultVal = log.checkOutAt ? formatTimeHHMM(log.checkOutAt) : formatTimeHHMM(Date.now());
      const input = window.prompt(
        `أدخل وقت الانصراف للعامل "${log.userName}" بتاريخ ${log.dateStr} بصيغة HH:MM (مثال: 17:30):`,
        defaultVal
      );
      if (input === null) return;
      const cleaned = normalizeDigits(input).trim();
      const match = cleaned.match(/^(\d{1,2}):(\d{2})$/);
      if (!match) {
        showToast('صيغة الوقت غير صحيحة، استخدم HH:MM مثل 17:30', 'error');
        return;
      }
      const hh = Number(match[1]);
      const mm = Number(match[2]);
      if (hh < 0 || hh > 23 || mm < 0 || mm > 59) {
        showToast('الوقت المدخل غير صالح (الساعة 0-23 والدقيقة 0-59)', 'error');
        return;
      }
      const inDate = new Date(log.checkInAt);
      let newCheckOutAt = new Date(
        inDate.getFullYear(),
        inDate.getMonth(),
        inDate.getDate(),
        hh,
        mm,
        0,
        0
      ).getTime();
      if (newCheckOutAt < log.checkInAt) {
        newCheckOutAt += 24 * 60 * 60 * 1000;
      }
      const user = state.users.find(u => String(u.id) === String(log.userId));
      const metrics = calculateAttendanceMetrics(user, log.checkInAt, newCheckOutAt);
      log.checkOutAt = newCheckOutAt;
      log.durationMinutes = metrics.durationMinutes;
      log.overtimeMinutes = metrics.overtimeMinutes;
      const hrs = (log.durationMinutes / 60).toFixed(1);
      logAudit(
        'تعديل وقت انصراف',
        `تعديل انصراف ${log.userName} (${log.dateStr}) إلى ${formatTimeHHMM(newCheckOutAt)} — مدة ${hrs} ساعة${log.overtimeMinutes > 0 ? ` | إضافي ${log.overtimeMinutes} د` : ''}`
      );
      saveState();
      renderStaffHR();
      showToast(`تم تحديث وقت انصراف ${log.userName} إلى ${formatTimeHHMM(newCheckOutAt)}`);
    }

    function deleteAttendanceLog(logId) {
      if (!Array.isArray(state.attendanceLogs)) return;
      const log = state.attendanceLogs.find(a => a.id === logId);
      if (!log) return;
      showConfirm(
        'حذف سجل حضور',
        `هل أنت متأكد من حذف سجل حضور "${log.userName}" بتاريخ ${log.dateStr}؟`,
        () => {
          state.attendanceLogs = state.attendanceLogs.filter(a => a.id !== logId);
          logAudit('حذف سجل حضور', `حذف سجل حضور ${log.userName} بتاريخ ${log.dateStr}`);
          saveState();
          renderStaffHR();
          showToast('تم حذف سجل الحضور');
        }
      );
    }

    function addStaffTransaction(event) {
      event.preventDefault();
      const userIdRaw = document.getElementById('hr-tx-user')?.value;
      const u = state.users.find(x => String(x.id) === String(userIdRaw));
      if (!u) {
        showToast('اختر العامل أولاً', 'error');
        return;
      }
      const type = document.getElementById('hr-tx-type')?.value || 'advance';
      const amount = Number(document.getElementById('hr-tx-amount')?.value);
      const dateStr = (document.getElementById('hr-tx-date')?.value || getTodayDateInputValue()).trim();
      const note = (document.getElementById('hr-tx-note')?.value || '').trim();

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

      const rec = normalizeStaffTransactionRecord({
        id: 'hrtx_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        timestamp,
        dateStr,
        userId: u.id,
        userName: u.name,
        type,
        amount,
        user: state.currentUser ? state.currentUser.name : 'الإدارة',
        note
      });

      if (!Array.isArray(state.staffTransactions)) state.staffTransactions = [];
      state.staffTransactions.unshift(rec);
      const typeLabel = type === 'advance' ? 'سلفة' : (type === 'deduction' ? 'خصم' : 'مكافأة');
      logAudit('حركة رواتب', `${typeLabel} لـ ${u.name} بقيمة ${formatEGP(amount)}${note ? ` (${note})` : ''}`);
      saveState();

      const amtEl = document.getElementById('hr-tx-amount');
      const noteEl = document.getElementById('hr-tx-note');
      if (amtEl) amtEl.value = '';
      if (noteEl) noteEl.value = '';

      renderStaffHR();
      showToast(`تم تسجيل ${typeLabel} لـ ${u.name} بنجاح`);
    }

    function deleteStaffTransaction(id) {
      if (!Array.isArray(state.staffTransactions)) return;
      const target = state.staffTransactions.find(t => t.id === id);
      if (!target) return;
      const typeLabel = target.type === 'advance' ? 'سلفة' : (target.type === 'deduction' ? 'خصم' : 'مكافأة');
      showConfirm(
        'حذف حركة رواتب',
        `هل أنت متأكد من حذف ${typeLabel} لـ "${target.userName}" بقيمة ${formatEGP(target.amount)}؟`,
        () => {
          state.staffTransactions = state.staffTransactions.filter(t => t.id !== id);
          logAudit('حذف حركة رواتب', `حذف ${typeLabel} لـ ${target.userName} بقيمة ${formatEGP(target.amount)}`);
          saveState();
          renderStaffHR();
          showToast('تم حذف الحركة');
        }
      );
    }

    function computeUserMonthlyPayroll(user, monthStr) {
      const hr = normalizeHrSettings(state.hrSettings);
      const month = (monthStr || getCurrentMonthInputValue()).trim();
      const baseSalary = Math.max(0, Number(user.monthlySalary) || 0);
      const shiftHours = Math.max(0, Number(user.shiftHours) || 8);
      const dailyRate = (baseSalary > 0 && hr.workingDaysPerMonth > 0)
        ? Number((baseSalary / hr.workingDaysPerMonth).toFixed(2))
        : 0;
      const hourlyRate = (baseSalary > 0 && shiftHours > 0 && hr.workingDaysPerMonth > 0)
        ? (baseSalary / (hr.workingDaysPerMonth * shiftHours))
        : 0;

      const attLogs = Array.isArray(state.attendanceLogs) ? state.attendanceLogs : [];
      const userAtt = attLogs.filter(a => String(a.userId) === String(user.id) && (a.dateStr || '').startsWith(month));
      const daysCount = new Set(userAtt.map(a => a.dateStr)).size;
      const totalHours = Number((userAtt.reduce((s, a) => s + (Number(a.durationMinutes) || 0), 0) / 60).toFixed(2));
      const totalLateMins = userAtt.reduce((s, a) => s + (Number(a.lateMinutes) || 0), 0);
      const totalOvertimeMins = userAtt.reduce((s, a) => s + (Number(a.overtimeMinutes) || 0), 0);

      const staffTxs = Array.isArray(state.staffTransactions) ? state.staffTransactions : [];
      const userTxs = staffTxs.filter(t => String(t.userId) === String(user.id) && (t.dateStr || '').startsWith(month));
      const advances = userTxs.filter(t => t.type === 'advance').reduce((s, t) => s + (Number(t.amount) || 0), 0);
      const deductions = userTxs.filter(t => t.type === 'deduction').reduce((s, t) => s + (Number(t.amount) || 0), 0);
      const bonuses = userTxs.filter(t => t.type === 'bonus').reduce((s, t) => s + (Number(t.amount) || 0), 0);

      const lateDeduction = Number(((totalLateMins / 60) * hourlyRate * hr.latePenaltyMultiplier).toFixed(2));
      const overtimeBonus = Number(((totalOvertimeMins / 60) * hourlyRate * hr.overtimeMultiplier).toFixed(2));
      const netPayable = Number((baseSalary - advances - deductions - lateDeduction + bonuses + overtimeBonus).toFixed(2));

      const fixedExpenses = Array.isArray(state.fixedExpenses) ? state.fixedExpenses : [];
      const isPaid = fixedExpenses.some(e => {
        if (e.category !== 'رواتب') return false;
        if (e.hrPayrollUserId !== undefined && e.hrPayrollUserId !== null && e.hrPayrollMonth) {
          return String(e.hrPayrollUserId) === String(user.id) && String(e.hrPayrollMonth) === month;
        }
        const title = String(e.title || '');
        return title.includes(user.name) && title.includes(month);
      });

      return {
        baseSalary,
        dailyRate,
        hourlyRate,
        daysCount,
        totalHours,
        totalLateMins,
        totalOvertimeMins,
        advances,
        deductions,
        bonuses,
        lateDeduction,
        overtimeBonus,
        netPayable,
        isPaid
      };
    }

    function deductAbsenceDay(userId, monthStr) {
      const user = state.users.find(x => String(x.id) === String(userId));
      if (!user) return;
      const month = (monthStr || getCurrentMonthInputValue()).trim();
      const payroll = computeUserMonthlyPayroll(user, month);
      if (payroll.dailyRate <= 0) {
        showToast('يرجى تحديد الراتب الشهري للعامل أولاً لحساب قيمة اليومية', 'error');
        return;
      }
      showConfirm(
        'خصم غياب يوم',
        `هل تريد تسجيل خصم غياب يوم واحد للعامل "${user.name}" بقيمة ${formatEGP(payroll.dailyRate)}؟`,
        () => {
          if (!Array.isArray(state.staffTransactions)) state.staffTransactions = [];
          const rec = normalizeStaffTransactionRecord({
            id: 'hrtx_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
            timestamp: Date.now(),
            dateStr: getTodayDateInputValue(),
            userId: user.id,
            userName: user.name,
            type: 'deduction',
            amount: payroll.dailyRate,
            user: state.currentUser ? state.currentUser.name : 'الإدارة',
            note: 'خصم غياب يوم (' + month + ')'
          });
          state.staffTransactions.unshift(rec);
          logAudit('خصم غياب يوم', `خصم غياب يوم لـ ${user.name} عن ${month} بقيمة ${formatEGP(payroll.dailyRate)}`);
          saveState();
          renderStaffHR();
          showToast(`تم تسجيل خصم غياب يوم لـ ${user.name} (${formatEGP(payroll.dailyRate)})`);
        }
      );
    }

    function printSalaryReceipt(userId, monthStr) {
      const user = state.users.find(x => String(x.id) === String(userId));
      if (!user) return;
      const month = (monthStr || getCurrentMonthInputValue()).trim();
      const p = computeUserMonthlyPayroll(user, month);
      const s = state.settings || DEFAULT_SETTINGS;

      const html = `
        <div class="text-center pb-2.5 border-b-2 border-dashed border-slate-800 mb-2.5">
          <div class="text-base font-black text-slate-900">${escapeHtml(s.cafeName || 'كافيه الأصالة')}</div>
          ${s.address ? `<div class="text-[10px] font-bold text-slate-600">${escapeHtml(s.address)}</div>` : ''}
          ${s.phone ? `<div class="text-[10px] font-mono font-bold text-slate-600" dir="ltr">${escapeHtml(s.phone)}</div>` : ''}
          <div class="mt-2 inline-block px-2.5 py-0.5 rounded bg-slate-900 text-white text-[11px] font-black">إيصال قبض راتب</div>
        </div>

        <div class="space-y-1 text-[11px] font-bold pb-2.5 border-b border-dashed border-slate-400 mb-2.5">
          <div class="flex justify-between"><span>الشهر:</span><span class="font-mono">${escapeHtml(month)}</span></div>
          <div class="flex justify-between"><span>اسم العامل:</span><span>${escapeHtml(user.name)}</span></div>
          ${user.jobTitle ? `<div class="flex justify-between"><span>المسمى الوظيفي:</span><span>${escapeHtml(user.jobTitle)}</span></div>` : ''}
          <div class="flex justify-between"><span>الحضور:</span><span>${p.daysCount} يوم (${p.totalHours.toFixed(1)} ساعة)</span></div>
        </div>

        <div class="space-y-1 text-[11px] font-bold pb-2.5 border-b-2 border-dashed border-slate-800 mb-2.5">
          <div class="flex justify-between"><span>الراتب الأساسي:</span><span>${formatEGP(p.baseSalary)}</span></div>
          <div class="flex justify-between text-emerald-800"><span>بدل الإضافي (${p.totalOvertimeMins} د):</span><span>+ ${formatEGP(p.overtimeBonus)}</span></div>
          <div class="flex justify-between text-emerald-800"><span>المكافآت:</span><span>+ ${formatEGP(p.bonuses)}</span></div>
          <div class="flex justify-between text-rose-800"><span>السلف:</span><span>- ${formatEGP(p.advances)}</span></div>
          <div class="flex justify-between text-rose-800"><span>الخصومات:</span><span>- ${formatEGP(p.deductions)}</span></div>
          <div class="flex justify-between text-rose-800"><span>خصم التأخير (${p.totalLateMins} د):</span><span>- ${formatEGP(p.lateDeduction)}</span></div>
        </div>

        <div class="space-y-1.5 text-[11px] font-bold mb-3">
          <div class="flex justify-between text-sm font-black"><span>صافي المقبوض:</span><span>${formatEGP(p.netPayable)}</span></div>
          <div class="flex justify-between text-[10px]"><span>حالة الصرف:</span><span>${p.isPaid ? 'تم الصرف ✓' : 'لم يتم الصرف بعد'}</span></div>
          <div class="flex justify-between text-[10px] text-slate-600"><span>تاريخ الطباعة:</span><span dir="ltr">${escapeHtml(formatDateTime(Date.now()))}</span></div>
        </div>

        <div class="mt-5 pt-3 border-t border-dashed border-slate-400 text-[11px] font-bold text-center space-y-2">
          <p>توقيع المستلم: ............................</p>
          ${s.receiptFooter ? `<p class="text-[10px] text-slate-500 pt-1">${escapeHtml(s.receiptFooter)}</p>` : ''}
        </div>
      `;

      const titleEl = document.getElementById('receipt-modal-title');
      if (titleEl) titleEl.textContent = 'إيصال قبض راتب (80mm)';
      const printArea = document.getElementById('print-area');
      if (printArea) printArea.innerHTML = html;
      openModal('modal-receipt');
    }

    function payoutStaffSalary(userId, monthStr) {
      const user = state.users.find(x => String(x.id) === String(userId));
      if (!user) return;
      const month = (monthStr || getCurrentMonthInputValue()).trim();
      const p = computeUserMonthlyPayroll(user, month);

      if (p.isPaid) {
        showToast(`تم صرف راتب ${user.name} عن شهر ${month} بالفعل`, 'info');
        return;
      }

      if (p.netPayable <= 0) {
        showToast('لا يوجد صافي مستحق أكبر من 0 لصرفه لهذا الشهر', 'error');
        return;
      }

      showConfirm(
        'تأكيد صرف الراتب',
        `هل تريد صرف راتب "${user.name}" عن شهر ${month} بقيمة ${formatEGP(p.netPayable)} وترحيله تلقائياً إلى المصروفات الثابتة (تصنيف: رواتب)؟`,
        () => {
          if (!Array.isArray(state.fixedExpenses)) state.fixedExpenses = [];
          const expRec = normalizeFixedExpenseRecord({
            id: 'fexp_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
            timestamp: Date.now(),
            dateStr: getTodayDateInputValue(),
            category: 'رواتب',
            title: `راتب ${user.name} (${month})`,
            amount: p.netPayable,
            paymentMethod: 'خزنة الإدارة',
            user: state.currentUser ? state.currentUser.name : 'الإدارة',
            note: `أساسي ${formatEGP(p.baseSalary)} | إضافي ${formatEGP(p.overtimeBonus)} | مكافآت ${formatEGP(p.bonuses)} | سلف ${formatEGP(p.advances)} | خصومات ${formatEGP(p.deductions)} | تأخير ${formatEGP(p.lateDeduction)}`,
            hrPayrollUserId: user.id,
            hrPayrollMonth: month
          });
          state.fixedExpenses.unshift(expRec);
          logAudit('صرف راتب', `صرف راتب ${user.name} عن ${month} بقيمة ${formatEGP(p.netPayable)} (مُرحّل للمصروفات الثابتة)`);
          saveState();
          if (typeof insertExpenseRow === 'function') insertExpenseRow(expRec, { expenseType: 'fixed' });
          renderStaffHR();
          showToast(`تم صرف راتب ${user.name} (${formatEGP(p.netPayable)}) وتسجيله في المصروفات الثابتة`);
        }
      );
    }

    function renderStaffHR() {
      const monthEl = document.getElementById('hr-month-filter');
      if (monthEl && !monthEl.value) monthEl.value = getCurrentMonthInputValue();
      const monthStr = (monthEl && monthEl.value) ? monthEl.value : getCurrentMonthInputValue();

      const txDateEl = document.getElementById('hr-tx-date');
      if (txDateEl && !txDateEl.value) txDateEl.value = getTodayDateInputValue();

      // Populate HR policy settings card
      const hr = normalizeHrSettings(state.hrSettings);
      const wdEl = document.getElementById('hr-set-working-days');
      const geEl = document.getElementById('hr-set-grace-enabled');
      const gmEl = document.getElementById('hr-set-grace-mins');
      const lmEl = document.getElementById('hr-set-late-mult');
      const omEl = document.getElementById('hr-set-ot-mult');
      const moEl = document.getElementById('hr-set-min-ot');
      if (wdEl) wdEl.value = String(hr.workingDaysPerMonth);
      if (geEl) geEl.checked = Boolean(hr.enableGracePeriod);
      if (gmEl) {
        gmEl.value = String(hr.graceMinutes);
        gmEl.disabled = !hr.enableGracePeriod;
      }
      if (lmEl) lmEl.value = String(hr.latePenaltyMultiplier);
      if (omEl) omEl.value = String(hr.overtimeMultiplier);
      if (moEl) moEl.value = String(hr.minOvertimeMinutes);

      const activeUsers = state.users.filter(u => u.active !== false);
      const attLogs = Array.isArray(state.attendanceLogs) ? state.attendanceLogs : [];
      const staffTxs = Array.isArray(state.staffTransactions) ? state.staffTransactions : [];

      // Populate employee select in advances/deductions/bonuses form
      const txUserSelect = document.getElementById('hr-tx-user');
      if (txUserSelect) {
        const prevVal = txUserSelect.value;
        txUserSelect.innerHTML = !activeUsers.length
          ? `<option value="">لا يوجد عمال نشطون</option>`
          : activeUsers.map(u => `<option value="${escapeHtml(String(u.id))}">${escapeHtml(u.name)}</option>`).join('');
        if (prevVal && activeUsers.some(u => String(u.id) === String(prevVal))) {
          txUserSelect.value = prevVal;
        }
      }

      // Section A: Daily Attendance cards
      let presentCount = 0;
      const attListEl = document.getElementById('hr-attendance-list');
      if (attListEl) {
        attListEl.innerHTML = !activeUsers.length
          ? `<p class="text-sm text-slate-400 font-bold text-center py-6 col-span-full">لا يوجد عمال نشطون حالياً</p>`
          : activeUsers.map(u => {
            const openLog = attLogs.find(a => String(a.userId) === String(u.id) && !a.checkOutAt);
            if (openLog) presentCount += 1;
            const statusHtml = openLog
              ? `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-100 text-emerald-800">🟢 حاضر منذ ${formatTimeHHMM(openLog.checkInAt)}</span>`
              : `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-slate-200 text-slate-600">⚪ غير مسجل حضور</span>`;
            const actionBtn = openLog
              ? `<button type="button" onclick="staffCheckOut(${u.id})" class="px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold transition shadow-sm">🔴 تسجيل انصراف</button>`
              : `<button type="button" onclick="staffCheckIn(${u.id})" class="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold transition shadow-sm">🟢 تسجيل حضور</button>`;
            return `
              <div class="p-3.5 rounded-2xl border ${openLog ? 'border-emerald-200 bg-emerald-50/40' : 'border-slate-200 bg-slate-50/60'} flex items-center justify-between gap-3">
                <div class="min-w-0 space-y-1">
                  <p class="font-extrabold text-sm text-slate-900 truncate">${escapeHtml(u.name)}</p>
                  ${u.jobTitle ? `<p class="text-[11px] font-bold text-slate-500 truncate">${escapeHtml(u.jobTitle)}</p>` : ''}
                  ${u.shiftStart ? `<p class="text-[10px] font-extrabold text-indigo-700">🕒 ${escapeHtml(u.shiftStart)} (${u.shiftHours || 8} س)</p>` : ''}
                  <div>${statusHtml}</div>
                </div>
                <div class="shrink-0">${actionBtn}</div>
              </div>
            `;
          }).join('');
      }
      const attBadge = document.getElementById('hr-attendance-summary-badge');
      if (attBadge) attBadge.textContent = `${presentCount} حاضر الآن من ${activeUsers.length}`;

      // Section A2: Monthly Attendance Log table
      const monthAttLogs = attLogs
        .filter(a => (a.dateStr || '').startsWith(monthStr))
        .sort((a, b) => (Number(b.checkInAt) || 0) - (Number(a.checkInAt) || 0));
      const attLogBadge = document.getElementById('hr-att-log-badge');
      if (attLogBadge) attLogBadge.textContent = `${monthAttLogs.length} سجل في ${monthStr}`;

      const attLogTbody = document.getElementById('hr-att-log-tbody');
      if (attLogTbody) {
        attLogTbody.innerHTML = !monthAttLogs.length
          ? `<tr><td colspan="8" class="py-8 text-center text-slate-400 font-bold">لا توجد سجلات حضور وانصراف في هذا الشهر</td></tr>`
          : monthAttLogs.map(log => {
            const hrsText = log.checkOutAt ? `${((Number(log.durationMinutes) || 0) / 60).toFixed(1)} س` : '—';
            const lateMins = Number(log.lateMinutes) || 0;
            const otMins = Number(log.overtimeMinutes) || 0;
            return `
              <tr class="hover:bg-slate-50">
                <td class="py-2.5 px-3 text-xs font-bold text-slate-600 whitespace-nowrap">${escapeHtml(log.dateStr || '')}</td>
                <td class="py-2.5 px-3 font-extrabold text-slate-900 whitespace-nowrap">${escapeHtml(log.userName)}</td>
                <td class="py-2.5 px-3 text-xs font-mono font-bold text-slate-700 whitespace-nowrap">${formatTimeHHMM(log.checkInAt)}</td>
                <td class="py-2.5 px-3 text-xs font-mono font-bold ${log.checkOutAt ? 'text-slate-700' : 'text-emerald-700'} whitespace-nowrap">${log.checkOutAt ? formatTimeHHMM(log.checkOutAt) : 'حاضر الآن'}</td>
                <td class="py-2.5 px-3 text-xs font-bold text-slate-700 whitespace-nowrap">${hrsText}</td>
                <td class="py-2.5 px-3 text-xs font-extrabold whitespace-nowrap ${lateMins > 0 ? 'text-rose-600' : 'text-slate-400'}">${lateMins > 0 ? `${lateMins} د` : '—'}</td>
                <td class="py-2.5 px-3 text-xs font-extrabold whitespace-nowrap ${otMins > 0 ? 'text-emerald-600' : 'text-slate-400'}">${otMins > 0 ? `${otMins} د` : '—'}</td>
                <td class="py-2.5 px-3 text-center whitespace-nowrap">
                  <div class="inline-flex items-center gap-1">
                    <button type="button" onclick="editAttendanceCheckOut('${escapeHtml(log.id)}')" class="px-2 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold transition">✏️ تعديل</button>
                    <button type="button" onclick="deleteAttendanceLog('${escapeHtml(log.id)}')" class="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold transition" title="حذف السجل">🗑️</button>
                  </div>
                </td>
              </tr>
            `;
          }).join('');
      }

      // Section B: Staff Advances, Deductions & Bonuses table
      const monthTxs = staffTxs
        .filter(t => (t.dateStr || '').startsWith(monthStr))
        .sort((a, b) => (Number(b.timestamp) || 0) - (Number(a.timestamp) || 0));
      const txBadge = document.getElementById('hr-tx-summary-badge');
      if (txBadge) txBadge.textContent = `${monthTxs.length} حركة في ${monthStr}`;

      const txTbody = document.getElementById('hr-tx-tbody');
      if (txTbody) {
        txTbody.innerHTML = !monthTxs.length
          ? `<tr><td colspan="7" class="py-8 text-center text-slate-400 font-bold">لا توجد سلف أو خصومات أو مكافآت في هذا الشهر</td></tr>`
          : monthTxs.map(tx => {
            const typeBadge = tx.type === 'advance'
              ? `<span class="px-2 py-0.5 rounded-lg bg-amber-100 text-amber-900 text-xs font-extrabold">سلفة</span>`
              : tx.type === 'deduction'
                ? `<span class="px-2 py-0.5 rounded-lg bg-rose-100 text-rose-800 text-xs font-extrabold">خصم</span>`
                : `<span class="px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 text-xs font-extrabold">مكافأة</span>`;
            const amountClass = tx.type === 'bonus' ? 'text-emerald-700' : 'text-rose-700';
            return `
              <tr class="hover:bg-slate-50">
                <td class="py-2.5 px-3 text-xs font-bold text-slate-600 whitespace-nowrap">${escapeHtml(tx.dateStr || '')}</td>
                <td class="py-2.5 px-3 font-extrabold text-slate-900">${escapeHtml(tx.userName)}</td>
                <td class="py-2.5 px-3">${typeBadge}</td>
                <td class="py-2.5 px-3 font-black ${amountClass} whitespace-nowrap">${formatEGP(tx.amount)}</td>
                <td class="py-2.5 px-3 text-xs font-bold text-slate-700">${escapeHtml(tx.user)}</td>
                <td class="py-2.5 px-3 text-xs text-slate-500">${escapeHtml(tx.note || '—')}</td>
                <td class="py-2.5 px-3 text-center">
                  <button type="button" onclick="deleteStaffTransaction('${escapeHtml(tx.id)}')" class="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold transition">🗑️ حذف</button>
                </td>
              </tr>
            `;
          }).join('');
      }

      // Section C: Monthly Payroll Summary table
      let totalPayrollNet = 0;
      const payrollTbody = document.getElementById('hr-payroll-tbody');
      if (payrollTbody) {
        payrollTbody.innerHTML = !activeUsers.length
          ? `<tr><td colspan="10" class="py-8 text-center text-slate-400 font-bold">لا يوجد عمال نشطون</td></tr>`
          : activeUsers.map(u => {
            const p = computeUserMonthlyPayroll(u, monthStr);
            if (p.netPayable > 0) totalPayrollNet += p.netPayable;

            const payoutBtnHtml = p.isPaid
              ? `<button type="button" disabled class="px-2.5 py-1.5 rounded-xl text-xs font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-200 cursor-not-allowed">✅ تم الصرف</button>`
              : `<button type="button" onclick="payoutStaffSalary(${u.id}, '${escapeHtml(monthStr)}')" ${p.netPayable <= 0 ? 'disabled' : ''} class="px-2.5 py-1.5 rounded-xl text-xs font-extrabold transition ${p.netPayable <= 0 ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'}">💸 صرف الراتب</button>`;

            return `
              <tr class="hover:bg-slate-50">
                <td class="py-3 px-3">
                  <div class="font-extrabold text-slate-900 whitespace-nowrap">${escapeHtml(u.name)}</div>
                  ${u.jobTitle ? `<div class="text-[11px] font-semibold text-slate-400">${escapeHtml(u.jobTitle)}</div>` : ''}
                  ${p.dailyRate > 0 ? `<div class="text-[10px] font-bold text-slate-500">اليومية: ${formatEGP(p.dailyRate)}</div>` : ''}
                </td>
                <td class="py-3 px-3 font-bold text-slate-800 whitespace-nowrap">${formatEGP(p.baseSalary)}</td>
                <td class="py-3 px-3 text-xs font-bold text-slate-600 whitespace-nowrap">${p.daysCount} يوم • ${p.totalHours.toFixed(1)} س</td>
                <td class="py-3 px-3 whitespace-nowrap">
                  <div class="font-bold text-rose-600">${formatEGP(p.lateDeduction)}</div>
                  ${p.totalLateMins > 0 ? `<div class="text-[10px] font-bold text-rose-400">${p.totalLateMins} د</div>` : ''}
                </td>
                <td class="py-3 px-3 whitespace-nowrap">
                  <div class="font-bold text-emerald-600">${formatEGP(p.overtimeBonus)}</div>
                  ${p.totalOvertimeMins > 0 ? `<div class="text-[10px] font-bold text-emerald-500">${p.totalOvertimeMins} د</div>` : ''}
                </td>
                <td class="py-3 px-3 font-bold text-amber-700 whitespace-nowrap">${formatEGP(p.advances)}</td>
                <td class="py-3 px-3 font-bold text-rose-600 whitespace-nowrap">${formatEGP(p.deductions)}</td>
                <td class="py-3 px-3 font-bold text-emerald-600 whitespace-nowrap">${formatEGP(p.bonuses)}</td>
                <td class="py-3 px-3 font-black ${p.netPayable < 0 ? 'text-rose-700' : 'text-slate-950'} whitespace-nowrap">
                  ${formatEGP(p.netPayable)}
                </td>
                <td class="py-3 px-3 text-center whitespace-nowrap">
                  <div class="inline-flex flex-wrap items-center justify-center gap-1.5">
                    <button type="button" onclick="deductAbsenceDay(${u.id}, '${escapeHtml(monthStr)}')" ${p.dailyRate <= 0 ? 'disabled' : ''} class="px-2 py-1.5 rounded-xl text-xs font-extrabold transition ${p.dailyRate <= 0 ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 'bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200'}">➖ خصم غياب يوم</button>
                    <button type="button" onclick="printSalaryReceipt(${u.id}, '${escapeHtml(monthStr)}')" class="px-2 py-1.5 rounded-xl text-xs font-extrabold bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 transition">🖨️ إيصال</button>
                    ${payoutBtnHtml}
                  </div>
                </td>
              </tr>
            `;
          }).join('');
      }
      const payrollBadge = document.getElementById('hr-payroll-total-badge');
      if (payrollBadge) payrollBadge.textContent = `إجمالي المستحق: ${formatEGP(totalPayrollNet)}`;
    }

    function renderUsersManagement() {
      const isHR = state.activeUsersSubTab === 'hr';
      const accPanel = document.getElementById('users-panel-accounts');
      const hrPanel = document.getElementById('users-panel-hr');
      const accBtn = document.getElementById('users-subtab-accounts');
      const hrBtn = document.getElementById('users-subtab-hr');
      if (accPanel) accPanel.classList.toggle('hidden', isHR);
      if (hrPanel) hrPanel.classList.toggle('hidden', !isHR);
      if (accBtn) {
        accBtn.className = isHR
          ? 'px-4 py-2 rounded-xl text-sm font-extrabold bg-slate-100 text-slate-700 hover:bg-slate-200 transition'
          : 'px-4 py-2 rounded-xl text-sm font-extrabold bg-slate-900 text-white transition';
      }
      if (hrBtn) {
        hrBtn.className = isHR
          ? 'px-4 py-2 rounded-xl text-sm font-extrabold bg-slate-900 text-white transition'
          : 'px-4 py-2 rounded-xl text-sm font-extrabold bg-slate-100 text-slate-700 hover:bg-slate-200 transition';
      }
      if (isHR) {
        renderStaffHR();
        return;
      }

      const listEl = document.getElementById('users-manage-list');
      const summaryEl = document.getElementById('users-manage-summary');
      if (!listEl) return;

      const total = state.users.length;
      const activeCount = state.users.filter(u => u.active !== false).length;
      const legacyCount = state.users.filter(u => !u.phone || !u.passwordHash).length;
      if (summaryEl) {
        summaryEl.textContent = `${total} حساب (${activeCount} نشط)${legacyCount ? ` • ${legacyCount} يحتاج استكمال بيانات الدخول` : ''}`;
      }

      const activeAdmins = getActiveAdminsCount();

      listEl.innerHTML = state.users.map(u => {
        const isAdmin = u.role === 'admin';
        const isActive = u.active !== false;
        const isCurrentUser = state.currentUser && u.id === state.currentUser.id;
        const isProtected = isCurrentUser || (isAdmin && isActive && activeAdmins <= 1);
        const needsCredentials = !u.phone || !u.passwordHash;
        const avatarBg = u.avatar
          ? 'border-2 border-amber-400/60'
          : (isAdmin ? 'bg-amber-500 text-slate-950' : 'bg-blue-500 text-white');

        return `
          <div class="p-4 rounded-2xl border ${isActive ? 'border-slate-200 bg-slate-50/70' : 'border-rose-200 bg-rose-50/40'} flex flex-col justify-between gap-3 transition hover:shadow-sm">
            <div class="flex items-start gap-3">
              <div class="w-12 h-12 rounded-full ${avatarBg} font-black text-base flex items-center justify-center overflow-hidden shrink-0 shadow-sm">
                ${renderUserAvatarContent(u)}
              </div>
              <div class="min-w-0 flex-1 space-y-1">
                <div class="flex flex-wrap items-center gap-1.5">
                  <p class="font-extrabold text-sm text-slate-900 truncate">${escapeHtml(u.name)}</p>
                  <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold ${isAdmin ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'}">
                    ${isAdmin ? 'أدمن' : 'كاشير'}
                  </span>
                  <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold ${isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-700'}">
                    ${isActive ? 'نشط' : 'موقوف'}
                  </span>
                  ${isCurrentUser ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-slate-900 text-white">أنت</span>` : ''}
                  ${u.monthlySalary > 0 ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-800 border border-emerald-200">💵 ${formatEGP(u.monthlySalary)} / شهر</span>` : ''}
                  ${u.shiftStart ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-indigo-50 text-indigo-800 border border-indigo-200">🕒 ${escapeHtml(u.shiftStart)} (${u.shiftHours || 8} س)</span>` : ''}
                </div>

                ${u.jobTitle ? `<p class="text-xs font-bold text-slate-600">🏷️ ${escapeHtml(u.jobTitle)}</p>` : ''}

                <div class="space-y-0.5 pt-0.5">
                  <p class="text-xs font-mono font-bold text-slate-700" dir="ltr">📱 ${u.phone ? escapeHtml(u.phone) : 'غير مسجل'}</p>
                  ${u.email ? `<p class="text-[11px] font-mono text-slate-500 truncate" dir="ltr">📧 ${escapeHtml(u.email)}</p>` : ''}
                </div>

                ${needsCredentials ? `
                  <div class="pt-1">
                    <span class="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-900 border border-amber-300">
                      ⚠️ يحتاج استكمال بيانات الدخول
                    </span>
                  </div>
                ` : ''}

                <p class="text-[11px] font-semibold text-slate-400 pt-0.5">
                  آخر دخول: ${u.lastLoginAt ? formatDateTime(u.lastLoginAt) : 'لم يسجل دخول بعد'}
                </p>
              </div>
            </div>

            <div class="flex items-center justify-between gap-1.5 pt-2.5 border-t border-slate-200/80">
              <button type="button" onclick="editUserAccount(${u.id})" class="flex-1 py-1.5 px-2.5 rounded-xl bg-white border border-slate-300 hover:bg-amber-50 hover:border-amber-400 text-slate-800 text-xs font-extrabold transition">
                ✏️ تعديل
              </button>
              <button
                type="button"
                onclick="toggleUserActive(${u.id})"
                ${isProtected && isActive ? 'disabled' : ''}
                class="py-1.5 px-2.5 rounded-xl text-xs font-extrabold transition ${
                  isProtected && isActive
                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    : isActive
                      ? 'bg-slate-200 hover:bg-slate-300 text-slate-700'
                      : 'bg-emerald-100 hover:bg-emerald-200 text-emerald-800'
                }"
              >
                ${isActive ? 'إيقاف' : 'تفعيل'}
              </button>
              <button
                type="button"
                onclick="deleteUserAccount(${u.id})"
                ${isProtected ? 'disabled' : ''}
                title="${isProtected ? 'لا يمكن حذف الحساب الحالي أو آخر أدمن نشط' : 'حذف الحساب'}"
                class="py-1.5 px-2.5 rounded-xl text-xs font-extrabold transition ${
                  isProtected
                    ? 'bg-slate-100 text-slate-300 cursor-not-allowed'
                    : 'bg-rose-50 hover:bg-rose-100 text-rose-600'
                }"
              >
                🗑️
              </button>
            </div>
          </div>
        `;
      }).join('');
    }
