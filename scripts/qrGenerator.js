export function renderQrCode(containerEl, text, options = {}) {
  if (!containerEl) return;
  containerEl.innerHTML = "";

  if (!text) {
    containerEl.innerHTML = "<p class='small-text'>No URL to generate QR</p>";
    return;
  }

  try {
    const config = {
      text,
      width: 150,
      height: 150,
      correctLevel: QRCode.CorrectLevel.L,
      ...options,
    };
    new QRCode(containerEl, config);
  } catch (error) {
    containerEl.innerHTML = "<p class='small-text'>QR cannot be generated. URL too long. Try a shorter link.</p>";
  }
}

export function renderMessage(containerEl, message) {
  if (!containerEl) return;
  containerEl.innerHTML = `<p class="small-text">${message}</p>`;
}