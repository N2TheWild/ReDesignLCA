import { useState } from 'react';
import { Plus, X, Wrench, Percent, ChevronRight, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
  manufacturingProcesses,
  getProcessById,
  getProcessesByCategory,
  processCategories,
  ManufacturingProcess,
  ProcessCategory,
  processHasWasteFactor,
} from '@/data/manufacturing';

interface ProcessSelectorProps {
  processes: { processId: string }[];
  wasteFactor: number;
  onProcessesChange: (processes: { processId: string }[]) => void;
  onWasteFactorChange: (wasteFactor: number) => void;
  disabled?: boolean;
}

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

export const ProcessSelector = ({
  processes,
  wasteFactor,
  onProcessesChange,
  onWasteFactorChange,
  disabled = false,
}: ProcessSelectorProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [expandedCategory, setExpandedCategory] = useState<ProcessCategory | null>('complex');
  const [search, setSearch] = useState('');

  const normalizedSearch = search.trim().toLowerCase();
  const filterProcesses = (list: ManufacturingProcess[]) =>
    normalizedSearch
      ? list.filter(
          (p) =>
            p.name.toLowerCase().includes(normalizedSearch) ||
            p.category.toLowerCase().includes(normalizedSearch)
        )
      : list;

  const addProcess = (process: ManufacturingProcess) => {
    onProcessesChange([...processes, { processId: process.id }]);
    setIsOpen(false);
  };

  const removeProcess = (index: number) => {
    const newProcesses = processes.filter((_, i) => i !== index);
    onProcessesChange(newProcesses);
    
    // Clear waste factor if no subtractive processes remain
    const hasWasteProcess = newProcesses.some(p => processHasWasteFactor(p.processId));
    if (!hasWasteProcess && wasteFactor > 0) {
      onWasteFactorChange(0);
    }
  };

  // Check if any selected process has waste factor
  const hasWasteFactorProcess = processes.some(p => processHasWasteFactor(p.processId));

  const getDataQualityLabel = (quality: 1 | 2 | 3) => {
    switch (quality) {
      case 3: return 'High';
      case 2: return 'Med';
      case 1: return 'Est';
    }
  };

  return (
    <div className="space-y-2">
      {/* Process badges */}
      <div className="flex flex-wrap gap-1">
        {processes.map((entry, index) => {
          const process = getProcessById(entry.processId);
          return (
            <Badge
              key={index}
              variant="secondary"
              className="text-xs flex items-center gap-1 pr-1"
            >
              <Wrench className="h-3 w-3" />
              {process?.name || entry.processId}
              {!disabled && (
                <button
                  onClick={() => removeProcess(index)}
                  className="ml-1 hover:bg-muted rounded-full p-0.5"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </Badge>
          );
        })}
      </div>

      {/* Add process button */}
      {!disabled && (
        <Popover
          open={isOpen}
          onOpenChange={(open) => {
            setIsOpen(open);
            if (!open) setSearch('');
          }}
        >
          <PopoverTrigger asChild>
            <Button variant="ghost" size="sm" className="h-7 text-xs">
              <Plus className="h-3 w-3 mr-1" />
              Add Process
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-96 p-0" align="start">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search processes..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-10 pl-8 pr-3 border-0 border-b rounded-none focus-visible:ring-0 focus-visible:ring-offset-0"
              />
            </div>
            <ScrollArea className="h-80">
              <div className="p-2 space-y-1">
                {categoryOrder.map((categoryId) => {
                  const category = processCategories[categoryId];
                  const categoryProcesses = filterProcesses(
                    getProcessesByCategory(categoryId)
                  );
                  if (categoryProcesses.length === 0) return null;
                  const isExpanded =
                    normalizedSearch.length > 0 || expandedCategory === categoryId;
                  const toggleCategory = (open: boolean) =>
                    setExpandedCategory(open ? categoryId : null);

                  return (
                    <Collapsible
                      key={categoryId}
                      open={isExpanded}
                      onOpenChange={toggleCategory}
                    >
                      <CollapsibleTrigger className="w-full flex items-center justify-between px-2 py-1.5 text-sm font-medium hover:bg-muted rounded-md">
                        <span>{category.name}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground">
                            {categoryProcesses.length}
                          </span>
                          <ChevronRight
                            className={`h-4 w-4 text-muted-foreground transition-transform ${
                              isExpanded ? 'rotate-90' : ''
                            }`}
                          />
                        </div>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <div className="pl-2 space-y-0.5 mt-1">
                          {categoryProcesses.map((process) => (
                            <button
                              key={process.id}
                              onClick={() => addProcess(process)}
                              className="w-full text-left px-2 py-1.5 text-sm rounded-md hover:bg-muted flex justify-between items-center group"
                            >
                              <span className="truncate pr-2">{process.name}</span>
                              <div className="flex items-center gap-2 flex-shrink-0">
                                <span className="text-xs text-muted-foreground">
                                  {process.energy} MJ/kg
                                </span>
                                <span
                                  className={`text-[10px] px-1 rounded ${
                                    process.dataQuality === 3
                                      ? 'bg-success/20 text-success'
                                      : process.dataQuality === 2
                                      ? 'bg-warning/20 text-warning'
                                      : 'bg-muted text-muted-foreground'
                                  }`}
                                >
                                  {getDataQualityLabel(process.dataQuality)}
                                </span>
                              </div>
                            </button>
                          ))}
                        </div>
                      </CollapsibleContent>
                    </Collapsible>
                  );
                })}
              </div>
            </ScrollArea>
          </PopoverContent>
        </Popover>
      )}

      {/* Waste factor input for subtractive processes */}
      {hasWasteFactorProcess && (
        <div className="flex items-center gap-2 pt-1">
          <Percent className="h-3 w-3 text-muted-foreground" />
          <span className="text-xs text-muted-foreground">Waste:</span>
          <Input
            type="number"
            value={wasteFactor}
            onChange={(e) => onWasteFactorChange(Number(e.target.value))}
            className="w-16 h-6 text-xs"
            min={0}
            max={99}
            disabled={disabled}
          />
          <span className="text-xs text-muted-foreground">%</span>
          {wasteFactor > 0 && (
            <span className="text-xs text-amber-600">
              ({(1 / (1 - wasteFactor / 100)).toFixed(1)}× material)
            </span>
          )}
        </div>
      )}
    </div>
  );
};
