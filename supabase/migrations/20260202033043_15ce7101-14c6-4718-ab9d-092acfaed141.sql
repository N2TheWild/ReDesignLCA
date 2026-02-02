-- Add processes and waste_factor columns to project_materials
ALTER TABLE public.project_materials 
ADD COLUMN processes JSONB DEFAULT '[]'::jsonb,
ADD COLUMN waste_factor NUMERIC DEFAULT 0;