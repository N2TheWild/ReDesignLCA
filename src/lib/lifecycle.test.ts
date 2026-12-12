import { describe, expect, it } from 'vitest';
import { calculateUsePhaseImpact, calculateEndOfLifeImpact, compareLifecycle, lifecycleTotals, type LifecycleInput } from './lifecycle';

// World average grid: 436 g/kWh. Default end-of-life factors (mixed materials):
// landfill 0.52, incineration 1.89, recycling credit 1.45 kg CO2e/kg.
const base = (o: Partial<LifecycleInput>): LifecycleInput => ({
  label: 'Legacy', embodied: { gwp: 100, energy: 1000, water: 50 }, usePhase: null, endOfLife: null, lifeYears: null, massKg: 10, ...o,
});
const use = { powerWatts: 100, hoursPerDay: 10, gridIntensityId: 'world-avg' };
const eol = { landfillPercent: 50, incinerationPercent: 30, recycledPercent: 20 };

describe('use phase', () => {
  it('counts electricity over the life, with grid losses', () => {
    const u = calculateUsePhaseImpact(use, 5); // 0.1 kW × 10 h × 365 × 5 × 1.05
    expect(u.energyKwh).toBeCloseTo(1916.25);
    expect(u.carbonKg).toBeCloseTo(1916.25 * 0.436);
  });
  it('is added to carbon and energy (in MJ)', () => {
    const t = lifecycleTotals(base({ usePhase: use, lifeYears: 5 }));
    expect(t.usePhaseGwp).toBeCloseTo(835.485, 2);
    expect(t.gwp).toBeCloseTo(100 + 835.485, 2);
    expect(t.energy).toBeCloseTo(1000 + 1916.25 * 3.6);
    expect(t.water).toBe(50);
  });
  it('is left out, with a note, when there is no life expectancy', () => {
    const t = lifecycleTotals(base({ usePhase: use }));
    expect(t.usePhaseGwp).toBe(0);
    expect(t.notes.join(' ')).toMatch(/no life expectancy/);
  });
});

describe('end of life', () => {
  it('adds disposal and subtracts recycling credits for the product mass', () => {
    expect(calculateEndOfLifeImpact(eol, 10)).toBeCloseTo(0.5 * 0.52 * 10 + 0.3 * 1.89 * 10 - 0.2 * 1.45 * 10); // 5.37
    const t = lifecycleTotals(base({ endOfLife: eol }));
    expect(t.endOfLifeGwp).toBeCloseTo(5.37);
    expect(t.gwp).toBeCloseTo(105.37);
  });
  it('can be a net credit', () => {
    expect(calculateEndOfLifeImpact({ landfillPercent: 0, incinerationPercent: 0, recycledPercent: 100 }, 10)).toBeCloseTo(-14.5);
  });
  it('is noted when not set', () => {
    expect(lifecycleTotals(base({})).notes.join(' ')).toMatch(/end of life not set/);
  });
});

describe('Proof of Improvement', () => {
  it('compares per year of service when both lifespans are known', () => {
    const c = compareLifecycle(base({ lifeYears: 5, endOfLife: eol }), base({ label: 'Redesign', lifeYears: 10, endOfLife: eol }));
    expect(c.basis).toBe('per-year');
    // Same product, twice the life: half the impact per year.
    expect(c.improvements.gwp).toBeCloseTo(50);
    expect(c.improvements.water).toBeCloseTo(50);
  });
  it('catches a redesign that saves material but uses more electricity', () => {
    const legacy = base({ embodied: { gwp: 100, energy: 1000, water: 50 }, usePhase: { ...use, powerWatts: 50 }, lifeYears: 5, endOfLife: eol });
    const redesign = base({ label: 'Redesign', embodied: { gwp: 60, energy: 600, water: 30 }, usePhase: { ...use, powerWatts: 100 }, lifeYears: 5, endOfLife: eol });
    const c = compareLifecycle(legacy, redesign);
    expect(c.improvements.gwp).toBeLessThan(0); // materials-only would have said 40% better
    expect(c.legacy.usePhaseGwp).toBeLessThan(c.proposed.usePhaseGwp);
  });
  it('falls back to whole-life totals and says so', () => {
    const c = compareLifecycle(base({ endOfLife: eol }), base({ label: 'Redesign', endOfLife: eol, embodied: { gwp: 80, energy: 800, water: 40 } }));
    expect(c.basis).toBe('lifetime');
    expect(c.improvements.gwp).toBeCloseTo(((105.37 - 85.37) / 105.37) * 100);
    expect(c.notes.join(' ')).toMatch(/Whole-life totals/);
  });
});
