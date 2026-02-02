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

export function IndicatorCard({
  title,
  value,
  unit,
  icon: Icon,
  variant,
  isNegative = false,
}: IndicatorCardProps) {
  const formattedValue = value === 0 
    ? '0' 
    : Math.abs(value) < 0.01 
      ? value.toExponential(2) 
      : value.toLocaleString('en-US', { maximumFractionDigits: 2 });

  return (
    <div
      className={cn(
        'relative rounded-lg border-l-4 bg-card p-5 shadow-card transition-card hover:shadow-card-hover',
        variantStyles[variant]
      )}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-semibold tracking-tight text-foreground animate-fade-in">
              {isNegative && value !== 0 && '-'}
              {formattedValue}
            </span>
            <span className="text-sm text-muted-foreground">{unit}</span>
          </div>
          {isNegative && value !== 0 && (
            <p className="text-xs font-medium text-success">Carbon Negative ↓</p>
          )}
        </div>
        <div className={cn('rounded-lg p-2.5', `bg-${variant === 'gwp' ? 'impact-gwp' : variant === 'energy' ? 'impact-energy' : variant === 'water' ? 'impact-water' : 'impact-toxicity'}/10`)}>
          <Icon className={cn('h-5 w-5', iconStyles[variant])} strokeWidth={1.5} />
        </div>
      </div>
    </div>
  );
}
