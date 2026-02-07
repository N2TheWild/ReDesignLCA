 import { useState, useEffect } from 'react';
 import { Clock, Info } from 'lucide-react';
 import { Button } from '@/components/ui/button';
 import { Input } from '@/components/ui/input';
 import { Label } from '@/components/ui/label';
 import {
   Collapsible,
   CollapsibleContent,
   CollapsibleTrigger,
 } from '@/components/ui/collapsible';
 import {
   Tooltip,
   TooltipContent,
   TooltipProvider,
   TooltipTrigger,
 } from '@/components/ui/tooltip';
 import { ChevronDown } from 'lucide-react';
 
 interface LifeExpectancyInputProps {
   value: number | null;
   onChange: (years: number | null) => void;
   isLoading?: boolean;
 }
 
 export const LifeExpectancyInput = ({ 
   value, 
   onChange,
   isLoading = false,
 }: LifeExpectancyInputProps) => {
   const [isOpen, setIsOpen] = useState(false);
   const [localValue, setLocalValue] = useState<string>(value?.toString() || '');
 
    // Sync local value with prop
    useEffect(() => {
      setLocalValue(value?.toString() || '');
    }, [value]);
 
   const handleBlur = () => {
     const numValue = parseFloat(localValue);
     if (localValue === '' || isNaN(numValue) || numValue <= 0) {
       onChange(null);
     } else {
       onChange(Math.round(numValue));
     }
   };
 
   const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
     setLocalValue(e.target.value);
   };
 
   return (
     <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger asChild>
          <Button
            variant="lime"
            size="lg"
            className="w-full font-bold text-base justify-center"
          >
            Life Expectancy
            <ChevronDown className={`h-4 w-4 ml-2 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
          </Button>
        </CollapsibleTrigger>
 
        <CollapsibleContent className="mt-4">
          <div className="border border-border bg-card p-6 space-y-4">
            <div className="text-sm text-muted-foreground space-y-2">
              <p>Life Expectancy defines how long your product is designed to last. Products built for durability spread their manufacturing impact over more years, resulting in lower annual environmental cost.</p>
              <p><strong className="text-foreground">Key Insight:</strong> Doubling a product's lifespan effectively halves its annual carbon footprint.</p>
            </div>

            <div className="flex items-center gap-2 mb-2">
              <Clock className="h-5 w-5 text-primary" />
              <Label className="text-sm font-medium text-foreground">
                Expected Product Lifespan
              </Label>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className="h-4 w-4 text-muted-foreground cursor-help" />
                  </TooltipTrigger>
                  <TooltipContent className="max-w-xs">
                    <p>Enter how many years this product is expected to last. This calculates the annual environmental impact, helping you understand the value of designing for longevity.</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
           
           <div className="flex items-center gap-3">
             <Input
               type="number"
               value={localValue}
               onChange={handleChange}
               onBlur={handleBlur}
               placeholder="e.g., 5"
               className="w-32 bg-background text-center text-lg font-semibold"
               min={1}
               max={100}
               step={1}
               disabled={isLoading}
             />
             <span className="text-muted-foreground font-medium">years</span>
           </div>
           
           <p className="text-xs text-muted-foreground">
             Products designed for longer lifespans have lower annual environmental impact.
           </p>
         </div>
       </CollapsibleContent>
     </Collapsible>
   );
 };