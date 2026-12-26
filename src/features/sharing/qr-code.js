import QRCode from 'qrcode';
import { announceStatus, setText } from '../../core/dom.js';
import {
  buildSimulationShareUrl,
  copyTextToClipboard,
  resolveShareUrl
} from './share-link.js';

/**
 * Generates a real QR code from a verified public HTTPS URL using the `qrcode` library.
 * Strictly blocks localhost and development URLs and never renders a fabricated QR code.
 */
export function initQrSharing(engine) {
  const urlInput = document.getElementById('share-url-input');
  const includeParamsToggle = document.getElementById('share-include-params');
  const generateBtn = document.getElementById('btn-qr-generate');
  const downloadBtn = document.getElementById('btn-qr-download');
  const copyBtn = document.getElementById('btn-share-copy');
  const canvas = document.getElementById('qr-canvas');
  const blockedNotice = document.getElementById('qr-blocked-notice');
  const activeUrlLabel = document.getElementById('qr-active-url');
  const feedbackEl = document.getElementById('share-feedback');

  if (!canvas) return { refresh() {} };

  const configuredUrl = import.meta.env.VITE_PUBLIC_APP_URL || '';
  let currentShareUrl = '';
  let currentPngDataUrl = '';

  function showBlocked(reason) {
    currentShareUrl = '';
    currentPngDataUrl = '';
    canvas.hidden = true;
    if (blockedNotice) {
      blockedNotice.hidden = false;
      blockedNotice.textContent = reason;
    }
    setText(activeUrlLabel, 'No verified public URL active');
    if (downloadBtn) downloadBtn.disabled = true;
    if (copyBtn) copyBtn.disabled = true;
  }

  async function renderQr() {
    const customUrl = urlInput ? urlInput.value.trim() : '';
    const resolved = resolveShareUrl({
      configuredUrl,
      currentHref: `${window.location.origin}${window.location.pathname}`,
      customUrl
    });

    if (!resolved.valid) {
      showBlocked(resolved.reason);
      return;
    }

    const includeParams = Boolean(includeParamsToggle?.checked);
    const snapshot = engine.getSnapshot();
    const finalUrl = buildSimulationShareUrl(resolved.url, snapshot.state, includeParams);

    try {
      await QRCode.toCanvas(canvas, finalUrl, {
        width: 240,
        margin: 2,
        errorCorrectionLevel: 'M',
        color: {
          dark: '#0F2544',
          light: '#FFFFFF'
        }
      });

      currentPngDataUrl = await QRCode.toDataURL(finalUrl, {
        width: 512,
        margin: 2,
        errorCorrectionLevel: 'M',
        color: {
          dark: '#0F2544',
          light: '#FFFFFF'
        }
      });

      currentShareUrl = finalUrl;
      canvas.hidden = false;
      if (blockedNotice) blockedNotice.hidden = true;
      setText(activeUrlLabel, finalUrl);
      if (downloadBtn) downloadBtn.disabled = false;
      if (copyBtn) copyBtn.disabled = false;
      if (urlInput && !urlInput.value && resolved.source !== 'custom') {
        urlInput.value = resolved.url;
      }
    } catch (error) {
      showBlocked(`Unable to generate QR code: ${error.message}`);
    }
  }

  generateBtn?.addEventListener('click', () => {
    renderQr();
    announceStatus('Updated QR code.');
  });

  urlInput?.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      renderQr();
    }
  });

  includeParamsToggle?.addEventListener('change', () => {
    renderQr();
  });

  downloadBtn?.addEventListener('click', () => {
    if (!currentPngDataUrl) return;
    const link = document.createElement('a');
    link.href = currentPngDataUrl;
    link.download = 'thermolab-qr-code.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setText(feedbackEl, 'Downloaded thermolab-qr-code.png.');
    announceStatus('QR code PNG downloaded.');
  });

  copyBtn?.addEventListener('click', async () => {
    if (!currentShareUrl) return;
    try {
      await copyTextToClipboard(currentShareUrl);
      setText(feedbackEl, 'Public URL copied to clipboard.');
      announceStatus('Public URL copied to clipboard.');
    } catch {
      setText(feedbackEl, 'Copy failed. Select and copy the URL displayed above.');
    }
  });

  renderQr();

  return {
    refresh() {
      if (includeParamsToggle?.checked && currentShareUrl) {
        renderQr();
      }
    }
  };
}
