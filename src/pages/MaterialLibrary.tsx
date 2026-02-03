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
import { materials, Material, categoryLabels, categoryOrder, MaterialCategory } from '@/data/materials';
import { getMaterialImage } from '@/data/materialImages';
import { cn } from '@/lib/utils';

// Generate barcode pattern
const Barcode = ({ className }: { className?: string }) => {
  const bars = Array.from({ length: 24 }, () => ({
    height: Math.random() > 0.3 ? Math.random() * 12 + 6 : 18,
    width: Math.random() > 0.5 ? 2 : 1,
  }));
  
  return (
    <div className={cn("flex items-end gap-px", className)}>
      {bars.map((bar, i) => (
        <div key={i} className="bg-foreground" style={{ height: bar.height, width: bar.width }} />
      ))}
    </div>
  );
};

// Define characteristics based on material properties
const getCharacteristics = (material: Material): string[] => {
  const chars: string[] = [];
  
  if (material.category === 'metals') {
    chars.push('CONDUCTIVE', 'DURABLE');
    if (material.id.includes('stainless') || material.id === 'titanium') chars.push('CORROSION_RES');
    if (material.id === 'titanium' || material.id === 'magnesium') chars.push('LIGHTWEIGHT');
  }
  
  if (material.category === 'plastics') {
    chars.push('LIGHTWEIGHT', 'MOLDABLE');
    if (material.id.includes('pp') || material.id === 'polypropylene' || material.id === 'hdpe') chars.push('CHEM_RESISTANT');
    if (material.id === 'tpu' || material.id === 'silicone') chars.push('FLEXIBLE');
    if (material.id === 'polycarbonate' || material.id === 'abs') chars.push('IMPACT_RES');
  }
  
  if (material.category === 'bio-based') {
    chars.push('RENEWABLE', 'BIODEGRADABLE');
    if (material.id === 'bamboo' || material.id === 'cork') chars.push('WATER_RES');
  }
  
  if (material.category === 'ceramics-glass') {
    chars.push('HEAT_RES', 'SCRATCH_RES');
    if (material.id === 'carbon-fiber') chars.push('HIGH_STRENGTH');
  }
  
  if (material.category === 'electronics') chars.push('HIGH_TECH', 'SPECIALIZED');
  if (material.impactLevel === 'low-impact') chars.push('ECO_FRIENDLY');
  if (material.gwp < 0) chars.push('CARBON_NEG');
  
  return chars;
};

// Get use cases
const getUseCases = (material: Material): string => {
  const useCases: Record<string, string> = {
    'aluminum-primary': 'AEROSPACE | AUTO_BODY | ELECTRONICS',
    'aluminum-recycled': 'BEVERAGE_CANS | AUTO_PARTS | FACADES',
    'steel-stainless-304': 'APPLIANCES | MEDICAL | FURNITURE',
    'steel-mild': 'STRUCTURAL | CHASSIS | FABRICATION',
    'copper-primary': 'WIRING | HEAT_EXCHANGE | PLUMBING',
    'abs': 'CONSUMER_GOODS | AUTO_TRIM | HOUSINGS',
    'polycarbonate': 'SAFETY_GLASS | PHONE_CASES | HEADLIGHTS',
    'bamboo': 'FLOORING | FURNITURE | TEXTILES',
    'pla': '3D_PRINT | PACKAGING | TABLEWARE',
    'carbon-fiber': 'AEROSPACE | SPORTS_CARS | BICYCLES',
  };
  
  return useCases[material.id] || 'INDUSTRIAL_APPLICATIONS';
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

// Material Card - Industrial Inspection Tag Style
function MaterialCard({ material, onClick }: { material: Material; onClick: () => void }) {
  const characteristics = getCharacteristics(material);
  const useCases = getUseCases(material);
  const materialImage = getMaterialImage(material.id);
  const materialCode = material.id.substring(0, 8).toUpperCase().replace(/-/g, '');
  
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full text-left bg-card border-2 border-foreground overflow-hidden group",
        "transition-all duration-150 hover:shadow-brutal hover:-translate-x-1 hover:-translate-y-1",
        "focus:outline-none focus:ring-2 focus:ring-primary"
      )}
    >
      {/* Material Image with overlay */}
      {materialImage && (
        <div className="relative h-28 w-full overflow-hidden border-b-2 border-foreground">
          <img 
            src={materialImage} 
            alt={material.name}
            className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-300"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-card to-transparent" />
          
          {/* Gate number overlay */}
          <div className="absolute top-2 right-2 gate-number text-[10px]">
            {categoryLabels[material.category].substring(0, 3).toUpperCase()}
          </div>
          
          {/* Arrow icon */}
          <div className="absolute bottom-2 right-2 w-8 h-8 bg-primary flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <ArrowUpRight className="h-5 w-5 text-primary-foreground" strokeWidth={3} />
          </div>
        </div>
      )}
      
      <div className="p-4">
        {/* Header with material code */}
        <div className="flex items-start justify-between mb-3">
          <div>
            <span className="code-label block mb-0.5">MATERIAL_ID</span>
            <span className="text-xs font-bold text-muted-foreground">{materialCode}</span>
          </div>
          {material.impactLevel === 'low-impact' && (
            <Badge className="bg-success text-success-foreground text-[9px] font-bold px-2 py-0.5 rounded-none">
              ECO
            </Badge>
          )}
        </div>
        
        {/* Material Name - DEXT style large text */}
        <h3 className="text-lg font-extrabold tracking-tight uppercase mb-3 leading-tight">
          {material.name.replace(/ /g, '_')}
        </h3>
      
        {/* Metrics Grid - Industrial data display */}
        <div className="grid grid-cols-3 gap-2 mb-3 p-2 bg-secondary/50 border border-foreground/30">
          <div className="text-center">
            <span className="code-label block mb-0.5">CO₂</span>
            <span className="text-sm font-bold">{formatValue(material.gwp)}</span>
          </div>
          <div className="text-center border-x border-foreground/30">
            <span className="code-label block mb-0.5">H₂O</span>
            <span className="text-sm font-bold">{formatValue(material.water)}</span>
          </div>
          <div className="text-center">
            <span className="code-label block mb-0.5">MJ</span>
            <span className="text-sm font-bold">{formatValue(material.energy)}</span>
          </div>
        </div>
        
        {/* Characteristics - Tag style */}
        <div className="flex flex-wrap gap-1 mb-3">
          {characteristics.slice(0, 2).map((char) => (
            <span key={char} className="text-[9px] font-bold px-1.5 py-0.5 bg-muted text-muted-foreground">
              {char}
            </span>
          ))}
          {characteristics.length > 2 && (
            <span className="text-[9px] font-bold px-1.5 py-0.5 bg-muted text-muted-foreground">
              +{characteristics.length - 2}
            </span>
          )}
        </div>
        
        {/* Use Cases */}
        <p className="text-[10px] text-muted-foreground font-medium tracking-wide line-clamp-1">
          {useCases}
        </p>
      </div>
      
      {/* Bottom barcode strip */}
      <div className="px-4 py-2 border-t border-dashed border-foreground/50 flex items-center justify-between">
        <Barcode className="h-4 opacity-40" />
        <span className="text-[8px] font-mono text-muted-foreground">
          REF:{material.id.substring(0, 6).toUpperCase()}
        </span>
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

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-lg overflow-y-auto bg-card border-l-2 border-foreground rounded-none">
        <SheetHeader className="pb-4 border-b-2 border-foreground">
          <div className="flex items-center justify-between">
            <SheetTitle className="text-xl font-extrabold tracking-tight uppercase">
              {material.name.replace(/ /g, '_')}
            </SheetTitle>
            <span className="gate-number text-xs">{material.category.substring(0, 3).toUpperCase()}</span>
          </div>
          <SheetDescription className="flex items-center gap-2 mt-2">
            <Badge className="bg-secondary text-secondary-foreground text-xs font-bold rounded-none">
              {categoryLabels[material.category]}
            </Badge>
            {material.impactLevel === 'low-impact' && (
              <Badge className="bg-success text-success-foreground text-xs font-bold rounded-none">
                ECO_CERTIFIED
              </Badge>
            )}
          </SheetDescription>
        </SheetHeader>
        
        <div className="space-y-6 mt-6">
          {/* Environmental Impact - Large metrics */}
          <div>
            <h4 className="code-label mb-4">ENVIRONMENTAL_IMPACT /KG</h4>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-4 bg-secondary/50 border-2 border-foreground">
                <span className="code-label block mb-2">CARBON_FOOTPRINT</span>
                <span className="hero-metric text-success">{formatValue(Math.abs(material.gwp))}</span>
                <span className="text-xs text-muted-foreground block mt-1">kg CO₂ eq</span>
              </div>
              
              <div className="p-4 bg-secondary/50 border-2 border-foreground">
                <span className="code-label block mb-2">WATER_USAGE</span>
                <span className="hero-metric text-info">{formatValue(material.water)}</span>
                <span className="text-xs text-muted-foreground block mt-1">liters</span>
              </div>
              
              <div className="p-4 bg-secondary/50 border-2 border-foreground">
                <span className="code-label block mb-2">ENERGY</span>
                <span className="hero-metric text-warning">{formatValue(material.energy)}</span>
                <span className="text-xs text-muted-foreground block mt-1">megajoules</span>
              </div>
              
              <div className="p-4 bg-secondary/50 border-2 border-foreground">
                <span className="code-label block mb-2">TOXICITY</span>
                <span className="text-3xl font-bold text-destructive">{material.toxicity.toExponential(1)}</span>
                <span className="text-xs text-muted-foreground block mt-1">CTUh</span>
              </div>
            </div>
          </div>
          
          {/* Characteristics */}
          <div className="border-t-2 border-dashed border-foreground pt-6">
            <h4 className="code-label mb-3">CHARACTERISTICS</h4>
            <div className="flex flex-wrap gap-2">
              {characteristics.map((char) => (
                <span key={char} className="text-xs font-bold px-2 py-1 bg-accent text-accent-foreground">
                  {char}
                </span>
              ))}
            </div>
          </div>
          
          {/* Applications */}
          <div className="border-t-2 border-dashed border-foreground pt-6">
            <h4 className="code-label mb-3">COMMON_APPLICATIONS</h4>
            <p className="text-sm font-medium">{useCases}</p>
          </div>
          
          {/* Alternative */}
          {alternativeMaterial && (
            <div className="border-t-2 border-foreground pt-6">
              <div className="p-4 bg-primary/10 border-2 border-primary">
                <h4 className="code-label mb-2 text-primary">SUGGESTED_ALTERNATIVE</h4>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-bold">{alternativeMaterial.name.replace(/ /g, '_')}</p>
                    <p className="text-xs text-muted-foreground">
                      {((1 - alternativeMaterial.gwp / material.gwp) * 100).toFixed(0)}% LOWER_CARBON
                    </p>
                  </div>
                  <Badge className="bg-success text-success-foreground font-bold rounded-none">
                    LOWER_IMPACT
                  </Badge>
                </div>
              </div>
            </div>
          )}
        </div>
        
        {/* Footer barcode */}
        <div className="mt-8 pt-4 border-t-2 border-dashed border-foreground flex items-center justify-between">
          <Barcode className="h-5 opacity-40" />
          <span className="text-[9px] font-mono text-muted-foreground">
            DOC_ID: MAT-{material.id.substring(0, 8).toUpperCase()}
          </span>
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

  return (
    <div className="min-h-screen bg-background p-6 md:p-8">
      {/* Grid background */}
      <div className="fixed inset-0 grid-lines opacity-30 pointer-events-none" />
      
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-8 relative">
        <div className="flex items-start justify-between">
          <div>
            <span className="code-label block mb-2">CATALOG</span>
            <h1 className="text-4xl font-extrabold tracking-tight uppercase">MATERIAL_LIBRARY</h1>
            <p className="text-muted-foreground mt-2 font-medium">
              {materials.length}+ MATERIALS WITH ENVIRONMENTAL IMPACT DATA
            </p>
          </div>
          <div className="text-right">
            <span className="code-label block mb-1">RECORDS</span>
            <span className="text-3xl font-bold">{filteredMaterials.length}</span>
          </div>
        </div>
      </div>
      
      {/* Search and Filters */}
      <div className="max-w-7xl mx-auto mb-6 relative">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" strokeWidth={3} />
            <Input
              placeholder="SEARCH_MATERIALS..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-11 h-12 bg-card border-2 border-foreground font-mono uppercase focus:border-primary focus:ring-0 rounded-none"
            />
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button 
                variant="outline" 
                className="h-12 gap-2 border-2 border-foreground hover:bg-secondary font-bold uppercase tracking-wider rounded-none"
              >
                <Filter className="h-4 w-4" strokeWidth={3} />
                FILTER
                {selectedCharacteristics.length > 0 && (
                  <Badge className="ml-1 bg-primary text-primary-foreground rounded-none">
                    {selectedCharacteristics.length}
                  </Badge>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64 max-h-80 overflow-y-auto border-2 border-foreground rounded-none">
              {allCharacteristics.map((char) => (
                <DropdownMenuCheckboxItem
                  key={char}
                  checked={selectedCharacteristics.includes(char)}
                  onCheckedChange={() => toggleCharacteristic(char)}
                  className="font-mono text-sm"
                >
                  {char}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          
          {(searchQuery || selectedCharacteristics.length > 0) && (
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={clearFilters}
              className="h-12 w-12 border-2 border-foreground hover:bg-destructive hover:text-destructive-foreground rounded-none"
            >
              <X className="h-5 w-5" strokeWidth={3} />
            </Button>
          )}
        </div>
        
        {selectedCharacteristics.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-3">
            {selectedCharacteristics.map((char) => (
              <Badge 
                key={char} 
                className="gap-1 pr-1 bg-primary text-primary-foreground font-bold cursor-pointer hover:bg-primary/80 rounded-none"
                onClick={() => toggleCharacteristic(char)}
              >
                {char}
                <X className="h-3 w-3" />
              </Badge>
            ))}
          </div>
        )}
      </div>
      
      {/* Category Sections */}
      <div className="max-w-7xl mx-auto space-y-6 relative">
        {categoryOrder.map((category) => {
          const categoryMaterials = filteredMaterials.filter(m => m.category === category);
          if (categoryMaterials.length === 0) return null;
          
          return (
            <Collapsible
              key={category}
              defaultOpen={searchQuery !== '' || selectedCharacteristics.length > 0}
              className="group"
            >
              <CollapsibleTrigger asChild>
                <button className="w-full flex items-center justify-between p-4 bg-card border-2 border-foreground transition-all duration-150 hover:bg-secondary focus:outline-none focus:ring-2 focus:ring-primary">
                  <div className="flex items-center gap-4">
                    <span className="gate-number">{category.substring(0, 3).toUpperCase()}</span>
                    <div className="text-left">
                      <h2 className="text-lg font-extrabold uppercase tracking-tight">
                        {categoryLabels[category].replace(/ /g, '_')}
                      </h2>
                      <p className="text-xs text-muted-foreground font-medium">
                        {categoryMaterials.length} MATERIAL{categoryMaterials.length !== 1 ? 'S' : ''}
                      </p>
                    </div>
                  </div>
                  <ChevronDown className="h-6 w-6 transition-transform duration-200 group-data-[state=open]:rotate-180" strokeWidth={3} />
                </button>
              </CollapsibleTrigger>
              
              <CollapsibleContent className="pt-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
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
          <div className="text-center py-12 border-2 border-dashed border-foreground">
            <p className="text-muted-foreground font-bold uppercase">NO_MATERIALS_FOUND</p>
            <Button 
              variant="link" 
              onClick={clearFilters}
              className="mt-2 text-primary font-bold uppercase"
            >
              CLEAR_FILTERS
            </Button>
          </div>
        )}
      </div>
      
      <MaterialDetailSheet
        material={selectedMaterial}
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
      />
    </div>
  );
}
