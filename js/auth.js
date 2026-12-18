    // ==================== AUTHENTICATION, PHONE+PASSWORD LOGIN & LEGACY MIGRATION ====================
    function renderLoginScreen() {
      const cafeNameEl = document.getElementById('login-cafe-name');
      if (cafeNameEl) cafeNameEl.textContent = state.settings.cafeName || "ISKANDER'S CAFE";

      const legacyAdmins = getLegacyUnmigratedAdmins();
      const hasAnyPhoneLoginUser = state.users.some(u => u.active !== false && u.phone && u.passwordHash);
      const bannerEl = document.getElementById('legacy-migration-banner');
      if (bannerEl) {
        bannerEl.classList.toggle('hidden', legacyAdmins.length === 0);
      }

      // If no user can log in with phone+password yet and a legacy admin exists, open migration mode automatically
      if (legacyAdmins.length > 0 && !hasAnyPhoneLoginUser) {
        state.legacyMigrationMode = true;
      } else if (legacyAdmins.length === 0) {
        state.legacyMigrationMode = false;
      }

      const signinPanel = document.getElementById('login-panel-signin');
      const migratePanel = document.getElementById('login-panel-migration');
      const toggleBtn = document.getElementById('btn-toggle-legacy-migration');
      if (signinPanel) signinPanel.classList.toggle('hidden', state.legacyMigrationMode);
      if (migratePanel) migratePanel.classList.toggle('hidden', !state.legacyMigrationMode);
      if (toggleBtn) {
        toggleBtn.textContent = state.legacyMigrationMode
          ? '← العودة لشاشة تسجيل الدخول'
          : '🔄 ترقية حساب الأدمن الآن';
      }

      const phoneInput = document.getElementById('login-phone-input');
      const passInput = document.getElementById('login-password-input');
      const rememberChk = document.getElementById('login-remember-phone');
      const errEl = document.getElementById('login-error-msg');
      const migErrEl = document.getElementById('migrate-error-msg');

      if (errEl) errEl.textContent = '';
      if (migErrEl) migErrEl.textContent = '';
      if (passInput) passInput.value = '';

      let rememberedPhone = '';
      try {
        rememberedPhone = localStorage.getItem(REMEMBERED_PHONE_KEY) || '';
      } catch (e) {}

      if (phoneInput) {
        phoneInput.value = rememberedPhone;
      }
      if (rememberChk) {
        rememberChk.checked = Boolean(rememberedPhone);
      }

      updateWorkerCountBadges();
    }

    function toggleLegacyMigrationMode(forceVal) {
      const legacyAdmins = getLegacyUnmigratedAdmins();
      if (!legacyAdmins.length) {
        state.legacyMigrationMode = false;
      } else {
        state.legacyMigrationMode = typeof forceVal === 'boolean' ? forceVal : !state.legacyMigrationMode;
      }
      const signinPanel = document.getElementById('login-panel-signin');
      const migratePanel = document.getElementById('login-panel-migration');
      const toggleBtn = document.getElementById('btn-toggle-legacy-migration');
      if (signinPanel) signinPanel.classList.toggle('hidden', state.legacyMigrationMode);
      if (migratePanel) migratePanel.classList.toggle('hidden', !state.legacyMigrationMode);
      if (toggleBtn) {
        toggleBtn.textContent = state.legacyMigrationMode
          ? '← العودة لشاشة تسجيل الدخول'
          : '🔄 ترقية حساب الأدمن الآن';
      }
      const errEl = document.getElementById('login-error-msg');
      const migErrEl = document.getElementById('migrate-error-msg');
      if (errEl) errEl.textContent = '';
      if (migErrEl) migErrEl.textContent = '';
    }

    function completeUserLogin(user, methodLabel = 'رقم التليفون وكلمة المرور') {
      user.lastLoginAt = Date.now();
      state.currentUser = user;
      try {
        sessionStorage.setItem(SESSION_UID_KEY, String(user.id));
      } catch (e) {}
      logAudit(
        'تسجيل دخول',
        `دخول المستخدم ${user.name} (${user.role === 'admin' ? 'أدمن' : 'كاشير'})${user.phone ? ` — ${user.phone}` : ''}${methodLabel ? ` — ${methodLabel}` : ''}`,
        user.name
      );
      document.getElementById('login-screen').classList.add('hidden');
      document.getElementById('app-shell').classList.remove('hidden');
      if (typeof window.applyAppTheme === 'function') window.applyAppTheme();
      applyRoleUI();
      populateTableSelect();
      switchTab('pos');
      showToast(`أهلاً بك، ${user.name}`);
    }

    async function attemptPhonePasswordLogin(e) {
      e.preventDefault();
      const phoneRaw = document.getElementById('login-phone-input').value;
      const password = document.getElementById('login-password-input').value;
      const remember = Boolean(document.getElementById('login-remember-phone').checked);
      const errEl = document.getElementById('login-error-msg');
      errEl.textContent = '';

      const normPhone = normalizePhone(phoneRaw);
      if (!normPhone || !password) {
        errEl.textContent = 'يرجى إدخال رقم التليفون وكلمة المرور';
        return;
      }

      const matched = state.users.find(u => u.phone && normalizePhone(u.phone) === normPhone);
      if (!matched) {
        logAudit('login_failed', `محاولة دخول فاشلة — رقم غير مسجل (${normPhone})`, normPhone);
        errEl.textContent = 'رقم التليفون أو كلمة المرور غير صحيحة!';
        return;
      }

      if (matched.active === false) {
        logAudit('login_failed', `محاولة دخول فاشلة لحساب موقوف (${normPhone})`, matched.name);
        errEl.textContent = 'هذا الحساب موقوف حالياً. تواصل مع الأدمن لإعادة تفعيله.';
        return;
      }

      if (!matched.passwordHash) {
        logAudit('login_failed', `محاولة دخول فاشلة — لم يتم تعيين كلمة مرور (${normPhone})`, matched.name);
        errEl.textContent = 'لم يتم تعيين كلمة مرور لهذا الحساب بعد. تواصل مع الأدمن.';
        return;
      }

      const passOk = await verifySecret(password, matched.passwordHash);
      if (!passOk) {
        logAudit('login_failed', `محاولة دخول فاشلة — كلمة مرور غير صحيحة (${normPhone})`, matched.name);
        errEl.textContent = 'رقم التليفون أو كلمة المرور غير صحيحة!';
        return;
      }

      // Upgrade any legacy plaintext password to SHA-256 hash transparently
      if (!String(matched.passwordHash).startsWith('sha256:')) {
        matched.passwordHash = await hashSecret(password);
      }

      try {
        if (remember) {
          localStorage.setItem(REMEMBERED_PHONE_KEY, normPhone);
        } else {
          localStorage.removeItem(REMEMBERED_PHONE_KEY);
        }
      } catch (err) {}

      document.getElementById('login-password-input').value = '';
      completeUserLogin(matched, 'رقم التليفون وكلمة المرور');
    }

    async function submitLegacyAdminMigration(e) {
      e.preventDefault();
      const errEl = document.getElementById('migrate-error-msg');
      errEl.textContent = '';

      const legacyPin = normalizeDigits(document.getElementById('migrate-legacy-pin').value).trim();
      const phone = normalizePhone(document.getElementById('migrate-phone').value);
      const email = document.getElementById('migrate-email').value.trim().toLowerCase();
      const jobTitle = document.getElementById('migrate-job-title').value.trim();
      const newPass = document.getElementById('migrate-password').value;
      const confirmPass = document.getElementById('migrate-password-confirm').value;

      if (!legacyPin) {
        errEl.textContent = 'يرجى إدخال الرمز السري القديم للأدمن';
        return;
      }
      if (!isValidPhone(phone)) {
        errEl.textContent = 'يرجى إدخال رقم تليفون صحيح (8 إلى 15 رقماً)';
        return;
      }
      if (email && !isValidEmail(email)) {
        errEl.textContent = 'يرجى إدخال بريد إلكتروني صحيح';
        return;
      }
      if (newPass.length < 6) {
        errEl.textContent = 'كلمة المرور الجديدة يجب أن تكون 6 أحرف أو أرقام على الأقل';
        return;
      }
      if (newPass !== confirmPass) {
        errEl.textContent = 'كلمة المرور وتأكيد كلمة المرور غير متطابقتين';
        return;
      }

      const legacyAdmins = getLegacyUnmigratedAdmins();
      let targetAdmin = null;
      for (const adm of legacyAdmins) {
        const storedLegacyPin = adm.pinHash || adm.approvalPinHash;
        if (storedLegacyPin && await verifySecret(legacyPin, storedLegacyPin)) {
          targetAdmin = adm;
          break;
        }
      }

      if (!targetAdmin) {
        errEl.textContent = 'الرمز السري القديم للأدمن غير صحيح!';
        return;
      }

      const dupErr = findDuplicateContact(phone, email, targetAdmin.id);
      if (dupErr) {
        errEl.textContent = dupErr;
        return;
      }

      const hashedPass = await hashSecret(newPass);
      const hashedApprovalPin = await hashSecret(legacyPin);

      targetAdmin.phone = phone;
      targetAdmin.email = email;
      if (jobTitle) targetAdmin.jobTitle = jobTitle;
      targetAdmin.passwordHash = hashedPass;
      targetAdmin.approvalPinHash = hashedApprovalPin;
      targetAdmin.pinHash = hashedApprovalPin;
      targetAdmin.active = true;

      try {
        localStorage.setItem(REMEMBERED_PHONE_KEY, phone);
      } catch (err) {}

      // Clear form fields
      document.getElementById('migrate-legacy-pin').value = '';
      document.getElementById('migrate-phone').value = '';
      document.getElementById('migrate-email').value = '';
      document.getElementById('migrate-job-title').value = '';
      document.getElementById('migrate-password').value = '';
      document.getElementById('migrate-password-confirm').value = '';
      state.legacyMigrationMode = false;

      logAudit('ترقية حساب أدمن', `تمت ترقية حساب الأدمن ${targetAdmin.name} للدخول برقم التليفون (${phone}) وكلمة المرور وحفظ رمز الموافقة السريع`, targetAdmin.name);
      saveState();
      showToast('تمت ترقية حساب الأدمن بنجاح!');
      completeUserLogin(targetAdmin, 'ترقية حساب أدمن');
    }

    function logoutUser(silent = false) {
      if (state.currentUser && !silent) {
        logAudit('تسجيل خروج', `خروج المستخدم ${state.currentUser.name}`, state.currentUser.name);
      }
      state.currentUser = null;
      state.pendingAdminAction = null;
      try {
        sessionStorage.removeItem(SESSION_UID_KEY);
      } catch (e) {}
      const profileModal = document.getElementById('modal-profile');
      if (profileModal && !profileModal.classList.contains('hidden')) {
        closeModal('modal-profile');
      }
      const pinModal = document.getElementById('modal-admin-pin');
      if (pinModal && !pinModal.classList.contains('hidden')) {
        closeModal('modal-admin-pin');
      }
      document.getElementById('app-shell').classList.add('hidden');
      document.getElementById('login-screen').classList.remove('hidden');
      renderLoginScreen();
    }

    function applyRoleUI() {
      if (!state.currentUser) return;
      const isAdmin = state.currentUser.role === 'admin';
      document.getElementById('header-cafe-name').textContent = state.settings.cafeName || "ISKANDER'S CAFE";
      document.getElementById('header-user-name').textContent = state.currentUser.name;

      const avatarEl = document.getElementById('header-user-avatar');
      if (avatarEl) {
        avatarEl.innerHTML = renderUserAvatarContent(state.currentUser);
        avatarEl.className = state.currentUser.avatar
          ? 'w-7 h-7 rounded-full overflow-hidden shrink-0 ring-2 ring-amber-400/70'
          : `w-7 h-7 rounded-full ${isAdmin ? 'bg-amber-500 text-slate-950' : 'bg-blue-500 text-white'} font-black text-[11px] flex items-center justify-center overflow-hidden shrink-0`;
      }

      const roleBadge = document.getElementById('header-user-role');
      roleBadge.textContent = isAdmin ? 'أدمن' : 'كاشير';
      roleBadge.className = isAdmin
        ? 'text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-500 text-slate-950'
        : 'text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-blue-500 text-white';

      document.querySelectorAll('.admin-only').forEach(el => {
        el.classList.toggle('hidden', !isAdmin);
      });
      updateShiftHeaderIndicator();
      updateWorkerCountBadges();
      updateInventoryLowStockBadge();
    }

    function updateShiftHeaderIndicator() {
      const pill = document.getElementById('header-shift-pill');
      const posWarn = document.getElementById('pos-shift-warning');
      if (state.currentShift) {
        pill.textContent = 'الوردية مفتوحة';
        pill.className = 'text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40';
        posWarn.classList.add('hidden');
      } else {
        pill.textContent = 'الوردية مغلقة';
        pill.className = 'text-[11px] font-bold px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40';
        posWarn.classList.remove('hidden');
      }
    }

    // ==================== ADMIN 4-DIGIT QUICK APPROVAL PIN (IN-SHIFT OVERRIDES) ====================
    function requireAdminApproval(reason, callback, forcePrompt = false) {
      if (!state.currentUser) {
        showToast('يجب تسجيل الدخول أولاً', 'error');
        return;
      }
      if (!forcePrompt && state.currentUser.role === 'admin') {
        callback(state.currentUser);
        return;
      }
      state.pendingAdminAction = { reason, callback };
      document.getElementById('admin-pin-reason').textContent = reason;
      document.getElementById('admin-override-pin-input').value = '';
      document.getElementById('admin-pin-error').textContent = '';
      openModal('modal-admin-pin');
      setTimeout(() => document.getElementById('admin-override-pin-input').focus(), 100);
    }

    async function verifyAdminPinOverride() {
      const pinInput = document.getElementById('admin-override-pin-input');
      const errEl = document.getElementById('admin-pin-error');
      const pin = normalizeDigits(pinInput.value).trim();

      if (!/^\d{4}$/.test(pin)) {
        errEl.textContent = 'يرجى إدخال رمز موافقة مكون من 4 أرقام';
        return;
      }

      let adminUser = null;
      for (const u of state.users) {
        if (u.role !== 'admin' || u.active === false) continue;
        if (u.approvalPinHash && await verifySecret(pin, u.approvalPinHash)) {
          if (!String(u.approvalPinHash).startsWith('sha256:')) {
            u.approvalPinHash = await hashSecret(pin);
            saveState();
          }
          adminUser = u;
          break;
        }
        // Safe fallback to legacy pinHash if admin is not yet migrated
        if (!u.approvalPinHash && u.pinHash && await verifySecret(pin, u.pinHash)) {
          if (!String(u.pinHash).startsWith('sha256:')) {
            u.pinHash = await hashSecret(pin);
            saveState();
          }
          adminUser = u;
          break;
        }
      }

      if (!adminUser) {
        errEl.textContent = 'رمز موافقة الأدمن غير صحيح!';
        pinInput.value = '';
        pinInput.focus();
        return;
      }

      const pending = state.pendingAdminAction;
      state.pendingAdminAction = null;
      closeModal('modal-admin-pin');
      if (pending) {
        logAudit('موافقة أدمن (PIN)', `وافق الأدمن ${adminUser.name} على: ${pending.reason}`, adminUser.name);
        pending.callback(adminUser);
      }
    }

    // ==================== USER PROFILE MODAL (#modal-profile) ====================
    function openProfileModal() {
      const u = state.currentUser;
      if (!u) return;
      const isAdmin = u.role === 'admin';

      renderProfileAvatarPreview(u);
      document.getElementById('profile-display-name').textContent = u.name || '--';
      const roleEl = document.getElementById('profile-display-role');
      roleEl.textContent = isAdmin ? 'أدمن' : 'كاشير';
      roleEl.className = isAdmin
        ? 'text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800'
        : 'text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800';

      const jobEl = document.getElementById('profile-display-job-title');
      if (jobEl) {
        jobEl.textContent = u.jobTitle ? u.jobTitle : 'بدون مسمى وظيفي';
      }

      document.getElementById('profile-created-at').textContent = u.createdAt ? formatDateTime(u.createdAt) : '--';
      document.getElementById('profile-last-login').textContent = u.lastLoginAt ? formatDateTime(u.lastLoginAt) : 'الآن';
      document.getElementById('profile-shifts-count').textContent = String(countUserShifts(u));

      const phoneInput = document.getElementById('profile-phone');
      const phoneHint = document.getElementById('profile-phone-staff-hint');
      phoneInput.value = u.phone || '';
      phoneInput.readOnly = !isAdmin;
      if (phoneHint) phoneHint.classList.toggle('hidden', isAdmin);

      document.getElementById('profile-email').value = u.email || '';

      // Clear password & PIN fields
      document.getElementById('profile-current-password').value = '';
      document.getElementById('profile-new-password').value = '';
      document.getElementById('profile-confirm-password').value = '';

      const pinSection = document.getElementById('profile-admin-pin-section');
      if (pinSection) {
        pinSection.classList.toggle('hidden', !isAdmin);
        document.getElementById('profile-pin-current-password').value = '';
        document.getElementById('profile-new-approval-pin').value = '';
      }

      openModal('modal-profile');
    }

    function renderProfileAvatarPreview(u) {
      const preview = document.getElementById('profile-avatar-preview');
      const delBtn = document.getElementById('profile-avatar-delete-btn');
      if (!preview) return;
      const isAdmin = u && u.role === 'admin';
      preview.innerHTML = renderUserAvatarContent(u);
      preview.className = (u && u.avatar)
        ? 'w-20 h-20 rounded-full overflow-hidden shrink-0 border-4 border-white shadow-md'
        : `w-20 h-20 rounded-full ${isAdmin ? 'bg-amber-500 text-slate-950' : 'bg-blue-500 text-white'} font-black text-2xl flex items-center justify-center overflow-hidden shrink-0 border-4 border-white shadow-md`;
      if (delBtn) delBtn.classList.toggle('hidden', !(u && u.avatar));
    }

    async function handleProfileAvatarChange(e) {
      const file = e.target && e.target.files && e.target.files[0];
      e.target.value = '';
      if (!file || !state.currentUser) return;
      if (!file.type || !file.type.startsWith('image/')) {
        showToast('يرجى اختيار ملف صورة صالح', 'error');
        return;
      }
      try {
        let dataUrl;
        try {
          dataUrl = await compressImageFile(file, 256, 0.78);
        } catch (compressErr) {
          console.warn('Profile avatar compression failed, falling back to original image:', compressErr);
          dataUrl = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (ev) => resolve(ev.target.result);
            reader.onerror = () => reject(new Error('تعذر قراءة ملف الصورة'));
            reader.readAsDataURL(file);
          });
        }
        state.currentUser.avatar = dataUrl;
        const target = state.users.find(x => x.id === state.currentUser.id);
        if (target) target.avatar = dataUrl;
        renderProfileAvatarPreview(state.currentUser);
        applyRoleUI();
        renderUsersManagement();
        logAudit('تحديث الصورة الشخصية', `قام ${state.currentUser.name} بتحديث صورته الشخصية`);
        saveState();
        showToast('تم تحديث الصورة الشخصية بنجاح');
      } catch (err) {
        showToast(err.message || 'تعذر معالجة الصورة', 'error');
      }
    }

    function removeProfileAvatar() {
      if (!state.currentUser || !state.currentUser.avatar) return;
      state.currentUser.avatar = '';
      const target = state.users.find(x => x.id === state.currentUser.id);
      if (target) target.avatar = '';
      renderProfileAvatarPreview(state.currentUser);
      applyRoleUI();
      renderUsersManagement();
      logAudit('حذف الصورة الشخصية', `قام ${state.currentUser.name} بحذف صورته الشخصية`);
      saveState();
      showToast('تم حذف الصورة الشخصية', 'info');
    }

    function saveProfileInfo(e) {
      e.preventDefault();
      const u = state.currentUser;
      if (!u) return;
      const isAdmin = u.role === 'admin';
      const newEmail = document.getElementById('profile-email').value.trim().toLowerCase();
      const newPhone = isAdmin ? normalizePhone(document.getElementById('profile-phone').value) : u.phone;

      if (isAdmin) {
        if (!isValidPhone(newPhone)) {
          return showToast('يرجى إدخال رقم تليفون صحيح (8 إلى 15 رقماً)', 'error');
        }
      }
      if (newEmail && !isValidEmail(newEmail)) {
        return showToast('يرجى إدخال بريد إلكتروني صحيح', 'error');
      }

      const dupErr = findDuplicateContact(isAdmin ? newPhone : '', newEmail, u.id);
      if (dupErr) return showToast(dupErr, 'error');

      const target = state.users.find(x => x.id === u.id) || u;
      if (isAdmin) {
        target.phone = newPhone;
        u.phone = newPhone;
      }
      target.email = newEmail;
      u.email = newEmail;

      logAudit('تحديث الملف الشخصي', `تحديث بيانات التواصل للمستخدم ${u.name}`);
      saveState();
      applyRoleUI();
      renderUsersManagement();
      showToast('تم حفظ بيانات الملف الشخصي بنجاح');
    }

    async function saveProfilePassword(e) {
      e.preventDefault();
      const u = state.currentUser;
      if (!u) return;

      const currentPass = document.getElementById('profile-current-password').value;
      const newPass = document.getElementById('profile-new-password').value;
      const confirmPass = document.getElementById('profile-confirm-password').value;

      if (!currentPass || !u.passwordHash || !(await verifySecret(currentPass, u.passwordHash))) {
        return showToast('كلمة المرور الحالية غير صحيحة!', 'error');
      }
      if (newPass.length < 6) {
        return showToast('كلمة المرور الجديدة يجب أن تكون 6 أحرف أو أرقام على الأقل', 'error');
      }
      if (newPass !== confirmPass) {
        return showToast('كلمة المرور الجديدة وتأكيدها غير متطابقتين', 'error');
      }

      const hashed = await hashSecret(newPass);
      const target = state.users.find(x => x.id === u.id) || u;
      target.passwordHash = hashed;
      u.passwordHash = hashed;

      document.getElementById('profile-current-password').value = '';
      document.getElementById('profile-new-password').value = '';
      document.getElementById('profile-confirm-password').value = '';

      logAudit('تغيير كلمة المرور', `قام ${u.name} بتغيير كلمة مرور الدخول`);
      saveState();
      showToast('تم تحديث كلمة المرور بنجاح');
    }

    async function saveProfileApprovalPin(e) {
      e.preventDefault();
      const u = state.currentUser;
      if (!u || u.role !== 'admin') return;

      const currentPass = document.getElementById('profile-pin-current-password').value;
      const newPin = normalizeDigits(document.getElementById('profile-new-approval-pin').value).trim();

      if (!currentPass || !u.passwordHash || !(await verifySecret(currentPass, u.passwordHash))) {
        return showToast('كلمة المرور الحالية غير صحيحة!', 'error');
      }
      if (!/^\d{4}$/.test(newPin)) {
        return showToast('رمز الموافقة السريع يجب أن يتكون من 4 أرقام فقط', 'error');
      }

      const hashedPin = await hashSecret(newPin);
      const target = state.users.find(x => x.id === u.id) || u;
      target.approvalPinHash = hashedPin;
      u.approvalPinHash = hashedPin;

      document.getElementById('profile-pin-current-password').value = '';
      document.getElementById('profile-new-approval-pin').value = '';

      logAudit('تحديث رمز الموافقة السريع', `قام الأدمن ${u.name} بتحديث رمز الموافقة السريع (4 أرقام)`);
      saveState();
      showToast('تم تحديث رمز الموافقة السريع بنجاح');
    }
