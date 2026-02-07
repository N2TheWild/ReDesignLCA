import { useState, useMemo } from 'react';
import { Search, ChevronDown, Zap, Droplets, Box } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { useSubassemblyLibrary, Subassembly } from '@/hooks/useSubassemblies';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip';
import { Skeleton } from '@/components/ui/skeleton';
import { getSubassemblyImage } from '@/data/subassemblyImages';

const categoryOrder = [
  'electrical',
  'electronics',
  'mechanical',
  'thermal',
  'power',
  'batteries',
  'sensors',
  'general',
];

const categoryLabels: Record<string, { name: string; description: string }> = {
  'electrical': { name: 'Electrical Components', description: 'Motors, solenoids, heating elements, and power systems' },
  'electronics': { name: 'Electronics', description: 'Microcontrollers, sensors, displays, and circuit boards' },
  'mechanical': { name: 'Mechanical Components', description: 'Actuators, gearboxes, bearings, and enclosures' },
  'thermal': { name: 'Thermal Management', description: 'Heat sinks, cooling systems, and thermal interfaces' },
  'power': { name: 'Power Electronics', description: 'Power supplies, converters, and motor drivers' },
  'batteries': { name: 'Batteries & Energy Storage', description: 'Battery packs, cells, and energy storage systems' },
  'sensors': { name: 'Sensors & Transducers', description: 'Environmental, motion, and measurement sensors' },
  'general': { name: 'General Components', description: 'Miscellaneous pre-built subassemblies' },
};

// Get use cases for subassemblies - helps with search
const getSubassemblyUseCases = (name: string, category: string | null): string => {
  const nameLower = name.toLowerCase();
  
  // Motors
  if (nameLower.includes('stepper') || nameLower.includes('nema')) return '3D printers, CNC machines, robotics, automation, positioning systems';
  if (nameLower.includes('servo')) return 'Robotics, CNC machines, camera gimbals, RC vehicles, industrial automation';
  if (nameLower.includes('dc motor') || nameLower.includes('brushed dc')) return 'Power tools, toys, automotive, fans, pumps, conveyors';
  if (nameLower.includes('brushless') || nameLower.includes('bldc')) return 'Drones, electric vehicles, hard drives, fans, RC vehicles';
  if (nameLower.includes('ac motor')) return 'HVAC systems, industrial machinery, pumps, compressors, appliances';
  if (nameLower.includes('linear actuator')) return 'Adjustable desks, medical beds, robotics, automation, doors';
  
  // Power & Electronics
  if (nameLower.includes('battery pack') || nameLower.includes('li-ion pack')) return 'Electric vehicles, power tools, laptops, e-bikes, energy storage';
  if (nameLower.includes('battery cell')) return 'Consumer electronics, electric vehicles, power banks, flashlights';
  if (nameLower.includes('power supply') || nameLower.includes('psu')) return 'Computers, LED lighting, industrial equipment, audio systems';
  if (nameLower.includes('inverter')) return 'Solar systems, UPS, electric vehicles, motor drives';
  if (nameLower.includes('dc-dc') || nameLower.includes('converter')) return 'Automotive, telecom, embedded systems, USB chargers';
  if (nameLower.includes('transformer')) return 'Power adapters, audio equipment, industrial machinery, charging stations';
  
  // Electronics
  if (nameLower.includes('pcb') || nameLower.includes('circuit board')) return 'Smartphones, computers, IoT devices, medical equipment, automotive';
  if (nameLower.includes('microcontroller') || nameLower.includes('mcu')) return 'IoT devices, appliances, automotive, wearables, smart home';
  if (nameLower.includes('display') || nameLower.includes('lcd') || nameLower.includes('oled')) return 'Smartphones, monitors, TVs, dashboards, wearables, appliances';
  if (nameLower.includes('camera')) return 'Smartphones, security systems, drones, laptops, medical devices';
  if (nameLower.includes('led')) return 'Lighting, displays, indicators, automotive, signage';
  if (nameLower.includes('speaker')) return 'Audio systems, smartphones, TVs, laptops, smart speakers';
  
  // Sensors
  if (nameLower.includes('imu') || nameLower.includes('accelerometer') || nameLower.includes('gyro')) return 'Drones, smartphones, wearables, robotics, navigation';
  if (nameLower.includes('gps')) return 'Navigation, drones, fleet tracking, smartphones, wearables';
  if (nameLower.includes('temperature') || nameLower.includes('thermocouple')) return 'HVAC, industrial, appliances, automotive, medical';
  if (nameLower.includes('pressure')) return 'Automotive, industrial, medical, weather stations, HVAC';
  
  // Mechanical
  if (nameLower.includes('gearbox') || nameLower.includes('reducer')) return 'Robotics, conveyors, automotive, industrial machinery';
  if (nameLower.includes('bearing')) return 'Motors, wheels, machinery, conveyors, automotive';
  if (nameLower.includes('pump')) return 'HVAC, medical, automotive, industrial, appliances';
  if (nameLower.includes('compressor')) return 'Refrigeration, HVAC, pneumatic tools, automotive AC';
  if (nameLower.includes('solenoid') || nameLower.includes('valve')) return 'HVAC, automotive, industrial automation, medical devices';
  if (nameLower.includes('hydraulic')) return 'Construction equipment, industrial machinery, automotive, aircraft';
  
  // Thermal
  if (nameLower.includes('heatsink')) return 'CPUs, GPUs, power electronics, LED lighting, amplifiers';
  if (nameLower.includes('fan') || nameLower.includes('cooling')) return 'Computers, HVAC, electronics enclosures, automotive';
  if (nameLower.includes('heating element')) return 'Appliances, industrial heaters, 3D printers, HVAC';
  if (nameLower.includes('tec') || nameLower.includes('peltier')) return 'CPU coolers, portable coolers, laser cooling, medical';
  
  // Connectors & Wiring
  if (nameLower.includes('wire harness') || nameLower.includes('cable')) return 'Automotive, appliances, industrial machinery, electronics';
  if (nameLower.includes('usb')) return 'Consumer electronics, charging, data transfer, peripherals';
  if (nameLower.includes('connector') || nameLower.includes('terminal')) return 'Electronics, automotive, industrial, power distribution';
  
  // Passive components
  if (nameLower.includes('capacitor')) return 'Power supplies, audio, motor drives, filtering, energy storage';
  if (nameLower.includes('inductor')) return 'Power supplies, filters, RF circuits, motor drives';
  if (nameLower.includes('relay') || nameLower.includes('contactor')) return 'Industrial automation, HVAC, automotive, appliances';
  if (nameLower.includes('mosfet') || nameLower.includes('transistor')) return 'Power electronics, motor drives, switching, amplifiers';
  
  // Category-based fallback
  if (category === 'electrical') return 'Industrial machinery, automation, power systems';
  if (category === 'electronics') return 'Consumer electronics, IoT, embedded systems';
  if (category === 'mechanical') return 'Industrial machinery, robotics, automation';
  if (category === 'thermal') return 'Electronics cooling, HVAC, thermal management';
  if (category === 'power') return 'Power systems, energy conversion, motor control';
  if (category === 'batteries') return 'Portable devices, electric vehicles, energy storage';
  if (category === 'sensors') return 'IoT, automation, monitoring systems';
  
  return 'Industrial applications, electronics, automation';
};

const formatValue = (value: number | null | undefined): string => {
  if (value === null || value === undefined) return '—';
  if (value === 0) return '0';
  const absValue = Math.abs(value);
  if (absValue >= 1000) return `${(value / 1000).toFixed(1)}K`;
  if (absValue < 0.01) return value.toExponential(1);
  return value.toFixed(1);
};

// Data Source Indicator
function DataSourceIndicator({ source }: { source: string | null }) {
  if (!source) return null;
  
  const getQuality = (src: string): 1 | 2 | 3 => {
    const srcLower = src.toLowerCase();
    if (srcLower.includes('ecoinvent') || srcLower.includes('epd')) return 3;
    if (srcLower.includes('gabi') || srcLower.includes('idemat')) return 2;
    return 1;
  };

  const quality = getQuality(source);
  const barColors = {
    3: 'bg-success',
    2: 'bg-warning',
    1: 'bg-muted-foreground/50',
  };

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
                  bar <= quality ? barColors[quality] : 'bg-muted-foreground/20'
                )}
              />
            ))}
          </div>
        </TooltipTrigger>
        <TooltipContent side="top" className="text-xs">
          <p className="font-medium">{source}</p>
          <p className="text-muted-foreground">
            {quality === 3 && 'Primary source (Ecoinvent, EPD)'}
            {quality === 2 && 'Literature values (GaBi, IDEMAT)'}
            {quality === 1 && 'Estimated or derived data'}
          </p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

// Subassembly Card
function SubassemblyCard({ subassembly, onClick }: { subassembly: Subassembly; onClick: () => void }) {
  const subassemblyImage = getSubassemblyImage(subassembly.name, subassembly.category);

  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full text-left bg-card border border-foreground/30 overflow-hidden",
        "transition-all hover:border-foreground focus:outline-none focus:border-primary"
      )}
    >
      {/* Header with image */}
      <div className="relative h-24 w-full overflow-hidden border-b border-foreground/20">
        {subassemblyImage ? (
          <img 
            src={subassemblyImage} 
            alt={subassembly.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-secondary/50 flex items-center justify-center">
            <Box className="h-8 w-8 text-muted-foreground/50" />
          </div>
        )}
        <div className="absolute bottom-2 right-2">
          <div className="bg-background/80 backdrop-blur-sm rounded px-1.5 py-0.5">
            <DataSourceIndicator source={subassembly.data_source} />
          </div>
        </div>
      </div>

      <div className="p-4">
        {/* Name */}
        <h3 className="font-bold text-sm mb-1 line-clamp-2">{subassembly.name}</h3>
        
        {/* Functional Unit */}
        <p className="text-[10px] text-muted-foreground mb-3">{subassembly.functional_unit}</p>

        {/* Metrics Grid */}
        <div className="grid grid-cols-3 gap-1 mb-3 text-center">
          <div className="bg-secondary/50 py-1.5 px-1">
            <span className="text-[9px] text-muted-foreground block">CO₂</span>
            <span className="text-xs font-bold">{formatValue(subassembly.embodied_carbon)}</span>
            <span className="text-[9px] text-muted-foreground block">kg</span>
          </div>
          <div className="bg-secondary/50 py-1.5 px-1">
            <span className="text-[9px] text-muted-foreground block">Energy</span>
            <span className="text-xs font-bold">{formatValue(subassembly.embodied_energy)}</span>
            <span className="text-[9px] text-muted-foreground block">MJ</span>
          </div>
          <div className="bg-secondary/50 py-1.5 px-1">
            <span className="text-[9px] text-muted-foreground block">Water</span>
            <span className="text-xs font-bold">{formatValue(subassembly.embodied_water)}</span>
            <span className="text-[9px] text-muted-foreground block">L</span>
          </div>
        </div>

        {/* Source tag */}
        {subassembly.data_source && (
          <span className="text-[10px] px-2 py-0.5 bg-secondary text-muted-foreground truncate block max-w-full">
            {subassembly.data_source}
          </span>
        )}
      </div>
    </button>
  );
}

// Loading skeleton for cards
function SubassemblyCardSkeleton() {
  return (
    <div className="bg-card border border-foreground/30 overflow-hidden">
      <Skeleton className="h-20 w-full" />
      <div className="p-4">
        <Skeleton className="h-4 w-3/4 mb-2" />
        <Skeleton className="h-3 w-1/2 mb-3" />
        <div className="grid grid-cols-3 gap-1 mb-3">
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
        </div>
        <Skeleton className="h-4 w-2/3" />
      </div>
    </div>
  );
}

// Subassembly Detail Sheet
function SubassemblyDetailSheet({ 
  subassembly, 
  open, 
  onClose 
}: { 
  subassembly: Subassembly | null; 
  open: boolean; 
  onClose: () => void 
}) {
  if (!subassembly) return null;

  const categoryInfo = categoryLabels[subassembly.category] || categoryLabels['general'];

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-md overflow-y-auto bg-card border-l border-foreground">
        <SheetHeader className="pb-4 border-b border-foreground/20">
          <SheetTitle className="text-lg font-bold">
            {subassembly.name}
          </SheetTitle>
          <SheetDescription className="flex items-center gap-2 mt-1 flex-wrap">
            <Badge className="bg-secondary text-secondary-foreground text-xs">
              {categoryInfo.name}
            </Badge>
            <span className="text-xs text-muted-foreground ml-auto">
              {subassembly.functional_unit}
            </span>
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-6 mt-6">
          {/* Description */}
          {subassembly.description && (
            <div>
              <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
                Description
              </h4>
              <p className="text-sm">{subassembly.description}</p>
            </div>
          )}

          {/* Environmental Impact */}
          <div className="border-t border-foreground/20 pt-6">
            <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3">
              Embodied Environmental Impact
            </h4>
            <div className="grid grid-cols-1 gap-3">
              <div className="p-4 bg-secondary/50 border border-foreground/20">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-6 h-6 rounded-full bg-success/20 flex items-center justify-center">
                    <span className="text-success text-xs">CO₂</span>
                  </div>
                  <span className="text-xs text-muted-foreground">Carbon</span>
                </div>
                <span className="text-2xl font-bold text-success">{formatValue(subassembly.embodied_carbon)}</span>
                <span className="text-[10px] text-muted-foreground block">kg CO₂ eq {subassembly.functional_unit}</span>
              </div>

              <div className="p-4 bg-secondary/50 border border-foreground/20">
                <Zap className="h-4 w-4 text-warning mb-2" />
                <span className="text-xs text-muted-foreground block mb-1">Energy</span>
                <span className="text-2xl font-bold text-warning">{formatValue(subassembly.embodied_energy)}</span>
                <span className="text-[10px] text-muted-foreground block">MJ {subassembly.functional_unit}</span>
              </div>

              <div className="p-4 bg-secondary/50 border border-foreground/20">
                <Droplets className="h-4 w-4 text-info mb-2" />
                <span className="text-xs text-muted-foreground block mb-1">Water</span>
                <span className="text-2xl font-bold text-info">{formatValue(subassembly.embodied_water)}</span>
                <span className="text-[10px] text-muted-foreground block">L {subassembly.functional_unit}</span>
              </div>
            </div>
          </div>

          {/* Data Source */}
          {subassembly.data_source && (
            <div className="border-t border-foreground/20 pt-6">
              <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
                Data Source
              </h4>
              <p className="text-sm">{subassembly.data_source}</p>
            </div>
          )}

          {/* Category Info */}
          <div className="border-t border-foreground/20 pt-6">
            <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
              Category
            </h4>
            <p className="text-sm font-medium">{categoryInfo.name}</p>
            <p className="text-xs text-muted-foreground mt-1">
              {categoryInfo.description}
            </p>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

export default function SubassemblyLibrary() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubassembly, setSelectedSubassembly] = useState<Subassembly | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [expandedCategories, setExpandedCategories] = useState<string[]>([]);

  const { data: subassemblies, isLoading, error } = useSubassemblyLibrary();

  const filteredSubassemblies = useMemo(() => {
    if (!subassemblies) return [];
    return subassemblies.filter((sub) => {
      const searchLower = searchQuery.toLowerCase();
      const useCases = getSubassemblyUseCases(sub.name, sub.category).toLowerCase();
      
      const matchesSearch = searchQuery === '' ||
        sub.name.toLowerCase().includes(searchLower) ||
        (sub.description && sub.description.toLowerCase().includes(searchLower)) ||
        (sub.category && sub.category.toLowerCase().includes(searchLower)) ||
        (sub.data_source && sub.data_source.toLowerCase().includes(searchLower)) ||
        useCases.includes(searchLower);

      return matchesSearch;
    });
  }, [searchQuery, subassemblies]);

  const handleCardClick = (subassembly: Subassembly) => {
    setSelectedSubassembly(subassembly);
    setSheetOpen(true);
  };

  const toggleCategory = (category: string) => {
    setExpandedCategories(prev =>
      prev.includes(category) ? prev.filter(c => c !== category) : [...prev, category]
    );
  };

  // Group subassemblies by category
  const subassembliesByCategory = useMemo(() => {
    const grouped: Record<string, Subassembly[]> = {};

    // Initialize with known categories
    categoryOrder.forEach(cat => {
      grouped[cat] = [];
    });

    filteredSubassemblies.forEach(sub => {
      const cat = sub.category || 'general';
      if (!grouped[cat]) {
        grouped[cat] = [];
      }
      grouped[cat].push(sub);
    });

    return grouped;
  }, [filteredSubassemblies]);

  // Get all unique categories that have subassemblies
  const activeCategories = useMemo(() => {
    const allCats = new Set(filteredSubassemblies.map(s => s.category || 'general'));
    return categoryOrder.filter(cat => allCats.has(cat)).concat(
      Array.from(allCats).filter(cat => !categoryOrder.includes(cat))
    );
  }, [filteredSubassemblies]);

  return (
    <>
      <SEO
        title="Subassembly Database - 77+ Pre-built Components with Embodied Impact Data"
        description="Pre-calculated environmental impact data for common electronic and mechanical subassemblies: motors, batteries, PCBs, sensors, power supplies. Streamline LCA for complex products with ready-to-use component data."
        keywords="subassembly LCA data, component carbon footprint, motor environmental impact, battery embodied carbon, PCB LCA, electronic components sustainability, mechanical subassemblies, BOM environmental data, product LCA, component database"
        canonicalPath="/subassemblies"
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
                Subassembly Library
              </h1>
              <p className="text-primary-foreground/80 font-bold mt-4 max-w-xl">
                {subassemblies?.length || 0}+ pre-built components with embodied impact data
              </p>
            </div>
            <div className="text-right">
              <span className="text-primary-foreground/70 text-sm block">Showing</span>
              <span className="text-3xl font-bold text-primary-foreground">{filteredSubassemblies.length}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6 md:p-8">
        {/* Search */}
        <div className="max-w-6xl mx-auto mb-6">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search subassemblies, sources..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-10 bg-card border-foreground/30 focus:border-primary"
            />
          </div>
        </div>

      {/* Loading State */}
      {isLoading && (
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {[...Array(10)].map((_, i) => (
              <SubassemblyCardSkeleton key={i} />
            ))}
          </div>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="max-w-6xl mx-auto">
          <div className="p-8 text-center bg-destructive/10 border border-destructive/30 rounded-lg">
            <p className="text-destructive font-medium">Failed to load subassemblies</p>
            <p className="text-sm text-muted-foreground mt-1">Please try refreshing the page</p>
          </div>
        </div>
      )}

      {/* Subassembly Categories */}
      {!isLoading && !error && (
        <div className="max-w-6xl mx-auto space-y-4">
          {activeCategories.map((categoryId) => {
            const category = categoryLabels[categoryId] || { name: categoryId, description: '' };
            const categorySubassemblies = subassembliesByCategory[categoryId] || [];
            const isExpanded = expandedCategories.includes(categoryId);

            if (categorySubassemblies.length === 0) return null;

            return (
              <Collapsible
                key={categoryId}
                open={isExpanded}
                onOpenChange={() => toggleCategory(categoryId)}
              >
                <CollapsibleTrigger className="w-full flex items-center justify-between p-4 bg-primary border border-primary hover:bg-primary/90 transition-colors">
                  <div className="text-left">
                    <h2 className="font-bold text-lg text-primary-foreground">{category.name}</h2>
                    <p className="text-xs text-primary-foreground/70">{category.description}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge className="bg-primary-foreground/20 text-primary-foreground text-xs border-0">
                      {categorySubassemblies.length}
                    </Badge>
                    <ChevronDown
                      className={cn(
                        "h-5 w-5 text-primary-foreground transition-transform",
                        isExpanded && "rotate-180"
                      )}
                    />
                  </div>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 mt-3">
                    {categorySubassemblies.map((subassembly) => (
                      <SubassemblyCard
                        key={subassembly.id}
                        subassembly={subassembly}
                        onClick={() => handleCardClick(subassembly)}
                      />
                    ))}
                  </div>
                </CollapsibleContent>
              </Collapsible>
            );
          })}

          {/* Empty State */}
          {filteredSubassemblies.length === 0 && subassemblies && subassemblies.length > 0 && (
            <div className="text-center py-12">
              <Box className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
              <p className="text-muted-foreground">No subassemblies match your search</p>
            </div>
          )}
        </div>
      )}

        {/* Detail Sheet */}
        <SubassemblyDetailSheet
          subassembly={selectedSubassembly}
          open={sheetOpen}
          onClose={() => setSheetOpen(false)}
        />
      </div>
    </div>
    </>
  );
}
