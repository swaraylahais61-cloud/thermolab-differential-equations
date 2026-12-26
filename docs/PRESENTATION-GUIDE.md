# University Presentation Guide — ThermoLab

This guide provides a practical 6–8 minute live demonstration script for university group presentations and classroom lectures.

---

## Before the Presentation

1. Deploy ThermoLab to Netlify and verify the live HTTPS URL loads on both laptop and smartphone.
2. Open the **QR Share** section on the deployed HTTPS site and download `thermolab-qr-code.png` to include on your opening or closing slide.
3. Confirm browser zoom is at `100%` and test **Presentation Mode** (`Shift + P` or the orange button in the top bar).

---

## Suggested Live Demo Flow (7 Minutes)

### Minute 0–1: Introduce the Differential Equation
- Activate **Presentation Mode** (`Shift + P`) and click **Toggle Fullscreen** so students at the back of the room can clearly read the curve and KaTeX equations.
- Point out the default Coffee Cooling scenario: $T_0 = 90^\circ\mathrm{C}$, $T_a = 25^\circ\mathrm{C}$, $k = 0.05\ \mathrm{min}^{-1}$, at $t = 10\ \mathrm{min}$ giving $T(10) \approx 64.42^\circ\mathrm{C}$.

### Minute 1–2.5: Live Simulation & Rate Intuition
- Click **Reset**, then **Start** (`2×` speed) to animate the orange cursor moving down the exponential curve.
- Ask the audience: *"Notice the instantaneous rate $dT/dt$ — why does it shrink as the coffee gets closer to $25^\circ\mathrm{C}$?"*
- Highlight that the curve approaches $T_a = 25^\circ\mathrm{C}$ asymptotically without crossing it.

### Minute 2.5–4: Warming & Scenario Comparison
- Click the **Iced Drink Warming** preset ($T_0 = 4^\circ\mathrm{C}, T_a = 25^\circ\mathrm{C}$) to show that the exact same equation produces $dT/dt > 0$ when $T_0 < T_a$.
- Switch back to **Coffee Cooling** and enable **Compare Two Scenarios (A vs B)** ($k_A = 0.05$ vs. insulated mug $k_B = 0.02$). Point out the peak temperature difference readout.

### Minute 4–5.5: Inverse Problem (Experimental Mode)
- Press `Esc` to exit Presentation Mode and scroll to **Experimental Mode**.
- Show how lab measurements $(T_0, T_a, T, t)$ solve for $k = -\ln((T - T_a)/(T_0 - T_a)) / t$.
- Briefly enter an invalid temperature (e.g., $T = 25^\circ\mathrm{C}$) to show the mathematical domain protection preventing $\ln(0)$.

### Minute 5.5–7: Applications, Challenge & QR Sharing
- Highlight one **Real-World Application** and explicitly discuss its **Model Limitations** (lecturers value honest modeling boundaries!).
- Run 1–2 quick audience votes on the **Interactive Learning Challenge**.
- Display the live **QR Code** from your deployed Netlify URL so classmates can scan and experiment immediately.
