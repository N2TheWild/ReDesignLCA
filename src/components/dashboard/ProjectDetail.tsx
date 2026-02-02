import { ArrowLeft, FileText, Lightbulb, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useProject, useProjectMaterials, useCloneMaterialsToProposed } from '@/hooks/useProjects';
import { MaterialBOMTable } from './MaterialBOMTable';
import { getMaterialById } from '@/data/materials';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

interface ProjectDetailProps {
  projectId: string;
  onBack: () => void;
}

export const ProjectDetail = ({ projectId, onBack }: ProjectDetailProps) => {
  const { data: project, isLoading: projectLoading } = useProject(projectId);
  const { data: legacyMaterials = [], isLoading: legacyLoading } = useProjectMaterials(projectId, 'legacy');
  const { data: proposedMaterials = [], isLoading: proposedLoading } = useProjectMaterials(projectId, 'proposed');
  const cloneMaterials = useCloneMaterialsToProposed();

  const calculateTotals = (materials: typeof legacyMaterials) => {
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

  const legacyTotals = calculateTotals(legacyMaterials);
  const proposedTotals = calculateTotals(proposedMaterials);

  const calculateSavings = (legacy: number, proposed: number) => {
    if (legacy === 0) return 0;
    return ((legacy - proposed) / Math.abs(legacy)) * 100;
  };

  const handleCloneToRedesign = async () => {
    try {
      await cloneMaterials.mutateAsync(projectId);
      toast.success('Materials cloned to Proposed Redesign tab');
    } catch (error) {
      if (error instanceof Error && error.message === 'No legacy materials to clone') {
        toast.error('Add materials to Legacy Product first');
      } else {
        toast.error('Failed to clone materials');
      }
    }
  };

  if (projectLoading) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        Loading project...
      </div>
    );
  }

  if (!project) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Project not found</p>
        <Button variant="outline" onClick={onBack} className="mt-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-xl font-semibold text-foreground">{project.name}</h1>
          {project.description && (
            <p className="text-sm text-muted-foreground">{project.description}</p>
          )}
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="legacy" className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="legacy" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Legacy Product
          </TabsTrigger>
          <TabsTrigger value="proposed" className="flex items-center gap-2">
            <Lightbulb className="h-4 w-4" />
            Proposed Redesign
          </TabsTrigger>
        </TabsList>

        <TabsContent value="legacy" className="mt-6">
          <div className="rounded-xl border border-border bg-card p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-sm font-semibold text-foreground uppercase tracking-wide">
                  Legacy Product BOM
                </h2>
                <p className="text-xs text-muted-foreground mt-1">
                  Current material composition and environmental impact
                </p>
              </div>
              {legacyMaterials.length > 0 && (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button 
                      variant="outline" 
                      size="sm"
                      disabled={cloneMaterials.isPending}
                    >
                      <Copy className="h-4 w-4 mr-2" />
                      Clone to Redesign
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Clone to Proposed Redesign?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will copy all {legacyMaterials.length} material{legacyMaterials.length !== 1 ? 's' : ''} from
                        the Legacy Product to the Proposed Redesign tab.
                        {proposedMaterials.length > 0 && (
                          <span className="block mt-2 text-destructive">
                            Warning: This will replace the {proposedMaterials.length} existing material{proposedMaterials.length !== 1 ? 's' : ''} in the Proposed Redesign tab.
                          </span>
                        )}
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={handleCloneToRedesign}>
                        {cloneMaterials.isPending ? 'Cloning...' : 'Clone Materials'}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
            </div>
            <MaterialBOMTable
              projectId={projectId}
              tabType="legacy"
              materials={legacyMaterials}
              isLoading={legacyLoading}
            />
          </div>
        </TabsContent>

        <TabsContent value="proposed" className="mt-6">
          <div className="rounded-xl border border-border bg-card p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-sm font-semibold text-foreground uppercase tracking-wide">
                  Proposed Redesign BOM
                </h2>
                <p className="text-xs text-muted-foreground mt-1">
                  New material choices and projected improvements
                </p>
              </div>
            </div>
            <MaterialBOMTable
              projectId={projectId}
              tabType="proposed"
              materials={proposedMaterials}
              isLoading={proposedLoading}
            />
          </div>
        </TabsContent>
      </Tabs>

      {/* Comparison Summary */}
      {legacyMaterials.length > 0 && proposedMaterials.length > 0 && (
        <div className="rounded-xl border border-border bg-card p-6">
          <h2 className="text-sm font-semibold text-foreground uppercase tracking-wide mb-4">
            Impact Comparison Summary
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: 'GWP', unit: 'kg CO₂e', legacy: legacyTotals.gwp, proposed: proposedTotals.gwp },
              { label: 'Energy', unit: 'MJ', legacy: legacyTotals.energy, proposed: proposedTotals.energy },
              { label: 'Water', unit: 'L', legacy: legacyTotals.water, proposed: proposedTotals.water },
              { label: 'Toxicity', unit: 'CTUh', legacy: legacyTotals.toxicity, proposed: proposedTotals.toxicity },
            ].map((metric) => {
              const savings = calculateSavings(metric.legacy, metric.proposed);
              const isImprovement = savings > 0;

              return (
                <div
                  key={metric.label}
                  className="rounded-lg border border-border bg-muted/20 p-4"
                >
                  <p className="text-xs font-medium text-muted-foreground uppercase">
                    {metric.label}
                  </p>
                  <p className={`text-2xl font-bold mt-1 ${
                    isImprovement ? 'text-primary' : savings < 0 ? 'text-destructive' : 'text-foreground'
                  }`}>
                    {isImprovement ? '↓' : savings < 0 ? '↑' : ''} {Math.abs(savings).toFixed(1)}%
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {metric.legacy.toFixed(2)} → {metric.proposed.toFixed(2)} {metric.unit}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
