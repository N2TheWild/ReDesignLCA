import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { calculateUsePhaseImpact } from './StretchGoalDesign';
import { calculateEOLCarbon, defaultEOLFactors } from '@/data/endOfLife';
import { calculateTransportationImpact } from '@/data/transportation';
import type { TransportationConfig, UsePhaseConfig, EndOfLifeConfig } from '@/hooks/useProjects';

interface LifecycleGaugeChartProps {
  manufacturingGwp: number; // kg CO2e from materials + processes + finishing
  transportationConfig: TransportationConfig | null;
  usePhaseConfig: UsePhaseConfig | null;
  endOfLifeConfig: EndOfLifeConfig | null;
  lifeExpectancy: number | null;
  totalWeight: number; // kg - for EOL calculation
}

interface LifecycleSegment {
  name: string;
  value: number;
  color: string;
  percentage: number;
}

const COLORS = {
  manufacturing: 'hsl(var(--chart-1))',  // Blue
  transportation: 'hsl(var(--chart-2))', // Green
  usePhase: 'hsl(var(--chart-3))',       // Orange
  endOfLife: 'hsl(var(--chart-4))',      // Purple
};

export const LifecycleGaugeChart = ({
  manufacturingGwp,
  transportationConfig,
  usePhaseConfig,
  endOfLifeConfig,
  lifeExpectancy,
  totalWeight,
}: LifecycleGaugeChartProps) => {
  // Calculate transportation impact
  const transportResult = transportationConfig
    ? calculateTransportationImpact(transportationConfig)
    : null;
  const transportationGwp = transportResult?.totalCarbon ?? 0;

  // Calculate use phase impact
  const usePhaseGwp =
    usePhaseConfig && lifeExpectancy
      ? calculateUsePhaseImpact(usePhaseConfig, lifeExpectancy).carbonKg
      : 0;

  // Calculate EOL impact
  const eolGwp =
    endOfLifeConfig && totalWeight > 0
      ? calculateEOLCarbon(
          endOfLifeConfig.landfillPercent,
          endOfLifeConfig.incinerationPercent,
          endOfLifeConfig.recycledPercent,
          totalWeight,
          defaultEOLFactors
        )
      : 0;

  // Build data array, only including segments with positive values
  const rawData: { name: string; value: number; color: string }[] = [];

  if (manufacturingGwp > 0) {
    rawData.push({ name: 'Manufacturing', value: manufacturingGwp, color: COLORS.manufacturing });
  }
  if (transportationGwp > 0) {
    rawData.push({ name: 'Transportation', value: transportationGwp, color: COLORS.transportation });
  }
  if (usePhaseGwp > 0) {
    rawData.push({ name: 'Use Phase', value: usePhaseGwp, color: COLORS.usePhase });
  }
  if (eolGwp > 0) {
    rawData.push({ name: 'End of Life', value: eolGwp, color: COLORS.endOfLife });
  }

  // Handle EOL credit (negative value)
  const hasEolCredit = eolGwp < 0;

  const totalPositive = rawData.reduce((sum, d) => sum + d.value, 0);

  // Calculate percentages
  const data: LifecycleSegment[] = rawData.map((d) => ({
    ...d,
    percentage: totalPositive > 0 ? (d.value / totalPositive) * 100 : 0,
  }));

  if (data.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground text-sm">
        Add materials and configure lifecycle inputs to see the breakdown.
      </div>
    );
  }

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload;
      return (
        <div className="bg-background border border-border rounded-lg p-3 shadow-lg">
          <p className="font-semibold text-foreground">{item.name}</p>
          <p className="text-sm text-muted-foreground">
            {item.value.toFixed(2)} kg CO₂e ({item.percentage.toFixed(1)}%)
          </p>
        </div>
      );
    }
    return null;
  };

  const renderLegend = (props: any) => {
    const { payload } = props;
    return (
      <div className="flex flex-wrap justify-center gap-4 mt-4">
        {payload.map((entry: any, index: number) => (
          <div key={`legend-${index}`} className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            <span className="text-sm text-foreground">
              {entry.value}: {entry.payload.percentage.toFixed(1)}%
            </span>
          </div>
        ))}
        {hasEolCredit && (
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-primary" />
            <span className="text-sm text-primary">
              EOL Credit: {Math.abs(eolGwp).toFixed(2)} kg CO₂e
            </span>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="border border-border bg-card p-6 rounded-lg">
      <h3 className="text-sm font-bold text-foreground uppercase tracking-wide mb-4 text-center">
        Total Lifecycle Carbon Breakdown
      </h3>

      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={90}
              paddingAngle={2}
              dataKey="value"
              strokeWidth={2}
              stroke="hsl(var(--background))"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend content={renderLegend} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="text-center mt-4">
        <p className="text-2xl font-bold text-foreground">
          {(totalPositive + (eolGwp < 0 ? eolGwp : 0)).toFixed(2)}
          <span className="text-sm font-normal text-muted-foreground ml-2">kg CO₂e total</span>
        </p>
        {lifeExpectancy && lifeExpectancy > 0 && (
          <p className="text-sm text-muted-foreground">
            {((totalPositive + (eolGwp < 0 ? eolGwp : 0)) / lifeExpectancy).toFixed(2)} kg CO₂e / year
          </p>
        )}
      </div>
    </div>
  );
};
