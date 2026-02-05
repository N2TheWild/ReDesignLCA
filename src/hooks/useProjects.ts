import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface Project {
  id: string;
  name: string;
  description: string | null;
  legacy_image_url: string | null;
  proposed_image_url: string | null;
  legacy_life_expectancy: number | null;
  proposed_life_expectancy: number | null;
  user_id: string | null;
  created_at: string;
  updated_at: string;
}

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
      return data as Project[];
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
      return data as Project | null;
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
      return data as Project;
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
      const { data, error } = await supabase
        .from('projects')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return data as Project;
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
