import { SIMULATION_STATUS } from '../core/constants.js';
import { setText } from '../core/dom.js';
import {
  formatRate,
  formatTemperature,
  formatTime,
  roundTo
} from '../math/temperature-utils.js';

/**
 * Updates the live numeric readouts (current temperature, instantaneous dT/dt,
 * elapsed time, ambient difference, and equilibrium progress bar).
 */
export function initTemperatureDisplay() {
  const currentTempEl = document.getElementById('readout-current-temp');
  const currentRateEl = document.getElementById('readout-cooling-rate');
  const elapsedTimeEl = document.getElementById('readout-elapsed-time');
  const ambientGapEl = document.getElementById('readout-ambient-gap');
  const processBadgeEl = document.getElementById('readout-process-badge');
  const statusBadgeEl = document.getElementById('readout-status-badge');
  const progressFillEl = document.getElementById('readout-progress-fill');
  const progressTextEl = document.getElementById('readout-progress-text');

  function formatProcessLabel(processType) {
    if (processType === 'cooling') return '↓ Cooling toward Ta';
    if (processType === 'warming') return '↑ Warming toward Ta';
    return '= Thermal equilibrium';
  }

  function formatStatusLabel(status) {
    switch (status) {
      case SIMULATION_STATUS.RUNNING:
        return 'Running';
      case SIMULATION_STATUS.PAUSED:
        return 'Paused';
      case SIMULATION_STATUS.COMPLETED:
        return 'Completed';
      default:
        return 'Ready';
    }
  }

  function render(snapshot) {
    const { state, summary } = snapshot;

    setText(currentTempEl, formatTemperature(summary.temperature, 2));
    setText(currentRateEl, formatRate(summary.rate, 2));
    setText(
      elapsedTimeEl,
      `${formatTime(state.elapsedTime, 1)} / ${formatTime(state.duration, 0)}`
    );

    const gapSign = summary.differenceFromAmbient > 0 ? '+' : '';
    setText(
      ambientGapEl,
      `${gapSign}${formatTemperature(summary.differenceFromAmbient, 2)}`
    );

    if (processBadgeEl) {
      setText(processBadgeEl, formatProcessLabel(summary.processType));
      processBadgeEl.dataset.process = summary.processType;
    }

    if (statusBadgeEl) {
      setText(statusBadgeEl, formatStatusLabel(state.status));
      statusBadgeEl.dataset.status = state.status;
    }

    const pct = roundTo(summary.progressPercent, 1);
    if (progressFillEl) {
      progressFillEl.style.width = `${pct}%`;
      progressFillEl.setAttribute('aria-valuenow', String(pct));
    }
    setText(progressTextEl, `${pct.toFixed(1)}% of gap to Ta closed`);
  }

  return { render };
}
