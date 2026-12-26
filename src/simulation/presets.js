/**
 * Classroom-ready example presets illustrating both cooling and warming scenarios.
 */

export const SIMULATION_PRESETS = Object.freeze([
  {
    id: 'coffee-cooling',
    name: 'Coffee Cooling',
    badge: 'Cooling · Default',
    description: 'Freshly brewed coffee cooling in a typical room.',
    initialTemp: 90,
    ambientTemp: 25,
    coolingConstant: 0.05,
    duration: 60,
    elapsedTime: 10,
    note: 'At t = 10 min, T(10) = 25 + 65·e^(-0.5) ≈ 64.42°C.'
  },
  {
    id: 'hot-tea',
    name: 'Hot Tea in Cool Room',
    badge: 'Cooling · Slower k',
    description: 'Steeped tea in a taller porcelain mug inside a cool 18°C room.',
    initialTemp: 95,
    ambientTemp: 18,
    coolingConstant: 0.035,
    duration: 60,
    elapsedTime: 10,
    note: 'A smaller k (0.035 min⁻¹) retains heat longer, giving a half-difference time of ~19.8 min.'
  },
  {
    id: 'iced-drink-warming',
    name: 'Iced Drink Warming',
    badge: 'Warming · T0 < Ta',
    description: 'Chilled beverage warming toward room temperature (25°C).',
    initialTemp: 4,
    ambientTemp: 25,
    coolingConstant: 0.04,
    duration: 60,
    elapsedTime: 10,
    note: 'Because T0 - Ta < 0, dT/dt > 0 and temperature rises asymptotically toward 25°C.'
  }
]);

export function getPresetById(id) {
  return SIMULATION_PRESETS.find((preset) => preset.id === id) || null;
}
