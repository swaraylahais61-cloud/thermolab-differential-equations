# Contributing to ThermoLab

Thank you for helping improve **ThermoLab** as an open-source differential equations learning resource!

## Ways to Contribute

- **Mathematical enhancements:** Additional analytical checks, numerical comparison methods (e.g., Euler vs. analytical), or worked classroom examples.
- **Educational content:** New presets, conceptual quiz questions, or domain-accurate real-world applications with honest limitations.
- **Accessibility & UI polish:** Keyboard navigation improvements, screen-reader refinements, or responsive fixes.
- **Bug fixes & tests:** Reproducible bug reports and Vitest regression tests.

## Pull Request Workflow

1. Fork the repository and create a descriptive feature branch (`git checkout -b feat/euler-comparison`).
2. Keep mathematical logic inside `src/math/` and independent of DOM/Chart code.
3. Add or update unit tests in `tests/` covering your changes.
4. Verify everything passes locally:
   ```bash
   npm run test
   npm run build
   ```
5. Open a Pull Request clearly describing the educational value, mathematical verification, and any UI screenshots.

## Guidelines

- Keep code readable for beginner and intermediate university students.
- Avoid introducing heavy frameworks or unnecessary dependencies.
- Follow the [Code of Conduct](./CODE_OF_CONDUCT.md).
