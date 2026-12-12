import { useRef, useState, forwardRef, useImperativeHandle } from 'react';
import { CheckCircle, AlertTriangle, TrendingDown, TrendingUp, Award, Leaf, Zap, Droplet, Skull, Wrench, Package, Paintbrush, Download, Loader2, Ship, TrainFront, Truck, Plane, Clock } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie,
} from 'recharts';
import { compareLifecycle, type LifecycleInput } from '@/lib/lifecycle';
import type { ProductToxicity } from '@/lib/toxicity';
import { ToxBadge } from '@/components/ToxBadge';
import { SignedImage } from './SignedImage';
import { Button } from '@/components/ui/button';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { toast } from 'sonner';
import { TransportationResult, getTransportModeById } from '@/data/transportation';

interface TransportationData {
  modeId: string;
  result: TransportationResult | null;
  distance: number;
  distanceUnit: 'km' | 'miles';
}

interface ValidationReportProps {
  legacyTotals: {
    gwp: number;
    energy: number;
    water: number;
    toxicity: number;
    processEnergy: number;
    processGwp: number;
    materialEnergy: number;
    materialGwp: number;
    finishingGwp: number;
    finishingEnergy: number;
    finishingWater: number;
    finishingToxicity: number;
  };
  proposedTotals: {
    gwp: number;
    energy: number;
    water: number;
    toxicity: number;
    processEnergy: number;
    processGwp: number;
    materialEnergy: number;
    materialGwp: number;
    finishingGwp: number;
    finishingEnergy: number;
    finishingWater: number;
    finishingToxicity: number;
  };
  legacyImageUrl?: string | null;
  proposedImageUrl?: string | null;
  legacyTransportation?: TransportationData | null;
  proposedTransportation?: TransportationData | null;
  legacyLifeExpectancy?: number | null;
  proposedLifeExpectancy?: number | null;
  /** Whole lifecycle (embodied + use phase + end of life) for the Proof of Improvement. */
  legacyLifecycle: LifecycleInput;
  proposedLifecycle: LifecycleInput;
  /** Relative toxicity levels (Low/Medium/High); not part of the headline. */
  legacyToxicity: ProductToxicity;
  proposedToxicity: ProductToxicity;
}

export interface ValidationReportHandle {
  exportPDF: () => Promise<void>;
  isExporting: boolean;
}

const getTransportIcon = (iconName: string, className?: string) => {
  const icons: Record<string, React.ReactNode> = {
    Ship: <Ship className={className} />,
    TrainFront: <TrainFront className={className} />,
    Truck: <Truck className={className} />,
    Plane: <Plane className={className} />,
  };
  return icons[iconName] || <Truck className={className} />;
};

export const ValidationReport = forwardRef<ValidationReportHandle, ValidationReportProps>(({ 
  legacyTotals, 
  proposedTotals,
  legacyLifecycle,
  proposedLifecycle,
  legacyToxicity,
  proposedToxicity,
  legacyImageUrl,
  proposedImageUrl,
  legacyTransportation,
  proposedTransportation,
  legacyLifeExpectancy,
  proposedLifeExpectancy,
}, ref) => {
  const reportRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);

  // Calculate improvement percentages: ((Legacy - Redesign) / Legacy) * 100
  const calculateImprovement = (legacy: number, proposed: number) => {
    if (legacy === 0) return 0;
    return ((legacy - proposed) / Math.abs(legacy)) * 100;
  };

  // The whole lifecycle: embodied + use phase + end of life, per year of service when both lifespans are known.
  const lifecycle = compareLifecycle(legacyLifecycle, proposedLifecycle);
  const improvements = {
    ...lifecycle.improvements,
    // Toxicity is a relative level: positive when the redesign's level score is lower (direction only).
    toxicity: legacyToxicity.score !== null && proposedToxicity.score !== null ? Math.sign(legacyToxicity.score - proposedToxicity.score) : 0,
  };
  const comparedValues = {
    legacy: { ...lifecycle.compared.legacy, toxicity: legacyTotals.toxicity },
    proposed: { ...lifecycle.compared.proposed, toxicity: proposedTotals.toxicity },
  };
  const basisLabel = lifecycle.basis === 'per-year' ? 'per year of service' : 'over the whole life';

  // Overall: average of the carbon, energy and water changes across the lifecycle.
  const overallImprovement = lifecycle.overall;
  const isValidated = overallImprovement > 0;

  const handleExportPDF = async () => {
    if (!reportRef.current) return;
    
    setIsExporting(true);
    try {
      toast.info('Generating PDF report...');
      
      // Capture the report content
      const canvas = await html2canvas(reportRef.current, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#0a0a0a', // Match dark background
        logging: false,
      });

      const imgData = canvas.toDataURL('image/png');
      const imgWidth = 210; // A4 width in mm
      const pageHeight = 297; // A4 height in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      const pdf = new jsPDF('p', 'mm', 'a4');
      let heightLeft = imgHeight;
      let position = 0;

      // Add first page
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      // Add additional pages if content is longer than one page
      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      // Generate filename with date
      const date = new Date().toISOString().split('T')[0];
      pdf.save(`ReDesignLCA-Validation-Report-${date}.pdf`);
      
      toast.success('PDF report downloaded successfully!');
    } catch (error) {
      console.error('Error generating PDF:', error);
      toast.error('Failed to generate PDF. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  // Expose export function to parent
  useImperativeHandle(ref, () => ({
    exportPDF: handleExportPDF,
    isExporting,
  }));

  const formatValue = (value: number) => {
    if (Math.abs(value) >= 1000000) {
      return (value / 1000000).toFixed(1) + 'M';
    }
    if (Math.abs(value) >= 1000) {
      return (value / 1000).toFixed(1) + 'K';
    }
    return value.toFixed(1);
  };

  const metrics = [
    { key: 'gwp', label: 'Carbon', unit: 'kg CO₂e', icon: Leaf, colorClass: 'text-impact-gwp', bgClass: 'bg-impact-gwp' },
    { key: 'energy', label: 'Energy', unit: 'MJ', icon: Zap, colorClass: 'text-impact-energy', bgClass: 'bg-impact-energy' },
    { key: 'water', label: 'Water', unit: 'L', icon: Droplet, colorClass: 'text-impact-water', bgClass: 'bg-impact-water' },
    { key: 'toxicity', label: 'Toxicity', unit: '', icon: Skull, colorClass: 'text-impact-toxicity', bgClass: 'bg-impact-toxicity' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Report Content - wrapped in ref for PDF export */}
      <div ref={reportRef} className="space-y-6 bg-background p-6 rounded-xl">
        {/* Report Header */}
        <div className="text-center mb-8 flex flex-col items-center">
          <h1 className="hero-number text-gradient-sage mb-4">ReDesign Report</h1>
          <p className="text-sm text-muted-foreground">
            Generated on {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
          <div className="w-full max-w-[280px] h-px bg-border mt-4" />
        </div>

      {/* HERO: Validation Delta - The largest, most prominent element */}
      <div className={`bento-box-lg text-center ${isValidated ? 'glow-sage' : 'glow-rose'}`}>
        <div className="mb-1.5">
          <h2 className="text-2xl font-bold text-foreground">
            {isValidated ? 'Proof of Improvement' : 'Improvement Needed'}
          </h2>
        </div>
        
        
        <p className="text-2xl text-muted-foreground max-w-lg mx-auto">
          This design change {isValidated ? 'validates' : 'shows'} a{' '}
          <span className="text-foreground font-semibold">{Math.abs(overallImprovement).toFixed(1)}%</span>{' '}
          {isValidated ? 'reduction' : 'increase'} in environmental impact.
        </p>
        <p className="text-sm text-muted-foreground mt-4">
          Based on averaged Carbon, Energy and Water across the lifecycle (materials, manufacturing, use and end of life), {basisLabel}
        </p>
      </div>

      {/* Lifecycle breakdown: what the headline is made of */}
      <div className="bento-box">
        <h3 className="text-lg font-bold text-foreground uppercase tracking-wide mb-4">Lifecycle Carbon</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-muted-foreground text-left">
                <th className="py-2 font-medium">Stage (kg CO₂e)</th>
                <th className="py-2 font-medium text-right">Legacy</th>
                <th className="py-2 font-medium text-right">Redesign</th>
              </tr>
            </thead>
            <tbody>
              {([
                ['Materials, manufacturing & components', lifecycle.legacy.embodiedGwp, lifecycle.proposed.embodiedGwp],
                ['Use phase (electricity over life)', lifecycle.legacy.usePhaseGwp, lifecycle.proposed.usePhaseGwp],
                ['End of life (credit if negative)', lifecycle.legacy.endOfLifeGwp, lifecycle.proposed.endOfLifeGwp],
                ['Stored carbon released (bio-based materials)', lifecycle.legacy.storedCarbonReleasedGwp, lifecycle.proposed.storedCarbonReleasedGwp],
              ] as const).map(([label, a, b]) => (
                <tr key={label} className="border-t border-border/50">
                  <td className="py-2">{label}</td>
                  <td className="py-2 text-right">{formatValue(a)}</td>
                  <td className="py-2 text-right">{formatValue(b)}</td>
                </tr>
              ))}
              <tr className="border-t border-border font-semibold">
                <td className="py-2">Whole life</td>
                <td className="py-2 text-right">{formatValue(lifecycle.legacy.gwp)}</td>
                <td className="py-2 text-right">{formatValue(lifecycle.proposed.gwp)}</td>
              </tr>
              {lifecycle.basis === 'per-year' && (
                <tr className="font-semibold text-foreground">
                  <td className="py-2">Per year of service ({lifecycle.legacy.lifeYears} vs {lifecycle.proposed.lifeYears} years)</td>
                  <td className="py-2 text-right">{formatValue(lifecycle.compared.legacy.gwp)}</td>
                  <td className="py-2 text-right">{formatValue(lifecycle.compared.proposed.gwp)}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {lifecycle.notes.length > 0 && (
          <ul className="mt-3 space-y-1 text-xs text-muted-foreground list-disc pl-4">
            {lifecycle.notes.map((n) => <li key={n}>{n}</li>)}
          </ul>
        )}
        <p className="mt-3 text-xs text-muted-foreground">Transportation is shown separately below and isn&apos;t included in these totals. Bio-based materials are credited for the carbon they store; it&apos;s released again when they&apos;re landfilled or burned, and carried on when recycled or reused (EN 16449 / EN 16485).</p>
      </div>

      {/* Bento Grid: Metrics + Images */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        {/* Metric Cards - Equal sizing for vertical alignment */}
        {metrics.map((metric) => {
          const improvement = improvements[metric.key as keyof typeof improvements];
          const legacy = comparedValues.legacy[metric.key as keyof typeof comparedValues.legacy];
          const proposed = comparedValues.proposed[metric.key as keyof typeof comparedValues.proposed];
          const isPositive = improvement > 0;
          const Icon = metric.icon;

          return (
            <div 
              key={metric.key} 
              className={`bento-box ${isPositive ? 'bg-primary/5 border-primary/20' : improvement < 0 ? 'bg-destructive/5 border-destructive/20' : ''}`}
            >
              <div className="flex items-center gap-3 mb-4">
                <Icon className={`h-5 w-5 ${metric.colorClass}`} />
                <span className="text-sm font-extrabold text-muted-foreground uppercase tracking-wide">
                  {metric.label}
                </span>
                {isPositive ? (
                  <TrendingDown className="h-5 w-5 text-primary ml-auto" />
                ) : improvement < 0 ? (
                  <TrendingUp className="h-5 w-5 text-destructive ml-auto" />
                ) : (
                  <CheckCircle className="h-5 w-5 text-muted-foreground ml-auto" />
                )}
              </div>
              
              <div className="text-3xl md:text-4xl font-extrabold mb-2 text-muted-foreground -ml-[3px]">
                {metric.key === 'toxicity'
                  ? (isPositive ? 'Lower' : improvement < 0 ? 'Higher' : 'Same')
                  : <>{isPositive ? '↓' : improvement < 0 ? '↑' : ''}{Math.abs(improvement).toFixed(1)}%</>}
              </div>
              
              <p className="text-sm text-muted-foreground">
                {metric.key === 'toxicity'
                  ? <><ToxBadge level={legacyToxicity.level} /> → <ToxBadge level={proposedToxicity.level} /></>
                  : <>{formatValue(legacy)} → {formatValue(proposed)} {metric.unit}</>}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {metric.key === 'toxicity' ? 'Relative indicator (materials), not in the headline' : metric.key === 'water' ? `Materials & finishing, ${basisLabel}` : `Whole lifecycle, ${basisLabel}`}
              </p>
            </div>
          );
        })}
      </div>

      {/* Side-by-Side Product Comparison */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Legacy Product Card */}
        <div className="space-y-4">
          <div className="bento-box border-muted-foreground/30">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-4 h-4 rounded-full bg-muted-foreground" />
              <h3 className="text-lg font-bold text-foreground uppercase tracking-wide">Legacy Product</h3>
            </div>
            
            {/* Image */}
            <div className="overflow-hidden border border-border/50 bg-muted/20 mb-6">
              <SignedImage
                filePath={legacyImageUrl}
                alt="Legacy product design"
                className="w-full h-[22rem] object-contain bg-background"
                fallbackClassName="h-[22rem]"
              />
            </div>

            {/* Eco-Indicators */}
            <div className="grid grid-cols-2 gap-3">
              {metrics.map((metric) => {
                const value = comparedValues.legacy[metric.key as keyof typeof comparedValues.legacy];
                const Icon = metric.icon;
                return (
                  <div key={metric.key} className="rounded-2xl bg-muted/30 p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Icon className={`h-4 w-4 ${metric.colorClass}`} />
                      <span className="text-xs font-medium text-muted-foreground uppercase">
                        {metric.label}
                      </span>
                    </div>
                    <p className="text-2xl font-bold text-foreground">
                      {metric.key === 'toxicity' ? <ToxBadge level={legacyToxicity.level} className="text-base" /> : formatValue(value)}
                    </p>
                    <p className="text-xs text-muted-foreground">{metric.key === 'toxicity' ? 'relative' : `${metric.unit} ${basisLabel}`}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Legacy Transportation Box */}
          <div className="bento-box border-muted-foreground/20 bg-muted/10">
            <div className="flex items-center gap-3 mb-4">
              {legacyTransportation?.modeId && getTransportModeById(legacyTransportation.modeId) ? (
                getTransportIcon(getTransportModeById(legacyTransportation.modeId)!.icon, 'h-5 w-5 text-muted-foreground')
              ) : (
                <Truck className="h-5 w-5 text-muted-foreground" />
              )}
              <h4 className="text-sm font-bold text-foreground uppercase tracking-wide">Transportation</h4>
            </div>
            
            {legacyTransportation?.result ? (
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-muted/30 p-3">
                  <div className="flex items-center gap-2 mb-1">
                    <Zap className="h-3.5 w-3.5 text-impact-energy" />
                    <span className="text-xs text-muted-foreground uppercase">Energy</span>
                  </div>
                  <p className="text-xl font-bold text-foreground">
                    {formatValue(legacyTransportation.result.totalEnergy)}
                  </p>
                  <p className="text-xs text-muted-foreground">MJ</p>
                </div>
                <div className="rounded-xl bg-muted/30 p-3">
                  <div className="flex items-center gap-2 mb-1">
                    <Leaf className="h-3.5 w-3.5 text-impact-gwp" />
                    <span className="text-xs text-muted-foreground uppercase">Carbon</span>
                  </div>
                  <p className="text-xl font-bold text-foreground">
                    {formatValue(legacyTransportation.result.totalCarbon)}
                  </p>
                  <p className="text-xs text-muted-foreground">kg CO₂e</p>
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground italic">No transportation data added</p>
            )}
            {legacyTransportation?.modeId && getTransportModeById(legacyTransportation.modeId) && (
              <p className="text-xs text-muted-foreground mt-3">
                Mode: {getTransportModeById(legacyTransportation.modeId)!.name} • {legacyTransportation.distance.toLocaleString()} {legacyTransportation.distanceUnit}
              </p>
            )}
          </div>
        </div>

        {/* Proposed Redesign Card */}
        <div className="space-y-4">
          <div className="bento-box border-primary/30 glow-sage">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-4 h-4 rounded-full bg-primary" />
              <h3 className="text-lg font-bold text-foreground uppercase tracking-wide">Proposed Redesign</h3>
            </div>
            
            {/* Image */}
            <div className="overflow-hidden border border-border/50 bg-muted/20 mb-6">
              <SignedImage
                filePath={proposedImageUrl}
                alt="Proposed product design"
                className="w-full h-[22rem] object-contain bg-background"
                fallbackClassName="h-[22rem]"
              />
            </div>

            {/* Eco-Indicators with improvement badges */}
            <div className="grid grid-cols-2 gap-3">
              {metrics.map((metric) => {
                const value = comparedValues.proposed[metric.key as keyof typeof comparedValues.proposed];
                const improvement = improvements[metric.key as keyof typeof improvements];
                const isPositive = improvement > 0;
                const Icon = metric.icon;
                return (
                  <div key={metric.key} className="rounded-2xl bg-muted/30 p-4 relative">
                    {improvement !== 0 && metric.key !== 'toxicity' && (
                      <div className={`absolute -top-2 -right-2 px-2 py-1 rounded-full text-xs font-bold ${
                        isPositive ? 'bg-primary text-primary-foreground' : 'bg-destructive text-destructive-foreground'
                      }`}>
                        {isPositive ? '↓' : '↑'}{Math.abs(improvement).toFixed(0)}%
                      </div>
                    )}
                    <div className="flex items-center gap-2 mb-2">
                      <Icon className={`h-4 w-4 ${metric.colorClass}`} />
                      <span className="text-xs font-medium text-muted-foreground uppercase">
                        {metric.label}
                      </span>
                    </div>
                    <p className="text-2xl font-extrabold text-muted-foreground">
                      {metric.key === 'toxicity' ? <ToxBadge level={proposedToxicity.level} className="text-base" /> : formatValue(value)}
                    </p>
                    <p className="text-xs text-muted-foreground">{metric.key === 'toxicity' ? 'relative' : `${metric.unit} ${basisLabel}`}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Proposed Transportation Box */}
          <div className="bento-box border-primary/20 bg-primary/5">
            <div className="flex items-center gap-3 mb-4">
              {proposedTransportation?.modeId && getTransportModeById(proposedTransportation.modeId) ? (
                getTransportIcon(getTransportModeById(proposedTransportation.modeId)!.icon, 'h-5 w-5 text-primary')
              ) : (
                <Truck className="h-5 w-5 text-primary" />
              )}
              <h4 className="text-sm font-bold text-foreground uppercase tracking-wide">Transportation</h4>
            </div>
            
            {proposedTransportation?.result ? (() => {
              const legacyEnergy = legacyTransportation?.result?.totalEnergy || 0;
              const legacyCarbon = legacyTransportation?.result?.totalCarbon || 0;
              const energyImprovement = legacyEnergy > 0 
                ? ((legacyEnergy - proposedTransportation.result.totalEnergy) / legacyEnergy) * 100 
                : 0;
              const carbonImprovement = legacyCarbon > 0 
                ? ((legacyCarbon - proposedTransportation.result.totalCarbon) / legacyCarbon) * 100 
                : 0;
              
              return (
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-muted/30 p-3 relative">
                    {energyImprovement !== 0 && (
                      <div className={`absolute -top-2 -right-2 px-1.5 py-0.5 rounded-full text-xs font-bold ${
                        energyImprovement > 0 ? 'bg-primary text-primary-foreground' : 'bg-destructive text-destructive-foreground'
                      }`}>
                        {energyImprovement > 0 ? '↓' : '↑'}{Math.abs(energyImprovement).toFixed(0)}%
                      </div>
                    )}
                    <div className="flex items-center gap-2 mb-1">
                      <Zap className="h-3.5 w-3.5 text-impact-energy" />
                      <span className="text-xs text-muted-foreground uppercase">Energy</span>
                    </div>
                    <p className="text-xl font-extrabold text-muted-foreground">
                      {formatValue(proposedTransportation.result.totalEnergy)}
                    </p>
                    <p className="text-xs text-muted-foreground">MJ</p>
                  </div>
                  <div className="rounded-xl bg-muted/30 p-3 relative">
                    {carbonImprovement !== 0 && (
                      <div className={`absolute -top-2 -right-2 px-1.5 py-0.5 rounded-full text-xs font-bold ${
                        carbonImprovement > 0 ? 'bg-primary text-primary-foreground' : 'bg-destructive text-destructive-foreground'
                      }`}>
                        {carbonImprovement > 0 ? '↓' : '↑'}{Math.abs(carbonImprovement).toFixed(0)}%
                      </div>
                    )}
                    <div className="flex items-center gap-2 mb-1">
                      <Leaf className="h-3.5 w-3.5 text-impact-gwp" />
                      <span className="text-xs text-muted-foreground uppercase">Carbon</span>
                    </div>
                    <p className="text-xl font-extrabold text-muted-foreground">
                      {formatValue(proposedTransportation.result.totalCarbon)}
                    </p>
                    <p className="text-xs text-muted-foreground">kg CO₂e</p>
                  </div>
                </div>
              );
            })() : (
              <p className="text-sm text-muted-foreground italic">No transportation data added</p>
            )}
            {proposedTransportation?.modeId && getTransportModeById(proposedTransportation.modeId) && (
              <p className="text-xs text-muted-foreground mt-3">
                Mode: {getTransportModeById(proposedTransportation.modeId)!.name} • {proposedTransportation.distance.toLocaleString()} {proposedTransportation.distanceUnit}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Life Expectancy & Annual Impact Section */}
      {(legacyLifeExpectancy || proposedLifeExpectancy) && (
        <div className="bento-box">
          <div className="flex items-center gap-3 mb-6">
            <div className="rounded-xl p-2.5 bg-primary/20">
              <Clock className="h-5 w-5 text-primary" />
            </div>
            <h3 className="text-lg font-bold text-foreground uppercase tracking-wide">
              Life Expectancy & Annual Impact
            </h3>
          </div>

          <div className="grid gap-6 lg:grid-cols-2 mb-6">
            {/* Legacy Life Expectancy */}
            <div className="rounded-2xl bg-muted/30 p-5 border border-muted-foreground/20">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-3 h-3 rounded-full bg-muted-foreground" />
                <span className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                  Legacy Product
                </span>
              </div>
              <div className="text-4xl font-bold text-foreground mb-1">
                {legacyLifeExpectancy || '—'} 
                <span className="text-lg font-normal text-muted-foreground ml-2">
                  {legacyLifeExpectancy === 1 ? 'year' : 'years'}
                </span>
              </div>
              {legacyLifeExpectancy && legacyLifeExpectancy > 0 && (
                <div className="mt-4 pt-4 border-t border-border/50">
                  <p className="text-xs text-muted-foreground uppercase tracking-wide mb-2">Annual Impact</p>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-lg font-bold text-foreground">
                        {formatValue(lifecycle.legacy.gwp / legacyLifeExpectancy)}
                      </p>
                      <p className="text-xs text-muted-foreground">kg CO₂e/year</p>
                    </div>
                    <div>
                      <p className="text-lg font-bold text-foreground">
                        {formatValue(lifecycle.legacy.energy / legacyLifeExpectancy)}
                      </p>
                      <p className="text-xs text-muted-foreground">MJ/year</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Proposed Life Expectancy */}
            <div className="rounded-2xl bg-primary/10 p-5 border border-primary/30">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-3 h-3 rounded-full bg-primary" />
                <span className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                  Proposed Redesign
                </span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-bold text-foreground">
                  {proposedLifeExpectancy || '—'}
                </span>
                <span className="text-lg font-normal text-muted-foreground">
                  {proposedLifeExpectancy === 1 ? 'year' : 'years'}
                </span>
                {legacyLifeExpectancy && proposedLifeExpectancy && proposedLifeExpectancy > legacyLifeExpectancy && (
                  <span className="ml-2 px-2 py-1 rounded-full text-xs font-bold bg-primary text-primary-foreground">
                    +{((proposedLifeExpectancy - legacyLifeExpectancy) / legacyLifeExpectancy * 100).toFixed(0)}% longer
                  </span>
                )}
              </div>
              {proposedLifeExpectancy && proposedLifeExpectancy > 0 && (
                <div className="mt-4 pt-4 border-t border-primary/20">
                  <p className="text-xs text-muted-foreground uppercase tracking-wide mb-2">Annual Impact</p>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="relative">
                      {legacyLifeExpectancy && legacyLifeExpectancy > 0 && (() => {
                        const legacyAnnualGwp = lifecycle.legacy.gwp / legacyLifeExpectancy;
                        const proposedAnnualGwp = lifecycle.proposed.gwp / proposedLifeExpectancy;
                        const improvement = ((legacyAnnualGwp - proposedAnnualGwp) / legacyAnnualGwp) * 100;
                        if (improvement !== 0) {
                          return (
                            <div className={`absolute -top-2 -right-2 px-1.5 py-0.5 rounded-full text-xs font-bold ${
                              improvement > 0 ? 'bg-primary text-primary-foreground' : 'bg-destructive text-destructive-foreground'
                            }`}>
                              {improvement > 0 ? '↓' : '↑'}{Math.abs(improvement).toFixed(0)}%
                            </div>
                          );
                        }
                        return null;
                      })()}
                      <p className="text-lg font-extrabold text-muted-foreground">
                        {formatValue(lifecycle.proposed.gwp / proposedLifeExpectancy)}
                      </p>
                      <p className="text-xs text-muted-foreground">kg CO₂e/year</p>
                    </div>
                    <div className="relative">
                      {legacyLifeExpectancy && legacyLifeExpectancy > 0 && (() => {
                        const legacyAnnualEnergy = lifecycle.legacy.energy / legacyLifeExpectancy;
                        const proposedAnnualEnergy = lifecycle.proposed.energy / proposedLifeExpectancy;
                        const improvement = ((legacyAnnualEnergy - proposedAnnualEnergy) / legacyAnnualEnergy) * 100;
                        if (improvement !== 0) {
                          return (
                            <div className={`absolute -top-2 -right-2 px-1.5 py-0.5 rounded-full text-xs font-bold ${
                              improvement > 0 ? 'bg-primary text-primary-foreground' : 'bg-destructive text-destructive-foreground'
                            }`}>
                              {improvement > 0 ? '↓' : '↑'}{Math.abs(improvement).toFixed(0)}%
                            </div>
                          );
                        }
                        return null;
                      })()}
                      <p className="text-lg font-extrabold text-muted-foreground">
                        {formatValue(lifecycle.proposed.energy / proposedLifeExpectancy)}
                      </p>
                      <p className="text-xs text-muted-foreground">MJ/year</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Longevity Insight */}
          {legacyLifeExpectancy && proposedLifeExpectancy && legacyLifeExpectancy > 0 && proposedLifeExpectancy > 0 && (
            <div className="rounded-xl bg-muted/20 p-4 border border-border/50">
              <p className="text-sm text-muted-foreground">
                <span className="font-semibold text-foreground">Longevity Insight:</span>{' '}
                {(() => {
                  const legacyAnnualGwp = lifecycle.legacy.gwp / legacyLifeExpectancy;
                  const proposedAnnualGwp = lifecycle.proposed.gwp / proposedLifeExpectancy;
                  const annualImprovement = ((legacyAnnualGwp - proposedAnnualGwp) / legacyAnnualGwp) * 100;
                  
                  if (annualImprovement > 0) {
                    return `The proposed design reduces annual carbon impact by ${annualImprovement.toFixed(1)}%, demonstrating the value of designing for longevity and reducing planned obsolescence.`;
                  } else if (annualImprovement < 0) {
                    return `Despite design changes, the annual carbon impact increased by ${Math.abs(annualImprovement).toFixed(1)}%. Consider extending the product lifespan or reducing material impact to improve sustainability.`;
                  } else {
                    return 'The annual carbon impact remains unchanged between designs.';
                  }
                })()}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Stacked Bar Chart - Clean Bento Style */}
      <div className="bento-box">
        <h3 className="text-lg font-bold text-foreground uppercase tracking-wide mb-6">
          Legacy vs. Proposed — Material, Manufacturing & Finishing Breakdown
        </h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={[
                {
                  name: 'Legacy',
                  Material: legacyTotals.materialEnergy,
                  Manufacturing: legacyTotals.processEnergy,
                  Finishing: legacyTotals.finishingEnergy,
                  total: legacyTotals.energy,
                },
                {
                  name: 'Redesign',
                  Material: proposedTotals.materialEnergy,
                  Manufacturing: proposedTotals.processEnergy,
                  Finishing: proposedTotals.finishingEnergy,
                  total: proposedTotals.energy,
                },
              ]}
              margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
              barCategoryGap="30%"
            >
              {/* No CartesianGrid for cleaner look */}
              <XAxis 
                dataKey="name" 
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 14, fontWeight: 500 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis 
                tickFormatter={(v) => formatValue(v)}
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                label={{ value: 'Energy (MJ)', angle: -90, position: 'insideLeft', style: { fill: 'hsl(var(--muted-foreground))', fontSize: 11 } }}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '16px',
                  fontSize: '12px',
                }}
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    const total = payload.reduce((sum, p) => sum + (p.value as number || 0), 0);
                    return (
                      <div className="bento-box p-4 text-sm">
                        <p className="font-bold text-foreground mb-3">{label}</p>
                        {payload.map((entry: any, index: number) => (
                          <p key={index} className="text-muted-foreground" style={{ color: entry.color }}>
                            {entry.name}: {formatValue(entry.value)} MJ
                          </p>
                        ))}
                        <p className="font-bold mt-3 pt-3 border-t border-border text-foreground">
                          Total: {formatValue(total)} MJ
                        </p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Legend 
                wrapperStyle={{ paddingTop: '20px' }}
                formatter={(value) => <span className="text-foreground text-sm font-medium">{value}</span>}
              />
              <Bar 
                dataKey="Material" 
                stackId="stack"
                radius={[0, 0, 0, 0]}
                name="Material"
              >
                {[0, 1].map((index) => (
                  <Cell 
                    key={`material-${index}`}
                    fill={index === 0 ? 'hsl(var(--muted-foreground))' : 'hsl(var(--primary))'}
                    fillOpacity={0.5}
                  />
                ))}
              </Bar>
              <Bar 
                dataKey="Manufacturing" 
                stackId="stack"
                radius={[0, 0, 0, 0]}
                name="Manufacturing"
              >
                {[0, 1].map((index) => (
                  <Cell 
                    key={`mfg-${index}`}
                    fill={index === 0 ? 'hsl(var(--muted-foreground))' : 'hsl(var(--primary))'}
                    fillOpacity={0.75}
                  />
                ))}
              </Bar>
              <Bar 
                dataKey="Finishing" 
                stackId="stack"
                radius={[8, 8, 0, 0]}
                name="Finishing"
              >
                {[0, 1].map((index) => (
                  <Cell 
                    key={`finishing-${index}`}
                    fill={index === 0 ? 'hsl(var(--muted-foreground))' : 'hsl(var(--primary))'}
                    fillOpacity={1}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="flex justify-center gap-8 mt-6 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-md bg-muted-foreground" />
            <span>Legacy</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-md bg-primary" />
            <span>Redesign</span>
          </div>
        </div>
      </div>

      {/* Process vs Material vs Finishing Breakdown Chart */}
      {(legacyTotals.processEnergy > 0 || proposedTotals.processEnergy > 0 || legacyTotals.finishingEnergy > 0 || proposedTotals.finishingEnergy > 0) && (
        <div className="bento-box">
          <h3 className="text-lg font-bold text-foreground uppercase tracking-wide mb-6">
            Material vs. Manufacturing vs. Finishing Breakdown
          </h3>
          <div className="grid gap-0 lg:grid-cols-2">
            {/* Legacy Breakdown */}
            <div className="flex flex-col items-center justify-center">
              <p className="text-sm font-medium text-muted-foreground mb-2">Legacy Product</p>
              <div className="w-full aspect-square max-w-[336px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'Material', value: legacyTotals.materialEnergy, fill: 'hsl(var(--muted-foreground))' },
                        { name: 'Manufacturing', value: legacyTotals.processEnergy, fill: 'hsl(var(--primary))' },
                        { name: 'Finishing', value: legacyTotals.finishingEnergy, fill: 'hsl(var(--impact-water))' },
                      ].filter(d => d.value > 0)}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius="0%"
                      outerRadius="85%"
                      label={({ cx, cy, midAngle, innerRadius, outerRadius, percent, name }) => {
                        const RADIAN = Math.PI / 180;
                        const radius = (innerRadius + outerRadius) / 2;
                        const x = cx + radius * Math.cos(-midAngle * RADIAN);
                        const y = cy + radius * Math.sin(-midAngle * RADIAN);
                        const percentValue = (percent * 100).toFixed(0);
                        
                        // If slice is too small (< 15%), use leader line
                        if (percent < 0.15) {
                          const outerX = cx + (outerRadius + 20) * Math.cos(-midAngle * RADIAN);
                          const outerY = cy + (outerRadius + 20) * Math.sin(-midAngle * RADIAN);
                          return (
                            <text
                              x={outerX}
                              y={outerY}
                              fill="hsl(var(--foreground))"
                              textAnchor={outerX > cx ? 'start' : 'end'}
                              dominantBaseline="central"
                              className="text-xs font-medium"
                            >
                              {name} {percentValue}%
                            </text>
                          );
                        }
                        
                        return (
                          <text
                            x={x}
                            y={y}
                            fill="hsl(var(--background))"
                            textAnchor="middle"
                            dominantBaseline="central"
                            className="text-xs font-bold"
                          >
                            {name} {percentValue}%
                          </text>
                        );
                      }}
                      labelLine={({ cx, cy, midAngle, outerRadius, percent }) => {
                        if (percent >= 0.15) return null;
                        const RADIAN = Math.PI / 180;
                        const startX = cx + outerRadius * Math.cos(-midAngle * RADIAN);
                        const startY = cy + outerRadius * Math.sin(-midAngle * RADIAN);
                        const endX = cx + (outerRadius + 15) * Math.cos(-midAngle * RADIAN);
                        const endY = cy + (outerRadius + 15) * Math.sin(-midAngle * RADIAN);
                        return (
                          <path
                            d={`M${startX},${startY}L${endX},${endY}`}
                            stroke="hsl(var(--muted-foreground))"
                            strokeWidth={1}
                            fill="none"
                          />
                        );
                      }}
                    />
                    <Tooltip 
                      formatter={(value: number) => [`${formatValue(value)} MJ`, '']}
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '16px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Proposed Breakdown */}
            <div className="flex flex-col items-center justify-center">
              <p className="text-sm font-medium text-muted-foreground mb-2">Proposed Redesign</p>
              <div className="w-full aspect-square max-w-[336px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'Material', value: proposedTotals.materialEnergy, fill: 'hsl(var(--muted-foreground))' },
                        { name: 'Manufacturing', value: proposedTotals.processEnergy, fill: 'hsl(var(--primary))' },
                        { name: 'Finishing', value: proposedTotals.finishingEnergy, fill: 'hsl(var(--impact-water))' },
                      ].filter(d => d.value > 0)}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius="0%"
                      outerRadius="85%"
                      label={({ cx, cy, midAngle, innerRadius, outerRadius, percent, name }) => {
                        const RADIAN = Math.PI / 180;
                        const radius = (innerRadius + outerRadius) / 2;
                        const x = cx + radius * Math.cos(-midAngle * RADIAN);
                        const y = cy + radius * Math.sin(-midAngle * RADIAN);
                        const percentValue = (percent * 100).toFixed(0);
                        
                        // If slice is too small (< 15%), use leader line
                        if (percent < 0.15) {
                          const outerX = cx + (outerRadius + 20) * Math.cos(-midAngle * RADIAN);
                          const outerY = cy + (outerRadius + 20) * Math.sin(-midAngle * RADIAN);
                          return (
                            <text
                              x={outerX}
                              y={outerY}
                              fill="hsl(var(--foreground))"
                              textAnchor={outerX > cx ? 'start' : 'end'}
                              dominantBaseline="central"
                              className="text-xs font-medium"
                            >
                              {name} {percentValue}%
                            </text>
                          );
                        }
                        
                        return (
                          <text
                            x={x}
                            y={y}
                            fill="hsl(var(--background))"
                            textAnchor="middle"
                            dominantBaseline="central"
                            className="text-xs font-bold"
                          >
                            {name} {percentValue}%
                          </text>
                        );
                      }}
                      labelLine={({ cx, cy, midAngle, outerRadius, percent }) => {
                        if (percent >= 0.15) return null;
                        const RADIAN = Math.PI / 180;
                        const startX = cx + outerRadius * Math.cos(-midAngle * RADIAN);
                        const startY = cy + outerRadius * Math.sin(-midAngle * RADIAN);
                        const endX = cx + (outerRadius + 15) * Math.cos(-midAngle * RADIAN);
                        const endY = cy + (outerRadius + 15) * Math.sin(-midAngle * RADIAN);
                        return (
                          <path
                            d={`M${startX},${startY}L${endX},${endY}`}
                            stroke="hsl(var(--muted-foreground))"
                            strokeWidth={1}
                            fill="none"
                          />
                        );
                      }}
                    />
                    <Tooltip 
                      formatter={(value: number) => [`${formatValue(value)} MJ`, '']}
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '16px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Insight */}
          {legacyTotals.energy > 0 && proposedTotals.energy > 0 && (
            <div className="mt-6 p-4 rounded-2xl bg-muted/30 text-center">
              <p className="text-muted-foreground">
                {legacyTotals.processEnergy / legacyTotals.energy > proposedTotals.processEnergy / proposedTotals.energy ? (
                  <>
                    Manufacturing accounts for <strong className="text-foreground">{((proposedTotals.processEnergy / proposedTotals.energy) * 100).toFixed(0)}%</strong> of proposed energy vs <strong className="text-foreground">{((legacyTotals.processEnergy / legacyTotals.energy) * 100).toFixed(0)}%</strong> in legacy — 
                    <span className="text-primary font-semibold"> cleaner production!</span>
                  </>
                ) : proposedTotals.processEnergy > 0 ? (
                  <>
                    Manufacturing accounts for <strong className="text-foreground">{((proposedTotals.processEnergy / proposedTotals.energy) * 100).toFixed(0)}%</strong> of proposed energy — consider optimizing processes.
                  </>
                ) : (
                  <>No manufacturing processes added to the proposed design yet.</>
                )}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Finishing Impact Card */}
      {(legacyTotals.finishingEnergy > 0 || proposedTotals.finishingEnergy > 0) && (
        <div className="bento-box">
          <div className="flex items-center gap-3 mb-6">
            <div className="rounded-xl p-2.5 bg-impact-water/20">
              <Paintbrush className="h-5 w-5 text-impact-water" />
            </div>
            <h3 className="text-lg font-bold text-foreground uppercase tracking-wide">
              Finishing Impact
            </h3>
          </div>
          
          <div className="grid gap-4 lg:grid-cols-2">
            {/* Legacy Finishing */}
            <div className="rounded-2xl bg-muted/30 p-4">
              <p className="text-sm font-medium text-muted-foreground mb-3">Legacy Product</p>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Carbon (GWP)</span>
                  <span className="font-medium text-foreground">{formatValue(legacyTotals.finishingGwp)} kg CO₂e</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Energy</span>
                  <span className="font-medium text-foreground">{formatValue(legacyTotals.finishingEnergy)} MJ</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Water</span>
                  <span className="font-medium text-foreground">{formatValue(legacyTotals.finishingWater)} L</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Toxicity</span>
                  <span className="font-medium text-foreground">{legacyToxicity.finishes.length ? legacyToxicity.finishes.map((f) => <span key={f.name} className="ml-1"><ToxBadge level={f.level} /></span>) : '—'}</span>
                </div>
              </div>
            </div>
            
            {/* Proposed Finishing */}
            <div className="rounded-2xl bg-primary/10 p-4 border border-primary/20">
              <p className="text-sm font-medium text-muted-foreground mb-3">Proposed Redesign</p>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Carbon (GWP)</span>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-foreground">{formatValue(proposedTotals.finishingGwp)} kg CO₂e</span>
                    {legacyTotals.finishingGwp > 0 && (
                      <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                        proposedTotals.finishingGwp < legacyTotals.finishingGwp 
                          ? 'bg-primary/20 text-primary' 
                          : 'bg-destructive/20 text-destructive'
                      }`}>
                        {proposedTotals.finishingGwp < legacyTotals.finishingGwp ? '↓' : '↑'}
                        {Math.abs(((legacyTotals.finishingGwp - proposedTotals.finishingGwp) / legacyTotals.finishingGwp) * 100).toFixed(0)}%
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Energy</span>
                  <span className="font-medium text-foreground">{formatValue(proposedTotals.finishingEnergy)} MJ</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Water</span>
                  <span className="font-medium text-foreground">{formatValue(proposedTotals.finishingWater)} L</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Toxicity</span>
                  <span className="font-medium text-foreground">{proposedToxicity.finishes.length ? proposedToxicity.finishes.map((f) => <span key={f.name} className="ml-1"><ToxBadge level={f.level} /></span>) : '—'}</span>
                </div>
              </div>
            </div>
          </div>
          
          <p className="text-xs text-muted-foreground mt-4">
            <span className="font-medium text-foreground">I<sub>finishing</sub></span> = Surface Area (m²) × Coating Impact Factor
          </p>
        </div>
      )}

      {/* Formula Explanation */}
        <div className="bento-box bg-muted/20">
          <p className="text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">Calculation Method:</span> Improvement % = ((Legacy − Redesign) / |Legacy|) × 100
          </p>
          <p className="text-sm text-muted-foreground mt-2">
            Positive values indicate environmental improvement; negative values indicate increased impact.
          </p>
          <p className="text-sm text-muted-foreground mt-2">
            <span className="font-semibold text-foreground">Total Impact Formula:</span> I<sub>total</sub> = (I<sub>material</sub> + I<sub>manufacturing</sub> + I<sub>finishing</sub>) × (1 + W<sub>factor</sub>)
          </p>
        </div>
      </div>
    </div>
  );
});
