import { getMaterialById } from '@/data/materials';
import { MaterialSelector } from '@/components/calculator/MaterialSelector';
import { WeightInput } from '@/components/calculator/WeightInput';
import { isPerLiter } from '@/lib/impact';

interface MaterialComparisonInputCardProps {
  label: string;
  variant: 'a' | 'b';
  selectedMaterialId: string;
  onMaterialChange: (id: string) => void;
  weight: number;
  onWeightChange: (weight: number) => void;
}

export function MaterialComparisonInputCard({
  label,
  variant,
  selectedMaterialId,
  onMaterialChange,
  weight,
  onWeightChange,
}: MaterialComparisonInputCardProps) {
  const borderColor = variant === 'a' ? 'border-primary/30' : 'border-accent/30';
  const headerBg = variant === 'a' ? 'bg-primary/10' : 'bg-accent/10';

  return (
    <div className={`rounded-xl border-2 ${borderColor} bg-card/90 backdrop-blur-xl overflow-hidden`}>
      {/* Header */}
      <div className={`${headerBg} px-6 py-4 border-b border-border/50`}>
        <h2 className="text-lg font-bold text-foreground uppercase tracking-wide">
          {label}
        </h2>
      </div>

      {/* Input Section */}
      <div className="p-6 space-y-6">
        <MaterialSelector
          value={selectedMaterialId}
          onValueChange={onMaterialChange}
        />
        <WeightInput value={weight} onChange={onWeightChange} perLiter={isPerLiter(getMaterialById(selectedMaterialId))} />
      </div>
    </div>
  );
}
