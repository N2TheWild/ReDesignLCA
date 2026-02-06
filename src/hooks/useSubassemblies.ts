import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface Subassembly {
  id: string;
  name: string;
  description: string | null;
  functional_unit: string;
  embodied_carbon: number;
  embodied_energy: number;
  embodied_water: number;
  data_source: string | null;
  category: string;
  created_at: string;
  updated_at: string;
}

export interface ProjectSubassembly {
  id: string;
  project_id: string;
  subassembly_id: string;
  quantity: number;
  tab_type: 'legacy' | 'proposed';
  notes: string | null;
  created_at: string;
  updated_at: string;
  subassembly?: Subassembly;
}

// Fetch all available subassemblies from the library
export const useSubassemblyLibrary = () => {
  return useQuery({
    queryKey: ['subassembly-library'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('subassemblies')
        .select('*')
        .order('category', { ascending: true })
        .order('name', { ascending: true });
      
      if (error) throw error;
      return data as Subassembly[];
    },
  });
};

// Fetch subassemblies for a specific project and tab
export const useProjectSubassemblies = (projectId: string, tabType: 'legacy' | 'proposed') => {
  return useQuery({
    queryKey: ['project-subassemblies', projectId, tabType],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('project_subassemblies')
        .select(`
          *,
          subassembly:subassemblies(*)
        `)
        .eq('project_id', projectId)
        .eq('tab_type', tabType);
      
      if (error) throw error;
      return data as (ProjectSubassembly & { subassembly: Subassembly })[];
    },
    enabled: !!projectId,
  });
};

// Add a subassembly to a project
export const useAddProjectSubassembly = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ 
      projectId, 
      subassemblyId, 
      quantity, 
      tabType 
    }: { 
      projectId: string; 
      subassemblyId: string; 
      quantity: number;
      tabType: 'legacy' | 'proposed';
    }) => {
      const { data, error } = await supabase
        .from('project_subassemblies')
        .insert({
          project_id: projectId,
          subassembly_id: subassemblyId,
          quantity,
          tab_type: tabType,
        })
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ 
        queryKey: ['project-subassemblies', variables.projectId, variables.tabType] 
      });
    },
  });
};

// Update a project subassembly
export const useUpdateProjectSubassembly = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ 
      id, 
      quantity,
      notes,
      projectId,
      tabType,
    }: { 
      id: string; 
      quantity?: number;
      notes?: string;
      projectId: string;
      tabType: 'legacy' | 'proposed';
    }) => {
      const updateData: { quantity?: number; notes?: string } = {};
      if (quantity !== undefined) updateData.quantity = quantity;
      if (notes !== undefined) updateData.notes = notes;
      
      const { data, error } = await supabase
        .from('project_subassemblies')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ 
        queryKey: ['project-subassemblies', variables.projectId, variables.tabType] 
      });
    },
  });
};

// Delete a project subassembly
export const useDeleteProjectSubassembly = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ 
      id, 
      projectId, 
      tabType 
    }: { 
      id: string; 
      projectId: string; 
      tabType: 'legacy' | 'proposed';
    }) => {
      const { error } = await supabase
        .from('project_subassemblies')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ 
        queryKey: ['project-subassemblies', variables.projectId, variables.tabType] 
      });
    },
  });
};

// Calculate total impact from subassemblies
export const calculateSubassemblyTotals = (
  subassemblies: (ProjectSubassembly & { subassembly: Subassembly })[]
) => {
  return subassemblies.reduce(
    (acc, ps) => {
      const qty = ps.quantity;
      acc.gwp += ps.subassembly.embodied_carbon * qty;
      acc.energy += ps.subassembly.embodied_energy * qty;
      acc.water += ps.subassembly.embodied_water * qty;
      return acc;
    },
    { gwp: 0, energy: 0, water: 0 }
  );
};
