import { useEffect, useRef, useState } from 'react';
import { BookOpen, Database, FlaskConical, Scale, ExternalLink, AlertTriangle, ChevronDown, Recycle } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { SEO } from '@/components/SEO';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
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

// Collapsible Section Component
const CollapsibleSection = ({ 
  icon: Icon, 
  iconBgColor, 
  iconColor, 
  title, 
  children, 
  defaultOpen = false 
}: { 
  icon: React.ElementType; 
  iconBgColor: string; 
  iconColor: string; 
  title: string; 
  children: React.ReactNode;
  defaultOpen?: boolean;
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <CollapsibleTrigger className="w-full">
        <div className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-card border border-border hover:bg-muted/50 transition-colors cursor-pointer">
          <div className="flex items-center gap-4">
            <div className={`rounded-2xl ${iconBgColor} p-3`}>
              <Icon className={`h-7 w-7 ${iconColor}`} />
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-foreground text-left">{title}</h2>
          </div>
          <ChevronDown className={`h-6 w-6 text-muted-foreground transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
        </div>
      </CollapsibleTrigger>
      <CollapsibleContent className="mt-4 space-y-6">
        {children}
      </CollapsibleContent>
    </Collapsible>
  );
};

const Sources = () => {
  return (
    <>
      <SEO
        title="LCA Methodology & Data Sources - ISO 14040 Compliant Calculations"
        description="Learn about our Life Cycle Assessment methodology aligned with ISO 14040/14044 standards. Data sources include ICE Database, IDEMAT, Ecoinvent, and UL SPOT for accurate environmental impact calculations."
        keywords="LCA methodology, ISO 14040, ISO 14044, life cycle assessment standards, environmental impact calculation, ICE database, IDEMAT, Ecoinvent, embodied carbon methodology, LCA data sources, carbon footprint calculation"
        canonicalPath="/sources"
      />
      <div className="min-h-screen bg-background">

      <main className="container max-w-5xl px-4 py-12 space-y-6 animate-fade-in">
        
        {/* Hurdles for Closing The Loop */}
        <CollapsibleSection
          icon={AlertTriangle}
          iconBgColor="bg-destructive/20"
          iconColor="text-destructive"
          title="Hurdles for Closing The Loop"
          defaultOpen={true}
        >
          <div className="bento-box border-destructive/30">
            <h3 className="text-xl font-bold text-foreground mb-4">Statement on Real-World Recycling Constraints for LCA</h3>
            <div className="space-y-4 text-muted-foreground leading-relaxed">
              <p>
                When utilizing LCA tools to validate product circularity, it is critical to distinguish between 
                <strong className="text-foreground"> theoretical recyclability</strong> and <strong className="text-foreground">actual material recovery realities</strong>. 
                Effective circular design must account for the constraints of current waste management infrastructure, 
                which often renders "design for recycling" ineffective if not aligned with market realities.
              </p>
              
              <div className="rounded-xl bg-muted/30 border border-border/50 p-4">
                <h4 className="font-bold text-foreground mb-2">The "Core Four" Dominance</h4>
                <p>
                  Currently, global recycling infrastructure is primarily optimized for only four material streams that possess 
                  high economic value and established end-markets: <strong className="text-foreground">Aluminum</strong>, 
                  <strong className="text-foreground"> Steel</strong>, <strong className="text-foreground">PET Plastic (#1)</strong>, and 
                  <strong className="text-foreground"> high-quality Cardboard</strong>. Design scenarios relying on other materials 
                  reaching a closed-loop scenario should be scrutinized.
                </p>
              </div>

              <div className="rounded-xl bg-muted/30 border border-border/50 p-4">
                <h4 className="font-bold text-foreground mb-2">The "Wishcycling" Impact</h4>
                <p>
                  Consumers frequently place non-recyclable items into curbside bins based on intent rather than capability. 
                  This "wishcycling" introduces contaminants that degrade the quality of viable recyclables and increases processing costs.
                </p>
              </div>

              <div className="rounded-xl bg-muted/30 border border-border/50 p-4">
                <h4 className="font-bold text-foreground mb-2">Facility Rejection Drivers</h4>
                <p>
                  Materials are routinely discarded at Material Recovery Facilities (MRFs) due to a lack of viable secondary markets, 
                  high cost of separation, or technical difficulty in reprocessing (e.g., mixed plastics, flexible films, food-soiled fiber).
                </p>
              </div>

              <p className="pt-2 border-t border-border/50">
                To accurately model product circularity, LCA practitioners must map their material choices against the 
                <strong className="text-foreground"> functional capabilities of recycling infrastructure</strong>, rather than 
                assuming 100% recovery based on material type alone.
              </p>
            </div>
          </div>
        </CollapsibleSection>

        {/* Strategies for Designing for Circularity - Separate Section */}
        <CollapsibleSection
          icon={Recycle}
          iconBgColor="bg-primary/20"
          iconColor="text-primary"
          title="Strategies for Designing for Circularity"
          defaultOpen={true}
        >
          <div className="bento-box border-primary/30">
            <p className="text-muted-foreground leading-relaxed mb-6">
              Building upon the reality of current recycling limitations, designing for circularity requires a shift from 
              simply aiming for "recyclability" to ensuring materials remain in the economy. Here are key strategies for 
              LCA practitioners and designers to implement:
            </p>
            
            <div className="space-y-4">
              <div className="rounded-xl bg-primary/10 border border-primary/30 p-4">
                <h4 className="font-bold text-foreground mb-2">1. Prioritize Material Simplicity (Monomaterials)</h4>
                <ul className="text-muted-foreground space-y-2 list-disc list-inside">
                  <li>Design products using a <strong className="text-foreground">single material type</strong> (e.g., all-polyethylene packaging). This eliminates the need for complex separation, which is the primary reason mixed plastics are landfilled.</li>
                  <li>Avoid laminates (e.g., plastic bonded to aluminum foil), as these are technically difficult and expensive to separate.</li>
                </ul>
              </div>

              <div className="rounded-xl bg-primary/10 border border-primary/30 p-4">
                <h4 className="font-bold text-foreground mb-2">2. Design for Disassembly</h4>
                <p className="text-muted-foreground">
                  Use <strong className="text-foreground">mechanical fasteners</strong> (screws, snaps) rather than adhesives or welding. 
                  This allows components to be easily separated, repaired, or replaced, extending the product's life and 
                  facilitating material recovery at end-of-life.
                </p>
              </div>

              <div className="rounded-xl bg-primary/10 border border-primary/30 p-4">
                <h4 className="font-bold text-foreground mb-2">3. Design for Material Value Retention</h4>
                <ul className="text-muted-foreground space-y-2 list-disc list-inside">
                  <li>Focus on materials with <strong className="text-foreground">high economic value</strong> and established secondary markets (the "Core Four" mentioned earlier).</li>
                  <li>If using plastics, utilize high-demand resins like <strong className="text-foreground">PET or HDPE</strong>, and avoid additives (dyes, fillers) that degrade the quality of the recycled resin.</li>
                </ul>
              </div>

              <div className="rounded-xl bg-primary/10 border border-primary/30 p-4">
                <h4 className="font-bold text-foreground mb-2">4. Implement Circular Business Models</h4>
                <p className="text-muted-foreground">
                  Design for <strong className="text-foreground">reuse, remanufacturing, or leasing</strong> rather than just recycling. 
                  Keeping a product intact is far more energy-efficient and retains more value than breaking it down into raw materials.
                </p>
              </div>

              <div className="rounded-xl bg-info/10 border border-info/30 p-4">
                <h4 className="font-bold text-foreground mb-2">5. Validate via "End-of-Life" Modeling in LCA</h4>
                <p className="text-muted-foreground">
                  Instead of assuming 100% recycling, use your LCA tool to model <strong className="text-foreground">realistic scenarios</strong> where 
                  a portion of the material is lost during sorting or cannot find a market. This provides a more honest assessment 
                  of the product's true circular impact.
                </p>
              </div>

              <div className="rounded-xl bg-muted/50 border border-border p-4 mt-6">
                <p className="text-muted-foreground italic text-center">
                  Would you like me to develop a specific LCA scenario comparing a monomaterial design to a composite design for your product?
                </p>
              </div>
            </div>
          </div>
        </CollapsibleSection>

        {/* Methodology Overview */}
        <CollapsibleSection
          icon={Scale}
          iconBgColor="bg-primary/20"
          iconColor="text-primary"
          title="About the Calculations & Methodology"
        >
          <div className="bento-box">
            <h3 className="text-xl font-bold text-foreground mb-4">Methodology Overview</h3>
            <p className="text-muted-foreground leading-relaxed">
              This tool utilizes <strong className="text-foreground">Life Cycle Assessment (LCA)</strong> principles to quantify the 
              environmental footprint of product designs. Our calculation framework is aligned with the{' '}
              <strong className="text-foreground">ISO 14040:2006</strong> and <strong className="text-foreground">ISO 14044:2006</strong> international standards, 
              which govern the principles, requirements, and guidelines for conducting a rigorous LCA.
            </p>
          </div>
        </CollapsibleSection>

        {/* The Calculation Formula */}
        <CollapsibleSection
          icon={FlaskConical}
          iconBgColor="bg-info/20"
          iconColor="text-info"
          title="The Calculation Formula"
        >
          <div className="bento-box">
            <p className="text-muted-foreground mb-8">
              To ensure accuracy, every component is analyzed through four distinct layers of impact:
            </p>

            {/* Main Formula */}
            <div className="rounded-2xl bg-muted/30 border border-border/50 p-8 my-8">
              <div className="text-center overflow-x-auto text-foreground">
                <LaTeX 
                  formula="I_{total} = \left[ \left( I_{material} + I_{manufacturing} + I_{finishing} + I_{components} \right) \times \left( 1 + W_{factor} \right) \right] + I_{transport}"
                />
              </div>
              <p className="text-center text-sm text-muted-foreground mt-4">
                Components (subassemblies) are pre-calculated lifecycle impacts. Transportation is added separately as waste factor does not apply to logistics.
              </p>
            </div>

            <Separator className="my-8 bg-border/50" />

            {/* Breakdown of each term */}
            <div className="grid gap-4 md:grid-cols-2">
              {/* Material Impact */}
              <div className="bento-box bg-impact-gwp/5 border-impact-gwp/20">
                <h4 className="text-lg font-bold text-foreground mb-3 flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-impact-gwp" />
                  Material Impact
                </h4>
                <div className="bg-muted/30 rounded-xl p-4 mb-4 overflow-x-auto">
                  <LaTeX formula="I_{material} = W_{part} \times F_{material}" />
                </div>
                <p className="text-sm text-muted-foreground">
                  Calculated by multiplying the <strong className="text-foreground">net weight</strong> of the part by the raw material's
                  <em> cradle-to-gate</em> factor (GWP, Energy, Water, or Toxicity).
                </p>
              </div>

              {/* Manufacturing Impact */}
              <div className="bento-box bg-impact-energy/5 border-impact-energy/20">
                <h4 className="text-lg font-bold text-foreground mb-3 flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-impact-energy" />
                  Manufacturing Impact
                </h4>
                <div className="bg-muted/30 rounded-xl p-4 mb-4 overflow-x-auto">
                  <LaTeX formula="I_{mfg} = \sum W \times E \times C" />
                </div>
                <p className="text-sm text-muted-foreground">
                  Sum of all energy-intensive processes (e.g., Injection Molding, CNC Machining) 
                  required to shape the material.
                </p>
              </div>

              {/* Waste Factor */}
              <div className="bento-box bg-destructive/5 border-destructive/20">
                <h4 className="text-lg font-bold text-foreground mb-3 flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-destructive" />
                  Waste Factor
                </h4>
                <div className="bg-muted/30 rounded-xl p-4 mb-4 overflow-x-auto">
                  <LaTeX formula="W_{factor} = \frac{Removed}{Final}" />
                </div>
                <p className="text-sm text-muted-foreground">
                  Accounts for <strong className="text-foreground">subtractive processes</strong> where material is removed. 
                  A 50% waste factor means 1.5 kg raw material for 1 kg finished part.
                </p>
              </div>

              {/* Subassembly Impact */}
              <div className="bento-box bg-primary/5 border-primary/20">
                <h4 className="text-lg font-bold text-foreground mb-3 flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-primary" />
                  Subassembly Impact
                </h4>
                <div className="bg-muted/30 rounded-xl p-4 mb-4 overflow-x-auto">
                  <LaTeX formula="I_{components} = \sum Q_i \times F_i" />
                </div>
                <p className="text-sm text-muted-foreground">
                  Sum of all <strong className="text-foreground">pre-calculated component impacts</strong> (motors, PCBs, batteries) 
                  multiplied by their quantity. Uses cradle-to-gate factors from manufacturer EPDs.
                </p>
              </div>

              {/* Validation Delta */}
              <div className="bento-box bg-info/5 border-info/20">
                <h4 className="text-lg font-bold text-foreground mb-3 flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-info" />
                  Validation Delta
                </h4>
                <div className="bg-muted/30 rounded-xl p-4 mb-4 overflow-x-auto">
                  <LaTeX formula="\Delta\% = \frac{I_{legacy} - I_{new}}{I_{legacy}} \times 100" />
                </div>
                <p className="text-sm text-muted-foreground">
                  The percentage improvement when comparing the legacy product to the proposed redesign. 
                  Positive values indicate <strong className="text-foreground">environmental improvement</strong>.
                </p>
              </div>

              {/* Transportation Impact */}
              <div className="bento-box bg-impact-water/5 border-impact-water/20 md:col-span-2">
                <h4 className="text-lg font-bold text-foreground mb-3 flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-impact-water" />
                  Transportation Impact
                </h4>
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <div className="bg-muted/30 rounded-xl p-4 mb-4 overflow-x-auto">
                      <LaTeX formula="E_{transport} = W \times D \times I_E \times \frac{100}{LF}" />
                    </div>
                    <p className="text-sm text-muted-foreground">
                      <strong className="text-foreground">Total Energy (MJ)</strong>: Weight (tonnes) × Distance (km) × Energy Intensity (MJ/tkm), 
                      adjusted by Load Factor.
                    </p>
                  </div>
                  <div>
                    <div className="bg-muted/30 rounded-xl p-4 mb-4 overflow-x-auto">
                      <LaTeX formula="C_{transport} = \frac{W \times D \times I_{CO_2}}{1000} \times \frac{100}{LF}" />
                    </div>
                    <p className="text-sm text-muted-foreground">
                      <strong className="text-foreground">Carbon (kg CO₂e)</strong>: Weight × Distance × CO₂ Intensity (g/tkm) ÷ 1000, 
                      adjusted by Load Factor percentage.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CollapsibleSection>

        {/* Data Sources */}
        <CollapsibleSection
          icon={Database}
          iconBgColor="bg-impact-toxicity/20"
          iconColor="text-impact-toxicity"
          title="Data Sources & References"
        >
          <p className="text-lg text-muted-foreground">
            Our environmental indicators are synthesized from the most recognized and scientifically vetted 
            databases in the sustainability industry.
          </p>

          {/* Primary Material Data */}
          <div className="bento-box">
            <h3 className="text-xl font-bold text-foreground mb-6 flex items-center gap-3">
              <span className="text-2xl">📦</span>
              Primary Material Data
            </h3>
            <div className="grid gap-4">
              <div className="rounded-2xl border border-border/50 p-5 bg-muted/20 hover:bg-muted/30 transition-colors">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h4 className="text-lg font-bold text-foreground">ICE Database</h4>
                    <p className="text-sm text-muted-foreground">
                      <em>Inventory of Carbon and Energy</em>
                    </p>
                  </div>
                  <span className="text-xs bg-primary/20 text-primary px-3 py-1.5 rounded-full font-semibold">v3.0</span>
                </div>
                <p className="text-muted-foreground">
                  Sourced from the <strong className="text-foreground">University of Bath</strong>. This provides the industry-standard 
                  "Embodied Carbon" and "Embodied Energy" factors for metals, plastics, and construction materials.
                </p>
              </div>

              <div className="rounded-2xl border border-border/50 p-5 bg-muted/20 hover:bg-muted/30 transition-colors">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h4 className="text-lg font-bold text-foreground">IDEMAT</h4>
                    <p className="text-sm text-muted-foreground">
                      <em>Industrial Design & Engineering Material Database</em>
                    </p>
                  </div>
                  <span className="text-xs bg-primary/20 text-primary px-3 py-1.5 rounded-full font-semibold">2026</span>
                </div>
                <p className="text-muted-foreground">
                  Developed by <strong className="text-foreground">Delft University of Technology</strong>. Used for specialized industrial materials, 
                  human toxicity (CTUh), and water consumption indicators.
                </p>
              </div>

              <div className="rounded-2xl border border-border/50 p-5 bg-muted/20 hover:bg-muted/30 transition-colors">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h4 className="text-lg font-bold text-foreground">Ecoinvent</h4>
                    <p className="text-sm text-muted-foreground">
                      <em>Global Life Cycle Inventory Database</em>
                    </p>
                  </div>
                  <span className="text-xs bg-primary/20 text-primary px-3 py-1.5 rounded-full font-semibold">v3.10</span>
                </div>
                <p className="text-muted-foreground">
                  A global leader in life cycle inventory data. Used to verify Global Warming Potential (GWP) 
                  and energy demand for complex polymers and electronics.
                </p>
              </div>
            </div>
          </div>

          {/* Manufacturing Process Data */}
          <div className="bento-box">
            <h3 className="text-xl font-bold text-foreground mb-6 flex items-center gap-3">
              <span className="text-2xl">⚙️</span>
              Manufacturing Process Data
            </h3>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-border/50 p-5 bg-muted/20 hover:bg-muted/30 transition-colors">
                <h4 className="text-lg font-bold text-foreground mb-2">CES Selector (Granta Design)</h4>
                <p className="text-muted-foreground">
                  Provides the energy-intensity ranges for industrial shaping and finishing processes.
                </p>
              </div>

              <div className="rounded-2xl border border-border/50 p-5 bg-muted/20 hover:bg-muted/30 transition-colors">
                <h4 className="text-lg font-bold text-foreground mb-2">USEtox® Model</h4>
                <p className="text-muted-foreground">
                  The scientific basis for our Human Toxicity calculations, representing the global standard 
                  for characterization of toxic impacts.
                </p>
              </div>
            </div>
          </div>

          {/* Subassembly / Component Data */}
          <div className="bento-box">
            <h3 className="text-xl font-bold text-foreground mb-6 flex items-center gap-3">
              <span className="text-2xl">🔌</span>
              Subassembly & Component Data
            </h3>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-border/50 p-5 bg-muted/20 hover:bg-muted/30 transition-colors">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h4 className="text-lg font-bold text-foreground">Ecoinvent</h4>
                    <p className="text-sm text-muted-foreground">
                      <em>Electrical Components Database</em>
                    </p>
                  </div>
                  <span className="text-xs bg-primary/20 text-primary px-3 py-1.5 rounded-full font-semibold">v3.10</span>
                </div>
                <p className="text-muted-foreground">
                  Provides cradle-to-gate factors for <strong className="text-foreground">electric motors, PCBs, batteries</strong>, 
                  and other electronic components based on global manufacturing averages.
                </p>
              </div>

              <div className="rounded-2xl border border-border/50 p-5 bg-muted/20 hover:bg-muted/30 transition-colors">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h4 className="text-lg font-bold text-foreground">Manufacturer EPDs</h4>
                    <p className="text-sm text-muted-foreground">
                      <em>Environmental Product Declarations</em>
                    </p>
                  </div>
                  <span className="text-xs bg-info/20 text-info px-3 py-1.5 rounded-full font-semibold">Verified</span>
                </div>
                <p className="text-muted-foreground">
                  Third-party verified declarations from component manufacturers. Used for 
                  <strong className="text-foreground"> high-accuracy component-level</strong> carbon footprints.
                </p>
              </div>

              <div className="rounded-2xl border border-border/50 p-5 bg-muted/20 hover:bg-muted/30 transition-colors md:col-span-2">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h4 className="text-lg font-bold text-foreground">GaBi Database</h4>
                    <p className="text-sm text-muted-foreground">
                      <em>Sphera LCA Database</em>
                    </p>
                  </div>
                  <span className="text-xs bg-primary/20 text-primary px-3 py-1.5 rounded-full font-semibold">2024</span>
                </div>
                <p className="text-muted-foreground">
                  Industry-leading database for complex assemblies including <strong className="text-foreground">heating elements, 
                  sensors, displays</strong>, and integrated circuits. Provides complete lifecycle data from raw material 
                  extraction through manufacturing.
                </p>
              </div>
            </div>
          </div>

          {/* Transportation Data */}
          <div className="bento-box">
            <h3 className="text-xl font-bold text-foreground mb-6 flex items-center gap-3">
              <span className="text-2xl">🚚</span>
              Transportation & Logistics Data
            </h3>
            <div className="grid gap-4">
              <div className="rounded-2xl border border-border/50 p-5 bg-muted/20 hover:bg-muted/30 transition-colors">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h4 className="text-lg font-bold text-foreground">EcoTransIT World</h4>
                    <p className="text-sm text-muted-foreground">
                      <em>Ecological Transport Information Tool</em>
                    </p>
                  </div>
                  <span className="text-xs bg-primary/20 text-primary px-3 py-1.5 rounded-full font-semibold">2024</span>
                </div>
                <p className="text-muted-foreground">
                  Industry-standard methodology for calculating environmental impacts of freight transport. 
                  Provides <strong className="text-foreground">energy consumption</strong> and <strong className="text-foreground">CO₂ emissions</strong> factors 
                  per ton-kilometer (tkm) for road, rail, sea, and air freight.
                </p>
              </div>

              <div className="rounded-2xl border border-border/50 p-5 bg-muted/20 hover:bg-muted/30 transition-colors">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h4 className="text-lg font-bold text-foreground">GLEC Framework</h4>
                    <p className="text-sm text-muted-foreground">
                      <em>Global Logistics Emissions Council</em>
                    </p>
                  </div>
                  <span className="text-xs bg-primary/20 text-primary px-3 py-1.5 rounded-full font-semibold">v3.0</span>
                </div>
                <p className="text-muted-foreground">
                  The globally recognized methodology for harmonized calculation of logistics emissions. 
                  Aligned with <strong className="text-foreground">ISO 14083</strong> standards for GHG quantification in transport.
                </p>
              </div>
            </div>

            {/* Transport Mode Reference Table */}
            <div className="mt-6 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-2 font-semibold text-foreground">Transport Mode</th>
                    <th className="text-right py-2 font-semibold text-foreground">Energy (MJ/tkm)</th>
                    <th className="text-right py-2 font-semibold text-foreground">CO₂ (g/tkm)</th>
                  </tr>
                </thead>
                <tbody className="text-muted-foreground">
                  <tr className="border-b border-border/50">
                    <td className="py-2">Cargo Ship (Ocean)</td>
                    <td className="text-right">0.12</td>
                    <td className="text-right">12</td>
                  </tr>
                  <tr className="border-b border-border/50">
                    <td className="py-2">Rail (Freight)</td>
                    <td className="text-right">0.35</td>
                    <td className="text-right">35</td>
                  </tr>
                  <tr className="border-b border-border/50">
                    <td className="py-2">Heavy Truck (32t - 40t)</td>
                    <td className="text-right">1.2</td>
                    <td className="text-right">110</td>
                  </tr>
                  <tr className="border-b border-border/50">
                    <td className="py-2">Medium Truck (7.5t - 16t)</td>
                    <td className="text-right">2.4</td>
                    <td className="text-right">220</td>
                  </tr>
                  <tr className="border-b border-border/50">
                    <td className="py-2">Air Freight (Short Haul)</td>
                    <td className="text-right">12.5</td>
                    <td className="text-right">1,100</td>
                  </tr>
                  <tr>
                    <td className="py-2">Air Freight (Long Haul)</td>
                    <td className="text-right">7.8</td>
                    <td className="text-right">650</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </CollapsibleSection>

        {/* Disclaimer */}
        <div className="bento-box border-warning/30 bg-warning/5">
          <div className="flex gap-4">
            <div className="rounded-xl bg-warning/20 p-3 h-fit">
              <AlertTriangle className="h-6 w-6 text-warning" />
            </div>
            <div>
              <h4 className="text-lg font-bold text-foreground mb-2">Disclaimer</h4>
              <p className="text-muted-foreground leading-relaxed">
                This tool is intended for <strong className="text-foreground">comparative design validation</strong> and "What-If" scenario modeling. 
                While we utilize industry-standard factors, results should be used to identify environmental "hotspots" 
                rather than as a final certified <strong className="text-foreground">Environmental Product Declaration (EPD)</strong>.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center text-muted-foreground pt-4">
          <p>
            Questions about our methodology?{' '}
            <a href="#" className="text-primary hover:underline inline-flex items-center gap-1 font-medium">
              Contact our team <ExternalLink className="h-3 w-3" />
            </a>
          </p>
        </div>
      </main>
    </div>
    </>
  );
};

export default Sources;
