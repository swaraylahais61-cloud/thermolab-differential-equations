import { LIMITS } from './constants.js';

/**
 * Pure validation utilities for physical, mathematical, and URL domain constraints.
 */

export function isFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

export function validateTemperature(value, label = 'Temperature') {
  if (!isFiniteNumber(value)) {
    return { valid: false, message: `${label} must be a valid finite number.` };
  }
  if (value < LIMITS.ABSOLUTE_ZERO_C) {
    return {
      valid: false,
      message: `${label} cannot be below absolute zero (${LIMITS.ABSOLUTE_ZERO_C}°C).`
    };
  }
  return { valid: true, message: '' };
}

export function validateCoolingConstant(k) {
  if (!isFiniteNumber(k)) {
    return { valid: false, message: 'Cooling constant k must be a valid finite number.' };
  }
  if (k <= 0) {
    return {
      valid: false,
      message: 'Cooling constant k must be strictly positive (k > 0) for thermal decay toward ambient temperature.'
    };
  }
  return { valid: true, message: '' };
}

export function validateTime(time, { allowZero = true, label = 'Elapsed time' } = {}) {
  if (!isFiniteNumber(time)) {
    return { valid: false, message: `${label} must be a valid finite number.` };
  }
  if (allowZero ? time < 0 : time <= 0) {
    const rule = allowZero ? 'zero or positive (t >= 0)' : 'strictly positive (t > 0)';
    return { valid: false, message: `${label} must be ${rule}.` };
  }
  return { valid: true, message: '' };
}

export function validateSimulationParams({ initialTemp, ambientTemp, coolingConstant, duration }) {
  const errors = [];

  const t0Check = validateTemperature(initialTemp, 'Initial temperature (T0)');
  if (!t0Check.valid) errors.push(t0Check.message);

  const taCheck = validateTemperature(ambientTemp, 'Ambient temperature (Ta)');
  if (!taCheck.valid) errors.push(taCheck.message);

  const kCheck = validateCoolingConstant(coolingConstant);
  if (!kCheck.valid) errors.push(kCheck.message);

  if (duration !== undefined) {
    const durationCheck = validateTime(duration, {
      allowZero: false,
      label: 'Simulation duration'
    });
    if (!durationCheck.valid) errors.push(durationCheck.message);
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * Validates the mathematical domain of k = -ln((T - Ta) / (T0 - Ta)) / t.
 * Guards against division by zero, non-positive logarithm arguments, and non-physical k <= 0.
 */
export function validateExperimentalInputs({
  initialTemp,
  ambientTemp,
  observedTemp,
  elapsedTime
}) {
  const errors = [];

  const t0Check = validateTemperature(initialTemp, 'Initial temperature (T0)');
  if (!t0Check.valid) errors.push(t0Check.message);

  const taCheck = validateTemperature(ambientTemp, 'Ambient temperature (Ta)');
  if (!taCheck.valid) errors.push(taCheck.message);

  const tCheck = validateTemperature(observedTemp, 'Observed temperature (T)');
  if (!tCheck.valid) errors.push(tCheck.message);

  const timeCheck = validateTime(elapsedTime, {
    allowZero: false,
    label: 'Elapsed time (t)'
  });
  if (!timeCheck.valid) errors.push(timeCheck.message);

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  const initialDiff = initialTemp - ambientTemp;
  if (initialDiff === 0) {
    errors.push(
      'Initial temperature (T0) cannot equal ambient temperature (Ta): dividing by (T0 - Ta) = 0 is undefined.'
    );
    return { valid: false, errors };
  }

  const ratio = (observedTemp - ambientTemp) / initialDiff;

  if (ratio <= 0) {
    errors.push(
      'Observed temperature (T) has reached or crossed ambient temperature (Ta), making (T - Ta)/(T0 - Ta) <= 0. The natural logarithm ln(x) is undefined for x <= 0.'
    );
  } else if (ratio >= 1) {
    errors.push(
      'Observed temperature (T) must lie strictly between initial temperature (T0) and ambient temperature (Ta). Otherwise k would be zero or negative, contradicting Newton\'s Law of Cooling.'
    );
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * Validates that a URL is a real, publicly reachable web address suitable for a QR code.
 * Explicitly rejects localhost, loopback addresses, private network IPs, and non-HTTPS URLs.
 */
export function validatePublicUrl(rawUrl) {
  if (typeof rawUrl !== 'string' || rawUrl.trim().length === 0) {
    return {
      valid: false,
      normalizedUrl: '',
      reason: 'No public deployment URL is configured yet.'
    };
  }

  let parsed;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return {
      valid: false,
      normalizedUrl: '',
      reason: 'Please enter a complete, valid URL including https:// (for example, https://your-site.netlify.app).'
    };
  }

  if (parsed.protocol !== 'https:') {
    return {
      valid: false,
      normalizedUrl: '',
      reason: 'Only public HTTPS URLs are permitted for QR sharing (http://, file://, and local links are blocked).'
    };
  }

  const host = parsed.hostname.toLowerCase();

  const isLocalHost =
    host === 'localhost' ||
    host === '0.0.0.0' ||
    host === '::1' ||
    host === '[::1]' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    host.endsWith('.test') ||
    host.endsWith('.internal') ||
    !host.includes('.');

  const isPrivateIpv4 =
    /^127\./.test(host) ||
    /^10\./.test(host) ||
    /^192\.168\./.test(host) ||
    /^169\.254\./.test(host) ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(host);

  if (isLocalHost || isPrivateIpv4) {
    return {
      valid: false,
      normalizedUrl: '',
      reason: `Development and local network addresses (${host}) are rejected. Deploy to a public HTTPS host such as Netlify to generate a scannable QR code.`
    };
  }

  return {
    valid: true,
    normalizedUrl: parsed.toString(),
    reason: ''
  };
}
