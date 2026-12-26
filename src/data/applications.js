/**
 * Educational dataset for the four real-world thermal applications.
 * Each entry explicitly includes model limitations so students understand
 * where Newton's simplified cooling law holds and where richer physics is required.
 */

export const REAL_WORLD_APPLICATIONS = Object.freeze([
  {
    id: 'beverage-cooling',
    title: 'Beverage Cooling',
    subtitle: 'Coffee, tea, and insulated travel mugs',
    image: './images/beverage-cooling.svg',
    imageAlt: 'Scientific notebook diagram showing a hot ceramic coffee cup and an exponential cooling curve toward 25°C',
    suggestedPreset: {
      initialTemp: 90,
      ambientTemp: 25,
      coolingConstant: 0.05,
      duration: 60
    },
    explanation:
      'When freshly brewed coffee (about 90°C) sits in a room at 25°C, heat leaves rapidly at first because the temperature difference (T − Ta) is large. As the beverage approaches room temperature, heat loss slows down exponentially.',
    mathematicalConnection:
      'Vessel material, lid geometry, and surface-area-to-volume ratio are captured by the cooling constant k. A vacuum-insulated flask has a small k (~0.008–0.015 min⁻¹), whereas an open ceramic mug has a larger k (~0.04–0.06 min⁻¹).',
    practicalImportance:
      'Baristas, beverage engineers, and thermos manufacturers estimate how long drinks remain in the preferred serving window (roughly 55–70°C) and optimize cup insulation.',
    limitations:
      'Newton\'s Law assumes a constant ambient temperature and a uniform beverage temperature (lumped-capacitance model). In reality, evaporation from an open cup removes extra latent heat at high temperatures, thermal radiation scales with T⁴, and stirring changes convection.'
  },
  {
    id: 'food-processing',
    title: 'Food Processing & Refrigeration',
    subtitle: 'Blast chilling and cold-chain safety',
    image: './images/food-refrigeration.svg',
    imageAlt: 'Scientific notebook diagram showing cooked food cooling inside a 4°C chiller through the food safety danger zone',
    suggestedPreset: {
      initialTemp: 80,
      ambientTemp: 4,
      coolingConstant: 0.045,
      duration: 90
    },
    explanation:
      'Commercial kitchens and food factories rapidly chill cooked products from ~75–85°C down to 4°C to pass quickly through the bacterial growth "danger zone" (5°C to 60°C).',
    mathematicalConnection:
      'Using T(t) = Ta + (T0 − Ta)e^(−kt), food engineers estimate how strong forced-air circulation (higher k) or colder chiller settings (lower Ta) must be to hit a target core temperature within regulatory time limits.',
    practicalImportance:
      'Minimizing residence time between 60°C and 5°C prevents pathogen proliferation, extends shelf life, and informs HACCP safety schedules.',
    limitations:
      'Dense or thick food items do not cool uniformly: heat conduction from the interior to the surface creates temperature gradients (high Biot number), requiring the partial differential heat equation rather than a single lumped ODE. Freezing also introduces latent heat phase changes.'
  },
  {
    id: 'industrial-thermal',
    title: 'Industrial Thermal Processes',
    subtitle: 'Metal quenching, heat sinks, and electronics cooling',
    image: './images/industrial-thermal.svg',
    imageAlt: 'Scientific notebook diagram comparing fast water quenching (high k) against slow air cooling (low k) for an industrial metal alloy',
    suggestedPreset: {
      initialTemp: 180,
      ambientTemp: 25,
      coolingConstant: 0.08,
      duration: 60
    },
    explanation:
      'In metallurgy and electronics engineering, controlled cooling determines material hardness, residual stress, and component reliability. Quenching a heated alloy in water extracts heat much faster than cooling it in still air.',
    mathematicalConnection:
      'For small, high-conductivity metal components (Biot number Bi < 0.1), the cooling constant k = hA / (ρcV) directly connects the convective heat-transfer coefficient h, surface area A, density ρ, specific heat c, and volume V.',
    practicalImportance:
      'Engineers select quenchants (air, oil, polymer, water) and design finned heat sinks to keep cooling rates within target metallurgical or thermal-design envelopes.',
    limitations:
      'At high temperatures (>200°C), radiative heat transfer (Stefan–Boltzmann T⁴ law) and boiling-film vapor blankets during liquid quenching make k strongly temperature-dependent, so real industrial simulations use nonlinear heat-transfer models.'
  },
  {
    id: 'forensic-science',
    title: 'Forensic Science',
    subtitle: 'Post-mortem cooling (algor mortis) concepts',
    image: './images/forensic-science.svg',
    imageAlt: 'Scientific notebook diagram showing back-extrapolation from two temperature measurements T(t1) and T(t2) toward an estimated initial time',
    suggestedPreset: {
      initialTemp: 37,
      ambientTemp: 20,
      coolingConstant: 0.004,
      duration: 240
    },
    explanation:
      'Textbook differential-equations courses often introduce post-mortem cooling (algor mortis) as an inverse problem: measuring temperature at two known times to estimate k and back-calculate when cooling began from normal body temperature (~37°C).',
    mathematicalConnection:
      'Given two readings T(t1) and T(t2) in a steady environment Ta, solving for k = −ln((T2 − Ta)/(T1 − Ta)) / (t2 − t1) allows estimating elapsed time since T0 ≈ 37°C.',
    practicalImportance:
      'Illustrates how differential equations work backward in time (parameter estimation and inverse modeling) to infer unknown historical events from present measurements.',
    limitations:
      'Real forensic pathology does NOT rely on simple Newton cooling alone! Human bodies exhibit an initial post-mortem temperature plateau (sigmoidal curve, modeled by the double-exponential Henssge nomogram), and clothing, body mass, air currents, humidity, and changing ambient temperatures introduce substantial uncertainty.'
  }
]);
