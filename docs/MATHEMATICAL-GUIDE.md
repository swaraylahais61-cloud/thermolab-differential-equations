# Mathematical Guide — Newton's Law of Cooling

This guide walks through the differential equation, analytical derivation, worked calculations, and physical assumptions used inside **ThermoLab**.

---

## 1. Governing Differential Equation

Newton's Law of Cooling states that the instantaneous rate of change of an object's temperature $T(t)$ is proportional to the difference between its temperature and the constant ambient temperature $T_a$:

$$\frac{dT}{dt} = -k\,(T - T_a)$$

| Symbol | Meaning | Unit in ThermoLab |
| --- | --- | --- |
| $T(t)$ | Temperature of the object at time $t$ | $^\circ\mathrm{C}$ |
| $T_0$ | Initial temperature at $t = 0$ | $^\circ\mathrm{C}$ |
| $T_a$ | Constant ambient (surrounding) temperature | $^\circ\mathrm{C}$ |
| $k$ | Positive cooling (heat-transfer) constant | $\mathrm{min}^{-1}$ |
| $t$ | Elapsed time | $\mathrm{min}$ |

---

## 2. Analytical Solution by Separation of Variables

Assuming $T(t) \neq T_a$ and $k > 0$:

1. Separate the variables $T$ and $t$:
   $$\frac{1}{T - T_a}\,dT = -k\,dt$$
2. Integrate both sides:
   $$\int \frac{1}{T - T_a}\,dT = \int -k\,dt \implies \ln|T - T_a| = -kt + C$$
3. Exponentiate both sides:
   $$|T - T_a| = e^C e^{-kt} \implies T(t) - T_a = A\,e^{-kt}$$
4. Apply the initial condition $T(0) = T_0$:
   $$T_0 - T_a = A\,e^{0} \implies A = T_0 - T_a$$
5. Write the complete analytical solution:
   $$T(t) = T_a + (T_0 - T_a)\,e^{-kt}$$

---

## 3. Cooling, Warming, and Equilibrium

One single equation handles all three thermal regimes automatically:

- **Cooling ($T_0 > T_a$):** Since $(T - T_a) > 0$, $\frac{dT}{dt} < 0$, so $T(t)$ decreases monotonically toward the horizontal asymptote $T_a$.
- **Warming ($T_0 < T_a$):** Since $(T - T_a) < 0$, $\frac{dT}{dt} = -k(T - T_a) > 0$, so $T(t)$ rises monotonically toward $T_a$ (for example, an iced drink at $4^\circ\mathrm{C}$ warming in a $25^\circ\mathrm{C}$ room).
- **Equilibrium ($T_0 = T_a$):** Since $(T_0 - T_a) = 0$, $\frac{dT}{dt} = 0$ and $T(t) = T_a$ for all $t \ge 0$.

---

## 4. Worked Default Calculation

Using ThermoLab's default Coffee Cooling parameters:

- $T_0 = 90^\circ\mathrm{C}$
- $T_a = 25^\circ\mathrm{C}$
- $k = 0.05\ \mathrm{min}^{-1}$
- $t = 10\ \mathrm{min}$

Substitute into $T(t) = T_a + (T_0 - T_a)e^{-kt}$:

$$T(10) = 25 + (90 - 25)\,e^{-(0.05)(10)} = 25 + 65\,e^{-0.5}$$

Since $e^{-0.5} \approx 0.60653066$:

$$T(10) \approx 25 + 65(0.60653066) \approx 25 + 39.4245 = 64.42^\circ\mathrm{C}$$

Instantaneous cooling rate at $t = 10\ \mathrm{min}$:

$$\left.\frac{dT}{dt}\right|_{t=10} = -0.05\,(64.4245 - 25) \approx -1.97\ ^\circ\mathrm{C/min}$$

---

## 5. Characteristic Time Scales

- **Half-Difference Time ($t_{1/2}$):** Time required for the remaining gap $|T - T_a|$ to drop by half:
  $$t_{1/2} = \frac{\ln 2}{k}$$
  For $k = 0.05\ \mathrm{min}^{-1}$, $t_{1/2} \approx 13.86\ \mathrm{min}$.
- **Thermal Time Constant ($\tau$):** Time required for the gap to decay to $1/e \approx 36.79\%$:
  $$\tau = \frac{1}{k}$$
  For $k = 0.05\ \mathrm{min}^{-1}$, $\tau = 20.00\ \mathrm{min}$.

---

## 6. Estimating $k$ from Experimental Data (Inverse Problem)

Given $T_0$, $T_a$, and a measured temperature $T$ at elapsed time $t > 0$, rearrange the analytical solution:

$$\frac{T - T_a}{T_0 - T_a} = e^{-kt} \implies k = -\frac{\ln\!\left(\frac{T - T_a}{T_0 - T_a}\right)}{t}$$

### Mathematical Domain Rules Enforced by ThermoLab

1. **$t > 0$:** Avoids division by zero and unphysical negative time.
2. **$T_0 \neq T_a$:** Avoids division by zero in $(T_0 - T_a)$.
3. **$0 < \frac{T - T_a}{T_0 - T_a} < 1$:** Ensures the logarithm input is strictly positive and that $\ln(\cdot) < 0$, guaranteeing $k > 0$.

---

## 7. Physical Assumptions & Limitations

Newton's Law of Cooling is a **lumped-capacitance** approximation that holds best when:

- The **Biot number** $\mathrm{Bi} = \frac{h L_c}{\kappa} < 0.1$ (internal conduction is much faster than surface convection, so the object has a nearly uniform temperature).
- The surrounding ambient temperature $T_a$ remains constant.
- Heat transfer is dominated by linear convection rather than high-temperature radiation ($\propto T^4$), evaporation, or phase transitions (melting/freezing).
