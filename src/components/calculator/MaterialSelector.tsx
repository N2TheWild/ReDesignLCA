import { useState, useMemo } from 'react';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { materials, categoryLabels, categoryOrder, getMaterialById, MaterialCategory } from '@/data/materials';
import { Leaf, AlertTriangle, Minus, ChevronsUpDown, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MaterialSelectorProps {
  value: string;
  onValueChange: (value: string) => void;
}

const impactIcons = {
  'high-impact': AlertTriangle,
  'low-impact': Leaf,
  'neutral': Minus,
};

const impactStyles = {
  'high-impact': 'text-destructive',
  'low-impact': 'text-success',
  'neutral': 'text-muted-foreground',
};

export function MaterialSelector({ value, onValueChange }: MaterialSelectorProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  const selectedMaterial = getMaterialById(value);

  const groupedMaterials = useMemo(() => {
    const filtered = search
      ? materials.filter(m =>
          m.name.toLowerCase().includes(search.toLowerCase()) ||
          categoryLabels[m.category].toLowerCase().includes(search.toLowerCase())
        )
      : materials;

    const groups: Record<MaterialCategory, typeof materials> = {
      'metals': [],
      'plastics': [],
      'bio-based': [],
      'ceramics-glass': [],
      'electronics': [],
      'coatings': [],
    };

    filtered.forEach(material => {
      groups[material.category].push(material);
    });

    return groups;
  }, [search]);

  const hasResults = Object.values(groupedMaterials).some(group => group.length > 0);

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-foreground">
        Select Material
      </label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full h-12 justify-between bg-card border-primary text-foreground hover:border-primary hover:bg-primary/10 transition-colors font-normal"
          >
            {selectedMaterial ? (
              <div className="flex items-center gap-2.5">
                {(() => {
                  const Icon = impactIcons[selectedMaterial.impactLevel];
                  return (
                    <Icon
                      className={cn('h-4 w-4 flex-shrink-0', impactStyles[selectedMaterial.impactLevel])}
                      strokeWidth={1.5}
                    />
                  );
                })()}
                <span className="truncate">{selectedMaterial.name}</span>
              </div>
            ) : (
              <span className="text-muted-foreground">Search materials...</span>
            )}
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[400px] p-0 bg-card border-border" align="start">
          <Command shouldFilter={false}>
            <CommandInput
              placeholder="Search 100+ materials..."
              value={search}
              onValueChange={setSearch}
              className="h-11"
            />
            <CommandList className="max-h-[300px]">
              {!hasResults && (
                <CommandEmpty>No materials found.</CommandEmpty>
              )}
              {categoryOrder.map(category => {
                const categoryMaterials = groupedMaterials[category];
                if (categoryMaterials.length === 0) return null;

                return (
                  <CommandGroup key={category} heading={categoryLabels[category]}>
                    {categoryMaterials.map(material => {
                      const Icon = impactIcons[material.impactLevel];
                      return (
                        <CommandItem
                          key={material.id}
                          value={material.id}
                          onSelect={() => {
                            onValueChange(material.id);
                            setOpen(false);
                            setSearch('');
                          }}
                          className="cursor-pointer"
                        >
                          <div className="flex items-center gap-2.5 flex-1">
                            <Icon
                              className={cn('h-4 w-4 flex-shrink-0', impactStyles[material.impactLevel])}
                              strokeWidth={1.5}
                            />
                            <span className="truncate">{material.name}</span>
                          </div>
                          {value === material.id && (
                            <div className="flex items-center justify-center h-8 w-8 rounded bg-primary flex-shrink-0">
                              <Check className="h-5 w-5 text-foreground" strokeWidth={3} />
                            </div>
                          )}
                        </CommandItem>
                      );
                    })}
                  </CommandGroup>
                );
              })}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      {selectedMaterial && (
        <p className="text-xs text-muted-foreground">
          {selectedMaterial.impactLevel === 'high-impact' && 'High environmental impact material'}
          {selectedMaterial.impactLevel === 'low-impact' && 'Low environmental impact material'}
          {selectedMaterial.impactLevel === 'neutral' && 'Moderate environmental impact'}
          <span className="mx-1">•</span>
          <span className="capitalize">{categoryLabels[selectedMaterial.category]}</span>
        </p>
      )}
    </div>
  );
}
