import { useState } from 'react';
import { Plus, Trash2, Cpu, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { toast } from 'sonner';
import {
  useSubassemblyLibrary,
  useProjectSubassemblies,
  useAddProjectSubassembly,
  useUpdateProjectSubassembly,
  useDeleteProjectSubassembly,
  calculateSubassemblyTotals,
  Subassembly,
  ProjectSubassembly,
} from '@/hooks/useSubassemblies';
import { cn } from '@/lib/utils';

interface SubassemblyTableProps {
  projectId: string;
  tabType: 'legacy' | 'proposed';
}

const formatValue = (value: number): string => {
  if (value === 0) return '0';
  const absValue = Math.abs(value);
  if (absValue >= 1000) return `${(value / 1000).toFixed(1)}K`;
  if (absValue < 0.01) return value.toExponential(1);
  return value.toFixed(2);
};

export const SubassemblyTable = ({ projectId, tabType }: SubassemblyTableProps) => {
  const [isOpen, setIsOpen] = useState(true);
  const [selectedSubassembly, setSelectedSubassembly] = useState<string>('');
  const [quantity, setQuantity] = useState<string>('1');
  
  const { data: library = [], isLoading: libraryLoading } = useSubassemblyLibrary();
  const { data: projectSubassemblies = [], isLoading: subassembliesLoading } = useProjectSubassemblies(projectId, tabType);
  const addSubassembly = useAddProjectSubassembly();
  const updateSubassembly = useUpdateProjectSubassembly();
  const deleteSubassembly = useDeleteProjectSubassembly();
  
  // Group library by category
  const groupedLibrary = library.reduce((acc, sub) => {
    const cat = sub.category || 'general';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(sub);
    return acc;
  }, {} as Record<string, Subassembly[]>);
  
  const totals = calculateSubassemblyTotals(projectSubassemblies);
  
  const handleAddSubassembly = async () => {
    if (!selectedSubassembly) {
      toast.error('Please select a subassembly');
      return;
    }
    
    const qty = parseFloat(quantity) || 1;
    if (qty <= 0) {
      toast.error('Quantity must be greater than 0');
      return;
    }
    
    try {
      await addSubassembly.mutateAsync({
        projectId,
        subassemblyId: selectedSubassembly,
        quantity: qty,
        tabType,
      });
      toast.success('Subassembly added');
      setSelectedSubassembly('');
      setQuantity('1');
    } catch (error) {
      toast.error('Failed to add subassembly');
    }
  };
  
  const handleQuantityChange = async (
    ps: ProjectSubassembly & { subassembly: Subassembly },
    newQuantity: number
  ) => {
    if (newQuantity <= 0) return;
    
    try {
      await updateSubassembly.mutateAsync({
        id: ps.id,
        quantity: newQuantity,
        projectId,
        tabType,
      });
    } catch (error) {
      toast.error('Failed to update quantity');
    }
  };
  
  const handleDelete = async (ps: ProjectSubassembly) => {
    try {
      await deleteSubassembly.mutateAsync({
        id: ps.id,
        projectId,
        tabType,
      });
      toast.success('Subassembly removed');
    } catch (error) {
      toast.error('Failed to remove subassembly');
    }
  };
  
  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen} className="mt-6">
      <CollapsibleTrigger asChild>
        <button className="flex items-center gap-2 w-full text-left py-3 px-4 bg-secondary/50 hover:bg-secondary transition-colors border border-border/50 rounded-t-lg">
          <ChevronDown className={cn("h-4 w-4 transition-transform", isOpen && "rotate-180")} />
          <Cpu className="h-4 w-4 text-primary" />
          <span className="font-medium text-sm uppercase tracking-wide">Subassemblies / Components</span>
          {projectSubassemblies.length > 0 && (
            <span className="ml-auto text-xs text-muted-foreground">
              {projectSubassemblies.length} item{projectSubassemblies.length !== 1 ? 's' : ''} • 
              {' '}{formatValue(totals.gwp)} kgCO₂e
            </span>
          )}
        </button>
      </CollapsibleTrigger>
      
      <CollapsibleContent className="border border-t-0 border-border/50 rounded-b-lg p-4 bg-card">
        {/* Add Subassembly Form */}
        <div className="flex gap-3 mb-4">
          <Select value={selectedSubassembly} onValueChange={setSelectedSubassembly}>
            <SelectTrigger className="flex-1 border-foreground/30">
              <SelectValue placeholder="Select a subassembly..." />
            </SelectTrigger>
            <SelectContent className="bg-card border-foreground/30 z-50">
              {Object.entries(groupedLibrary).map(([category, items]) => (
                <div key={category}>
                  <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wide bg-secondary/50">
                    {category}
                  </div>
                  {items.map((sub) => (
                    <SelectItem key={sub.id} value={sub.id}>
                      <div className="flex items-center gap-2">
                        <span>{sub.name}</span>
                        <span className="text-xs text-muted-foreground">
                          ({sub.embodied_carbon} kgCO₂e/{sub.functional_unit.replace('per ', '')})
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </div>
              ))}
            </SelectContent>
          </Select>
          
          <Input
            type="number"
            min="1"
            step="1"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            placeholder="Qty"
            className="w-20 border-foreground/30"
          />
          
          <Button 
            onClick={handleAddSubassembly}
            disabled={addSubassembly.isPending || !selectedSubassembly}
            className="bg-primary text-primary-foreground hover:bg-primary/90"
          >
            <Plus className="h-4 w-4 mr-1" />
            Add
          </Button>
        </div>
        
        {/* Subassemblies Table */}
        {projectSubassemblies.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow className="border-foreground/20">
                <TableHead className="text-xs uppercase">Component</TableHead>
                <TableHead className="text-xs uppercase text-center w-20">Qty</TableHead>
                <TableHead className="text-xs uppercase text-right">kgCO₂e</TableHead>
                <TableHead className="text-xs uppercase text-right">MJ</TableHead>
                <TableHead className="text-xs uppercase text-right">L H₂O</TableHead>
                <TableHead className="w-10"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {projectSubassemblies.map((ps) => (
                <TableRow key={ps.id} className="border-foreground/10">
                  <TableCell>
                    <div>
                      <span className="font-medium text-sm">{ps.subassembly.name}</span>
                      {ps.subassembly.data_source && (
                        <span className="block text-xs text-muted-foreground truncate max-w-[200px]">
                          {ps.subassembly.data_source}
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    <Input
                      type="number"
                      min="1"
                      step="1"
                      value={ps.quantity}
                      onChange={(e) => handleQuantityChange(ps, parseFloat(e.target.value) || 1)}
                      className="w-16 h-8 text-center text-sm border-foreground/20"
                    />
                  </TableCell>
                  <TableCell className="text-right font-mono text-sm">
                    {formatValue(ps.subassembly.embodied_carbon * ps.quantity)}
                  </TableCell>
                  <TableCell className="text-right font-mono text-sm">
                    {formatValue(ps.subassembly.embodied_energy * ps.quantity)}
                  </TableCell>
                  <TableCell className="text-right font-mono text-sm">
                    {formatValue(ps.subassembly.embodied_water * ps.quantity)}
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(ps)}
                      className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              
              {/* Totals Row */}
              <TableRow className="border-t-2 border-foreground/20 bg-secondary/30">
                <TableCell className="font-bold text-sm">COMPONENTS TOTAL</TableCell>
                <TableCell></TableCell>
                <TableCell className="text-right font-mono font-bold text-sm">
                  {formatValue(totals.gwp)}
                </TableCell>
                <TableCell className="text-right font-mono font-bold text-sm">
                  {formatValue(totals.energy)}
                </TableCell>
                <TableCell className="text-right font-mono font-bold text-sm">
                  {formatValue(totals.water)}
                </TableCell>
                <TableCell></TableCell>
              </TableRow>
            </TableBody>
          </Table>
        ) : (
          <div className="text-center py-8 text-muted-foreground text-sm">
            <Cpu className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p>No subassemblies added yet</p>
            <p className="text-xs mt-1">Add pre-defined components like motors, PCBs, or batteries</p>
          </div>
        )}
      </CollapsibleContent>
    </Collapsible>
  );
};
