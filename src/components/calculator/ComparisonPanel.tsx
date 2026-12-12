import { Material, getMaterialById } from '@/data/materials';
import { wholeLifeGwpPerKg } from '@/lib/impact';
import { ArrowRight, Lightbulb, TrendingDown } from 'lucide-react';

interface ComparisonPanelProps {
  selectedMaterial: Material;
  weight: number;
}

const formatValue = (value: number): string => {
  if (value >= 1000000) {
    return value.toLocaleString('en-US', { notation: 'compact', maximumFractionDigits: 1 });
  }
  if (value >= 1000) {
    return value.toLocaleString('en-US', { maximumFractionDigits: 0 });
  }
  return value.toLocaleString('en-US', { maximumFractionDigits: 2 });
};

export function ComparisonPanel({ selectedMaterial, weight }: ComparisonPanelProps) {
  if (!selectedMaterial.alternative || selectedMaterial.impactLevel !== 'high-impact') {
    return null;
  }

  const alternative = getMaterialById(selectedMaterial.alternative);
  if (!alternative) return null;

  // Whole-life carbon: stored carbon in bio-based materials is released at end of life, so it
  // isn't counted as a permanent removal (which used to produce "more than 100%" savings).
  const currentGWP = wholeLifeGwpPerKg(selectedMaterial) * weight;
  const alternativeGWP = wholeLifeGwpPerKg(alternative) * weight;
  const gwpSavings = currentGWP > 0 ? ((currentGWP - alternativeGWP) / currentGWP) * 100 : 0;

  const currentEnergy = selectedMaterial.energy * weight;
  const alternativeEnergy = alternative.energy * weight;
  const energySavings = ((currentEnergy - alternativeEnergy) / currentEnergy) * 100;

  return (
    <div className="rounded-xl border border-primary/20 bg-gradient-to-br from-primary/5 to-secondary p-6 animate-fade-in">
      <div className="flex items-start gap-3 mb-4">
        <div className="rounded-lg bg-primary/10 p-2">
          <Lightbulb className="h-5 w-5 text-primary" strokeWidth={1.5} />
        </div>
        <div>
          <h3 className="font-semibold text-foreground">What If?</h3>
          <p className="text-sm text-muted-foreground">
            Consider switching to a lower-impact alternative
          </p>
        </div>
      </div>

      <div className="flex items-center gap-4 mb-6">
        <div className="flex-1 rounded-lg bg-destructive/10 p-4 text-center">
          <p className="text-xs text-muted-foreground mb-1">Current</p>
          <p className="font-semibold text-destructive text-sm">{selectedMaterial.name}</p>
        </div>
        <ArrowRight className="h-5 w-5 text-muted-foreground flex-shrink-0" />
        <div className="flex-1 rounded-lg bg-success/10 p-4 text-center">
          <p className="text-xs text-muted-foreground mb-1">Alternative</p>
          <p className="font-semibold text-success text-sm">{alternative.name}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-lg bg-card p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <TrendingDown className="h-4 w-4 text-success" />
            <span className="text-xs font-medium text-muted-foreground">GHG Reduction</span>
          </div>
          <p className="text-2xl font-bold text-success">{gwpSavings.toFixed(0)}%</p>
          <p className="text-xs text-muted-foreground mt-1">
            {formatValue(currentGWP - alternativeGWP)} kg CO₂e saved over its life
          </p>
        </div>
        <div className="rounded-lg bg-card p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <TrendingDown className="h-4 w-4 text-success" />
            <span className="text-xs font-medium text-muted-foreground">Energy Reduction</span>
          </div>
          <p className="text-2xl font-bold text-success">{energySavings.toFixed(0)}%</p>
          <p className="text-xs text-muted-foreground mt-1">
            {formatValue(currentEnergy - alternativeEnergy)} MJ saved
          </p>
        </div>
      </div>
    </div>
  );
}
