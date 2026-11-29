(function () {
  'use strict';

  const root = document.querySelector('[data-calendar-upgrade]');
  if (!root) return;

  const DAYS = 84;
  const MAX_USERS = 12;
  const VERSION = '1';
  const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  const SUDONAME_PATTERN = /^[A-Za-z0-9_]{3,24}$/;
  const USER_PALETTE = [
    '#b42318', '#175cd3', '#027a48', '#b54708', '#7a5af8', '#c11574',
    '#0e7090', '#6b4f00', '#344054', '#a110c7', '#087e8b', '#a13d00'
  ];
  const CURRENT_USER_COLOR = '#6d28d9';
  const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  const elements = {
    name: document.getElementById('cu-sudoname'),
    code: document.getElementById('cu-generated-code'),
    copy: document.getElementById('cu-copy-code'),
    codeStatus: document.getElementById('cu-code-status'),
    loadForm: document.getElementById('cu-load-form'),
    loadInput: document.getElementById('cu-load-input'),
    loadButton: document.getElementById('cu-load-button'),
    loadStatus: document.getElementById('cu-load-status'),
    users: document.getElementById('cu-user-list'),
    months: document.getElementById('cu-months'),
    legend: document.getElementById('cu-legend')
  };

  const today = localMidnight(new Date());
  const firstDisplayedMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const displayedStart = new Date(firstDisplayedMonth.getFullYear(), firstDisplayedMonth.getMonth(), 1);
  const displayedEnd = new Date(firstDisplayedMonth.getFullYear(), firstDisplayedMonth.getMonth() + 3, 0);
  const startDate = getMostRecentSunday(today);
  const startKey = dateKey(startDate);
  const selectedDates = new Set();
  const loadedUsers = [];
  let nextColourIndex = 0;

  function localMidnight(date) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }

  function addDays(date, count) {
    const result = localMidnight(date);
    result.setDate(result.getDate() + count);
    return result;
  }

  function dateKey(date) {
    const year = String(date.getFullYear()).padStart(4, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  function getMostRecentSunday(date) {
    const result = localMidnight(date);
    result.setDate(result.getDate() - result.getDay());
    return result;
  }

  function parseDateKey(key) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key);
    if (!match) return null;
    const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
    if (date.getFullYear() !== Number(match[1]) || date.getMonth() !== Number(match[2]) - 1 || date.getDate() !== Number(match[3])) return null;
    return date;
  }

  function isInDisplayedMonths(key) {
    const date = parseDateKey(key);
    return date !== null && date >= displayedStart && date <= displayedEnd;
  }

  function encodeDates(dates) {
    let encoded = '';
    for (let group = 0; group < DAYS / 6; group += 1) {
      let value = 0;
      for (let bit = 0; bit < 6; bit += 1) {
        const date = dateKey(addDays(startDate, group * 6 + bit));
        if (dates.has(date)) value |= 1 << (5 - bit);
      }
      encoded += ALPHABET[value];
    }
    return encoded;
  }

  function decodeDates(encoded, codeStart) {
    const decoded = new Set();
    for (let group = 0; group < encoded.length; group += 1) {
      const value = ALPHABET.indexOf(encoded[group]);
      if (value < 0) throw new Error('Encoded dates contain characters outside the URL-safe Base64 alphabet.');
      for (let bit = 0; bit < 6; bit += 1) {
        if ((value & (1 << (5 - bit))) !== 0) decoded.add(dateKey(addDays(codeStart, group * 6 + bit)));
      }
    }
    return decoded;
  }

  function getValidOwnName() {
    const name = elements.name.value;
    return SUDONAME_PATTERN.test(name) ? name : '';
  }

  function getOwnNameConflict(name) {
    if (!name) return false;
    const normalized = name.toLowerCase();
    return loadedUsers.some(user => user.key === normalized);
  }

  function updateCode() {
    const name = getValidOwnName();
    if (!name) {
      elements.code.value = '';
      elements.copy.disabled = true;
      elements.codeStatus.textContent = 'A valid sudoname is required before a shareable code can be generated.';
      return;
    }
    if (getOwnNameConflict(name)) {
      elements.code.value = '';
      elements.copy.disabled = true;
      elements.codeStatus.textContent = 'Your sudoname must be different from the sudonames of loaded users.';
      return;
    }
    elements.code.value = `${VERSION}-${formatCompactDate(startDate)}-${encodeDates(selectedDates)}-${name}`;
    elements.copy.disabled = false;
    elements.codeStatus.textContent = `Code ready. It covers ${formatCompactDate(startDate)} through ${formatCompactDate(addDays(startDate, DAYS - 1))}.`;
  }

  function formatCompactDate(date) {
    return `${String(date.getFullYear()).padStart(4, '0')}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`;
  }

  function validateAndParseCode(code) {
    const match = /^(\d+)-(\d{8})-([A-Za-z0-9_-]{14})-([A-Za-z0-9_]{3,24})$/.exec(code);
    if (!match) throw new Error('Code format is invalid. Expected version, YYYYMMDD start date, 14 encoded characters, and a valid sudoname.');
    if (match[1] !== VERSION) throw new Error(`Unsupported code version “${match[1]}”. This page supports version ${VERSION}.`);
    const dateMatch = /^(\d{4})(\d{2})(\d{2})$/.exec(match[2]);
    const year = Number(dateMatch[1]);
    const month = Number(dateMatch[2]);
    const day = Number(dateMatch[3]);
    const parsedDate = new Date(year, month - 1, day);
    if (parsedDate.getFullYear() !== year || parsedDate.getMonth() !== month - 1 || parsedDate.getDate() !== day) {
      throw new Error('The start date is not a valid calendar date.');
    }
    if (parsedDate.getDay() !== 0) throw new Error('The start date must be a Sunday.');
    if (!/^[A-Za-z0-9_-]{14}$/.test(match[3])) throw new Error('Encoded dates must be exactly 14 URL-safe Base64 characters.');
    if (!SUDONAME_PATTERN.test(match[4])) throw new Error('Sudoname must be 3–24 letters, numbers, or underscores.');
    const decoded = decodeDates(match[3], localMidnight(parsedDate));
    return { name: match[4], key: match[4].toLowerCase(), dates: decoded };
  }

  function getAvailableColour() {
    for (let offset = 0; offset < USER_PALETTE.length; offset += 1) {
      const index = (nextColourIndex + offset) % USER_PALETTE.length;
      const candidate = USER_PALETTE[index];
      if (!loadedUsers.some(user => user.color === candidate)) {
        nextColourIndex = (index + 1) % USER_PALETTE.length;
        return candidate;
      }
    }
    return null;
  }

  function handleLoad(event) {
    event.preventDefault();
    elements.loadStatus.textContent = '';
    let parsed;
    try {
      parsed = validateAndParseCode(elements.loadInput.value.trim());
    } catch (error) {
      elements.loadStatus.textContent = error.message;
      return;
    }

    const existingIndex = loadedUsers.findIndex(user => user.key === parsed.key);
    if (existingIndex < 0 && loadedUsers.length >= MAX_USERS) {
      elements.loadStatus.textContent = 'The maximum of 12 other users is already loaded. Remove one before loading another.';
      return;
    }
    if (getValidOwnName() && getValidOwnName().toLowerCase() === parsed.key) {
      elements.loadStatus.textContent = 'That sudoname is already being used for your own calendar. Choose a different sudoname or load another user.';
      return;
    }

    if (existingIndex >= 0) {
      const existing = loadedUsers[existingIndex];
      loadedUsers[existingIndex] = { ...parsed, color: existing.color };
      elements.loadStatus.textContent = `${parsed.name}'s calendar was updated; their colour was retained.`;
    } else {
      const color = getAvailableColour();
      if (!color) {
        elements.loadStatus.textContent = 'No distinct colour is available. Remove a user before loading another.';
        return;
      }
      loadedUsers.push({ ...parsed, color });
      elements.loadStatus.textContent = `${parsed.name}'s calendar was loaded.`;
    }
    elements.loadInput.value = '';
    renderUsers();
    renderCalendar();
    renderLegend();
    updateCode();
  }

  function removeUser(key) {
    const index = loadedUsers.findIndex(user => user.key === key);
    if (index < 0) return;
    const [removed] = loadedUsers.splice(index, 1);
    // Start the next colour search at the freed slot so it can be reused first.
    const releasedIndex = USER_PALETTE.indexOf(removed.color);
    if (releasedIndex >= 0) nextColourIndex = releasedIndex;
    elements.loadStatus.textContent = `${removed.name} was removed.`;
    renderUsers();
    renderCalendar();
    renderLegend();
    updateCode();
  }

  function renderUsers() {
    elements.users.replaceChildren();
    loadedUsers.forEach(user => {
      const row = document.createElement('div');
      row.className = 'cu-user-row';
      const swatch = createSwatch(user.color, `${user.name}'s colour`);
      const label = document.createElement('span');
      label.textContent = user.name;
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'cu-remove-user';
      remove.textContent = 'Remove';
      remove.setAttribute('aria-label', `Remove ${user.name}`);
      remove.addEventListener('click', () => removeUser(user.key));
      row.append(swatch, label, remove);
      elements.users.appendChild(row);
    });
    elements.loadButton.disabled = loadedUsers.length >= MAX_USERS;
    elements.loadButton.setAttribute('aria-label', loadedUsers.length >= MAX_USERS ? 'Remove a loaded user before loading more' : `Load another calendar; ${MAX_USERS - loadedUsers.length} slots available`);
  }

  function createSwatch(color, label) {
    const swatch = document.createElement('span');
    swatch.className = 'cu-swatch';
    swatch.style.setProperty('--swatch-color', color);
    swatch.setAttribute('aria-label', label);
    swatch.setAttribute('role', 'img');
    return swatch;
  }

  function renderLegend() {
    elements.legend.replaceChildren();
    const entries = [{ name: getValidOwnName() || 'Your selections', color: CURRENT_USER_COLOR }]
      .concat(loadedUsers.map(user => ({ name: user.name, color: user.color })));
    entries.forEach(entry => {
      const item = document.createElement('div');
      item.className = 'cu-legend-item';
      item.append(createSwatch(entry.color, `${entry.name}'s selection colour`));
      const label = document.createElement('span');
      label.textContent = entry.name;
      item.appendChild(label);
      elements.legend.appendChild(item);
    });
  }

  function createMonth(year, month) {
    const section = document.createElement('section');
    section.className = 'cu-month';
    section.setAttribute('aria-label', `${MONTH_NAMES[month]} ${year}`);
    const heading = document.createElement('h3');
    heading.className = 'cu-month-title';
    heading.textContent = `${MONTH_NAMES[month]} ${year}`;
    section.appendChild(heading);

    const grid = document.createElement('div');
    grid.className = 'cu-grid';
    grid.setAttribute('role', 'group');
    grid.setAttribute('aria-label', `${MONTH_NAMES[month]} ${year} dates`);
    DAY_NAMES.forEach((name, dayIndex) => {
      const headingCell = document.createElement('span');
      headingCell.className = 'cu-day-heading';
      headingCell.textContent = name;
      headingCell.setAttribute('aria-label', ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][dayIndex]);
      grid.appendChild(headingCell);
    });

    const firstDate = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    for (let empty = 0; empty < firstDate.getDay(); empty += 1) {
      const blank = document.createElement('span');
      blank.className = 'cu-empty';
      blank.setAttribute('aria-hidden', 'true');
      grid.appendChild(blank);
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      const date = new Date(year, month, day);
      const key = dateKey(date);
      const ownSelected = selectedDates.has(key);
      const selectedUsers = loadedUsers.filter(user => user.dates.has(key));
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'cu-day';
      if (date.getDay() === 0 || date.getDay() === 6) button.classList.add('cu-weekend');
      if (dateKey(date) === dateKey(today)) button.classList.add('cu-today');
      if (ownSelected) button.classList.add('cu-own-selected');
      button.dataset.date = key;
      button.setAttribute('aria-pressed', String(ownSelected));
      const who = [];
      if (ownSelected) who.push(getValidOwnName() || 'Your selections');
      selectedUsers.forEach(user => who.push(user.name));
      button.setAttribute('aria-label', `${date.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}${ownSelected ? ', selected by you' : ''}${selectedUsers.length ? `, selected by ${selectedUsers.map(user => user.name).join(', ')}` : ''}`);

      const number = document.createElement('span');
      number.className = 'cu-day-number';
      number.textContent = String(day);
      button.appendChild(number);
      if (who.length) {
        const markers = document.createElement('span');
        markers.className = 'cu-markers';
        markers.setAttribute('aria-hidden', 'true');
        if (ownSelected) markers.appendChild(createMarker(CURRENT_USER_COLOR));
        selectedUsers.forEach(user => markers.appendChild(createMarker(user.color)));
        button.appendChild(markers);
      }
      grid.appendChild(button);
    }
    section.appendChild(grid);
    return section;
  }

  function createMarker(color) {
    const marker = document.createElement('span');
    marker.className = 'cu-marker';
    marker.style.setProperty('--marker-color', color);
    return marker;
  }

  function renderCalendar() {
    elements.months.replaceChildren();
    for (let offset = 0; offset < 3; offset += 1) {
      const month = new Date(firstDisplayedMonth.getFullYear(), firstDisplayedMonth.getMonth() + offset, 1);
      elements.months.appendChild(createMonth(month.getFullYear(), month.getMonth()));
    }
  }

  async function copyCode() {
    if (!elements.code.value) return;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(elements.code.value);
      } else {
        const code = elements.code;
        code.focus();
        code.select();
        const copied = document.execCommand('copy');
        code.setSelectionRange(0, 0);
        if (!copied) throw new Error('Clipboard access is unavailable. Select and copy the code manually.');
      }
      elements.codeStatus.textContent = 'Code copied to the clipboard.';
    } catch (error) {
      elements.codeStatus.textContent = error.message || 'Could not copy the code. Select the text and copy it manually.';
    }
  }

  elements.months.addEventListener('click', event => {
    const button = event.target.closest('button[data-date]');
    if (!button || !elements.months.contains(button)) return;
    const key = button.dataset.date;
    if (!isInDisplayedMonths(key)) return;
    if (selectedDates.has(key)) selectedDates.delete(key);
    else selectedDates.add(key);
    renderCalendar();
    updateCode();
  });

  elements.name.addEventListener('input', () => {
    updateCode();
    renderCalendar();
    renderLegend();
  });
  elements.copy.addEventListener('click', copyCode);
  elements.loadForm.addEventListener('submit', handleLoad);

  renderUsers();
  renderCalendar();
  renderLegend();
  updateCode();
})();
