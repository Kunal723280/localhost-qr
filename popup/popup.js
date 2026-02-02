import { getActiveTabUrl } from "../scripts/getActiveTabUrl.js";
import { getLanIp } from "../scripts/ipResolver.js";
import { convertToLanUrl } from "../scripts/urlConverter.js";
import { saveManualIp, getManualIp, clearManualIp } from "../scripts/storage.js";
import { renderQrCode, renderMessage } from "../scripts/qrGenerator.js";

const COPY_ICON_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-copy" viewBox="0 0 16 16">
  <path fill-rule="evenodd" d="M4 2a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zm2-1a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V2a1 1 0 0 0-1-1zM2 5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-1h1v1a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h1v1z"/>
</svg>
`;
const TICK_ICON_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-check-lg" viewBox="0 0 16 16">
  <path d="M12.736 3.97a.733.733 0 0 1 1.047 0c.286.289.29.756.01 1.05L7.88 12.01a.733.733 0 0 1-1.065.02L3.217 8.384a.757.757 0 0 1 0-1.06.733.733 0 0 1 1.047 0l3.052 3.093 5.4-6.425z"/>
</svg>
`;
const qrBoxEl = document.getElementById("qrBox");
const convertedUrlEl = document.getElementById("convertedUrl");
const copyBtn = document.getElementById("copyBtn");
const refreshBtn = document.getElementById("refreshBtn");
const fallbackSection = document.getElementById("fallbackSection");
const manualIpInput = document.getElementById("manualIpInput");
const saveIpBtn = document.getElementById("saveIpBtn");
const clearIpBtn = document.getElementById("clearIpBtn");

const toastEl = document.getElementById("toast");
let toastTimer = null;

function showToast(message) {
  if (!toastEl) return;

  toastEl.innerText = message;
  toastEl.classList.add("show");

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove("show");
  }, 1400);
}

function isValidIp(ip) {
  if (!ip || typeof ip !== 'string') return false;

  const trimmed = ip.trim();
  const parts = trimmed.split(".");
  
  if (parts.length !== 4) return false;

  for (const part of parts) {
    if (part === '' || (part.length > 1 && part[0] === '0')) return false;
    
    if (!/^\d+$/.test(part)) return false;
    
    const num = Number(part);
    if (num < 0 || num > 255) return false;
  }

  return true;
}

async function loadCurrentTabUrl() {
  convertedUrlEl.innerText = "Loading...";
  copyBtn.disabled = true;

  renderMessage(qrBoxEl, "Generating QR...");
  fallbackSection.style.display = "none";

  const url = await getActiveTabUrl();

  if (!url) {
    convertedUrlEl.innerText = "No URL detected";
    renderMessage(qrBoxEl, "No active tab URL found.");
    return;
  }

  if (url.startsWith("file://")) {
    convertedUrlEl.innerText = "File URL not supported";
    renderMessage(qrBoxEl, "This is a local file. Start Live Server / HTTP server to preview on mobile.");
    copyBtn.disabled = true;
    fallbackSection.style.display = "none";
    return;
  }

  let lanIp = await getLanIp();

  if (!lanIp) {
    lanIp = await getManualIp();
  }

  if (!lanIp) {
    convertedUrlEl.innerText = url;
    renderQrCode(qrBoxEl, url);
    fallbackSection.style.display = "block";
    manualIpInput.value = "";
    manualIpInput.placeholder = "Enter IP e.g. 192.168.x.x";
    copyBtn.disabled = false;
    return;
  }

  const converted = convertToLanUrl(url, lanIp);
  convertedUrlEl.innerText = converted;
  renderQrCode(qrBoxEl, converted);
  copyBtn.disabled = false;
}

refreshBtn.addEventListener("click", () => {
  loadCurrentTabUrl();
});

copyBtn.addEventListener("click", async () => {
  const urlToCopy = convertedUrlEl.innerText;

  if (!urlToCopy || urlToCopy === "Loading..." || urlToCopy === "-") return;

  try {
    await navigator.clipboard.writeText(urlToCopy);

    copyBtn.innerHTML = TICK_ICON_SVG;

    setTimeout(() => {
      copyBtn.innerHTML = COPY_ICON_SVG;
    }, 1200);
  } catch (error) {
    showToast("Copy failed. Try manually.");
  }
});

saveIpBtn.addEventListener("click", async () => {
  const inputIp = manualIpInput.value.trim();

  if (!isValidIp(inputIp)) {
    showToast("Enter a valid LAN IP e.g. 192.168.1.5");
    return;
  }

  await saveManualIp(inputIp);
  showToast("Saved");
});

clearIpBtn.addEventListener("click", async () => {
  await clearManualIp();
  manualIpInput.value = "";
  showToast("Saved IP cleared");
  loadCurrentTabUrl();
});

loadCurrentTabUrl();