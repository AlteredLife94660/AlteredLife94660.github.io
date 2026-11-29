document.addEventListener('DOMContentLoaded', () => {
  // Each page module initializes itself when its own page elements exist.
  // Keep the shared bootstrap defensive so an optional module cannot stop
  // the rest of the site's scripts from running.
  if (typeof Security !== 'undefined' && typeof Security.init === 'function') Security.init();
  if (typeof Menu !== 'undefined' && typeof Menu.init === 'function') Menu.init();
  if (typeof Theme !== 'undefined' && typeof Theme.init === 'function') Theme.init();
});
