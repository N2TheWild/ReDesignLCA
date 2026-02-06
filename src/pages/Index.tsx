import { useState } from 'react';
import { Leaf, Zap, Droplet, Skull, Recycle } from 'lucide-react';
import { getMaterialById, Material, materials } from '@/data/materials';
import { MaterialSelector } from '@/components/calculator/MaterialSelector';
import { WeightInput } from '@/components/calculator/WeightInput';
import { IndicatorCard } from '@/components/calculator/IndicatorCard';
import { ComparisonPanel } from '@/components/calculator/ComparisonPanel';
import { ImpactChart } from '@/components/calculator/ImpactChart';
import { useUnitStore, weightConversions } from '@/stores/unitStore';
import splashHero from '@/assets/splash-hero.png';

const Index = () => {
  const [selectedMaterialId, setSelectedMaterialId] = useState<string>('');
  const [weight, setWeight] = useState<number>(1);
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
   
   // Get dynamic unit label for display
   const unitLabel = weightConversions[weightUnit].shortLabel;

  return (
    <div className="min-h-screen bg-background">
      {/* Header - Centered */}
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-xl sticky top-0 z-10">
        <div className="container max-w-7xl mx-auto px-4 py-6">
          <div className="flex flex-col items-center text-center">
            <div className="rounded-2xl gradient-sage p-3 mb-3">
              <Recycle className="h-6 w-6 text-primary-foreground" strokeWidth={1.5} />
            </div>
            <h1 className="text-xl font-bold text-foreground">Material LCA Calculator</h1>
            <p className="text-sm text-muted-foreground mt-1">Life Cycle Assessment for Product Designers</p>
            <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/50 px-4 py-2 rounded-2xl mt-3">
              <span className="font-bold text-foreground">{materials.length}</span>
              <span>materials</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content with Background Image */}
      <main className="relative">
        {/* Background Image with Tint */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url(${splashHero})` }}
        />
        <div className="absolute inset-0 bg-black/30" />
        
        {/* Content */}
        <div className="relative z-10 container max-w-7xl mx-auto px-4 py-8">
          {/* Description with dark tinted background */}
          <div className="relative -mx-4 px-4 py-8 mb-8">
            {/* 80% black tint spanning full width */}
            <div className="absolute inset-0 bg-black/80 -mx-[calc(50vw-50%)] px-[calc(50vw-50%)]" 
                 style={{ left: 'calc(-50vw + 50%)', right: 'calc(-50vw + 50%)' }} />
            
            {/* Instructions text */}
            <div className="relative z-10 text-center">
              <p className="text-lg text-white/90 mb-1">
                Select a material to see its environmental impact
              </p>
              <p className="text-white/70">
                Choose from {materials.length} materials across 5 categories
              </p>
            </div>
          </div>
  
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Input Section - Glassmorphism Sidebar */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bento-box glass-strong bg-card/80 backdrop-blur-xl">
                <h2 className="text-lg font-bold text-foreground uppercase tracking-wide mb-6">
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
              <div className="bento-box bg-card/80 backdrop-blur-xl">
                <p className="text-sm text-muted-foreground">
                  <span className="font-semibold text-foreground">Data Sources:</span> ICE, IDEMAT, Ecoinvent & UL SPOT
                </p>
                <p className="text-sm text-muted-foreground mt-2">
                  All values per 1kg of material
                </p>
              </div>
            </div>

            {/* Results Section */}
            <div className="lg:col-span-8 space-y-6">
              {/* Indicator Cards - Bento Grid */}
              <div className="grid gap-4 sm:grid-cols-2">
                <IndicatorCard
                  title="Global Warming Potential"
                  value={impact.gwp}
                  unit={`kg CO₂e/${unitLabel}`}
                  icon={Leaf}
                  variant="gwp"
                  isNegative={selectedMaterial?.gwp ? selectedMaterial.gwp < 0 : false}
                  size="large"
                  whiteBackground
                />
                <IndicatorCard
                  title="Energy Consumption"
                  value={impact.energy}
                  unit={`MJ/${unitLabel}`}
                  icon={Zap}
                  variant="energy"
                  size="large"
                  whiteBackground
                />
                <IndicatorCard
                  title="Water Usage"
                  value={impact.water}
                  unit={`L/${unitLabel}`}
                  icon={Droplet}
                  variant="water"
                  whiteBackground
                />
                <IndicatorCard
                  title="Human Toxicity"
                  value={impact.toxicity}
                  unit={`CTUh/${unitLabel}`}
                  icon={Skull}
                  variant="toxicity"
                  whiteBackground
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
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/50 bg-card/30 mt-auto">
        <div className="container max-w-7xl mx-auto px-4 py-6">
          <p className="text-sm text-center text-muted-foreground">
            Built for sustainable product design decisions • Data from ICE & IDEMAT 2026
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
