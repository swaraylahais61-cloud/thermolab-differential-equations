import { describe, expect, it } from 'vitest';
import {
  calculateHalfDifferenceTime,
  calculateProgressTowardAmbient,
  calculateTimeConstant,
  classifyThermalProcess,
  generateCoolingSeries,
  getThermalSummary
} from '../../src/math/cooling-calculations.js';
import {
  celsiusToFahrenheit,
  celsiusToKelvin,
  formatCoolingConstant,
  formatRate,
  formatTemperature
} from '../../src/math/temperature-utils.js';
import { getPresetById } from '../../src/simulation/presets.js';

describe('Cooling calculations, presets, and derived quantities', () => {
  it('6. verifies Coffee Cooling preset calculations', () => {
    const preset = getPresetById('coffee-cooling');
    expect(preset).not.toBeNull();

    const summary = getThermalSummary({
      initialTemp: preset.initialTemp,
      ambientTemp: preset.ambientTemp,
      coolingConstant: preset.coolingConstant,
      time: 10
    });

    expect(summary.processType).toBe('cooling');
    expect(summary.temperature).toBeCloseTo(64.4245, 3);
    expect(summary.rate).toBeLessThan(0);
    expect(summary.halfTime).toBeCloseTo(Math.LN2 / 0.05, 5);
  });

  it('7. verifies Hot Tea preset calculations', () => {
    const preset = getPresetById('hot-tea');
    expect(preset).not.toBeNull();

    const summary = getThermalSummary({
      initialTemp: preset.initialTemp,
      ambientTemp: preset.ambientTemp,
      coolingConstant: preset.coolingConstant,
      time: 20
    });

    // T(20) = 18 + (95 - 18) * e^(-0.035 * 20) = 18 + 77 * e^(-0.7) ≈ 56.2370°C
    expect(summary.processType).toBe('cooling');
    expect(summary.temperature).toBeCloseTo(56.237, 3);
    expect(summary.timeConstant).toBeCloseTo(1 / 0.035, 5);
  });

  it('8. verifies Iced Drink Warming preset calculations', () => {
    const preset = getPresetById('iced-drink-warming');
    expect(preset).not.toBeNull();

    const summary = getThermalSummary({
      initialTemp: preset.initialTemp,
      ambientTemp: preset.ambientTemp,
      coolingConstant: preset.coolingConstant,
      time: 15
    });

    // T(15) = 25 + (4 - 25) * e^(-0.04 * 15) = 25 - 21 * e^(-0.6) ≈ 13.4749°C
    expect(summary.processType).toBe('warming');
    expect(summary.temperature).toBeCloseTo(13.4749, 3);
    expect(summary.rate).toBeGreaterThan(0);
  });

  it('generates monotonic cooling series with expected endpoints', () => {
    const series = generateCoolingSeries({
      initialTemp: 90,
      ambientTemp: 25,
      coolingConstant: 0.05,
      duration: 60,
      steps: 60
    });

    expect(series).toHaveLength(61);
    expect(series[0].time).toBe(0);
    expect(series[0].temperature).toBe(90);
    expect(series[60].time).toBe(60);

    for (let i = 1; i < series.length; i += 1) {
      expect(series[i].temperature).toBeLessThan(series[i - 1].temperature);
    }
  });

  it('computes half-difference time, time constant, progress, and thermal classification', () => {
    expect(calculateHalfDifferenceTime(0.05)).toBeCloseTo(13.8629, 3);
    expect(calculateTimeConstant(0.05)).toBeCloseTo(20, 5);
    expect(calculateProgressTowardAmbient(90, 25, 57.5)).toBeCloseTo(50, 5);
    expect(calculateProgressTowardAmbient(25, 25, 25)).toBe(100);
    expect(classifyThermalProcess(90, 25)).toBe('cooling');
    expect(classifyThermalProcess(4, 25)).toBe('warming');
    expect(classifyThermalProcess(25, 25)).toBe('equilibrium');
  });

  it('formats values and converts temperature units accurately', () => {
    expect(formatTemperature(64.4245, 2)).toBe('64.42°C');
    expect(formatRate(-1.9712, 2)).toBe('-1.97 °C/min');
    expect(formatRate(0.84, 2)).toBe('+0.84 °C/min');
    expect(formatCoolingConstant(0.05, 4)).toBe('0.0500 min⁻¹');
    expect(celsiusToFahrenheit(0)).toBe(32);
    expect(celsiusToFahrenheit(100)).toBe(212);
    expect(celsiusToKelvin(25)).toBeCloseTo(298.15, 5);
  });
});
