import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { sumImpacts } from '@/lib/impact';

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
 * Aggregate totals for a set of materials (same maths as the project BOM: lib/impact).
 */
const aggregateTotals = (materials: ProjectMaterialRow[]) => sumImpacts(materials);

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
