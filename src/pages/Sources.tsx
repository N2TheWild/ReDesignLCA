import { useEffect, useRef } from 'react';
import { ArrowLeft, BookOpen, Database, FlaskConical, Scale, ExternalLink, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { useNavigate } from 'react-router-dom';
import katex from 'katex';
import 'katex/dist/katex.min.css';

// Component to render LaTeX formulas
const LaTeX = ({ formula, displayMode = true }: { formula: string; displayMode?: boolean }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current) {
      katex.render(formula, containerRef.current, {
        throwOnError: false,
        displayMode,
        trust: true,
      });
    }
  }, [formula, displayMode]);

  return <div ref={containerRef} className={displayMode ? 'my-4' : 'inline-block'} />;
};

const Sources = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center px-4">
          <Button variant="ghost" size="sm" onClick={() => navigate('/')} className="mr-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-primary" />
            <h1 className="text-xl font-bold tracking-tight">RedesignLab</h1>
            <span className="text-muted-foreground">|</span>
            <span className="text-sm text-muted-foreground">Sources & Methodology</span>
          </div>
        </div>
      </header>

      <main className="container max-w-4xl px-4 py-8 space-y-8">
        {/* Methodology Overview */}
        <section className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-primary/10 p-2">
              <Scale className="h-6 w-6 text-primary" />
            </div>
            <h2 className="text-2xl font-bold text-foreground">About the Calculations & Methodology</h2>
          </div>
          
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Methodology Overview</CardTitle>
            </CardHeader>
            <CardContent className="prose prose-sm dark:prose-invert max-w-none">
              <p className="text-muted-foreground leading-relaxed">
                This tool utilizes <strong>Life Cycle Assessment (LCA)</strong> principles to quantify the 
                environmental footprint of product designs. Our calculation framework is aligned with the{' '}
                <strong>ISO 14040:2006</strong> and <strong>ISO 14044:2006</strong> international standards, 
                which govern the principles, requirements, and guidelines for conducting a rigorous LCA.
              </p>
            </CardContent>
          </Card>
        </section>

        {/* The Calculation Formula */}
        <section className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-primary/10 p-2">
              <FlaskConical className="h-6 w-6 text-primary" />
            </div>
            <h2 className="text-2xl font-bold text-foreground">The Calculation Formula</h2>
          </div>

          <Card>
            <CardContent className="pt-6">
              <p className="text-muted-foreground mb-6">
                To ensure accuracy, every component is analyzed through three distinct layers of impact:
              </p>

              {/* Main Formula */}
              <div className="rounded-xl bg-muted/50 border border-border p-6 my-6">
                <div className="text-center overflow-x-auto">
                  <LaTeX 
                    formula="I_{total} = \left( I_{material} + I_{manufacturing} + I_{finishing} \right) \times \left( 1 + W_{factor} \right)"
                  />
                </div>
              </div>

              <Separator className="my-6" />

              {/* Breakdown of each term */}
              <div className="space-y-6">
                {/* Material Impact */}
                <div className="rounded-lg border border-border p-4 bg-card">
                  <h4 className="font-semibold text-foreground mb-2 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-green-500" />
                    Material Impact
                  </h4>
                  <div className="pl-4 border-l-2 border-green-500/30">
                    <div className="bg-muted/30 rounded-lg p-3 mb-3 overflow-x-auto">
                      <LaTeX formula="I_{material} = W_{part} \times F_{material}" />
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Calculated by multiplying the <strong>net weight</strong> of the part by the raw material's 
                      <em> cradle-to-gate</em> factor (GWP, Energy, Water, or Toxicity).
                    </p>
                  </div>
                </div>

                {/* Manufacturing Impact */}
                <div className="rounded-lg border border-border p-4 bg-card">
                  <h4 className="font-semibold text-foreground mb-2 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-amber-500" />
                    Manufacturing Impact
                  </h4>
                  <div className="pl-4 border-l-2 border-amber-500/30">
                    <div className="bg-muted/30 rounded-lg p-3 mb-3 overflow-x-auto">
                      <LaTeX formula="I_{manufacturing} = \sum_{i=1}^{n} \left( W_{part} \times E_{process_i} \times C_{energy} \right)" />
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Sum of all energy-intensive processes (e.g., Injection Molding, CNC Machining, Die Casting) 
                      required to shape the material. Each process contributes energy consumption converted to carbon emissions.
                    </p>
                  </div>
                </div>

                {/* Waste Factor */}
                <div className="rounded-lg border border-border p-4 bg-card">
                  <h4 className="font-semibold text-foreground mb-2 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-red-500" />
                    Waste Factor
                  </h4>
                  <div className="pl-4 border-l-2 border-red-500/30">
                    <div className="bg-muted/30 rounded-lg p-3 mb-3 overflow-x-auto">
                      <LaTeX formula="W_{factor} = \frac{\text{Material Removed}}{\text{Final Part Weight}}" />
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Accounts for <strong>subtractive processes</strong> (like CNC machining) where material is removed. 
                      For example, a 50% waste factor calculates the carbon cost of <strong>1.5 kg</strong> of raw material 
                      to produce a <strong>1 kg</strong> finished part.
                    </p>
                  </div>
                </div>

                {/* Validation Delta */}
                <div className="rounded-lg border border-border p-4 bg-card">
                  <h4 className="font-semibold text-foreground mb-2 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-blue-500" />
                    Validation Delta
                  </h4>
                  <div className="pl-4 border-l-2 border-blue-500/30">
                    <div className="bg-muted/30 rounded-lg p-3 mb-3 overflow-x-auto">
                      <LaTeX formula="\Delta\% = \frac{I_{legacy} - I_{redesign}}{I_{legacy}} \times 100" />
                    </div>
                    <p className="text-sm text-muted-foreground">
                      The percentage improvement (or regression) when comparing the legacy product to the proposed redesign. 
                      Positive values indicate <strong>environmental improvement</strong>.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Data Sources */}
        <section className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-primary/10 p-2">
              <Database className="h-6 w-6 text-primary" />
            </div>
            <h2 className="text-2xl font-bold text-foreground">Data Sources & References</h2>
          </div>

          <p className="text-muted-foreground">
            Our environmental indicators are synthesized from the most recognized and scientifically vetted 
            databases in the sustainability industry.
          </p>

          {/* Primary Material Data */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <span className="text-xl">📦</span>
                Primary Material Data
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-lg border border-border p-4 hover:bg-muted/30 transition-colors">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-semibold text-foreground">ICE Database</h4>
                    <p className="text-sm text-muted-foreground mt-1">
                      <em>Inventory of Carbon and Energy</em>
                    </p>
                  </div>
                  <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full">v3.0</span>
                </div>
                <p className="text-sm text-muted-foreground mt-2">
                  Sourced from the <strong>University of Bath</strong>. This provides the industry-standard 
                  "Embodied Carbon" and "Embodied Energy" factors for metals, plastics, and construction materials.
                </p>
              </div>

              <div className="rounded-lg border border-border p-4 hover:bg-muted/30 transition-colors">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-semibold text-foreground">IDEMAT</h4>
                    <p className="text-sm text-muted-foreground mt-1">
                      <em>Industrial Design & Engineering Material Database</em>
                    </p>
                  </div>
                  <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full">2026</span>
                </div>
                <p className="text-sm text-muted-foreground mt-2">
                  Developed by <strong>Delft University of Technology</strong>. Used for specialized industrial materials, 
                  human toxicity (CTUh), and water consumption indicators.
                </p>
              </div>

              <div className="rounded-lg border border-border p-4 hover:bg-muted/30 transition-colors">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-semibold text-foreground">Ecoinvent</h4>
                    <p className="text-sm text-muted-foreground mt-1">
                      <em>Global Life Cycle Inventory Database</em>
                    </p>
                  </div>
                  <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full">v3.10</span>
                </div>
                <p className="text-sm text-muted-foreground mt-2">
                  A global leader in life cycle inventory data. Used to verify Global Warming Potential (GWP) 
                  and energy demand for complex polymers and electronics.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Manufacturing Process Data */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <span className="text-xl">⚙️</span>
                Manufacturing Process Data
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-lg border border-border p-4 hover:bg-muted/30 transition-colors">
                <h4 className="font-semibold text-foreground">CES Selector (Granta Design)</h4>
                <p className="text-sm text-muted-foreground mt-2">
                  Provides the energy-intensity ranges for industrial shaping and finishing processes.
                </p>
              </div>

              <div className="rounded-lg border border-border p-4 hover:bg-muted/30 transition-colors">
                <h4 className="font-semibold text-foreground">USEtox® Model</h4>
                <p className="text-sm text-muted-foreground mt-2">
                  The scientific basis for our Human Toxicity calculations, representing the global standard 
                  for characterization of toxic impacts.
                </p>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Disclaimer */}
        <Card className="border-amber-500/50 bg-amber-500/5">
          <CardContent className="pt-6">
            <div className="flex gap-4">
              <AlertTriangle className="h-6 w-6 text-amber-500 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-foreground mb-2">Disclaimer</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  This tool is intended for <strong>comparative design validation</strong> and "What-If" scenario modeling. 
                  While we utilize industry-standard factors, results should be used to identify environmental "hotspots" 
                  rather than as a final certified <strong>Environmental Product Declaration (EPD)</strong>.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center text-sm text-muted-foreground pt-4">
          <p>
            Questions about our methodology?{' '}
            <a href="#" className="text-primary hover:underline inline-flex items-center gap-1">
              Contact our team <ExternalLink className="h-3 w-3" />
            </a>
          </p>
        </div>
      </main>
    </div>
  );
};

export default Sources;
