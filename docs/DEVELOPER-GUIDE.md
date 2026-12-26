# Developer Guide — ThermoLab

Welcome! This guide helps students and contributors set up, modify, test, and extend ThermoLab cleanly.

---

## Prerequisites

- **Node.js** 18+ (tested with Node 24)
- **npm** 9+

---

## Local Setup

```bash
git clone <your-repository-url>
cd thermolab-differential-equations
npm install
```

### Available Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Starts Vite local development server (default `http://localhost:5173`) |
| `npm run test` | Runs the complete Vitest test suite once |
| `npm run test:watch` | Runs Vitest in watch mode during development |
| `npm run build` | Creates an optimized production build inside `dist/` |
| `npm run preview` | Previews the production `dist/` bundle locally |

---

## Common Extension Recipes

### Adding a New Simulation Preset
1. Open `src/simulation/presets.js`.
2. Add an entry to `SIMULATION_PRESETS` with `id`, `name`, `badge`, `description`, `initialTemp`, `ambientTemp`, `coolingConstant`, `duration`, `elapsedTime`, and `note`.
3. Add a verification case in `tests/math/cooling-calculations.test.js`.

### Adding a Learning Challenge Question
1. Open `src/data/quiz-questions.js`.
2. Append a question object with `id`, `question`, `options` (4 strings), `correctIndex`, and a clear mathematical `explanation`.

### Adding a Real-World Application
1. Add an SVG or compressed diagram to `public/images/`.
2. Add an entry to `src/data/applications.js` including `explanation`, `mathematicalConnection`, `practicalImportance`, and `limitations`.

---

## Coding Conventions

- Keep all mathematical formulas inside `src/math/` — never compute `Math.exp` or `Math.log` inside UI components.
- Validate inputs through `src/core/validation.js` before updating state or plotting.
- Use LF (`\n`) line endings and POSIX-style relative imports (`/`).
- Never commit `.env`, `node_modules/`, or `dist/`.
- Run `npm run test` and `npm run build` before opening a pull request.
