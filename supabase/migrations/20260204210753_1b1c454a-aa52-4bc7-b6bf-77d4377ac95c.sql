-- Add finishing columns to project_materials table
ALTER TABLE public.project_materials 
ADD COLUMN IF NOT EXISTS surface_area numeric DEFAULT 0,
ADD COLUMN IF NOT EXISTS coating_id text DEFAULT NULL;