import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type WeightUnit = 'kg' | 'g' | 'lbs' | 'oz';
export type AreaUnit = 'm²' | 'ft²' | 'in²';

interface UnitState {
  weightUnit: WeightUnit;
  areaUnit: AreaUnit;
  setWeightUnit: (unit: WeightUnit) => void;
  setAreaUnit: (unit: AreaUnit) => void;
}

// Conversion factors
export const weightConversions: Record<WeightUnit, { fromKg: number; label: string; shortLabel: string }> = {
  kg: { fromKg: 1, label: 'Kilograms', shortLabel: 'kg' },
  g: { fromKg: 1000, label: 'Grams', shortLabel: 'g' },
  lbs: { fromKg: 2.20462, label: 'Pounds', shortLabel: 'lbs' },
  oz: { fromKg: 35.274, label: 'Ounces', shortLabel: 'oz' },
};

export const areaConversions: Record<AreaUnit, { fromSqM: number; label: string; shortLabel: string }> = {
  'm²': { fromSqM: 1, label: 'Square Meters', shortLabel: 'm²' },
  'ft²': { fromSqM: 10.7639, label: 'Square Feet', shortLabel: 'ft²' },
  'in²': { fromSqM: 1550.0031, label: 'Square Inches', shortLabel: 'in²' },
};

// Convert value from kg to target unit
export const convertWeight = (valuePerKg: number, targetUnit: WeightUnit): number => {
  // When we have impact per kg, to get impact per target unit:
  // impact/kg * (1 kg / X target units) = impact / target unit
  return valuePerKg / weightConversions[targetUnit].fromKg;
};

// Convert value from m² to target unit
export const convertArea = (valuePerSqM: number, targetUnit: AreaUnit): number => {
  // When we have impact per m², to get impact per target unit:
  // impact/m² * (1 m² / X target units) = impact / target unit
  return valuePerSqM / areaConversions[targetUnit].fromSqM;
};

export const useUnitStore = create<UnitState>()(
  persist(
    (set) => ({
      weightUnit: 'kg',
      areaUnit: 'm²',
      setWeightUnit: (unit) => set({ weightUnit: unit }),
      setAreaUnit: (unit) => set({ areaUnit: unit }),
    }),
    {
      name: 'unit-preferences',
    }
  )
);
