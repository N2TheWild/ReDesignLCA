/**
 * Impact of one bill-of-materials line: material + manufacturing + finishing.
 * The single source of truth for the project BOM, the project report and the dashboard.
 *
 * Formula:
 *   I_material      = factor × quantity × (1 + W)   (scrap from subtractive processes adds material only)
 *   I_manufacturing = process energy (MJ/kg) × finished part mass × grid factor
 *   I_finishing     = coating factor (per m²) × surface area
 *   I_total         = I_material + I_manufacturing + I_finishing
 *
 * Quantities are stored in kg, except for materials whose factors are per liter (paints),
 * which are stored in liters.
 */
import { getMaterialById, type Material } from '@/data/materials';
import { calculateTotalProcessImpact, processHasWasteFactor } from '@/data/manufacturing';
import { calculateFinishingImpact } from '@/data/finishing';
import {
  convertWeightToKg,
  convertWeightValue,
  volumeConversions,
  weightConversions,
  type VolumeUnit,
  type WeightUnit,
} from '@/stores/unitStore';

/** Paint density used to turn liters into a mass for manufacturing (the coatings data assumes ~1.3 kg per liter). */
export const PAINT_KG_PER_LITER = 1.3;

export interface ImpactLine {
  material_id: string;
  weight: number; // kg, or liters for per-liter materials
  processes?: { processId: string }[] | null;
  waste_factor?: number | null; // percent of extra material, 0–100+
  surface_area?: number | null; // m²
  coating_id?: string | null;
}

export interface FullImpact {
  gwp: number;
  energy: number;
  water: number;
  toxicity: number;
  materialGwp: number;
  materialEnergy: number;
  materialWater: number;
  materialToxicity: number;
  processGwp: number;
  processEnergy: number;
  finishingGwp: number;
  finishingEnergy: number;
  finishingWater: number;
  finishingToxicity: number;
}

const ZERO: FullImpact = {
  gwp: 0, energy: 0, water: 0, toxicity: 0,
  materialGwp: 0, materialEnergy: 0, materialWater: 0, materialToxicity: 0,
  processGwp: 0, processEnergy: 0,
  finishingGwp: 0, finishingEnergy: 0, finishingWater: 0, finishingToxicity: 0,
};

/** True when a material's factors are per liter (paints and other liquid coatings). */
export const isPerLiter = (material: Material | undefined): boolean => material?.functionalUnit === 'per liter';

/** The waste factor applies when any selected process is subtractive (machining, cutting, grinding…). */
export const wasteApplies = (processes: { processId: string }[] | null | undefined): boolean =>
  (processes ?? []).some((p) => processHasWasteFactor(p.processId));

export const calculateFullImpact = (line: ImpactLine): FullImpact => {
  const material = getMaterialById(line.material_id);
  if (!material) return { ...ZERO };

  const quantity = line.weight;
  const processes = line.processes ?? [];
  const waste = wasteApplies(processes) && (line.waste_factor ?? 0) > 0 ? (line.waste_factor ?? 0) / 100 : 0;

  // Material: the stock that has to be produced, including scrap (counted once).
  const stock = quantity * (1 + waste);
  const materialGwp = material.gwp * stock;
  const materialEnergy = material.energy * stock;
  const materialWater = material.water * stock;
  const materialToxicity = material.toxicity * stock;

  // Manufacturing: per kg of finished part.
  const partMassKg = isPerLiter(material) ? quantity * PAINT_KG_PER_LITER : quantity;
  const process = calculateTotalProcessImpact(processes, partMassKg);

  // Finishing: per m² of surface, unaffected by scrap.
  const finishing = calculateFinishingImpact(line.coating_id, line.surface_area ?? 0);

  return {
    materialGwp, materialEnergy, materialWater, materialToxicity,
    processGwp: process.gwp,
    processEnergy: process.energy,
    finishingGwp: finishing.gwp,
    finishingEnergy: finishing.energy,
    finishingWater: finishing.water,
    finishingToxicity: finishing.toxicity,
    gwp: materialGwp + process.gwp + finishing.gwp,
    energy: materialEnergy + process.energy + finishing.energy,
    water: materialWater + finishing.water,
    toxicity: materialToxicity + finishing.toxicity,
  };
};

/** Sum of several lines. */
export const sumImpacts = (lines: ImpactLine[]): FullImpact =>
  lines.reduce((acc, line) => {
    const i = calculateFullImpact(line);
    (Object.keys(acc) as (keyof FullImpact)[]).forEach((k) => (acc[k] += i[k]));
    return acc;
  }, { ...ZERO });

// ───────────────────────── Quantities as the user sees them

/** The unit a material's quantity is entered and shown in: the user's weight unit, or volume unit for paints. */
export const quantityUnitLabel = (material: Material | undefined, weightUnit: WeightUnit, volumeUnit: VolumeUnit): string =>
  isPerLiter(material) ? volumeConversions[volumeUnit].shortLabel : weightConversions[weightUnit].shortLabel;

/** Stored quantity (kg or L) → the number shown to the user. */
export const toDisplayQuantity = (stored: number, material: Material | undefined, weightUnit: WeightUnit, volumeUnit: VolumeUnit): number =>
  isPerLiter(material) ? stored * volumeConversions[volumeUnit].fromL : convertWeightValue(stored, weightUnit);

/** The number the user typed (in the unit shown) → stored quantity (kg or L). */
export const fromDisplayQuantity = (shown: number, material: Material | undefined, weightUnit: WeightUnit, volumeUnit: VolumeUnit): number =>
  isPerLiter(material) ? shown / volumeConversions[volumeUnit].fromL : convertWeightToKg(shown, weightUnit);

/** Mass of the product's materials in kg (paints converted from liters at ~1.3 kg/L), for end of life. */
export const productMassKg = (lines: ImpactLine[]): number =>
  lines.reduce((sum, line) => sum + (isPerLiter(getMaterialById(line.material_id)) ? line.weight * PAINT_KG_PER_LITER : line.weight), 0);

/** Bio-based share of a product and the biogenic carbon stored in it (kg CO2), for end of life. */
export const productCarbonStorage = (lines: ImpactLine[]): { bioMassKg: number; storedCarbonKg: number } =>
  lines.reduce((acc, line) => {
    const m = getMaterialById(line.material_id);
    if (!m?.biogenicCarbon) return acc;
    const kg = isPerLiter(m) ? line.weight * PAINT_KG_PER_LITER : line.weight;
    return { bioMassKg: acc.bioMassKg + kg, storedCarbonKg: acc.storedCarbonKg + kg * m.biogenicCarbon };
  }, { bioMassKg: 0, storedCarbonKg: 0 });

/**
 * Carbon per kg over the material's whole life, with any stored biogenic carbon released at end of
 * life (the conservative case). Use when comparing materials, so stored carbon isn't read as a
 * permanent removal (no "more than 100% savings").
 */
export const wholeLifeGwpPerKg = (m: Material): number => m.gwp + (m.biogenicCarbon ?? 0);
