import { useState } from 'react';
import { Plus, X, Wrench, Percent } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  manufacturingProcesses,
  getProcessById,
  ManufacturingProcess,
} from '@/data/manufacturing';

interface ProcessSelectorProps {
  processes: { processId: string }[];
  wasteFactor: number;
  onProcessesChange: (processes: { processId: string }[]) => void;
  onWasteFactorChange: (wasteFactor: number) => void;
  disabled?: boolean;
}

export const ProcessSelector = ({
  processes,
  wasteFactor,
  onProcessesChange,
  onWasteFactorChange,
  disabled = false,
}: ProcessSelectorProps) => {
  const [isOpen, setIsOpen] = useState(false);

  const addProcess = (process: ManufacturingProcess) => {
    onProcessesChange([...processes, { processId: process.id }]);
    setIsOpen(false);
  };

  const removeProcess = (index: number) => {
    const newProcesses = processes.filter((_, i) => i !== index);
    onProcessesChange(newProcesses);
    
    // Clear waste factor if no CNC machining processes remain
    const hasCNC = newProcesses.some(p => p.processId === 'cnc-machining');
    if (!hasCNC && wasteFactor > 0) {
      onWasteFactorChange(0);
    }
  };

  const hasCNCProcess = processes.some(p => p.processId === 'cnc-machining');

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
        <Popover open={isOpen} onOpenChange={setIsOpen}>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="sm" className="h-7 text-xs">
              <Plus className="h-3 w-3 mr-1" />
              Add Process
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-56 p-2" align="start">
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground px-2 py-1">
                Manufacturing Processes
              </p>
              {manufacturingProcesses.map((process) => (
                <button
                  key={process.id}
                  onClick={() => addProcess(process)}
                  className="w-full text-left px-2 py-1.5 text-sm rounded-md hover:bg-muted flex justify-between items-center"
                >
                  <span>{process.name}</span>
                  <span className="text-xs text-muted-foreground">
                    {process.energy} MJ/kg
                  </span>
                </button>
              ))}
            </div>
          </PopoverContent>
        </Popover>
      )}

      {/* Waste factor input for CNC */}
      {hasCNCProcess && (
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
