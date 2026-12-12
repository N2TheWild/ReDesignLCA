import { useState } from 'react';
import { Plus, Trash2, Edit2, Check, X, ChevronDown, ChevronRight } from 'lucide-react';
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
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MaterialSelector } from '@/components/calculator/MaterialSelector';
import { ProcessSelector } from '@/components/calculator/ProcessSelector';
import { FinishingSelector } from '@/components/calculator/FinishingSelector';
import { TransportationCalculator } from '@/components/calculator/TransportationCalculator';
import { LifeExpectancyInput } from './LifeExpectancyInput';
import { SubassemblyTable } from './SubassemblyTable';
import { StretchGoalDesign, UsePhaseConfig, EndOfLifeConfig } from './StretchGoalDesign';
import { EditLimitReachedModal } from './EditLimitReachedModal';
import { getMaterialById } from '@/data/materials';
import { getMaterialImage } from '@/data/materialImages';
import type { TransportationConfig } from '@/hooks/useProjects';
import { getProcessById } from '@/data/manufacturing';
import { materialToxLevel, productToxicity, TOX_NOTE } from '@/lib/toxicity';
import { ToxBadge } from '@/components/ToxBadge';
import { calculateFullImpact, fromDisplayQuantity, isPerLiter, productCarbonStorage, productMassKg, quantityUnitLabel, toDisplayQuantity } from '@/lib/impact';
import {
  ProjectMaterial,
  useAddProjectMaterial,
  useUpdateProjectMaterial,
  useDeleteProjectMaterial,
} from '@/hooks/useProjects';
import { toast } from 'sonner';
import {
  useUnitStore,
  WeightUnit,
  VolumeUnit,
  weightConversions,
  volumeConversions,
  convertWeightValue,
  convertVolume,
} from '@/stores/unitStore';
import { useUserStore } from '@/stores/userStore';
import { supabase } from '@/integrations/supabase/client';

interface MaterialBOMTableProps {
  projectId: string;
  tabType: 'legacy' | 'proposed';
  materials: ProjectMaterial[];
  isLoading: boolean;
  lifeExpectancy?: number | null;
  onLifeExpectancyChange?: (years: number | null) => void;
  transportation?: TransportationConfig | null;
  onTransportationChange?: (config: TransportationConfig) => void;
  usePhase?: UsePhaseConfig | null;
  onUsePhaseChange?: (config: UsePhaseConfig | null) => void;
  endOfLife?: EndOfLifeConfig | null;
  onEndOfLifeChange?: (config: EndOfLifeConfig | null) => void;
}

export const MaterialBOMTable = ({
  projectId,
  tabType,
  materials,
  isLoading,
  lifeExpectancy,
  onLifeExpectancyChange,
  transportation,
  onTransportationChange,
  usePhase,
  onUsePhaseChange,
  endOfLife,
  onEndOfLifeChange,
}: MaterialBOMTableProps) => {
  const [isTableOpen, setIsTableOpen] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [newMaterialId, setNewMaterialId] = useState('');
  const [newWeight, setNewWeight] = useState(1);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editWeight, setEditWeight] = useState(1);
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const [showEditLimitModal, setShowEditLimitModal] = useState(false);

  const setEditCount = useUserStore((state) => state.setEditCount);

  // Helper to check if error is an edit limit error
  const isEditLimitError = (error: unknown): boolean => {
    if (error instanceof Error) {
      return error.message.includes('edit limit reached') || error.message.includes('Free plan edit limit');
    }
    return false;
  };

  // Helper to refresh edit count from profile
  const refreshEditCount = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data } = await supabase
        .from('profiles')
        .select('edit_count')
        .eq('user_id', user.id)
        .single();
      if (data) {
        setEditCount(data.edit_count ?? 0);
      }
    }
  };

  const handleAddMaterialClick = () => {
    setIsTableOpen(true);
    setIsAdding(true);
  };

  const addMaterial = useAddProjectMaterial();
  const updateMaterial = useUpdateProjectMaterial();
  const deleteMaterial = useDeleteProjectMaterial();
  
  // Unit store hooks must be called before any early returns
  const { weightUnit, volumeUnit, setWeightUnit, setVolumeUnit } = useUnitStore();
  const weightLabel = weightConversions[weightUnit].shortLabel;
  const volumeLabel = volumeConversions[volumeUnit].shortLabel;

  const toggleRow = (id: string) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedRows(newExpanded);
  };

  const handleAdd = async () => {
    if (!newMaterialId) {
      toast.error('Please select a material');
      return;
    }

    try {
      const result = await addMaterial.mutateAsync({
        project_id: projectId,
        material_id: newMaterialId,
        weight: fromDisplayQuantity(newWeight, getMaterialById(newMaterialId), weightUnit, volumeUnit),
        tab_type: tabType,
      });
      
      // Auto-expand the newly added row to prompt user to add manufacturing processes
      if (result?.id) {
        setExpandedRows(new Set([...expandedRows, result.id]));
      }
      
      setIsAdding(false);
      setNewMaterialId('');
      setNewWeight(1);
      toast.success('Material added - add manufacturing processes below');
      // Refresh edit count after successful add
      await refreshEditCount();
    } catch (error) {
      if (isEditLimitError(error)) {
        setShowEditLimitModal(true);
      } else {
        toast.error('Failed to add material');
      }
    }
  };

  const handleUpdate = async (id: string) => {
    const edited = materials.find((m) => m.id === id);
    try {
      await updateMaterial.mutateAsync({
        id,
        project_id: projectId,
        tab_type: tabType,
        weight: fromDisplayQuantity(editWeight, getMaterialById(edited?.material_id ?? ''), weightUnit, volumeUnit),
      });
      setEditingId(null);
      toast.success('Material updated');
      await refreshEditCount();
    } catch (error) {
      if (isEditLimitError(error)) {
        setShowEditLimitModal(true);
      } else {
        toast.error('Failed to update material');
      }
    }
  };

  const handleProcessChange = async (pm: ProjectMaterial, processes: { processId: string }[]) => {
    try {
      await updateMaterial.mutateAsync({
        id: pm.id,
        project_id: projectId,
        tab_type: tabType,
        processes,
      });
      await refreshEditCount();
    } catch (error) {
      if (isEditLimitError(error)) {
        setShowEditLimitModal(true);
      } else {
        toast.error('Failed to update processes');
      }
    }
  };

  const handleWasteFactorChange = async (pm: ProjectMaterial, waste_factor: number) => {
    try {
      await updateMaterial.mutateAsync({
        id: pm.id,
        project_id: projectId,
        tab_type: tabType,
        waste_factor,
      });
      await refreshEditCount();
    } catch (error) {
      if (isEditLimitError(error)) {
        setShowEditLimitModal(true);
      } else {
        toast.error('Failed to update waste factor');
      }
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteMaterial.mutateAsync({ id, project_id: projectId, tab_type: tabType });
      toast.success('Material removed');
    } catch (error) {
      toast.error('Failed to remove material');
    }
  };

  const handleFinishingChange = async (pm: ProjectMaterial, coating_id: string | null, surface_area: number) => {
    try {
      await updateMaterial.mutateAsync({
        id: pm.id,
        project_id: projectId,
        tab_type: tabType,
        coating_id,
        surface_area,
      });
      await refreshEditCount();
    } catch (error) {
      if (isEditLimitError(error)) {
        setShowEditLimitModal(true);
      } else {
        toast.error('Failed to update finishing');
      }
    }
  };

  const calculateTotals = () => {
    return materials.reduce(
      (acc, pm) => {
        const impact = calculateFullImpact(pm);
        acc.gwp += impact.gwp;
        acc.energy += impact.energy;
        acc.water += impact.water;
        acc.toxicity += impact.toxicity;
        acc.processEnergy += impact.processEnergy;
        acc.processGwp += impact.processGwp;
        acc.finishingGwp += impact.finishingGwp;
        acc.finishingEnergy += impact.finishingEnergy;
        acc.finishingWater += impact.finishingWater;
        acc.finishingToxicity += impact.finishingToxicity;
        return acc;
      },
      { 
        gwp: 0, energy: 0, water: 0, toxicity: 0, 
        processEnergy: 0, processGwp: 0,
        finishingGwp: 0, finishingEnergy: 0, finishingWater: 0, finishingToxicity: 0
      }
    );
  };

  const totals = calculateTotals();

  const formatValue = (value: number, isToxicity = false) => {
    if (isToxicity) {
      return value < 0.01 ? value.toExponential(2) : value.toFixed(4);
    }
    return value.toLocaleString(undefined, { maximumFractionDigits: 2 });
  };

  if (isLoading) {
    return <div className="text-center py-8 text-muted-foreground">Loading materials...</div>;
  }

  return (
    <div className="space-y-4">
      {/* Materials Table Collapsible Section */}
      <Collapsible open={isTableOpen} onOpenChange={setIsTableOpen}>
        <CollapsibleTrigger asChild>
          <Button
            variant="lime"
            size="lg"
            className="w-full font-bold text-base justify-center"
          >
            Materials
            {materials.length > 0 && (
              <span className="text-xs opacity-80 ml-1">
                ({materials.length})
              </span>
            )}
            <ChevronDown className={`h-4 w-4 ml-2 transition-transform ${isTableOpen ? 'rotate-180' : ''}`} />
          </Button>
        </CollapsibleTrigger>

        <CollapsibleContent className="mt-3 space-y-3">
          <Button
            size="sm"
            onClick={handleAddMaterialClick}
            className="bg-primary text-primary-foreground hover:bg-primary/90 font-bold"
          >
            <Plus className="h-4 w-4 mr-1" strokeWidth={2.5} />
            Add Material
          </Button>
          <div className="rounded-lg border border-border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="w-8"></TableHead>
                  <TableHead className="font-semibold">Material</TableHead>
                  <TableHead className="text-right font-semibold">
                    <DropdownMenu>
                      <DropdownMenuTrigger className="inline-flex items-center gap-1 hover:text-primary transition-colors cursor-pointer">
                        Weight ({weightLabel})
                        <ChevronDown className="h-3 w-3" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="bg-popover border border-border z-50">
                        {(Object.keys(weightConversions) as WeightUnit[]).map((unit) => (
                          <DropdownMenuItem
                            key={unit}
                            onClick={() => setWeightUnit(unit)}
                            className={weightUnit === unit ? 'bg-primary/20 text-primary' : ''}
                          >
                            {weightConversions[unit].label} ({weightConversions[unit].shortLabel})
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableHead>
                  <TableHead className="text-right font-semibold">GWP (kg CO₂e)</TableHead>
                  <TableHead className="text-right font-semibold">Energy (MJ)</TableHead>
                  <TableHead className="text-right font-semibold">
                    <DropdownMenu>
                      <DropdownMenuTrigger className="inline-flex items-center gap-1 hover:text-primary transition-colors cursor-pointer">
                        Water ({volumeLabel})
                        <ChevronDown className="h-3 w-3" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="bg-popover border border-border z-50">
                        {(Object.keys(volumeConversions) as VolumeUnit[]).map((unit) => (
                          <DropdownMenuItem
                            key={unit}
                            onClick={() => setVolumeUnit(unit)}
                            className={volumeUnit === unit ? 'bg-primary/20 text-primary' : ''}
                          >
                            {volumeConversions[unit].label} ({volumeConversions[unit].shortLabel})
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableHead>
                  <TableHead className="text-right font-semibold" title={TOX_NOTE}>Toxicity (relative)</TableHead>
                  <TableHead className="w-20"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {/* Add new material row - at top for visibility */}
                {isAdding && (
                  <TableRow>
                    <TableCell></TableCell>
                    <TableCell>
                      <MaterialSelector value={newMaterialId} onValueChange={setNewMaterialId} />
                    </TableCell>
                    <TableCell className="text-right">
                      <Input
                        type="number"
                        value={newWeight}
                        onChange={(e) => setNewWeight(Number(e.target.value))}
                        className="w-20 h-8 text-right ml-auto"
                        min={0.01}
                        step={0.1}
                        aria-label={`Amount in ${quantityUnitLabel(getMaterialById(newMaterialId), weightUnit, volumeUnit)}`}
                      />
                      <span className="mt-1 block text-xs text-muted-foreground">{quantityUnitLabel(getMaterialById(newMaterialId), weightUnit, volumeUnit)}</span>
                    </TableCell>
                    <TableCell colSpan={4}></TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 justify-end">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={handleAdd}
                          disabled={addMaterial.isPending}
                        >
                          <Check className="h-8 w-8 text-muted-foreground" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => {
                            setIsAdding(false);
                            setNewMaterialId('');
                            setNewWeight(1);
                          }}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )}

                {/* Sort materials by created_at descending so newest appear first */}
                {[...materials].sort((a, b) => 
                  new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
                ).map((pm) => {
                  const material = getMaterialById(pm.material_id);
                  const isEditing = editingId === pm.id;
                  const isExpanded = expandedRows.has(pm.id);
                  const impact = calculateFullImpact(pm);
                  const hasProcesses = pm.processes && pm.processes.length > 0;

                  return (
                    <>
                      <TableRow key={pm.id} className={hasProcesses ? 'border-b-0' : ''}>
                        <TableCell className="w-8 p-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                            onClick={() => toggleRow(pm.id)}
                          >
                            {isExpanded ? (
                              <ChevronDown className="h-4 w-4" />
                            ) : (
                              <ChevronRight className="h-4 w-4" />
                            )}
                          </Button>
                        </TableCell>
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-2">
                            {getMaterialImage(pm.material_id) && (
                              <img 
                                src={getMaterialImage(pm.material_id)} 
                                alt="" 
                                className="w-10 h-10 rounded object-cover flex-shrink-0"
                              />
                            )}
                            <div>
                              {material?.name || pm.material_id}
                              {hasProcesses && (
                                <span className="ml-2 text-xs text-muted-foreground">
                                  +{pm.processes.length} process{pm.processes.length > 1 ? 'es' : ''}
                                </span>
                              )}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          {isEditing ? (
                            <Input
                              type="number"
                              value={editWeight}
                              onChange={(e) => setEditWeight(Number(e.target.value))}
                              className="w-20 h-8 text-right ml-auto"
                              min={0.01}
                              step={0.1}
                            />
                          ) : (
                            <>
                              {formatValue(toDisplayQuantity(pm.weight, material, weightUnit, volumeUnit))}
                              {isPerLiter(material) && <span className="ml-1 text-xs text-muted-foreground">{quantityUnitLabel(material, weightUnit, volumeUnit)}</span>}
                            </>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatValue(impact.gwp)}
                          {impact.processGwp > 0 && (
                            <span className="block text-xs text-muted-foreground">
                              (+{formatValue(impact.processGwp)} mfg)
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatValue(impact.energy)}
                          {impact.processEnergy > 0 && (
                            <span className="block text-xs text-muted-foreground">
                              (+{formatValue(impact.processEnergy)} mfg)
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatValue(convertVolume(impact.water, volumeUnit))}
                        </TableCell>
                        <TableCell className="text-right">
                          <ToxBadge level={materialToxLevel(material)} />
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1 justify-end">
                            {isEditing ? (
                              <>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-7 w-7"
                                  onClick={() => handleUpdate(pm.id)}
                                >
                                  <Check className="h-4 w-4 text-primary" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-7 w-7"
                                  onClick={() => setEditingId(null)}
                                >
                                  <X className="h-4 w-4" />
                                </Button>
                              </>
                            ) : (
                              <>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-7 w-7"
                                  onClick={() => {
                                    setEditingId(pm.id);
                                    // Edit in the unit shown, not the stored kg.
                                    setEditWeight(Number(toDisplayQuantity(pm.weight, material, weightUnit, volumeUnit).toFixed(4)));
                                  }}
                                >
                                  <Edit2 className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-7 w-7"
                                  onClick={() => handleDelete(pm.id)}
                                >
                                  <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                              </>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                      {/* Expanded row for processes and finishing */}
                      {isExpanded && (
                        <TableRow key={`${pm.id}-processes`} className="bg-muted/20">
                          <TableCell></TableCell>
                          <TableCell colSpan={7} className="py-3">
                            <div className="space-y-4">
                              <ProcessSelector
                                processes={pm.processes || []}
                                onProcessesChange={(processes) => handleProcessChange(pm, processes)}
                                wasteFactor={pm.waste_factor || 0}
                                onWasteFactorChange={(wf) => handleWasteFactorChange(pm, wf)}
                              />
                              <FinishingSelector
                                coatingId={pm.coating_id || null}
                                surfaceArea={pm.surface_area || 0}
                                onCoatingChange={(coating_id) => handleFinishingChange(pm, coating_id, pm.surface_area || 0)}
                                onSurfaceAreaChange={(surface_area) => handleFinishingChange(pm, pm.coating_id || null, surface_area)}
                              />
                            </div>
                          </TableCell>
                        </TableRow>
                      )}
                    </>
                  );
                })}

                {/* Totals row */}
                {materials.length > 0 && (
                  <TableRow className="bg-muted/30 font-semibold">
                    <TableCell></TableCell>
                    <TableCell>Total</TableCell>
                    <TableCell className="text-right">
                      {/* Total weight of the weighed materials (paints are measured in volume, so they're not added in). */}
                      {formatValue(convertWeightValue(materials.filter((pm) => !isPerLiter(getMaterialById(pm.material_id))).reduce((sum, pm) => sum + pm.weight, 0), weightUnit))}
                    </TableCell>
                    <TableCell className="text-right">{formatValue(totals.gwp)}</TableCell>
                    <TableCell className="text-right">{formatValue(totals.energy)}</TableCell>
                    <TableCell className="text-right">{formatValue(convertVolume(totals.water, volumeUnit))}</TableCell>
                    <TableCell className="text-right" title="Mass-weighted level of the materials"><ToxBadge level={productToxicity(materials).level} /></TableCell>
                    <TableCell></TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {materials.length === 0 && !isAdding && (
            <div className="text-center py-8 text-muted-foreground">
              <p>No materials added yet.</p>
              <p className="text-sm">Click "Add Material" to start building your BOM.</p>
            </div>
          )}
        </CollapsibleContent>
      </Collapsible>

      {/* Subassemblies Section */}
      <SubassemblyTable projectId={projectId} tabType={tabType} />

      {/* Transportation Calculator */}
      <TransportationCalculator 
        value={transportation}
        onChange={onTransportationChange}
      />

      {/* Life Expectancy Input */}
      {onLifeExpectancyChange && (
        <LifeExpectancyInput
          value={lifeExpectancy ?? null}
          onChange={onLifeExpectancyChange}
        />
      )}

      {/* Stretch Goal Design - Use Phase & End of Life */}
      {onUsePhaseChange && onEndOfLifeChange && (
        <StretchGoalDesign
          usePhase={usePhase ?? null}
          endOfLife={endOfLife ?? null}
          lifeExpectancy={lifeExpectancy ?? null}
          massKg={productMassKg(materials)}
          {...productCarbonStorage(materials)}
          onUsePhaseChange={onUsePhaseChange}
          onEndOfLifeChange={onEndOfLifeChange}
        />
      )}

      {/* Edit Limit Modal */}
      <EditLimitReachedModal 
        open={showEditLimitModal} 
        onOpenChange={setShowEditLimitModal} 
      />
    </div>
  );
};
