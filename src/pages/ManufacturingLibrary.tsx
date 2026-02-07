import { useState, useMemo } from 'react';
import { Search, ChevronDown, Zap, Factory } from 'lucide-react';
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
import {
  manufacturingProcesses,
  processCategories,
  ManufacturingProcess,
  ProcessCategory,
} from '@/data/manufacturing';
import { getProcessImage } from '@/data/processImages';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip';

const categoryOrder: ProcessCategory[] = [
  'complex',
  'cut-from-solid',
  'sheet',
  'continuous',
  'thin-hollow',
  'into-solid',
  'advanced',
  'finishing',
];

const formatValue = (value: number): string => {
  if (value === 0) return '0';
  const absValue = Math.abs(value);
  if (absValue >= 1000) return `${(value / 1000).toFixed(1)}K`;
  if (absValue < 0.01) return value.toExponential(1);
  return value.toFixed(1);
};

// Data Quality Indicator
function DataQualityIndicator({ quality, showLabel = false }: { quality: 1 | 2 | 3; showLabel?: boolean }) {
  const labels = { 3: 'High', 2: 'Medium', 1: 'Estimated' };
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
            {showLabel && (
              <span className={cn(
                'text-[10px] ml-1.5 font-medium',
                quality === 3 ? 'text-success' : quality === 2 ? 'text-warning' : 'text-muted-foreground'
              )}>
                {labels[quality]}
              </span>
            )}
          </div>
        </TooltipTrigger>
        <TooltipContent side="top" className="text-xs">
          <p className="font-medium">{labels[quality]} Data</p>
          <p className="text-muted-foreground">
            {quality === 3 && 'Primary source (Gutowski, Ecoinvent)'}
            {quality === 2 && 'Literature values (IDEMAT, Ashby)'}
            {quality === 1 && 'Estimated from similar processes'}
          </p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

// Process Card
function ProcessCard({ process, onClick }: { process: ManufacturingProcess; onClick: () => void }) {
  const gwp = process.energy * process.gwpFactor;
  const processImage = getProcessImage(process.id);

  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full text-left bg-card border border-foreground/30 overflow-hidden",
        "transition-all hover:border-foreground focus:outline-none focus:border-primary"
      )}
    >
      {/* Process Image or Category Header */}
      <div className="relative h-24 w-full overflow-hidden border-b border-foreground/20">
        {processImage ? (
          <img 
            src={processImage} 
            alt={process.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-secondary/50 flex items-center justify-center">
            <Factory className="h-8 w-8 text-muted-foreground/50" />
          </div>
        )}
        <div className="absolute top-2 right-2 flex items-center gap-1.5">
          {process.hasWasteFactor && (
            <Badge className="bg-warning/20 text-warning text-[10px] font-medium px-2 py-0.5">
              Subtractive
            </Badge>
          )}
        </div>
        <div className="absolute bottom-2 right-2">
          <div className="bg-background/80 backdrop-blur-sm rounded px-1.5 py-0.5">
            <DataQualityIndicator quality={process.dataQuality} />
          </div>
        </div>
      </div>

      <div className="p-4">
        {/* Process Name */}
        <h3 className="font-bold text-sm mb-3 line-clamp-1">{process.name}</h3>

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 gap-2 mb-3 text-center">
          <div className="bg-secondary/50 py-2 px-1">
            <span className="text-[10px] text-muted-foreground block">Energy</span>
            <span className="text-xs font-bold">{formatValue(process.energy)}</span>
            <span className="text-[10px] text-muted-foreground block">MJ/kg</span>
          </div>
          <div className="bg-secondary/50 py-2 px-1">
            <span className="text-[10px] text-muted-foreground block">CO₂</span>
            <span className="text-xs font-bold">{formatValue(gwp)}</span>
            <span className="text-[10px] text-muted-foreground block">kg/kg</span>
          </div>
        </div>

        {/* Source tag */}
        <div className="flex flex-wrap gap-1">
          {process.source && (
            <span className="text-[10px] px-2 py-0.5 bg-secondary text-muted-foreground truncate max-w-full">
              {process.source}
            </span>
          )}
        </div>
      </div>
    </button>
  );
}

// Process Detail Sheet
function ProcessDetailSheet({ process, open, onClose }: { process: ManufacturingProcess | null; open: boolean; onClose: () => void }) {
  if (!process) return null;

  const gwp = process.energy * process.gwpFactor;

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-md overflow-y-auto bg-card border-l border-foreground">
        <SheetHeader className="pb-4 border-b border-foreground/20">
          <SheetTitle className="text-lg font-bold">
            {process.name}
          </SheetTitle>
          <SheetDescription className="flex items-center gap-2 mt-1 flex-wrap">
            <Badge className="bg-secondary text-secondary-foreground text-xs">
              {processCategories[process.category].name}
            </Badge>
            {process.hasWasteFactor && (
              <Badge className="bg-warning/20 text-warning text-xs">
                Subtractive
              </Badge>
            )}
            <div className="flex items-center gap-1.5 ml-auto">
              <DataQualityIndicator quality={process.dataQuality} showLabel />
            </div>
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-6 mt-6">
          {/* Description */}
          <div>
            <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
              Description
            </h4>
            <p className="text-sm">{process.description}</p>
          </div>

          {/* Use Cases */}
          {process.useCases && (
            <div className="border-t border-foreground/20 pt-6">
              <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
                Common Applications
              </h4>
              <p className="text-sm">{process.useCases}</p>
            </div>
          )}

          {/* Environmental Impact */}
          <div className="border-t border-foreground/20 pt-6">
            <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3">
              Environmental Impact /kg processed
            </h4>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-4 bg-secondary/50 border border-foreground/20">
                <Zap className="h-4 w-4 text-warning mb-2" />
                <span className="text-xs text-muted-foreground block mb-1">Energy</span>
                <span className="text-2xl font-bold text-warning">{formatValue(process.energy)}</span>
                <span className="text-[10px] text-muted-foreground block">MJ/kg</span>
              </div>

              <div className="p-4 bg-secondary/50 border border-foreground/20">
                <span className="text-xs text-muted-foreground block mb-1">Carbon</span>
                <span className="text-2xl font-bold text-success">{formatValue(gwp)}</span>
                <span className="text-[10px] text-muted-foreground block">kg CO₂ eq/kg</span>
              </div>
            </div>
          </div>

          {/* Waste Factor Note */}
          {process.hasWasteFactor && (
            <div className="border-t border-foreground/20 pt-6">
              <div className="p-4 bg-warning/10 border border-warning/30">
                <h4 className="text-xs font-medium text-warning uppercase tracking-wide mb-2">
                  Waste Factor Applies
                </h4>
                <p className="text-xs text-muted-foreground">
                  This is a subtractive process. Material waste should be accounted for 
                  when calculating total environmental impact. Typical waste factors 
                  range from 10-50% depending on part geometry.
                </p>
              </div>
            </div>
          )}

          {/* Data Source */}
          {process.source && (
            <div className="border-t border-foreground/20 pt-6">
              <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
                Data Source
              </h4>
              <p className="text-sm">{process.source}</p>
            </div>
          )}

          {/* Category Info */}
          <div className="border-t border-foreground/20 pt-6">
            <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
              Category
            </h4>
            <p className="text-sm font-medium">{processCategories[process.category].name}</p>
            <p className="text-xs text-muted-foreground mt-1">
              {processCategories[process.category].description}
            </p>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

export default function ManufacturingLibrary() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProcess, setSelectedProcess] = useState<ManufacturingProcess | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [expandedCategories, setExpandedCategories] = useState<ProcessCategory[]>([]);

  const filteredProcesses = useMemo(() => {
    return manufacturingProcesses.filter((process) => {
      const searchLower = searchQuery.toLowerCase();
      const matchesSearch = searchQuery === '' ||
        process.name.toLowerCase().includes(searchLower) ||
        process.description.toLowerCase().includes(searchLower) ||
        processCategories[process.category].name.toLowerCase().includes(searchLower) ||
        (process.useCases && process.useCases.toLowerCase().includes(searchLower));

      return matchesSearch;
    });
  }, [searchQuery]);

  const handleCardClick = (process: ManufacturingProcess) => {
    setSelectedProcess(process);
    setSheetOpen(true);
  };

  const toggleCategory = (category: ProcessCategory) => {
    setExpandedCategories(prev =>
      prev.includes(category) ? prev.filter(c => c !== category) : [...prev, category]
    );
  };

  // Group processes by category
  const processesByCategory = useMemo(() => {
    const grouped: Partial<Record<ProcessCategory, ManufacturingProcess[]>> = {};

    categoryOrder.forEach(cat => {
      grouped[cat] = [];
    });

    filteredProcesses.forEach(process => {
      if (grouped[process.category]) {
        grouped[process.category]!.push(process);
      }
    });

    return grouped;
  }, [filteredProcesses]);

  return (
    <>
      <SEO
        title="Manufacturing Process Database - 88+ Processes with Energy & Carbon Data"
        description="Comprehensive manufacturing process database with energy consumption and carbon emissions data. CNC machining, injection molding, die casting, 3D printing, and more. Essential data for sustainable product design and LCA."
        keywords="manufacturing processes database, process energy consumption, manufacturing carbon footprint, injection molding LCA, CNC machining energy, die casting emissions, 3D printing environmental impact, sustainable manufacturing, process selection, DFM sustainability"
        canonicalPath="/processes"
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
          <span className="text-xs text-primary-foreground/70 uppercase tracking-wide block mb-2">Catalog</span>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-primary-foreground">
            Manufacturing Processes
          </h1>
          <p className="text-primary-foreground/80 font-bold mt-4 max-w-xl">
            {manufacturingProcesses.length}+ processes with energy & carbon data
          </p>
          <div className="mt-6 flex items-center gap-4">
            <span className="text-primary-foreground/70 text-sm">Showing</span>
            <span className="text-3xl font-bold text-primary-foreground">{filteredProcesses.length}</span>
            <span className="text-primary-foreground/70 text-sm">results</span>
          </div>
        </div>
      </div>

      <div className="p-6 md:p-8">

      {/* Search */}
      <div className="max-w-6xl mx-auto mb-6">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search processes or use cases..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 h-10 bg-card border-foreground/30 focus:border-primary"
          />
        </div>
      </div>

      {/* Process Categories */}
      <div className="max-w-6xl mx-auto space-y-4">
        {categoryOrder.map((categoryId) => {
          const category = processCategories[categoryId];
          const categoryProcesses = processesByCategory[categoryId] || [];
          const isExpanded = expandedCategories.includes(categoryId);

          if (categoryProcesses.length === 0) return null;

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
                    {categoryProcesses.length}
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
                  {categoryProcesses.map((process) => (
                    <ProcessCard
                      key={process.id}
                      process={process}
                      onClick={() => handleCardClick(process)}
                    />
                  ))}
                </div>
              </CollapsibleContent>
            </Collapsible>
          );
        })}
      </div>

      {/* Detail Sheet */}
      <ProcessDetailSheet
        process={selectedProcess}
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
      />
      </div>
    </div>
    </>
  );
}
