import { useState, useRef, useEffect } from 'react';
import { ArrowLeft, FileText, Lightbulb, Copy, ClipboardCheck, Pencil, Check, X, Download, Loader2, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useProject, useProjectMaterials, useCloneMaterialsToProposed, useUpdateProject, ProjectMaterial, TransportationConfig, UsePhaseConfig, EndOfLifeConfig } from '@/hooks/useProjects';
import { useProjectSubassemblies, calculateSubassemblyTotals } from '@/hooks/useSubassemblies';
import { calculateTransportationImpact } from '@/data/transportation';
import { MaterialBOMTable } from './MaterialBOMTable';
import { calculateFullImpact, productCarbonStorage, productMassKg } from '@/lib/impact';
import type { LifecycleInput } from '@/lib/lifecycle';
import { productToxicity } from '@/lib/toxicity';
import { ValidationReport, ValidationReportHandle } from './ValidationReport';
import { DesignImageUploader } from './DesignImageUploader';
import { FeatureGate, GatedButton } from './FeatureGate';
import { useUserStore } from '@/stores/userStore';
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
  const { data: legacySubassemblies = [] } = useProjectSubassemblies(projectId, 'legacy');
  const { data: proposedSubassemblies = [] } = useProjectSubassemblies(projectId, 'proposed');
  const cloneMaterials = useCloneMaterialsToProposed();
  const updateProject = useUpdateProject();
  
  const [legacyImage, setLegacyImage] = useState<string | null>(null);
  const [proposedImage, setProposedImage] = useState<string | null>(null);
  const [isEditingName, setIsEditingName] = useState(false);
  const [editedName, setEditedName] = useState('');
  const [activeTab, setActiveTab] = useState<'legacy' | 'proposed' | 'validation'>('legacy');
  const nameInputRef = useRef<HTMLInputElement>(null);
  const validationReportRef = useRef<ValidationReportHandle>(null);
  const [isExportingPDF, setIsExportingPDF] = useState(false);
  const isPremium = useUserStore((state) => state.isPremium());

  // Sync local state with project data
  const currentLegacyImage = legacyImage ?? project?.legacy_image_url ?? null;
  const currentProposedImage = proposedImage ?? project?.proposed_image_url ?? null;

  // Focus input when editing starts
  useEffect(() => {
    if (isEditingName && nameInputRef.current) {
      nameInputRef.current.focus();
      nameInputRef.current.select();
    }
  }, [isEditingName]);

  const handleStartEditing = () => {
    setEditedName(project?.name || '');
    setIsEditingName(true);
  };

  const handleCancelEditing = () => {
    setIsEditingName(false);
    setEditedName('');
  };

  const handleSaveName = async () => {
    const trimmedName = editedName.trim();
    if (!trimmedName) {
      toast.error('Project name cannot be empty');
      return;
    }
    if (trimmedName.length > 100) {
      toast.error('Project name must be less than 100 characters');
      return;
    }
    try {
      await updateProject.mutateAsync({ id: projectId, name: trimmedName });
      toast.success('Project name updated');
      setIsEditingName(false);
      refetchProject();
    } catch (error) {
      toast.error('Failed to update project name');
    }
  };

  const handleNameKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSaveName();
    } else if (e.key === 'Escape') {
      handleCancelEditing();
    }
  };

  const handleLifeExpectancyChange = async (tabType: 'legacy' | 'proposed', years: number | null) => {
    try {
      const updateData = tabType === 'legacy' 
        ? { id: projectId, legacy_life_expectancy: years }
        : { id: projectId, proposed_life_expectancy: years };
      await updateProject.mutateAsync(updateData);
      refetchProject();
    } catch (error) {
      console.error('Failed to update life expectancy:', error);
    }
  };

  const handleTransportationChange = async (tabType: 'legacy' | 'proposed', config: TransportationConfig) => {
    try {
      const updateData = tabType === 'legacy' 
        ? { id: projectId, legacy_transportation: config }
        : { id: projectId, proposed_transportation: config };
      await updateProject.mutateAsync(updateData);
      refetchProject();
    } catch (error) {
      console.error('Failed to update transportation:', error);
    }
  };

  const handleUsePhaseChange = async (tabType: 'legacy' | 'proposed', config: UsePhaseConfig | null) => {
    try {
      const updateData = tabType === 'legacy' 
        ? { id: projectId, legacy_use_phase: config }
        : { id: projectId, proposed_use_phase: config };
      await updateProject.mutateAsync(updateData);
      refetchProject();
    } catch (error) {
      console.error('Failed to update use phase:', error);
    }
  };

  const handleEndOfLifeChange = async (tabType: 'legacy' | 'proposed', config: EndOfLifeConfig | null) => {
    try {
      const updateData = tabType === 'legacy' 
        ? { id: projectId, legacy_end_of_life: config }
        : { id: projectId, proposed_end_of_life: config };
      await updateProject.mutateAsync(updateData);
      refetchProject();
    } catch (error) {
      console.error('Failed to update end of life:', error);
    }
  };

  // Calculate transportation results for ValidationReport
  const getTransportationData = (config: TransportationConfig | null | undefined) => {
    if (!config) return null;
    const result = calculateTransportationImpact(config);
    return { 
      modeId: config.modeId, 
      result,
      distance: config.distance,
      distanceUnit: config.distanceUnit,
    };
  };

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
        // Use the values from calculateFullImpact for consistency
        acc.materialEnergy += impact.materialEnergy;
        acc.materialGwp += impact.materialGwp;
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

  const legacyMaterialTotals = calculateTotals(legacyMaterials);
  const proposedMaterialTotals = calculateTotals(proposedMaterials);
  
  // Calculate subassembly totals
  const legacySubTotals = calculateSubassemblyTotals(legacySubassemblies);
  const proposedSubTotals = calculateSubassemblyTotals(proposedSubassemblies);
  
  // Combine material and subassembly totals for validation report
  const legacyTotals = {
    ...legacyMaterialTotals,
    gwp: legacyMaterialTotals.gwp + legacySubTotals.gwp,
    energy: legacyMaterialTotals.energy + legacySubTotals.energy,
    water: legacyMaterialTotals.water + legacySubTotals.water,
    componentsGwp: legacySubTotals.gwp,
    componentsEnergy: legacySubTotals.energy,
    componentsWater: legacySubTotals.water,
  };
  
  const proposedTotals = {
    ...proposedMaterialTotals,
    gwp: proposedMaterialTotals.gwp + proposedSubTotals.gwp,
    energy: proposedMaterialTotals.energy + proposedSubTotals.energy,
    water: proposedMaterialTotals.water + proposedSubTotals.water,
    componentsGwp: proposedSubTotals.gwp,
    componentsEnergy: proposedSubTotals.energy,
    componentsWater: proposedSubTotals.water,
  };

  // Whole lifecycle for the Proof of Improvement: embodied + use phase + end of life.
  const legacyLifecycle: LifecycleInput = {
    label: 'Legacy',
    embodied: { gwp: legacyTotals.gwp, energy: legacyTotals.energy, water: legacyTotals.water },
    usePhase: project?.legacy_use_phase,
    endOfLife: project?.legacy_end_of_life,
    lifeYears: project?.legacy_life_expectancy,
    massKg: productMassKg(legacyMaterials),
    ...productCarbonStorage(legacyMaterials),
  };
  const proposedLifecycle: LifecycleInput = {
    label: 'Redesign',
    embodied: { gwp: proposedTotals.gwp, energy: proposedTotals.energy, water: proposedTotals.water },
    usePhase: project?.proposed_use_phase,
    endOfLife: project?.proposed_end_of_life,
    lifeYears: project?.proposed_life_expectancy,
    massKg: productMassKg(proposedMaterials),
    ...productCarbonStorage(proposedMaterials),
  };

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
    <div className="space-y-4 animate-fade-in">
      {/* Header with Project Name, Tabs, and Image */}
      <div className="flex items-start gap-4">
        <Button variant="ghost" size="icon" onClick={onBack} className="rounded-xl mt-1 h-12 w-12">
          <ArrowLeft className="h-10 w-10" />
        </Button>
        
        {/* Left side: Title at top, Tabs at bottom - stretches to match image height */}
        <div className="flex-1 flex flex-col justify-between self-stretch">
          {/* Project Name */}
          <div>
            {isEditingName ? (
              <div className="flex items-center gap-2">
                <Input
                  ref={nameInputRef}
                  value={editedName}
                  onChange={(e) => setEditedName(e.target.value)}
                  onKeyDown={handleNameKeyDown}
                  className="text-5xl font-bold h-14 max-w-md"
                  maxLength={100}
                />
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleSaveName}
                  className="h-8 w-8 text-primary hover:text-primary/80"
                >
                  <Check className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleCancelEditing}
                  className="h-8 w-8 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2 group">
                <h1 className="text-5xl font-bold text-foreground">{project.name}</h1>
                <button
                  onClick={handleStartEditing}
                  className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors opacity-0 group-hover:opacity-100"
                  title="Edit project name"
                >
                  <Pencil className="h-4 w-4" />
                </button>
              </div>
            )}
            {project.description && (
              <p className="text-sm text-muted-foreground">{project.description}</p>
            )}
          </div>

          {/* Tabs - at bottom, left page-aligned */}
          <div className="-ml-14 mt-5 flex items-center gap-4">
            <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as typeof activeTab)} className="flex-1">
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
            </Tabs>
            
            {/* Export PDF Button - visible when validation tab is active */}
            {activeTab === 'validation' && (
              isPremium ? (
                <Button
                  onClick={async () => {
                    setIsExportingPDF(true);
                    await validationReportRef.current?.exportPDF();
                    setIsExportingPDF(false);
                  }}
                  disabled={isExportingPDF}
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  {isExportingPDF ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Download className="h-4 w-4 mr-2" />
                      Export PDF Report
                    </>
                  )}
                </Button>
              ) : (
                <GatedButton feature="pdf-export" className="bg-primary text-primary-foreground">
                  <Download className="h-4 w-4 mr-2" />
                  Export PDF Report
                </GatedButton>
              )
            )}
          </div>
        </div>

        {/* Design Image - top right, aligned with title */}
        {activeTab !== 'validation' && (
          <div className="flex-shrink-0 w-48">
            <DesignImageUploader
              projectId={projectId}
              tabType={activeTab}
              currentImageUrl={activeTab === 'legacy' ? currentLegacyImage : currentProposedImage}
              onImageUpdate={(url) => {
                if (activeTab === 'legacy') {
                  setLegacyImage(url);
                } else {
                  setProposedImage(url);
                }
                refetchProject();
              }}
              compact
            />
          </div>
        )}
      </div>

      {/* Tab Content */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as typeof activeTab)} className="w-full">

        <TabsContent value="legacy" className="mt-4">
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
              lifeExpectancy={project?.legacy_life_expectancy}
              onLifeExpectancyChange={(years) => handleLifeExpectancyChange('legacy', years)}
              transportation={project?.legacy_transportation}
              onTransportationChange={(config) => handleTransportationChange('legacy', config)}
              usePhase={project?.legacy_use_phase}
              onUsePhaseChange={(config) => handleUsePhaseChange('legacy', config)}
              endOfLife={project?.legacy_end_of_life}
              onEndOfLifeChange={(config) => handleEndOfLifeChange('legacy', config)}
            />
          </div>
        </TabsContent>

        <TabsContent value="proposed" className="mt-4">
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
              lifeExpectancy={project?.proposed_life_expectancy}
              onLifeExpectancyChange={(years) => handleLifeExpectancyChange('proposed', years)}
              transportation={project?.proposed_transportation}
              onTransportationChange={(config) => handleTransportationChange('proposed', config)}
              usePhase={project?.proposed_use_phase}
              onUsePhaseChange={(config) => handleUsePhaseChange('proposed', config)}
              endOfLife={project?.proposed_end_of_life}
              onEndOfLifeChange={(config) => handleEndOfLifeChange('proposed', config)}
            />
          </div>
        </TabsContent>

        <TabsContent value="validation" className="mt-4">
          <FeatureGate feature="validation-report">
            <ValidationReport
              ref={validationReportRef}
              legacyTotals={legacyTotals}
              proposedTotals={proposedTotals}
              legacyLifecycle={legacyLifecycle}
              proposedLifecycle={proposedLifecycle}
              legacyToxicity={productToxicity(legacyMaterials)}
              proposedToxicity={productToxicity(proposedMaterials)}
              legacyImageUrl={currentLegacyImage}
              proposedImageUrl={currentProposedImage}
              legacyLifeExpectancy={project?.legacy_life_expectancy}
              proposedLifeExpectancy={project?.proposed_life_expectancy}
              legacyTransportation={getTransportationData(project?.legacy_transportation)}
              proposedTransportation={getTransportationData(project?.proposed_transportation)}
            />
          </FeatureGate>
        </TabsContent>
      </Tabs>
    </div>
  );
};
