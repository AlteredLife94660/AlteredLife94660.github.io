const Menu = (() => {
  const sidebarToggleBtn = document.querySelector('[data-toggle-sidebar]');
  const sidebar = document.querySelector('[data-sidebar]');
  const overlay = document.querySelector('[data-sidebar-overlay]');

  const init = () => {
    if (sidebarToggleBtn) sidebarToggleBtn.addEventListener('click', toggleSidebar);
    if (overlay) overlay.addEventListener('click', closeSidebar);
    document.addEventListener('click', handleOutsideClick);
  };

  const toggleSidebar = () => {
    if (!sidebar || !sidebarToggleBtn) return;
    const open = sidebar.classList.toggle('sidebar--open');
    if (overlay) overlay.classList.toggle('active', open);
    sidebarToggleBtn.setAttribute('aria-expanded', String(open));
    sidebar.setAttribute('aria-hidden', String(!open));
  };

  const closeSidebar = () => {
    if (sidebar) sidebar.classList.remove('sidebar--open');
    if (overlay) overlay.classList.remove('active');
    if (sidebarToggleBtn) sidebarToggleBtn.setAttribute('aria-expanded', 'false');
    if (sidebar) sidebar.setAttribute('aria-hidden', 'true');
  };

  const handleOutsideClick = event => {
    if (sidebar && sidebarToggleBtn && !sidebar.contains(event.target) && !sidebarToggleBtn.contains(event.target)) closeSidebar();
  };

  return { init, toggleSidebar, closeSidebar };
})();
