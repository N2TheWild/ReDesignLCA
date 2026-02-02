-- Create projects table
CREATE TABLE public.projects (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create project_materials table for BOM entries
CREATE TABLE public.project_materials (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  material_id TEXT NOT NULL,
  weight NUMERIC NOT NULL DEFAULT 1,
  tab_type TEXT NOT NULL CHECK (tab_type IN ('legacy', 'proposed')),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_materials ENABLE ROW LEVEL SECURITY;

-- Create public access policies (no auth required for now)
CREATE POLICY "Allow public read access to projects"
  ON public.projects FOR SELECT
  USING (true);

CREATE POLICY "Allow public insert access to projects"
  ON public.projects FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public update access to projects"
  ON public.projects FOR UPDATE
  USING (true);

CREATE POLICY "Allow public delete access to projects"
  ON public.projects FOR DELETE
  USING (true);

CREATE POLICY "Allow public read access to project_materials"
  ON public.project_materials FOR SELECT
  USING (true);

CREATE POLICY "Allow public insert access to project_materials"
  ON public.project_materials FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public update access to project_materials"
  ON public.project_materials FOR UPDATE
  USING (true);

CREATE POLICY "Allow public delete access to project_materials"
  ON public.project_materials FOR DELETE
  USING (true);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_projects_updated_at
  BEFORE UPDATE ON public.projects
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_project_materials_updated_at
  BEFORE UPDATE ON public.project_materials
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();