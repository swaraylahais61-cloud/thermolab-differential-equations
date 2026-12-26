import {
  DEFAULT_COMPARISON_SCENARIO,
  DEFAULT_SIMULATION,
  SIMULATION_STATUS
} from '../core/constants.js';

/**
 * Creates a clean, predictable state container for the simulator.
 */
export function createSimulationState(overrides = {}) {
  return {
    initialTemp: overrides.initialTemp ?? DEFAULT_SIMULATION.initialTemp,
    ambientTemp: overrides.ambientTemp ?? DEFAULT_SIMULATION.ambientTemp,
    coolingConstant: overrides.coolingConstant ?? DEFAULT_SIMULATION.coolingConstant,
    duration: overrides.duration ?? DEFAULT_SIMULATION.duration,
    elapsedTime: overrides.elapsedTime ?? DEFAULT_SIMULATION.elapsedTime,
    playbackSpeed: overrides.playbackSpeed ?? DEFAULT_SIMULATION.playbackSpeed,
    status: overrides.status ?? SIMULATION_STATUS.IDLE,
    activePresetId: overrides.activePresetId ?? 'coffee-cooling',
    comparisonEnabled: overrides.comparisonEnabled ?? false,
    comparisonScenario: {
      label: overrides.comparisonScenario?.label ?? DEFAULT_COMPARISON_SCENARIO.label,
      initialTemp: overrides.comparisonScenario?.initialTemp ?? DEFAULT_COMPARISON_SCENARIO.initialTemp,
      ambientTemp: overrides.comparisonScenario?.ambientTemp ?? DEFAULT_COMPARISON_SCENARIO.ambientTemp,
      coolingConstant:
        overrides.comparisonScenario?.coolingConstant ?? DEFAULT_COMPARISON_SCENARIO.coolingConstant
    }
  };
}

export function cloneSimulationState(state) {
  return {
    ...state,
    comparisonScenario: { ...state.comparisonScenario }
  };
}
