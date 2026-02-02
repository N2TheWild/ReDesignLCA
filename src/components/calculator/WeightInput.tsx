import { Input } from '@/components/ui/input';
import { Scale } from 'lucide-react';

interface WeightInputProps {
  value: number;
  onChange: (value: number) => void;
}

export function WeightInput({ value, onChange }: WeightInputProps) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-foreground">
        Weight (kg)
      </label>
      <div className="relative">
        <Scale className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
        <Input
          type="number"
          min={0}
          step={0.1}
          value={value || ''}
          onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
          placeholder="Enter weight..."
          className="h-12 pl-10 bg-card border-border hover:border-primary/50 focus:border-primary transition-colors"
        />
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
          kg
        </span>
      </div>
      <p className="text-xs text-muted-foreground">
        Enter the total weight of material in your product
      </p>
    </div>
  );
}
