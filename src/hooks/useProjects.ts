import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { Json } from '@/integrations/supabase/types';

export interface UsePhaseConfig {
  powerWatts: number;
  hoursPerDay: number;
  gridIntensityId: string;
}

export interface EndOfLifeConfig {
  landfillPercent: number;
  incinerationPercent: number;
  recycledPercent: number;
}

export interface Project {
  id: string;
  name: string;
  description: string | null;
  legacy_image_url: string | null;
  proposed_image_url: string | null;
  legacy_life_expectancy: number | null;
  proposed_life_expectancy: number | null;
  legacy_transportation: TransportationConfig | null;
  proposed_transportation: TransportationConfig | null;
  legacy_use_phase: UsePhaseConfig | null;
  proposed_use_phase: UsePhaseConfig | null;
  legacy_end_of_life: EndOfLifeConfig | null;
  proposed_end_of_life: EndOfLifeConfig | null;
  user_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface TransportationConfig {
  modeId: string;
  weight: number;
  weightUnit: 'kg' | 'tonnes';
  distance: number;
  distanceUnit: 'km' | 'miles';
  loadFactor: number;
}

// Helper to safely parse transportation config from JSON
const parseTransportationConfig = (json: Json | null): TransportationConfig | null => {
  if (!json || typeof json !== 'object' || Array.isArray(json)) return null;
  const obj = json as Record<string, unknown>;
  if (typeof obj.modeId !== 'string' || typeof obj.weight !== 'number') return null;
  return {
    modeId: obj.modeId as string,
    weight: obj.weight as number,
    weightUnit: (obj.weightUnit as 'kg' | 'tonnes') || 'kg',
    distance: (obj.distance as number) || 0,
    distanceUnit: (obj.distanceUnit as 'km' | 'miles') || 'km',
    loadFactor: (obj.loadFactor as number) || 100,
  };
};

// Helper to safely parse use phase config from JSON
const parseUsePhaseConfig = (json: Json | null): UsePhaseConfig | null => {
  if (!json || typeof json !== 'object' || Array.isArray(json)) return null;
  const obj = json as Record<string, unknown>;
  if (typeof obj.powerWatts !== 'number' || typeof obj.hoursPerDay !== 'number') return null;
  return {
    powerWatts: obj.powerWatts as number,
    hoursPerDay: obj.hoursPerDay as number,
    gridIntensityId: (obj.gridIntensityId as string) || 'world-avg',
  };
};

// Helper to safely parse end of life config from JSON
const parseEndOfLifeConfig = (json: Json | null): EndOfLifeConfig | null => {
  if (!json || typeof json !== 'object' || Array.isArray(json)) return null;
  const obj = json as Record<string, unknown>;
  if (typeof obj.landfillPercent !== 'number') return null;
  return {
    landfillPercent: obj.landfillPercent as number,
    incinerationPercent: (obj.incinerationPercent as number) || 0,
    recycledPercent: (obj.recycledPercent as number) || 0,
  };
};

// Helper to transform raw DB row to Project
const transformProject = (row: any): Project => ({
  ...row,
  legacy_transportation: parseTransportationConfig(row.legacy_transportation),
  proposed_transportation: parseTransportationConfig(row.proposed_transportation),
  legacy_use_phase: parseUsePhaseConfig(row.legacy_use_phase),
  proposed_use_phase: parseUsePhaseConfig(row.proposed_use_phase),
  legacy_end_of_life: parseEndOfLifeConfig(row.legacy_end_of_life),
  proposed_end_of_life: parseEndOfLifeConfig(row.proposed_end_of_life),
});

export interface ProjectMaterial {
  id: string;
  project_id: string;
  material_id: string;
  weight: number;
  tab_type: 'legacy' | 'proposed';
  notes: string | null;
  processes: { processId: string }[];
  waste_factor: number;
  surface_area: number;
  coating_id: string | null;
  created_at: string;
  updated_at: string;
}

export const useProjects = () => {
  return useQuery({
    queryKey: ['projects'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return (data || []).map(transformProject);
    },
  });
};

export const useProject = (id: string | undefined) => {
  return useQuery({
    queryKey: ['project', id],
    queryFn: async () => {
      if (!id) return null;
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      
      if (error) throw error;
      return data ? transformProject(data) : null;
    },
    enabled: !!id,
  });
};

export const useProjectMaterials = (projectId: string | undefined, tabType: 'legacy' | 'proposed') => {
  return useQuery({
    queryKey: ['project-materials', projectId, tabType],
    queryFn: async () => {
      if (!projectId) return [];
      const { data, error } = await supabase
        .from('project_materials')
        .select('*')
        .eq('project_id', projectId)
        .eq('tab_type', tabType)
        .order('created_at', { ascending: true });
      
      if (error) throw error;
      return data as ProjectMaterial[];
    },
    enabled: !!projectId,
  });
};

export const useCreateProject = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (project: { name: string; description?: string }) => {
      // Get the current user's ID for ownership
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User must be authenticated to create a project');
      
      const { data, error } = await supabase
        .from('projects')
        .insert({
          ...project,
          user_id: user.id,
        })
        .select()
        .single();
      
      if (error) throw error;
      return transformProject(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });
};

export const useUpdateProject = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Project> & { id: string }) => {
      // Convert config objects to JSON for Supabase
      const dbUpdates: Record<string, unknown> = { ...updates };
      if ('legacy_transportation' in updates) {
        dbUpdates.legacy_transportation = updates.legacy_transportation as unknown as Json;
      }
      if ('proposed_transportation' in updates) {
        dbUpdates.proposed_transportation = updates.proposed_transportation as unknown as Json;
      }
      if ('legacy_use_phase' in updates) {
        dbUpdates.legacy_use_phase = updates.legacy_use_phase as unknown as Json;
      }
      if ('proposed_use_phase' in updates) {
        dbUpdates.proposed_use_phase = updates.proposed_use_phase as unknown as Json;
      }
      if ('legacy_end_of_life' in updates) {
        dbUpdates.legacy_end_of_life = updates.legacy_end_of_life as unknown as Json;
      }
      if ('proposed_end_of_life' in updates) {
        dbUpdates.proposed_end_of_life = updates.proposed_end_of_life as unknown as Json;
      }
      const { data, error } = await supabase
        .from('projects')
        .update(dbUpdates)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return transformProject(data);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['project', variables.id] });
    },
  });
};

export const useDeleteProject = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('projects')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });
};

export const useAddProjectMaterial = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (material: {
      project_id: string;
      material_id: string;
      weight: number;
      tab_type: 'legacy' | 'proposed';
      notes?: string;
    }) => {
      const { data, error } = await supabase
        .from('project_materials')
        .insert(material)
        .select()
        .single();
      
      if (error) throw error;
      return data as ProjectMaterial;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ 
        queryKey: ['project-materials', variables.project_id, variables.tab_type] 
      });
    },
  });
};

export const useUpdateProjectMaterial = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, project_id, tab_type, ...updates }: Partial<ProjectMaterial> & { 
      id: string; 
      project_id: string; 
      tab_type: 'legacy' | 'proposed';
    }) => {
      const { data, error } = await supabase
        .from('project_materials')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return data as ProjectMaterial;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ 
        queryKey: ['project-materials', variables.project_id, variables.tab_type] 
      });
    },
  });
};

export const useDeleteProjectMaterial = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, project_id, tab_type }: { 
      id: string; 
      project_id: string; 
      tab_type: 'legacy' | 'proposed';
    }) => {
      const { error } = await supabase
        .from('project_materials')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ 
        queryKey: ['project-materials', variables.project_id, variables.tab_type] 
      });
    },
  });
};

export const useCloneMaterialsToProposed = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (projectId: string) => {
      // First, get all legacy materials
      const { data: legacyMaterials, error: fetchError } = await supabase
        .from('project_materials')
        .select('*')
        .eq('project_id', projectId)
        .eq('tab_type', 'legacy');
      
      if (fetchError) throw fetchError;
      if (!legacyMaterials || legacyMaterials.length === 0) {
        throw new Error('No legacy materials to clone');
      }

      // Delete existing proposed materials
      const { error: deleteError } = await supabase
        .from('project_materials')
        .delete()
        .eq('project_id', projectId)
        .eq('tab_type', 'proposed');
      
      if (deleteError) throw deleteError;

      // Insert cloned materials as proposed
      const clonedMaterials = legacyMaterials.map(({ id, created_at, updated_at, tab_type, ...rest }) => ({
        ...rest,
        tab_type: 'proposed' as const,
      }));

      const { data, error: insertError } = await supabase
        .from('project_materials')
        .insert(clonedMaterials)
        .select();
      
      if (insertError) throw insertError;
      return data;
    },
    onSuccess: (_, projectId) => {
      queryClient.invalidateQueries({ 
        queryKey: ['project-materials', projectId, 'proposed'] 
      });
    },
  });
};
