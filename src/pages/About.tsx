import { SEO } from '@/components/SEO';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import {
  Package, Search, Factory, Truck, Recycle, BarChart3,
  ArrowDown, Lightbulb, Leaf, FlaskConical, Droplets, Zap,
  CheckCircle2, ArrowRight, Clock, Target, Sparkles, ShieldCheck, Layers, Wrench
} from 'lucide-react';

const steps = [
  {
    icon: Package,
    label: 'Raw Materials',
    description: 'What is your product made of? We look at the environmental cost of extracting and processing every material — metals, plastics, bio-based, and more.',
    color: 'text-primary',
    bgColor: 'bg-primary/10',
  },
  {
    icon: Factory,
    label: 'Manufacturing',
    description: 'How is it built? Injection molding, CNC machining, casting — each process uses different amounts of energy and creates different waste.',
    color: 'text-accent-foreground',
    bgColor: 'bg-accent/30',
  },
  {
    icon: Truck,
    label: 'Transportation',
    description: 'How does it get to you? Shipping by sea, air, rail, or truck each has a different carbon footprint depending on distance and weight.',
    color: 'text-info',
    bgColor: 'bg-info/10',
  },
  {
    icon: Lightbulb,
    label: 'Use Phase',
    description: 'How long does it last and how much energy does it use while being used? A longer-lasting product spreads its environmental impact over more years.',
    color: 'text-warning',
    bgColor: 'bg-warning/10',
  },
  {
    icon: Recycle,
    label: 'End of Life',
    description: 'What happens when it\'s done? Can it be recycled, composted, or does it end up in a landfill? This matters a lot for total impact.',
    color: 'text-success',
    bgColor: 'bg-success/10',
  },
];

const metrics = [
  {
    icon: Leaf,
    label: 'Carbon Footprint',
    unit: 'kg CO₂e',
    description: 'How much greenhouse gas is released — like the "weight" of pollution in the air.',
  },
  {
    icon: Zap,
    label: 'Energy Use',
    unit: 'MJ',
    description: 'How much energy is consumed — measured in megajoules, like counting how many lightbulbs you could power.',
  },
  {
    icon: Droplets,
    label: 'Water Use',
    unit: 'liters',
    description: 'How much fresh water is used up — a precious resource that varies hugely by material.',
  },
  {
    icon: FlaskConical,
    label: 'Toxicity',
    unit: 'CTUh',
    description: 'How harmful the chemicals involved are to human health — some materials are much safer than others.',
  },
];

const About = () => {
  return (
    <>
      <SEO
        title="How This Tool Works | ReDesign LCA"
        description="A simple visual guide explaining how life cycle assessment works and how this tool helps you design more sustainable products."
      />
      <div className="min-h-screen bg-background">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-16">

          {/* Hero */}
          <div className="mb-12 sm:mb-16">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-foreground tracking-tight mb-4">
              How This Tool Works
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground max-w-2xl leading-relaxed">
              Every product leaves a mark on the planet. This tool measures that mark across the
              <strong className="text-foreground"> entire life</strong> of your product — from the ground it came from to where it ends up — so you can make smarter, greener design choices.
            </p>
          </div>

          {/* What is LCA */}
          <Card className="mb-12 border-2 border-primary/20">
            <CardContent className="p-6 sm:p-8">
              <div className="flex items-start gap-4">
                <div className="rounded-xl bg-primary/10 p-3 shrink-0">
                  <Search className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-foreground mb-2">
                    What is a Life Cycle Assessment?
                  </h2>
                  <p className="text-muted-foreground leading-relaxed">
                    Think of it like a <strong className="text-foreground">report card for your product's environmental impact</strong>.
                    Instead of grading math or science, it grades how much carbon, energy, water, and
                    toxic chemicals your product uses — from the moment raw materials are pulled from the
                    earth to the moment the product is thrown away or recycled. It's called "life cycle"
                    because it covers the product's whole life.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Flowchart Section */}
          <div className="mb-16">
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">
              The 5 Life Stages
            </h2>
            <p className="text-muted-foreground mb-8">
              Every product goes through these stages. We measure the environmental cost at each one.
            </p>

            <div className="relative">
              {steps.map((step, index) => (
                <div key={step.label}>
                  {/* Step Card */}
                  <div className="flex items-stretch gap-4 sm:gap-6">
                    {/* Vertical line + icon */}
                    <div className="flex flex-col items-center shrink-0 w-12 sm:w-14">
                      <div className={`rounded-xl ${step.bgColor} p-3 z-10 border-2 border-border`}>
                        <step.icon className={`h-5 w-5 sm:h-6 sm:w-6 ${step.color}`} />
                      </div>
                      {index < steps.length - 1 && (
                        <div className="flex-1 w-0.5 bg-border my-1" />
                      )}
                    </div>

                    {/* Content */}
                    <div className="pb-8 sm:pb-10 flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
                          Stage {index + 1}
                        </span>
                      </div>
                      <h3 className="text-lg sm:text-xl font-bold text-foreground mb-1">
                        {step.label}
                      </h3>
                      <p className="text-muted-foreground leading-relaxed text-sm sm:text-base">
                        {step.description}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <Separator className="mb-12" />

          {/* What We Measure */}
          <div className="mb-16">
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">
              What We Measure
            </h2>
            <p className="text-muted-foreground mb-8">
              At each life stage, we track four key environmental indicators.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {metrics.map((metric) => (
                <Card key={metric.label} className="border border-border">
                  <CardContent className="p-5 sm:p-6">
                    <div className="flex items-start gap-4">
                      <div className="rounded-xl bg-muted p-2.5 shrink-0">
                        <metric.icon className="h-5 w-5 text-foreground" />
                      </div>
                      <div>
                        <h3 className="font-bold text-foreground mb-0.5">{metric.label}</h3>
                        <span className="text-xs font-mono text-muted-foreground">{metric.unit}</span>
                        <p className="text-muted-foreground text-sm mt-2 leading-relaxed">
                          {metric.description}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          <Separator className="mb-12" />

          {/* How You Use It */}
          <div className="mb-16">
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">
              How You Use This Tool
            </h2>
            <p className="text-muted-foreground mb-8">
              Compare your current design against a proposed redesign — side by side.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
              {/* Step 1 */}
              <Card className="border border-border">
                <CardContent className="p-6 text-center">
                  <div className="rounded-xl bg-primary/10 p-3 inline-flex mb-4">
                    <Package className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-bold text-foreground mb-2">1. Enter Your Design</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Add your product's materials, weights, manufacturing processes, coatings, and transportation details for both your current ("legacy") and proposed designs.
                  </p>
                </CardContent>
              </Card>

              {/* Arrow */}
              <div className="hidden md:flex items-center justify-center h-full">
                <ArrowRight className="h-8 w-8 text-border" />
              </div>
              <div className="flex md:hidden items-center justify-center">
                <ArrowDown className="h-6 w-6 text-border" />
              </div>

              {/* Step 2 */}
              <Card className="border border-border">
                <CardContent className="p-6 text-center">
                  <div className="rounded-xl bg-success/10 p-3 inline-flex mb-4">
                    <BarChart3 className="h-6 w-6 text-success" />
                  </div>
                  <h3 className="font-bold text-foreground mb-2">2. See the Difference</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Instantly see charts and numbers showing how much carbon, energy, and water you save — or don't — with your new design compared to the old one.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>

          <Separator className="mb-12" />

          {/* Data Integrity */}
          <Card className="border-2 border-success/20 mb-12">
            <CardContent className="p-6 sm:p-8">
              <div className="flex items-start gap-4">
                <div className="rounded-xl bg-success/10 p-3 shrink-0">
                  <CheckCircle2 className="h-6 w-6 text-success" />
                </div>
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-foreground mb-2">
                    Where Does the Data Come From?
                  </h2>
                  <p className="text-muted-foreground leading-relaxed">
                    Our environmental data comes from trusted, peer-reviewed databases used by
                    engineers worldwide — including <strong className="text-foreground">ICE (Inventory of Carbon & Energy)</strong>,{' '}
                    <strong className="text-foreground">IDEMAT</strong>, and{' '}
                    <strong className="text-foreground">Ecoinvent</strong>. These are the same sources
                    used in professional life cycle assessments following{' '}
                    <strong className="text-foreground">ISO 14040/14044</strong> standards. You can
                    explore all sources in detail on our Sources page.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Footer note */}
          <p className="text-center text-sm text-muted-foreground">
            This tool is designed to make sustainability accessible — no PhD required.
          </p>
        </div>
      </div>
    </>
  );
};

export default About;
