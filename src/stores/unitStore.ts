import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type WeightUnit = 'kg' | 'g' | 'lbs' | 'oz';
export type AreaUnit = 'm²' | 'ft²' | 'in²';
export type VolumeUnit = 'L' | 'gal';

interface UnitState {
  weightUnit: WeightUnit;
  areaUnit: AreaUnit;
  volumeUnit: VolumeUnit;
  setWeightUnit: (unit: WeightUnit) => void;
  setAreaUnit: (unit: AreaUnit) => void;
  setVolumeUnit: (unit: VolumeUnit) => void;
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

export const volumeConversions: Record<VolumeUnit, { fromL: number; label: string; shortLabel: string }> = {
  'L': { fromL: 1, label: 'Liters', shortLabel: 'L' },
  'gal': { fromL: 0.264172, label: 'Gallons', shortLabel: 'gal' },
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

// Convert value from L to target unit
export const convertVolume = (valueInL: number, targetUnit: VolumeUnit): number => {
  return valueInL * volumeConversions[targetUnit].fromL;
};

// Convert weight value (input in kg) to display in target unit
export const convertWeightValue = (valueInKg: number, targetUnit: WeightUnit): number => {
  return valueInKg * weightConversions[targetUnit].fromKg;
};

// Convert weight value from target unit back to kg
export const convertWeightToKg = (value: number, fromUnit: WeightUnit): number => {
  return value / weightConversions[fromUnit].fromKg;
};

export const useUnitStore = create<UnitState>()(
  persist(
    (set) => ({
      weightUnit: 'kg',
      areaUnit: 'm²',
      volumeUnit: 'L',
      setWeightUnit: (unit) => set({ weightUnit: unit }),
      setAreaUnit: (unit) => set({ areaUnit: unit }),
      setVolumeUnit: (unit) => set({ volumeUnit: unit }),
    }),
    {
      name: 'unit-preferences',
    }
  )
);
