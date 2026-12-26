/**
 * Interactive learning challenge questions testing conceptual and analytical
 * understanding of Newton's Law of Cooling.
 */

export const QUIZ_QUESTIONS = Object.freeze([
  {
    id: 'q1-proportionality',
    question:
      'According to Newton\'s Law of Cooling, dT/dt = −k(T − Ta), when does a hot cup of coffee cool the fastest?',
    options: [
      'Right at the start, when the difference (T − Ta) is largest.',
      'Halfway through, when the coffee reaches 50°C.',
      'Near the end, when the coffee is almost at room temperature.',
      'It cools at the exact same constant rate (°C/min) throughout.'
    ],
    correctIndex: 0,
    explanation:
      'Because |dT/dt| = k|T − Ta| is directly proportional to the temperature gap from ambient, cooling is steepest at t = 0 and gradually flattens out as T approaches Ta.'
  },
  {
    id: 'q2-default-calculation',
    question:
      'A cup of coffee starts at T0 = 90°C in a room at Ta = 25°C with k = 0.05 min⁻¹. What is its approximate temperature after t = 10 minutes?',
    options: ['57.50°C', '64.42°C', '72.15°C', '39.42°C'],
    correctIndex: 1,
    explanation:
      'Using T(10) = 25 + (90 − 25)·e^(−0.05 × 10) = 25 + 65·e^(−0.5) ≈ 25 + 65(0.60653) ≈ 64.42°C. Notice 39.42°C is only the remaining difference above 25°C!'
  },
  {
    id: 'q3-larger-k',
    question:
      'Two identical cups start at 90°C in a 25°C room. Cup A has k = 0.08 min⁻¹ and Cup B has k = 0.02 min⁻¹. Which statement is true?',
    options: [
      'Cup B cools faster because a smaller k means faster decay.',
      'Cup A cools faster and approaches 25°C sooner than Cup B.',
      'Cup A eventually cools to a lower final temperature than Cup B.',
      'Both cups cool at the same rate because they share T0 and Ta.'
    ],
    correctIndex: 1,
    explanation:
      'A larger positive cooling constant k produces a steeper exponential decay toward the same horizontal asymptote Ta = 25°C.'
  },
  {
    id: 'q4-warming-case',
    question:
      'An iced drink at T0 = 4°C is placed in a 25°C room (k = 0.04 min⁻¹). What is the sign of dT/dt at t = 0?',
    options: [
      'Negative, because Newton\'s Law of Cooling only allows cooling.',
      'Zero, because T0 < Ta violates the differential equation.',
      'Positive, because (T − Ta) is negative and −k(T − Ta) > 0.',
      'Undefined until the drink reaches room temperature.'
    ],
    correctIndex: 2,
    explanation:
      'At t = 0, T − Ta = 4 − 25 = −21°C. Multiplying by −k gives dT/dt = −(0.04)(−21) = +0.84 °C/min, so the drink warms toward 25°C.'
  },
  {
    id: 'q5-domain-limit',
    question:
      'In Experimental Mode, why does the formula k = −ln((T − Ta)/(T0 − Ta)) / t reject an observed temperature equal to Ta?',
    options: [
      'Because the exponential model theoretically reaches Ta only as t → ∞, and ln(0) is undefined.',
      'Because Ta must always be 0°C in Celsius calculations.',
      'Because dividing by t is impossible when T = Ta.',
      'Because k becomes 1 whenever T = Ta.'
    ],
    correctIndex: 0,
    explanation:
      'When T = Ta, the ratio (T − Ta)/(T0 − Ta) equals 0, and ln(0) is mathematically undefined (−∞). In the analytical model, T(t) approaches Ta asymptotically without reaching it in finite time.'
  }
]);
