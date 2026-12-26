# ThermoLab — Differential Equations Simulator

> **Learn. Simulate. Understand.**  
> An open-source interactive educational web application for exploring **Differential Equations** through **Newton's Law of Cooling**.

---

## Live Demonstration

- **Live URL (GitHub Pages):** [https://swaraylahais61-cloud.github.io/thermolab-differential-equations/](https://swaraylahais61-cloud.github.io/thermolab-differential-equations/)
- **Repository:** [thermolab-differential-equations](https://github.com/swaraylahais61-cloud/thermolab-differential-equations)

---

## Screenshots

### Desktop Simulator Dashboard
![ThermoLab Desktop Simulator](screenshots/desktop/simulator-desktop.png)

### Mobile Responsive Interface
![ThermoLab Mobile Simulator](screenshots/mobile/simulator-mobile.png)

---

## Classroom QR Code Sharing

ThermoLab includes a built-in **QR Share** module powered by the [`qrcode`](https://www.npmjs.com/package/qrcode) library:

- Generates a **real scannable QR code** exclusively from a verified public `https://` deployment URL (such as your Netlify production site).
- Strictly rejects `localhost`, `127.0.0.1`, private LAN IPs, and insecure `http://` links so broken development QR codes are never projected in a classroom.
- Allows lecturers to **download the QR code as PNG** for presentation slides and **copy the public URL** (optionally embedding the active simulation parameters `T0`, `Ta`, `k`, `duration`, `t`).

> Open [https://swaraylahais61-cloud.github.io/thermolab-differential-equations/](https://swaraylahais61-cloud.github.io/thermolab-differential-equations/) directly (or configure `VITE_PUBLIC_APP_URL`) to activate live QR code generation automatically.

---

## Project Objectives

1. Translate first-order ordinary differential equations (ODEs) from static textbook formulas into live, visual, hands-on experiments.
2. Separate mathematical computation cleanly from user-interface rendering so students can study, verify, and test the mathematical engine independently.
3. Provide a classroom-ready interactive demo tool for university lectures and group presentations, while serving as a clean open-source template that future students can fork and extend.

## Learning Objectives

After using ThermoLab, students should be able to:

- Explain the physical meaning of $\frac{dT}{dt} = -k(T - T_a)$ and why the rate of change shrinks exponentially as $T$ approaches $T_a$.
- Solve Newton's Law of Cooling analytically to obtain $T(t) = T_a + (T_0 - T_a)e^{-kt}$.
- Show how the exact same ODE models both **cooling** ($T_0 > T_a$) and **warming** ($T_0 < T_a$).
- Interpret the cooling constant $k$, half-difference time $t_{1/2} = \frac{\ln 2}{k}$, and thermal time constant $\tau = \frac{1}{k}$.
- Estimate an unknown cooling constant $k$ from experimental thermometer measurements while respecting mathematical domain boundaries.
- Identify real-world physical limitations (evaporation, radiation, Biot number gradients, phase change) where the simplified single-exponential model no longer suffices.

---

## Mathematical Background

### Newton's Law of Cooling

Newton's Law of Cooling models how the temperature of an object changes over time when placed in an environment with constant ambient temperature $T_a$:

$$\frac{dT}{dt} = -k\,(T - T_a)$$

Solving by separation of variables with initial condition $T(0) = T_0$ produces the analytical solution:

$$T(t) = T_a + (T_0 - T_a)\,e^{-kt}$$

### Explanation of Variables

| Variable | Description | Consistent Unit |
| --- | --- | --- |
| $T(t)$ | Temperature of the object at elapsed time $t$ | Degrees Celsius ($^\circ\mathrm{C}$) |
| $T_0$ | Initial temperature of the object at $t = 0$ | Degrees Celsius ($^\circ\mathrm{C}$) |
| $T_a$ | Constant ambient (surrounding) temperature | Degrees Celsius ($^\circ\mathrm{C}$) |
| $k$ | Positive cooling (heat-transfer) constant ($k > 0$) | Inverse minutes ($\mathrm{min}^{-1}$) |
| $t$ | Elapsed time since initial measurement ($t \ge 0$) | Minutes ($\mathrm{min}$) |

### Worked Default Calculation

Given ThermoLab's default **Coffee Cooling** example:

- Initial temperature: $T_0 = 90^\circ\mathrm{C}$
- Ambient temperature: $T_a = 25^\circ\mathrm{C}$
- Cooling constant: $k = 0.05\ \mathrm{min}^{-1}$
- Elapsed time: $t = 10\ \mathrm{min}$

Compute $T(10)$:

$$T(10) = 25 + (90 - 25)\,e^{-(0.05)(10)} = 25 + 65\,e^{-0.5}$$

$$e^{-0.5} \approx 0.60653066 \implies T(10) \approx 25 + 39.4245 = 64.42^\circ\mathrm{C}$$

Instantaneous cooling rate at $t = 10\ \mathrm{min}$:

$$\left.\frac{dT}{dt}\right|_{t=10} = -0.05\,(64.4245 - 25) \approx -1.97\ ^\circ\mathrm{C/min}$$

For the full step-by-step derivation, see [docs/MATHEMATICAL-GUIDE.md](docs/MATHEMATICAL-GUIDE.md).

---

## Main Features

- **Interactive Thermal Simulator:** Real-time controls for $T_0$, $T_a$, $k$, duration, playback speed (`1×`, `2×`, `5×`), time scrubbing, Start/Pause/Reset, live KPI readouts, Chart.js curve, and live KaTeX equations.
- **Cooling & Warming Support:** Works seamlessly whether $T_0 > T_a$ (cooling), $T_0 < T_a$ (warming), or $T_0 = T_a$ (equilibrium).
- **Three Classroom Presets:** *Coffee Cooling*, *Hot Tea in Cool Room*, and *Iced Drink Warming*.
- **Two-Scenario Comparison Mode:** Overlay Scenario A and Scenario B curves simultaneously with live temperature-gap statistics.
- **Real-World Applications:** Four illustrated case studies (*Beverage Cooling*, *Food Processing & Refrigeration*, *Industrial Thermal Processes*, and *Forensic Science*) with explicit model limitations and one-click simulator loading.
- **Experimental Mode:** Estimate $k = -\ln((T - T_a)/(T_0 - T_a))/t$ with full validation against division by zero and invalid logarithm arguments.
- **Interactive Learning Challenge:** Five multiple-choice questions with immediate explanations, score tracking, and reset.
- **Classroom Presentation Mode:** High-visibility layout (`Shift + P` / `Esc`) with larger typography, expanded graph, visible equations, and Fullscreen toggle.
- **Verified QR Code Sharing:** Real QR matrix generation (`qrcode`), PNG export, and clipboard copy restricted to public HTTPS URLs.

---

## Technology Stack

- **Build Tool:** Vite (ES Modules, static site output)
- **Language:** Vanilla JavaScript (ES2022+), HTML5, CSS3
- **Charting:** Chart.js
- **Math Typesetting:** KaTeX (bundled locally for fast offline rendering)
- **QR Code Generation:** `qrcode`
- **Automated Testing:** Vitest
- **Hosting:** Netlify (static deployment with `netlify.toml`)

---

## Project Structure

```text
thermolab-differential-equations/
├── public/
│   ├── favicon.svg
│   ├── site.webmanifest
│   ├── icons/
│   │   ├── icon-192.svg
│   │   └── icon-512.svg
│   └── images/
│       ├── beverage-cooling.svg
│       ├── food-refrigeration.svg
│       ├── forensic-science.svg
│       └── industrial-thermal.svg
├── src/
│   ├── core/
│   │   ├── constants.js
│   │   ├── dom.js
│   │   └── validation.js
│   ├── math/
│   │   ├── cooling-calculations.js
│   │   ├── newtons-cooling.js
│   │   └── temperature-utils.js
│   ├── simulation/
│   │   ├── comparison.js
│   │   ├── presets.js
│   │   ├── simulation-engine.js
│   │   └── simulation-state.js
│   ├── components/
│   │   ├── chart.js
│   │   ├── equation-panel.js
│   │   ├── navigation.js
│   │   ├── temperature-controls.js
│   │   └── temperature-display.js
│   ├── features/
│   │   ├── experiment/experiment.js
│   │   ├── presentation-mode/presentation-mode.js
│   │   ├── quiz/quiz.js
│   │   ├── real-world-applications/applications.js
│   │   └── sharing/
│   │       ├── qr-code.js
│   │       └── share-link.js
│   ├── data/
│   │   ├── applications.js
│   │   └── quiz-questions.js
│   ├── styles/
│   │   ├── components.css
│   │   ├── layout.css
│   │   ├── main.css
│   │   ├── responsive.css
│   │   └── variables.css
│   └── main.js
├── tests/
│   ├── features/experiment.test.js
│   ├── math/cooling-calculations.test.js
│   ├── math/newtons-cooling.test.js
│   └── simulation/simulation-engine.test.js
├── docs/
│   ├── DEVELOPER-GUIDE.md
│   ├── MATHEMATICAL-GUIDE.md
│   ├── PRESENTATION-GUIDE.md
│   ├── PROJECT-ARCHITECTURE.md
│   └── REAL-WORLD-APPLICATIONS.md
├── screenshots/
│   ├── desktop/
│   └── mobile/
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── vitest.config.js
├── netlify.toml
├── .env.example
├── .gitignore
├── CHANGELOG.md
├── CITATION.cff
├── CODE_OF_CONDUCT.md
├── CONTRIBUTING.md
├── LICENSE
└── README.md
```

---

## Installation & Local Development

### Prerequisites
- Node.js 18+ and npm 9+

### Setup & Run

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

### Build Production Bundle

```bash
npm run build
npm run preview
```

---

## Automated Testing

ThermoLab tests the mathematical engine, presets, validation logic, experimental inverse solver, URL validator, and simulation state transitions independently of the browser UI using **Vitest**:

```bash
npm run test
```

To run tests continuously while editing code:

```bash
npm run test:watch
```

---

## Deployment (GitHub Pages & Netlify)

### GitHub Pages (Automated via GitHub Actions)

ThermoLab includes [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml), which automatically runs tests, builds the Vite bundle for `/thermolab-differential-equations/`, and deploys `dist/` on every push to `main`:

1. Open your GitHub repository **Settings → Pages**.
2. Under **Build and deployment → Source**, select **GitHub Actions**.
3. Push to `main` (or run the workflow manually in the **Actions** tab).
4. Visit `https://swaraylahais61-cloud.github.io/thermolab-differential-equations/`.

### Netlify Deployment

ThermoLab includes a ready-to-use [`netlify.toml`](netlify.toml) configuration:

- **Build command:** `npm run build`
- **Publish directory:** `dist`
- **SPA / refresh redirect:** `/* -> /index.html (200)`

### Steps to Deploy

1. Push the `thermolab-differential-equations` folder to a public GitHub repository.
2. In Netlify, select **Add new site -> Import an existing project** and connect the repository.
3. Confirm the build command (`npm run build`) and publish directory (`dist`) are auto-detected from `netlify.toml`.
4. *(Optional)* Add `VITE_PUBLIC_APP_URL=https://your-site.netlify.app` under **Site configuration -> Environment variables**.
5. Deploy the site, verify page refresh works, open **QR Share** on the live HTTPS URL, and update the live URL placeholder in this README.

---

## Educational Documentation

- [Mathematical Guide](docs/MATHEMATICAL-GUIDE.md)
- [Project Architecture](docs/PROJECT-ARCHITECTURE.md)
- [Developer Guide](docs/DEVELOPER-GUIDE.md)
- [Real-World Applications & Model Limitations](docs/REAL-WORLD-APPLICATIONS.md)
- [University Presentation Guide](docs/PRESENTATION-GUIDE.md)

---

## Contributing

Contributions from students, educators, and developers are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) and our [Code of Conduct](CODE_OF_CONDUCT.md) before opening a pull request.

## License

Released under the [MIT License](LICENSE).

## References

1. Boyce, W. E., DiPrima, R. C., & Meade, D. B. *Elementary Differential Equations and Boundary Value Problems*. Wiley.
2. Zill, D. G. *A First Course in Differential Equations with Modeling Applications*. Cengage Learning.
3. Incropera, F. P., DeWitt, D. P., Bergman, T. L., & Lavine, A. S. *Fundamentals of Heat and Mass Transfer*. Wiley (lumped-capacitance & Biot number criteria).
4. Henssge, C., & Madea, B. (2004). *Estimation of the time since death in the early post-mortem period*. Forensic Science International.
