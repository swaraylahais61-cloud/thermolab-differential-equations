import {
  validateCoolingConstant,
  validateExperimentalInputs,
  validateTemperature,
  validateTime
} from '../core/validation.js';

/**
 * Pure mathematical engine for Newton's Law of Cooling.
 *
 * Governing first-order linear ordinary differential equation (ODE):
 *   dT/dt = -k * (T - Ta)
 *
 * Analytical solution obtained by separation of variables:
 *   T(t) = Ta + (T0 - Ta) * e^(-k * t)
 *
 * Units:
 *   T, T0, Ta : degrees Celsius (°C)
 *   t         : elapsed time in minutes (min)
 *   k         : positive cooling constant in min⁻¹
 *
 * The exact same equation governs both cooling (T0 > Ta) and warming (T0 < Ta),
 * because the sign of (T0 - Ta) automatically determines the direction of approach.
 */

/**
 * Calculates temperature T(t) at elapsed time t using the analytical solution.
 */
export function calculateTemperature(initialTemp, ambientTemp, coolingConstant, time) {
  const t0Check = validateTemperature(initialTemp, 'Initial temperature (T0)');
  if (!t0Check.valid) throw new RangeError(t0Check.message);

  const taCheck = validateTemperature(ambientTemp, 'Ambient temperature (Ta)');
  if (!taCheck.valid) throw new RangeError(taCheck.message);

  const kCheck = validateCoolingConstant(coolingConstant);
  if (!kCheck.valid) throw new RangeError(kCheck.message);

  const timeCheck = validateTime(time, { allowZero: true, label: 'Elapsed time (t)' });
  if (!timeCheck.valid) throw new RangeError(timeCheck.message);

  // At t = 0, e^0 = 1 so T(0) = T0 exactly without floating-point drift.
  if (time === 0) {
    return initialTemp;
  }

  return ambientTemp + (initialTemp - ambientTemp) * Math.exp(-coolingConstant * time);
}

/**
 * Calculates instantaneous rate of temperature change dT/dt at a given temperature T.
 * Negative when cooling (T > Ta), positive when warming (T < Ta), zero at equilibrium.
 */
export function calculateCoolingRate(currentTemp, ambientTemp, coolingConstant) {
  const tCheck = validateTemperature(currentTemp, 'Current temperature (T)');
  if (!tCheck.valid) throw new RangeError(tCheck.message);

  const taCheck = validateTemperature(ambientTemp, 'Ambient temperature (Ta)');
  if (!taCheck.valid) throw new RangeError(taCheck.message);

  const kCheck = validateCoolingConstant(coolingConstant);
  if (!kCheck.valid) throw new RangeError(kCheck.message);

  return -coolingConstant * (currentTemp - ambientTemp);
}

/**
 * Calculates instantaneous rate of temperature change dT/dt at elapsed time t.
 */
export function calculateRateAtTime(initialTemp, ambientTemp, coolingConstant, time) {
  const currentTemp = calculateTemperature(initialTemp, ambientTemp, coolingConstant, time);
  return calculateCoolingRate(currentTemp, ambientTemp, coolingConstant);
}

/**
 * Estimates the cooling constant k from an experimental temperature observation:
 *   k = -ln((T - Ta) / (T0 - Ta)) / t
 *
 * Domain constraints enforced before computing the logarithm:
 *   - t > 0 (no division by zero or negative elapsed time)
 *   - T0 != Ta (no division by zero in the temperature ratio)
 *   - 0 < (T - Ta) / (T0 - Ta) < 1 (valid positive logarithm argument yielding k > 0)
 */
export function estimateCoolingConstant(initialTemp, ambientTemp, observedTemp, elapsedTime) {
  const validation = validateExperimentalInputs({
    initialTemp,
    ambientTemp,
    observedTemp,
    elapsedTime
  });

  if (!validation.valid) {
    throw new RangeError(validation.errors[0]);
  }

  const ratio = (observedTemp - ambientTemp) / (initialTemp - ambientTemp);
  return -Math.log(ratio) / elapsedTime;
}

/**
 * Calculates the time required to reach a target temperature strictly between T0 and Ta
 * (or 0 if targetTemp equals T0).
 */
export function calculateTimeToTarget(initialTemp, ambientTemp, coolingConstant, targetTemp) {
  const t0Check = validateTemperature(initialTemp, 'Initial temperature (T0)');
  if (!t0Check.valid) throw new RangeError(t0Check.message);

  const taCheck = validateTemperature(ambientTemp, 'Ambient temperature (Ta)');
  if (!taCheck.valid) throw new RangeError(taCheck.message);

  const targetCheck = validateTemperature(targetTemp, 'Target temperature');
  if (!targetCheck.valid) throw new RangeError(targetCheck.message);

  const kCheck = validateCoolingConstant(coolingConstant);
  if (!kCheck.valid) throw new RangeError(kCheck.message);

  if (targetTemp === initialTemp) {
    return 0;
  }

  const initialDiff = initialTemp - ambientTemp;
  if (initialDiff === 0) {
    throw new RangeError('Object is already in thermal equilibrium with ambient temperature.');
  }

  const ratio = (targetTemp - ambientTemp) / initialDiff;
  if (ratio <= 0 || ratio >= 1) {
    throw new RangeError(
      'Target temperature must lie strictly between the initial temperature and ambient temperature.'
    );
  }

  return -Math.log(ratio) / coolingConstant;
}
