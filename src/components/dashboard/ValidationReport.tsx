import { CheckCircle, AlertTriangle, TrendingDown, TrendingUp, Award, Leaf, Zap, Droplet, Skull, ImageIcon, Wrench, Package } from 'lucide-react';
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
  PieChart,
  Pie,
} from 'recharts';

interface ValidationReportProps {
  legacyTotals: {
    gwp: number;
    energy: number;
    water: number;
    toxicity: number;
    processEnergy: number;
    processGwp: number;
    materialEnergy: number;
    materialGwp: number;
  };
  proposedTotals: {
    gwp: number;
    energy: number;
    water: number;
    toxicity: number;
    processEnergy: number;
    processGwp: number;
    materialEnergy: number;
    materialGwp: number;
  };
  legacyImageUrl?: string | null;
  proposedImageUrl?: string | null;
}

export const ValidationReport = ({ 
  legacyTotals, 
  proposedTotals,
  legacyImageUrl,
  proposedImageUrl,
}: ValidationReportProps) => {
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

  const formatValue = (value: number, isToxicity = false) => {
    if (isToxicity) {
      return value < 0.01 ? value.toExponential(2) : value.toFixed(4);
    }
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

  const metrics = [
    { key: 'gwp', label: 'Carbon', unit: 'kg CO₂e', icon: Leaf, color: 'text-green-600' },
    { key: 'energy', label: 'Energy', unit: 'MJ', icon: Zap, color: 'text-amber-500' },
    { key: 'water', label: 'Water', unit: 'L', icon: Droplet, color: 'text-blue-500' },
    { key: 'toxicity', label: 'Toxicity', unit: 'CTUh', icon: Skull, color: 'text-purple-500' },
  ];

  return (
    <div className="space-y-6">
      {/* Report Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-foreground tracking-tight">RedesignLab</h1>
        <p className="text-muted-foreground mt-1">Sustainability Validation Report</p>
      </div>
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

      {/* Side-by-Side Product Cards */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Legacy Product Card */}
        <Card className="border-2 border-muted-foreground/30">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold uppercase tracking-wide flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-muted-foreground" />
              Legacy Product
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Image */}
            {legacyImageUrl ? (
              <div className="rounded-lg overflow-hidden border border-border bg-muted/20">
                <img
                  src={legacyImageUrl}
                  alt="Legacy product design"
                  className="w-full h-40 object-contain bg-background"
                />
              </div>
            ) : (
              <div className="rounded-lg border border-dashed border-border bg-muted/10 h-40 flex items-center justify-center">
                <div className="text-center">
                  <ImageIcon className="h-8 w-8 text-muted-foreground/30 mx-auto mb-1" />
                  <span className="text-xs text-muted-foreground/50">No image uploaded</span>
                </div>
              </div>
            )}

            {/* Eco-Indicators */}
            <div className="grid grid-cols-2 gap-3">
              {metrics.map((metric) => {
                const value = legacyTotals[metric.key as keyof typeof legacyTotals];
                const Icon = metric.icon;
                return (
                  <div key={metric.key} className="rounded-lg bg-muted/30 p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Icon className={`h-5 w-5 ${metric.color}`} />
                        <span className="text-sm font-medium text-muted-foreground uppercase">
                          {metric.label}
                        </span>
                      </div>
                      <p className="text-2xl font-bold text-foreground">
                        {formatValue(value, metric.key === 'toxicity')}
                      </p>
                    </div>
                    <p className="text-xs text-muted-foreground text-right mt-1">{metric.unit}</p>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Proposed Redesign Card */}
        <Card className="border-2 border-primary/50">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold uppercase tracking-wide flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-primary" />
              Proposed Redesign
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Image */}
            {proposedImageUrl ? (
              <div className="rounded-lg overflow-hidden border border-border bg-muted/20">
                <img
                  src={proposedImageUrl}
                  alt="Proposed product design"
                  className="w-full h-40 object-contain bg-background"
                />
              </div>
            ) : (
              <div className="rounded-lg border border-dashed border-border bg-muted/10 h-40 flex items-center justify-center">
                <div className="text-center">
                  <ImageIcon className="h-8 w-8 text-muted-foreground/30 mx-auto mb-1" />
                  <span className="text-xs text-muted-foreground/50">No image uploaded</span>
                </div>
              </div>
            )}

            {/* Eco-Indicators with improvement badges */}
            <div className="grid grid-cols-2 gap-3">
              {metrics.map((metric) => {
                const value = proposedTotals[metric.key as keyof typeof proposedTotals];
                const improvement = improvements[metric.key as keyof typeof improvements];
                const isPositive = improvement > 0;
                const Icon = metric.icon;
                return (
                  <div key={metric.key} className="rounded-lg bg-muted/30 p-4 relative">
                    {improvement !== 0 && (
                      <div className={`absolute -top-2 -right-2 px-1.5 py-0.5 rounded-full text-xs font-bold ${
                        isPositive ? 'bg-primary text-primary-foreground' : 'bg-destructive text-destructive-foreground'
                      }`}>
                        {isPositive ? '↓' : '↑'}{Math.abs(improvement).toFixed(0)}%
                      </div>
                    )}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Icon className={`h-5 w-5 ${metric.color}`} />
                        <span className="text-sm font-medium text-muted-foreground uppercase">
                          {metric.label}
                        </span>
                      </div>
                      <p className={`text-2xl font-bold ${isPositive ? 'text-primary' : improvement < 0 ? 'text-destructive' : 'text-foreground'}`}>
                        {formatValue(value, metric.key === 'toxicity')}
                      </p>
                    </div>
                    <p className="text-xs text-muted-foreground text-right mt-1">{metric.unit}</p>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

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

      {/* Side-by-Side Stacked Bar Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold uppercase tracking-wide">
            Legacy vs. Proposed Redesign — Material & Manufacturing Breakdown
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={[
                  {
                    name: 'Legacy',
                    Material: legacyTotals.materialEnergy,
                    Manufacturing: legacyTotals.processEnergy,
                    total: legacyTotals.energy,
                  },
                  {
                    name: 'Redesign',
                    Material: proposedTotals.materialEnergy,
                    Manufacturing: proposedTotals.processEnergy,
                    total: proposedTotals.energy,
                  },
                ]}
                margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                barCategoryGap="30%"
              >
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis 
                  dataKey="name" 
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                  axisLine={{ stroke: 'hsl(var(--border))' }}
                />
                <YAxis 
                  tickFormatter={(v) => formatValue(v)}
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                  axisLine={{ stroke: 'hsl(var(--border))' }}
                  label={{ value: 'Energy (MJ)', angle: -90, position: 'insideLeft', style: { fill: 'hsl(var(--muted-foreground))', fontSize: 11 } }}
                />
                <Tooltip 
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      const total = payload.reduce((sum, p) => sum + (p.value as number || 0), 0);
                      return (
                        <div className="bg-card border border-border rounded-lg p-3 shadow-lg">
                          <p className="font-semibold text-foreground mb-2">{label}</p>
                          {payload.map((entry: any, index: number) => (
                            <p key={index} className="text-sm" style={{ color: entry.color }}>
                              {entry.name}: {formatValue(entry.value)} MJ
                            </p>
                          ))}
                          <p className="text-sm font-medium mt-2 text-foreground border-t border-border pt-2">
                            Total: {formatValue(total)} MJ
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Legend 
                  wrapperStyle={{ paddingTop: '20px' }}
                  formatter={(value) => <span className="text-foreground text-sm">{value}</span>}
                />
                <Bar 
                  dataKey="Material" 
                  stackId="stack"
                  radius={[0, 0, 0, 0]}
                  name="Material"
                >
                  {[0, 1].map((index) => (
                    <Cell 
                      key={`material-${index}`}
                      fill={index === 0 ? 'hsl(var(--muted-foreground))' : 'hsl(var(--primary))'}
                      fillOpacity={0.7}
                    />
                  ))}
                </Bar>
                <Bar 
                  dataKey="Manufacturing" 
                  stackId="stack"
                  radius={[4, 4, 0, 0]}
                  name="Manufacturing"
                >
                  {[0, 1].map((index) => (
                    <Cell 
                      key={`mfg-${index}`}
                      fill={index === 0 ? 'hsl(var(--muted-foreground))' : 'hsl(var(--primary))'}
                      fillOpacity={1}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-6 mt-4 text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-muted-foreground" />
              <span>Legacy (Grey)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-primary" />
              <span>Redesign (Green)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded opacity-70 bg-foreground" />
              <span>Material (lighter)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-foreground" />
              <span>Manufacturing (solid)</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Process vs Material Breakdown Chart */}
      {(legacyTotals.processEnergy > 0 || proposedTotals.processEnergy > 0) && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold uppercase tracking-wide">
              Process vs. Material Impact Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Legacy Breakdown */}
              <div>
                <p className="text-sm font-medium text-center mb-4 text-muted-foreground">Legacy Product</p>
                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={[
                          { name: 'Material', value: legacyTotals.materialEnergy, fill: 'hsl(var(--muted-foreground))' },
                          { name: 'Manufacturing', value: legacyTotals.processEnergy, fill: 'hsl(var(--primary))' },
                        ].filter(d => d.value > 0)}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={70}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        labelLine={false}
                      />
                      <Tooltip 
                        formatter={(value: number) => [`${formatValue(value)} MJ`, '']}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex justify-center gap-4 mt-2">
                  <div className="flex items-center gap-2 text-xs">
                    <Package className="h-3 w-3 text-muted-foreground" />
                    <span>Material: {formatValue(legacyTotals.materialEnergy)} MJ</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <Wrench className="h-3 w-3 text-primary" />
                    <span>Mfg: {formatValue(legacyTotals.processEnergy)} MJ</span>
                  </div>
                </div>
              </div>

              {/* Proposed Breakdown */}
              <div>
                <p className="text-sm font-medium text-center mb-4 text-muted-foreground">Proposed Redesign</p>
                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={[
                          { name: 'Material', value: proposedTotals.materialEnergy, fill: 'hsl(var(--muted-foreground))' },
                          { name: 'Manufacturing', value: proposedTotals.processEnergy, fill: 'hsl(var(--primary))' },
                        ].filter(d => d.value > 0)}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={70}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        labelLine={false}
                      />
                      <Tooltip 
                        formatter={(value: number) => [`${formatValue(value)} MJ`, '']}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex justify-center gap-4 mt-2">
                  <div className="flex items-center gap-2 text-xs">
                    <Package className="h-3 w-3 text-muted-foreground" />
                    <span>Material: {formatValue(proposedTotals.materialEnergy)} MJ</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <Wrench className="h-3 w-3 text-primary" />
                    <span>Mfg: {formatValue(proposedTotals.processEnergy)} MJ</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Insight */}
            {legacyTotals.energy > 0 && proposedTotals.energy > 0 && (
              <div className="mt-6 p-3 rounded-lg bg-muted/30 text-center">
                <p className="text-sm text-muted-foreground">
                  {legacyTotals.processEnergy / legacyTotals.energy > proposedTotals.processEnergy / proposedTotals.energy ? (
                    <>
                      Manufacturing accounts for <strong>{((proposedTotals.processEnergy / proposedTotals.energy) * 100).toFixed(0)}%</strong> of proposed energy vs <strong>{((legacyTotals.processEnergy / legacyTotals.energy) * 100).toFixed(0)}%</strong> in legacy — 
                      <span className="text-primary font-medium"> cleaner production!</span>
                    </>
                  ) : proposedTotals.processEnergy > 0 ? (
                    <>
                      Manufacturing accounts for <strong>{((proposedTotals.processEnergy / proposedTotals.energy) * 100).toFixed(0)}%</strong> of proposed energy — consider optimizing processes.
                    </>
                  ) : (
                    <>No manufacturing processes added to the proposed design yet.</>
                  )}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Formula Explanation */}
      <div className="rounded-lg border border-border bg-muted/30 p-4">
        <p className="text-xs text-muted-foreground">
          <span className="font-medium">Calculation Method:</span> Improvement % = ((Legacy − Redesign) / |Legacy|) × 100
        </p>
        <p className="text-xs text-muted-foreground mt-1">
          Positive values indicate environmental improvement; negative values indicate increased impact.
        </p>
        <p className="text-xs text-muted-foreground mt-1">
          <span className="font-medium">Total Impact:</span> Material Impact + Σ(Process Impacts). CNC waste factor increases material consumption.
        </p>
      </div>
    </div>
  );
};
