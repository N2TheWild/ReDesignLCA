import { useState, useEffect } from 'react';
import { Leaf, Zap, Droplet, Skull, Recycle, Car, TreeDeciduous, Lightbulb, Smartphone, ShowerHead, GlassWater, Cigarette, Equal, ArrowLeftRight } from 'lucide-react';
import { materials } from '@/data/materials';
import { MaterialComparisonInputCard } from '@/components/calculator/MaterialComparisonInputCard';
import { MetricsComparisonChart } from '@/components/calculator/MetricsComparisonChart';
import { ComparisonSummary } from '@/components/calculator/ComparisonSummary';
import { SEO } from '@/components/SEO';
import splashHero from '@/assets/splash-hero.png';

const Index = () => {
  const [materialAId, setMaterialAId] = useState<string>('');
  const [materialBId, setMaterialBId] = useState<string>('');
  const [weightA, setWeightA] = useState<number>(1);
  const [weightB, setWeightB] = useState<number>(1);

  // Scroll to top on page load
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <>
      <SEO
        title="Material Comparison Tool - Compare Environmental Impact of Materials"
        description="Compare carbon footprint, embodied energy, water usage, and toxicity between 148+ materials. Free LCA material comparison tool for engineers and designers making sustainable product decisions."
        keywords="material comparison, carbon footprint comparison, embodied carbon, material selection, sustainable materials, eco-friendly materials, material database, LCA materials, environmental impact, GWP comparison, engineering materials"
        canonicalPath="/calculator"
      />
      <div className="min-h-screen bg-background">
      {/* Large Header Area */}
      <div className="bg-primary relative overflow-hidden">
        <img 
          src="/library-header-texture.png" 
          alt="" 
          className="absolute inset-0 w-full h-full object-cover opacity-50 pointer-events-none"
        />
        <div className="max-w-6xl mx-auto px-6 md:px-8 py-12 md:py-16 relative z-10">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-6">
            <div>
              <span className="text-xs text-primary-foreground/70 uppercase tracking-wide block mb-2">Tool</span>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-primary-foreground">
                Compare Materials
              </h1>
              <p className="text-primary-foreground/80 font-bold mt-4 max-w-xl">
                Compare environmental impacts side-by-side
              </p>
            </div>
            <div className="bg-card rounded-lg p-4 text-center shadow-sm">
              <span className="text-muted-foreground text-sm block">Available</span>
              <span className="text-3xl font-bold text-foreground">{materials.length}</span>
              <span className="text-muted-foreground text-sm block">materials</span>
            </div>
          </div>
        </div>
      </div>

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
          {/* Instruction Box - shown when materials not selected */}
          {(!materialAId || !materialBId) && (
            <div className="rounded-xl bg-card p-6 mb-6 text-center shadow-sm">
              <p className="text-lg font-medium text-foreground mb-1">Select both materials to compare</p>
              <p className="text-sm text-muted-foreground">Choose Material A and Material B below to see the comparison chart</p>
            </div>
          )}
  
          {/* Side-by-Side Material Inputs */}
          <div className="grid gap-6 lg:grid-cols-2 mb-6">
            <MaterialComparisonInputCard
              label="Material A"
              variant="a"
              selectedMaterialId={materialAId}
              onMaterialChange={setMaterialAId}
              weight={weightA}
              onWeightChange={setWeightA}
            />
            <MaterialComparisonInputCard
              label="Material B"
              variant="b"
              selectedMaterialId={materialBId}
              onMaterialChange={setMaterialBId}
              weight={weightB}
              onWeightChange={setWeightB}
            />
          </div>

          {/* Metrics Comparison Chart */}
          <div className="mb-8">
            <MetricsComparisonChart
              materialAId={materialAId}
              materialBId={materialBId}
              weightA={weightA}
              weightB={weightB}
            />
          </div>

          {/* Comparison Summary */}
          <ComparisonSummary
            materialAId={materialAId}
            materialBId={materialBId}
            weightA={weightA}
            weightB={weightB}
          />

          {/* Data Source */}
          <div className="mt-8 rounded-xl bg-card/80 backdrop-blur-xl p-6 text-center">
            <p className="text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">Data Sources:</span> ICE, IDEMAT, Ecoinvent & UL SPOT
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              All values per 1kg of material
            </p>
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
            <div className="p-6 rounded-xl border border-border bg-background flex flex-col">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2.5 rounded-xl bg-impact-gwp/10">
                  <Leaf className="h-5 w-5 text-impact-gwp" />
                </div>
                <div>
                  <h3 className="font-bold text-foreground">kg CO₂e</h3>
                  <p className="text-xs text-muted-foreground">Global Warming Potential</p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-4 min-h-[3rem]">
                <span className="font-bold text-foreground">Carbon dioxide equivalent</span> measures greenhouse gas emissions contributing to climate change.
              </p>
              <div className="p-4 rounded-xl bg-impact-gwp/5 border border-impact-gwp/20 mt-auto">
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
            <div className="p-6 rounded-xl border border-border bg-background flex flex-col">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2.5 rounded-xl bg-impact-energy/10">
                  <Zap className="h-5 w-5 text-impact-energy" />
                </div>
                <div>
                  <h3 className="font-bold text-foreground">MJ</h3>
                  <p className="text-xs text-muted-foreground">Energy Consumption</p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-4 min-h-[3rem]">
                <span className="font-bold text-foreground">Megajoules</span> measure the total energy required to produce a material, from extraction to processing.
              </p>
              <div className="p-4 rounded-xl bg-impact-energy/5 border border-impact-energy/20 mt-auto">
                <div className="flex items-center justify-center gap-3 mb-3">
                  <div className="flex flex-col items-center">
                    <span className="text-2xl font-bold text-impact-energy">1</span>
                    <span className="text-xs text-muted-foreground">MJ</span>
                  </div>
                  <Equal className="h-4 w-4 text-muted-foreground" />
                  <div className="flex flex-col items-center gap-1">
                    <Lightbulb className="h-8 w-8 text-impact-energy" />
                    <span className="text-xs text-muted-foreground text-center">28 hrs</span>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground text-center mb-1">10W LED bulb</p>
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
            <div className="p-6 rounded-xl border border-border bg-background flex flex-col">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2.5 rounded-xl bg-impact-water/10">
                  <Droplet className="h-5 w-5 text-impact-water" />
                </div>
                <div>
                  <h3 className="font-bold text-foreground">L</h3>
                  <p className="text-xs text-muted-foreground">Water Usage</p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-4 min-h-[3rem]">
                <span className="font-bold text-foreground">Liters of water</span> consumed or polluted during the material's production lifecycle.
              </p>
              <div className="p-4 rounded-xl bg-impact-water/5 border border-impact-water/20 mt-auto">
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
            <div className="p-6 rounded-xl border border-border bg-background flex flex-col">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2.5 rounded-xl bg-impact-toxicity/10">
                  <Skull className="h-5 w-5 text-impact-toxicity" />
                </div>
                <div>
                  <h3 className="font-bold text-foreground">CTUh</h3>
                  <p className="text-xs text-muted-foreground">Human Toxicity</p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-4 min-h-[3rem]">
                <span className="font-bold text-foreground">Comparative Toxic Units for humans</span> measure potential health impacts from toxic substance exposure.
              </p>
              <div className="p-4 rounded-xl bg-impact-toxicity/5 border border-impact-toxicity/20 mt-auto">
                <div className="flex items-center justify-center gap-3 mb-3">
                  <div className="flex flex-col items-center">
                    <span className="text-2xl font-bold text-impact-toxicity">1</span>
                    <span className="text-xs text-muted-foreground">CTUh</span>
                  </div>
                  <Equal className="h-4 w-4 text-muted-foreground" />
                  <div className="flex flex-col items-center gap-1">
                    <Cigarette className="h-8 w-8 text-impact-toxicity" />
                    <span className="text-xs text-muted-foreground text-center">1 person</span>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground text-center mb-1">affected by disease</p>
                <div className="border-t border-impact-toxicity/20 pt-3 mt-2">
                  <p className="text-xs text-muted-foreground text-center">
                    Most materials score far below 1 — typical values are in the millionths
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
    </>
  );
};

export default Index;
