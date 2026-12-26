import { describe, expect, it, vi } from 'vitest';
import { SIMULATION_STATUS } from '../../src/core/constants.js';
import { createSimulationEngine } from '../../src/simulation/simulation-engine.js';

describe('Simulation engine — controls, state transitions, and comparison mode', () => {
  it('12. transitions cleanly through IDLE -> RUNNING -> PAUSED -> RUNNING -> COMPLETED -> RESET', () => {
    const engine = createSimulationEngine({
      initialTemp: 90,
      ambientTemp: 25,
      coolingConstant: 0.05,
      duration: 20,
      elapsedTime: 0
    });

    expect(engine.getSnapshot().state.status).toBe(SIMULATION_STATUS.IDLE);

    // Stepping while idle does not advance time
    engine.step(5);
    expect(engine.getSnapshot().state.elapsedTime).toBe(0);

    // Start and step forward
    engine.start();
    expect(engine.getSnapshot().state.status).toBe(SIMULATION_STATUS.RUNNING);
    engine.step(10);
    expect(engine.getSnapshot().state.elapsedTime).toBe(10);
    expect(engine.getSnapshot().summary.temperature).toBeCloseTo(64.4245, 3);

    // Pause freezes elapsed time
    engine.pause();
    expect(engine.getSnapshot().state.status).toBe(SIMULATION_STATUS.PAUSED);
    engine.step(5);
    expect(engine.getSnapshot().state.elapsedTime).toBe(10);

    // Resume until completion
    engine.start();
    engine.step(15);
    expect(engine.getSnapshot().state.elapsedTime).toBe(20);
    expect(engine.getSnapshot().state.status).toBe(SIMULATION_STATUS.COMPLETED);

    // Starting after completion replays from t = 0
    engine.start();
    expect(engine.getSnapshot().state.elapsedTime).toBe(0);
    expect(engine.getSnapshot().state.status).toBe(SIMULATION_STATUS.RUNNING);

    // Reset stops playback and returns to t = 0
    engine.reset();
    expect(engine.getSnapshot().state.elapsedTime).toBe(0);
    expect(engine.getSnapshot().state.status).toBe(SIMULATION_STATUS.IDLE);
  });

  it('notifies subscribers and applies presets properly', () => {
    const engine = createSimulationEngine();
    const listener = vi.fn();
    const unsubscribe = engine.subscribe(listener);

    expect(listener).toHaveBeenCalledTimes(1);

    const res = engine.applyPreset('iced-drink-warming');
    expect(res.ok).toBe(true);
    expect(engine.getSnapshot().state.initialTemp).toBe(4);
    expect(engine.getSnapshot().summary.processType).toBe('warming');
    expect(listener).toHaveBeenCalledTimes(2);

    unsubscribe();
    engine.seek(25);
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it('rejects invalid parameter updates without corrupting state', () => {
    const engine = createSimulationEngine();
    const before = engine.getSnapshot().state;

    const badK = engine.updateParams({ coolingConstant: -0.1 });
    expect(badK.ok).toBe(false);
    expect(engine.getSnapshot().state.coolingConstant).toBe(before.coolingConstant);

    const badTemp = engine.updateParams({ initialTemp: -500 });
    expect(badTemp.ok).toBe(false);
    expect(engine.getSnapshot().state.initialTemp).toBe(before.initialTemp);
  });

  it('computes two-scenario comparison metrics when enabled', () => {
    const engine = createSimulationEngine({
      initialTemp: 90,
      ambientTemp: 25,
      coolingConstant: 0.05,
      duration: 60,
      elapsedTime: 10
    });

    expect(engine.getSnapshot().comparison).toBeNull();

    engine.setComparisonEnabled(true);
    engine.updateComparisonScenario({ initialTemp: 90, ambientTemp: 25, coolingConstant: 0.02 });

    const { comparison } = engine.getSnapshot();
    expect(comparison).not.toBeNull();
    // Scenario B has smaller k (0.02), so it retains more heat than Scenario A (k = 0.05)
    expect(comparison.scenarioB.summary.temperature).toBeGreaterThan(
      comparison.scenarioA.summary.temperature
    );
    expect(comparison.maxGap).toBeGreaterThan(0);
  });
});
