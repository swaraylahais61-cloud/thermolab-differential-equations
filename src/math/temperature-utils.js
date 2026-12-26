import { UNITS } from '../core/constants.js';

/**
 * Consistent number rounding, unit conversions, and human-readable formatting helpers.
 */

export function roundTo(value, decimals = 2) {
  const factor = 10 ** decimals;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

export function formatTemperature(celsius, decimals = 2) {
  return `${roundTo(celsius, decimals).toFixed(decimals)}${UNITS.temperature}`;
}

export function formatRate(rate, decimals = 2) {
  const rounded = roundTo(rate, decimals);
  const sign = rounded > 0 ? '+' : '';
  return `${sign}${rounded.toFixed(decimals)} ${UNITS.rate}`;
}

export function formatCoolingConstant(k, decimals = 4) {
  return `${roundTo(k, decimals).toFixed(decimals)} ${UNITS.coolingConstant}`;
}

export function formatTime(minutes, decimals = 1) {
  return `${roundTo(minutes, decimals).toFixed(decimals)} ${UNITS.time}`;
}

export function celsiusToFahrenheit(celsius) {
  return (celsius * 9) / 5 + 32;
}

export function celsiusToKelvin(celsius) {
  return celsius + 273.15;
}
