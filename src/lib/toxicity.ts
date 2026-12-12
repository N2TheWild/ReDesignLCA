/**
 * Toxicity as a relative indicator (Low / Medium / High), not a measured quantity.
 *
 * The library's toxicity figures are relative scores, not USEtox CTUh values, so they are only
 * used to rank items against each other: the lowest third of materials is Low, the middle third
 * Medium, the top third High (finishes are ranked among finishes). A product's level is the
 * mass-weighted level of its materials. It is not part of the Proof of Improvement headline.
 */
import { materials, getMaterialById, type Material } from '@/data/materials';
import { finishingCoatings, getFinishingById, type FinishingCoating } from '@/data/finishing';
import { PAINT_KG_PER_LITER, isPerLiter, type ImpactLine } from './impact';

export type ToxLevel = 'Low' | 'Medium' | 'High';
export const TOX_LEVELS: ToxLevel[] = ['Low', 'Medium', 'High'];
export const TOX_NOTE = 'Relative indicator: ranks materials against each other in this library. Not a measured toxicity.';

const tertiles = (values: number[]): [number, number] => {
  const s = [...values].sort((a, b) => a - b);
  return [s[Math.floor(s.length / 3)], s[Math.floor((2 * s.length) / 3)]];
};
const MATERIAL_CUTS = tertiles(materials.map((m) => m.toxicity));
const FINISH_CUTS = tertiles(finishingCoatings.map((f) => f.toxicity));

const levelFor = (value: number, [low, high]: [number, number]): ToxLevel => (value < low ? 'Low' : value < high ? 'Medium' : 'High');
const score = (l: ToxLevel) => TOX_LEVELS.indexOf(l) + 1; // 1–3

export const materialToxLevel = (m: Material | undefined): ToxLevel | null => (m ? levelFor(m.toxicity, MATERIAL_CUTS) : null);
export const finishToxLevel = (f: FinishingCoating | undefined): ToxLevel | null => (f ? levelFor(f.toxicity, FINISH_CUTS) : null);

export interface ProductToxicity {
  level: ToxLevel | null; // null when there are no weighed materials
  score: number | null; // mass-weighted 1–3, for comparing designs
  highMaterials: string[]; // names of High-rated materials present
  finishes: { name: string; level: ToxLevel }[];
}

/** A product's toxicity level: the mass-weighted level of its materials, with finishes listed. */
export const productToxicity = (lines: ImpactLine[]): ProductToxicity => {
  let mass = 0, weighted = 0;
  const high = new Set<string>();
  const finishes = new Map<string, ToxLevel>();
  for (const line of lines) {
    const m = getMaterialById(line.material_id);
    const level = materialToxLevel(m);
    if (m && level) {
      const kg = isPerLiter(m) ? line.weight * PAINT_KG_PER_LITER : line.weight;
      mass += kg;
      weighted += score(level) * kg;
      if (level === 'High') high.add(m.name);
    }
    const f = line.coating_id ? getFinishingById(line.coating_id) : undefined;
    const fl = finishToxLevel(f);
    if (f && fl && (line.surface_area ?? 0) > 0) finishes.set(f.name, fl);
  }
  const s = mass > 0 ? weighted / mass : null;
  return {
    level: s === null ? null : s < 1.67 ? 'Low' : s < 2.34 ? 'Medium' : 'High',
    score: s,
    highMaterials: [...high],
    finishes: [...finishes].map(([name, level]) => ({ name, level })),
  };
};

/** Tailwind classes for a level badge (text, not colour alone, carries the meaning). */
export const TOX_BADGE: Record<ToxLevel, string> = {
  Low: 'bg-primary/15 text-primary',
  Medium: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
  High: 'bg-destructive/15 text-destructive',
};
