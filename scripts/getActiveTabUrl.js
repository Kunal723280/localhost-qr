export function getActiveTabUrl() {
  return new Promise((resolve) => {
    try {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        const url = tabs?.[0]?.url || null;
        resolve(url);
      });
    } catch (error) {
      console.error("getActiveTabUrl error:", error);
      resolve(null);
    }
  });
}