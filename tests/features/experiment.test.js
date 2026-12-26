import { describe, expect, it } from 'vitest';
import { validatePublicUrl } from '../../src/core/validation.js';
import { runExperimentalCalculation } from '../../src/features/experiment/experiment.js';
import {
  buildSimulationShareUrl,
  parseSimulationParamsFromUrl,
  resolveShareUrl
} from '../../src/features/sharing/share-link.js';

describe('Experimental mode — cooling constant estimation and domain validation', () => {
  it('11. estimates k accurately for a cooling experiment', () => {
    const outcome = runExperimentalCalculation({
      initialTemp: 90,
      ambientTemp: 25,
      observedTemp: 64.4245,
      elapsedTime: 10
    });

    expect(outcome.ok).toBe(true);
    expect(outcome.result.coolingConstant).toBeCloseTo(0.05, 4);
    expect(outcome.result.halfTime).toBeCloseTo(Math.LN2 / 0.05, 2);
    expect(outcome.result.timeConstant).toBeCloseTo(20, 1);
  });

  it('estimates k accurately for a warming experiment (T0 < T < Ta)', () => {
    // T(10) = 25 + (4 - 25) * e^(-0.04 * 10) ≈ 10.9233°C
    const outcome = runExperimentalCalculation({
      initialTemp: 4,
      ambientTemp: 25,
      observedTemp: 10.9233,
      elapsedTime: 10
    });

    expect(outcome.ok).toBe(true);
    expect(outcome.result.coolingConstant).toBeCloseTo(0.04, 4);
  });

  it('rejects division by zero when t <= 0 or T0 === Ta', () => {
    const zeroTime = runExperimentalCalculation({
      initialTemp: 90,
      ambientTemp: 25,
      observedTemp: 64.42,
      elapsedTime: 0
    });
    expect(zeroTime.ok).toBe(false);

    const equalStart = runExperimentalCalculation({
      initialTemp: 25,
      ambientTemp: 25,
      observedTemp: 25,
      elapsedTime: 10
    });
    expect(equalStart.ok).toBe(false);
  });

  it('rejects invalid logarithm inputs (T at or beyond Ta, or moving away from Ta)', () => {
    // T == Ta -> ln(0)
    const atAmbient = runExperimentalCalculation({
      initialTemp: 90,
      ambientTemp: 25,
      observedTemp: 25,
      elapsedTime: 10
    });
    expect(atAmbient.ok).toBe(false);

    // T < Ta when cooling -> ln(negative)
    const crossedAmbient = runExperimentalCalculation({
      initialTemp: 90,
      ambientTemp: 25,
      observedTemp: 20,
      elapsedTime: 10
    });
    expect(crossedAmbient.ok).toBe(false);

    // T > T0 when cooling -> ratio > 1 -> k < 0
    const hotterThanStart = runExperimentalCalculation({
      initialTemp: 90,
      ambientTemp: 25,
      observedTemp: 95,
      elapsedTime: 10
    });
    expect(hotterThanStart.ok).toBe(false);
  });
});

describe('Public QR sharing URL validation', () => {
  it('rejects localhost, loopback, private LAN, and non-HTTPS URLs', () => {
    expect(validatePublicUrl('http://localhost:5173').valid).toBe(false);
    expect(validatePublicUrl('https://localhost:5173').valid).toBe(false);
    expect(validatePublicUrl('https://127.0.0.1:8080').valid).toBe(false);
    expect(validatePublicUrl('https://192.168.1.12').valid).toBe(false);
    expect(validatePublicUrl('http://thermolab-demo.netlify.app').valid).toBe(false);
  });

  it('accepts public HTTPS URLs and round-trips shared simulation parameters', () => {
    const resolved = resolveShareUrl({
      currentHref: 'http://localhost:5173/',
      customUrl: 'https://thermolab-ode.netlify.app/'
    });
    expect(resolved.valid).toBe(true);

    const shared = buildSimulationShareUrl(
      resolved.url,
      { initialTemp: 90, ambientTemp: 25, coolingConstant: 0.05, duration: 60, elapsedTime: 10 },
      true
    );
    const parsed = parseSimulationParamsFromUrl(new URL(shared).search);
    expect(parsed).toEqual({
      initialTemp: 90,
      ambientTemp: 25,
      coolingConstant: 0.05,
      duration: 60,
      elapsedTime: 10
    });
  });
});
