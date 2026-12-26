import { generateCoolingSeries, getThermalSummary } from '../math/cooling-calculations.js';

/**
 * Computes side-by-side analytical curves and comparison statistics for two scenarios.
 */
export function compareScenarios(scenarioA, scenarioB, duration, currentTime, steps = 120) {
  const seriesA = generateCoolingSeries({
    initialTemp: scenarioA.initialTemp,
    ambientTemp: scenarioA.ambientTemp,
    coolingConstant: scenarioA.coolingConstant,
    duration,
    steps
  });

  const seriesB = generateCoolingSeries({
    initialTemp: scenarioB.initialTemp,
    ambientTemp: scenarioB.ambientTemp,
    coolingConstant: scenarioB.coolingConstant,
    duration,
    steps
  });

  const summaryA = getThermalSummary({
    initialTemp: scenarioA.initialTemp,
    ambientTemp: scenarioA.ambientTemp,
    coolingConstant: scenarioA.coolingConstant,
    time: currentTime
  });

  const summaryB = getThermalSummary({
    initialTemp: scenarioB.initialTemp,
    ambientTemp: scenarioB.ambientTemp,
    coolingConstant: scenarioB.coolingConstant,
    time: currentTime
  });

  let maxGap = 0;
  let timeOfMaxGap = 0;

  for (let i = 0; i < seriesA.length; i += 1) {
    const gap = Math.abs(seriesA[i].temperature - seriesB[i].temperature);
    if (gap > maxGap) {
      maxGap = gap;
      timeOfMaxGap = seriesA[i].time;
    }
  }

  return {
    scenarioA: { ...scenarioA, summary: summaryA, series: seriesA },
    scenarioB: { ...scenarioB, summary: summaryB, series: seriesB },
    currentDifference: summaryA.temperature - summaryB.temperature,
    absoluteCurrentDifference: Math.abs(summaryA.temperature - summaryB.temperature),
    maxGap,
    timeOfMaxGap
  };
}
