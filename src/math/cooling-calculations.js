import {
  calculateCoolingRate,
  calculateTemperature
} from './newtons-cooling.js';
import { validateCoolingConstant, validateTime } from '../core/validation.js';

/**
 * Derived mathematical analyses and curve generation built on Newton's Law of Cooling.
 */

/**
 * Generates evenly spaced { time, temperature, rate } points across [0, duration].
 */
export function generateCoolingSeries({
  initialTemp,
  ambientTemp,
  coolingConstant,
  duration,
  steps = 120
}) {
  const durationCheck = validateTime(duration, {
    allowZero: false,
    label: 'Simulation duration'
  });
  if (!durationCheck.valid) {
    throw new RangeError(durationCheck.message);
  }

  const safeSteps = Math.max(2, Math.floor(steps));
  const series = [];

  for (let index = 0; index <= safeSteps; index += 1) {
    const time = (duration * index) / safeSteps;
    const temperature = calculateTemperature(initialTemp, ambientTemp, coolingConstant, time);
    const rate = calculateCoolingRate(temperature, ambientTemp, coolingConstant);
    series.push({ time, temperature, rate });
  }

  return series;
}

/**
 * Half-difference time t_{1/2} = ln(2) / k.
 * After every t_{1/2} minutes, the remaining temperature gap |T - Ta| is cut in half.
 */
export function calculateHalfDifferenceTime(coolingConstant) {
  const kCheck = validateCoolingConstant(coolingConstant);
  if (!kCheck.valid) throw new RangeError(kCheck.message);
  return Math.LN2 / coolingConstant;
}

/**
 * Thermal time constant tau = 1 / k.
 * After one time constant, the temperature difference falls to 1/e (about 36.79%) of its initial value.
 */
export function calculateTimeConstant(coolingConstant) {
  const kCheck = validateCoolingConstant(coolingConstant);
  if (!kCheck.valid) throw new RangeError(kCheck.message);
  return 1 / coolingConstant;
}

/**
 * Computes what percentage of the initial temperature gap |T0 - Ta| has been closed.
 */
export function calculateProgressTowardAmbient(initialTemp, ambientTemp, currentTemp) {
  const initialGap = initialTemp - ambientTemp;
  if (initialGap === 0) {
    return 100;
  }
  const closed = (initialTemp - currentTemp) / initialGap;
  return Math.max(0, Math.min(100, closed * 100));
}

/**
 * Identifies whether the system is cooling, warming, or already at thermal equilibrium.
 */
export function classifyThermalProcess(initialTemp, ambientTemp) {
  if (initialTemp > ambientTemp) return 'cooling';
  if (initialTemp < ambientTemp) return 'warming';
  return 'equilibrium';
}

/**
 * Returns a complete mathematical snapshot at time t for UI readouts and explanations.
 */
export function getThermalSummary({ initialTemp, ambientTemp, coolingConstant, time }) {
  const temperature = calculateTemperature(initialTemp, ambientTemp, coolingConstant, time);
  const rate = calculateCoolingRate(temperature, ambientTemp, coolingConstant);
  const differenceFromAmbient = temperature - ambientTemp;
  const progressPercent = calculateProgressTowardAmbient(initialTemp, ambientTemp, temperature);
  const halfTime = calculateHalfDifferenceTime(coolingConstant);
  const timeConstant = calculateTimeConstant(coolingConstant);
  const processType = classifyThermalProcess(initialTemp, ambientTemp);

  return {
    time,
    temperature,
    rate,
    differenceFromAmbient,
    progressPercent,
    halfTime,
    timeConstant,
    processType
  };
}
