// Transportation LCA Module - Energy & Emissions Data
// Values based on ton-kilometers (tkm)

export interface TransportMode {
  id: string;
  name: string;
  icon: string; // Lucide icon name
  energyIntensity: number; // MJ per ton-kilometer
  co2Intensity: number; // grams CO2e per ton-kilometer
  description: string;
  category: 'sea' | 'land' | 'air';
}

export const transportModes: TransportMode[] = [
  {
    id: 'cargo-ship',
    name: 'Cargo Ship (Ocean)',
    icon: 'Ship',
    energyIntensity: 0.12,
    co2Intensity: 12,
    description: 'Container ships and bulk carriers for international freight',
    category: 'sea',
  },
  {
    id: 'rail-freight',
    name: 'Rail (Freight)',
    icon: 'TrainFront',
    energyIntensity: 0.35,
    co2Intensity: 35,
    description: 'Electric and diesel freight trains',
    category: 'land',
  },
  {
    id: 'heavy-truck',
    name: 'Heavy Truck (32t - 40t)',
    icon: 'Truck',
    energyIntensity: 1.2,
    co2Intensity: 110,
    description: 'Long-haul articulated trucks and semi-trailers',
    category: 'land',
  },
  {
    id: 'medium-truck',
    name: 'Medium Truck (7.5t - 16t)',
    icon: 'Truck',
    energyIntensity: 2.4,
    co2Intensity: 220,
    description: 'Regional delivery and distribution trucks',
    category: 'land',
  },
  {
    id: 'air-short-haul',
    name: 'Air Freight (Short Haul)',
    icon: 'Plane',
    energyIntensity: 12.5,
    co2Intensity: 1100,
    description: 'Flights under 3,000 km',
    category: 'air',
  },
  {
    id: 'air-long-haul',
    name: 'Air Freight (Long Haul)',
    icon: 'Plane',
    energyIntensity: 7.8,
    co2Intensity: 650,
    description: 'Intercontinental flights over 3,000 km',
    category: 'air',
  },
];

export const getTransportModeById = (id: string): TransportMode | undefined => {
  return transportModes.find((mode) => mode.id === id);
};

export interface TransportationInput {
  modeId: string;
  weight: number;
  weightUnit: 'kg' | 'tonnes';
  distance: number;
  distanceUnit: 'km' | 'miles';
  loadFactor: number; // 50-100%
}

export interface TransportationResult {
  totalEnergy: number; // MJ
  totalCarbon: number; // kg CO2e
  standardizedWeight: number; // tonnes
  standardizedDistance: number; // km
  adjustedEnergyIntensity: number;
  adjustedCO2Intensity: number;
}

/**
 * Calculate transportation environmental impact
 * 
 * Formulas:
 * - Total Energy (MJ) = weight × distance × Energy Intensity
 * - Total Carbon (kg CO2e) = (weight × distance × CO2 Intensity) / 1000
 * - Load Factor Adjustment: Intensity / (Load Factor / 100)
 */
export const calculateTransportationImpact = (
  input: TransportationInput
): TransportationResult | null => {
  const mode = getTransportModeById(input.modeId);
  if (!mode) return null;

  // Standardize units
  const weightInTonnes = input.weightUnit === 'kg' 
    ? input.weight / 1000 
    : input.weight;
  
  const distanceInKm = input.distanceUnit === 'miles' 
    ? input.distance * 1.60934 
    : input.distance;

  // Load factor adjustment (e.g., 50% load = 2x intensity)
  const loadFactorMultiplier = 100 / input.loadFactor;
  const adjustedEnergyIntensity = mode.energyIntensity * loadFactorMultiplier;
  const adjustedCO2Intensity = mode.co2Intensity * loadFactorMultiplier;

  // Calculate totals
  const tkm = weightInTonnes * distanceInKm;
  const totalEnergy = tkm * adjustedEnergyIntensity;
  const totalCarbon = (tkm * adjustedCO2Intensity) / 1000; // Convert g to kg

  return {
    totalEnergy,
    totalCarbon,
    standardizedWeight: weightInTonnes,
    standardizedDistance: distanceInKm,
    adjustedEnergyIntensity,
    adjustedCO2Intensity,
  };
};

/**
 * Calculate comparison data for all transport modes
 * Returns impact for same weight/distance across all modes
 */
export const calculateModeComparison = (
  weight: number,
  weightUnit: 'kg' | 'tonnes',
  distance: number,
  distanceUnit: 'km' | 'miles',
  loadFactor: number = 100
) => {
  return transportModes.map((mode) => {
    const result = calculateTransportationImpact({
      modeId: mode.id,
      weight,
      weightUnit,
      distance,
      distanceUnit,
      loadFactor,
    });

    return {
      mode,
      result,
    };
  });
};
