const STORAGE_KEY = "manualLanIp";

export function saveManualIp(ip) {
  return chrome.storage.local.set({ [STORAGE_KEY]: ip });
}

export async function getManualIp() {
  const data = await chrome.storage.local.get(STORAGE_KEY);
  return data[STORAGE_KEY] || null;
}

export function clearManualIp() {
  return chrome.storage.local.remove(STORAGE_KEY);
}