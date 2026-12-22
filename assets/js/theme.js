// Theme: follows the device until the visitor picks one. Loaded in <head> to avoid a color flash.
(() => {
  const KEY = 'theme';
  const BROWSER_UI = { dark: '#070b17', light: '#f4f7fa' };
  const root = document.documentElement;
  const deviceLight = window.matchMedia('(prefers-color-scheme: light)');
  const deviceTheme = () => (deviceLight.matches ? 'light' : 'dark');

  // Storage can be blocked (private mode, strict settings); the toggle still works without it.
  let chosen = null;
  try {
    const saved = window.localStorage.getItem(KEY);
    if (saved === 'light' || saved === 'dark') chosen = saved;
  } catch {
    chosen = null;
  }

  const apply = (theme) => {
    root.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', BROWSER_UI[theme]);
    document
      .getElementById('themeToggle')
      ?.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`);
  };

  apply(chosen ?? deviceTheme());

  // Motion flags are set here too, before first paint, so the boot overlay never appears late.
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const applyMotion = () => {
    root.toggleAttribute('data-motion', !calm.matches);
    if (calm.matches) delete root.dataset.boot;
  };
  applyMotion();
  calm.addEventListener('change', applyMotion);

  // Boot dial once per tab session. Skipped for deep links, and when storage is blocked
  // (it would otherwise repeat on every load).
  if (!calm.matches && !window.location.hash) {
    try {
      if (!window.sessionStorage.getItem('booted')) {
        window.sessionStorage.setItem('booted', '1');
        root.dataset.boot = 'on';
      }
    } catch {
      delete root.dataset.boot;
    }
  }

  deviceLight.addEventListener('change', () => {
    if (!chosen) apply(deviceTheme());
  });

  document.addEventListener('DOMContentLoaded', () => {
    apply(root.dataset.theme);
    document.getElementById('themeToggle')?.addEventListener('click', () => {
      chosen = root.dataset.theme === 'dark' ? 'light' : 'dark';
      apply(chosen);
      try {
        window.localStorage.setItem(KEY, chosen);
      } catch {
        // Choice lasts for this visit only.
      }
    });
  });
})();
