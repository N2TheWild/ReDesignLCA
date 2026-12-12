import { useState, useEffect } from 'react';
import { Zap, Recycle, Info, Plus, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { getGridRegionsByRegion, getGridRegionById } from '@/data/gridIntensity';
import { calculateEndOfLifeImpact, calculateUsePhaseImpact, GRID_LOSSES } from '@/lib/lifecycle';
import type { UsePhaseConfig, EndOfLifeConfig } from '@/hooks/useProjects';

export type { UsePhaseConfig, EndOfLifeConfig };

interface StretchGoalDesignProps {
  usePhase: UsePhaseConfig | null;
  endOfLife: EndOfLifeConfig | null;
  lifeExpectancy: number | null;
  massKg: number; // weighed material in the product, for end of life
  bioMassKg?: number; // bio-based part of it
  storedCarbonKg?: number; // biogenic CO2 stored in the bio-based part
  onUsePhaseChange: (config: UsePhaseConfig | null) => void;
  onEndOfLifeChange: (config: EndOfLifeConfig | null) => void;
  isLoading?: boolean;
}

export const StretchGoalDesign = ({
  usePhase,
  endOfLife,
  lifeExpectancy,
  massKg,
  bioMassKg = 0,
  storedCarbonKg = 0,
  onUsePhaseChange,
  onEndOfLifeChange,
  isLoading = false,
}: StretchGoalDesignProps) => {
  const [isOpen, setIsOpen] = useState(false);

  // Local state for use phase
  const [localPower, setLocalPower] = useState<string>(usePhase?.powerWatts?.toString() || '');
  const [localHours, setLocalHours] = useState<string>(usePhase?.hoursPerDay?.toString() || '');
  const [localGridId, setLocalGridId] = useState<string>(usePhase?.gridIntensityId || 'world-avg');
  const [timeUnit, setTimeUnit] = useState<'hours' | 'minutes'>('hours');

  // Local state for end of life
  const [localLandfill, setLocalLandfill] = useState<number>(endOfLife?.landfillPercent ?? 50);
  const [localIncineration, setLocalIncineration] = useState<number>(endOfLife?.incinerationPercent ?? 30);
  const [localRecycled, setLocalRecycled] = useState<number>(endOfLife?.recycledPercent ?? 20);

  const groupedRegions = getGridRegionsByRegion();

  // Sync local state with props (values are always stored in hours internally)
  useEffect(() => {
    setLocalPower(usePhase?.powerWatts?.toString() || '');
    setLocalGridId(usePhase?.gridIntensityId || 'world-avg');
    // Reset time unit to hours when loading from DB to avoid confusion
    setTimeUnit('hours');
    setLocalHours(usePhase?.hoursPerDay?.toString() || '');
  }, [usePhase]);

  useEffect(() => {
    setLocalLandfill(endOfLife?.landfillPercent ?? 50);
    setLocalIncineration(endOfLife?.incinerationPercent ?? 30);
    setLocalRecycled(endOfLife?.recycledPercent ?? 20);
  }, [endOfLife]);

  // Ensure percentages always sum to 100
  const handleSliderChange = (type: 'landfill' | 'incineration' | 'recycled', newValue: number) => {
    let newLandfill = localLandfill;
    let newIncineration = localIncineration;
    let newRecycled = localRecycled;

    if (type === 'landfill') {
      newLandfill = newValue;
      const remaining = 100 - newLandfill;
      const ratio = newIncineration + newRecycled > 0 
        ? newIncineration / (newIncineration + newRecycled) 
        : 0.5;
      newIncineration = Math.round(remaining * ratio);
      newRecycled = remaining - newIncineration;
    } else if (type === 'incineration') {
      newIncineration = newValue;
      const remaining = 100 - newIncineration;
      const ratio = newLandfill + newRecycled > 0 
        ? newLandfill / (newLandfill + newRecycled) 
        : 0.5;
      newLandfill = Math.round(remaining * ratio);
      newRecycled = remaining - newLandfill;
    } else {
      newRecycled = newValue;
      const remaining = 100 - newRecycled;
      const ratio = newLandfill + newIncineration > 0 
        ? newLandfill / (newLandfill + newIncineration) 
        : 0.5;
      newLandfill = Math.round(remaining * ratio);
      newIncineration = remaining - newLandfill;
    }

    // Clamp values
    newLandfill = Math.max(0, Math.min(100, newLandfill));
    newIncineration = Math.max(0, Math.min(100, newIncineration));
    newRecycled = Math.max(0, Math.min(100, newRecycled));

    setLocalLandfill(newLandfill);
    setLocalIncineration(newIncineration);
    setLocalRecycled(newRecycled);

    onEndOfLifeChange({
      landfillPercent: newLandfill,
      incinerationPercent: newIncineration,
      recycledPercent: newRecycled,
    });
  };

  const handleUsePhaseBlur = () => {
    const powerNum = parseFloat(localPower);
    const timeNum = parseFloat(localHours);
    
    // Convert to hours if in minutes
    const hoursNum = timeUnit === 'minutes' ? timeNum / 60 : timeNum;

    if (!isNaN(powerNum) && powerNum > 0 && !isNaN(hoursNum) && hoursNum > 0) {
      onUsePhaseChange({
        powerWatts: powerNum,
        hoursPerDay: hoursNum,
        gridIntensityId: localGridId,
      });
    } else if (localPower === '' && localHours === '') {
      onUsePhaseChange(null);
    }
  };

  const handleTimeUnitChange = (newUnit: 'hours' | 'minutes') => {
    if (newUnit === timeUnit) return;
    
    const currentValue = parseFloat(localHours);
    if (!isNaN(currentValue) && currentValue > 0) {
      // Convert the displayed value between units
      let newDisplayValue: number;
      if (timeUnit === 'hours' && newUnit === 'minutes') {
        newDisplayValue = currentValue * 60;
      } else {
        newDisplayValue = currentValue / 60;
      }
      setLocalHours(newDisplayValue.toString());
    }
    setTimeUnit(newUnit);
  };

  const handleGridChange = (gridId: string) => {
    setLocalGridId(gridId);
    const powerNum = parseFloat(localPower);
    const timeNum = parseFloat(localHours);
    
    // Convert to hours if in minutes
    const hoursNum = timeUnit === 'minutes' ? timeNum / 60 : timeNum;

    if (!isNaN(powerNum) && powerNum > 0 && !isNaN(hoursNum) && hoursNum > 0) {
      onUsePhaseChange({
        powerWatts: powerNum,
        hoursPerDay: hoursNum,
        gridIntensityId: gridId,
      });
    }
  };

  const selectedGridRegion = getGridRegionById(localGridId);

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <CollapsibleTrigger asChild>
        <Button
          variant="lime"
          size="lg"
          className="w-full font-bold text-2xl py-6 justify-center"
        >
          <Plus className="h-6 w-6 mr-3" />
          Stretch Goal Design
          <ChevronDown className={`h-5 w-5 ml-3 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </Button>
      </CollapsibleTrigger>

      <CollapsibleContent className="mt-4 space-y-4">
        {/* Use Phase Section */}
        <div className="border border-border bg-card p-6 rounded-lg space-y-5">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="h-5 w-5 text-primary" />
            <Label className="text-sm font-bold text-foreground uppercase tracking-wide">
              Use Phase (Energy Consumption)
            </Label>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Info className="h-4 w-4 text-muted-foreground cursor-help" />
                </TooltipTrigger>
                <TooltipContent className="max-w-sm">
                  <p className="font-semibold mb-1">Lifetime Use Phase Impact</p>
                  <p className="text-xs">E<sub>use</sub> = Power (kW) × Hours/Day × 365 × Lifespan × (1 + Losses)</p>
                  <p className="text-xs mt-1">C<sub>use</sub> = E<sub>use</sub> × Grid Intensity (gCO₂e/kWh)</p>
                  <p className="mt-2 text-xs">Grid intensity varies by region based on the local energy mix. Data sourced from IEA and EPA eGRID.</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>

          <div className="text-sm text-muted-foreground space-y-2">
            <p>The Use Phase measures annual operational energy and water consumption, where selecting high-efficiency subassemblies—such as low-wattage motors or advanced heating elements—directly reduces long-term carbon emissions and offsets the initial manufacturing impact.</p>
            <p><strong className="text-foreground">Key Metric:</strong> kgCO₂e / Year (Carbon emissions produced per year of operation).</p>
          </div>

          {!lifeExpectancy && (
            <p className="text-sm text-accent-foreground bg-accent p-3 rounded-md">
              ⚠️ Please set Life Expectancy above to calculate use phase impacts.
            </p>
          )}

          <div className="border border-border bg-muted/30 p-4 rounded-lg space-y-4">
            <div className="grid gap-4 md:grid-cols-3">
              {/* Power Input */}
              <div className="space-y-2">
                <Label className="text-sm text-muted-foreground">Power Consumption</Label>
                <div className="flex items-center gap-2">
                  <Input
                    type="number"
                    value={localPower}
                    onChange={(e) => setLocalPower(e.target.value)}
                    onBlur={handleUsePhaseBlur}
                    placeholder="e.g., 50"
                    className="bg-background"
                    min={0}
                    step={1}
                    disabled={isLoading}
                  />
                  <span className="text-sm text-muted-foreground w-8">W</span>
                </div>
              </div>

              {/* Time per Day */}
              <div className="space-y-2">
                <Label className="text-sm text-muted-foreground">Usage Time / Day</Label>
                <div className="flex items-center gap-2">
                  <Input
                    type="number"
                    value={localHours}
                    onChange={(e) => setLocalHours(e.target.value)}
                    onBlur={handleUsePhaseBlur}
                    placeholder={timeUnit === 'hours' ? 'e.g., 8' : 'e.g., 480'}
                    className="bg-background"
                    min={0}
                    max={timeUnit === 'hours' ? 24 : 1440}
                    step={timeUnit === 'hours' ? 0.5 : 15}
                    disabled={isLoading}
                  />
                  <Select value={timeUnit} onValueChange={(v) => handleTimeUnitChange(v as 'hours' | 'minutes')} disabled={isLoading}>
                    <SelectTrigger className="w-20 bg-background">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-popover">
                      <SelectItem value="hours">hrs</SelectItem>
                      <SelectItem value="minutes">min</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Grid Intensity */}
              <div className="space-y-2">
                <Label className="text-sm text-muted-foreground">Grid Region</Label>
                <Select value={localGridId} onValueChange={handleGridChange} disabled={isLoading}>
                  <SelectTrigger className="bg-background">
                    <SelectValue placeholder="Select region" />
                  </SelectTrigger>
                  <SelectContent className="bg-popover max-h-80">
                    {Object.entries(groupedRegions).map(([region, regions]) => (
                      <SelectGroup key={region}>
                        <SelectLabel className="text-xs text-muted-foreground uppercase">{region}</SelectLabel>
                        {regions.map((r) => (
                          <SelectItem key={r.id} value={r.id}>
                            {r.name} ({r.intensity} gCO₂e/kWh)
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {selectedGridRegion && (
              <p className="text-xs text-muted-foreground">
                Source: {selectedGridRegion.source} • Grid intensity includes transmission losses ({(GRID_LOSSES * 100).toFixed(0)}%)
              </p>
            )}

            {usePhase && usePhase.powerWatts > 0 && usePhase.hoursPerDay > 0 && (
              <div className="rounded-md bg-muted/40 px-4 py-3 text-sm">
                {lifeExpectancy && lifeExpectancy > 0 ? (() => {
                  const u = calculateUsePhaseImpact(usePhase, lifeExpectancy);
                  return (
                    <>
                      <span className="font-semibold text-foreground">Lifetime use: {u.carbonKg.toLocaleString(undefined, { maximumFractionDigits: 1 })} kg CO₂e</span>
                      <span className="text-muted-foreground"> · {u.energyKwh.toLocaleString(undefined, { maximumFractionDigits: 0 })} kWh over {lifeExpectancy} {lifeExpectancy === 1 ? 'year' : 'years'}. Included in the Proof of Improvement.</span>
                    </>
                  );
                })() : (
                  <span className="text-muted-foreground">Set the product&apos;s life expectancy above to calculate lifetime use. Until then it isn&apos;t counted.</span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* End of Life Section */}
        <div className="border border-border bg-card p-6 rounded-lg space-y-5">
          <div className="flex items-center gap-2 mb-2">
            <Recycle className="h-5 w-5 text-primary" />
            <Label className="text-sm font-bold text-foreground uppercase tracking-wide">
              End-of-Life Recovery
            </Label>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Info className="h-4 w-4 text-muted-foreground cursor-help" />
                </TooltipTrigger>
                <TooltipContent className="max-w-sm">
                  <p className="font-semibold mb-1">End-of-Life Carbon Impact</p>
                  <p className="text-xs">C<sub>eol</sub> = (% Landfill × Factor<sub>landfill</sub>) + (% Incineration × Factor<sub>incineration</sub>) − (% Recycled × Factor<sub>recycling</sub>)</p>
                  <p className="mt-2 text-xs">Higher recycling rates generate carbon credits by displacing virgin material production. Based on EPA WARM Model factors.</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>

          <p className="text-sm text-muted-foreground">
            The End-of-Life phase calculates the potential for circularity; by designing for disassembly and using recyclable materials, you can generate a "Carbon Credit" that reduces the net footprint by keeping materials out of landfills, ultimately lowering the total lifetime impact (kgCO<sub>2</sub>e / Year) and increasing the product's circularity percentage.
          </p>

          <div className="border border-border bg-muted/30 p-4 rounded-lg space-y-6">
            {/* Landfill Slider */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <Label className="text-sm text-muted-foreground">Landfill</Label>
                <span className="text-sm font-semibold text-foreground">{localLandfill}%</span>
              </div>
              <Slider
                value={[localLandfill]}
                onValueChange={([val]) => handleSliderChange('landfill', val)}
                max={100}
                step={1}
                className="w-full"
                disabled={isLoading}
              />
            </div>

            {/* Incineration Slider */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <Label className="text-sm text-muted-foreground">Incineration (with energy recovery)</Label>
                <span className="text-sm font-semibold text-foreground">{localIncineration}%</span>
              </div>
              <Slider
                value={[localIncineration]}
                onValueChange={([val]) => handleSliderChange('incineration', val)}
                max={100}
                step={1}
                className="w-full"
                disabled={isLoading}
              />
            </div>

            {/* Recycled Slider */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <Label className="text-sm text-muted-foreground">Recycled / Recovered</Label>
                <span className="text-sm font-semibold text-primary">{localRecycled}%</span>
              </div>
              <Slider
                value={[localRecycled]}
                onValueChange={([val]) => handleSliderChange('recycled', val)}
                max={100}
                step={1}
                className="w-full"
                disabled={isLoading}
              />
            </div>

            <p className="text-xs text-muted-foreground">
              Impact factors based on EPA WARM Model and Ecoinvent 3.8. Recycling provides carbon credits from avoided virgin material production.
            </p>

            <div className="rounded-md bg-muted/40 px-4 py-3 text-sm">
              {!endOfLife ? (
                <span className="text-muted-foreground">Adjust the split above to include end of life in the Proof of Improvement.</span>
              ) : massKg > 0 ? (() => {
                const other = Math.max(0, massKg - bioMassKg);
                const c = other > 0 ? calculateEndOfLifeImpact(endOfLife, other) : 0;
                const released = storedCarbonKg * ((endOfLife.landfillPercent + endOfLife.incinerationPercent) / 100);
                const fmt = (v: number) => v.toLocaleString(undefined, { maximumFractionDigits: 2 });
                return (
                  <>
                    <span className="font-semibold text-foreground">End of life: {c + released < 0 ? '−' : ''}{fmt(Math.abs(c + released))} kg CO₂e{c + released < 0 ? ' (net credit)' : ''}</span>
                    <span className="text-muted-foreground"> for {fmt(massKg)} kg of material. Included in the Proof of Improvement.</span>
                    {storedCarbonKg > 0 && (
                      <span className="block mt-1 text-muted-foreground">
                        Includes {fmt(released)} kg CO₂ released from the {fmt(storedCarbonKg)} kg stored in bio-based materials (the recycled share stays stored).
                      </span>
                    )}
                  </>
                );
              })() : (
                <span className="text-muted-foreground">Add materials with a weight to calculate end of life.</span>
              )}
            </div>
          </div>
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
};
