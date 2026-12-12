import { useState } from 'react';
import { Leaf, Zap, Droplet, Skull } from 'lucide-react';
import { getMaterialById, Material } from '@/data/materials';
import { MaterialSelector } from '@/components/calculator/MaterialSelector';
import { WeightInput } from '@/components/calculator/WeightInput';
import { isPerLiter } from '@/lib/impact';
import { materialToxLevel } from '@/lib/toxicity';
import { IndicatorCard } from '@/components/calculator/IndicatorCard';
import { useUnitStore, weightConversions } from '@/stores/unitStore';

interface MaterialComparisonCardProps {
  label: string;
  variant: 'a' | 'b';
  selectedMaterialId: string;
  onMaterialChange: (id: string) => void;
  weight: number;
  onWeightChange: (weight: number) => void;
}

export function MaterialComparisonCard({
  label,
  variant,
  selectedMaterialId,
  onMaterialChange,
  weight,
  onWeightChange,
}: MaterialComparisonCardProps) {
  const { weightUnit } = useUnitStore();
  const selectedMaterial = getMaterialById(selectedMaterialId);

  const calculateImpact = (material: Material | undefined) => {
    if (!material) return { gwp: 0, energy: 0, water: 0, toxicity: 0 };
    return {
      gwp: material.gwp * weight,
      energy: material.energy * weight,
      water: material.water * weight,
      toxicity: material.toxicity * weight,
    };
  };

  const impact = calculateImpact(selectedMaterial);
  const unitLabel = weightConversions[weightUnit].shortLabel;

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

      {/* Impact Indicators */}
      <div className="p-6 pt-0 grid gap-3 grid-cols-2">
        <IndicatorCard
          title="GWP"
          value={impact.gwp}
          unit="kg CO₂e"
          icon={Leaf}
          variant="gwp"
          isNegative={selectedMaterial?.gwp ? selectedMaterial.gwp < 0 : false}
          size="default"
          whiteBackground
        />
        <IndicatorCard
          title="Energy"
          value={impact.energy}
          unit="MJ"
          icon={Zap}
          variant="energy"
          size="default"
          whiteBackground
        />
        <IndicatorCard
          title="Water"
          value={impact.water}
          unit="L"
          icon={Droplet}
          variant="water"
          size="default"
          whiteBackground
        />
        <IndicatorCard
          title="Toxicity"
          value={impact.toxicity}
          unit=""
          text={materialToxLevel(selectedMaterial) ?? '—'}
          note="Relative indicator"
          icon={Skull}
          variant="toxicity"
          size="default"
          whiteBackground
        />
      </div>
    </div>
  );
}
