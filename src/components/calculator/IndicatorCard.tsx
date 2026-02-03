import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface IndicatorCardProps {
  title: string;
  value: number;
  unit: string;
  icon: LucideIcon;
  variant: 'gwp' | 'energy' | 'water' | 'toxicity';
  isNegative?: boolean;
  size?: 'default' | 'large';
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
}: IndicatorCardProps) {
  const formattedValue = formatValue(value, variant);

  // Generate timestamp for metadata feel
  const timestamp = new Date().toISOString().slice(11, 19);
  
  return (
    <div
      className={cn(
        'relative border-2 border-foreground bg-card p-6 transition-card',
        variantStyles[variant]
      )}
    >
      {/* Corner metadata */}
      <span className="corner-tr code-label">{timestamp}</span>
      
      <div className="flex flex-col h-full pt-4">
        {/* Icon and Title */}
        <div className="flex items-center gap-3 mb-6">
          <div className="bg-foreground p-2">
            <Icon className="h-5 w-5 text-background" strokeWidth={2} />
          </div>
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">{title}</p>
        </div>
        
        <div className="divider-dashed mb-4" />
        
        {/* Hero Number - Ultra large display */}
        <div className="flex-1 flex flex-col justify-end">
          <div className="flex items-baseline gap-2">
            <span className={cn(
              'font-bold tracking-tighter leading-none animate-fade-in',
              valueColors[variant],
              size === 'large' ? 'text-6xl md:text-7xl lg:text-8xl' : 'text-4xl md:text-5xl lg:text-6xl'
            )}>
              {isNegative && value !== 0 && '-'}
              {formattedValue}
            </span>
            <span className="text-xs text-muted-foreground font-bold uppercase tracking-widest">{unit}</span>
          </div>
          {isNegative && value !== 0 && (
            <p className="text-xs font-bold text-success mt-3 uppercase tracking-widest">↓ Carbon Negative</p>
          )}
        </div>
      </div>
    </div>
  );
}
