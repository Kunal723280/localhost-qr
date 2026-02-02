export function isLocalhost(hostname) {
  return (
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname === "0.0.0.0"
  );
}

/**
 * Converts a URL like:
 *   http://localhost:3000/admin?x=1
 * into:
 *   http://192.168.1.5:3000/admin?x=1
 *
 * @param {string} originalUrl - the current tab URL
 * @param {string} lanIp - your PC's LAN IP (example: 192.168.1.5)
 * @returns {string} converted url
 */

export function convertToLanUrl(originalUrl, lanIp) {
  try {
    const urlObj = new URL(originalUrl);
    if (isLocalhost(urlObj.hostname)) {
      urlObj.hostname = lanIp;
    }
    return urlObj.toString();
  } catch (error) {
    console.error("Invalid URL:", originalUrl, error);
    return originalUrl;
  }
}