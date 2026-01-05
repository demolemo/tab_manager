// DOM elements
const enabledCheckbox = document.getElementById('enabled');
const timeoutSlider = document.getElementById('timeout-slider');
const timeoutInput = document.getElementById('timeout');
const exportFormatSelect = document.getElementById('export-format');
const newDomainInput = document.getElementById('new-domain');
const addDomainBtn = document.getElementById('add-domain-btn');
const whitelistEl = document.getElementById('whitelist');
const tabCountEl = document.getElementById('tab-count');

// Default settings
const DEFAULT_SETTINGS = {
  enabled: true,
  timeoutMinutes: 60,
  whitelist: [],
  exportFormat: 'markdown'
};

// Load and display current settings
async function loadSettings() {
  const settings = await chrome.storage.local.get(DEFAULT_SETTINGS);

  enabledCheckbox.checked = settings.enabled;
  timeoutSlider.value = settings.timeoutMinutes;
  timeoutInput.value = settings.timeoutMinutes;
  exportFormatSelect.value = settings.exportFormat || 'markdown';

  renderWhitelist(settings.whitelist);
}

// Save settings to storage
async function saveSettings(updates) {
  const settings = await chrome.storage.local.get(DEFAULT_SETTINGS);
  await chrome.storage.local.set({ ...settings, ...updates });
}

// Render whitelist items
function renderWhitelist(whitelist) {
  whitelistEl.innerHTML = '';

  if (whitelist.length === 0) {
    const emptyLi = document.createElement('li');
    emptyLi.textContent = 'No domains whitelisted';
    emptyLi.style.color = '#888';
    emptyLi.style.fontStyle = 'italic';
    whitelistEl.appendChild(emptyLi);
    return;
  }

  whitelist.forEach(domain => {
    const li = document.createElement('li');

    const domainSpan = document.createElement('span');
    domainSpan.className = 'domain';
    domainSpan.textContent = domain;

    const removeBtn = document.createElement('button');
    removeBtn.className = 'remove-btn';
    removeBtn.textContent = '×';
    removeBtn.title = 'Remove';
    removeBtn.addEventListener('click', () => removeDomain(domain));

    li.appendChild(domainSpan);
    li.appendChild(removeBtn);
    whitelistEl.appendChild(li);
  });
}

// Add domain to whitelist
async function addDomain() {
  let domain = newDomainInput.value.trim().toLowerCase();

  if (!domain) return;

  // Remove protocol if present
  domain = domain.replace(/^https?:\/\//, '');
  // Remove path if present
  domain = domain.split('/')[0];
  // Remove www. prefix
  domain = domain.replace(/^www\./, '');

  if (!domain) return;

  const settings = await chrome.storage.local.get(DEFAULT_SETTINGS);

  if (settings.whitelist.includes(domain)) {
    newDomainInput.value = '';
    return;
  }

  const newWhitelist = [...settings.whitelist, domain];
  await saveSettings({ whitelist: newWhitelist });
  renderWhitelist(newWhitelist);
  newDomainInput.value = '';
}

// Remove domain from whitelist
async function removeDomain(domain) {
  const settings = await chrome.storage.local.get(DEFAULT_SETTINGS);
  const newWhitelist = settings.whitelist.filter(d => d !== domain);
  await saveSettings({ whitelist: newWhitelist });
  renderWhitelist(newWhitelist);
}

// Update tab count
async function updateTabCount() {
  const tabs = await chrome.tabs.query({});
  tabCountEl.textContent = tabs.length;
}

// Event listeners
enabledCheckbox.addEventListener('change', () => {
  saveSettings({ enabled: enabledCheckbox.checked });
});

timeoutSlider.addEventListener('input', () => {
  timeoutInput.value = timeoutSlider.value;
});

timeoutSlider.addEventListener('change', () => {
  saveSettings({ timeoutMinutes: parseInt(timeoutSlider.value, 10) });
});

timeoutInput.addEventListener('change', () => {
  let value = parseInt(timeoutInput.value, 10);

  // Clamp value
  if (isNaN(value) || value < 1) value = 1;
  if (value > 1440) value = 1440;

  timeoutInput.value = value;
  timeoutSlider.value = Math.min(value, 480);
  saveSettings({ timeoutMinutes: value });
});

addDomainBtn.addEventListener('click', addDomain);

newDomainInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    addDomain();
  }
});

exportFormatSelect.addEventListener('change', () => {
  saveSettings({ exportFormat: exportFormatSelect.value });
});

// Initialize
loadSettings();
updateTabCount();
