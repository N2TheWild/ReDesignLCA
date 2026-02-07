import { useState, useMemo } from 'react';
import { Plus, Trash2, Cpu, ChevronDown, Check, ChevronsUpDown } from 'lucide-react';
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
import { getSubassemblyImage } from '@/data/subassemblyImages';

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
  const [isOpen, setIsOpen] = useState(false);
  const [selectorOpen, setSelectorOpen] = useState(false);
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

  // Get selected subassembly name for display
  const selectedSubassemblyData = useMemo(() => {
    return library.find(sub => sub.id === selectedSubassembly);
  }, [library, selectedSubassembly]);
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
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <CollapsibleTrigger asChild>
        <Button
          variant="lime"
          size="lg"
          className="w-full font-bold text-base justify-center"
        >
          Subassemblies
          {projectSubassemblies.length > 0 && (
            <span className="text-xs opacity-80 ml-1">
              ({projectSubassemblies.length})
            </span>
          )}
          <ChevronDown className={cn("h-4 w-4 ml-2 transition-transform", isOpen && "rotate-180")} />
        </Button>
      </CollapsibleTrigger>
      
      <CollapsibleContent className="mt-4 border border-border bg-card p-4">
        <div className="text-sm text-muted-foreground space-y-2 mb-4">
          <p>Subassemblies are pre-manufactured components like motors, batteries, and PCBs with pre-calculated environmental impacts. Adding these captures the "hidden" footprint of electronics and mechanical systems.</p>
          <p><strong className="text-foreground">Key Insight:</strong> A single lithium battery pack can represent 30-50% of a product's total embodied carbon.</p>
        </div>

        {/* Add Subassembly Form */}
        <div className="flex gap-3 mb-4">
          <Popover open={selectorOpen} onOpenChange={setSelectorOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                role="combobox"
                aria-expanded={selectorOpen}
                className="flex-1 justify-between font-normal border-foreground/30"
              >
                <span className="truncate">
                  {selectedSubassemblyData ? selectedSubassemblyData.name : 'Select a subassembly...'}
                </span>
                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[400px] p-0" align="start">
              <Command>
                <CommandInput placeholder="Search subassemblies..." />
                <CommandList className="max-h-72">
                  <CommandEmpty>No subassembly found.</CommandEmpty>
                  {Object.entries(groupedLibrary).map(([category, items]) => (
                    <CommandGroup key={category} heading={category}>
                      {items.map((sub) => (
                        <CommandItem
                          key={sub.id}
                          value={`${sub.name} ${sub.description || ''} ${category}`}
                          onSelect={() => {
                            setSelectedSubassembly(sub.id);
                            setSelectorOpen(false);
                          }}
                        >
                          <Check
                            className={cn(
                              "mr-2 h-4 w-4 shrink-0",
                              selectedSubassembly === sub.id ? "opacity-100" : "opacity-0"
                            )}
                          />
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="truncate">{sub.name}</span>
                            <span className="text-xs text-muted-foreground shrink-0">
                              ({sub.embodied_carbon} kgCO₂e/{sub.functional_unit.replace('per ', '')})
                            </span>
                          </div>
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  ))}
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
          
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
                    <div className="flex items-center gap-2">
                      {getSubassemblyImage(ps.subassembly.name, ps.subassembly.category) && (
                        <img 
                          src={getSubassemblyImage(ps.subassembly.name, ps.subassembly.category)!} 
                          alt="" 
                          className="w-10 h-10 rounded object-cover flex-shrink-0"
                        />
                      )}
                      <div>
                        <span className="font-medium text-sm">{ps.subassembly.name}</span>
                        {ps.subassembly.data_source && (
                          <span className="block text-xs text-muted-foreground truncate max-w-[200px]">
                            {ps.subassembly.data_source}
                          </span>
                        )}
                      </div>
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
