import { SIMULATION_STATUS } from '../core/constants.js';
import { announceStatus, createElement, setText } from '../core/dom.js';
import { formatTemperature, formatTime } from '../math/temperature-utils.js';
import { SIMULATION_PRESETS } from '../simulation/presets.js';

/**
 * Binds parameter inputs, sliders, playback buttons, presets, and Scenario B comparison
 * controls to the simulation engine.
 */
export function initTemperatureControls(engine) {
  const initialRange = document.getElementById('input-initial-temp-range');
  const initialNumber = document.getElementById('input-initial-temp');
  const ambientRange = document.getElementById('input-ambient-temp-range');
  const ambientNumber = document.getElementById('input-ambient-temp');
  const kRange = document.getElementById('input-k-range');
  const kNumber = document.getElementById('input-k');
  const durationRange = document.getElementById('input-duration-range');
  const durationNumber = document.getElementById('input-duration');
  const timeScrubber = document.getElementById('input-elapsed-time');
  const timeScrubberValue = document.getElementById('scrubber-time-value');
  const speedSelect = document.getElementById('input-playback-speed');
  const errorBox = document.getElementById('controls-error');

  const btnStart = document.getElementById('btn-sim-start');
  const btnPause = document.getElementById('btn-sim-pause');
  const btnReset = document.getElementById('btn-sim-reset');
  const presetList = document.getElementById('preset-buttons');

  // Comparison mode controls
  const compareToggle = document.getElementById('toggle-comparison');
  const comparePanel = document.getElementById('comparison-controls-panel');
  const compareT0 = document.getElementById('input-comp-t0');
  const compareTa = document.getElementById('input-comp-ta');
  const compareK = document.getElementById('input-comp-k');
  const compareError = document.getElementById('comparison-error');
  const compareSummary = document.getElementById('comparison-summary');

  function showError(box, errors) {
    if (!box) return;
    if (errors.length === 0) {
      box.hidden = true;
      box.textContent = '';
    } else {
      box.hidden = false;
      box.textContent = errors.join(' ');
    }
  }

  function bindPairedParam(rangeEl, numberEl, paramName) {
    if (!rangeEl || !numberEl) return;

    const handleUpdate = (rawValue) => {
      const parsed = Number.parseFloat(rawValue);
      if (Number.isNaN(parsed)) {
        showError(errorBox, ['Please enter a valid number.']);
        return;
      }
      const result = engine.updateParams({ [paramName]: parsed });
      showError(errorBox, result.ok ? [] : result.errors);
    };

    rangeEl.addEventListener('input', (event) => handleUpdate(event.target.value));
    numberEl.addEventListener('input', (event) => handleUpdate(event.target.value));
  }

  bindPairedParam(initialRange, initialNumber, 'initialTemp');
  bindPairedParam(ambientRange, ambientNumber, 'ambientTemp');
  bindPairedParam(kRange, kNumber, 'coolingConstant');
  bindPairedParam(durationRange, durationNumber, 'duration');

  if (timeScrubber) {
    timeScrubber.addEventListener('input', (event) => {
      const time = Number.parseFloat(event.target.value);
      if (!Number.isNaN(time)) {
        engine.seek(time);
      }
    });
  }

  if (speedSelect) {
    speedSelect.addEventListener('change', (event) => {
      const speed = Number.parseFloat(event.target.value);
      if (!Number.isNaN(speed) && speed > 0) {
        const snapshot = engine.getSnapshot();
        engine.updateParams({
          playbackSpeed: speed,
          activePresetId: snapshot.state.activePresetId
        });
      }
    });
  }

  btnStart?.addEventListener('click', () => {
    engine.start();
    announceStatus('Simulation started.');
  });

  btnPause?.addEventListener('click', () => {
    engine.pause();
    announceStatus('Simulation paused.');
  });

  btnReset?.addEventListener('click', () => {
    engine.reset({ toZero: true });
    announceStatus('Simulation reset to t = 0 minutes.');
  });

  // Render preset buttons dynamically from presets.js
  if (presetList) {
    presetList.textContent = '';
    SIMULATION_PRESETS.forEach((preset) => {
      const button = createElement(
        'button',
        {
          className: 'preset-card',
          attrs: {
            type: 'button',
            'data-preset-id': preset.id,
            'aria-pressed': 'false'
          }
        },
        [
          createElement('span', { className: 'preset-badge', text: preset.badge }),
          createElement('strong', { className: 'preset-title', text: preset.name }),
          createElement('span', {
            className: 'preset-params',
            text: `T0=${preset.initialTemp}°C · Ta=${preset.ambientTemp}°C · k=${preset.coolingConstant}`
          })
        ]
      );

      button.addEventListener('click', () => {
        engine.applyPreset(preset.id);
        showError(errorBox, []);
        announceStatus(`Loaded preset: ${preset.name}.`);
      });

      presetList.appendChild(button);
    });
  }

  // Two-scenario comparison controls
  compareToggle?.addEventListener('change', (event) => {
    engine.setComparisonEnabled(event.target.checked);
    announceStatus(
      event.target.checked
        ? 'Two-scenario comparison mode enabled.'
        : 'Two-scenario comparison mode disabled.'
    );
  });

  const handleComparisonInput = () => {
    const t0 = Number.parseFloat(compareT0.value);
    const ta = Number.parseFloat(compareTa.value);
    const k = Number.parseFloat(compareK.value);
    if (Number.isNaN(t0) || Number.isNaN(ta) || Number.isNaN(k)) {
      showError(compareError, ['Enter valid numbers for Scenario B.']);
      return;
    }
    const result = engine.updateComparisonScenario({
      initialTemp: t0,
      ambientTemp: ta,
      coolingConstant: k
    });
    showError(compareError, result.ok ? [] : result.errors);
  };

  compareT0?.addEventListener('input', handleComparisonInput);
  compareTa?.addEventListener('input', handleComparisonInput);
  compareK?.addEventListener('input', handleComparisonInput);

  function syncField(inputEl, value) {
    if (!inputEl) return;
    if (document.activeElement !== inputEl) {
      inputEl.value = String(value);
    }
  }

  function render(snapshot) {
    const { state, comparison } = snapshot;

    syncField(initialRange, state.initialTemp);
    syncField(initialNumber, state.initialTemp);
    syncField(ambientRange, state.ambientTemp);
    syncField(ambientNumber, state.ambientTemp);
    syncField(kRange, state.coolingConstant);
    syncField(kNumber, state.coolingConstant);
    syncField(durationRange, state.duration);
    syncField(durationNumber, state.duration);

    if (timeScrubber) {
      timeScrubber.max = String(state.duration);
      timeScrubber.value = String(Number(state.elapsedTime.toFixed(2)));
    }
    setText(timeScrubberValue, formatTime(state.elapsedTime, 1));

    if (speedSelect) {
      speedSelect.value = String(state.playbackSpeed);
    }

    const isRunning = state.status === SIMULATION_STATUS.RUNNING;
    if (btnStart) {
      btnStart.disabled = isRunning;
      btnStart.textContent =
        state.status === SIMULATION_STATUS.PAUSED
          ? 'Resume'
          : state.status === SIMULATION_STATUS.COMPLETED
            ? 'Replay'
            : 'Start';
    }
    if (btnPause) {
      btnPause.disabled = !isRunning;
    }

    // Highlight active preset button
    if (presetList) {
      presetList.querySelectorAll('.preset-card').forEach((btn) => {
        const active = btn.getAttribute('data-preset-id') === state.activePresetId;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });
    }

    // Comparison UI sync
    if (compareToggle) {
      compareToggle.checked = state.comparisonEnabled;
    }
    if (comparePanel) {
      comparePanel.hidden = !state.comparisonEnabled;
    }
    syncField(compareT0, state.comparisonScenario.initialTemp);
    syncField(compareTa, state.comparisonScenario.ambientTemp);
    syncField(compareK, state.comparisonScenario.coolingConstant);

    if (compareSummary) {
      if (comparison) {
        const diff = comparison.currentDifference;
        const relation =
          Math.abs(diff) < 0.01
            ? 'equal to'
            : diff > 0
              ? `${formatTemperature(Math.abs(diff))} warmer than`
              : `${formatTemperature(Math.abs(diff))} cooler than`;

        setText(
          compareSummary,
          `At t = ${formatTime(state.elapsedTime, 1)}: Scenario A is ${formatTemperature(
            comparison.scenarioA.summary.temperature
          )} and Scenario B is ${formatTemperature(
            comparison.scenarioB.summary.temperature
          )} (A is ${relation} B). Peak gap over [0, ${state.duration} min]: ${formatTemperature(
            comparison.maxGap
          )} at t = ${formatTime(comparison.timeOfMaxGap, 1)}.`
        );
      } else {
        setText(compareSummary, '');
      }
    }
  }

  return { render };
}
