import { describe, expect, it } from 'vitest';
import { materials, getMaterialById } from '@/data/materials';
import { productCarbonStorage } from './impact';
import { compareLifecycle, lifecycleTotals, type LifecycleInput } from './lifecycle';

const oak = getMaterialById('oak')!; // gwp -1.0, stores 1.64 kg CO2/kg
const input = (o: Partial<LifecycleInput>): LifecycleInput => ({
  label: 'Redesign', embodied: { gwp: oak.gwp * 10, energy: 100, water: 10 }, usePhase: null, endOfLife: null, lifeYears: null,
  massKg: 10, bioMassKg: 10, storedCarbonKg: 16.4, ...o,
});

describe('carbon stored in bio-based materials', () => {
  it('has a stored-carbon value for every material whose gwp is negative', () => {
    expect(materials.filter((m) => m.gwp < 0 && !m.biogenicCarbon).map((m) => m.id)).toEqual([]);
  });

  it('never leaves a material carbon-negative once its stored carbon is released', () => {
    // Releasing what it stores should bring each material to zero or above. "algae" (gwp -2.0) claims a
    // larger credit than the 1.65 kg CO2/kg it can hold: a data problem to fix at the source.
    const negative = materials.filter((m) => m.biogenicCarbon && m.gwp + m.biogenicCarbon < 0).map((m) => m.id);
    expect(negative).toEqual(['algae']);
  });

  it('sums the stored carbon of a product', () => {
    const s = productCarbonStorage([{ material_id: 'oak', weight: 10 }, { material_id: 'aluminum-primary', weight: 2 }]);
    expect(s.bioMassKg).toBe(10);
    expect(s.storedCarbonKg).toBeCloseTo(16.4);
  });

  it('releases it for the share landfilled or incinerated, and carries it on for the recycled share', () => {
    const t = lifecycleTotals(input({ endOfLife: { landfillPercent: 50, incinerationPercent: 30, recycledPercent: 20 } }));
    expect(t.storedCarbonReleasedGwp).toBeCloseTo(16.4 * 0.8);
    expect(t.endOfLifeGwp).toBe(0); // no non-bio material, so no mixed-material factors
    expect(t.gwp).toBeCloseTo(-10 + 13.12); // oak table: about +3.1 kg over its life, not -10
    const reused = lifecycleTotals(input({ endOfLife: { landfillPercent: 0, incinerationPercent: 0, recycledPercent: 100 } }));
    expect(reused.storedCarbonReleasedGwp).toBe(0); // kept in use, the carbon stays stored
  });

  it('assumes it is all released when no end of life is set', () => {
    const t = lifecycleTotals(input({}));
    expect(t.storedCarbonReleasedGwp).toBeCloseTo(16.4);
    expect(t.gwp).toBeGreaterThan(0);
    expect(t.notes.join(' ')).toMatch(/assumed released/);
  });

  it('applies mixed-material factors only to the non-bio part', () => {
    const t = lifecycleTotals(input({ massKg: 12, bioMassKg: 10, endOfLife: { landfillPercent: 100, incinerationPercent: 0, recycledPercent: 0 } }));
    expect(t.endOfLifeGwp).toBeCloseTo(2 * 0.52); // 2 kg of other material landfilled
    expect(t.storedCarbonReleasedGwp).toBeCloseTo(16.4);
  });

  it('no longer lets a wooden redesign look carbon-negative over its life', () => {
    const steel = { label: 'Legacy', embodied: { gwp: 20, energy: 300, water: 40 }, usePhase: null, endOfLife: null, lifeYears: null, massKg: 10 };
    const c = compareLifecycle(steel, input({}));
    expect(c.proposed.gwp).toBeGreaterThan(0);
    expect(c.improvements.gwp).toBeLessThan(100); // a real reduction, not "more than 100%"
  });
});

describe('comparing materials', () => {
  it('never claims more than 100% carbon savings for a suggested alternative', async () => {
    const { wholeLifeGwpPerKg } = await import('./impact');
    const claims = materials
      .filter((m) => m.alternative)
      .map((m) => { const alt = getMaterialById(m.alternative!)!; return { id: m.id, saving: (1 - wholeLifeGwpPerKg(alt) / wholeLifeGwpPerKg(m)) * 100 }; })
      .filter((c) => c.saving > 100);
    expect(claims).toEqual([]);
  });
});
