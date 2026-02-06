import { useState, useMemo } from 'react';
import { Search, Filter, X, ChevronDown, ArrowUpRight } from 'lucide-react';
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
import { materials, Material, categoryLabels, categoryOrder, MaterialCategory, DataQuality, dataQualityLabels } from '@/data/materials';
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
  if (material.gwp < 0) chars.push('Carbon Negative');
  
  return chars;
};

// Get use cases
const getUseCases = (material: Material): string => {
  const useCases: Record<string, string> = {
    'aluminum-primary': 'Aerospace, Auto Body, Electronics',
    'aluminum-recycled': 'Beverage Cans, Auto Parts, Facades',
    'steel-stainless-304': 'Appliances, Medical, Furniture',
    'steel-mild': 'Structural, Chassis, Fabrication',
    'copper-primary': 'Wiring, Heat Exchange, Plumbing',
    'abs': 'Consumer Goods, Auto Trim, Housings',
    'polycarbonate': 'Safety Glass, Phone Cases, Headlights',
    'bamboo': 'Flooring, Furniture, Textiles',
    'pla': '3D Print, Packaging, Tableware',
    'carbon-fiber': 'Aerospace, Sports Cars, Bicycles',
  };
  
  return useCases[material.id] || 'Industrial Applications';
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
  const convertedToxicity = convertWeight(material.toxicity, weightUnit);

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
                <span className="text-xl font-bold text-destructive">{convertedToxicity.toExponential(1)}</span>
                <span className="text-[10px] text-muted-foreground block">CTUh</span>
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
                      {((1 - alternativeMaterial.gwp / material.gwp) * 100).toFixed(0)}% lower carbon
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
      const matchesSearch = searchQuery === '' || 
        material.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        categoryLabels[material.category].toLowerCase().includes(searchQuery.toLowerCase());
      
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
    <div className="min-h-screen bg-background p-6 md:p-8">
      {/* Header */}
      <div className="max-w-6xl mx-auto mb-8">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <span className="text-xs text-muted-foreground uppercase tracking-wide block mb-1">Catalog</span>
            <h1 className="text-2xl font-bold tracking-tight">Material Library</h1>
            <p className="text-sm text-muted-foreground mt-1">
              {materials.length}+ materials with environmental impact data
            </p>
          </div>
          <div className="flex items-center gap-4">
            <WeightUnitToggle />
            <div className="text-right">
              <span className="text-xs text-muted-foreground block">Results</span>
              <span className="text-2xl font-bold">{filteredMaterials.length}</span>
            </div>
          </div>
        </div>
      </div>
      
      {/* Search and Filters */}
      <div className="max-w-6xl mx-auto mb-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search materials..."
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
  );
}
