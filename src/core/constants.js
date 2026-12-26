/**
 * Application-wide constants, mathematical limits, and default simulation settings.
 * All temperatures are in degrees Celsius (°C) and all times are in minutes (min).
 */

export const APP_META = Object.freeze({
  name: 'ThermoLab',
  repository: 'thermolab-differential-equations',
  tagline: 'Learn. Simulate. Understand.',
  version: '1.0.0'
});

export const UNITS = Object.freeze({
  temperature: '°C',
  time: 'min',
  coolingConstant: 'min⁻¹',
  rate: '°C/min'
});

/**
 * Default textbook example specified for ThermoLab:
 * T0 = 90°C, Ta = 25°C, k = 0.05 min⁻¹, inspected at t = 10 min.
 */
export const DEFAULT_SIMULATION = Object.freeze({
  initialTemp: 90,
  ambientTemp: 25,
  coolingConstant: 0.05,
  duration: 60,
  elapsedTime: 10,
  playbackSpeed: 1
});

/**
 * Default Scenario B for two-scenario comparison mode (e.g., insulated vessel
 * with a lower cooling constant under the same initial and ambient temperatures).
 */
export const DEFAULT_COMPARISON_SCENARIO = Object.freeze({
  label: 'Scenario B (Insulated)',
  initialTemp: 90,
  ambientTemp: 25,
  coolingConstant: 0.02
});

/**
 * Physical and UI bounds for validated input parameters.
 */
export const LIMITS = Object.freeze({
  ABSOLUTE_ZERO_C: -273.15,
  UI_MIN_TEMP_C: -40,
  UI_MAX_TEMP_C: 200,
  MIN_COOLING_CONSTANT: 0.001,
  MAX_COOLING_CONSTANT: 0.5,
  MIN_DURATION_MIN: 5,
  MAX_DURATION_MIN: 240,
  /** Base rate at 1x speed: 2 simulated minutes per 1 real-world second */
  BASE_SIM_MINUTES_PER_SECOND: 2
});

export const SIMULATION_STATUS = Object.freeze({
  IDLE: 'idle',
  RUNNING: 'running',
  PAUSED: 'paused',
  COMPLETED: 'completed'
});
