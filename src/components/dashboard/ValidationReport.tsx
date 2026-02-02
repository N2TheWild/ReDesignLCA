import { CheckCircle, AlertTriangle, TrendingDown, TrendingUp, Award } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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

interface ValidationReportProps {
  legacyTotals: {
    gwp: number;
    energy: number;
    water: number;
    toxicity: number;
  };
  proposedTotals: {
    gwp: number;
    energy: number;
    water: number;
    toxicity: number;
  };
}

export const ValidationReport = ({ legacyTotals, proposedTotals }: ValidationReportProps) => {
  // Calculate improvement percentages: ((Legacy - Redesign) / Legacy) * 100
  const calculateImprovement = (legacy: number, proposed: number) => {
    if (legacy === 0) return 0;
    return ((legacy - proposed) / Math.abs(legacy)) * 100;
  };

  const improvements = {
    gwp: calculateImprovement(legacyTotals.gwp, proposedTotals.gwp),
    energy: calculateImprovement(legacyTotals.energy, proposedTotals.energy),
    water: calculateImprovement(legacyTotals.water, proposedTotals.water),
    toxicity: calculateImprovement(legacyTotals.toxicity, proposedTotals.toxicity),
  };

  // Calculate overall weighted improvement (average of the three main metrics)
  const overallImprovement = (improvements.gwp + improvements.energy + improvements.water) / 3;
  const isValidated = overallImprovement > 0;

  // Chart data for side-by-side comparison
  const chartData = [
    {
      name: 'Carbon (GWP)',
      Legacy: legacyTotals.gwp,
      Proposed: proposedTotals.gwp,
      unit: 'kg CO₂e',
      improvement: improvements.gwp,
    },
    {
      name: 'Energy',
      Legacy: legacyTotals.energy,
      Proposed: proposedTotals.energy,
      unit: 'MJ',
      improvement: improvements.energy,
    },
    {
      name: 'Water',
      Legacy: legacyTotals.water,
      Proposed: proposedTotals.water,
      unit: 'L',
      improvement: improvements.water,
    },
  ];

  const formatValue = (value: number) => {
    if (Math.abs(value) >= 1000000) {
      return (value / 1000000).toFixed(1) + 'M';
    }
    if (Math.abs(value) >= 1000) {
      return (value / 1000).toFixed(1) + 'K';
    }
    return value.toFixed(1);
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = chartData.find(d => d.name === label);
      return (
        <div className="bg-card border border-border rounded-lg p-3 shadow-lg">
          <p className="font-semibold text-foreground mb-2">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: {formatValue(entry.value)} {data?.unit}
            </p>
          ))}
          {data && (
            <p className={`text-sm mt-2 font-medium ${data.improvement > 0 ? 'text-primary' : 'text-destructive'}`}>
              {data.improvement > 0 ? '↓' : '↑'} {Math.abs(data.improvement).toFixed(1)}% {data.improvement > 0 ? 'reduction' : 'increase'}
            </p>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Proof of Improvement Card */}
      <Card className={`border-2 ${isValidated ? 'border-primary bg-primary/5' : 'border-destructive/50 bg-destructive/5'}`}>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-3">
            {isValidated ? (
              <div className="rounded-full bg-primary/20 p-2">
                <Award className="h-6 w-6 text-primary" />
              </div>
            ) : (
              <div className="rounded-full bg-destructive/20 p-2">
                <AlertTriangle className="h-6 w-6 text-destructive" />
              </div>
            )}
            <div>
              <CardTitle className="text-lg">
                {isValidated ? 'Proof of Improvement' : 'Improvement Needed'}
              </CardTitle>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <p className={`text-2xl font-bold ${isValidated ? 'text-primary' : 'text-destructive'}`}>
            This design change {isValidated ? 'validates' : 'shows'} a{' '}
            <span className="text-3xl">{Math.abs(overallImprovement).toFixed(1)}%</span>{' '}
            {isValidated ? 'reduction' : 'increase'} in environmental impact.
          </p>
          <p className="text-sm text-muted-foreground mt-2">
            Based on averaged Carbon, Energy, and Water metrics using the formula: ((Legacy − Redesign) / Legacy) × 100
          </p>
        </CardContent>
      </Card>

      {/* Metric Breakdown Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { key: 'gwp', label: 'Carbon (GWP)', unit: 'kg CO₂e', icon: '🌿' },
          { key: 'energy', label: 'Energy', unit: 'MJ', icon: '⚡' },
          { key: 'water', label: 'Water', unit: 'L', icon: '💧' },
          { key: 'toxicity', label: 'Toxicity', unit: 'CTUh', icon: '☠️' },
        ].map((metric) => {
          const improvement = improvements[metric.key as keyof typeof improvements];
          const legacy = legacyTotals[metric.key as keyof typeof legacyTotals];
          const proposed = proposedTotals[metric.key as keyof typeof proposedTotals];
          const isPositive = improvement > 0;

          return (
            <Card key={metric.key} className="relative overflow-hidden">
              <div className={`absolute top-0 left-0 w-1 h-full ${isPositive ? 'bg-primary' : improvement < 0 ? 'bg-destructive' : 'bg-muted'}`} />
              <CardContent className="pt-4 pl-5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-2xl">{metric.icon}</span>
                  {isPositive ? (
                    <TrendingDown className="h-5 w-5 text-primary" />
                  ) : improvement < 0 ? (
                    <TrendingUp className="h-5 w-5 text-destructive" />
                  ) : (
                    <CheckCircle className="h-5 w-5 text-muted-foreground" />
                  )}
                </div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  {metric.label}
                </p>
                <p className={`text-2xl font-bold mt-1 ${
                  isPositive ? 'text-primary' : improvement < 0 ? 'text-destructive' : 'text-foreground'
                }`}>
                  {isPositive ? '↓' : improvement < 0 ? '↑' : ''}{Math.abs(improvement).toFixed(1)}%
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {formatValue(legacy)} → {formatValue(proposed)} {metric.unit}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Side-by-Side Bar Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold uppercase tracking-wide">
            Legacy vs. Proposed Redesign Comparison
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                barCategoryGap="20%"
              >
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis 
                  dataKey="name" 
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                  axisLine={{ stroke: 'hsl(var(--border))' }}
                />
                <YAxis 
                  tickFormatter={formatValue}
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                  axisLine={{ stroke: 'hsl(var(--border))' }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend 
                  wrapperStyle={{ paddingTop: '20px' }}
                  formatter={(value) => <span className="text-foreground text-sm">{value}</span>}
                />
                <Bar 
                  dataKey="Legacy" 
                  fill="hsl(var(--muted-foreground))" 
                  radius={[4, 4, 0, 0]}
                  name="Legacy Product"
                />
                <Bar 
                  dataKey="Proposed" 
                  radius={[4, 4, 0, 0]}
                  name="Proposed Redesign"
                >
                  {chartData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`}
                      fill={entry.improvement > 0 ? 'hsl(var(--primary))' : 'hsl(var(--destructive))'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Formula Explanation */}
      <div className="rounded-lg border border-border bg-muted/30 p-4">
        <p className="text-xs text-muted-foreground">
          <span className="font-medium">Calculation Method:</span> Improvement % = ((Legacy − Redesign) / |Legacy|) × 100
        </p>
        <p className="text-xs text-muted-foreground mt-1">
          Positive values indicate environmental improvement; negative values indicate increased impact.
        </p>
      </div>
    </div>
  );
};
