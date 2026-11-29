const Theme = (() => {
  const root = document.documentElement;
  const toggleBtn = document.getElementById('theme-toggle');
  let initialized = false;

  const getSavedTheme = () => {
    try {
      const savedTheme = localStorage.getItem('theme');
      return savedTheme === 'dark' || savedTheme === 'light' ? savedTheme : null;
    } catch (error) {
      return null;
    }
  };

  const saveTheme = theme => {
    try {
      localStorage.setItem('theme', theme);
    } catch (error) {
      // Theme changes still work for the current page if storage is unavailable.
    }
  };

  const applyTheme = theme => {
    root.setAttribute('data-theme', theme);
    if (toggleBtn) toggleBtn.setAttribute('aria-pressed', String(theme === 'dark'));
  };

  const init = () => {
    const savedTheme = getSavedTheme();
    if (savedTheme) applyTheme(savedTheme);

    if (!toggleBtn || initialized) return;
    initialized = true;
    toggleBtn.addEventListener('click', toggleTheme);
  };

  const toggleTheme = () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    saveTheme(next);
  };

  return { init };
})();
