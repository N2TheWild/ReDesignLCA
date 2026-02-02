import { useState, useMemo } from 'react';
import { Search, Leaf, Droplets, Zap, Filter, X, ChevronDown, Layers, CircuitBoard, Trees, FlaskConical, Cpu } from 'lucide-react';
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
import { materials, Material, categoryLabels, categoryOrder, MaterialCategory } from '@/data/materials';
import { getMaterialImage } from '@/data/materialImages';
import { cn } from '@/lib/utils';

// Category icons mapping
const categoryIcons: Record<MaterialCategory, React.ElementType> = {
  'metals': Layers,
  'plastics': FlaskConical,
  'bio-based': Trees,
  'ceramics-glass': CircuitBoard,
  'electronics': Cpu,
};

// Define characteristics based on material properties
const getCharacteristics = (material: Material): string[] => {
  const chars: string[] = [];
  
  // Category-based characteristics
  if (material.category === 'metals') {
    chars.push('Conductive', 'Durable');
    if (material.id.includes('stainless') || material.id === 'titanium') {
      chars.push('Corrosion Resistant');
    }
    if (material.id === 'titanium' || material.id === 'magnesium') {
      chars.push('Lightweight');
    }
  }
  
  if (material.category === 'plastics') {
    chars.push('Lightweight', 'Moldable');
    if (material.id.includes('pp') || material.id === 'polypropylene' || material.id === 'hdpe') {
      chars.push('Chemical Resistant');
    }
    if (material.id === 'tpu' || material.id === 'silicone') {
      chars.push('Flexible');
    }
    if (material.id === 'polycarbonate' || material.id === 'abs') {
      chars.push('Impact Resistant');
    }
  }
  
  if (material.category === 'bio-based') {
    chars.push('Renewable', 'Biodegradable');
    if (material.id === 'bamboo' || material.id === 'cork') {
      chars.push('Water Resistant');
    }
  }
  
  if (material.category === 'ceramics-glass') {
    chars.push('Heat Resistant', 'Scratch Resistant');
    if (material.id === 'carbon-fiber') {
      chars.push('High Strength', 'Extreme Environments');
    }
  }
  
  if (material.category === 'electronics') {
    chars.push('High-Tech', 'Specialized');
  }
  
  // Impact-based characteristics
  if (material.impactLevel === 'low-impact') {
    chars.push('Eco-Friendly');
  }
  if (material.gwp < 0) {
    chars.push('Carbon Negative');
  }
  
  return chars;
};

// Define use cases based on material type
const getUseCases = (material: Material): string => {
  const useCases: Record<string, string> = {
    'aluminum-primary': 'Aerospace, automotive body panels, consumer electronics enclosures',
    'aluminum-recycled': 'Beverage cans, automotive parts, building facades',
    'steel-stainless-304': 'Kitchen appliances, medical instruments, outdoor furniture',
    'steel-mild': 'Structural frames, automotive chassis, general fabrication',
    'copper-primary': 'Electrical wiring, heat exchangers, plumbing',
    'copper-recycled': 'Electrical components, decorative items, renewable energy systems',
    'brass': 'Plumbing fittings, musical instruments, decorative hardware',
    'magnesium': 'Laptop casings, automotive seats, camera bodies',
    'titanium': 'Medical implants, aerospace components, sports equipment',
    'zinc-diecast': 'Door handles, gears, toys, automotive trim',
    'abs': 'LEGO bricks, automotive trim, appliance housings',
    'polycarbonate': 'Safety glasses, phone cases, automotive headlights',
    'polypropylene': 'Food containers, automotive interiors, packaging',
    'hdpe': 'Milk jugs, cutting boards, outdoor furniture',
    'ldpe': 'Plastic bags, squeeze bottles, flexible tubing',
    'pet-virgin': 'Beverage bottles, food packaging, synthetic fibers',
    'rpet': 'Recycled clothing, sustainable packaging, carpet fibers',
    'pvc-rigid': 'Pipes, window frames, credit cards',
    'nylon-6': 'Gears, bearings, automotive under-hood parts',
    'nylon-66': 'Airbags, cable ties, high-performance bushings',
    'hips': 'Refrigerator linings, toys, disposable cutlery',
    'tpu': 'Phone cases, shoe soles, sports equipment',
    'pom': 'Zippers, gears, bearings, conveyor systems',
    'silicone': 'Bakeware, medical devices, seals and gaskets',
    'pmma': 'Displays, light covers, signage',
    'bamboo': 'Flooring, furniture, sustainable textiles',
    'cork': 'Wine stoppers, flooring, insulation',
    'hemp-fiber': 'Textiles, composites, insulation',
    'hardwood': 'Furniture, flooring, cabinetry',
    'softwood': 'Construction lumber, paper, packaging',
    'pla': '3D printing, packaging, disposable tableware',
    'natural-rubber': 'Tires, seals, rubber bands',
    'plywood': 'Construction, furniture, shipping containers',
    'mdf': 'Furniture, cabinet doors, decorative panels',
    'cardboard-recycled': 'Packaging, displays, shipping boxes',
    'glass-soda-lime': 'Bottles, windows, mirrors',
    'glass-borosilicate': 'Lab equipment, cookware, lighting',
    'ceramic-porcelain': 'Tableware, tiles, sanitary ware',
    'concrete': 'Buildings, bridges, infrastructure',
    'carbon-fiber': 'Aerospace, sports cars, racing bicycles',
    'pcb-fr4': 'Circuit boards, electronics, computers',
    'lcd-panel': 'Monitors, TVs, smartphones',
    'li-ion-battery': 'Electric vehicles, smartphones, laptops',
    'gold-plating': 'Connectors, jewelry, corrosion-proof contacts',
    'silver-plating': 'Electrical contacts, mirrors, jewelry',
  };
  
  return useCases[material.id] || 'General industrial applications';
};

// Get all unique characteristics
const allCharacteristics = Array.from(
  new Set(materials.flatMap(m => getCharacteristics(m)))
).sort();

// Format large numbers
const formatValue = (value: number, isCarbon = false): string => {
  if (value === 0) return '0';
  const absValue = Math.abs(value);
  
  if (absValue >= 1000000) {
    return `${(value / 1000000).toFixed(1)}M`;
  }
  if (absValue >= 1000) {
    return `${(value / 1000).toFixed(1)}K`;
  }
  if (absValue < 0.01) {
    return value.toExponential(1);
  }
  
  return value.toFixed(1);
};

interface MaterialCardProps {
  material: Material;
  onClick: () => void;
}

function MaterialCard({ material, onClick }: MaterialCardProps) {
  const characteristics = getCharacteristics(material);
  const useCases = getUseCases(material);
  const materialImage = getMaterialImage(material.id);
  
  const impactColor = {
    'low-impact': 'text-success',
    'neutral': 'text-muted-foreground',
    'high-impact': 'text-destructive',
  }[material.impactLevel];

  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full text-left rounded-2xl border border-border/50 bg-card/50 backdrop-blur-sm overflow-hidden",
        "transition-all duration-300 hover:border-primary/50 hover:bg-card/80 hover:shadow-lg hover:shadow-primary/5",
        "focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-2 focus:ring-offset-background",
        "group"
      )}
    >
      {/* Material Image */}
      {materialImage && (
        <div className="relative h-32 w-full overflow-hidden">
          <img 
            src={materialImage} 
            alt={material.name}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-card/80 to-transparent" />
        </div>
      )}
      
      <div className="p-5">
        {/* Header */}
        <div className="mb-4">
          <h3 className="text-base font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-1">
            {material.name}
          </h3>
          <p className="text-xs text-muted-foreground mt-1">
            {categoryLabels[material.category]}
          </p>
        </div>
      
      {/* Eco-Indicators Grid */}
      <div className="grid grid-cols-3 gap-2 mb-4">
        <div className="flex flex-col items-center p-2 rounded-xl bg-impact-gwp/10 border border-impact-gwp/20">
          <Leaf className="h-3.5 w-3.5 text-impact-gwp mb-1" />
          <span className="text-xs font-mono font-bold text-impact-gwp">
            {material.gwp < 0 ? '' : ''}{formatValue(material.gwp, true)}
          </span>
          <span className="text-[10px] text-muted-foreground">kg CO₂e</span>
        </div>
        <div className="flex flex-col items-center p-2 rounded-xl bg-impact-water/10 border border-impact-water/20">
          <Droplets className="h-3.5 w-3.5 text-impact-water mb-1" />
          <span className="text-xs font-mono font-bold text-impact-water">
            {formatValue(material.water)}
          </span>
          <span className="text-[10px] text-muted-foreground">L</span>
        </div>
        <div className="flex flex-col items-center p-2 rounded-xl bg-impact-energy/10 border border-impact-energy/20">
          <Zap className="h-3.5 w-3.5 text-impact-energy mb-1" />
          <span className="text-xs font-mono font-bold text-impact-energy">
            {formatValue(material.energy)}
          </span>
          <span className="text-[10px] text-muted-foreground">MJ</span>
        </div>
      </div>
      
      {/* Characteristics Tags */}
      <div className="flex flex-wrap gap-1.5 mb-3">
        {characteristics.slice(0, 3).map((char) => (
          <Badge
            key={char}
            variant="secondary"
            className="text-[10px] px-2 py-0.5 bg-secondary/50 text-secondary-foreground/80"
          >
            {char}
          </Badge>
        ))}
        {characteristics.length > 3 && (
          <Badge
            variant="secondary"
            className="text-[10px] px-2 py-0.5 bg-secondary/50 text-secondary-foreground/80"
          >
            +{characteristics.length - 3}
          </Badge>
        )}
      </div>
      
      {/* Use Cases */}
      <p className="text-xs text-muted-foreground line-clamp-2">
        {useCases}
      </p>
      </div>
    </button>
  );
}

interface MaterialDetailSheetProps {
  material: Material | null;
  open: boolean;
  onClose: () => void;
}

function MaterialDetailSheet({ material, open, onClose }: MaterialDetailSheetProps) {
  if (!material) return null;
  
  const characteristics = getCharacteristics(material);
  const useCases = getUseCases(material);
  const alternativeMaterial = material.alternative 
    ? materials.find(m => m.id === material.alternative)
    : null;

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
        <SheetHeader className="pb-4">
          <SheetTitle className="text-xl">{material.name}</SheetTitle>
          <SheetDescription className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs">
              {categoryLabels[material.category]}
            </Badge>
            <Badge 
              variant={material.impactLevel === 'low-impact' ? 'default' : 'secondary'}
              className={cn(
                "text-xs",
                material.impactLevel === 'low-impact' && "bg-success/20 text-success border-success/30",
                material.impactLevel === 'high-impact' && "bg-destructive/20 text-destructive border-destructive/30"
              )}
            >
              {material.impactLevel === 'low-impact' ? 'Eco-Friendly' : 
               material.impactLevel === 'high-impact' ? 'High Impact' : 'Neutral'}
            </Badge>
          </SheetDescription>
        </SheetHeader>
        
        <div className="space-y-6 mt-2">
          {/* Environmental Impact Section */}
          <div>
            <h4 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
              <Leaf className="h-4 w-4 text-primary" />
              Environmental Impact (per kg)
            </h4>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-4 rounded-xl bg-impact-gwp/10 border border-impact-gwp/20">
                <div className="flex items-center gap-2 mb-2">
                  <Leaf className="h-4 w-4 text-impact-gwp" />
                  <span className="text-xs font-medium text-muted-foreground">Carbon Footprint</span>
                </div>
                <p className="text-2xl font-bold font-mono text-impact-gwp">
                  {material.gwp < 0 && '-'}{formatValue(Math.abs(material.gwp))}
                </p>
                <p className="text-xs text-muted-foreground">kg CO₂ equivalent</p>
                {material.gwp < 0 && (
                  <Badge className="mt-2 bg-success/20 text-success border-success/30 text-xs">
                    Carbon Negative
                  </Badge>
                )}
              </div>
              
              <div className="p-4 rounded-xl bg-impact-water/10 border border-impact-water/20">
                <div className="flex items-center gap-2 mb-2">
                  <Droplets className="h-4 w-4 text-impact-water" />
                  <span className="text-xs font-medium text-muted-foreground">Water Usage</span>
                </div>
                <p className="text-2xl font-bold font-mono text-impact-water">
                  {formatValue(material.water)}
                </p>
                <p className="text-xs text-muted-foreground">liters</p>
              </div>
              
              <div className="p-4 rounded-xl bg-impact-energy/10 border border-impact-energy/20">
                <div className="flex items-center gap-2 mb-2">
                  <Zap className="h-4 w-4 text-impact-energy" />
                  <span className="text-xs font-medium text-muted-foreground">Energy</span>
                </div>
                <p className="text-2xl font-bold font-mono text-impact-energy">
                  {formatValue(material.energy)}
                </p>
                <p className="text-xs text-muted-foreground">megajoules</p>
              </div>
              
              <div className="p-4 rounded-xl bg-impact-toxicity/10 border border-impact-toxicity/20">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-impact-toxicity text-sm">☠</span>
                  <span className="text-xs font-medium text-muted-foreground">Toxicity</span>
                </div>
                <p className="text-2xl font-bold font-mono text-impact-toxicity">
                  {material.toxicity.toExponential(2)}
                </p>
                <p className="text-xs text-muted-foreground">CTUh</p>
              </div>
            </div>
          </div>
          
          {/* Characteristics */}
          <div>
            <h4 className="text-sm font-semibold text-foreground mb-3">Characteristics</h4>
            <div className="flex flex-wrap gap-2">
              {characteristics.map((char) => (
                <Badge
                  key={char}
                  variant="secondary"
                  className="text-xs px-3 py-1"
                >
                  {char}
                </Badge>
              ))}
            </div>
          </div>
          
          {/* Common Applications */}
          <div>
            <h4 className="text-sm font-semibold text-foreground mb-3">Common Applications</h4>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {useCases}
            </p>
          </div>
          
          {/* Suggested Alternative */}
          {alternativeMaterial && (
            <div className="p-4 rounded-xl bg-primary/5 border border-primary/20">
              <h4 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
                <Leaf className="h-4 w-4 text-primary" />
                Suggested Eco-Alternative
              </h4>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">{alternativeMaterial.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {((1 - alternativeMaterial.gwp / material.gwp) * 100).toFixed(0)}% lower carbon footprint
                  </p>
                </div>
                <Badge className="bg-success/20 text-success border-success/30">
                  Lower Impact
                </Badge>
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
      // Search filter
      const matchesSearch = searchQuery === '' || 
        material.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        categoryLabels[material.category].toLowerCase().includes(searchQuery.toLowerCase());
      
      // Characteristics filter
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
      prev.includes(char) 
        ? prev.filter(c => c !== char)
        : [...prev, char]
    );
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCharacteristics([]);
  };

  return (
    <div className="min-h-screen bg-background p-6 md:p-8">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Material Library</h1>
        <p className="text-muted-foreground">
          Explore {materials.length}+ materials with environmental impact data and engineering specifications.
        </p>
      </div>
      
      {/* Search and Filters */}
      <div className="max-w-7xl mx-auto mb-6">
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search materials..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-11 bg-card border-primary focus:border-primary focus:ring-primary"
            />
          </div>
          
          {/* Characteristics Filter */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button 
                variant="outline" 
                className="h-11 gap-2 border-primary hover:bg-primary/10"
              >
                <Filter className="h-4 w-4" />
                Filter by Characteristic
                {selectedCharacteristics.length > 0 && (
                  <Badge variant="secondary" className="ml-1 px-1.5 text-xs">
                    {selectedCharacteristics.length}
                  </Badge>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64 max-h-80 overflow-y-auto">
              {allCharacteristics.map((char) => (
                <DropdownMenuCheckboxItem
                  key={char}
                  checked={selectedCharacteristics.includes(char)}
                  onCheckedChange={() => toggleCharacteristic(char)}
                >
                  {char}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          
          {/* Clear Filters */}
          {(searchQuery || selectedCharacteristics.length > 0) && (
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={clearFilters}
              className="h-11 w-11"
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
        
        {/* Active Filters */}
        {selectedCharacteristics.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-3">
            {selectedCharacteristics.map((char) => (
              <Badge 
                key={char} 
                variant="default"
                className="gap-1 pr-1 cursor-pointer hover:bg-primary/80"
                onClick={() => toggleCharacteristic(char)}
              >
                {char}
                <X className="h-3 w-3" />
              </Badge>
            ))}
          </div>
        )}
      </div>
      
      {/* Results Count */}
      <div className="max-w-7xl mx-auto mb-4">
        <p className="text-sm text-muted-foreground">
          Showing {filteredMaterials.length} of {materials.length} materials
        </p>
      </div>
      
      {/* Category Collapsibles */}
      <div className="max-w-7xl mx-auto space-y-4">
        {categoryOrder.map((category) => {
          const categoryMaterials = filteredMaterials.filter(m => m.category === category);
          const CategoryIcon = categoryIcons[category];
          
          // Don't show empty categories when filtering
          if (categoryMaterials.length === 0) return null;
          
          return (
            <Collapsible
              key={category}
              defaultOpen={searchQuery !== '' || selectedCharacteristics.length > 0}
              className="group"
            >
              <CollapsibleTrigger asChild>
                <button
                  className={cn(
                    "w-full flex items-center justify-between p-4 rounded-2xl",
                    "bg-card/50 border border-border/50 backdrop-blur-sm",
                    "transition-all duration-300 hover:border-primary/50 hover:bg-card/80",
                    "focus:outline-none focus:ring-2 focus:ring-primary/50"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-primary/10 border border-primary/20">
                      <CategoryIcon className="h-5 w-5 text-primary" />
                    </div>
                    <div className="text-left">
                      <h2 className="text-lg font-semibold text-foreground">
                        {categoryLabels[category]}
                      </h2>
                      <p className="text-sm text-muted-foreground">
                        {categoryMaterials.length} material{categoryMaterials.length !== 1 ? 's' : ''}
                      </p>
                    </div>
                  </div>
                  <ChevronDown className="h-5 w-5 text-muted-foreground transition-transform duration-300 group-data-[state=open]:rotate-180" />
                </button>
              </CollapsibleTrigger>
              
              <CollapsibleContent className="pt-4 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {categoryMaterials.map((material) => (
                    <MaterialCard
                      key={material.id}
                      material={material}
                      onClick={() => handleCardClick(material)}
                    />
                  ))}
                </div>
              </CollapsibleContent>
            </Collapsible>
          );
        })}
        
        {filteredMaterials.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No materials found matching your criteria.</p>
            <Button 
              variant="link" 
              onClick={clearFilters}
              className="mt-2"
            >
              Clear filters
            </Button>
          </div>
        )}
      </div>
      
      {/* Detail Sheet */}
      <MaterialDetailSheet
        material={selectedMaterial}
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
      />
    </div>
  );
}
