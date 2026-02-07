/**
 * Regional Grid Electricity Carbon Intensity Data
 * Source: IEA, EPA eGRID, European Environment Agency
 * Units: gCO2e/kWh
 */

export interface GridRegion {
  id: string;
  name: string;
  region: string;
  intensity: number; // gCO2e/kWh
  source: string;
  year: number;
}

export const gridIntensityData: GridRegion[] = [
  // Global Averages
  { id: 'world-avg', name: 'World Average', region: 'Global', intensity: 436, source: 'IEA 2023', year: 2023 },
  
  // North America
  { id: 'us-avg', name: 'United States Average', region: 'North America', intensity: 386, source: 'EPA eGRID 2022', year: 2022 },
  { id: 'us-california', name: 'California (US)', region: 'North America', intensity: 210, source: 'EPA eGRID 2022', year: 2022 },
  { id: 'us-texas', name: 'Texas (US)', region: 'North America', intensity: 373, source: 'EPA eGRID 2022', year: 2022 },
  { id: 'us-midwest', name: 'US Midwest (MISO)', region: 'North America', intensity: 454, source: 'EPA eGRID 2022', year: 2022 },
  { id: 'canada-avg', name: 'Canada Average', region: 'North America', intensity: 120, source: 'IEA 2023', year: 2023 },
  { id: 'mexico-avg', name: 'Mexico Average', region: 'North America', intensity: 410, source: 'IEA 2023', year: 2023 },
  
  // Europe
  { id: 'eu-avg', name: 'European Union Average', region: 'Europe', intensity: 251, source: 'EEA 2023', year: 2023 },
  { id: 'germany', name: 'Germany', region: 'Europe', intensity: 366, source: 'EEA 2023', year: 2023 },
  { id: 'france', name: 'France', region: 'Europe', intensity: 56, source: 'EEA 2023', year: 2023 },
  { id: 'uk', name: 'United Kingdom', region: 'Europe', intensity: 207, source: 'National Grid 2023', year: 2023 },
  { id: 'spain', name: 'Spain', region: 'Europe', intensity: 155, source: 'EEA 2023', year: 2023 },
  { id: 'italy', name: 'Italy', region: 'Europe', intensity: 315, source: 'EEA 2023', year: 2023 },
  { id: 'poland', name: 'Poland', region: 'Europe', intensity: 635, source: 'EEA 2023', year: 2023 },
  { id: 'sweden', name: 'Sweden', region: 'Europe', intensity: 41, source: 'EEA 2023', year: 2023 },
  { id: 'norway', name: 'Norway', region: 'Europe', intensity: 26, source: 'EEA 2023', year: 2023 },
  
  // Asia Pacific
  { id: 'china-avg', name: 'China Average', region: 'Asia Pacific', intensity: 544, source: 'IEA 2023', year: 2023 },
  { id: 'india-avg', name: 'India Average', region: 'Asia Pacific', intensity: 632, source: 'IEA 2023', year: 2023 },
  { id: 'japan', name: 'Japan', region: 'Asia Pacific', intensity: 457, source: 'IEA 2023', year: 2023 },
  { id: 'south-korea', name: 'South Korea', region: 'Asia Pacific', intensity: 415, source: 'IEA 2023', year: 2023 },
  { id: 'australia-avg', name: 'Australia Average', region: 'Asia Pacific', intensity: 506, source: 'IEA 2023', year: 2023 },
  { id: 'singapore', name: 'Singapore', region: 'Asia Pacific', intensity: 408, source: 'IEA 2023', year: 2023 },
  
  // Other
  { id: 'brazil', name: 'Brazil', region: 'South America', intensity: 81, source: 'IEA 2023', year: 2023 },
  { id: 'south-africa', name: 'South Africa', region: 'Africa', intensity: 709, source: 'IEA 2023', year: 2023 },
];

export const getGridRegionById = (id: string): GridRegion | undefined => {
  return gridIntensityData.find(region => region.id === id);
};

export const getGridRegionsByRegion = (): Record<string, GridRegion[]> => {
  return gridIntensityData.reduce((acc, region) => {
    if (!acc[region.region]) {
      acc[region.region] = [];
    }
    acc[region.region].push(region);
    return acc;
  }, {} as Record<string, GridRegion[]>);
};
