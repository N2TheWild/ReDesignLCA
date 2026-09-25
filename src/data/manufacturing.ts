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
  useCases?: string; // Real-world product examples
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
    useCases: 'MacBook unibody, aerospace brackets, engine blocks, medical implants',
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
    useCases: 'Custom parts, repair work, prototype components, small batch production',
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
    useCases: 'Shafts, bolts, bushings, pulleys, automotive axles',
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
    useCases: 'Turbine blades, cooling holes in jet engines, micro-holes in fuel injectors',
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
    useCases: 'Steel fabrication, shipbuilding, structural steel, heavy equipment',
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
    useCases: 'Bearing races, gears, cutting tools, optical lenses, valve seats',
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
    useCases: 'Car body panels, appliance housings, electrical enclosures, bottle caps',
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
    useCases: 'Signage, electronics enclosures, architectural panels, jewelry',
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
    useCases: 'Tile inlays, gaskets, aerospace composites, stone countertops',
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
    useCases: 'Injection mold tooling, die making, precision gears, medical devices',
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
    useCases: 'Packaging boxes, labels, gaskets, leather goods, fabric patterns',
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
    useCases: 'Aircraft skins, printed circuit boards, decorative etching',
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
    useCases: 'HVAC ducts, electrical boxes, furniture frames, brackets',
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
    useCases: 'Food trays, clamshell packaging, refrigerator liners, kayaks',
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
    useCases: 'Lampshades, cookware, satellite dishes, musical instruments',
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
    useCases: 'Bicycle frames, automotive subframes, exhaust manifolds',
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
    useCases: 'Aston Martin body panels, aircraft fairings, complex curves',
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
    useCases: 'Scrap metal processing, demolition, shipbreaking, repair work',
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
    useCases: 'Eames chairs, skateboards, furniture curves, architectural elements',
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
    useCases: 'Furniture panels, cabinetry, flooring, construction sheathing',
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
    useCases: 'PVC pipes, window frames, drinking straws, cable insulation',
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
    useCases: 'Aluminum window frames, heat sinks, railings, structural beams',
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
    useCases: 'Fiberglass ladders, fishing rods, bridge decking, utility poles',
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
    useCases: 'Metal roofing, steel studs, automotive trim, shelving rails',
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
    useCases: 'Vinyl flooring, conveyor belts, raincoats, inflatable products',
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
    useCases: 'Grocery bags, shrink wrap, agricultural film, trash bags',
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
    useCases: 'Electrical cables, springs, fencing, piano strings, jewelry wire',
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
    useCases: 'Automotive axles, gun barrels, antenna masts, medical tubing',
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
    useCases: 'Furniture surfaces, plywood production, decorative panels',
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
    useCases: 'Plastic bottles, fuel tanks, drums, watering cans',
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
    useCases: 'PET beverage bottles, pharmaceutical containers, cosmetic jars',
    dataQuality: 2,
    source: 'Ecoinvent v3.10',
  },
  {
    id: 'stretch-blow-molding',
    name: 'Stretch Blow Molding (SBM)',
    category: 'thin-hollow',
    energy: 4.7, // MJ/kg (~1.1-1.5 kWh/kg preform reheat, stretch & blow)
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Injection-molded preform is reheated, stretched axially by a rod and blown radially into a mold, giving biaxial orientation for strength, clarity and gas barrier',
    useCases: 'Materials: PET, rPET, PP, PEN, PLA. Products: carbonated soft drink & water bottles, edible oil, household cleaner and cosmetic bottles',
    dataQuality: 2,
    source: 'Ecoinvent v3.10 (stretch blow moulding, RER); PlasticsEurope Eco-profiles',
  },
  {
    id: 'extrusion-blow-molding',
    name: 'Extrusion Blow Molding (EBM)',
    category: 'thin-hollow',
    energy: 5.4, // MJ/kg (~1.5 kWh/kg incl. extrusion of parison)
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Continuously or intermittently extruded tubular parison is clamped in a mold and inflated; produces flash trim that is typically reground and recycled',
    useCases: 'Materials: HDPE, LDPE, PP, PVC, PETG, rHDPE. Products: milk jugs, detergent bottles, fuel tanks, automotive ducting, drums, toys',
    dataQuality: 2,
    source: 'Ecoinvent v3.10 (blow moulding, RER); PlasticsEurope Eco-profiles',
  },
  {
    id: 'rotational-molding',
    name: 'Rotational Molding',
    category: 'thin-hollow',
    energy: 12, // MJ/kg - Long cycle time, heating
    gwpFactor: ENERGY_TO_CARBON,
    description: 'Rotating heated mold for hollow plastic parts',
    useCases: 'Kayaks, playground equipment, water tanks, coolers',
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
    useCases: 'Tool grips, medical gloves, balloons, protective caps',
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
    useCases: 'Toilets, sinks, decorative ceramics, art pottery',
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
    useCases: 'Light bulbs, art glass, laboratory glassware, ornaments',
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
    useCases: 'Wine bottles, beer bottles, food jars, perfume bottles',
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
    useCases: 'Pressure vessels, rocket casings, golf club shafts, pipes',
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
    useCases: 'Aircraft wings, F1 car bodies, tennis rackets, satellite parts',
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
    useCases: 'Wind turbine blades, boat hulls, automotive panels',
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
    useCases: 'Pipes, cylinder liners, brake drums, flywheels',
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
    useCases: 'CD stampers, mold inserts, waveguides, precision meshes',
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
    useCases: 'Egg cartons, cup holders, protective packaging, plant pots',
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
    useCases: 'Powder metal gears, filters, magnets, tungsten carbide tools',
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
    useCases: 'Turbine blades, hip implants, aerospace components',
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
    useCases: 'Ceramic blanks, spark plug insulators, refractory shapes',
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
    useCases: 'Electrical plugs, rubber seals, car bumpers, dinnerware',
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
    useCases: 'IC chip encapsulation, electrical connectors, rubber boots',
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
    useCases: 'Car seats, mattresses, helmet liners, packaging inserts',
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
    useCases: 'Crankshafts, connecting rods, wrenches, aircraft landing gear',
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
    useCases: 'Automotive connecting rods, transmission gears, valve seats',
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
    useCases: 'LEGO bricks, phone cases, bottle caps, automotive dashboards',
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
    useCases: 'Car bumpers, fenders, office chair armrests, shoe soles',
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
    useCases: 'TV bezels, coat hangers, door handles, furniture legs',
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
    useCases: 'Lightweight automotive parts, structural foam panels, pallets',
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
    useCases: 'Power cord plugs, screwdriver handles, threaded fasteners',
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
    useCases: 'Toothbrush grips, power tool handles, razor handles',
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
    useCases: 'Watch cases, orthodontic brackets, firearm parts, surgical tools',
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
    useCases: 'Dental crowns, watch bezels, cutting inserts, sensor housings',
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
    useCases: 'Zinc door handles, aluminum housings, camera bodies',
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
    useCases: 'Tesla Gigapress underbody, engine blocks, transmission cases',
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
    useCases: 'Turbine blades, golf club heads, jewelry, dental prosthetics',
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
    useCases: 'Engine blocks, manhole covers, pipes, machinery bases',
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
    useCases: 'Cylinder heads, wheels, cookware, structural components',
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
    useCases: 'Glass lenses, prisms, headlight covers, decorative glass',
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
    useCases: 'Prototypes, jigs, fixtures, custom enclosures, hobbyist parts',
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
    useCases: 'Dental aligners, jewelry patterns, hearing aids, miniatures',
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
    useCases: 'Functional prototypes, hinges, snap-fits, end-use parts',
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
    useCases: 'Titanium implants, fuel nozzles, conformal cooling inserts',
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
    useCases: 'Foundry sand cores, full-color models, metal parts, ceramics',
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
    useCases: 'Multi-material prototypes, anatomical models, overmold samples',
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
    useCases: 'Orthopedic implants, aerospace structural parts',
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
    useCases: '3D printed houses, emergency shelters, architectural structures',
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
    useCases: 'iPhone enclosures, cookware, architectural panels, bike parts',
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
    useCases: 'Stainless steel appliances, medical instruments, food equipment',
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
    useCases: 'Faucets, car trim, motorcycle parts, bathroom fixtures',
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
    useCases: 'Steel beams, guardrails, chain-link fencing, nails',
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
    useCases: 'Building restoration, rust removal, glass etching, mold prep',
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
    useCases: 'Aircraft landing gear, springs, gears, crankshafts',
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
    useCases: 'Jewelry, watches, mirrors, stainless steel appliances',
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
    useCases: 'Machined parts, stamped components, CNC parts, die-cut pieces',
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
    useCases: 'Gears, camshafts, bearing races, drill bits',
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
    useCases: 'Tool steel, springs, knives, automotive parts',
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
    useCases: 'Serial numbers, barcodes, logos, personalized gifts',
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
    useCases: 'T-shirts, posters, circuit boards, appliance panels',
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
    useCases: 'Golf balls, pens, keyboard keys, medical devices',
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
    useCases: 'Turbine blades, bridge components, cylinder bores',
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
    useCases: 'Watch bezels, cutting tools, decorative hardware, eyeglass frames',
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
