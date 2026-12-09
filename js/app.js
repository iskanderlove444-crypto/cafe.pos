    // ==================== INIT ====================
    function updateClock() {
      const el = document.getElementById('live-clock');
      if (el) {
        el.textContent = new Date().toLocaleString('ar-EG', { weekday: 'short', hour: '2-digit', minute: '2-digit' });
      }
    }

    function toggleLoginLamp(forceOn, skipCordAnim) {
      const screen = document.getElementById('login-screen');
      if (!screen) return;
      const nextOn = typeof forceOn === 'boolean' ? forceOn : !screen.classList.contains('lamp-on');
      screen.classList.toggle('lamp-on', nextOn);

      try {
        localStorage.setItem('cafe_login_theme', nextOn ? 'light' : 'dark');
      } catch (e) {}

      if (!skipCordAnim) {
        const cord = document.getElementById('login-lamp-cord');
        if (cord) {
          cord.classList.remove('is-pulling');
          void cord.getBoundingClientRect();
          cord.classList.add('is-pulling');
        }
      }

      const deskBtn = document.getElementById('login-desk-lamp-toggle');
      const mobileBtn = document.getElementById('login-lamp-mobile-toggle');
      if (deskBtn) deskBtn.setAttribute('aria-pressed', String(nextOn));
      if (mobileBtn) {
        mobileBtn.setAttribute('aria-pressed', String(nextOn));
        mobileBtn.textContent = nextOn ? '☀️' : '🌙';
      }
    }

    (function initLoginLampFocusEffect() {
      const screen = document.getElementById('login-screen');
      if (!screen) return;
      screen.addEventListener('focusin', (e) => {
        if (e.target && e.target.matches('input')) {
          screen.classList.add('lamp-focus');
        }
      });
      screen.addEventListener('focusout', () => {
        requestAnimationFrame(() => {
          const active = document.activeElement;
          if (!active || !screen.contains(active) || !active.matches('input')) {
            screen.classList.remove('lamp-focus');
          }
        });
      });
    })();

    window.addEventListener('DOMContentLoaded', () => {
      let savedLoginTheme = 'dark';
      try {
        savedLoginTheme = localStorage.getItem('cafe_login_theme') || 'dark';
      } catch (e) {}
      toggleLoginLamp(savedLoginTheme === 'light', true);

      loadState();
      populateTableSelect();
      updateClock();
      setInterval(updateClock, 30000);
      updateOccupiedTablesBadge();
      updateInventoryLowStockBadge();
      renderLoginScreen();
      loadCloudState();
      initCloudRealtime();
    });
