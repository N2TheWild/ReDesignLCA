import { useState, useMemo } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Paintbrush, Check, ChevronsUpDown, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { cn } from '@/lib/utils';
import {
  finishingCategoryLabels,
  finishingCategoryOrder,
  getFinishingsByCategory,
  getFinishingById,
} from '@/data/finishing';

interface FinishingSelectorProps {
  coatingId: string | null;
  surfaceArea: number;
  onCoatingChange: (coatingId: string | null) => void;
  onSurfaceAreaChange: (surfaceArea: number) => void;
  compact?: boolean;
}

export const FinishingSelector = ({
  coatingId,
  surfaceArea,
  onCoatingChange,
  onSurfaceAreaChange,
  compact = false,
}: FinishingSelectorProps) => {
  const [open, setOpen] = useState(false);
  const selectedCoating = coatingId ? getFinishingById(coatingId) : null;

  // Get all coatings grouped by category for the command list
  const groupedCoatings = useMemo(() => {
    return finishingCategoryOrder.map((category) => ({
      category,
      label: finishingCategoryLabels[category],
      coatings: getFinishingsByCategory(category),
    })).filter(group => group.coatings.length > 0);
  }, []);

  if (compact) {
    return (
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 min-w-[180px]">
          <Label className="text-xs text-muted-foreground mb-1.5 block">Coating Type</Label>
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                role="combobox"
                aria-expanded={open}
                className="w-full h-9 justify-between text-sm font-normal"
              >
                <span className="truncate">
                  {selectedCoating ? selectedCoating.name : 'Select coating...'}
                </span>
                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[280px] p-0" align="start">
              <Command>
                <CommandInput placeholder="Search coatings..." />
                <CommandList className="max-h-64">
                  <CommandEmpty>No coating found.</CommandEmpty>
                  {groupedCoatings.map((group) => (
                    <CommandGroup key={group.category} heading={group.label}>
                      {group.coatings.map((coating) => (
                        <CommandItem
                          key={coating.id}
                          value={`${coating.name} ${coating.description}`}
                          onSelect={() => {
                            onCoatingChange(coating.id);
                            setOpen(false);
                          }}
                          className="text-sm"
                        >
                          <Check
                            className={cn(
                              "mr-2 h-4 w-4",
                              coatingId === coating.id ? "opacity-100" : "opacity-0"
                            )}
                          />
                          <span>{coating.name}</span>
                          {coating.vocContent !== undefined && coating.vocContent > 0 && (
                            <span className="ml-auto text-xs text-muted-foreground">
                              ({coating.vocContent} g/L VOC)
                            </span>
                          )}
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  ))}
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
        </div>
        
        <div className="w-28">
          <Label className="text-xs text-muted-foreground mb-1.5 block">Area (m²)</Label>
          <Input
            type="number"
            value={surfaceArea || ''}
            onChange={(e) => onSurfaceAreaChange(Number(e.target.value) || 0)}
            placeholder="0.00"
            min={0}
            step={0.01}
            className="h-9 text-sm"
            disabled={!coatingId || coatingId === 'none'}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-3">
        <Paintbrush className="h-4 w-4 text-primary" />
        <span className="text-sm font-medium text-foreground">Surface Finishing</span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label className="text-sm text-muted-foreground mb-2 block">Coating Type</Label>
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                role="combobox"
                aria-expanded={open}
                className="w-full justify-between font-normal"
              >
                <span className="truncate">
                  {selectedCoating ? selectedCoating.name : 'Select a coating type...'}
                </span>
                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[350px] p-0" align="start">
              <Command>
                <CommandInput placeholder="Search coatings..." />
                <CommandList className="max-h-72">
                  <CommandEmpty>No coating found.</CommandEmpty>
                  {groupedCoatings.map((group) => (
                    <CommandGroup key={group.category} heading={group.label}>
                      {group.coatings.map((coating) => (
                        <CommandItem
                          key={coating.id}
                          value={`${coating.name} ${coating.description}`}
                          onSelect={() => {
                            onCoatingChange(coating.id);
                            setOpen(false);
                          }}
                        >
                          <Check
                            className={cn(
                              "mr-2 h-4 w-4 shrink-0",
                              coatingId === coating.id ? "opacity-100" : "opacity-0"
                            )}
                          />
                          <div className="flex flex-col gap-0.5 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-medium truncate">{coating.name}</span>
                              {coating.vocContent !== undefined && (
                                <span className={cn(
                                  "text-xs px-1.5 py-0.5 rounded shrink-0",
                                  coating.vocContent === 0 
                                    ? 'bg-primary/20 text-primary' 
                                    : coating.vocContent <= 100 
                                      ? 'bg-amber-500/20 text-amber-600'
                                      : 'bg-destructive/20 text-destructive'
                                )}>
                                  {coating.vocContent === 0 ? 'Zero VOC' : `${coating.vocContent} g/L`}
                                </span>
                              )}
                            </div>
                            <span className="text-xs text-muted-foreground truncate">{coating.description}</span>
                          </div>
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  ))}
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
        </div>

        <div>
          <Label className="text-sm text-muted-foreground mb-2 block">Surface Area (m²)</Label>
          <Input
            type="number"
            value={surfaceArea || ''}
            onChange={(e) => onSurfaceAreaChange(Number(e.target.value) || 0)}
            placeholder="Enter surface area..."
            min={0}
            step={0.01}
            disabled={!coatingId || coatingId === 'none'}
          />
          <p className="text-xs text-muted-foreground mt-1.5">
            Total coated surface area for this component
          </p>
        </div>
      </div>

      {selectedCoating && selectedCoating.id !== 'none' && surfaceArea > 0 && (
        <div className="rounded-xl bg-muted/30 p-3 text-sm">
          <p className="text-muted-foreground">
            Estimated finishing impact:{' '}
            <span className="text-foreground font-medium">
              {(selectedCoating.gwp * surfaceArea).toFixed(2)} kg CO₂e
            </span>
            {' • '}
            <span className="text-foreground font-medium">
              {(selectedCoating.energy * surfaceArea).toFixed(1)} MJ
            </span>
          </p>
        </div>
      )}
    </div>
  );
};
