import { useState } from 'react';
import { ArrowLeft, FileText, Lightbulb, Copy, ClipboardCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useProject, useProjectMaterials, useCloneMaterialsToProposed, ProjectMaterial } from '@/hooks/useProjects';
import { MaterialBOMTable, calculateFullImpact } from './MaterialBOMTable';
import { ValidationReport } from './ValidationReport';
import { DesignImageUploader } from './DesignImageUploader';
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
  const { data: project, isLoading: projectLoading, refetch: refetchProject } = useProject(projectId);
  const { data: legacyMaterials = [], isLoading: legacyLoading } = useProjectMaterials(projectId, 'legacy');
  const { data: proposedMaterials = [], isLoading: proposedLoading } = useProjectMaterials(projectId, 'proposed');
  const cloneMaterials = useCloneMaterialsToProposed();
  
  const [legacyImage, setLegacyImage] = useState<string | null>(null);
  const [proposedImage, setProposedImage] = useState<string | null>(null);

  // Sync local state with project data
  const currentLegacyImage = legacyImage ?? project?.legacy_image_url ?? null;
  const currentProposedImage = proposedImage ?? project?.proposed_image_url ?? null;

  const calculateTotals = (materials: ProjectMaterial[]) => {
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
        
        // Also calculate material-only for breakdown
        const material = getMaterialById(pm.material_id);
        if (material) {
          const hasCNC = pm.processes?.some(p => p.processId === 'cnc-machining');
          const effectiveWeight = hasCNC && pm.waste_factor > 0 
            ? pm.weight / (1 - pm.waste_factor / 100)
            : pm.weight;
          acc.materialEnergy += material.energy * effectiveWeight;
          acc.materialGwp += material.gwp * effectiveWeight;
        }
        return acc;
      },
      { 
        gwp: 0, energy: 0, water: 0, toxicity: 0, 
        processEnergy: 0, processGwp: 0, 
        materialEnergy: 0, materialGwp: 0,
        finishingGwp: 0, finishingEnergy: 0, finishingWater: 0, finishingToxicity: 0
      }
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
      <div className="bento-box text-center py-12 text-muted-foreground animate-pulse">
        Loading project...
      </div>
    );
  }

  if (!project) {
    return (
      <div className="bento-box text-center py-12">
        <p className="text-muted-foreground">Project not found</p>
        <Button variant="outline" onClick={onBack} className="mt-4 rounded-xl">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={onBack} className="rounded-xl">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-foreground">{project.name}</h1>
          {project.description && (
            <p className="text-sm text-muted-foreground">{project.description}</p>
          )}
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="legacy" className="w-full">
        <TabsList className="grid w-full max-w-xl grid-cols-3 bg-card border border-border/50 rounded-2xl p-1.5 h-auto">
          <TabsTrigger value="legacy" className="flex items-center gap-2 rounded-xl py-3 data-[state=active]:bg-muted">
            <FileText className="h-4 w-4" />
            Legacy Product
          </TabsTrigger>
          <TabsTrigger value="proposed" className="flex items-center gap-2 rounded-xl py-3 data-[state=active]:bg-muted">
            <Lightbulb className="h-4 w-4" />
            Proposed Redesign
          </TabsTrigger>
          <TabsTrigger 
            value="validation" 
            className="flex items-center gap-2 rounded-xl py-3 data-[state=active]:bg-muted"
            disabled={legacyMaterials.length === 0 || proposedMaterials.length === 0}
          >
            <ClipboardCheck className="h-4 w-4" />
            Validation Report
          </TabsTrigger>
        </TabsList>

        <TabsContent value="legacy" className="mt-6">
          <div className="bento-box glass-strong">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-bold text-foreground uppercase tracking-wide">
                  Legacy Product BOM
                </h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Current material composition and environmental impact
                </p>
              </div>
              {legacyMaterials.length > 0 && (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button 
                      size="sm"
                      disabled={cloneMaterials.isPending}
                      className="bg-primary text-primary-foreground hover:bg-primary/90"
                    >
                      <Copy className="h-4 w-4 mr-2" />
                      Clone to Redesign
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent className="rounded-3xl">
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
                      <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={handleCloneToRedesign} className="rounded-xl">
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
            
            <div className="mt-6 pt-6 border-t border-border/50">
              <DesignImageUploader
                projectId={projectId}
                tabType="legacy"
                currentImageUrl={currentLegacyImage}
                onImageUpdate={(url) => {
                  setLegacyImage(url);
                  refetchProject();
                }}
              />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="proposed" className="mt-6">
          <div className="bento-box glass-strong">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-bold text-foreground uppercase tracking-wide">
                  Proposed Redesign BOM
                </h2>
                <p className="text-sm text-muted-foreground mt-1">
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
            
            <div className="mt-6 pt-6 border-t border-border/50">
              <DesignImageUploader
                projectId={projectId}
                tabType="proposed"
                currentImageUrl={currentProposedImage}
                onImageUpdate={(url) => {
                  setProposedImage(url);
                  refetchProject();
                }}
              />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="validation" className="mt-6">
          <ValidationReport
            legacyTotals={legacyTotals}
            proposedTotals={proposedTotals}
            legacyImageUrl={currentLegacyImage}
            proposedImageUrl={currentProposedImage}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
};
