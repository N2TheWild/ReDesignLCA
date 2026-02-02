import { useState } from 'react';
import { Plus, Trash2, Edit2, Check, X } from 'lucide-react';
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
import { MaterialSelector } from '@/components/calculator/MaterialSelector';
import { getMaterialById } from '@/data/materials';
import {
  ProjectMaterial,
  useAddProjectMaterial,
  useUpdateProjectMaterial,
  useDeleteProjectMaterial,
} from '@/hooks/useProjects';
import { toast } from 'sonner';

interface MaterialBOMTableProps {
  projectId: string;
  tabType: 'legacy' | 'proposed';
  materials: ProjectMaterial[];
  isLoading: boolean;
}

export const MaterialBOMTable = ({
  projectId,
  tabType,
  materials,
  isLoading,
}: MaterialBOMTableProps) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newMaterialId, setNewMaterialId] = useState('');
  const [newWeight, setNewWeight] = useState(1);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editWeight, setEditWeight] = useState(1);

  const addMaterial = useAddProjectMaterial();
  const updateMaterial = useUpdateProjectMaterial();
  const deleteMaterial = useDeleteProjectMaterial();

  const handleAdd = async () => {
    if (!newMaterialId) {
      toast.error('Please select a material');
      return;
    }

    try {
      await addMaterial.mutateAsync({
        project_id: projectId,
        material_id: newMaterialId,
        weight: newWeight,
        tab_type: tabType,
      });
      setIsAdding(false);
      setNewMaterialId('');
      setNewWeight(1);
      toast.success('Material added');
    } catch (error) {
      toast.error('Failed to add material');
    }
  };

  const handleUpdate = async (id: string) => {
    try {
      await updateMaterial.mutateAsync({
        id,
        project_id: projectId,
        tab_type: tabType,
        weight: editWeight,
      });
      setEditingId(null);
      toast.success('Material updated');
    } catch (error) {
      toast.error('Failed to update material');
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

  const calculateTotals = () => {
    return materials.reduce(
      (acc, pm) => {
        const material = getMaterialById(pm.material_id);
        if (material) {
          acc.gwp += material.gwp * pm.weight;
          acc.energy += material.energy * pm.weight;
          acc.water += material.water * pm.weight;
          acc.toxicity += material.toxicity * pm.weight;
        }
        return acc;
      },
      { gwp: 0, energy: 0, water: 0, toxicity: 0 }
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
      <div className="rounded-lg border border-border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="font-semibold">Material</TableHead>
              <TableHead className="text-right font-semibold">Weight (kg)</TableHead>
              <TableHead className="text-right font-semibold">GWP (kg CO₂e)</TableHead>
              <TableHead className="text-right font-semibold">Energy (MJ)</TableHead>
              <TableHead className="text-right font-semibold">Water (L)</TableHead>
              <TableHead className="text-right font-semibold">Toxicity (CTUh)</TableHead>
              <TableHead className="w-20"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {materials.map((pm) => {
              const material = getMaterialById(pm.material_id);
              const isEditing = editingId === pm.id;

              return (
                <TableRow key={pm.id}>
                  <TableCell className="font-medium">
                    {material?.name || pm.material_id}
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
                      pm.weight
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    {material ? formatValue(material.gwp * pm.weight) : '-'}
                  </TableCell>
                  <TableCell className="text-right">
                    {material ? formatValue(material.energy * pm.weight) : '-'}
                  </TableCell>
                  <TableCell className="text-right">
                    {material ? formatValue(material.water * pm.weight) : '-'}
                  </TableCell>
                  <TableCell className="text-right">
                    {material ? formatValue(material.toxicity * pm.weight, true) : '-'}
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
                              setEditWeight(pm.weight);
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
              );
            })}

            {/* Add new row */}
            {isAdding && (
              <TableRow>
                <TableCell>
                  <MaterialSelector
                    value={newMaterialId}
                    onValueChange={setNewMaterialId}
                  />
                </TableCell>
                <TableCell className="text-right">
                  <Input
                    type="number"
                    value={newWeight}
                    onChange={(e) => setNewWeight(Number(e.target.value))}
                    className="w-20 h-8 text-right ml-auto"
                    min={0.01}
                    step={0.1}
                  />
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
                      <Check className="h-4 w-4 text-primary" />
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

            {/* Totals row */}
            {materials.length > 0 && (
              <TableRow className="bg-muted/30 font-semibold">
                <TableCell>Total</TableCell>
                <TableCell className="text-right">
                  {materials.reduce((sum, pm) => sum + pm.weight, 0).toFixed(2)}
                </TableCell>
                <TableCell className="text-right">{formatValue(totals.gwp)}</TableCell>
                <TableCell className="text-right">{formatValue(totals.energy)}</TableCell>
                <TableCell className="text-right">{formatValue(totals.water)}</TableCell>
                <TableCell className="text-right">{formatValue(totals.toxicity, true)}</TableCell>
                <TableCell></TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {!isAdding && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsAdding(true)}
          className="w-full border-dashed"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Material
        </Button>
      )}

      {materials.length === 0 && !isAdding && (
        <div className="text-center py-8 text-muted-foreground">
          <p>No materials added yet.</p>
          <p className="text-sm">Click "Add Material" to start building your BOM.</p>
        </div>
      )}
    </div>
  );
};
