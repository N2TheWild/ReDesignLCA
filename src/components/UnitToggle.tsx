import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { 
  useUnitStore, 
  WeightUnit, 
  AreaUnit, 
  weightConversions, 
  areaConversions 
} from '@/stores/unitStore';
import { cn } from '@/lib/utils';

interface WeightUnitToggleProps {
  className?: string;
}

export function WeightUnitToggle({ className }: WeightUnitToggleProps) {
  const { weightUnit, setWeightUnit } = useUnitStore();
  
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <span className="text-xs text-muted-foreground">Unit:</span>
      <ToggleGroup 
        type="single" 
        value={weightUnit} 
        onValueChange={(value) => value && setWeightUnit(value as WeightUnit)}
        className="bg-secondary/50 p-0.5 rounded-lg"
      >
        {(Object.keys(weightConversions) as WeightUnit[]).map((unit) => (
          <ToggleGroupItem 
            key={unit} 
            value={unit}
            className="text-xs px-2 py-1 h-7 data-[state=on]:bg-primary data-[state=on]:text-primary-foreground rounded-md"
          >
            {weightConversions[unit].shortLabel}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
}

interface AreaUnitToggleProps {
  className?: string;
}

export function AreaUnitToggle({ className }: AreaUnitToggleProps) {
  const { areaUnit, setAreaUnit } = useUnitStore();
  
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <span className="text-xs text-muted-foreground">Unit:</span>
      <ToggleGroup 
        type="single" 
        value={areaUnit} 
        onValueChange={(value) => value && setAreaUnit(value as AreaUnit)}
        className="bg-secondary/50 p-0.5 rounded-lg"
      >
        {(Object.keys(areaConversions) as AreaUnit[]).map((unit) => (
          <ToggleGroupItem 
            key={unit} 
            value={unit}
            className="text-xs px-2 py-1 h-7 data-[state=on]:bg-primary data-[state=on]:text-primary-foreground rounded-md"
          >
            {areaConversions[unit].shortLabel}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
}
