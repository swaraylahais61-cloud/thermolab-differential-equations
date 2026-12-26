import katex from 'katex';
import { setText } from '../core/dom.js';
import { formatTemperature, formatTime, roundTo } from '../math/temperature-utils.js';

/**
 * Renders the differential equation, analytical solution, live substituted formula,
 * and dynamic conceptual explanation using KaTeX.
 */
export function initEquationPanel() {
  const odeContainer = document.getElementById('equation-ode');
  const solutionContainer = document.getElementById('equation-analytical');
  const substitutedContainer = document.getElementById('equation-substituted');
  const explanationText = document.getElementById('equation-explanation-text');
  const halfTimeEl = document.getElementById('metric-half-time');
  const timeConstantEl = document.getElementById('metric-time-constant');

  function renderMath(container, tex) {
    if (!container) return;
    katex.render(tex, container, {
      displayMode: true,
      throwOnError: false,
      strict: false
    });
  }

  // Static governing equations rendered once at initialization
  renderMath(odeContainer, String.raw`\frac{dT}{dt} = -k\,(T - T_a)`);
  renderMath(solutionContainer, String.raw`T(t) = T_a + (T_0 - T_a)\,e^{-kt}`);

  function render(snapshot) {
    const { state, summary } = snapshot;
    const t0 = roundTo(state.initialTemp, 2);
    const ta = roundTo(state.ambientTemp, 2);
    const diff = roundTo(state.initialTemp - state.ambientTemp, 2);
    const k = roundTo(state.coolingConstant, 4);
    const t = roundTo(state.elapsedTime, 2);
    const temp = roundTo(summary.temperature, 2);
    const signStr = diff >= 0 ? '+' : '-';
    const absDiff = Math.abs(diff);

    const substitutedTex = String.raw`T(${t}) = ${ta} ${signStr} ${absDiff}\,e^{-${k}\cdot ${t}} \approx ${temp}\,^\circ\mathrm{C}`;
    renderMath(substitutedContainer, substitutedTex);

    setText(halfTimeEl, formatTime(summary.halfTime, 2));
    setText(timeConstantEl, formatTime(summary.timeConstant, 2));

    if (explanationText) {
      if (summary.processType === 'equilibrium') {
        setText(
          explanationText,
          `Because T0 equals Ta (${formatTemperature(ta, 1)}), the driving temperature difference (T − Ta) is zero. Therefore dT/dt = 0 and temperature stays constant at ${formatTemperature(ta, 1)}.`
        );
      } else if (summary.processType === 'cooling') {
        setText(
          explanationText,
          `Since T0 (${formatTemperature(t0, 1)}) is warmer than ambient Ta (${formatTemperature(ta, 1)}), the rate dT/dt is negative. At t = ${formatTime(t, 1)}, the temperature is dropping at ${Math.abs(roundTo(summary.rate, 2)).toFixed(2)} °C/min and halves its remaining gap to Ta every ${formatTime(summary.halfTime, 1)}.`
        );
      } else {
        setText(
          explanationText,
          `Since T0 (${formatTemperature(t0, 1)}) is colder than ambient Ta (${formatTemperature(ta, 1)}), (T − Ta) is negative and dT/dt = −k(T − Ta) is positive. At t = ${formatTime(t, 1)}, the object is warming at +${Math.abs(roundTo(summary.rate, 2)).toFixed(2)} °C/min toward ${formatTemperature(ta, 1)}.`
        );
      }
    }
  }

  return { render };
}
