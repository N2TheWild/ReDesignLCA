import { describe, expect, it } from 'vitest';
import { materials } from '@/data/materials';
import { finishingCoatings } from '@/data/finishing';
import { finishToxLevel, materialToxLevel, productToxicity } from './toxicity';

describe('toxicity indicator', () => {
  it('splits the library into roughly equal thirds', () => {
    const counts = { Low: 0, Medium: 0, High: 0 };
    for (const m of materials) counts[materialToxLevel(m)!]++;
    for (const n of Object.values(counts)) expect(n).toBeGreaterThan(materials.length / 6);
  });
  it('rates the obvious cases sensibly', () => {
    const byId = (id: string) => materials.find((m) => m.id === id);
    expect(materialToxLevel(byId('platinum'))).toBe('High');
    expect(materialToxLevel(byId('gold'))).toBe('High');
    expect(['Low', 'Medium']).toContain(materialToxLevel(byId('bamboo')));
  });
  it('ranks finishes among finishes', () => {
    const levels = new Set(finishingCoatings.map((f) => finishToxLevel(f)));
    expect(levels.size).toBeGreaterThan(1);
  });
  it('weights a product by mass and lists finishes', () => {
    const gold = materials.find((m) => m.id === 'gold')!;
    const bamboo = materials.find((m) => m.id === 'bamboo')!;
    const mostlyBamboo = productToxicity([{ material_id: bamboo.id, weight: 99 }, { material_id: gold.id, weight: 1 }]);
    expect(mostlyBamboo.level).toBe(materialToxLevel(bamboo));
    expect(mostlyBamboo.highMaterials).toEqual(['Gold']);
    const withFinish = productToxicity([{ material_id: bamboo.id, weight: 1, coating_id: finishingCoatings[0].id, surface_area: 1 }]);
    expect(withFinish.finishes).toHaveLength(1);
    expect(productToxicity([]).level).toBeNull();
  });
});
