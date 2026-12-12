import { ArrowDown, ArrowUp, Equal, TrendingDown, TrendingUp } from 'lucide-react';
import { getMaterialById } from '@/data/materials';
import { materialToxLevel, TOX_LEVELS } from '@/lib/toxicity';

interface ComparisonSummaryProps {
  materialAId: string;
  materialBId: string;
  weightA: number;
  weightB: number;
}

const formatValue = (value: number): string => {
  if (Math.abs(value) >= 1000000) {
    return value.toLocaleString('en-US', { notation: 'compact', maximumFractionDigits: 1 });
  }
  if (Math.abs(value) >= 1000) {
    return value.toLocaleString('en-US', { maximumFractionDigits: 0 });
  }
  return value.toLocaleString('en-US', { maximumFractionDigits: 2 });
};

const formatPercent = (value: number): string => {
  if (!isFinite(value)) return '—';
  return `${value > 0 ? '+' : ''}${value.toFixed(0)}%`;
};

export function ComparisonSummary({ materialAId, materialBId, weightA, weightB }: ComparisonSummaryProps) {
  const materialA = getMaterialById(materialAId);
  const materialB = getMaterialById(materialBId);

  if (!materialA || !materialB) {
    return null;
  }

  const impactA = {
    gwp: materialA.gwp * weightA,
    energy: materialA.energy * weightA,
    water: materialA.water * weightA,
    toxicity: materialA.toxicity * weightA,
  };

  const impactB = {
    gwp: materialB.gwp * weightB,
    energy: materialB.energy * weightB,
    water: materialB.water * weightB,
    toxicity: materialB.toxicity * weightB,
  };

  const calculateDifference = (a: number, b: number) => {
    if (a === 0) return b === 0 ? 0 : Infinity;
    return ((b - a) / Math.abs(a)) * 100;
  };

  // Toxicity is a relative level (Low/Medium/High), compared by level rather than by percentage.
  const toxA = materialToxLevel(materialA)!;
  const toxB = materialToxLevel(materialB)!;
  const toxDiff = Math.sign(TOX_LEVELS.indexOf(toxB) - TOX_LEVELS.indexOf(toxA));

  const metrics: { label: string; unit: string; valueA: number; valueB: number; diff: number; colorClass: string; bgClass: string; textA?: string; textB?: string; diffText?: string }[] = [
    {
      label: 'GWP',
      unit: 'kg CO₂e',
      valueA: impactA.gwp,
      valueB: impactB.gwp,
      diff: calculateDifference(impactA.gwp, impactB.gwp),
      colorClass: 'text-impact-gwp',
      bgClass: 'bg-impact-gwp/10',
    },
    {
      label: 'Energy',
      unit: 'MJ',
      valueA: impactA.energy,
      valueB: impactB.energy,
      diff: calculateDifference(impactA.energy, impactB.energy),
      colorClass: 'text-impact-energy',
      bgClass: 'bg-impact-energy/10',
    },
    {
      label: 'Water',
      unit: 'L',
      valueA: impactA.water,
      valueB: impactB.water,
      diff: calculateDifference(impactA.water, impactB.water),
      colorClass: 'text-impact-water',
      bgClass: 'bg-impact-water/10',
    },
    {
      label: 'Toxicity (relative)',
      unit: '',
      valueA: impactA.toxicity,
      valueB: impactB.toxicity,
      diff: toxDiff,
      textA: toxA,
      textB: toxB,
      diffText: toxDiff < 0 ? 'Lower' : toxDiff > 0 ? 'Higher' : 'Same level',
      colorClass: 'text-impact-toxicity',
      bgClass: 'bg-impact-toxicity/10',
    },
  ];

  return (
    <div className="rounded-xl border border-border/50 bg-card/80 backdrop-blur-xl overflow-hidden">
      <div className="px-6 py-4 border-b border-border/50 bg-muted/50">
        <h3 className="font-bold text-foreground text-center">
          Comparison: {materialA.name} vs {materialB.name}
        </h3>
      </div>

      <div className="p-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {metrics.map((metric) => {
            const isLower = metric.diff < 0;
            const isEqual = metric.diff === 0;
            const isBetter = isLower; // Lower impact is better

            return (
              <div
                key={metric.label}
                className={`rounded-lg p-4 ${metric.bgClass} border border-border/30`}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className={`text-sm font-semibold ${metric.colorClass}`}>
                    {metric.label}
                  </span>
                  {isEqual ? (
                    <Equal className="h-4 w-4 text-muted-foreground" />
                  ) : isBetter ? (
                    <TrendingDown className="h-4 w-4 text-success" />
                  ) : (
                    <TrendingUp className="h-4 w-4 text-destructive" />
                  )}
                </div>

                {/* Material A value */}
                <div className="flex items-center justify-between text-sm mb-1">
                  <span className="text-muted-foreground">Material A:</span>
                  <span className="font-mono font-medium text-foreground">
                    {metric.textA ?? formatValue(metric.valueA)}
                  </span>
                </div>

                {/* Material B value */}
                <div className="flex items-center justify-between text-sm mb-3">
                  <span className="text-muted-foreground">Material B:</span>
                  <span className="font-mono font-medium text-foreground">
                    {metric.textB ?? formatValue(metric.valueB)}
                  </span>
                </div>

                {/* Difference */}
                <div className="pt-3 border-t border-border/30">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">B vs A:</span>
                    <span
                      className={`text-sm font-bold ${
                        isEqual
                          ? 'text-muted-foreground'
                          : isBetter
                          ? 'text-success'
                          : 'text-destructive'
                      }`}
                    >
                      {metric.diffText ?? formatPercent(metric.diff)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Winner summary */}
        <div className="mt-6 p-4 rounded-lg bg-muted/50 text-center">
          {(() => {
            const bWins = metrics.filter((m) => m.diff < 0).length;
            const aWins = metrics.filter((m) => m.diff > 0).length;
            
            if (bWins > aWins) {
              return (
                <p className="text-sm">
                  <span className="font-semibold text-success">{materialB.name}</span>
                  <span className="text-muted-foreground"> has lower environmental impact in </span>
                  <span className="font-semibold">{bWins} of 4</span>
                  <span className="text-muted-foreground"> metrics</span>
                </p>
              );
            } else if (aWins > bWins) {
              return (
                <p className="text-sm">
                  <span className="font-semibold text-success">{materialA.name}</span>
                  <span className="text-muted-foreground"> has lower environmental impact in </span>
                  <span className="font-semibold">{aWins} of 4</span>
                  <span className="text-muted-foreground"> metrics</span>
                </p>
              );
            } else {
              return (
                <p className="text-sm text-muted-foreground">
                  Both materials have similar overall environmental impact
                </p>
              );
            }
          })()}
        </div>
      </div>
    </div>
  );
}
