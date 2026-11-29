document.addEventListener('DOMContentLoaded', () => {
  const root = document.documentElement;
  const fontSizeInput = document.getElementById('font-size');
  const fontSelectInput = document.getElementById('font-select');
  const primaryColorInput = document.getElementById('theme-color');
  const secondaryColorInput = document.getElementById('theme-color2');

  const getPreference = key => {
    try { return localStorage.getItem(key); } catch (error) { return null; }
  };
  const setPreference = (key, value) => {
    try { localStorage.setItem(key, value); } catch (error) { /* Optional preference persistence. */ }
  };

  const fontSize = getPreference('fontSize');
  const fontFamily = getPreference('fontSelect');
  const primary = getPreference('themeColor');
  const secondary = getPreference('themeColor2');
  const theme = getPreference('theme');

  if (fontSize && /^(1[0-9]|2[0-9]|30)$/.test(fontSize)) {
    root.dataset.a11yFontSize = fontSize;
    if (fontSizeInput) fontSizeInput.value = fontSize;
  }
  if (fontFamily && ['default', 'stylish', 'dyslexia', 'arial'].includes(fontFamily)) {
    root.dataset.a11yFont = fontFamily;
    if (fontSelectInput) fontSelectInput.value = fontFamily;
  }
  if (primary && ['purple', 'blue', 'green', 'red', 'teal'].includes(primary)) {
    root.dataset.a11yPrimary = primary;
    if (primaryColorInput) primaryColorInput.value = primary;
  }
  if (secondary && ['blue', 'teal', 'green', 'purple', 'orange'].includes(secondary)) {
    root.dataset.a11ySecondary = secondary;
    if (secondaryColorInput) secondaryColorInput.value = secondary;
  }
  if (theme === 'dark' || theme === 'light') root.setAttribute('data-theme', theme);

  if (fontSizeInput) fontSizeInput.addEventListener('input', event => {
    const value = event.target.value;
    if (!/^(1[0-9]|2[0-9]|30)$/.test(value)) return;
    root.dataset.a11yFontSize = value;
    setPreference('fontSize', value);
  });

  if (fontSelectInput) fontSelectInput.addEventListener('change', event => {
    const value = event.target.value;
    if (!['default', 'stylish', 'dyslexia', 'arial'].includes(value)) return;
    root.dataset.a11yFont = value;
    setPreference('fontSelect', value);
  });

  if (primaryColorInput) primaryColorInput.addEventListener('change', event => {
    const value = event.target.value;
    if (!['purple', 'blue', 'green', 'red', 'teal'].includes(value)) return;
    root.dataset.a11yPrimary = value;
    setPreference('themeColor', value);
  });

  if (secondaryColorInput) secondaryColorInput.addEventListener('change', event => {
    const value = event.target.value;
    if (!['blue', 'teal', 'green', 'purple', 'orange'].includes(value)) return;
    root.dataset.a11ySecondary = value;
    setPreference('themeColor2', value);
  });
});
