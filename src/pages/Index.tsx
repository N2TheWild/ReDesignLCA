import { useState } from 'react';
import { Leaf, Zap, Droplet, Skull, Recycle } from 'lucide-react';
import { getMaterialById, Material, materials } from '@/data/materials';
import { MaterialSelector } from '@/components/calculator/MaterialSelector';
import { WeightInput } from '@/components/calculator/WeightInput';
import { IndicatorCard } from '@/components/calculator/IndicatorCard';
import { ComparisonPanel } from '@/components/calculator/ComparisonPanel';
import { ImpactChart } from '@/components/calculator/ImpactChart';

const Index = () => {
  const [selectedMaterialId, setSelectedMaterialId] = useState<string>('');
  const [weight, setWeight] = useState<number>(1);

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

  return (
    <div className="min-h-screen gradient-industrial">
      {/* Header */}
      <header className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="container max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-lg gradient-sage p-2">
                <Recycle className="h-5 w-5 text-primary-foreground" strokeWidth={1.5} />
              </div>
              <div>
                <h1 className="text-lg font-semibold text-foreground">Material LCA Calculator</h1>
                <p className="text-xs text-muted-foreground">Life Cycle Assessment for Product Designers</p>
              </div>
            </div>
            <div className="hidden sm:flex items-center gap-2 text-xs text-muted-foreground bg-secondary/50 px-3 py-1.5 rounded-full">
              <span className="font-medium">{materials.length}</span>
              <span>materials</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container max-w-6xl mx-auto px-4 py-8">
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Input Section */}
          <div className="lg:col-span-1 space-y-6">
            <div className="rounded-xl border border-border bg-card p-6 shadow-card">
              <h2 className="text-sm font-semibold text-foreground uppercase tracking-wide mb-6">
                Material Input
              </h2>
              <div className="space-y-6">
                <MaterialSelector
                  value={selectedMaterialId}
                  onValueChange={setSelectedMaterialId}
                />
                <WeightInput value={weight} onChange={setWeight} />
              </div>
            </div>

            {/* Data Source */}
            <div className="rounded-lg border border-border bg-muted/30 p-4">
              <p className="text-xs text-muted-foreground">
                <span className="font-medium">Data Sources:</span> ICE Database & IDEMAT 2026
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                All values per 1kg of material
              </p>
            </div>
          </div>

          {/* Results Section */}
          <div className="lg:col-span-2 space-y-6">
            {/* Indicator Cards */}
            <div className="grid gap-4 sm:grid-cols-2">
              <IndicatorCard
                title="Global Warming Potential"
                value={impact.gwp}
                unit="kg CO₂e"
                icon={Leaf}
                variant="gwp"
                isNegative={selectedMaterial?.gwp ? selectedMaterial.gwp < 0 : false}
              />
              <IndicatorCard
                title="Energy Consumption"
                value={impact.energy}
                unit="MJ"
                icon={Zap}
                variant="energy"
              />
              <IndicatorCard
                title="Water Usage"
                value={impact.water}
                unit="L"
                icon={Droplet}
                variant="water"
              />
              <IndicatorCard
                title="Human Toxicity"
                value={impact.toxicity}
                unit="CTUh"
                icon={Skull}
                variant="toxicity"
              />
            </div>

            {/* What If Comparison */}
            {selectedMaterial && weight > 0 && (
              <ComparisonPanel selectedMaterial={selectedMaterial} weight={weight} />
            )}

            {/* Impact Chart */}
            {selectedMaterial && weight > 0 && (
              <ImpactChart material={selectedMaterial} weight={weight} />
            )}

            {/* Empty State */}
            {!selectedMaterial && (
              <div className="rounded-xl border border-dashed border-border bg-muted/20 p-12 text-center">
                <Recycle className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" strokeWidth={1} />
                <p className="text-muted-foreground">
                  Select a material to see its environmental impact
                </p>
                <p className="text-sm text-muted-foreground/70 mt-1">
                  Choose from {materials.length} materials across 5 categories
                </p>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card/50 mt-auto">
        <div className="container max-w-6xl mx-auto px-4 py-6">
          <p className="text-xs text-center text-muted-foreground">
            Built for sustainable product design decisions • Data from ICE & IDEMAT 2026
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
