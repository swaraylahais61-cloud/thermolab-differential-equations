import './styles/main.css';

import { initTemperatureChart } from './components/chart.js';
import { initEquationPanel } from './components/equation-panel.js';
import { initNavigation } from './components/navigation.js';
import { initTemperatureControls } from './components/temperature-controls.js';
import { initTemperatureDisplay } from './components/temperature-display.js';
import { LIMITS, SIMULATION_STATUS } from './core/constants.js';
import { initExperimentalMode } from './features/experiment/experiment.js';
import { initPresentationMode } from './features/presentation-mode/presentation-mode.js';
import { initQuiz } from './features/quiz/quiz.js';
import { initApplicationsSection } from './features/real-world-applications/applications.js';
import { initQrSharing } from './features/sharing/qr-code.js';
import { parseSimulationParamsFromUrl } from './features/sharing/share-link.js';
import { createSimulationEngine } from './simulation/simulation-engine.js';

/**
 * ThermoLab application entry point.
 * Connects the UI-independent simulation engine to visual components,
 * animation loop, and educational modules.
 */
function bootstrapThermoLab() {
  const urlParams = parseSimulationParamsFromUrl(window.location.search);
  const engine = createSimulationEngine(urlParams || {});

  initNavigation();

  const controls = initTemperatureControls(engine);
  const display = initTemperatureDisplay();
  const equationPanel = initEquationPanel();
  const chart = initTemperatureChart('temperature-chart');

  initApplicationsSection(engine);
  initExperimentalMode(engine);
  initQuiz();
  const qrSharing = initQrSharing(engine);
  initPresentationMode(chart);

  // Subscribe all reactive simulator panels to engine state changes
  engine.subscribe((snapshot) => {
    controls.render(snapshot);
    display.render(snapshot);
    equationPanel.render(snapshot);
    chart.render(snapshot);
    qrSharing.refresh();
  });

  // Smooth requestAnimationFrame driver decoupled from mathematical logic
  let lastFrameTimestamp = null;

  function tick(timestamp) {
    const { state } = engine.getSnapshot();
    if (state.status === SIMULATION_STATUS.RUNNING) {
      if (lastFrameTimestamp !== null) {
        const deltaSeconds = Math.min(0.1, (timestamp - lastFrameTimestamp) / 1000);
        const deltaMinutes = deltaSeconds * LIMITS.BASE_SIM_MINUTES_PER_SECOND;
        engine.step(deltaMinutes);
      }
      lastFrameTimestamp = timestamp;
    } else {
      lastFrameTimestamp = null;
    }

    window.requestAnimationFrame(tick);
  }

  window.requestAnimationFrame(tick);
}

bootstrapThermoLab();
