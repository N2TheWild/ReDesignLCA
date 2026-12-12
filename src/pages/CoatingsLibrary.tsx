import { useState, useMemo } from 'react';
import { ToxBadge } from '@/components/ToxBadge';
import { finishToxLevel } from '@/lib/toxicity';
import { Search, Filter, X, ChevronDown, Paintbrush, Wind } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { getCoatingImage } from '@/data/coatingImages';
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
import {
  finishingCoatings,
  FinishingCoating,
  finishingCategoryLabels,
  finishingCategoryOrder,
  getFinishingsByCategory,
} from '@/data/finishing';
import { cn } from '@/lib/utils';
import { AreaUnitToggle } from '@/components/UnitToggle';
import { useUnitStore, convertArea, areaConversions } from '@/stores/unitStore';

// Define characteristics based on coating properties
const getCharacteristics = (coating: FinishingCoating): string[] => {
  const chars: string[] = [];
  
  if (coating.vocContent === 0) {
    chars.push('Zero VOC');
  } else if (coating.vocContent !== undefined && coating.vocContent <= 50) {
    chars.push('Low VOC');
  } else if (coating.vocContent !== undefined && coating.vocContent > 250) {
    chars.push('High VOC');
  }
  
  if (coating.category === 'powder') {
    chars.push('Durable', 'No Solvents');
  }
  
  if (coating.category === 'liquid') {
    chars.push('Versatile');
    if (coating.id.includes('waterborne') || coating.id.includes('latex')) {
      chars.push('Water-based');
    }
  }
  
  if (coating.category === 'electrochemical') {
    chars.push('Corrosion Resistant');
    if (coating.id.includes('anodizing')) chars.push('Aluminum Only');
    if (coating.id.includes('chrome')) chars.push('Decorative');
  }
  
  if (coating.category === 'specialty') {
    chars.push('Specialized');
    if (coating.id === 'pvd-coating') chars.push('Thin Film');
    if (coating.id === 'e-coat') chars.push('Automotive');
  }
  
  if (coating.gwp < 0.4) chars.push('Low Carbon');
  if (coating.water < 5) chars.push('Water Efficient');
  
  return chars;
};

// Get typical applications
const getApplications = (coating: FinishingCoating): string => {
  const apps: Record<string, string> = {
    'powder-coating-standard': 'Furniture, Appliances, Auto Parts',
    'powder-coating-textured': 'Outdoor Equipment, Architectural',
    'waterborne-acrylic-coating': 'Interior Walls, Furniture, Cabinets',
    'waterborne-polyurethane': 'Wood Floors, Furniture, Trim',
    'latex-paint': 'Interior Walls, Ceilings, Trim',
    'solventborne-alkyd': 'Doors, Trim, Industrial Equipment',
    'epoxy-2k': 'Floors, Industrial Equipment, Marine',
    'polyurethane-2k': 'Automotive, Aerospace, High-End Furniture',
    'anodizing-clear': 'Consumer Electronics, Architectural Aluminum',
    'anodizing-dyed': 'Consumer Products, Sporting Goods',
    'electroplating-chrome': 'Automotive Trim, Plumbing Fixtures',
    'electroplating-nickel': 'Hardware, Electronics, Tools',
    'electroplating-zinc': 'Fasteners, Structural Steel, Auto Parts',
    'e-coat': 'Auto Bodies, Appliances, Heavy Equipment',
    'pvd-coating': 'Watches, Jewelry, Tools, Medical Devices',
    'ceramic-coating': 'Exhaust Systems, Industrial, Cookware',
    'none': 'Raw Material Applications',
  };
  
  return apps[coating.id] || 'Industrial Applications';
};

const allCharacteristics = Array.from(
  new Set(finishingCoatings.flatMap(c => getCharacteristics(c)))
).sort();

const formatValue = (value: number): string => {
  if (value === 0) return '0';
  const absValue = Math.abs(value);
  if (absValue >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
  if (absValue >= 1000) return `${(value / 1000).toFixed(1)}K`;
  if (absValue < 0.01) return value.toExponential(1);
  return value.toFixed(2);
};

// Coating Card
function CoatingCard({ coating, onClick }: { coating: FinishingCoating; onClick: () => void }) {
  const characteristics = getCharacteristics(coating);
  const { areaUnit } = useUnitStore();
  const unitLabel = areaConversions[areaUnit].shortLabel;
  const coatingImage = getCoatingImage(coating.id);
  
  // Convert values based on selected unit
  const convertedGwp = convertArea(coating.gwp, areaUnit);
  const convertedWater = convertArea(coating.water, areaUnit);
  const convertedEnergy = convertArea(coating.energy, areaUnit);
  
  const getVocBadge = () => {
    if (coating.vocContent === undefined) return null;
    if (coating.vocContent === 0) {
      return <Badge className="bg-success text-success-foreground text-[10px] font-medium px-2 py-0.5">Zero VOC</Badge>;
    }
    if (coating.vocContent <= 100) {
      return <Badge className="bg-amber-500/20 text-amber-600 text-[10px] font-medium px-2 py-0.5">Low VOC</Badge>;
    }
    return <Badge className="bg-destructive/20 text-destructive text-[10px] font-medium px-2 py-0.5">High VOC</Badge>;
  };
  
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full text-left bg-card border border-foreground/30 overflow-hidden",
        "transition-all hover:border-foreground focus:outline-none focus:border-primary"
      )}
    >
      {/* Coating Visual Header */}
      <div className="relative h-24 w-full overflow-hidden border-b border-foreground/20">
        {coatingImage ? (
          <img 
            src={coatingImage} 
            alt={coating.name} 
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-muted to-muted/50 flex items-center justify-center">
            <Paintbrush className="h-8 w-8 text-muted-foreground/50" />
          </div>
        )}
        <div className="absolute top-2 right-2">
          {getVocBadge()}
        </div>
      </div>
      
      <div className="p-4">
        {/* Coating Name */}
        <h3 className="font-bold text-sm mb-3 line-clamp-2">{coating.name}</h3>
      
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

// Coating Detail Sheet
function CoatingDetailSheet({ coating, open, onClose }: { coating: FinishingCoating | null; open: boolean; onClose: () => void }) {
  const { areaUnit } = useUnitStore();
  const unitLabel = areaConversions[areaUnit].shortLabel;
  
  if (!coating) return null;
  
  const characteristics = getCharacteristics(coating);
  const applications = getApplications(coating);
  
  // Convert values based on selected unit
  const convertedGwp = convertArea(coating.gwp, areaUnit);
  const convertedWater = convertArea(coating.water, areaUnit);
  const convertedEnergy = convertArea(coating.energy, areaUnit);

  const getVocStatus = () => {
    if (coating.vocContent === undefined) return null;
    if (coating.vocContent === 0) return { label: 'Zero VOC', color: 'bg-success text-success-foreground' };
    if (coating.vocContent <= 50) return { label: 'Very Low VOC', color: 'bg-success/70 text-success-foreground' };
    if (coating.vocContent <= 100) return { label: 'Low VOC', color: 'bg-amber-500/20 text-amber-600' };
    if (coating.vocContent <= 250) return { label: 'Medium VOC', color: 'bg-amber-500/40 text-amber-700' };
    return { label: 'High VOC', color: 'bg-destructive/20 text-destructive' };
  };

  const vocStatus = getVocStatus();

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-md overflow-y-auto bg-card border-l border-foreground">
        <SheetHeader className="pb-4 border-b border-foreground/20">
          <SheetTitle className="text-lg font-bold">
            {coating.name}
          </SheetTitle>
          <SheetDescription className="flex items-center gap-2 mt-1 flex-wrap">
            <Badge className="bg-secondary text-secondary-foreground text-xs">
              {finishingCategoryLabels[coating.category]}
            </Badge>
            {vocStatus && (
              <Badge className={cn(vocStatus.color, 'text-xs')}>
                {vocStatus.label}
              </Badge>
            )}
          </SheetDescription>
        </SheetHeader>
        
        <div className="space-y-6 mt-6">
          {/* Description */}
          <div>
            <p className="text-sm text-muted-foreground">{coating.description}</p>
          </div>

          {/* Environmental Impact */}
          <div className="border-t border-foreground/20 pt-6">
            <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3">
              Environmental Impact /{unitLabel}
            </h4>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-4 bg-secondary/50 border border-foreground/20">
                <span className="text-xs text-muted-foreground block mb-1">Carbon</span>
                <span className="text-2xl font-bold text-success">{formatValue(convertedGwp)}</span>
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
                <ToxBadge level={finishToxLevel(coating)} className="text-base" />
                <span className="text-[10px] text-muted-foreground block mt-1">relative to other finishes</span>
              </div>
            </div>
          </div>

          {/* VOC Content */}
          {coating.vocContent !== undefined && (
            <div className="border-t border-foreground/20 pt-6">
              <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3">
                <Wind className="h-3.5 w-3.5 inline mr-1.5" />
                VOC Content
              </h4>
              <div className="p-4 bg-secondary/50 border border-foreground/20">
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold">{coating.vocContent}</span>
                  <span className="text-sm text-muted-foreground">g/L</span>
                </div>
                <div className="mt-3 h-2 bg-muted rounded-full overflow-hidden">
                  <div 
                    className={cn(
                      "h-full rounded-full transition-all",
                      coating.vocContent === 0 ? 'bg-success w-0' :
                      coating.vocContent <= 50 ? 'bg-success' :
                      coating.vocContent <= 100 ? 'bg-amber-400' :
                      coating.vocContent <= 250 ? 'bg-amber-500' :
                      'bg-destructive'
                    )}
                    style={{ width: `${Math.min((coating.vocContent / 500) * 100, 100)}%` }}
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  {coating.vocContent === 0 ? 'No volatile organic compounds' :
                   coating.vocContent <= 50 ? 'Excellent indoor air quality' :
                   coating.vocContent <= 100 ? 'Good for most applications' :
                   coating.vocContent <= 250 ? 'Adequate ventilation required' :
                   'Industrial use with proper ventilation'}
                </p>
              </div>
            </div>
          )}
          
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
            <p className="text-sm">{applications}</p>
          </div>

          {/* Usage Note */}
          <div className="border-t border-foreground/20 pt-6">
            <div className="p-4 bg-primary/10 border border-primary/30 rounded-lg">
              <h4 className="text-xs font-medium text-primary uppercase tracking-wide mb-2">
                Impact Calculation
              </h4>
              <p className="text-sm text-muted-foreground">
                Multiply these values by your component's surface area (m²) to calculate finishing impact:
              </p>
              <p className="text-sm font-medium text-foreground mt-2">
                I<sub>finishing</sub> = Surface Area × Impact Factor
              </p>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

export default function CoatingsLibrary() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCharacteristics, setSelectedCharacteristics] = useState<string[]>([]);
  const [selectedCoating, setSelectedCoating] = useState<FinishingCoating | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  const filteredCoatings = useMemo(() => {
    return finishingCoatings.filter((coating) => {
      // Exclude "No Finish" from the library display
      if (coating.id === 'none') return false;
      
      const searchLower = searchQuery.toLowerCase();
      const coatingChars = getCharacteristics(coating);
      const applications = getApplications(coating);
      
      const matchesSearch = searchQuery === '' || 
        coating.name.toLowerCase().includes(searchLower) ||
        finishingCategoryLabels[coating.category].toLowerCase().includes(searchLower) ||
        coating.description.toLowerCase().includes(searchLower) ||
        coatingChars.some(char => char.toLowerCase().includes(searchLower)) ||
        applications.toLowerCase().includes(searchLower);
      
      const matchesCharacteristics = selectedCharacteristics.length === 0 ||
        selectedCharacteristics.some(char => coatingChars.includes(char));
      
      return matchesSearch && matchesCharacteristics;
    });
  }, [searchQuery, selectedCharacteristics]);

  const handleCardClick = (coating: FinishingCoating) => {
    setSelectedCoating(coating);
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

  // Group coatings by category
  const coatingsByCategory = useMemo(() => {
    const grouped: Record<FinishingCoating['category'], FinishingCoating[]> = {
      'powder': [],
      'liquid': [],
      'electrochemical': [],
      'specialty': [],
    };
    
    filteredCoatings.forEach(coating => {
      if (grouped[coating.category]) {
        grouped[coating.category].push(coating);
      }
    });
    
    return grouped;
  }, [filteredCoatings]);

  return (
    <>
      <SEO
        title="Coatings & Finishes Database - Environmental Impact of Surface Treatments"
        description="Database of industrial coatings with environmental impact data: powder coating, anodizing, electroplating, liquid coatings. VOC content, carbon footprint, and water usage per m². For sustainable finishing selection."
        keywords="coatings database, surface finishing LCA, powder coating environmental impact, anodizing carbon footprint, electroplating sustainability, VOC coatings, low VOC finishes, surface treatment data, finishing processes, coating selection"
        canonicalPath="/coatings"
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
                Coatings Library
              </h1>
              <p className="text-primary-foreground font-bold mt-4 max-w-xl">
                {finishingCoatings.length - 1} coatings with environmental impact data
              </p>
            </div>
            <div className="flex items-center gap-6">
              <AreaUnitToggle />
              <div className="text-right">
                <span className="text-primary-foreground/70 text-sm block">Showing</span>
                <span className="text-3xl font-bold text-primary-foreground">{filteredCoatings.length}</span>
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
                placeholder="Search coatings, characteristics, or applications..."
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

      {/* Coatings by Category */}
      <div className="max-w-6xl mx-auto space-y-6">
        {finishingCategoryOrder.map((category) => {
          const categoryCoatings = coatingsByCategory[category];
          if (categoryCoatings.length === 0) return null;

          return (
            <Collapsible key={category} className="border border-primary bg-card">
              <CollapsibleTrigger className="w-full px-4 py-3 flex items-center justify-between bg-primary hover:bg-primary/90 transition-colors">
                <div className="flex items-center gap-3">
                  <Paintbrush className="h-4 w-4 text-primary-foreground" />
                  <span className="font-bold text-base text-primary-foreground">{finishingCategoryLabels[category]}</span>
                  <span className="text-xs text-primary-foreground/70">{categoryCoatings.length} coatings</span>
                </div>
                <ChevronDown className="h-4 w-4 text-primary-foreground transition-transform duration-200 group-data-[state=open]:rotate-180" />
              </CollapsibleTrigger>
              <CollapsibleContent>
                <div className="p-4 pt-0 border-t border-foreground/10">
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 pt-4">
                    {categoryCoatings.map((coating) => (
                      <CoatingCard
                        key={coating.id}
                        coating={coating}
                        onClick={() => handleCardClick(coating)}
                      />
                    ))}
                  </div>
                </div>
              </CollapsibleContent>
            </Collapsible>
          );
        })}
      </div>

      {/* Data Source Note */}
      <div className="max-w-6xl mx-auto mt-8">
        <div className="p-4 bg-muted/30 border border-foreground/10 rounded-lg">
          <p className="text-xs text-muted-foreground">
            <span className="font-semibold text-foreground">Data Sources:</span> UL SPOT EPDs, CEPE LCI Public Data, ICE Database v2.0. 
            All impact values are per m² of coated surface. VOC content shown in g/L.
          </p>
        </div>
      </div>

        {/* Coating Detail Sheet */}
        <CoatingDetailSheet
          coating={selectedCoating}
          open={sheetOpen}
          onClose={() => setSheetOpen(false)}
        />
      </div>
    </div>
    </>
  );
}
