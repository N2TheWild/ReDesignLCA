import { useState, useEffect } from 'react';
import { Sparkles, Loader2, Leaf, Zap, Droplet, Skull, Crown, ArrowRight, Check, ChevronsUpDown, Search } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { materials } from '@/data/materials';
import { categoryLabels, categoryOrder, type MaterialCategory } from '@/data/materials/types';
import { supabase } from '@/integrations/supabase/client';
import { useUserStore } from '@/stores/userStore';
import { PremiumUpgradeModal } from '@/components/dashboard/PremiumUpgradeModal';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { getMaterialImage } from '@/data/materialImages';
import { cn } from '@/lib/utils';

// Find the closest matching material by name for image lookup
const findMaterialImage = (name: string): string | undefined => {
  const lower = name.toLowerCase();
  const match = materials.find(m => 
    m.name.toLowerCase() === lower || 
    lower.includes(m.name.toLowerCase()) || 
    m.name.toLowerCase().includes(lower)
  );
  return match ? getMaterialImage(match.id) : undefined;
};

interface Suggestion {
  materialName: string;
  reason: string;
  gwpReduction: string;
  energyReduction: string;
  waterReduction: string;
  tradeoffs: string;
}

const productTypes = [
  'Consumer Electronics',
  'Furniture',
  'Packaging',
  'Automotive',
  'Building & Construction',
  'Apparel & Textwear',
  'Footwear',
  'Medical Device',
  'Sporting Goods',
  'Toys & Games',
  'Kitchenware',
  'Industrial Equipment',
  'Other',
];

const MaterialAdvisor = () => {
  const [selectedMaterialId, setSelectedMaterialId] = useState('');
  const [materialOpen, setMaterialOpen] = useState(false);
  const [productType, setProductType] = useState('');
  const [useCase, setUseCase] = useState('');
  const [lifespan, setLifespan] = useState('');
  const [priority, setPriority] = useState('');
  const [additionalNotes, setAdditionalNotes] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<Suggestion[] | null>(null);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  const isPremium = useUserStore((state) => state.isPremium());
  const { session } = useAuth();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Group materials by category
  const materialsByCategory = categoryOrder.reduce((acc, category) => {
    const categoryMaterials = materials.filter(m => m.category === category);
    if (categoryMaterials.length > 0) {
      acc[category] = categoryMaterials;
    }
    return acc;
  }, {} as Record<MaterialCategory, typeof materials>);

  const selectedMaterial = materials.find(m => m.id === selectedMaterialId);

  const canSubmit = selectedMaterialId && productType && useCase && lifespan && priority;

  const handleSubmit = async () => {
    if (!isPremium) {
      setShowUpgradeModal(true);
      return;
    }

    if (!canSubmit || !session?.access_token) return;

    setIsLoading(true);
    setSuggestions(null);

    try {
      const { data, error } = await supabase.functions.invoke('material-advisor', {
        body: {
          materialName: selectedMaterial?.name || '',
          materialCategory: selectedMaterial?.category || '',
          productType,
          useCase,
          lifespan,
          priority,
          additionalNotes,
        },
      });

      if (error) throw error;

      if (data?.suggestions) {
        setSuggestions(data.suggestions);
      } else {
        throw new Error('No suggestions returned');
      }
    } catch (err: any) {
      console.error('Advisor error:', err);
      toast.error('Failed to get suggestions. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <SEO
        title="Material Advisor - AI-Powered Sustainable Material Suggestions"
        description="Get AI-powered suggestions for more environmentally friendly materials based on your product requirements, use case, and performance needs."
        canonicalPath="/advisor"
      />
      <div className="min-h-screen bg-background">
        {/* Header */}
        <div className="bg-primary relative overflow-hidden">
          <img
            src="/library-header-texture.png"
            alt=""
            className="absolute inset-0 w-full h-full object-cover opacity-50 pointer-events-none"
          />
          <div className="max-w-6xl mx-auto px-6 md:px-8 py-12 md:py-16 relative z-10">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-6">
              <div>
                <span className="text-xs text-primary-foreground/70 uppercase tracking-wide block mb-2">AI Tool</span>
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-primary-foreground">
                  Material Advisor
                </h1>
                <p className="text-primary-foreground/80 font-bold mt-4 max-w-xl">
                  Get AI-powered suggestions for greener material alternatives
                </p>
              </div>
              <div className="bg-card rounded-lg p-4 text-center shadow-sm flex items-center gap-3">
                <Sparkles className="h-6 w-6 text-gold" />
                <div>
                  <span className="text-sm font-bold text-foreground block">Pro Feature</span>
                  <span className="text-xs text-muted-foreground">AI-Powered</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="container max-w-4xl mx-auto px-4 py-10">
          {/* Form Card */}
          <div className="rounded-2xl bg-card border border-border p-6 md:p-8 shadow-sm">
            <h2 className="text-xl font-bold text-foreground mb-1">Tell us about your material need</h2>
            <p className="text-sm text-muted-foreground mb-8">
              Fill out the details below and our AI will suggest more sustainable alternatives.
            </p>

            <div className="grid gap-6 md:grid-cols-2">
              {/* Current Material */}
              <div className="space-y-2">
                <Label className="font-semibold">Current Material</Label>
                <Popover open={materialOpen} onOpenChange={setMaterialOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={materialOpen}
                      className="w-full justify-between font-normal"
                    >
                      {selectedMaterial ? selectedMaterial.name : "Search materials..."}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
                    <Command>
                      <CommandInput placeholder="Search materials..." />
                      <CommandList className="max-h-[300px]">
                        <CommandEmpty>No material found.</CommandEmpty>
                        {categoryOrder.map(category => {
                          const catMaterials = materialsByCategory[category];
                          if (!catMaterials) return null;
                          return (
                            <CommandGroup key={category} heading={categoryLabels[category]}>
                              {catMaterials.map(m => (
                                <CommandItem
                                  key={m.id}
                                  value={m.name}
                                  onSelect={() => {
                                    setSelectedMaterialId(m.id);
                                    setMaterialOpen(false);
                                  }}
                                >
                                  <Check className={cn("mr-2 h-4 w-4", selectedMaterialId === m.id ? "opacity-100" : "opacity-0")} />
                                  {m.name}
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          );
                        })}
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>

              {/* Product Type */}
              <div className="space-y-2">
                <Label htmlFor="productType" className="font-semibold">Product Type</Label>
                <Select value={productType} onValueChange={setProductType}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select product type" />
                  </SelectTrigger>
                  <SelectContent>
                    {productTypes.map(pt => (
                      <SelectItem key={pt} value={pt}>{pt}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Use Case */}
              <div className="space-y-2">
                <Label htmlFor="useCase" className="font-semibold">Use Environment</Label>
                <Select value={useCase} onValueChange={setUseCase}>
                  <SelectTrigger>
                    <SelectValue placeholder="Indoor or Outdoor?" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="indoor">Indoor</SelectItem>
                    <SelectItem value="outdoor">Outdoor</SelectItem>
                    <SelectItem value="both">Both Indoor & Outdoor</SelectItem>
                    <SelectItem value="controlled">Controlled Environment</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Lifespan */}
              <div className="space-y-2">
                <Label htmlFor="lifespan" className="font-semibold">Expected Lifespan</Label>
                <Select value={lifespan} onValueChange={setLifespan}>
                  <SelectTrigger>
                    <SelectValue placeholder="How long should it last?" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="disposable">Disposable (&lt; 1 month)</SelectItem>
                    <SelectItem value="short">Short-term (1–12 months)</SelectItem>
                    <SelectItem value="medium">Medium (1–5 years)</SelectItem>
                    <SelectItem value="long">Long-term (5–15 years)</SelectItem>
                    <SelectItem value="permanent">Permanent (15+ years)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Priority */}
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="priority" className="font-semibold">Sustainability Priority</Label>
                <Select value={priority} onValueChange={setPriority}>
                  <SelectTrigger>
                    <SelectValue placeholder="What matters most?" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="carbon">Lowest Carbon Footprint</SelectItem>
                    <SelectItem value="energy">Lowest Embodied Energy</SelectItem>
                    <SelectItem value="water">Lowest Water Usage</SelectItem>
                    <SelectItem value="toxicity">Lowest Toxicity</SelectItem>
                    <SelectItem value="balanced">Balanced (All Metrics)</SelectItem>
                    <SelectItem value="recyclability">Best End-of-Life / Recyclability</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Additional Notes */}
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="notes" className="font-semibold">Additional Requirements <span className="text-muted-foreground font-normal">(optional)</span></Label>
                <Textarea
                  id="notes"
                  value={additionalNotes}
                  onChange={(e) => setAdditionalNotes(e.target.value)}
                  placeholder="e.g. Must be food-safe, needs UV resistance, budget constraints, specific color requirements..."
                  maxLength={500}
                  className="min-h-[80px] resize-none"
                />
                <p className="text-xs text-muted-foreground text-right">{additionalNotes.length}/500</p>
              </div>
            </div>

            {/* Submit Button */}
            <div className="mt-8 flex justify-center">
              <Button
                onClick={handleSubmit}
                disabled={!canSubmit || isLoading}
                size="lg"
                className="gap-2 px-8 rounded-xl"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Get Suggestions
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Results */}
          {suggestions && suggestions.length > 0 && (
            <div className="mt-10 space-y-6">
              <h2 className="text-2xl font-bold text-foreground text-center">
                Suggested Alternatives
              </h2>
              <p className="text-muted-foreground text-center text-sm max-w-lg mx-auto">
                Based on your requirements, here are greener material options ranked by your priority.
              </p>

              <div className="grid gap-4">
                {suggestions.map((s, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-border bg-card p-6 shadow-sm"
                  >
                    <div className="flex items-start gap-4">
                      <div className="flex items-center justify-center h-10 w-10 rounded-full bg-primary/10 text-primary font-bold text-lg shrink-0">
                        {i + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-lg font-bold text-foreground">{s.materialName}</h3>
                        <p className="text-sm text-muted-foreground mt-1">{s.reason}</p>

                        {/* Impact improvements */}
                        <div className="flex flex-wrap gap-3 mt-4">
                          {s.gwpReduction && (
                            <div className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full bg-impact-gwp/10 text-impact-gwp">
                              <Leaf className="h-3.5 w-3.5" />
                              {s.gwpReduction}
                            </div>
                          )}
                          {s.energyReduction && (
                            <div className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full bg-impact-energy/10 text-impact-energy">
                              <Zap className="h-3.5 w-3.5" />
                              {s.energyReduction}
                            </div>
                          )}
                          {s.waterReduction && (
                            <div className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full bg-impact-water/10 text-impact-water">
                              <Droplet className="h-3.5 w-3.5" />
                              {s.waterReduction}
                            </div>
                          )}
                        </div>

                        {/* Tradeoffs */}
                        {s.tradeoffs && (
                          <div className="mt-4 p-3 rounded-lg bg-muted/50 border border-border/50">
                            <p className="text-xs font-semibold text-foreground mb-1">⚠️ Trade-offs</p>
                            <p className="text-xs text-muted-foreground">{s.tradeoffs}</p>
                          </div>
                        )}
                      </div>

                      {/* Material Image */}
                      <div className="hidden sm:block shrink-0">
                        {findMaterialImage(s.materialName) ? (
                          <img
                            src={findMaterialImage(s.materialName)}
                            alt={s.materialName}
                            className="w-24 h-24 rounded-xl object-cover border border-border"
                          />
                        ) : (
                          <div className="w-24 h-24 rounded-xl bg-muted/50 border border-border flex items-center justify-center">
                            <Leaf className="h-8 w-8 text-muted-foreground/30" />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-xl bg-muted/30 border border-border/50 p-4 text-center">
                <p className="text-xs text-muted-foreground">
                  Suggestions are AI-generated based on LCA data and may require further validation for your specific application.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      <PremiumUpgradeModal open={showUpgradeModal} onOpenChange={setShowUpgradeModal} />
    </>
  );
};

export default MaterialAdvisor;
