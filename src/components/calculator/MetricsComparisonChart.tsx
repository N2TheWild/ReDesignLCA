import { Leaf, Zap, Droplet, Skull } from 'lucide-react';
import { getMaterialById, Material } from '@/data/materials';
import { useUnitStore, weightConversions } from '@/stores/unitStore';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell, Tooltip, Legend } from 'recharts';

interface MetricsComparisonChartProps {
  materialAId: string;
  materialBId: string;
  weightA: number;
  weightB: number;
}

const formatValue = (value: number, metric: string): string => {
  if (value === 0) return '0';
  
  const absValue = Math.abs(value);
  
  if (metric === 'toxicity' || absValue < 0.001) {
    return value.toExponential(2);
  }
  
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

export function MetricsComparisonChart({
  materialAId,
  materialBId,
  weightA,
  weightB,
}: MetricsComparisonChartProps) {
  const { weightUnit } = useUnitStore();
  const materialA = getMaterialById(materialAId);
  const materialB = getMaterialById(materialBId);
  const unitLabel = weightConversions[weightUnit].shortLabel;

  const calculateImpact = (material: Material | undefined, weight: number) => {
    if (!material) return { gwp: 0, energy: 0, water: 0, toxicity: 0 };
    return {
      gwp: material.gwp * weight,
      energy: material.energy * weight,
      water: material.water * weight,
      toxicity: material.toxicity * weight,
    };
  };

  const impactA = calculateImpact(materialA, weightA);
  const impactB = calculateImpact(materialB, weightB);

  const metrics = [
    { 
      key: 'gwp', 
      label: 'Carbon (GWP)', 
      unit: `kg CO₂e/${unitLabel}`, 
      icon: Leaf, 
      color: 'hsl(var(--impact-gwp))',
      valueA: impactA.gwp,
      valueB: impactB.gwp,
    },
    { 
      key: 'energy', 
      label: 'Energy', 
      unit: `MJ/${unitLabel}`, 
      icon: Zap, 
      color: 'hsl(var(--impact-energy))',
      valueA: impactA.energy,
      valueB: impactB.energy,
    },
    { 
      key: 'water', 
      label: 'Water', 
      unit: `L/${unitLabel}`, 
      icon: Droplet, 
      color: 'hsl(var(--impact-water))',
      valueA: impactA.water,
      valueB: impactB.water,
    },
    { 
      key: 'toxicity', 
      label: 'Toxicity', 
      unit: `CTUh/${unitLabel}`, 
      icon: Skull, 
      color: 'hsl(var(--impact-toxicity))',
      valueA: impactA.toxicity,
      valueB: impactB.toxicity,
    },
  ];

  const hasBothMaterials = materialAId && materialBId;

  if (!hasBothMaterials) {
    return (
      <div className="rounded-xl border-2 border-border bg-card/90 backdrop-blur-xl p-8">
        <div className="text-center text-muted-foreground">
          <p className="text-lg font-medium mb-2">Select both materials to compare</p>
          <p className="text-sm">Choose Material A and Material B above to see the comparison chart</p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border-2 border-border bg-card/90 backdrop-blur-xl overflow-hidden">
      {/* Header */}
      <div className="bg-muted-foreground px-6 py-4 border-b border-border/50">
        <h2 className="text-lg font-bold text-white uppercase tracking-wide text-center">
          Environmental Impact Comparison
        </h2>
      </div>

      {/* Legend */}
      <div className="flex justify-center gap-8 py-4 border-b border-border/50 bg-muted/30">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-primary" />
          <span className="text-sm font-medium text-foreground">
            {materialA?.name || 'Material A'}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-accent" />
          <span className="text-sm font-medium text-foreground">
            {materialB?.name || 'Material B'}
          </span>
        </div>
      </div>

      {/* Charts */}
      <div className="p-6 space-y-6">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          const maxValue = Math.max(Math.abs(metric.valueA), Math.abs(metric.valueB)) || 1;
          const percentA = (Math.abs(metric.valueA) / maxValue) * 100;
          const percentB = (Math.abs(metric.valueB) / maxValue) * 100;
          
          return (
            <div key={metric.key} className="space-y-3">
              {/* Metric Header */}
              <div className="flex items-center gap-2">
                <Icon className="h-5 w-5" style={{ color: metric.color }} />
                <span className="text-sm font-bold text-foreground uppercase tracking-wide">
                  {metric.label}
                </span>
                <span className="text-xs text-muted-foreground ml-auto">
                  {metric.unit}
                </span>
              </div>
              
              {/* Bar Comparison */}
              <div className="space-y-2">
                {/* Material A Bar */}
                <div className="flex items-center gap-3">
                  <div className="w-20 text-xs text-muted-foreground truncate">
                    {materialA?.name || 'A'}
                  </div>
                  <div className="flex-1 h-8 bg-muted/50 rounded-lg overflow-hidden relative">
                    <div 
                      className="h-full bg-primary rounded-lg transition-all duration-500"
                      style={{ width: `${percentA}%` }}
                    />
                  </div>
                  <div className="w-24 text-right">
                    <span className="text-sm font-extrabold" style={{ color: metric.color }}>
                      {formatValue(metric.valueA, metric.key)}
                    </span>
                  </div>
                </div>
                
                {/* Material B Bar */}
                <div className="flex items-center gap-3">
                  <div className="w-20 text-xs text-muted-foreground truncate">
                    {materialB?.name || 'B'}
                  </div>
                  <div className="flex-1 h-8 bg-muted/50 rounded-lg overflow-hidden relative">
                    <div 
                      className="h-full bg-accent rounded-lg transition-all duration-500"
                      style={{ width: `${percentB}%` }}
                    />
                  </div>
                  <div className="w-24 text-right">
                    <span className="text-sm font-extrabold" style={{ color: metric.color }}>
                      {formatValue(metric.valueB, metric.key)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
