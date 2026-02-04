import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { getMaterialById } from '@/data/materials';
import { calculateTotalProcessImpact, getEffectiveWeight } from '@/data/manufacturing';
import { calculateFinishingImpact } from '@/data/finishing';

interface ProjectMaterialRow {
  id: string;
  project_id: string;
  material_id: string;
  weight: number;
  tab_type: string;
  processes: { processId: string }[] | null;
  waste_factor: number | null;
  surface_area: number | null;
  coating_id: string | null;
}

interface ProjectMetrics {
  carbonReduction: number; // percentage
  materialsAnalyzed: number;
  co2Saved: number; // absolute kg
  energySaved: number; // absolute MJ
  hasProposedData: boolean;
}

/**
 * Calculate full impact for a single material entry
 */
const calculateMaterialImpact = (pm: ProjectMaterialRow) => {
  const material = getMaterialById(pm.material_id);
  if (!material) return { gwp: 0, energy: 0, water: 0, toxicity: 0 };

  const processes = pm.processes || [];
  const wasteFactor = pm.waste_factor || 0;
  const surfaceArea = pm.surface_area || 0;
  const coatingId = pm.coating_id;

  // Check if any process has waste factor
  const hasCNC = processes.some(p => p.processId === 'cnc-machining');
  const wasteMultiplier = hasCNC && wasteFactor > 0 ? wasteFactor / 100 : 0;
  const effectiveWeight = hasCNC && wasteFactor > 0
    ? getEffectiveWeight(pm.weight, wasteFactor)
    : pm.weight;

  // Material impact
  const materialImpact = {
    gwp: material.gwp * effectiveWeight,
    energy: material.energy * effectiveWeight,
    water: material.water * effectiveWeight,
    toxicity: material.toxicity * effectiveWeight,
  };

  // Process impact
  const processImpact = calculateTotalProcessImpact(processes, pm.weight);

  // Finishing impact
  const finishingImpact = calculateFinishingImpact(coatingId, surfaceArea);

  // Apply waste factor multiplier
  const multiplier = 1 + wasteMultiplier;

  return {
    gwp: (materialImpact.gwp + processImpact.gwp + finishingImpact.gwp) * multiplier,
    energy: (materialImpact.energy + processImpact.energy + finishingImpact.energy) * multiplier,
    water: (materialImpact.water + finishingImpact.water) * multiplier,
    toxicity: (materialImpact.toxicity + finishingImpact.toxicity) * multiplier,
  };
};

/**
 * Aggregate totals for a set of materials
 */
const aggregateTotals = (materials: ProjectMaterialRow[]) => {
  return materials.reduce(
    (acc, pm) => {
      const impact = calculateMaterialImpact(pm);
      acc.gwp += impact.gwp;
      acc.energy += impact.energy;
      acc.water += impact.water;
      acc.toxicity += impact.toxicity;
      return acc;
    },
    { gwp: 0, energy: 0, water: 0, toxicity: 0 }
  );
};

/**
 * Hook to fetch aggregated metrics across all user projects
 */
export const useProjectsMetrics = () => {
  return useQuery({
    queryKey: ['projects-metrics'],
    queryFn: async (): Promise<ProjectMetrics> => {
      // Fetch all project materials for the user
      const { data: materials, error } = await supabase
        .from('project_materials')
        .select('id, project_id, material_id, weight, tab_type, processes, waste_factor, surface_area, coating_id');

      if (error) throw error;

      if (!materials || materials.length === 0) {
        return {
          carbonReduction: 0,
          materialsAnalyzed: 0,
          co2Saved: 0,
          energySaved: 0,
          hasProposedData: false,
        };
      }

      // Parse the materials (processes comes as JSON)
      const parsedMaterials: ProjectMaterialRow[] = materials.map(m => ({
        ...m,
        processes: m.processes as { processId: string }[] | null,
      }));

      // Separate legacy and proposed materials
      const legacyMaterials = parsedMaterials.filter(m => m.tab_type === 'legacy');
      const proposedMaterials = parsedMaterials.filter(m => m.tab_type === 'proposed');

      // Calculate totals
      const legacyTotals = aggregateTotals(legacyMaterials);
      const proposedTotals = aggregateTotals(proposedMaterials);

      // Count unique materials analyzed
      const uniqueMaterials = new Set(parsedMaterials.map(m => m.material_id));

      // Calculate improvements
      const hasProposedData = proposedMaterials.length > 0;
      
      let carbonReduction = 0;
      let co2Saved = 0;
      let energySaved = 0;

      if (legacyTotals.gwp > 0 && hasProposedData) {
        carbonReduction = ((legacyTotals.gwp - proposedTotals.gwp) / legacyTotals.gwp) * 100;
        co2Saved = legacyTotals.gwp - proposedTotals.gwp;
        energySaved = legacyTotals.energy - proposedTotals.energy;
      }

      return {
        carbonReduction: Math.max(0, carbonReduction), // Only show positive reductions
        materialsAnalyzed: uniqueMaterials.size,
        co2Saved: Math.max(0, co2Saved),
        energySaved: Math.max(0, energySaved),
        hasProposedData,
      };
    },
  });
};
