# Changelog

All notable changes to **ThermoLab** are documented in this file.

## [1.0.0] - 2026-12-27

### Added
- Pure, UI-independent mathematical engine for Newton's Law of Cooling (`dT/dt = -k(T - Ta)` and `T(t) = Ta + (T0 - Ta)e^(-kt)`) supporting both cooling and warming regimes.
- Deterministic simulation engine with Start, Pause, Reset, time scrubbing, playback speeds (`1x`, `2x`, `5x`), three classroom presets, and two-scenario comparison mode.
- Responsive scientific-notebook UI with Chart.js temperature-vs-time plotting and live KaTeX mathematical notation.
- Four illustrated real-world applications with explicit model limitations (Beverage Cooling, Food Processing & Refrigeration, Industrial Thermal Processes, Forensic Science).
- Experimental Mode for estimating cooling constant `k` with full logarithm and division-by-zero domain validation.
- Interactive 5-question learning challenge with immediate feedback, explanations, scoring, and reset.
- Classroom Presentation Mode (`Shift+P` / `Esc`) with larger typography, expanded graph, and Fullscreen support.
- Real QR code sharing (`qrcode`) enforcing public HTTPS URLs, rejecting localhost/development links, supporting PNG download and clipboard copy.
- Automated Vitest test suite covering analytical calculations, presets, validation, experimental estimation, and simulation state transitions.
- Netlify deployment configuration (`netlify.toml`) and full educational documentation suite.
