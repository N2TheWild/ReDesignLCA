import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { materials, Material } from '@/data/materials';
import { Leaf, AlertTriangle, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MaterialSelectorProps {
  value: string;
  onValueChange: (value: string) => void;
}

const categoryIcons = {
  'high-impact': AlertTriangle,
  'low-impact': Leaf,
  'neutral': Minus,
};

const categoryStyles = {
  'high-impact': 'text-destructive',
  'low-impact': 'text-success',
  'neutral': 'text-muted-foreground',
};

export function MaterialSelector({ value, onValueChange }: MaterialSelectorProps) {
  const selectedMaterial = materials.find((m) => m.id === value);

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-foreground">
        Select Material
      </label>
      <Select value={value} onValueChange={onValueChange}>
        <SelectTrigger className="h-12 bg-card border-border hover:border-primary/50 transition-colors">
          <SelectValue placeholder="Choose a material..." />
        </SelectTrigger>
        <SelectContent className="bg-card border-border">
          {materials.map((material) => {
            const Icon = categoryIcons[material.category];
            return (
              <SelectItem
                key={material.id}
                value={material.id}
                className="cursor-pointer focus:bg-secondary"
              >
                <div className="flex items-center gap-2.5">
                  <Icon
                    className={cn('h-4 w-4', categoryStyles[material.category])}
                    strokeWidth={1.5}
                  />
                  <span>{material.name}</span>
                </div>
              </SelectItem>
            );
          })}
        </SelectContent>
      </Select>
      {selectedMaterial && (
        <p className="text-xs text-muted-foreground">
          {selectedMaterial.category === 'high-impact' && 'High environmental impact material'}
          {selectedMaterial.category === 'low-impact' && 'Low environmental impact material'}
          {selectedMaterial.category === 'neutral' && 'Moderate environmental impact'}
        </p>
      )}
    </div>
  );
}
