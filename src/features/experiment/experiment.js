import katex from 'katex';
import { announceStatus, setText } from '../../core/dom.js';
import { validateExperimentalInputs } from '../../core/validation.js';
import {
  calculateHalfDifferenceTime,
  calculateTimeConstant
} from '../../math/cooling-calculations.js';
import { estimateCoolingConstant } from '../../math/newtons-cooling.js';
import {
  formatCoolingConstant,
  formatTime,
  roundTo
} from '../../math/temperature-utils.js';

/**
 * Pure experimental solver that validates inputs and returns either the estimated
 * cooling constant k with derived quantities, or clear domain validation errors.
 */
export function runExperimentalCalculation({
  initialTemp,
  ambientTemp,
  observedTemp,
  elapsedTime
}) {
  const validation = validateExperimentalInputs({
    initialTemp,
    ambientTemp,
    observedTemp,
    elapsedTime
  });

  if (!validation.valid) {
    return {
      ok: false,
      errors: validation.errors,
      result: null
    };
  }

  const coolingConstant = estimateCoolingConstant(
    initialTemp,
    ambientTemp,
    observedTemp,
    elapsedTime
  );
  const ratio = (observedTemp - ambientTemp) / (initialTemp - ambientTemp);
  const halfTime = calculateHalfDifferenceTime(coolingConstant);
  const timeConstant = calculateTimeConstant(coolingConstant);

  return {
    ok: true,
    errors: [],
    result: {
      coolingConstant,
      ratio,
      naturalLogRatio: Math.log(ratio),
      halfTime,
      timeConstant
    }
  };
}

/**
 * Initializes the Experimental Mode form so students can compute k from real lab readings.
 */
export function initExperimentalMode(engine) {
  const formulaEl = document.getElementById('experiment-formula');
  const form = document.getElementById('experiment-form');
  const t0Input = document.getElementById('exp-t0');
  const taInput = document.getElementById('exp-ta');
  const observedInput = document.getElementById('exp-observed-temp');
  const timeInput = document.getElementById('exp-time');
  const errorEl = document.getElementById('experiment-error');
  const resultBox = document.getElementById('experiment-result');
  const kValueEl = document.getElementById('exp-result-k');
  const halfTimeEl = document.getElementById('exp-result-halftime');
  const tauEl = document.getElementById('exp-result-tau');
  const stepsEl = document.getElementById('exp-result-steps');
  const applyButton = document.getElementById('btn-apply-experiment');

  if (formulaEl) {
    katex.render(
      String.raw`k = -\frac{\ln\!\left(\frac{T - T_a}{T_0 - T_a}\right)}{t}`,
      formulaEl,
      { displayMode: true, throwOnError: false }
    );
  }

  if (!form) return;

  let latestValidExperiment = null;

  function evaluateForm() {
    const initialTemp = Number.parseFloat(t0Input.value);
    const ambientTemp = Number.parseFloat(taInput.value);
    const observedTemp = Number.parseFloat(observedInput.value);
    const elapsedTime = Number.parseFloat(timeInput.value);

    const outcome = runExperimentalCalculation({
      initialTemp,
      ambientTemp,
      observedTemp,
      elapsedTime
    });

    if (!outcome.ok) {
      latestValidExperiment = null;
      if (errorEl) {
        errorEl.hidden = false;
        errorEl.textContent = outcome.errors.join(' ');
      }
      if (resultBox) {
        resultBox.hidden = true;
      }
      return;
    }

    latestValidExperiment = {
      initialTemp,
      ambientTemp,
      coolingConstant: roundTo(outcome.result.coolingConstant, 5),
      elapsedTime
    };

    if (errorEl) {
      errorEl.hidden = true;
      errorEl.textContent = '';
    }
    if (resultBox) {
      resultBox.hidden = false;
    }

    setText(kValueEl, formatCoolingConstant(outcome.result.coolingConstant, 5));
    setText(halfTimeEl, formatTime(outcome.result.halfTime, 2));
    setText(tauEl, formatTime(outcome.result.timeConstant, 2));

    if (stepsEl) {
      const r = roundTo(outcome.result.ratio, 4);
      const lnR = roundTo(outcome.result.naturalLogRatio, 4);
      const k = roundTo(outcome.result.coolingConstant, 5);
      setText(
        stepsEl,
        `Ratio (T − Ta) / (T0 − Ta) = (${observedTemp} − ${ambientTemp}) / (${initialTemp} − ${ambientTemp}) = ${r}. Taking ln(${r}) = ${lnR}, then dividing by −${elapsedTime} min yields k ≈ ${k} min⁻¹.`
      );
    }
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    evaluateForm();
    if (latestValidExperiment) {
      announceStatus(
        `Estimated cooling constant k is ${formatCoolingConstant(latestValidExperiment.coolingConstant, 4)}.`
      );
    }
  });

  applyButton?.addEventListener('click', () => {
    if (!latestValidExperiment) return;
    engine.updateParams({
      initialTemp: latestValidExperiment.initialTemp,
      ambientTemp: latestValidExperiment.ambientTemp,
      coolingConstant: latestValidExperiment.coolingConstant,
      duration: Math.max(60, Math.ceil(latestValidExperiment.elapsedTime * 2)),
      activePresetId: null
    });
    engine.seek(latestValidExperiment.elapsedTime);
    announceStatus('Applied estimated cooling constant to the main simulator.');
    document.getElementById('simulator')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // Compute once on load using the pre-filled default textbook sample values.
  evaluateForm();
}
