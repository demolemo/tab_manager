// Tab activity tracking - stores last active timestamp per tab
const tabActivity = new Map();

// Default settings
const DEFAULT_SETTINGS = {
  enabled: true,
  timeoutMinutes: 60,
  whitelist: []
};

// Initialize extension
chrome.runtime.onInstalled.addListener(async () => {
  // Set default settings if not already set
  const settings = await chrome.storage.local.get(DEFAULT_SETTINGS);
  await chrome.storage.local.set(settings);

  // Initialize tracking for all existing tabs
  const tabs = await chrome.tabs.query({});
  const now = Date.now();
  tabs.forEach(tab => {
    tabActivity.set(tab.id, now);
  });

  // Start the periodic check alarm
  chrome.alarms.create('checkInactiveTabs', { periodInMinutes: 1 });
});

// Track when a tab becomes active
chrome.tabs.onActivated.addListener((activeInfo) => {
  tabActivity.set(activeInfo.tabId, Date.now());
});

// Track when a tab is updated (navigated, refreshed)
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' || changeInfo.url) {
    tabActivity.set(tabId, Date.now());
  }
});

// Clean up when a tab is closed
chrome.tabs.onRemoved.addListener((tabId) => {
  tabActivity.delete(tabId);
});

// Track new tabs
chrome.tabs.onCreated.addListener((tab) => {
  tabActivity.set(tab.id, Date.now());
});

// Periodic check for inactive tabs
chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name !== 'checkInactiveTabs') return;

  const settings = await chrome.storage.local.get(DEFAULT_SETTINGS);
  if (!settings.enabled) return;

  const now = Date.now();
  const timeoutMs = settings.timeoutMinutes * 60 * 1000;
  const tabs = await chrome.tabs.query({});

  const tabsToClose = [];

  for (const tab of tabs) {
    // Skip if no URL (e.g., new tab page in some cases)
    if (!tab.url) continue;

    // Skip chrome:// and extension pages
    if (tab.url.startsWith('chrome://') || tab.url.startsWith('chrome-extension://')) {
      continue;
    }

    // Skip pinned tabs
    if (tab.pinned) continue;

    // Skip whitelisted domains
    if (isWhitelisted(tab.url, settings.whitelist)) continue;

    // Check if tab is inactive
    const lastActive = tabActivity.get(tab.id) || now;
    if (now - lastActive >= timeoutMs) {
      tabsToClose.push({
        id: tab.id,
        url: tab.url,
        title: tab.title || 'Untitled',
        inactiveMinutes: Math.round((now - lastActive) / 60000)
      });
    }
  }

  if (tabsToClose.length > 0) {
    await closeTabsAndExport(tabsToClose, settings.timeoutMinutes);
  }
});

// Check if URL matches any whitelisted domain
function isWhitelisted(url, whitelist) {
  if (!whitelist || whitelist.length === 0) return false;

  try {
    const hostname = new URL(url).hostname;
    return whitelist.some(domain => {
      // Match exact domain or subdomain
      return hostname === domain || hostname.endsWith('.' + domain);
    });
  } catch {
    return false;
  }
}

// Close tabs and export to markdown
async function closeTabsAndExport(tabs, timeoutMinutes) {
  // Generate markdown content
  const now = new Date();
  const timestamp = now.toISOString().replace('T', ' ').substring(0, 19);

  let markdown = `# Closed Tabs - ${timestamp}\n\n`;
  markdown += `Auto-closed after ${timeoutMinutes} minutes of inactivity.\n\n`;

  for (const tab of tabs) {
    markdown += `- [${escapeMarkdown(tab.title)}](${tab.url}) - inactive for ${tab.inactiveMinutes} min\n`;
  }

  // Create blob URL for download
  const blob = new Blob([markdown], { type: 'text/markdown' });
  const reader = new FileReader();

  reader.onload = async () => {
    const dataUrl = reader.result;

    // Generate filename
    const dateStr = now.toISOString().replace(/[:.]/g, '-').substring(0, 19);
    const filename = `closed-tabs-${dateStr}.md`;

    // Download the file
    try {
      await chrome.downloads.download({
        url: dataUrl,
        filename: filename,
        saveAs: false
      });
    } catch (err) {
      console.error('Failed to download closed tabs file:', err);
    }

    // Close the tabs
    const tabIds = tabs.map(t => t.id);
    try {
      await chrome.tabs.remove(tabIds);
    } catch (err) {
      console.error('Failed to close tabs:', err);
    }
  };

  reader.readAsDataURL(blob);
}

// Escape markdown special characters in text
function escapeMarkdown(text) {
  return text.replace(/[[\]()]/g, '\\$&');
}

// Re-initialize tab tracking when service worker wakes up
async function initializeTabTracking() {
  if (tabActivity.size === 0) {
    const tabs = await chrome.tabs.query({});
    const now = Date.now();
    tabs.forEach(tab => {
      tabActivity.set(tab.id, now);
    });
  }
}

// Ensure alarm exists (service workers can be terminated)
chrome.runtime.onStartup.addListener(async () => {
  await initializeTabTracking();
  chrome.alarms.create('checkInactiveTabs', { periodInMinutes: 1 });
});

// Also initialize on service worker activation
initializeTabTracking();
