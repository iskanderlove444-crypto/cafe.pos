    // ==================== INIT ====================
    function updateClock() {
      const el = document.getElementById('live-clock');
      if (el) {
        el.textContent = new Date().toLocaleString('ar-EG', { weekday: 'short', hour: '2-digit', minute: '2-digit' });
      }
    }

    function getSavedAppTheme() {
      try {
        return localStorage.getItem('cafe_login_theme') === 'light' ? 'light' : 'dark';
      } catch (error) {
        console.error('Unable to read the saved app theme.', error);
        return 'dark';
      }
    }

    function applyAppTheme(mode) {
      const theme = mode === 'dark' || mode === 'light' ? mode : getSavedAppTheme();
      try {
        localStorage.setItem('cafe_login_theme', theme);
      } catch (error) {
        console.error('Unable to save the app theme.', error);
      }

      document.body.classList.toggle('theme-dark', theme === 'dark');
      document.body.classList.toggle('theme-light', theme === 'light');
      const appShell = document.getElementById('app-shell');
      if (appShell) {
        appShell.classList.toggle('theme-dark', theme === 'dark');
        appShell.classList.toggle('theme-light', theme === 'light');
      }

      const loginScreen = document.getElementById('login-screen');
      if (loginScreen) loginScreen.classList.toggle('lamp-on', theme === 'light');
      document.querySelectorAll('#login-screen .desk-lamp-btn, #login-lamp-mobile-toggle').forEach(button => {
        button.setAttribute('aria-pressed', String(theme === 'light'));
      });
      const mobileLamp = document.getElementById('login-lamp-mobile-toggle');
      if (mobileLamp) mobileLamp.textContent = theme === 'light' ? '☀️' : '🌙';
      if (typeof updateThemeToggleUI === 'function') updateThemeToggleUI(theme);
      return theme;
    }

    function toggleAppTheme() {
      const currentTheme = document.body.classList.contains('theme-light') ? 'light' : getSavedAppTheme();
      return applyAppTheme(currentTheme === 'dark' ? 'light' : 'dark');
    }

    function toggleLoginLamp(forceOn, skipCordAnim) {
      const screen = document.getElementById('login-screen');
      const isCurrentlyOn = screen
        ? screen.classList.contains('lamp-on')
        : getSavedAppTheme() === 'light';
      const nextOn = typeof forceOn === 'boolean' ? forceOn : !isCurrentlyOn;
      applyAppTheme(nextOn ? 'light' : 'dark');

      if (!skipCordAnim) {
        const cord = document.getElementById('login-lamp-cord');
        if (cord) {
          cord.classList.remove('is-pulling');
          void cord.getBoundingClientRect();
          cord.classList.add('is-pulling');
        }
      }
    }

    window.applyAppTheme = applyAppTheme;
    window.toggleAppTheme = toggleAppTheme;
    window.toggleLoginLamp = toggleLoginLamp;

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
      applyAppTheme(getSavedAppTheme());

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
