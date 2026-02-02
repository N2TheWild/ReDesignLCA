export interface ManufacturingProcess {
  id: string;
  name: string;
  energy: number; // MJ/kg
  gwpFactor: number; // kg CO2e/MJ (conversion factor from energy to carbon)
  description: string;
  hasWasteFactor?: boolean; // Only CNC Machining has waste factor
}

// Energy-to-carbon conversion: ~0.1 kg CO2e per MJ (grid average)
const ENERGY_TO_CARBON = 0.1;

export const manufacturingProcesses: ManufacturingProcess[] = [
  {
    id: 'injection-molding',
    name: 'Injection Molding',
    energy: 2.5, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Plastic parts molded under heat and pressure',
  },
  {
    id: 'cnc-machining',
    name: 'CNC Machining',
    energy: 20, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Subtractive manufacturing from solid stock',
    hasWasteFactor: true,
  },
  {
    id: 'die-casting',
    name: 'Die Casting',
    energy: 10, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Metal parts cast in reusable molds',
  },
  {
    id: 'stamping',
    name: 'Stamping',
    energy: 2, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Sheet metal forming with dies',
  },
];

export const getProcessById = (id: string): ManufacturingProcess | undefined => {
  return manufacturingProcesses.find((p) => p.id === id);
};

export interface ProcessEntry {
  processId: string;
  quantity?: number; // For future use (multiple passes)
}

// Calculate process impact for a given weight
export const calculateProcessImpact = (
  processId: string,
  weightKg: number
): { energy: number; gwp: number } => {
  const process = getProcessById(processId);
  if (!process) return { energy: 0, gwp: 0 };
  
  const energy = process.energy * weightKg;
  const gwp = energy * process.gwpFactor;
  
  return { energy, gwp };
};

// Calculate total process impact for multiple processes
export const calculateTotalProcessImpact = (
  processes: ProcessEntry[],
  weightKg: number
): { energy: number; gwp: number } => {
  return processes.reduce(
    (acc, entry) => {
      const impact = calculateProcessImpact(entry.processId, weightKg);
      return {
        energy: acc.energy + impact.energy,
        gwp: acc.gwp + impact.gwp,
      };
    },
    { energy: 0, gwp: 0 }
  );
};

// Calculate effective weight considering waste factor (for CNC)
// Formula: Material Impact = Part Weight × (1 + Waste Factor %)
export const getEffectiveWeight = (baseWeight: number, wasteFactor: number): number => {
  // wasteFactor is a percentage (0-100) representing additional material used
  // If 50% waste, material impact = baseWeight × 1.5
  if (wasteFactor <= 0) return baseWeight;
  return baseWeight * (1 + wasteFactor / 100);
};
