import { useState } from 'react';
import { Leaf, Zap, Droplet, Skull, Recycle, Car, TreeDeciduous, Lightbulb, Smartphone, ShowerHead, GlassWater, Cigarette, Equal } from 'lucide-react';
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
          <div className="relative py-8 mb-8 -mx-4 px-4 bg-black/65">
            {/* Instructions text */}
            <div className="text-center">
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

      {/* Metrics Explainer Section */}
      <section className="bg-card border-t border-border/50">
        <div className="container max-w-7xl mx-auto px-4 py-12">
          <h2 className="text-2xl font-bold text-foreground text-center mb-2">
            Understanding Environmental Impact Metrics
          </h2>
          <p className="text-muted-foreground text-center mb-10 max-w-2xl mx-auto">
            These metrics help quantify the environmental footprint of materials. Here's what they mean in everyday terms.
          </p>
          
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {/* CO2 Equivalent */}
            <div className="p-6 rounded-xl border border-border bg-background">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2.5 rounded-xl bg-impact-gwp/10">
                  <Leaf className="h-5 w-5 text-impact-gwp" />
                </div>
                <div>
                  <h3 className="font-bold text-foreground">kg CO₂e</h3>
                  <p className="text-xs text-muted-foreground">Global Warming Potential</p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                Carbon dioxide equivalent measures greenhouse gas emissions contributing to climate change.
              </p>
              {/* Visual Comparison */}
              <div className="p-4 rounded-xl bg-impact-gwp/5 border border-impact-gwp/20">
                <div className="flex items-center justify-center gap-3 mb-3">
                  <div className="flex flex-col items-center">
                    <span className="text-2xl font-bold text-impact-gwp">1</span>
                    <span className="text-xs text-muted-foreground">kg CO₂e</span>
                  </div>
                  <Equal className="h-4 w-4 text-muted-foreground" />
                  <div className="flex flex-col items-center gap-1">
                    <Car className="h-8 w-8 text-impact-gwp" />
                    <span className="text-xs text-muted-foreground text-center">4 miles</span>
                  </div>
                </div>
                <div className="border-t border-impact-gwp/20 pt-3 mt-2">
                  <div className="flex items-center justify-center gap-2">
                    <span className="text-xs text-muted-foreground">or absorbed by</span>
                    <div className="flex gap-0.5">
                      {[...Array(3)].map((_, i) => (
                        <TreeDeciduous key={i} className="h-5 w-5 text-impact-gwp/70" />
                      ))}
                    </div>
                    <span className="text-xs text-muted-foreground">/ year</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Energy */}
            <div className="p-6 rounded-xl border border-border bg-background">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2.5 rounded-xl bg-impact-energy/10">
                  <Zap className="h-5 w-5 text-impact-energy" />
                </div>
                <div>
                  <h3 className="font-bold text-foreground">MJ</h3>
                  <p className="text-xs text-muted-foreground">Energy Consumption</p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                Megajoules measure the total energy required to produce a material, from extraction to processing.
              </p>
              {/* Visual Comparison */}
              <div className="p-4 rounded-xl bg-impact-energy/5 border border-impact-energy/20">
                <div className="flex items-center justify-center gap-3 mb-3">
                  <div className="flex flex-col items-center">
                    <span className="text-2xl font-bold text-impact-energy">1</span>
                    <span className="text-xs text-muted-foreground">MJ</span>
                  </div>
                  <Equal className="h-4 w-4 text-muted-foreground" />
                  <div className="flex flex-col items-center gap-1">
                    <Lightbulb className="h-8 w-8 text-impact-energy" />
                    <span className="text-xs text-muted-foreground text-center">3 hours</span>
                  </div>
                </div>
                <div className="border-t border-impact-energy/20 pt-3 mt-2">
                  <div className="flex items-center justify-center gap-2">
                    <span className="text-xs text-muted-foreground">or</span>
                    <div className="flex gap-0.5">
                      {[...Array(4)].map((_, i) => (
                        <Smartphone key={i} className="h-4 w-4 text-impact-energy/70" />
                      ))}
                    </div>
                    <span className="text-xs text-muted-foreground">×30 charges</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Water */}
            <div className="p-6 rounded-xl border border-border bg-background">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2.5 rounded-xl bg-impact-water/10">
                  <Droplet className="h-5 w-5 text-impact-water" />
                </div>
                <div>
                  <h3 className="font-bold text-foreground">L</h3>
                  <p className="text-xs text-muted-foreground">Water Usage</p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                Liters of water consumed or polluted during the material's production lifecycle.
              </p>
              {/* Visual Comparison */}
              <div className="p-4 rounded-xl bg-impact-water/5 border border-impact-water/20">
                <div className="flex items-center justify-center gap-3 mb-3">
                  <div className="flex flex-col items-center">
                    <span className="text-2xl font-bold text-impact-water">10</span>
                    <span className="text-xs text-muted-foreground">Liters</span>
                  </div>
                  <Equal className="h-4 w-4 text-muted-foreground" />
                  <div className="flex flex-col items-center gap-1">
                    <ShowerHead className="h-8 w-8 text-impact-water" />
                    <span className="text-xs text-muted-foreground text-center">2 min</span>
                  </div>
                </div>
                <div className="border-t border-impact-water/20 pt-3 mt-2">
                  <div className="flex items-center justify-center gap-2">
                    <span className="text-xs text-muted-foreground">or</span>
                    <div className="flex gap-0.5">
                      {[...Array(5)].map((_, i) => (
                        <GlassWater key={i} className="h-4 w-4 text-impact-water/70" />
                      ))}
                    </div>
                    <span className="text-xs text-muted-foreground">×50</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Toxicity */}
            <div className="p-6 rounded-xl border border-border bg-background">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2.5 rounded-xl bg-impact-toxicity/10">
                  <Skull className="h-5 w-5 text-impact-toxicity" />
                </div>
                <div>
                  <h3 className="font-bold text-foreground">CTUh</h3>
                  <p className="text-xs text-muted-foreground">Human Toxicity</p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                Comparative Toxic Units measure potential health impacts from toxic substance exposure.
              </p>
              {/* Visual Comparison */}
              <div className="p-4 rounded-xl bg-impact-toxicity/5 border border-impact-toxicity/20">
                <div className="flex items-center justify-center gap-3 mb-3">
                  <div className="flex flex-col items-center">
                    <span className="text-lg font-bold text-impact-toxicity">10⁻⁶</span>
                    <span className="text-xs text-muted-foreground">CTUh</span>
                  </div>
                  <Equal className="h-4 w-4 text-muted-foreground" />
                  <div className="flex flex-col items-center gap-1">
                    <Cigarette className="h-8 w-8 text-impact-toxicity" />
                    <span className="text-xs text-muted-foreground text-center">0.1×</span>
                  </div>
                </div>
                <div className="border-t border-impact-toxicity/20 pt-3 mt-2">
                  <p className="text-xs text-muted-foreground text-center">
                    Statistical health risk equivalent
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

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
