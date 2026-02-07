import { useState } from 'react';
import { Material, getMaterialById, materials } from '@/data/materials';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { TrendingDown } from 'lucide-react';

interface ImpactChartProps {
  material: Material;
  weight: number;
}

// Map recycled materials to their primary counterparts
const primaryMaterialMap: Record<string, string> = {
  'aluminum-recycled': 'aluminum-primary',
  'copper-recycled': 'copper-primary',
  'steel-mild': 'steel-stainless-304',
  'rpet': 'pet-virgin',
};

// Find the primary/baseline material for comparison
const getComparisonMaterial = (materialId: string): Material | null => {
  // If it's a recycled/low-impact version, get the primary version
  if (primaryMaterialMap[materialId]) {
    return getMaterialById(primaryMaterialMap[materialId]) || null;
  }
  
  // If it's already a primary material, use category average
  return null;
};

const formatLargeNumber = (value: number): string => {
  if (value >= 1000000) {
    return `${(value / 1000000).toFixed(1)}M`;
  }
  if (value >= 1000) {
    return `${(value / 1000).toFixed(1)}K`;
  }
  return value.toFixed(1);
};

export function ImpactChart({ material, weight }: ImpactChartProps) {
  const [showBaseline, setShowBaseline] = useState(true);
  
  const comparisonMaterial = getComparisonMaterial(material.id);
  
  // Calculate baseline values - either from primary counterpart or category average
  const getBaselineValues = () => {
    if (comparisonMaterial) {
      return {
        gwp: comparisonMaterial.gwp * weight,
        energy: comparisonMaterial.energy * weight,
        water: comparisonMaterial.water * weight,
        label: comparisonMaterial.name,
      };
    }
    
    // Calculate category average for primary materials
    const categoryMaterials = materials.filter(m => m.category === material.category);
    return {
      gwp: (categoryMaterials.reduce((sum, m) => sum + Math.max(0, m.gwp), 0) / categoryMaterials.length) * weight,
      energy: (categoryMaterials.reduce((sum, m) => sum + m.energy, 0) / categoryMaterials.length) * weight,
      water: (categoryMaterials.reduce((sum, m) => sum + m.water, 0) / categoryMaterials.length) * weight,
      label: 'Category Average',
    };
  };

  const baseline = getBaselineValues();

  const data = [
    {
      name: 'GWP (kg CO₂e)',
      'Your Material': Math.abs(material.gwp * weight),
      'Baseline': baseline.gwp,
      isNegative: material.gwp < 0,
    },
    {
      name: 'Energy (MJ)',
      'Your Material': material.energy * weight,
      'Baseline': baseline.energy,
      isNegative: false,
    },
    {
      name: 'Water (L)',
      'Your Material': material.water * weight,
      'Baseline': baseline.water,
      isNegative: false,
    },
  ];

  // Pastel colors for dark mode
  const getBarColor = (value: number, baselineValue: number, isNegative?: boolean) => {
    if (isNegative) return 'hsl(var(--impact-gwp))';
    if (value <= baselineValue * 0.5) return 'hsl(var(--impact-gwp))';
    if (value <= baselineValue) return 'hsl(var(--primary))';
    return 'hsl(var(--destructive))';
  };

  // Calculate energy savings for the insight label
  const energySavingsPercent = comparisonMaterial
    ? Math.round(((comparisonMaterial.energy - material.energy) / comparisonMaterial.energy) * 100)
    : null;

  const gwpSavingsPercent = comparisonMaterial && comparisonMaterial.gwp > 0
    ? Math.round(((comparisonMaterial.gwp - material.gwp) / comparisonMaterial.gwp) * 100)
    : null;

  return (
    <div className="bento-box">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h3 className="text-lg font-bold text-foreground">Impact Comparison</h3>
          <p className="text-sm text-muted-foreground">
            Your material vs. {baseline.label}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Switch
            id="show-baseline"
            checked={showBaseline}
            onCheckedChange={setShowBaseline}
          />
          <Label htmlFor="show-baseline" className="text-sm text-muted-foreground cursor-pointer">
            Show {comparisonMaterial ? 'Primary' : 'Average'}
          </Label>
        </div>
      </div>

      {/* Insight Label */}
      {comparisonMaterial && energySavingsPercent !== null && energySavingsPercent > 0 && (
        <div className="flex items-center gap-3 mb-6 p-4 rounded-2xl bg-primary/10 border border-primary/20">
          <TrendingDown className="h-5 w-5 text-primary flex-shrink-0" />
          <p className="text-foreground">
            <span className="font-semibold">{material.name}</span> saves{' '}
            <span className="font-extrabold text-muted-foreground">{energySavingsPercent}%</span> more energy
            {gwpSavingsPercent !== null && gwpSavingsPercent > 0 && (
              <> and <span className="font-extrabold text-muted-foreground">{gwpSavingsPercent}%</span> less CO₂</>
            )}{' '}
            than {comparisonMaterial.name}.
          </p>
        </div>
      )}

      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" barCategoryGap="20%">
            {/* No grid lines for cleaner look */}
            <XAxis 
              type="number" 
              tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
              axisLine={false}
              tickLine={false}
              tickFormatter={formatLargeNumber}
            />
            <YAxis 
              type="category" 
              dataKey="name" 
              tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
              axisLine={false}
              tickLine={false}
              width={100}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '16px',
                fontSize: '12px',
              }}
              formatter={(value: number, name: string) => [
                formatLargeNumber(value),
                name === 'Baseline' ? baseline.label : name,
              ]}
            />
            <Legend 
              wrapperStyle={{ fontSize: '12px' }}
              iconType="circle"
              formatter={(value) => <span className="text-foreground">{value === 'Baseline' ? baseline.label : value}</span>}
            />
            <Bar 
              dataKey="Your Material" 
              radius={[0, 8, 8, 0]}
            >
              {data.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={getBarColor(entry['Your Material'], entry['Baseline'], entry.isNegative)} 
                />
              ))}
            </Bar>
            {showBaseline && (
              <Bar 
                dataKey="Baseline" 
                fill="hsl(var(--muted-foreground))" 
                radius={[0, 8, 8, 0]}
                opacity={0.5}
              />
            )}
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-6 flex items-center justify-center gap-8 text-sm">
        <div className="flex items-center gap-2">
          <div className="h-4 w-4 rounded-md bg-success" />
          <span className="text-muted-foreground">&lt;50% of baseline</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-4 w-4 rounded-md bg-primary" />
          <span className="text-muted-foreground">At baseline</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-4 w-4 rounded-md bg-destructive" />
          <span className="text-muted-foreground">&gt; baseline</span>
        </div>
      </div>
    </div>
  );
}
