 import { Input } from '@/components/ui/input';
 import { Scale } from 'lucide-react';
 import { 
   useUnitStore, 
   weightConversions, 
   convertWeightValue, 
   convertWeightToKg,
   WeightUnit 
 } from '@/stores/unitStore';
 import { 
   Select,
   SelectContent,
   SelectItem,
   SelectTrigger,
   SelectValue,
 } from '@/components/ui/select';
 
 interface WeightInputProps {
   value: number; // Always stored in kg internally
   onChange: (value: number) => void; // Always receives kg
 }
 
 export function WeightInput({ value, onChange }: WeightInputProps) {
   const { weightUnit, setWeightUnit } = useUnitStore();
   
   // Convert internal kg value to display unit
   const displayValue = convertWeightValue(value, weightUnit);
   
   const handleInputChange = (inputValue: string) => {
     const numValue = parseFloat(inputValue) || 0;
     // Convert from display unit back to kg for storage
     const kgValue = convertWeightToKg(numValue, weightUnit);
     onChange(kgValue);
   };
 
   return (
     <div className="space-y-2">
       <div className="flex items-center justify-between">
         <label className="text-sm font-medium text-foreground">
           Weight
         </label>
         <Select value={weightUnit} onValueChange={(v) => setWeightUnit(v as WeightUnit)}>
           <SelectTrigger className="w-24 h-8 text-xs bg-card border-border">
             <SelectValue />
           </SelectTrigger>
           <SelectContent className="bg-popover border-border z-50">
             {(Object.keys(weightConversions) as WeightUnit[]).map((unit) => (
               <SelectItem key={unit} value={unit} className="text-xs">
                 {weightConversions[unit].label}
               </SelectItem>
             ))}
           </SelectContent>
         </Select>
       </div>
       <div className="relative">
         <Scale className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
         <Input
           type="number"
           min={0}
           step={0.1}
           value={displayValue || ''}
           onChange={(e) => handleInputChange(e.target.value)}
           placeholder="Enter weight..."
           className="h-12 pl-10 pr-14 bg-card border-border hover:border-primary/50 focus:border-primary transition-colors"
         />
         <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
           {weightConversions[weightUnit].shortLabel}
         </span>
       </div>
       <p className="text-xs text-muted-foreground">
         Enter the total weight of material in your product
       </p>
     </div>
   );
 }
