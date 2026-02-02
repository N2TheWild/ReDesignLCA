-- Add user_id column to projects table for ownership tracking
ALTER TABLE public.projects 
ADD COLUMN user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

-- Create an index for better query performance
CREATE INDEX idx_projects_user_id ON public.projects(user_id);

-- Drop existing permissive policies on projects
DROP POLICY IF EXISTS "Allow public delete access to projects" ON public.projects;
DROP POLICY IF EXISTS "Allow public insert access to projects" ON public.projects;
DROP POLICY IF EXISTS "Allow public read access to projects" ON public.projects;
DROP POLICY IF EXISTS "Allow public update access to projects" ON public.projects;

-- Create proper user-ownership-based RLS policies for projects
CREATE POLICY "Users can view their own projects"
ON public.projects
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own projects"
ON public.projects
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own projects"
ON public.projects
FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own projects"
ON public.projects
FOR DELETE
USING (auth.uid() = user_id);

-- Create a security definer function to check project ownership for materials
CREATE OR REPLACE FUNCTION public.user_owns_project(project_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.projects
    WHERE id = project_id
    AND user_id = auth.uid()
  )
$$;

-- Drop existing permissive policies on project_materials
DROP POLICY IF EXISTS "Allow public delete access to project_materials" ON public.project_materials;
DROP POLICY IF EXISTS "Allow public insert access to project_materials" ON public.project_materials;
DROP POLICY IF EXISTS "Allow public read access to project_materials" ON public.project_materials;
DROP POLICY IF EXISTS "Allow public update access to project_materials" ON public.project_materials;

-- Create proper RLS policies for project_materials based on project ownership
CREATE POLICY "Users can view materials of their own projects"
ON public.project_materials
FOR SELECT
USING (public.user_owns_project(project_id));

CREATE POLICY "Users can add materials to their own projects"
ON public.project_materials
FOR INSERT
WITH CHECK (public.user_owns_project(project_id));

CREATE POLICY "Users can update materials of their own projects"
ON public.project_materials
FOR UPDATE
USING (public.user_owns_project(project_id));

CREATE POLICY "Users can delete materials from their own projects"
ON public.project_materials
FOR DELETE
USING (public.user_owns_project(project_id));