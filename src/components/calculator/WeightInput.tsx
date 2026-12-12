 import { Input } from '@/components/ui/input';
 import { Scale } from 'lucide-react';
 import { 
   useUnitStore, 
   weightConversions, 
   volumeConversions,
   convertWeightValue, 
   convertWeightToKg,
   WeightUnit,
   VolumeUnit,
 } from '@/stores/unitStore';
 import { 
   Select,
   SelectContent,
   SelectItem,
   SelectTrigger,
   SelectValue,
 } from '@/components/ui/select';
 
 interface WeightInputProps {
   value: number; // Stored in kg internally (liters when perLiter)
   onChange: (value: number) => void; // Receives kg (liters when perLiter)
   perLiter?: boolean; // The material's factors are per liter (paints): enter a volume instead
 }
 
 export function WeightInput({ value, onChange, perLiter = false }: WeightInputProps) {
   const { weightUnit, setWeightUnit, volumeUnit, setVolumeUnit } = useUnitStore();
   
   // Convert the stored value to the unit shown
   const displayValue = perLiter ? value * volumeConversions[volumeUnit].fromL : convertWeightValue(value, weightUnit);
   
   const handleInputChange = (inputValue: string) => {
     const numValue = parseFloat(inputValue) || 0;
     // Convert from the unit shown back to kg (or liters) for storage
     onChange(perLiter ? numValue / volumeConversions[volumeUnit].fromL : convertWeightToKg(numValue, weightUnit));
   };
 
   return (
     <div className="space-y-2">
       <div className="flex items-center justify-between">
         <label className="text-sm font-medium text-foreground">
           {perLiter ? 'Volume' : 'Weight'}
         </label>
         {perLiter ? (
           <Select value={volumeUnit} onValueChange={(v) => setVolumeUnit(v as VolumeUnit)}>
             <SelectTrigger className="w-24 h-8 text-xs bg-card border-border">
               <SelectValue />
             </SelectTrigger>
             <SelectContent className="bg-popover border-border z-50">
               {(Object.keys(volumeConversions) as VolumeUnit[]).map((unit) => (
                 <SelectItem key={unit} value={unit} className="text-xs">
                   {volumeConversions[unit].label}
                 </SelectItem>
               ))}
             </SelectContent>
           </Select>
         ) : (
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
         )}
       </div>
       <div className="relative">
         <Scale className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
         <Input
           type="number"
           min={0}
           step={0.1}
           value={displayValue || ''}
           onChange={(e) => handleInputChange(e.target.value)}
           placeholder={perLiter ? 'Enter volume...' : 'Enter weight...'}
           className="h-12 pl-10 pr-14 bg-card border-border hover:border-primary/50 focus:border-primary transition-colors"
         />
         <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
           {perLiter ? volumeConversions[volumeUnit].shortLabel : weightConversions[weightUnit].shortLabel}
         </span>
       </div>
       <p className="text-xs text-muted-foreground">
         {perLiter ? 'This finish is measured per liter: enter the volume of paint used' : 'Enter the total weight of material in your product'}
       </p>
     </div>
   );
 }
