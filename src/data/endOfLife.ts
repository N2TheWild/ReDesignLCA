/**
 * End-of-Life Impact Factors
 * Source: EPA WARM Model, Ecoinvent 3.8
 * Units: kg CO2e per kg of material
 */

export interface EOLFactors {
  landfill: number;      // kg CO2e/kg - emissions from decomposition
  incineration: number;  // kg CO2e/kg - emissions from burning (net of energy recovery)
  recyclingCredit: number; // kg CO2e/kg - avoided emissions from recycling
}

// Default factors for mixed materials (conservative estimates)
export const defaultEOLFactors: EOLFactors = {
  landfill: 0.52,        // Weighted average of material decomposition
  incineration: 1.89,    // Net emissions after energy recovery
  recyclingCredit: 1.45, // Avoided virgin material production
};

// Material-specific EOL factors (can be expanded)
export const materialEOLFactors: Record<string, EOLFactors> = {
  plastic: {
    landfill: 0.04,       // Low decomposition, but land use impact
    incineration: 2.73,   // High CO2 from polymer combustion
    recyclingCredit: 1.52, // Significant savings vs virgin plastic
  },
  metal: {
    landfill: 0.02,       // Minimal decomposition
    incineration: 0.05,   // Metals don't burn, sorting energy
    recyclingCredit: 3.2, // High savings for aluminum/steel recycling
  },
  paper: {
    landfill: 1.2,        // Methane from decomposition
    incineration: 1.35,   // Biogenic CO2
    recyclingCredit: 0.95, // Good recycling efficiency
  },
  glass: {
    landfill: 0.02,       // Inert material
    incineration: 0.03,   // Energy for handling only
    recyclingCredit: 0.42, // Moderate energy savings
  },
  electronics: {
    landfill: 0.15,       // Heavy metals leaching concern
    incineration: 2.1,    // Complex material mix
    recyclingCredit: 4.5, // High value in precious metals recovery
  },
};

/**
 * Calculate End-of-Life carbon impact
 * Formula: C_eol = (% Landfill × Factor_landfill) + (% Incineration × Factor_incineration) - (% Recycled × Factor_recycling_credit)
 * 
 * @param landfillPercent - Percentage going to landfill (0-100)
 * @param incinerationPercent - Percentage going to incineration (0-100)
 * @param recycledPercent - Percentage being recycled (0-100)
 * @param weight - Weight of material in kg
 * @param factors - EOL factors to use (defaults to mixed materials)
 * @returns Carbon impact in kg CO2e
 */
export const calculateEOLCarbon = (
  landfillPercent: number,
  incinerationPercent: number,
  recycledPercent: number,
  weight: number,
  factors: EOLFactors = defaultEOLFactors
): number => {
  const landfillFraction = landfillPercent / 100;
  const incinerationFraction = incinerationPercent / 100;
  const recycledFraction = recycledPercent / 100;

  const landfillImpact = landfillFraction * factors.landfill * weight;
  const incinerationImpact = incinerationFraction * factors.incineration * weight;
  const recyclingCredit = recycledFraction * factors.recyclingCredit * weight;

  return landfillImpact + incinerationImpact - recyclingCredit;
};

/**
 * Get the net EOL impact factor for display purposes
 */
export const getNetEOLFactor = (
  landfillPercent: number,
  incinerationPercent: number,
  recycledPercent: number,
  factors: EOLFactors = defaultEOLFactors
): number => {
  const landfillFraction = landfillPercent / 100;
  const incinerationFraction = incinerationPercent / 100;
  const recycledFraction = recycledPercent / 100;

  return (
    landfillFraction * factors.landfill +
    incinerationFraction * factors.incineration -
    recycledFraction * factors.recyclingCredit
  );
};
