import { useState, useMemo } from 'react';
import { ToxBadge } from '@/components/ToxBadge';
import { wholeLifeGwpPerKg } from '@/lib/impact';
import { materialToxLevel } from '@/lib/toxicity';
import { Search, Filter, X, ChevronDown, ArrowUpRight } from 'lucide-react';
import { SEO } from '@/components/SEO';
import shoeIcon from '@/assets/icons/shoe-icon.png';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { materials, Material, categoryLabels, categoryOrder, MaterialCategory, DataQuality, dataQualityLabels, isFootwearMaterial } from '@/data/materials';
import { getMaterialImage } from '@/data/materialImages';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip';
import { WeightUnitToggle } from '@/components/UnitToggle';
import { useUnitStore, convertWeight, weightConversions } from '@/stores/unitStore';

// Define characteristics based on material properties
const getCharacteristics = (material: Material): string[] => {
  const chars: string[] = [];
  
  if (material.category === 'metals') {
    chars.push('Conductive', 'Durable');
    if (material.id.includes('stainless') || material.id === 'titanium') chars.push('Corrosion Resistant');
    if (material.id === 'titanium' || material.id === 'magnesium') chars.push('Lightweight');
  }
  
  if (material.category === 'plastics') {
    chars.push('Lightweight', 'Moldable');
    if (material.id.includes('pp') || material.id === 'polypropylene' || material.id === 'hdpe') chars.push('Chemical Resistant');
    if (material.id === 'tpu' || material.id === 'silicone') chars.push('Flexible');
    if (material.id === 'polycarbonate' || material.id === 'abs') chars.push('Impact Resistant');
  }
  
  if (material.category === 'bio-based') {
    chars.push('Renewable', 'Biodegradable');
    if (material.id === 'bamboo' || material.id === 'cork') chars.push('Water Resistant');
  }
  
  if (material.category === 'ceramics-glass') {
    chars.push('Heat Resistant', 'Scratch Resistant');
    if (material.id === 'carbon-fiber') chars.push('High Strength');
  }
  
  if (material.category === 'electronics') chars.push('High Tech', 'Specialized');
  if (material.impactLevel === 'low-impact') chars.push('Eco Friendly');
  if (material.biogenicCarbon) chars.push('Stores Carbon');
  
  return chars;
};

// Get use cases - comprehensive product examples for all materials
const getUseCases = (material: Material): string => {
  const useCases: Record<string, string> = {
    // METALS
    'aluminum-primary': 'Aircraft fuselages, EV battery enclosures, MacBook unibody, window frames, heat sinks',
    'aluminum-recycled': 'Beverage cans, automotive wheels, bicycle frames, building facades, cookware',
    'steel-stainless-304': 'Kitchen appliances, surgical instruments, elevator doors, food processing equipment, watch cases',
    'steel-mild': 'Car chassis, shipping containers, I-beams, rebar, filing cabinets, shelving units',
    'iron-cast': 'Engine blocks, manhole covers, skillets, radiators, pipe fittings, brake rotors',
    'copper-primary': 'Electrical wiring, plumbing pipes, heat exchangers, circuit boards, roofing, cookware',
    'copper-recycled': 'Reclaimed wiring, plumbing fixtures, decorative hardware, HVAC tubing',
    'brass': 'Door handles, faucets, musical instruments, ammunition casings, decorative hinges, zippers',
    'bronze': 'Ship propellers, bearings, sculptures, bells, medals, marine hardware',
    'magnesium': 'Camera bodies, laptop casings, steering wheels, power tool housings, aircraft seats',
    'titanium': 'Jet engine blades, hip implants, golf clubs, eyeglass frames, watch bezels, bike frames',
    'zinc-diecast': 'Door locks, cabinet hardware, toy cars, carburetors, automotive emblems',
    'nickel': 'Stainless steel alloys, batteries, coins, turbine blades, chemical processing equipment',
    'tin': 'Tin cans, solder, bronze alloys, pewter items, bearing alloys',
    'chromium': 'Decorative plating, stainless steel alloys, chrome rims, tool coatings',
    'tungsten': 'Light bulb filaments, drill bits, jewelry, darts, golf club weights, fishing weights',
    'molybdenum': 'Steel alloys, aircraft parts, lubricants, catalytic converters',
    'gold': 'Jewelry, electronic connectors, dental crowns, watch cases, aerospace reflectors',
    'silver': 'Jewelry, photography, electrical contacts, mirrors, silverware, medical equipment',
    'platinum': 'Catalytic converters, jewelry, laboratory equipment, pacemakers, fuel cells',
    'pewter': 'Decorative plates, tankards, figurines, jewelry, commemorative items',
    'graphite': 'Pencil cores, lubricants, brake linings, golf shafts, fishing rods, battery anodes',
    
    // PLASTICS - Commodity
    'abs': 'LEGO bricks, keyboard keycaps, car dashboards, luggage shells, power tool housings, 3D printing',
    'asa': 'Outdoor furniture, automotive mirrors, garden equipment, electrical housings',
    'polypropylene': 'Food containers, bottle caps, automotive bumpers, medical syringes, carpet fibers, luggage',
    'hdpe': 'Milk jugs, detergent bottles, cutting boards, playground equipment, water pipes',
    'ldpe': 'Plastic bags, squeeze bottles, flexible packaging, cable insulation, food wrap',
    'pet-virgin': 'Water bottles, polyester clothing, food trays, blister packaging, strapping',
    'rpet': 'Recycled bottles, fleece jackets, carpet fibers, food packaging, carry bags',
    'pvc-rigid': 'Window frames, pipes, credit cards, vinyl siding, medical tubing, flooring',
    'hips': 'Refrigerator liners, disposable cutlery, CD cases, yogurt cups, model kits',
    'ps-general': 'Disposable cups, insulation foam, petri dishes, food containers, coat hangers',
    'eps': 'Packaging foam, coffee cups, insulation boards, surfboards, helmet liners',
    'epp': 'Car bumper cores, reusable packaging, drone frames, sports padding, insulation',
    
    // PLASTICS - Engineering
    'polycarbonate': 'Safety glasses, phone cases, headlight lenses, CDs/DVDs, bulletproof glass, baby bottles',
    'nylon-6': 'Toothbrush bristles, fishing line, parachutes, guitar strings, cable ties, stockings',
    'nylon-66': 'Automotive gears, airbag fabric, electrical connectors, conveyor belts, seat belts',
    'pbt': 'Electrical connectors, keyboard housings, automotive sensors, appliance handles',
    'peek': 'Spinal implants, aircraft parts, semiconductor handling, oil drilling, racing pistons',
    'ptfe': 'Non-stick cookware, gaskets, seals, cable insulation, waterproof fabrics, bearings',
    'pom': 'Gear wheels, zippers, insulin pens, shower heads, conveyor chains, ski bindings',
    'ppsu': 'Baby bottles, medical instruments, aircraft interiors, sterilization trays',
    'pmma': 'Aquariums, car tail lights, skylights, display cases, dentures, watch crystals',
    
    // PLASTICS - Specialty
    'tpu': 'Phone cases, shoe soles, watch bands, ski boots, inflatable boats, medical devices',
    'tpe': 'Toothbrush grips, soft-touch handles, seals, gaskets, athletic wear, cable jackets',
    'polyurethane': 'Mattress foam, car seats, shoe soles, roller blades, refrigerator insulation, sponges',
    'silicone': 'Baking molds, medical implants, sealants, baby pacifiers, waterproof coatings, wristbands',
    'eva': 'Flip-flop soles, yoga mats, padding, hot melt adhesives, solar panel encapsulation',
    'pva': 'Laundry pods, dissolvable packaging, paper coating, textile sizing, 3D printing support',
    'cellulose-acetate': 'Eyeglass frames, cigarette filters, film base, tool handles, playing cards',
    'pcl': 'Medical sutures, drug delivery systems, 3D printing, splints, prototyping',
    'melamine-formaldehyde': 'Laminate surfaces, dinnerware, dry-erase boards, sound insulation',
    'phenol-formaldehyde': 'Electrical switches, billiard balls, circuit boards, brake pads, cookware handles',
    'urea-formaldehyde': 'Particleboard adhesive, electrical outlets, bottle caps, toilet seats',
    'ionomer-resin': 'Golf ball covers, food packaging, perfume caps, ski boot components',
    'lcp': 'Smartphone antennas, fiber optic connectors, medical devices, high-frequency PCBs',
    'smma': 'Cosmetic compacts, toothbrush handles, optical lenses, light guides',
    
    // BIO-BASED - Woods
    'softwood': 'Framing lumber, pallets, furniture, paper pulp, fencing, decking',
    'red-cedar': 'Outdoor furniture, siding, closet linings, fence posts, shingles',
    'douglas-fir': 'Construction beams, flooring, plywood, utility poles, Christmas trees',
    'poplar': 'Pallet crates, paper production, matchsticks, interior trim, tongue depressors',
    'yew': 'Archery bows, furniture accents, ornamental carvings, walking sticks',
    'hardwood': 'Flooring, furniture, cabinetry, cutting boards, tool handles, butcher blocks',
    'oak': 'Wine barrels, flooring, furniture, boat building, railroad ties, whiskey casks',
    'beech': 'Chairs, workbenches, toys, tool handles, flooring, musical instruments',
    'maple': 'Bowling alleys, butcher blocks, basketball courts, musical instruments, furniture',
    'teak': 'Boat decks, outdoor furniture, cutting boards, flooring, window frames',
    'walnut': 'Gun stocks, furniture, dashboards, musical instruments, decorative veneers',
    'birch': 'Plywood, tongue depressors, toothpicks, ice cream sticks, furniture',
    'ash': 'Baseball bats, tool handles, flooring, furniture, oars, hockey sticks',
    'aspen': 'Matchsticks, chopsticks, sauna benches, paper pulp, packaging',
    'willow': 'Cricket bats, wicker baskets, charcoal, erosion control, biomass fuel',
    'balsa': 'Model airplanes, surfboards, wind turbine blades, theatrical props, packaging',
    'hickory': 'Tool handles, ladder rungs, drumsticks, smoking wood, baseball bats',
    
    // BIO-BASED - Wood Products
    'plywood': 'Subflooring, furniture, cabinetry, concrete forms, boat hulls, skateboard decks',
    'mdf': 'Speaker cabinets, furniture backs, decorative molding, craft projects, shelving',
    'cardboard-recycled': 'Shipping boxes, product packaging, displays, furniture, art projects',
    
    // BIO-BASED - Plant Materials
    'bamboo': 'Flooring, cutting boards, furniture, scaffolding, bicycle frames, textiles, toothbrushes',
    'cork': 'Wine stoppers, flooring, bulletin boards, yoga blocks, handbags, insulation',
    'hemp-fiber': 'Textiles, rope, insulation, concrete reinforcement, paper, bioplastics',
    'rattan': 'Furniture, baskets, walking sticks, rugs, lampshades, decorative items',
    'wheat-straw': 'Disposable plates, building panels, packaging, paper, biofuel feedstock',
    'sugarcane-bagasse': 'Food containers, paper, disposable tableware, biofuel, insulation boards',
    'algae': 'Biofuels, food supplements, packaging, cosmetics, fertilizers, animal feed',
    'mycelium': 'Packaging foam, leather alternative, building insulation, acoustic panels, furniture',
    'coconut-fiber': 'Doormats, mattress filling, erosion control mats, pot liners, rope',
    'cellulose': 'Paper products, textiles (rayon), food additives, pharmaceutical tablets, insulation',
    'silk': 'Luxury clothing, sutures, parachutes, bedding, ties, artwork restoration',
    
    // BIO-BASED - Rubber & Bioplastics
    'natural-rubber': 'Tires, gloves, elastic bands, balloons, shoe soles, conveyor belts',
    'latex': 'Medical gloves, mattresses, balloons, adhesives, foam padding, condoms',
    'pla': '3D printing filament, food packaging, disposable cutlery, medical implants, textile fibers',
    
    // BIO-BASED - Animal Derived
    'leather-bovine': 'Shoes, handbags, belts, car seats, furniture upholstery, watch straps, jackets',
    'wool': 'Sweaters, suits, carpets, blankets, insulation, upholstery, felt products',
    
    // CERAMICS & GLASS
    'glass-soda-lime': 'Windows, bottles, jars, mirrors, tableware, light bulbs, picture frames',
    'glass-borosilicate': 'Lab equipment, cookware (Pyrex), pharmaceutical vials, telescope mirrors',
    'glass-lead': 'Crystal glassware, optical lenses, radiation shielding, decorative items',
    'glass-aluminosilicate': 'Gorilla Glass, touchscreens, pharmaceutical packaging, halogen bulbs',
    'quartz': 'Watches, semiconductor manufacturing, laboratory glassware, optical fibers, lamps',
    'ceramic-porcelain': 'Fine china, bathroom fixtures, electrical insulators, dental crowns, tiles',
    'bone-china': 'Fine dinnerware, decorative items, tea sets, commemorative plates',
    'earthenware': 'Flower pots, tiles, decorative pottery, bricks, tableware',
    'stoneware': 'Dinnerware, crocks, bakeware, beer steins, garden pots',
    'terracotta': 'Flower pots, roofing tiles, sculptures, architectural details, pipes',
    'concrete': 'Buildings, bridges, roads, sidewalks, dams, foundations, decorative furniture',
    'cement': 'Mortar, grout, stucco, concrete production, 3D printed buildings',
    'granite': 'Countertops, monuments, flooring, curbing, building facades, gravestones',
    'marble': 'Sculptures, countertops, flooring, bathroom tiles, columns, fireplaces',
    'aluminium-oxide': 'Sandpaper, dental implants, spark plugs, ceramic armor, hip replacements',
    'silicon-carbide': 'Abrasives, ceramic brake discs, LED substrates, armor plates, kiln furniture',
    'boron-carbide': 'Armor plates, abrasives, nuclear reactor control rods, sandblasting nozzles',
    'silicon-nitride': 'Ball bearings, cutting tools, engine parts, turbine blades, medical devices',
    'zirconium-oxide': 'Dental crowns, hip replacements, oxygen sensors, fuel cell components, knife blades',
    'carbon-fiber': 'Racing car chassis, aircraft wings, tennis rackets, bicycle frames, prosthetic limbs, drones',
    'glass-ceramic': 'Cooktop surfaces, telescope mirrors, dental restorations, cookware, electronic substrates',
    
    // ELECTRONICS
    'pcb-fr4': 'Computer motherboards, smartphones, game controllers, medical devices, automotive ECUs',
    'lcd-panel': 'Monitors, TVs, laptops, smartphones, digital signage, car dashboards',
    'li-ion-battery': 'Smartphones, laptops, electric vehicles, power tools, drones, energy storage',
    'gold-plating': 'Electrical connectors, circuit board contacts, SIM cards, high-end audio cables',
    'silver-plating': 'Electrical contacts, mirrors, photography, antibacterial coatings, solar panels',
    'neodymium-magnet': 'Hard drives, headphones, electric motors, MRI machines, wind turbines, speakers',
    'epoxy-resin': 'Circuit board lamination, adhesives, flooring, protective coatings, composites',
    'solder': 'PCB assembly, plumbing joints, jewelry making, electronic repairs, tin cans',
    'silicon-wafer': 'Computer processors, memory chips, solar cells, MEMS sensors, LEDs',
    'ferrite-core': 'Power transformers, inductors, EMI filters, RFID tags, wireless chargers',
    
    // FOOTWEAR-SPECIFIC MATERIALS
    'synthetic-leather-pu': 'Sneaker uppers, dress shoe panels, vegan boots, athletic footwear, handbags',
    'synthetic-leather-pvc': 'Budget sneakers, rain boots, work boots, dance shoes, sandal straps',
    'cotton-canvas': 'Converse-style sneakers, espadrilles, casual shoes, boat shoes, slip-ons',
    'polyester-fabric': 'Running shoes, athletic trainers, hiking boots, cycling shoes, sneaker linings',
    'knit-polyester': 'Nike Flyknit, Adidas Primeknit, running shoes, slip-on sneakers, sock shoes',
    'pu-foam': 'Running shoe midsoles, basketball shoes, work boots, hiking boots, orthopedic insoles',
    'bio-eva': 'Eco-friendly flip-flops, sustainable sneakers, yoga sandals, kids shoes',
    'synthetic-rubber': 'Outsoles, cleats, hiking boots, work boots, basketball shoes',
    'carbon-rubber': 'High-durability outsoles, running shoes, tennis shoes, trail runners',
    'recycled-rubber': 'Sustainable sneakers, eco-sandals, upcycled footwear, playground surfaces',
    'pinatex': 'Vegan dress shoes, sustainable sneakers, handbags, watch straps, wallets',
    'apple-leather': 'Luxury vegan footwear, sustainable fashion, accessories, upholstery',
    'recycled-cotton': 'Eco sneaker uppers, casual shoes, espadrilles, canvas shoes, linings',
    'recycled-wool': 'Allbirds-style runners, insoles, sustainable slippers, winter boots',
    'algae-foam': 'Sustainable flip-flops, yoga mats, insoles, eco-friendly midsoles',
  };
  
  let useCase = useCases[material.id] || 'Industrial Applications';
  
  // Add "Shoes" to the beginning for footwear materials if not already mentioned
  if (isFootwearMaterial(material.id)) {
    const lowerCase = useCase.toLowerCase();
    if (!lowerCase.includes('shoe') && !lowerCase.includes('boot') && !lowerCase.includes('sneaker') && !lowerCase.includes('sandal') && !lowerCase.includes('footwear')) {
      useCase = 'Shoes, ' + useCase;
    }
  }
  
  return useCase;
};

const allCharacteristics = Array.from(
  new Set(materials.flatMap(m => getCharacteristics(m)))
).sort();

const formatValue = (value: number): string => {
  if (value === 0) return '0';
  const absValue = Math.abs(value);
  if (absValue >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
  if (absValue >= 1000) return `${(value / 1000).toFixed(1)}K`;
  if (absValue < 0.01) return value.toExponential(1);
  return value.toFixed(1);
};

// Data Quality Indicator - Signal bars visual
function DataQualityIndicator({ quality, showLabel = false }: { quality: DataQuality; showLabel?: boolean }) {
  const barColors = {
    high: 'bg-success',
    medium: 'bg-warning',
    low: 'bg-muted-foreground/50',
  };
  
  const activeBars = quality === 'high' ? 3 : quality === 'medium' ? 2 : 1;
  
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="flex items-end gap-0.5 h-3">
            {[1, 2, 3].map((bar) => (
              <div
                key={bar}
                className={cn(
                  'w-1 rounded-sm transition-colors',
                  bar === 1 ? 'h-1' : bar === 2 ? 'h-2' : 'h-3',
                  bar <= activeBars ? barColors[quality] : 'bg-muted-foreground/20'
                )}
              />
            ))}
            {showLabel && (
              <span className={cn(
                'text-[10px] ml-1.5 font-medium',
                quality === 'high' ? 'text-success' : quality === 'medium' ? 'text-warning' : 'text-muted-foreground'
              )}>
                {dataQualityLabels[quality]}
              </span>
            )}
          </div>
        </TooltipTrigger>
        <TooltipContent side="top" className="text-xs">
          <p className="font-medium">{dataQualityLabels[quality]} Data</p>
          <p className="text-muted-foreground">
            {quality === 'high' && 'Primary source (ICE, IDEMAT, EPDs)'}
            {quality === 'medium' && 'Interpolated from similar materials'}
            {quality === 'low' && 'Estimated from category benchmarks'}
          </p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

// Material Card - Clean minimal style
function MaterialCard({ material, onClick }: { material: Material; onClick: () => void }) {
  const characteristics = getCharacteristics(material);
  const materialImage = getMaterialImage(material.id);
  const { weightUnit } = useUnitStore();
  const unitLabel = weightConversions[weightUnit].shortLabel;
  const isFootwear = isFootwearMaterial(material.id);
  
  // Convert values based on selected unit
  const convertedGwp = convertWeight(material.gwp, weightUnit);
  const convertedWater = convertWeight(material.water, weightUnit);
  const convertedEnergy = convertWeight(material.energy, weightUnit);
  
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full text-left bg-card border border-foreground/30 overflow-hidden",
        "transition-all hover:border-foreground focus:outline-none focus:border-primary"
      )}
    >
      {/* Material Image */}
      {materialImage && (
        <div className="relative h-24 w-full overflow-hidden border-b border-foreground/20">
          <img 
            src={materialImage} 
            alt={material.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute top-2 right-2 flex items-center gap-1.5">
            {isFootwear && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="bg-background/80 backdrop-blur-sm rounded p-1">
                      <img 
                        src={shoeIcon} 
                        alt="Footwear material"
                        className="h-6 w-6 object-contain"
                      />
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="left" className="text-xs">
                    Footwear Material
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
            {material.impactLevel === 'low-impact' && (
              <Badge className="bg-success text-success-foreground text-[10px] font-medium px-2 py-0.5">
                Eco
              </Badge>
            )}
          </div>
          {/* Data Quality Indicator */}
          <div className="absolute bottom-2 right-2">
            <div className="bg-background/80 backdrop-blur-sm rounded px-1.5 py-0.5">
              <DataQualityIndicator quality={material.dataQuality} />
            </div>
          </div>
        </div>
      )}
      
      <div className="p-4">
        {/* Material Name */}
        <h3 className="font-bold text-sm mb-3">{material.name}</h3>
      
        {/* Metrics Grid */}
        <div className="grid grid-cols-3 gap-2 mb-3 text-center">
          <div className="bg-secondary/50 py-2 px-1">
            <span className="text-[10px] text-muted-foreground block">CO₂/{unitLabel}</span>
            <span className="text-xs font-bold">{formatValue(convertedGwp)}</span>
          </div>
          <div className="bg-secondary/50 py-2 px-1">
            <span className="text-[10px] text-muted-foreground block">H₂O/{unitLabel}</span>
            <span className="text-xs font-bold">{formatValue(convertedWater)}</span>
          </div>
          <div className="bg-secondary/50 py-2 px-1">
            <span className="text-[10px] text-muted-foreground block">MJ/{unitLabel}</span>
            <span className="text-xs font-bold">{formatValue(convertedEnergy)}</span>
          </div>
        </div>
        
        {/* Characteristics */}
        <div className="flex flex-wrap gap-1">
          {characteristics.slice(0, 2).map((char) => (
            <span key={char} className="text-[10px] px-2 py-0.5 bg-secondary text-muted-foreground">
              {char}
            </span>
          ))}
          {characteristics.length > 2 && (
            <span className="text-[10px] px-2 py-0.5 bg-secondary text-muted-foreground">
              +{characteristics.length - 2}
            </span>
          )}
        </div>
      </div>
    </button>
  );
}

// Material Detail Sheet
function MaterialDetailSheet({ material, open, onClose }: { material: Material | null; open: boolean; onClose: () => void }) {
  if (!material) return null;
  
  const characteristics = getCharacteristics(material);
  const useCases = getUseCases(material);
  const alternativeMaterial = material.alternative ? materials.find(m => m.id === material.alternative) : null;
  const { weightUnit } = useUnitStore();
  const unitLabel = weightConversions[weightUnit].shortLabel;
  
  // Convert values based on selected unit
  const convertedGwp = convertWeight(material.gwp, weightUnit);
  const convertedWater = convertWeight(material.water, weightUnit);
  const convertedEnergy = convertWeight(material.energy, weightUnit);

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-md overflow-y-auto bg-card border-l border-foreground">
        <SheetHeader className="pb-4 border-b border-foreground/20">
          <SheetTitle className="text-lg font-bold">
            {material.name}
          </SheetTitle>
          <SheetDescription className="flex items-center gap-2 mt-1 flex-wrap">
            <Badge className="bg-secondary text-secondary-foreground text-xs">
              {categoryLabels[material.category]}
            </Badge>
            {material.impactLevel === 'low-impact' && (
              <Badge className="bg-success text-success-foreground text-xs">
                Eco Certified
              </Badge>
            )}
            <div className="flex items-center gap-1.5 ml-auto">
              <DataQualityIndicator quality={material.dataQuality} showLabel />
            </div>
          </SheetDescription>
        </SheetHeader>
        
        <div className="space-y-6 mt-6">
          {/* Environmental Impact */}
          <div>
            <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3">
              Environmental Impact /{unitLabel}
            </h4>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-4 bg-secondary/50 border border-foreground/20">
                <span className="text-xs text-muted-foreground block mb-1">Carbon</span>
                <span className="text-2xl font-bold text-success">{formatValue(Math.abs(convertedGwp))}</span>
                <span className="text-[10px] text-muted-foreground block">kg CO₂ eq</span>
              </div>
              
              <div className="p-4 bg-secondary/50 border border-foreground/20">
                <span className="text-xs text-muted-foreground block mb-1">Water</span>
                <span className="text-2xl font-bold text-info">{formatValue(convertedWater)}</span>
                <span className="text-[10px] text-muted-foreground block">liters</span>
              </div>
              
              <div className="p-4 bg-secondary/50 border border-foreground/20">
                <span className="text-xs text-muted-foreground block mb-1">Energy</span>
                <span className="text-2xl font-bold text-warning">{formatValue(convertedEnergy)}</span>
                <span className="text-[10px] text-muted-foreground block">megajoules</span>
              </div>
              
              <div className="p-4 bg-secondary/50 border border-foreground/20">
                <span className="text-xs text-muted-foreground block mb-1">Toxicity</span>
                <ToxBadge level={materialToxLevel(material)} className="text-base" />
                <span className="text-[10px] text-muted-foreground block mt-1">relative to other materials</span>
              </div>
            </div>
          </div>
          
          {/* Characteristics */}
          <div className="border-t border-foreground/20 pt-6">
            <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3">
              Characteristics
            </h4>
            <div className="flex flex-wrap gap-2">
              {characteristics.map((char) => (
                <span key={char} className="text-xs px-2 py-1 bg-secondary">
                  {char}
                </span>
              ))}
            </div>
          </div>
          
          {/* Applications */}
          <div className="border-t border-foreground/20 pt-6">
            <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3">
              Common Applications
            </h4>
            <p className="text-sm">{useCases}</p>
          </div>
          
          {/* Alternative */}
          {alternativeMaterial && (
            <div className="border-t border-foreground/20 pt-6">
              <div className="p-4 bg-primary/10 border border-primary/30">
                <h4 className="text-xs font-medium text-primary uppercase tracking-wide mb-2">
                  Suggested Alternative
                </h4>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-bold text-sm">{alternativeMaterial.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {((1 - wholeLifeGwpPerKg(alternativeMaterial) / wholeLifeGwpPerKg(material)) * 100).toFixed(0)}% lower carbon over its life
                    </p>
                  </div>
                  <Badge className="bg-success text-success-foreground text-xs">
                    Lower Impact
                  </Badge>
                </div>
              </div>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

export default function MaterialLibrary() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCharacteristics, setSelectedCharacteristics] = useState<string[]>([]);
  const [selectedMaterial, setSelectedMaterial] = useState<Material | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  const filteredMaterials = useMemo(() => {
    return materials.filter((material) => {
      const lowerQuery = searchQuery.toLowerCase();
      const useCases = getUseCases(material).toLowerCase();
      
      const matchesSearch = searchQuery === '' || 
        material.name.toLowerCase().includes(lowerQuery) ||
        categoryLabels[material.category].toLowerCase().includes(lowerQuery) ||
        useCases.includes(lowerQuery);
      
      const materialChars = getCharacteristics(material);
      const matchesCharacteristics = selectedCharacteristics.length === 0 ||
        selectedCharacteristics.some(char => materialChars.includes(char));
      
      return matchesSearch && matchesCharacteristics;
    });
  }, [searchQuery, selectedCharacteristics]);

  const handleCardClick = (material: Material) => {
    setSelectedMaterial(material);
    setSheetOpen(true);
  };

  const toggleCharacteristic = (char: string) => {
    setSelectedCharacteristics(prev => 
      prev.includes(char) ? prev.filter(c => c !== char) : [...prev, char]
    );
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCharacteristics([]);
  };

  // Group materials by category
  const materialsByCategory = useMemo(() => {
    const grouped: Record<MaterialCategory, Material[]> = {
      'metals': [],
      'plastics': [],
      'bio-based': [],
      'ceramics-glass': [],
      'electronics': [],
      'coatings': [],
    };
    
    filteredMaterials.forEach(material => {
      if (grouped[material.category]) {
        grouped[material.category].push(material);
      }
    });
    
    return grouped;
  }, [filteredMaterials]);

  return (
    <>
      <SEO
        title="Material Database - 148+ Materials with Environmental Impact Data"
        description="Comprehensive material database with carbon footprint (GWP), embodied energy, water usage, and toxicity data for metals, plastics, bio-based materials, ceramics, and electronics. Free LCA material data for engineers."
        keywords="material database, embodied carbon materials, material properties, sustainable materials database, eco-materials, LCA materials data, metals carbon footprint, plastics environmental impact, bio-based materials, engineering materials, material selection"
        canonicalPath="/materials"
      />
      <div className="min-h-screen bg-background">
      {/* Large Header Area */}
      <div className="bg-primary relative overflow-hidden">
        <img 
          src="/library-header-texture.png" 
          alt="" 
          className="absolute inset-0 w-full h-full object-cover opacity-50 pointer-events-none"
        />
        <div className="max-w-6xl mx-auto px-6 md:px-8 py-12 md:py-16 relative z-10">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-6">
            <div>
              <span className="text-xs text-primary-foreground/70 uppercase tracking-wide block mb-2">Catalog</span>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-primary-foreground">
                Material Library
              </h1>
              <p className="text-primary-foreground/80 font-bold mt-4 max-w-xl">
                {materials.length}+ materials with environmental impact data
              </p>
            </div>
            <div className="flex items-center gap-6">
              <WeightUnitToggle />
              <div className="text-right">
                <span className="text-primary-foreground/70 text-sm block">Showing</span>
                <span className="text-3xl font-bold text-primary-foreground">{filteredMaterials.length}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="p-6 md:p-8">
        {/* Search and Filters */}
        <div className="max-w-6xl mx-auto mb-6">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search materials or products (shoes, LEGO, iPhone...)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 h-10 bg-card border-foreground/30 focus:border-primary"
              />
            </div>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="outline" 
                  className="h-10 gap-2 border-foreground/30 hover:bg-secondary"
                >
                  <Filter className="h-4 w-4" />
                  Filter
                  {selectedCharacteristics.length > 0 && (
                    <Badge className="ml-1 bg-primary text-primary-foreground text-xs">
                      {selectedCharacteristics.length}
                    </Badge>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 max-h-72 overflow-y-auto border-foreground/30">
                {allCharacteristics.map((char) => (
                  <DropdownMenuCheckboxItem
                    key={char}
                    checked={selectedCharacteristics.includes(char)}
                    onCheckedChange={() => toggleCharacteristic(char)}
                    className="text-sm"
                  >
                    {char}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            
            {(searchQuery || selectedCharacteristics.length > 0) && (
              <Button 
                variant="ghost" 
                onClick={clearFilters}
                className="h-10 text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4 mr-1" />
                Clear
              </Button>
            )}
          </div>
        </div>

      {/* Materials by Category */}
      <div className="max-w-6xl mx-auto space-y-6">
        {categoryOrder.map((category) => {
          const categoryMaterials = materialsByCategory[category];
          if (categoryMaterials.length === 0) return null;

          return (
            <Collapsible key={category} className="border border-primary bg-card">
              <CollapsibleTrigger className="w-full px-4 py-3 flex items-center justify-between bg-primary hover:bg-primary/90 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="font-bold text-base text-primary-foreground">{categoryLabels[category]}</span>
                  <span className="text-xs text-primary-foreground/70">{categoryMaterials.length} materials</span>
                </div>
                <ChevronDown className="h-4 w-4 text-primary-foreground transition-transform duration-200 group-data-[state=open]:rotate-180" />
              </CollapsibleTrigger>
              <CollapsibleContent>
                <div className="p-4 pt-0 border-t border-foreground/10">
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 pt-4">
                    {categoryMaterials.map((material) => (
                      <MaterialCard
                        key={material.id}
                        material={material}
                        onClick={() => handleCardClick(material)}
                      />
                    ))}
                  </div>
                </div>
              </CollapsibleContent>
            </Collapsible>
          );
        })}
      </div>

        {/* Material Detail Sheet */}
        <MaterialDetailSheet
          material={selectedMaterial}
          open={sheetOpen}
          onClose={() => setSheetOpen(false)}
        />
      </div>
    </div>
    </>
  );
}
