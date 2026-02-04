/**
 * Manufacturing Processes Database
 * 
 * Energy values sourced from:
 * - Gutowski, T. et al. "Electrical Energy Requirements for Manufacturing Processes" CIRP 2006
 * - Ecoinvent v3.10 database
 * - IDEMAT 2024 (TU Delft)
 * - Ashby, M. "Materials and the Environment" 2012
 * 
 * Energy values represent specific electrical energy consumption (SEC) in MJ/kg
 * at typical industrial throughput rates. Actual values vary with process rate,
 * equipment efficiency, and material properties.
 */

export type ProcessCategory = 
  | 'cut-from-solid'
  | 'sheet'
  | 'continuous'
  | 'thin-hollow'
  | 'into-solid'
  | 'complex'
  | 'advanced'
  | 'finishing';

export interface ManufacturingProcess {
  id: string;
  name: string;
  category: ProcessCategory;
  energy: number; // MJ/kg
  gwpFactor: number; // kg CO2e/MJ (conversion factor from energy to carbon)
  description: string;
  hasWasteFactor?: boolean; // Subtractive processes have waste factor
  dataQuality: 1 | 2 | 3; // 1 = Estimated, 2 = Literature, 3 = Primary source
  source?: string;
}

// Energy-to-carbon conversion: ~0.1 kg CO2e per MJ (grid average)
// Based on typical industrial electricity grid mix
const ENERGY_TO_CARBON = 0.1;

export const processCategories: Record<ProcessCategory, { name: string; description: string }> = {
  'cut-from-solid': {
    name: 'Cut from Solid',
    description: 'Subtractive processes that remove material from solid stock',
  },
  'sheet': {
    name: 'Sheet Processing',
    description: 'Processes for cutting, forming, and shaping sheet materials',
  },
  'continuous': {
    name: 'Continuous',
    description: 'Continuous extrusion and forming processes',
  },
  'thin-hollow': {
    name: 'Thin & Hollow',
    description: 'Processes for creating thin-walled and hollow parts',
  },
  'into-solid': {
    name: 'Into Solid',
    description: 'Processes that consolidate materials into solid forms',
  },
  'complex': {
    name: 'Complex Molding',
    description: 'Advanced molding and casting processes for complex geometries',
  },
  'advanced': {
    name: 'Advanced Manufacturing',
    description: 'Additive manufacturing and rapid prototyping processes',
  },
  'finishing': {
    name: 'Finishing',
    description: 'Surface treatment and finishing operations',
  },
};

export const manufacturingProcesses: ManufacturingProcess[] = [
  // ==========================================
  // CUT FROM SOLID (Subtractive)
  // ==========================================
  {
    id: 'cnc-machining',
    name: 'CNC Machining',
    category: 'cut-from-solid',
    energy: 20, // MJ/kg - Gutowski 2006
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Computer-controlled subtractive manufacturing from solid stock',
    hasWasteFactor: true,
    dataQuality: 3,
    source: 'Gutowski CIRP 2006',
  },
  {
    id: 'conventional-machining',
    name: 'Conventional Machining',
    category: 'cut-from-solid',
    energy: 15, // MJ/kg - Manual machining, lower overhead
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Manual or semi-automatic machining operations',
    hasWasteFactor: true,
    dataQuality: 2,
    source: 'Ecoinvent v3.10',
  },
  {
    id: 'turning',
    name: 'Turning (Lathe)',
    category: 'cut-from-solid',
    energy: 12, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Rotational cutting of cylindrical parts',
    hasWasteFactor: true,
    dataQuality: 2,
    source: 'Ecoinvent v3.10',
  },
  {
    id: 'electron-beam-machining',
    name: 'Electron Beam Machining (EBM)',
    category: 'cut-from-solid',
    energy: 150, // MJ/kg - High energy, precise process
    gwpFactor: ENERGY_TO_CARBON,
    description: 'High-energy electron beam material removal in vacuum',
    hasWasteFactor: true,
    dataQuality: 1,
    source: 'IDEMAT 2024',
  },
  {
    id: 'plasma-arc-cutting',
    name: 'Plasma-Arc Cutting',
    category: 'cut-from-solid',
    energy: 25, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Thermal cutting using ionized gas plasma',
    hasWasteFactor: true,
    dataQuality: 2,
    source: 'Ashby 2012',
  },
  {
    id: 'grinding',
    name: 'Grinding',
    category: 'cut-from-solid',
    energy: 60, // MJ/kg - Gutowski data shows high energy for precision grinding
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Abrasive material removal for precision finishing',
    hasWasteFactor: true,
    dataQuality: 3,
    source: 'Gutowski CIRP 2006',
  },
  
  // ==========================================
  // SHEET PROCESSING
  // ==========================================
  {
    id: 'stamping',
    name: 'Stamping',
    category: 'sheet',
    energy: 2, // MJ/kg - Low energy forming
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Sheet metal forming with dies',
    dataQuality: 3,
    source: 'Ecoinvent v3.10',
  },
  {
    id: 'laser-cutting',
    name: 'Laser Cutting',
    category: 'sheet',
    energy: 35, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Thermal cutting using focused laser beam',
    hasWasteFactor: true,
    dataQuality: 2,
    source: 'IDEMAT 2024',
  },
  {
    id: 'water-jet-cutting',
    name: 'Water-Jet Cutting',
    category: 'sheet',
    energy: 40, // MJ/kg - High pressure pump energy
    gwpFactor: ENERGY_TO_CARBON,
    description: 'High-pressure abrasive water jet cutting',
    hasWasteFactor: true,
    dataQuality: 2,
    source: 'IDEMAT 2024',
  },
  {
    id: 'wire-edm',
    name: 'Wire EDM',
    category: 'sheet',
    energy: 200, // MJ/kg - Very slow, high precision
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Electrical discharge machining with wire electrode',
    hasWasteFactor: true,
    dataQuality: 2,
    source: 'Gutowski CIRP 2006',
  },
  {
    id: 'die-cutting',
    name: 'Die Cutting',
    category: 'sheet',
    energy: 1.5, // MJ/kg - Simple mechanical process
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Cutting sheet materials using shaped dies',
    dataQuality: 2,
    source: 'Ecoinvent v3.10',
  },
  {
    id: 'chemical-milling',
    name: 'Chemical Milling',
    category: 'sheet',
    energy: 8, // MJ/kg - Chemical process energy
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Material removal using chemical etchants',
    hasWasteFactor: true,
    dataQuality: 1,
    source: 'IDEMAT 2024',
  },
  {
    id: 'sheet-metal-forming',
    name: 'Sheet Metal Forming',
    category: 'sheet',
    energy: 3, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'General sheet metal bending and forming operations',
    dataQuality: 2,
    source: 'Ecoinvent v3.10',
  },
  {
    id: 'thermoforming',
    name: 'Thermoforming',
    category: 'sheet',
    energy: 4, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Heating and forming plastic sheets over molds',
    dataQuality: 3,
    source: 'Ecoinvent v3.10',
  },
  {
    id: 'metal-spinning',
    name: 'Metal Spinning',
    category: 'sheet',
    energy: 5, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Rotational forming of sheet metal over mandrels',
    dataQuality: 2,
    source: 'IDEMAT 2024',
  },
  {
    id: 'hydroforming',
    name: 'Hydroforming',
    category: 'sheet',
    energy: 8, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Forming using high-pressure hydraulic fluid',
    dataQuality: 2,
    source: 'IDEMAT 2024',
  },
  {
    id: 'superforming-aluminum',
    name: 'Superforming Aluminum',
    category: 'sheet',
    energy: 15, // MJ/kg - High temp process
    gwpFactor: ENERGY_TO_CARBON,
    description: 'High-temperature superplastic forming of aluminum alloys',
    dataQuality: 1,
    source: 'IDEMAT 2024',
  },
  {
    id: 'oxyacetylene-cutting',
    name: 'Oxyacetylene Cutting',
    category: 'sheet',
    energy: 12, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Thermal cutting using oxygen and acetylene flame',
    hasWasteFactor: true,
    dataQuality: 2,
    source: 'IDEMAT 2024',
  },
  {
    id: 'bending-plywood',
    name: 'Bending Plywood',
    category: 'sheet',
    energy: 2.5, // MJ/kg - Steam/heat bending
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Steam or heat bending of plywood sheets',
    dataQuality: 1,
    source: 'IDEMAT 2024',
  },
  {
    id: 'pressing-plywood',
    name: 'Pressing Plywood',
    category: 'sheet',
    energy: 3, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Hot pressing of plywood laminates',
    dataQuality: 2,
    source: 'Ecoinvent v3.10',
  },
  
  // ==========================================
  // CONTINUOUS PROCESSES
  // ==========================================
  {
    id: 'extrusion-plastic',
    name: 'Plastic Extrusion',
    category: 'continuous',
    energy: 3.5, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Continuous extrusion of plastic profiles',
    dataQuality: 3,
    source: 'Ecoinvent v3.10',
  },
  {
    id: 'extrusion-metal',
    name: 'Metal Extrusion',
    category: 'continuous',
    energy: 6, // MJ/kg - Higher forces required
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Hot or cold extrusion of metal profiles',
    dataQuality: 3,
    source: 'Ecoinvent v3.10',
  },
  {
    id: 'pultrusion',
    name: 'Pultrusion',
    category: 'continuous',
    energy: 8, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Continuous pulling of fiber-reinforced composites through dies',
    dataQuality: 2,
    source: 'IDEMAT 2024',
  },
  {
    id: 'roll-forming',
    name: 'Roll Forming',
    category: 'continuous',
    energy: 2.5, // MJ/kg - Efficient continuous process
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Continuous bending of sheet metal through rollers',
    dataQuality: 2,
    source: 'Ecoinvent v3.10',
  },
  {
    id: 'calendering',
    name: 'Calendering',
    category: 'continuous',
    energy: 4, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Continuous rolling of plastic or rubber sheets',
    dataQuality: 2,
    source: 'Ecoinvent v3.10',
  },
  {
    id: 'blown-film',
    name: 'Blown Film',
    category: 'continuous',
    energy: 5, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Extrusion and inflation of plastic film tubes',
    dataQuality: 2,
    source: 'Ecoinvent v3.10',
  },
  {
    id: 'wire-drawing',
    name: 'Wire Drawing',
    category: 'continuous',
    energy: 4, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Drawing metal wire through progressive dies',
    dataQuality: 2,
    source: 'Ecoinvent v3.10',
  },
  {
    id: 'rotary-swaging',
    name: 'Rotary Swaging',
    category: 'continuous',
    energy: 5, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Reducing diameter of tubes or rods using rotary dies',
    dataQuality: 1,
    source: 'IDEMAT 2024',
  },
  {
    id: 'veneer-cutting',
    name: 'Veneer Cutting',
    category: 'continuous',
    energy: 1.5, // MJ/kg - Low energy rotary cutting
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Rotary or slicing of wood veneers',
    dataQuality: 2,
    source: 'Ecoinvent v3.10',
  },
  
  // ==========================================
  // THIN & HOLLOW
  // ==========================================
  {
    id: 'blow-molding',
    name: 'Blow Molding',
    category: 'thin-hollow',
    energy: 4, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Inflating heated plastic into mold cavity',
    dataQuality: 3,
    source: 'Ecoinvent v3.10',
  },
  {
    id: 'injection-blow-molding',
    name: 'Injection Blow Molding',
    category: 'thin-hollow',
    energy: 5, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Combined injection and blow molding for bottles',
    dataQuality: 2,
    source: 'Ecoinvent v3.10',
  },
  {
    id: 'extrusion-blow-molding',
    name: 'Extrusion Blow Molding',
    category: 'thin-hollow',
    energy: 4.5, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Extruded parison blown into mold',
    dataQuality: 2,
    source: 'Ecoinvent v3.10',
  },
  {
    id: 'rotational-molding',
    name: 'Rotational Molding',
    category: 'thin-hollow',
    energy: 12, // MJ/kg - Long cycle time, heating
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Rotating heated mold for hollow plastic parts',
    dataQuality: 2,
    source: 'IDEMAT 2024',
  },
  {
    id: 'dip-molding',
    name: 'Dip Molding',
    category: 'thin-hollow',
    energy: 6, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Dipping heated molds into liquid polymer',
    dataQuality: 1,
    source: 'IDEMAT 2024',
  },
  {
    id: 'slip-casting',
    name: 'Slip Casting',
    category: 'thin-hollow',
    energy: 8, // MJ/kg - Including firing
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Casting ceramic slurry in porous molds',
    dataQuality: 2,
    source: 'IDEMAT 2024',
  },
  {
    id: 'glass-blowing',
    name: 'Glass Blowing',
    category: 'thin-hollow',
    energy: 25, // MJ/kg - High temperature
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Manual or automated glass forming by blowing',
    dataQuality: 2,
    source: 'Ecoinvent v3.10',
  },
  {
    id: 'glass-press-blow',
    name: 'Glass Press and Blow',
    category: 'thin-hollow',
    energy: 18, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Automated pressing and blowing for glass containers',
    dataQuality: 2,
    source: 'Ecoinvent v3.10',
  },
  {
    id: 'filament-winding',
    name: 'Filament Winding',
    category: 'thin-hollow',
    energy: 10, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Winding resin-impregnated fibers over mandrels',
    dataQuality: 2,
    source: 'IDEMAT 2024',
  },
  {
    id: 'autoclave-molding',
    name: 'Autoclave Molding',
    category: 'thin-hollow',
    energy: 25, // MJ/kg - High pressure, temperature
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Composite curing under pressure and heat',
    dataQuality: 2,
    source: 'IDEMAT 2024',
  },
  {
    id: 'vacuum-infusion',
    name: 'Vacuum Infusion (VIP)',
    category: 'thin-hollow',
    energy: 8, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Vacuum-assisted resin transfer for composites',
    dataQuality: 2,
    source: 'IDEMAT 2024',
  },
  {
    id: 'centrifugal-casting',
    name: 'Centrifugal Casting',
    category: 'thin-hollow',
    energy: 10, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Casting in rotating molds for hollow parts',
    dataQuality: 2,
    source: 'Ecoinvent v3.10',
  },
  {
    id: 'electroforming',
    name: 'Electroforming',
    category: 'thin-hollow',
    energy: 50, // MJ/kg - Electrochemical process
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Electrodeposition to form metal parts',
    dataQuality: 2,
    source: 'IDEMAT 2024',
  },
  {
    id: 'paper-pulp-molding',
    name: 'Paper Pulp Molding',
    category: 'thin-hollow',
    energy: 5, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Forming pulp fibers over mesh molds',
    dataQuality: 2,
    source: 'Ecoinvent v3.10',
  },
  
  // ==========================================
  // INTO SOLID (Consolidation)
  // ==========================================
  {
    id: 'sintering',
    name: 'Sintering',
    category: 'into-solid',
    energy: 15, // MJ/kg - High temperature
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Heating powder compacts below melting point',
    dataQuality: 2,
    source: 'Ecoinvent v3.10',
  },
  {
    id: 'hot-isostatic-pressing',
    name: 'Hot Isostatic Pressing (HIP)',
    category: 'into-solid',
    energy: 35, // MJ/kg - High pressure, temperature
    gwpFactor: ENERGY_TO_CARBON,
    description: 'High-pressure, high-temperature consolidation',
    dataQuality: 2,
    source: 'IDEMAT 2024',
  },
  {
    id: 'cold-isostatic-pressing',
    name: 'Cold Isostatic Pressing (CIP)',
    category: 'into-solid',
    energy: 8, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'High-pressure powder compaction at room temperature',
    dataQuality: 2,
    source: 'IDEMAT 2024',
  },
  {
    id: 'compression-molding',
    name: 'Compression Molding',
    category: 'into-solid',
    energy: 6, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Pressing material in heated molds',
    dataQuality: 2,
    source: 'Ecoinvent v3.10',
  },
  {
    id: 'transfer-molding',
    name: 'Transfer Molding',
    category: 'into-solid',
    energy: 7, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Forcing material from chamber into mold cavity',
    dataQuality: 2,
    source: 'Ecoinvent v3.10',
  },
  {
    id: 'foam-molding',
    name: 'Foam Molding',
    category: 'into-solid',
    energy: 8, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Expanding foam material in molds',
    dataQuality: 2,
    source: 'Ecoinvent v3.10',
  },
  {
    id: 'forging',
    name: 'Forging',
    category: 'into-solid',
    energy: 8, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Shaping metal by compressive force',
    dataQuality: 3,
    source: 'Ecoinvent v3.10',
  },
  {
    id: 'powder-forging',
    name: 'Powder Forging',
    category: 'into-solid',
    energy: 12, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Forging pre-sintered powder compacts',
    dataQuality: 2,
    source: 'IDEMAT 2024',
  },
  
  // ==========================================
  // COMPLEX MOLDING & CASTING
  // ==========================================
  {
    id: 'injection-molding',
    name: 'Injection Molding',
    category: 'complex',
    energy: 2.5, // MJ/kg - Gutowski 2006, Thiriez
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Plastic parts molded under heat and pressure',
    dataQuality: 3,
    source: 'Gutowski CIRP 2006',
  },
  {
    id: 'reaction-injection-molding',
    name: 'Reaction Injection Molding (RIM)',
    category: 'complex',
    energy: 4, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Mixing and injecting reactive polymers',
    dataQuality: 2,
    source: 'IDEMAT 2024',
  },
  {
    id: 'gas-assisted-injection',
    name: 'Gas-Assisted Injection Molding',
    category: 'complex',
    energy: 3, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Injection molding with gas channels for hollow sections',
    dataQuality: 2,
    source: 'IDEMAT 2024',
  },
  {
    id: 'mucell-injection',
    name: 'MuCell Injection Molding',
    category: 'complex',
    energy: 2.2, // MJ/kg - Reduced material, energy
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Microcellular foam injection molding',
    dataQuality: 2,
    source: 'IDEMAT 2024',
  },
  {
    id: 'insert-molding',
    name: 'Insert Molding',
    category: 'complex',
    energy: 3, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Molding plastic around pre-placed inserts',
    dataQuality: 2,
    source: 'IDEMAT 2024',
  },
  {
    id: 'overmolding',
    name: 'Overmolding',
    category: 'complex',
    energy: 3.5, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Molding material over existing substrate',
    dataQuality: 2,
    source: 'IDEMAT 2024',
  },
  {
    id: 'metal-injection-molding',
    name: 'Metal Injection Molding (MIM)',
    category: 'complex',
    energy: 30, // MJ/kg - Includes debinding, sintering
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Injection molding of metal powder feedstock',
    dataQuality: 2,
    source: 'IDEMAT 2024',
  },
  {
    id: 'ceramic-injection-molding',
    name: 'Ceramic Injection Molding',
    category: 'complex',
    energy: 35, // MJ/kg - Includes sintering
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Injection molding of ceramic powder feedstock',
    dataQuality: 2,
    source: 'IDEMAT 2024',
  },
  {
    id: 'die-casting',
    name: 'Die Casting',
    category: 'complex',
    energy: 10, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'High-pressure casting in reusable metal molds',
    dataQuality: 3,
    source: 'Ecoinvent v3.10',
  },
  {
    id: 'high-pressure-die-casting',
    name: 'High-Pressure Die Casting',
    category: 'complex',
    energy: 12, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Rapid injection into metal dies under high pressure',
    dataQuality: 2,
    source: 'Ecoinvent v3.10',
  },
  {
    id: 'investment-casting',
    name: 'Investment Casting',
    category: 'complex',
    energy: 25, // MJ/kg - Multiple steps, lost wax
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Lost-wax precision casting for complex parts',
    dataQuality: 2,
    source: 'Ecoinvent v3.10',
  },
  {
    id: 'sand-casting',
    name: 'Sand Casting',
    category: 'complex',
    energy: 8, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Casting in expendable sand molds',
    dataQuality: 3,
    source: 'Ecoinvent v3.10',
  },
  {
    id: 'gravity-die-casting',
    name: 'Gravity Die Casting',
    category: 'complex',
    energy: 9, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Gravity-fed metal mold casting',
    dataQuality: 2,
    source: 'Ecoinvent v3.10',
  },
  {
    id: 'glass-pressing',
    name: 'Glass Pressing',
    category: 'complex',
    energy: 20, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Pressing molten glass into molds',
    dataQuality: 2,
    source: 'Ecoinvent v3.10',
  },
  
  // ==========================================
  // ADVANCED MANUFACTURING (Additive, etc.)
  // ==========================================
  {
    id: 'fdm-fff',
    name: 'FDM/FFF 3D Printing',
    category: 'advanced',
    energy: 80, // MJ/kg - Slow process, heating
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Fused deposition modeling with thermoplastic filament',
    dataQuality: 2,
    source: 'Gutowski 2017',
  },
  {
    id: 'sla',
    name: 'Stereolithography (SLA)',
    category: 'advanced',
    energy: 100, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'UV laser curing of photopolymer resin',
    dataQuality: 2,
    source: 'IDEMAT 2024',
  },
  {
    id: 'sls',
    name: 'Selective Laser Sintering (SLS)',
    category: 'advanced',
    energy: 120, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Laser sintering of powder bed materials',
    dataQuality: 2,
    source: 'IDEMAT 2024',
  },
  {
    id: 'dmls-slm',
    name: 'Metal 3D Printing (DMLS/SLM)',
    category: 'advanced',
    energy: 200, // MJ/kg - High energy laser, atmosphere control
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Direct metal laser sintering/melting',
    dataQuality: 2,
    source: 'IDEMAT 2024',
  },
  {
    id: 'binder-jetting',
    name: 'Binder Jetting',
    category: 'advanced',
    energy: 40, // MJ/kg - Lower than laser processes
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Inkjet deposition of binder on powder bed',
    dataQuality: 1,
    source: 'IDEMAT 2024',
  },
  {
    id: 'material-jetting',
    name: 'Material Jetting (PolyJet)',
    category: 'advanced',
    energy: 90, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Jetting and UV-curing photopolymer droplets',
    dataQuality: 1,
    source: 'IDEMAT 2024',
  },
  {
    id: 'electron-beam-melting',
    name: 'Electron Beam Melting (EBM)',
    category: 'advanced',
    energy: 150, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Electron beam melting of metal powder in vacuum',
    dataQuality: 2,
    source: 'IDEMAT 2024',
  },
  {
    id: 'contour-crafting',
    name: 'Contour Crafting',
    category: 'advanced',
    energy: 15, // MJ/kg - Large scale, concrete
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Large-scale additive manufacturing for construction',
    dataQuality: 1,
    source: 'IDEMAT 2024',
  },
  
  // ==========================================
  // FINISHING OPERATIONS
  // ==========================================
  {
    id: 'anodizing',
    name: 'Anodizing',
    category: 'finishing',
    energy: 15, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Electrochemical oxide layer formation on aluminum',
    dataQuality: 2,
    source: 'Ecoinvent v3.10',
  },
  {
    id: 'electropolishing',
    name: 'Electropolishing',
    category: 'finishing',
    energy: 20, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Electrochemical surface smoothing',
    dataQuality: 2,
    source: 'IDEMAT 2024',
  },
  {
    id: 'chrome-plating',
    name: 'Chrome Plating',
    category: 'finishing',
    energy: 35, // MJ/kg - High current density
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Electrodeposition of chromium layer',
    dataQuality: 2,
    source: 'Ecoinvent v3.10',
  },
  {
    id: 'galvanizing',
    name: 'Galvanizing',
    category: 'finishing',
    energy: 8, // MJ/kg - Hot dip
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Zinc coating by hot dipping or electroplating',
    dataQuality: 3,
    source: 'Ecoinvent v3.10',
  },
  {
    id: 'sandblasting',
    name: 'Sandblasting',
    category: 'finishing',
    energy: 5, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Abrasive surface cleaning and texturing',
    dataQuality: 2,
    source: 'IDEMAT 2024',
  },
  {
    id: 'shot-peening',
    name: 'Shot Peening',
    category: 'finishing',
    energy: 4, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Surface treatment for fatigue resistance',
    dataQuality: 2,
    source: 'IDEMAT 2024',
  },
  {
    id: 'polishing',
    name: 'Polishing',
    category: 'finishing',
    energy: 8, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Mechanical or chemical surface finishing',
    dataQuality: 2,
    source: 'IDEMAT 2024',
  },
  {
    id: 'deburring',
    name: 'Deburring',
    category: 'finishing',
    energy: 3, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Removal of burrs from machined edges',
    dataQuality: 2,
    source: 'IDEMAT 2024',
  },
  {
    id: 'case-hardening',
    name: 'Case Hardening',
    category: 'finishing',
    energy: 12, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Surface hardening by carburizing or nitriding',
    dataQuality: 2,
    source: 'Ecoinvent v3.10',
  },
  {
    id: 'heat-treatment',
    name: 'Heat Treatment',
    category: 'finishing',
    energy: 10, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Thermal processing for material properties',
    dataQuality: 3,
    source: 'Ecoinvent v3.10',
  },
  {
    id: 'laser-engraving',
    name: 'Laser Engraving',
    category: 'finishing',
    energy: 25, // MJ/kg - For marked area
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Surface marking and texturing with laser',
    dataQuality: 2,
    source: 'IDEMAT 2024',
  },
  {
    id: 'screen-printing',
    name: 'Screen Printing',
    category: 'finishing',
    energy: 2, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Ink transfer through mesh stencil',
    dataQuality: 2,
    source: 'Ecoinvent v3.10',
  },
  {
    id: 'pad-printing',
    name: 'Pad Printing',
    category: 'finishing',
    energy: 2.5, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Transfer printing for irregular surfaces',
    dataQuality: 1,
    source: 'IDEMAT 2024',
  },
  {
    id: 'thermal-spray',
    name: 'Thermal Spray Coating',
    category: 'finishing',
    energy: 30, // MJ/kg
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Spraying molten material onto surfaces',
    dataQuality: 2,
    source: 'IDEMAT 2024',
  },
  {
    id: 'pvd-coating',
    name: 'PVD Coating',
    category: 'finishing',
    energy: 100, // MJ/kg - Vacuum process
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Physical vapor deposition thin film coating',
    dataQuality: 2,
    source: 'IDEMAT 2024',
  },
];

export const getProcessById = (id: string): ManufacturingProcess | undefined => {
  return manufacturingProcesses.find((p) => p.id === id);
};

export const getProcessesByCategory = (category: ProcessCategory): ManufacturingProcess[] => {
  return manufacturingProcesses.filter((p) => p.category === category);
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

// Check if process has waste factor
export const processHasWasteFactor = (processId: string): boolean => {
  const process = getProcessById(processId);
  return process?.hasWasteFactor ?? false;
};
