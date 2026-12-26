import { SIMULATION_STATUS } from '../core/constants.js';
import { validateSimulationParams, validateTime } from '../core/validation.js';
import { generateCoolingSeries, getThermalSummary } from '../math/cooling-calculations.js';
import { compareScenarios } from './comparison.js';
import { getPresetById } from './presets.js';
import { cloneSimulationState, createSimulationState } from './simulation-state.js';

/**
 * UI-independent simulation engine managing parameters, playback transitions,
 * time stepping, presets, and optional two-scenario comparison.
 */
export function createSimulationEngine(initialConfig = {}) {
  let state = createSimulationState(initialConfig);
  const listeners = new Set();

  function getSnapshot() {
    const summary = getThermalSummary({
      initialTemp: state.initialTemp,
      ambientTemp: state.ambientTemp,
      coolingConstant: state.coolingConstant,
      time: state.elapsedTime
    });

    const series = generateCoolingSeries({
      initialTemp: state.initialTemp,
      ambientTemp: state.ambientTemp,
      coolingConstant: state.coolingConstant,
      duration: state.duration,
      steps: 120
    });

    const comparison = state.comparisonEnabled
      ? compareScenarios(
          {
            label: 'Scenario A (Primary)',
            initialTemp: state.initialTemp,
            ambientTemp: state.ambientTemp,
            coolingConstant: state.coolingConstant
          },
          state.comparisonScenario,
          state.duration,
          state.elapsedTime,
          120
        )
      : null;

    return {
      state: cloneSimulationState(state),
      summary,
      series,
      comparison
    };
  }

  function notify() {
    const snapshot = getSnapshot();
    listeners.forEach((listener) => listener(snapshot));
  }

  function subscribe(listener) {
    listeners.add(listener);
    listener(getSnapshot());
    return () => listeners.delete(listener);
  }

  function start() {
    // Restart smoothly from t = 0 if the simulation already reached the end.
    if (state.elapsedTime >= state.duration) {
      state.elapsedTime = 0;
    }
    state.status = SIMULATION_STATUS.RUNNING;
    notify();
    return getSnapshot();
  }

  function pause() {
    if (state.status === SIMULATION_STATUS.RUNNING) {
      state.status = SIMULATION_STATUS.PAUSED;
      notify();
    }
    return getSnapshot();
  }

  function reset({ toZero = true } = {}) {
    state.status = SIMULATION_STATUS.IDLE;
    state.elapsedTime = toZero ? 0 : Math.min(state.elapsedTime, state.duration);
    notify();
    return getSnapshot();
  }

  /**
   * Advances simulation time by deltaMinutes when running.
   * Stops automatically and enters COMPLETED status once elapsedTime reaches duration.
   */
  function step(deltaMinutes) {
    if (state.status !== SIMULATION_STATUS.RUNNING) {
      return getSnapshot();
    }
    const timeCheck = validateTime(deltaMinutes, { allowZero: true, label: 'Time step' });
    if (!timeCheck.valid) {
      throw new RangeError(timeCheck.message);
    }

    const nextTime = state.elapsedTime + deltaMinutes * state.playbackSpeed;
    if (nextTime >= state.duration) {
      state.elapsedTime = state.duration;
      state.status = SIMULATION_STATUS.COMPLETED;
    } else {
      state.elapsedTime = nextTime;
    }

    notify();
    return getSnapshot();
  }

  function seek(timeMinutes) {
    const timeCheck = validateTime(timeMinutes, { allowZero: true, label: 'Elapsed time' });
    if (!timeCheck.valid) {
      throw new RangeError(timeCheck.message);
    }

    state.elapsedTime = Math.min(state.duration, Math.max(0, timeMinutes));
    if (state.elapsedTime >= state.duration && state.status === SIMULATION_STATUS.RUNNING) {
      state.status = SIMULATION_STATUS.COMPLETED;
    } else if (state.elapsedTime < state.duration && state.status === SIMULATION_STATUS.COMPLETED) {
      state.status = SIMULATION_STATUS.PAUSED;
    }
    notify();
    return getSnapshot();
  }

  function updateParams(partialParams) {
    const nextParams = {
      initialTemp: partialParams.initialTemp ?? state.initialTemp,
      ambientTemp: partialParams.ambientTemp ?? state.ambientTemp,
      coolingConstant: partialParams.coolingConstant ?? state.coolingConstant,
      duration: partialParams.duration ?? state.duration
    };

    const validation = validateSimulationParams(nextParams);
    if (!validation.valid) {
      return { ok: false, errors: validation.errors };
    }

    state.initialTemp = nextParams.initialTemp;
    state.ambientTemp = nextParams.ambientTemp;
    state.coolingConstant = nextParams.coolingConstant;
    state.duration = nextParams.duration;
    state.elapsedTime = Math.min(state.elapsedTime, state.duration);

    if (partialParams.playbackSpeed !== undefined && partialParams.playbackSpeed > 0) {
      state.playbackSpeed = partialParams.playbackSpeed;
    }

    // Clear active preset badge when user customizes parameters directly.
    if (partialParams.activePresetId !== undefined) {
      state.activePresetId = partialParams.activePresetId;
    } else {
      state.activePresetId = null;
    }

    notify();
    return { ok: true, errors: [] };
  }

  function applyPreset(presetId) {
    const preset = getPresetById(presetId);
    if (!preset) {
      return { ok: false, errors: [`Unknown preset: ${presetId}`] };
    }

    state.initialTemp = preset.initialTemp;
    state.ambientTemp = preset.ambientTemp;
    state.coolingConstant = preset.coolingConstant;
    state.duration = preset.duration;
    state.elapsedTime = preset.elapsedTime;
    state.status = SIMULATION_STATUS.IDLE;
    state.activePresetId = preset.id;

    notify();
    return { ok: true, preset };
  }

  function setComparisonEnabled(enabled) {
    state.comparisonEnabled = Boolean(enabled);
    notify();
    return getSnapshot();
  }

  function updateComparisonScenario(partialScenario) {
    const nextScenario = {
      label: partialScenario.label ?? state.comparisonScenario.label,
      initialTemp: partialScenario.initialTemp ?? state.comparisonScenario.initialTemp,
      ambientTemp: partialScenario.ambientTemp ?? state.comparisonScenario.ambientTemp,
      coolingConstant: partialScenario.coolingConstant ?? state.comparisonScenario.coolingConstant
    };

    const validation = validateSimulationParams(nextScenario);
    if (!validation.valid) {
      return { ok: false, errors: validation.errors };
    }

    state.comparisonScenario = nextScenario;
    notify();
    return { ok: true, errors: [] };
  }

  return {
    getSnapshot,
    subscribe,
    start,
    pause,
    reset,
    step,
    seek,
    updateParams,
    applyPreset,
    setComparisonEnabled,
    updateComparisonScenario
  };
}
