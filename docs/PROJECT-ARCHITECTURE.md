# Project Architecture — ThermoLab

ThermoLab is structured so that **mathematics**, **simulation state**, **UI presentation**, and **educational features** live in distinct, beginner-friendly ES modules.

---

## High-Level Data Flow

```mermaid
flowchart LR
  UI["UI Controls & Features"] --> Engine["simulation-engine.js"]
  Engine --> Math["math/newtons-cooling.js & cooling-calculations.js"]
  Math --> Engine
  Engine --> Display["temperature-display.js"]
  Engine --> Chart["chart.js (Chart.js)"]
  Engine --> Eq["equation-panel.js (KaTeX)"]
  Engine --> QR["sharing/qr-code.js"]
```

---

## Layer Responsibilities

### 1. `src/core/` — Shared Constants, Validation, and DOM Helpers
- `constants.js`: Units, physical limits (`ABSOLUTE_ZERO_C`), default parameters, and simulation statuses.
- `validation.js`: Pure validation functions for temperatures, cooling constants, experimental logarithm domains, and public HTTPS sharing URLs.
- `dom.js`: Lightweight DOM helpers and screen-reader status announcements.

### 2. `src/math/` — Pure Mathematical Engine (Zero UI Dependencies)
- `newtons-cooling.js`: Core analytical functions (`calculateTemperature`, `calculateCoolingRate`, `estimateCoolingConstant`, `calculateTimeToTarget`).
- `cooling-calculations.js`: Series generation, half-difference time, time constant, progress toward ambient, and thermal classification.
- `temperature-utils.js`: Formatting and unit conversions (`°C`, `°F`, `K`).

Because this layer has no dependency on `window`, `document`, or Chart.js, Vitest executes every mathematical verification directly in Node.

### 3. `src/simulation/` — Deterministic State & Playback Engine
- `simulation-state.js`: Initial state factory and safe state cloning.
- `simulation-engine.js`: Pub/sub controller exposing `start`, `pause`, `reset`, `step`, `seek`, `updateParams`, `applyPreset`, and two-scenario comparison controls.
- `presets.js`: Classroom presets (Coffee Cooling, Hot Tea in Cool Room, Iced Drink Warming).
- `comparison.js`: Side-by-side analytical comparison metrics for Scenario A vs. Scenario B.

### 4. `src/components/` — Presentation Components
- `navigation.js`: Section navigation, mobile menu toggle, and active-section tracking.
- `temperature-controls.js`: Paired sliders + number inputs, playback buttons, preset selector, and comparison controls.
- `temperature-display.js`: Tabular-numeric KPI cards and progress bar.
- `equation-panel.js`: Live KaTeX rendering and dynamic conceptual explanations.
- `chart.js`: Responsive Chart.js curve, ambient asymptote, current time cursor, and comparison curve.

### 5. `src/features/` — Educational Modules
- `real-world-applications/applications.js`: Four domain case studies with scientific diagrams and explicit model limitations.
- `experiment/experiment.js`: Inverse cooling-constant calculator with domain protection and one-click "Apply to Simulator".
- `quiz/quiz.js`: Five-question multiple-choice challenge with immediate explanations and score tracking.
- `presentation-mode/presentation-mode.js`: High-visibility classroom view (`Shift+P` / `Esc`) and fullscreen support.
- `sharing/share-link.js` & `sharing/qr-code.js`: Verified public HTTPS URL resolver, parameter serialization, real `qrcode` rendering, PNG export, and clipboard copy.

### 6. `src/styles/` — Scientific Notebook Design System
- `variables.css`: Semantic color, typography, spacing, and border tokens.
- `layout.css`: Graph-paper canvas, sticky navy header, responsive dashboard grids, and presentation-mode overrides.
- `components.css`: Cards, controls, equations, quiz states, and alerts.
- `responsive.css`: Breakpoint adaptations down to 320px viewports.

---

## Why Vanilla JavaScript + Vite?

- **Low barrier for students:** Any student familiar with introductory web development can read `src/math/newtons-cooling.js` directly without learning a framework compiler or state library.
- **Zero backend required:** Deploys as pure static HTML/CSS/JS on Netlify.
- **Fast local iteration and testing:** Vite provides instant ES-module hot reloading, and Vitest shares the same configuration for fast unit tests.
