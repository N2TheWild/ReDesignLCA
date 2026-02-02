import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface IndicatorCardProps {
  title: string;
  value: number;
  unit: string;
  icon: LucideIcon;
  variant: 'gwp' | 'energy' | 'water' | 'toxicity';
  isNegative?: boolean;
}

const variantStyles = {
  gwp: 'border-l-impact-gwp bg-impact-gwp/5',
  energy: 'border-l-impact-energy bg-impact-energy/5',
  water: 'border-l-impact-water bg-impact-water/5',
  toxicity: 'border-l-impact-toxicity bg-impact-toxicity/5',
};

const iconStyles = {
  gwp: 'text-impact-gwp',
  energy: 'text-impact-energy',
  water: 'text-impact-water',
  toxicity: 'text-impact-toxicity',
};

// Format value with scientific notation for very small numbers
const formatValue = (value: number, variant: string): string => {
  if (value === 0) return '0';
  
  const absValue = Math.abs(value);
  
  // Use scientific notation for toxicity values or very small numbers
  if (variant === 'toxicity' || absValue < 0.001) {
    if (absValue < 0.0001) {
      return value.toExponential(2);
    }
    if (absValue < 0.01) {
      return value.toExponential(2);
    }
  }
  
  // For very large numbers, use compact notation
  if (absValue >= 1000000) {
    return value.toLocaleString('en-US', { 
      notation: 'compact',
      maximumFractionDigits: 2 
    });
  }
  
  if (absValue >= 1000) {
    return value.toLocaleString('en-US', { maximumFractionDigits: 1 });
  }
  
  return value.toLocaleString('en-US', { maximumFractionDigits: 2 });
};

export function IndicatorCard({
  title,
  value,
  unit,
  icon: Icon,
  variant,
  isNegative = false,
}: IndicatorCardProps) {
  const formattedValue = formatValue(value, variant);

  return (
    <div
      className={cn(
        'relative rounded-lg border-l-4 bg-card p-5 shadow-card transition-card hover:shadow-card-hover',
        variantStyles[variant]
      )}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-1 min-w-0 flex-1">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-semibold tracking-tight text-foreground animate-fade-in font-mono">
              {isNegative && value !== 0 && '-'}
              {formattedValue}
            </span>
            <span className="text-sm text-muted-foreground">{unit}</span>
          </div>
          {isNegative && value !== 0 && (
            <p className="text-xs font-medium text-success">Carbon Negative ↓</p>
          )}
        </div>
        <div className={cn('rounded-lg p-2.5 flex-shrink-0', `bg-${variant === 'gwp' ? 'impact-gwp' : variant === 'energy' ? 'impact-energy' : variant === 'water' ? 'impact-water' : 'impact-toxicity'}/10`)}>
          <Icon className={cn('h-5 w-5', iconStyles[variant])} strokeWidth={1.5} />
        </div>
      </div>
    </div>
  );
}
