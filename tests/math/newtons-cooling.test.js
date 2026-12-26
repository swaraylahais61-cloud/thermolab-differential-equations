import { describe, expect, it } from 'vitest';
import {
  calculateCoolingRate,
  calculateRateAtTime,
  calculateTemperature,
  calculateTimeToTarget,
  estimateCoolingConstant
} from '../../src/math/newtons-cooling.js';

describe("Newton's Law of Cooling — core analytical engine", () => {
  it('1. returns exact initial temperature T0 at t = 0', () => {
    expect(calculateTemperature(90, 25, 0.05, 0)).toBe(90);
    expect(calculateTemperature(4, 25, 0.04, 0)).toBe(4);
  });

  it('2. calculates default example temperature accurately after 10 minutes', () => {
    // T(10) = 25 + (90 - 25) * e^(-0.05 * 10) = 25 + 65 * e^(-0.5) ≈ 64.4245°C
    const temp = calculateTemperature(90, 25, 0.05, 10);
    expect(temp).toBeCloseTo(64.4245, 3);
  });

  it('3. calculates temperature accurately after 30 minutes', () => {
    // T(30) = 25 + 65 * e^(-1.5) ≈ 39.5035°C
    const temp = calculateTemperature(90, 25, 0.05, 30);
    expect(temp).toBeCloseTo(39.5035, 3);
  });

  it('4. approaches ambient temperature asymptotically as time becomes large', () => {
    const tempAfterLongCooling = calculateTemperature(90, 25, 0.05, 300);
    expect(tempAfterLongCooling).toBeGreaterThan(25);
    expect(tempAfterLongCooling).toBeCloseTo(25, 4);

    const tempAfterLongWarming = calculateTemperature(4, 25, 0.04, 400);
    expect(tempAfterLongWarming).toBeLessThan(25);
    expect(tempAfterLongWarming).toBeCloseTo(25, 4);
  });

  it('5. cools faster for larger cooling constants k', () => {
    const slow = calculateTemperature(90, 25, 0.02, 15);
    const medium = calculateTemperature(90, 25, 0.05, 15);
    const fast = calculateTemperature(90, 25, 0.12, 15);

    expect(fast).toBeLessThan(medium);
    expect(medium).toBeLessThan(slow);
  });

  it('supports warming toward ambient temperature when T0 < Ta', () => {
    const t10 = calculateTemperature(4, 25, 0.04, 10);
    // T(10) = 25 + (4 - 25) * e^(-0.4) ≈ 10.9233°C
    expect(t10).toBeCloseTo(10.9233, 3);
    expect(calculateCoolingRate(4, 25, 0.04)).toBeGreaterThan(0);
    expect(calculateRateAtTime(4, 25, 0.04, 10)).toBeGreaterThan(0);
  });

  it('9. rejects invalid temperatures (below absolute zero or non-finite)', () => {
    expect(() => calculateTemperature(-300, 25, 0.05, 10)).toThrow(RangeError);
    expect(() => calculateTemperature(90, -274, 0.05, 10)).toThrow(RangeError);
    expect(() => calculateTemperature(Number.NaN, 25, 0.05, 10)).toThrow(RangeError);
    expect(() => calculateTemperature(90, Number.POSITIVE_INFINITY, 0.05, 10)).toThrow(RangeError);
  });

  it('10. rejects invalid cooling constants (zero, negative, or non-finite)', () => {
    expect(() => calculateTemperature(90, 25, 0, 10)).toThrow(RangeError);
    expect(() => calculateTemperature(90, 25, -0.05, 10)).toThrow(RangeError);
    expect(() => calculateTemperature(90, 25, Number.NaN, 10)).toThrow(RangeError);
    expect(() => calculateCoolingRate(60, 25, 0)).toThrow(RangeError);
  });

  it('rejects negative elapsed time', () => {
    expect(() => calculateTemperature(90, 25, 0.05, -5)).toThrow(RangeError);
  });

  it('computes inverse time-to-target accurately and validates bounds', () => {
    const tTarget = calculateTimeToTarget(90, 25, 0.05, 57.5);
    // 57.5 is halfway between 90 and 25, so t = ln(2) / 0.05 ≈ 13.8629 min
    expect(tTarget).toBeCloseTo(Math.LN2 / 0.05, 5);
    expect(calculateTimeToTarget(90, 25, 0.05, 90)).toBe(0);
    expect(() => calculateTimeToTarget(90, 25, 0.05, 25)).toThrow(RangeError);
    expect(() => calculateTimeToTarget(90, 25, 0.05, 100)).toThrow(RangeError);
  });

  it('recovers cooling constant k accurately via estimateCoolingConstant', () => {
    const exactT10 = calculateTemperature(90, 25, 0.05, 10);
    const recoveredK = estimateCoolingConstant(90, 25, exactT10, 10);
    expect(recoveredK).toBeCloseTo(0.05, 8);
  });
});
