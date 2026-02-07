import { useState, useMemo } from 'react';
import { useEffect } from 'react';
import { Ship, TrainFront, Truck, Plane, Leaf, Zap, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell, Tooltip, Legend } from 'recharts';
import {
  transportModes,
  calculateTransportationImpact,
  calculateModeComparison,
  TransportMode,
} from '@/data/transportation';

const getIcon = (iconName: string, className?: string) => {
  const icons: Record<string, React.ReactNode> = {
    Ship: <Ship className={className} />,
    TrainFront: <TrainFront className={className} />,
    Truck: <Truck className={className} />,
    Plane: <Plane className={className} />,
  };
  return icons[iconName] || null;
};

const getCategoryColor = (category: TransportMode['category']) => {
  switch (category) {
    case 'sea': return 'hsl(var(--info))';
    case 'land': return 'hsl(var(--warning))';
    case 'air': return 'hsl(var(--destructive))';
    default: return 'hsl(var(--muted-foreground))';
  }
};

interface TransportationCalculatorProps {
  compact?: boolean;
  value?: {
    modeId: string;
    weight: number;
    weightUnit: 'kg' | 'tonnes';
    distance: number;
    distanceUnit: 'km' | 'miles';
    loadFactor: number;
  } | null;
  onChange?: (config: {
    modeId: string;
    weight: number;
    weightUnit: 'kg' | 'tonnes';
    distance: number;
    distanceUnit: 'km' | 'miles';
    loadFactor: number;
  }) => void;
}

export const TransportationCalculator = ({ compact = false, value, onChange }: TransportationCalculatorProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [modeId, setModeId] = useState(value?.modeId ?? 'heavy-truck');
  const [weight, setWeight] = useState(value?.weight ?? 1);
  const [weightUnit, setWeightUnit] = useState<'kg' | 'tonnes'>(value?.weightUnit ?? 'tonnes');
  const [distance, setDistance] = useState(value?.distance ?? 500);
  const [distanceUnit, setDistanceUnit] = useState<'km' | 'miles'>(value?.distanceUnit ?? 'km');
  const [loadFactor, setLoadFactor] = useState(value?.loadFactor ?? 100);

  // Sync with external value when it changes
  useEffect(() => {
    if (value) {
      setModeId(value.modeId);
      setWeight(value.weight);
      setWeightUnit(value.weightUnit);
      setDistance(value.distance);
      setDistanceUnit(value.distanceUnit);
      setLoadFactor(value.loadFactor);
    }
  }, [value]);

  // Auto-save default values on mount if no value exists
  // This ensures transportation data is always persisted for the ValidationReport
  useEffect(() => {
    if (!value && onChange) {
      onChange({
        modeId,
        weight,
        weightUnit,
        distance,
        distanceUnit,
        loadFactor,
      });
    }
    // Only run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Handle collapsible open/close - save initial values when opened for first time
  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
  };

  // Notify parent of changes
  const handleChange = (updates: Partial<typeof value>) => {
    const newConfig = {
      modeId: updates.modeId ?? modeId,
      weight: updates.weight ?? weight,
      weightUnit: updates.weightUnit ?? weightUnit,
      distance: updates.distance ?? distance,
      distanceUnit: updates.distanceUnit ?? distanceUnit,
      loadFactor: updates.loadFactor ?? loadFactor,
    };
    onChange?.(newConfig);
  };

  const handleModeChange = (newModeId: string) => {
    setModeId(newModeId);
    handleChange({ modeId: newModeId });
  };

  const handleWeightChange = (newWeight: number) => {
    setWeight(newWeight);
    handleChange({ weight: newWeight });
  };

  const handleWeightUnitChange = (newUnit: 'kg' | 'tonnes') => {
    setWeightUnit(newUnit);
    handleChange({ weightUnit: newUnit });
  };

  const handleDistanceChange = (newDistance: number) => {
    setDistance(newDistance);
    handleChange({ distance: newDistance });
  };

  const handleDistanceUnitChange = (newUnit: 'km' | 'miles') => {
    setDistanceUnit(newUnit);
    handleChange({ distanceUnit: newUnit });
  };

  const handleLoadFactorChange = (newLoadFactor: number) => {
    setLoadFactor(newLoadFactor);
    handleChange({ loadFactor: newLoadFactor });
  };

  const selectedMode = transportModes.find((m) => m.id === modeId);

  const result = useMemo(() => {
    return calculateTransportationImpact({
      modeId,
      weight,
      weightUnit,
      distance,
      distanceUnit,
      loadFactor,
    });
  }, [modeId, weight, weightUnit, distance, distanceUnit, loadFactor]);

  const comparisonData = useMemo(() => {
    const comparison = calculateModeComparison(weight, weightUnit, distance, distanceUnit, loadFactor);
    return comparison
      .filter((c) => c.result)
      .map((c) => ({
        name: c.mode.name.replace(/\s*\([^)]*\)/g, ''), // Shorten names
        shortName: c.mode.id === 'cargo-ship' ? 'Ship' : 
                   c.mode.id === 'rail-freight' ? 'Rail' :
                   c.mode.id === 'heavy-truck' ? 'Heavy' :
                   c.mode.id === 'medium-truck' ? 'Medium' :
                   c.mode.id === 'air-short-haul' ? 'Air (S)' : 'Air (L)',
        energy: c.result!.totalEnergy,
        carbon: c.result!.totalCarbon,
        category: c.mode.category,
        isSelected: c.mode.id === modeId,
      }));
  }, [weight, weightUnit, distance, distanceUnit, loadFactor, modeId]);

  const formatValue = (value: number) => {
    if (value >= 1000) {
      return value.toLocaleString(undefined, { maximumFractionDigits: 0 });
    }
    return value.toLocaleString(undefined, { maximumFractionDigits: 2 });
  };

  return (
    <Collapsible open={isOpen} onOpenChange={handleOpenChange}>
      <CollapsibleTrigger asChild>
        <Button
          variant="lime"
          size="lg"
          className="w-full font-bold text-base justify-center"
        >
          Transportation
          <ChevronDown className={`h-4 w-4 ml-2 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </Button>
      </CollapsibleTrigger>

      <CollapsibleContent className="mt-4">
        <div className="border border-border bg-card p-6 space-y-6">
          <div className="text-sm text-muted-foreground space-y-2">
            <p>Transportation emissions capture the carbon cost of moving your product from factory to customer. Mode selection dramatically impacts footprint—sea freight emits ~95% less CO₂ than air cargo per kg-km.</p>
            <p><strong className="text-foreground">Key Metric:</strong> kgCO₂e per shipment based on distance, weight, and transport mode.</p>
          </div>

          {/* Input Form */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Transport Mode */}
            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-wide text-muted-foreground">
                Transport Mode
              </Label>
              <Select value={modeId} onValueChange={handleModeChange}>
                <SelectTrigger className="bg-background">
                  <SelectValue>
                    {selectedMode && selectedMode.name}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent className="bg-card border-border z-50">
                  {transportModes.map((mode) => (
                    <SelectItem key={mode.id} value={mode.id}>
                      <span className="flex items-center gap-2">
                        {getIcon(mode.icon, 'h-4 w-4')}
                        {mode.name}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {selectedMode && (
                <p className="text-xs text-muted-foreground">{selectedMode.description}</p>
              )}
            </div>

            {/* Shipment Weight */}
            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-wide text-muted-foreground">
                Shipment Weight
              </Label>
              <div className="flex gap-2">
                <Input
                  type="number"
                  value={weight}
                  onChange={(e) => handleWeightChange(Math.max(0, Number(e.target.value)))}
                  className="flex-1 bg-background"
                  min={0}
                  step={0.1}
                />
                <Select value={weightUnit} onValueChange={(v) => handleWeightUnitChange(v as 'kg' | 'tonnes')}>
                  <SelectTrigger className="w-24 bg-background">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-border z-50">
                    <SelectItem value="kg">kg</SelectItem>
                    <SelectItem value="tonnes">tonnes</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Distance */}
            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-wide text-muted-foreground">
                Distance
              </Label>
              <div className="flex gap-2">
                <Input
                  type="number"
                  value={distance}
                  onChange={(e) => handleDistanceChange(Math.max(0, Number(e.target.value)))}
                  className="flex-1 bg-background"
                  min={0}
                  step={10}
                />
                <Select value={distanceUnit} onValueChange={(v) => handleDistanceUnitChange(v as 'km' | 'miles')}>
                  <SelectTrigger className="w-24 bg-background">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-border z-50">
                    <SelectItem value="km">km</SelectItem>
                    <SelectItem value="miles">miles</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Load Factor */}
            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-wide text-muted-foreground">
                Load Factor: {loadFactor}%
              </Label>
              <Slider
                value={[loadFactor]}
                onValueChange={(v) => handleLoadFactorChange(v[0])}
                min={50}
                max={100}
                step={5}
                className="mt-3"
              />
              <p className="text-xs text-muted-foreground">
                {loadFactor < 100 ? 'Partially loaded vehicle' : 'Fully loaded vehicle'}
              </p>
            </div>
          </div>

          {/* Results Summary */}
          {result && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Energy Card */}
              <div className="bg-muted/30 border border-border p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Zap className="h-5 w-5 text-warning" />
                  <span className="text-xs uppercase tracking-wide text-muted-foreground font-medium">
                    Total Energy
                  </span>
                </div>
                <p className="text-3xl font-bold text-foreground">
                  {formatValue(result.totalEnergy)}
                  <span className="text-base font-normal text-muted-foreground ml-2">MJ</span>
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {formatValue(result.adjustedEnergyIntensity)} MJ/tkm × {formatValue(result.standardizedWeight * result.standardizedDistance)} tkm
                </p>
              </div>

              {/* Carbon Card */}
              <div className="bg-muted/30 border border-border p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Leaf className="h-5 w-5 text-success" />
                  <span className="text-xs uppercase tracking-wide text-muted-foreground font-medium">
                    Carbon Footprint
                  </span>
                </div>
                <p className="text-3xl font-bold text-foreground">
                  {formatValue(result.totalCarbon)}
                  <span className="text-base font-normal text-muted-foreground ml-2">kg CO₂e</span>
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {formatValue(result.adjustedCO2Intensity)} g CO₂e/tkm
                </p>
              </div>
            </div>
          )}

          {/* Comparison Chart */}
          <div className="space-y-3">
            <h4 className="text-xs uppercase tracking-wide text-muted-foreground font-medium">
              Mode Comparison — Carbon Footprint (kg CO₂e)
            </h4>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={comparisonData} layout="vertical" margin={{ left: 10, right: 30 }}>
                  <XAxis type="number" tickFormatter={(v) => formatValue(v)} />
                  <YAxis 
                    type="category" 
                    dataKey="shortName" 
                    width={60}
                    tick={{ fontSize: 11 }}
                  />
                  <Tooltip
                    formatter={(value: number) => [`${formatValue(value)} kg CO₂e`, 'Carbon']}
                    labelFormatter={(label) => {
                      const item = comparisonData.find((d) => d.shortName === label);
                      return item?.name || label;
                    }}
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '0px',
                    }}
                  />
                  <Bar dataKey="carbon" radius={0}>
                    {comparisonData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={entry.isSelected ? 'hsl(var(--primary))' : getCategoryColor(entry.category as TransportMode['category'])}
                        opacity={entry.isSelected ? 1 : 0.6}
                        stroke={entry.isSelected ? 'hsl(var(--foreground))' : 'none'}
                        strokeWidth={entry.isSelected ? 2 : 0}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="flex gap-4 justify-center text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <span className="w-3 h-3" style={{ backgroundColor: 'hsl(var(--info))' }} />
                Sea
              </span>
              <span className="flex items-center gap-1">
                <span className="w-3 h-3" style={{ backgroundColor: 'hsl(var(--warning))' }} />
                Land
              </span>
              <span className="flex items-center gap-1">
                <span className="w-3 h-3" style={{ backgroundColor: 'hsl(var(--destructive))' }} />
                Air
              </span>
            </div>
          </div>
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
};
