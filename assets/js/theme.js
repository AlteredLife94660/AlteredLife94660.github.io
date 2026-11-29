const Theme = (() => {
  const root = document.documentElement;
  const toggleBtn = document.getElementById('theme-toggle');
  let initialized = false;

  const init = () => {
    if (!toggleBtn || initialized) return;
    initialized = true;
    toggleBtn.addEventListener('click', toggleTheme);
  };

  const toggleTheme = () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try {
      localStorage.setItem('theme', next);
    } catch (error) {
      // Theme still works for this page view when storage is unavailable.
    }
  };

  return { init };
})();
