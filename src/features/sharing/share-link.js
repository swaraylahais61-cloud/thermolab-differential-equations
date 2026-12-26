import { validatePublicUrl, validateSimulationParams } from '../../core/validation.js';

/**
 * Resolves a verified public HTTPS URL for sharing.
 * Priority: explicit customUrl > build-time configuredUrl > current deployed window URL.
 * Localhost, private IPs, and non-HTTPS URLs are always rejected.
 */
export function resolveShareUrl({ configuredUrl = '', currentHref = '', customUrl = '' } = {}) {
  const candidates = [
    { source: 'custom', value: customUrl },
    { source: 'env', value: configuredUrl },
    { source: 'location', value: currentHref }
  ].filter((item) => typeof item.value === 'string' && item.value.trim().length > 0);

  if (candidates.length === 0) {
    return {
      valid: false,
      url: '',
      source: 'none',
      reason: 'Enter your deployed HTTPS site URL (for example, https://your-site.netlify.app) to generate a scannable QR code.'
    };
  }

  let lastReason = '';
  for (const candidate of candidates) {
    const check = validatePublicUrl(candidate.value);
    if (check.valid) {
      return {
        valid: true,
        url: check.normalizedUrl,
        source: candidate.source,
        reason: ''
      };
    }
    lastReason = check.reason;
    // If the user explicitly typed an invalid custom URL, stop and report that error directly.
    if (candidate.source === 'custom') {
      return {
        valid: false,
        url: '',
        source: 'custom',
        reason: check.reason
      };
    }
  }

  return {
    valid: false,
    url: '',
    source: 'rejected',
    reason: lastReason
  };
}

/**
 * Optionally appends current simulation parameters to a validated public URL
 * so students scanning the QR code open the exact lecture scenario.
 */
export function buildSimulationShareUrl(basePublicUrl, simState, includeParams = false) {
  const check = validatePublicUrl(basePublicUrl);
  if (!check.valid) {
    throw new RangeError(check.reason);
  }

  const url = new URL(check.normalizedUrl);
  if (includeParams && simState) {
    url.searchParams.set('t0', String(simState.initialTemp));
    url.searchParams.set('ta', String(simState.ambientTemp));
    url.searchParams.set('k', String(simState.coolingConstant));
    url.searchParams.set('d', String(simState.duration));
    url.searchParams.set('t', String(Number(simState.elapsedTime.toFixed(2))));
  } else {
    url.search = '';
  }

  return url.toString();
}

/**
 * Reads optional simulation parameters from URL query string when opening a shared link.
 */
export function parseSimulationParamsFromUrl(searchString) {
  const params = new URLSearchParams(searchString);
  if (!params.has('t0') && !params.has('ta') && !params.has('k')) {
    return null;
  }

  const parsed = {
    initialTemp: params.has('t0') ? Number.parseFloat(params.get('t0')) : undefined,
    ambientTemp: params.has('ta') ? Number.parseFloat(params.get('ta')) : undefined,
    coolingConstant: params.has('k') ? Number.parseFloat(params.get('k')) : undefined,
    duration: params.has('d') ? Number.parseFloat(params.get('d')) : undefined,
    elapsedTime: params.has('t') ? Number.parseFloat(params.get('t')) : undefined
  };

  const check = validateSimulationParams({
    initialTemp: parsed.initialTemp ?? 90,
    ambientTemp: parsed.ambientTemp ?? 25,
    coolingConstant: parsed.coolingConstant ?? 0.05,
    duration: parsed.duration ?? 60
  });

  return check.valid ? parsed : null;
}

export async function copyTextToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return true;
  }

  const helper = document.createElement('textarea');
  helper.value = text;
  helper.setAttribute('readonly', '');
  helper.style.position = 'fixed';
  helper.style.opacity = '0';
  document.body.appendChild(helper);
  helper.select();
  const ok = document.execCommand('copy');
  document.body.removeChild(helper);
  return ok;
}
