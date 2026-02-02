import { Material, industryAverages } from '@/data/materials';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from 'recharts';

interface ImpactChartProps {
  material: Material;
  weight: number;
}

export function ImpactChart({ material, weight }: ImpactChartProps) {
  const data = [
    {
      name: 'GWP',
      'Your Material': Math.abs(material.gwp * weight),
      'Industry Avg': industryAverages.gwp * weight,
      isNegative: material.gwp < 0,
    },
    {
      name: 'Energy',
      'Your Material': material.energy * weight,
      'Industry Avg': industryAverages.energy * weight,
      isNegative: false,
    },
    {
      name: 'Water',
      'Your Material': material.water * weight,
      'Industry Avg': industryAverages.water * weight,
      isNegative: false,
    },
  ];

  const getBarColor = (value: number, average: number, isNegative?: boolean) => {
    if (isNegative) return 'hsl(145, 55%, 42%)'; // success
    if (value <= average * 0.5) return 'hsl(145, 55%, 42%)'; // success
    if (value <= average) return 'hsl(135, 22%, 50%)'; // primary
    return 'hsl(25, 90%, 55%)'; // destructive/warning
  };

  return (
    <div className="rounded-xl border border-border bg-card p-6 shadow-card">
      <div className="mb-6">
        <h3 className="font-semibold text-foreground">Impact Comparison</h3>
        <p className="text-sm text-muted-foreground">
          Your material vs. industry average (normalized)
        </p>
      </div>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" barCategoryGap="20%">
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(210, 20%, 88%)" horizontal={true} vertical={false} />
            <XAxis 
              type="number" 
              tick={{ fontSize: 12, fill: 'hsl(215, 15%, 45%)' }}
              axisLine={{ stroke: 'hsl(210, 20%, 88%)' }}
            />
            <YAxis 
              type="category" 
              dataKey="name" 
              tick={{ fontSize: 12, fill: 'hsl(215, 15%, 45%)' }}
              axisLine={{ stroke: 'hsl(210, 20%, 88%)' }}
              width={60}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(0, 0%, 100%)',
                border: '1px solid hsl(210, 20%, 88%)',
                borderRadius: '8px',
                fontSize: '12px',
              }}
              formatter={(value: number, name: string) => [
                value.toFixed(2),
                name,
              ]}
            />
            <Legend 
              wrapperStyle={{ fontSize: '12px' }}
              iconType="circle"
            />
            <Bar 
              dataKey="Your Material" 
              radius={[0, 4, 4, 0]}
            >
              {data.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={getBarColor(entry['Your Material'], entry['Industry Avg'], entry.isNegative)} 
                />
              ))}
            </Bar>
            <Bar 
              dataKey="Industry Avg" 
              fill="hsl(215, 20%, 75%)" 
              radius={[0, 4, 4, 0]}
              opacity={0.7}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-4 flex items-center justify-center gap-6 text-xs">
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded-full bg-success" />
          <span className="text-muted-foreground">Below average</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded-full bg-primary" />
          <span className="text-muted-foreground">At average</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded-full bg-destructive" />
          <span className="text-muted-foreground">Above average</span>
        </div>
      </div>
    </div>
  );
}
