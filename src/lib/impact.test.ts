import { describe, expect, it } from 'vitest';
import { getMaterialById } from '@/data/materials';
import { calculateFullImpact, fromDisplayQuantity, isPerLiter, quantityUnitLabel, sumImpacts, toDisplayQuantity, wasteApplies } from './impact';

// Reference values from the data files:
// aluminum-primary: 12.5 kg CO2e/kg, 155 MJ/kg · cnc-machining 20 MJ/kg · laser-cutting 35 MJ/kg
// injection-molding 2.5 MJ/kg (no waste factor) · grid factor 0.1 kg CO2e/MJ
// powder-coating-standard 0.35 kg CO2e/m² · waterborne-acrylic 3.3 kg CO2e per liter

describe('waste factor', () => {
  it('adds scrap to the material once, and nothing else', () => {
    const i = calculateFullImpact({ material_id: 'aluminum-primary', weight: 2, processes: [{ processId: 'cnc-machining' }], waste_factor: 50 });
    expect(i.materialGwp).toBeCloseTo(12.5 * 2 * 1.5); // 3 kg of stock: 37.5
    expect(i.processGwp).toBeCloseTo(20 * 2 * 0.1); // machining on the 2 kg part: 4
    expect(i.gwp).toBeCloseTo(41.5); // the old code gave 62.25 (waste applied twice)
    expect(i.materialEnergy).toBeCloseTo(155 * 3);
  });

  it('applies to every subtractive process, not only CNC', () => {
    expect(wasteApplies([{ processId: 'laser-cutting' }])).toBe(true);
    expect(wasteApplies([{ processId: 'water-jet-cutting' }])).toBe(true);
    const i = calculateFullImpact({ material_id: 'aluminum-primary', weight: 1, processes: [{ processId: 'laser-cutting' }], waste_factor: 20 });
    expect(i.materialGwp).toBeCloseTo(15);
    expect(i.processGwp).toBeCloseTo(3.5);
  });

  it('is ignored for processes without scrap', () => {
    const i = calculateFullImpact({ material_id: 'aluminum-primary', weight: 1, processes: [{ processId: 'injection-molding' }], waste_factor: 30 });
    expect(i.materialGwp).toBeCloseTo(12.5);
  });

  it('never scales the coating', () => {
    const i = calculateFullImpact({ material_id: 'aluminum-primary', weight: 1, processes: [{ processId: 'cnc-machining' }], waste_factor: 50, coating_id: 'powder-coating-standard', surface_area: 2 });
    expect(i.finishingGwp).toBeCloseTo(0.7);
  });

  it('gives a breakdown that adds up to the total', () => {
    const i = calculateFullImpact({ material_id: 'aluminum-primary', weight: 2, processes: [{ processId: 'cnc-machining' }], waste_factor: 50, coating_id: 'powder-coating-standard', surface_area: 1 });
    expect(i.materialGwp + i.processGwp + i.finishingGwp).toBeCloseTo(i.gwp);
    expect(i.materialEnergy + i.processEnergy + i.finishingEnergy).toBeCloseTo(i.energy);
  });
});

describe('paints are per liter', () => {
  it('multiplies the per-liter factors by liters, and uses ~1.3 kg/L only for manufacturing', () => {
    const paint = getMaterialById('waterborne-acrylic');
    expect(isPerLiter(paint)).toBe(true);
    expect(isPerLiter(getMaterialById('aluminum-primary'))).toBe(false);
    const i = calculateFullImpact({ material_id: 'waterborne-acrylic', weight: 4 });
    expect(i.gwp).toBeCloseTo(3.3 * 4);
  });
  it('is entered and shown in the volume unit', () => {
    const paint = getMaterialById('waterborne-acrylic');
    expect(quantityUnitLabel(paint, 'lbs', 'gal')).toBe('gal');
    expect(fromDisplayQuantity(1, paint, 'lbs', 'gal')).toBeCloseTo(3.7854, 3); // 1 gal stored as liters
    expect(toDisplayQuantity(3.785411784, paint, 'lbs', 'gal')).toBeCloseTo(1, 4);
    expect(fromDisplayQuantity(2, paint, 'lbs', 'L')).toBe(2);
  });
});

describe('weights entered in the unit shown', () => {
  const alu = getMaterialById('aluminum-primary');
  it('are stored in kg', () => {
    expect(fromDisplayQuantity(10, alu, 'lbs', 'L')).toBeCloseTo(4.5359, 4); // the bug stored 10 kg
    expect(fromDisplayQuantity(500, alu, 'g', 'L')).toBeCloseTo(0.5); // the bug stored 500 kg
    expect(fromDisplayQuantity(16, alu, 'oz', 'L')).toBeCloseTo(0.4536, 4);
    expect(fromDisplayQuantity(3, alu, 'kg', 'L')).toBe(3);
    expect(quantityUnitLabel(alu, 'lbs', 'L')).toBe('lbs');
  });
  it('round-trip between stored kg and the unit shown', () => {
    for (const unit of ['kg', 'g', 'lbs', 'oz'] as const) {
      expect(fromDisplayQuantity(toDisplayQuantity(2.5, alu, unit, 'L'), alu, unit, 'L')).toBeCloseTo(2.5, 9);
    }
  });
});

describe('totals', () => {
  it('sum lines, and unknown materials count as zero', () => {
    const lines = [
      { material_id: 'aluminum-primary', weight: 1 },
      { material_id: 'waterborne-acrylic', weight: 2 },
      { material_id: 'no-such-material', weight: 5 },
    ];
    expect(sumImpacts(lines).gwp).toBeCloseTo(12.5 + 6.6);
  });
});
