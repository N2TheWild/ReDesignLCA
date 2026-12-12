/**
 * Whole-lifecycle comparison for the Proof of Improvement:
 *   embodied (materials, manufacturing, finishing, subassemblies) + use phase + end of life.
 *
 * Functional unit: when both designs have a life expectancy, impacts are compared per year of
 * service, so a longer-lasting product isn't penalised for using energy over more years.
 * Otherwise whole-life totals are compared.
 */
import { getGridRegionById } from '@/data/gridIntensity';
import { calculateEOLCarbon, defaultEOLFactors } from '@/data/endOfLife';
import type { EndOfLifeConfig, UsePhaseConfig } from '@/hooks/useProjects';

/** Transmission and distribution losses added to use-phase electricity. */
export const GRID_LOSSES = 0.05;
const WORLD_AVERAGE_G_PER_KWH = 436;
const MJ_PER_KWH = 3.6;

/** Use-phase electricity over the product's life: E = kW × h/day × 365 × years × (1 + losses); C = E × grid intensity. */
export const calculateUsePhaseImpact = (config: UsePhaseConfig, lifeYears: number): { energyKwh: number; carbonKg: number } => {
  const intensity = getGridRegionById(config.gridIntensityId)?.intensity ?? WORLD_AVERAGE_G_PER_KWH;
  const energyKwh = (config.powerWatts / 1000) * config.hoursPerDay * 365 * lifeYears * (1 + GRID_LOSSES);
  return { energyKwh, carbonKg: (energyKwh * intensity) / 1000 };
};

/** End-of-life carbon for a product mass (negative when recycling credits exceed disposal emissions). */
export const calculateEndOfLifeImpact = (config: EndOfLifeConfig, massKg: number): number =>
  calculateEOLCarbon(config.landfillPercent, config.incinerationPercent, config.recycledPercent, massKg, defaultEOLFactors);

export interface LifecycleInput {
  label: string; // "Legacy" or "Redesign", for notes
  embodied: { gwp: number; energy: number; water: number };
  usePhase: UsePhaseConfig | null | undefined;
  endOfLife: EndOfLifeConfig | null | undefined;
  lifeYears: number | null | undefined;
  massKg: number; // weighed material in the product, for end of life
}

export interface LifecycleTotals {
  embodiedGwp: number;
  usePhaseGwp: number;
  endOfLifeGwp: number;
  gwp: number;
  embodiedEnergy: number;
  usePhaseEnergy: number; // MJ
  energy: number;
  water: number;
  lifeYears: number | null;
  notes: string[];
}

export const lifecycleTotals = (x: LifecycleInput): LifecycleTotals => {
  const notes: string[] = [];
  const life = x.lifeYears && x.lifeYears > 0 ? x.lifeYears : null;
  let usePhaseGwp = 0, usePhaseEnergy = 0, endOfLifeGwp = 0;

  if (x.usePhase && x.usePhase.powerWatts > 0 && x.usePhase.hoursPerDay > 0) {
    if (life) {
      const u = calculateUsePhaseImpact(x.usePhase, life);
      usePhaseGwp = u.carbonKg;
      usePhaseEnergy = u.energyKwh * MJ_PER_KWH;
    } else {
      notes.push(`${x.label}: use phase not counted, because the product has no life expectancy.`);
    }
  }
  if (x.endOfLife) {
    if (x.massKg > 0) endOfLifeGwp = calculateEndOfLifeImpact(x.endOfLife, x.massKg);
  } else {
    notes.push(`${x.label}: end of life not set, so it isn't counted.`);
  }

  return {
    embodiedGwp: x.embodied.gwp,
    usePhaseGwp,
    endOfLifeGwp,
    gwp: x.embodied.gwp + usePhaseGwp + endOfLifeGwp,
    embodiedEnergy: x.embodied.energy,
    usePhaseEnergy,
    energy: x.embodied.energy + usePhaseEnergy,
    water: x.embodied.water,
    lifeYears: life,
    notes,
  };
};

const change = (legacy: number, proposed: number) => (legacy === 0 ? 0 : ((legacy - proposed) / Math.abs(legacy)) * 100);

export interface LifecycleComparison {
  basis: 'per-year' | 'lifetime';
  legacy: LifecycleTotals;
  proposed: LifecycleTotals;
  /** Values on the comparison basis (per year of service, or whole life). */
  compared: { legacy: { gwp: number; energy: number; water: number }; proposed: { gwp: number; energy: number; water: number } };
  improvements: { gwp: number; energy: number; water: number };
  overall: number;
  notes: string[];
}

export const compareLifecycle = (legacyIn: LifecycleInput, proposedIn: LifecycleInput): LifecycleComparison => {
  const legacy = lifecycleTotals(legacyIn);
  const proposed = lifecycleTotals(proposedIn);
  const perYear = legacy.lifeYears !== null && proposed.lifeYears !== null;
  const scale = (t: LifecycleTotals) => {
    const d = perYear ? t.lifeYears! : 1;
    return { gwp: t.gwp / d, energy: t.energy / d, water: t.water / d };
  };
  const compared = { legacy: scale(legacy), proposed: scale(proposed) };
  const improvements = {
    gwp: change(compared.legacy.gwp, compared.proposed.gwp),
    energy: change(compared.legacy.energy, compared.proposed.energy),
    water: change(compared.legacy.water, compared.proposed.water),
  };
  const notes = [...legacy.notes, ...proposed.notes];
  if (!perYear) notes.push('Whole-life totals are compared. Set a life expectancy for both designs to compare per year of service.');
  return { basis: perYear ? 'per-year' : 'lifetime', legacy, proposed, compared, improvements, overall: (improvements.gwp + improvements.energy + improvements.water) / 3, notes };
};
