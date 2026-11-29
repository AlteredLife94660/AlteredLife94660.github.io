document.addEventListener('DOMContentLoaded', () => {
  const root = document.documentElement;
  const fontSizeInput = document.getElementById('font-size');
  const fontSelectInput = document.getElementById('font-select');
  const primaryColorInput = document.getElementById('theme-color');
  const secondaryColorInput = document.getElementById('theme-color2');

  const fontOptions = new Set([
    "'Raleway', sans-serif",
    "'Playfair Display', serif",
    "'OpenDyslexic', sans-serif",
    "'Arial', sans-serif"
  ]);
  const validHexColor = /^#[0-9a-f]{6}$/i;

  const getPreference = key => {
    try { return localStorage.getItem(key); } catch (error) { return null; }
  };
  const setPreference = (key, value) => {
    try { localStorage.setItem(key, value); } catch (error) {
      // Preferences still apply for this visit when storage is unavailable.
    }
  };

  const applyFontSize = value => {
    const size = Number(value);
    if (!Number.isInteger(size) || size < 10 || size > 30) return false;
    root.style.fontSize = `${size}px`;
    if (fontSizeInput) fontSizeInput.value = String(size);
    return true;
  };

  const applyFont = value => {
    if (!fontOptions.has(value)) return false;
    root.style.setProperty('--font-family-main', value);
    if (fontSelectInput) fontSelectInput.value = value;
    return true;
  };

  const applyColor = (input, value, property) => {
    if (!input || !validHexColor.test(value)) return false;
    root.style.setProperty(property, value);
    input.value = value;
    return true;
  };

  const savedSize = getPreference('fontSize');
  const savedFont = getPreference('fontSelect');
  const savedPrimary = getPreference('themeColor');
  const savedSecondary = getPreference('themeColor2');

  if (savedSize) applyFontSize(savedSize);
  if (savedFont) applyFont(savedFont);
  if (savedPrimary) applyColor(primaryColorInput, savedPrimary, '--color-primary');
  if (savedSecondary) applyColor(secondaryColorInput, savedSecondary, '--color-secondary');

  if (fontSizeInput) fontSizeInput.addEventListener('input', event => {
    const value = event.target.value;
    if (applyFontSize(value)) setPreference('fontSize', String(Number(value)));
  });

  if (fontSelectInput) fontSelectInput.addEventListener('change', event => {
    const value = event.target.value;
    if (applyFont(value)) setPreference('fontSelect', value);
  });

  if (primaryColorInput) primaryColorInput.addEventListener('input', event => {
    const value = event.target.value;
    if (applyColor(primaryColorInput, value, '--color-primary')) setPreference('themeColor', value);
  });

  if (secondaryColorInput) secondaryColorInput.addEventListener('input', event => {
    const value = event.target.value;
    if (applyColor(secondaryColorInput, value, '--color-secondary')) setPreference('themeColor2', value);
  });
});
