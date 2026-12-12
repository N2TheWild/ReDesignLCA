import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface IndicatorCardProps {
  title: string;
  value: number;
  unit: string;
  text?: string; // shown instead of the number (e.g. a relative level)
  note?: string; // small line under the value
  icon: LucideIcon;
  variant: 'gwp' | 'energy' | 'water' | 'toxicity';
  isNegative?: boolean;
  size?: 'default' | 'large';
  whiteBackground?: boolean;
}

const variantStyles = {
  gwp: 'bg-impact-gwp/10 border-impact-gwp/30',
  energy: 'bg-impact-energy/10 border-impact-energy/30',
  water: 'bg-impact-water/10 border-impact-water/30',
  toxicity: 'bg-impact-toxicity/10 border-impact-toxicity/30',
};

const valueColors = {
  gwp: 'text-impact-gwp',
  energy: 'text-impact-energy',
  water: 'text-impact-water',
  toxicity: 'text-impact-toxicity',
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
  size = 'default',
  whiteBackground = false,
  text,
  note,
}: IndicatorCardProps) {
  const formattedValue = formatValue(value, variant);

  return (
    <div
      className={cn(
        'relative rounded-xl border p-6 transition-all hover:shadow-md',
        'bg-muted-foreground border-muted-foreground/50'
      )}
    >
      <div className="flex flex-col h-full">
        {/* Icon and Title */}
        <div className="flex items-center gap-3 mb-4">
          <Icon className={cn('h-5 w-5', iconStyles[variant])} strokeWidth={1.5} />
          <p className="text-sm font-medium text-white/80">{title}</p>
        </div>
        
        {/* Hero Number */}
        <div className="flex-1 flex flex-col justify-end">
          <div className="flex items-baseline gap-2">
            <span className={cn(
              'font-bold tracking-tight animate-fade-in',
              valueColors[variant],
              size === 'large' ? 'text-5xl md:text-6xl' : 'text-3xl md:text-4xl'
            )}>
              {text ?? <>{isNegative && value !== 0 && '-'}{formattedValue}</>}
            </span>
            <span className="text-sm text-white/70 font-medium">{unit}</span>
          </div>
          {isNegative && value !== 0 && (
            <div className="mt-2">
              <p className="text-sm font-semibold text-success">Stores carbon ↓</p>
              <p className="text-xs text-white/70">Released again if landfilled or burned</p>
            </div>
          )}
          {note && <p className="text-xs text-white/70 mt-2">{note}</p>}
        </div>
      </div>
    </div>
  );
}
