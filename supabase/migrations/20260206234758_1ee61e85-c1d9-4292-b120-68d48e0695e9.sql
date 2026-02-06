-- Create subassemblies library table (stores the catalog of available subassemblies)
CREATE TABLE public.subassemblies (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  functional_unit TEXT NOT NULL DEFAULT 'per unit',
  embodied_carbon NUMERIC NOT NULL, -- kgCO2e per functional unit
  embodied_energy NUMERIC NOT NULL, -- MJ per functional unit
  embodied_water NUMERIC DEFAULT 0, -- L per functional unit
  data_source TEXT,
  category TEXT DEFAULT 'general',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create project_subassemblies table (links subassemblies to projects)
CREATE TABLE public.project_subassemblies (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  subassembly_id UUID NOT NULL REFERENCES public.subassemblies(id) ON DELETE CASCADE,
  quantity NUMERIC NOT NULL DEFAULT 1,
  tab_type TEXT NOT NULL DEFAULT 'legacy', -- 'legacy' or 'proposed'
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on both tables
ALTER TABLE public.subassemblies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_subassemblies ENABLE ROW LEVEL SECURITY;

-- Subassemblies are publicly readable (library data)
CREATE POLICY "Subassemblies are viewable by authenticated users"
ON public.subassemblies
FOR SELECT
TO authenticated
USING (true);

-- Project subassemblies follow project ownership
CREATE POLICY "Users can view subassemblies of their own projects"
ON public.project_subassemblies
FOR SELECT
USING (user_owns_project(project_id));

CREATE POLICY "Users can add subassemblies to their own projects"
ON public.project_subassemblies
FOR INSERT
WITH CHECK (user_owns_project(project_id));

CREATE POLICY "Users can update subassemblies of their own projects"
ON public.project_subassemblies
FOR UPDATE
USING (user_owns_project(project_id));

CREATE POLICY "Users can delete subassemblies from their own projects"
ON public.project_subassemblies
FOR DELETE
USING (user_owns_project(project_id));

-- Add triggers for updated_at
CREATE TRIGGER update_subassemblies_updated_at
BEFORE UPDATE ON public.subassemblies
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_project_subassemblies_updated_at
BEFORE UPDATE ON public.project_subassemblies
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert initial subassembly data (industry averages)
INSERT INTO public.subassemblies (name, description, functional_unit, embodied_carbon, embodied_energy, embodied_water, data_source, category) VALUES
  ('Small Electric Motor (500W)', 'AC motor commonly used in appliances and small machinery', 'per unit', 15.0, 180, 250, 'Ecoinvent 3.10 - Electric motor production', 'electrical'),
  ('Industrial Heating Element (1000W)', 'Resistive heating element for industrial applications', 'per unit', 8.0, 95, 120, 'GaBi Database - Heating element manufacturing', 'electrical'),
  ('Circuit Board (PCB) - Small', 'FR4 printed circuit board, 100cm² area', 'per unit', 0.5, 8, 15, 'Ecoinvent 3.10 - PCB production', 'electronics'),
  ('Circuit Board (PCB) - Medium', 'FR4 printed circuit board, 400cm² area', 'per unit', 2.0, 32, 60, 'Ecoinvent 3.10 - PCB production', 'electronics'),
  ('LED Module', 'Standard LED light module with driver', 'per unit', 1.2, 18, 25, 'IDEMAT 2026 - LED production', 'electronics'),
  ('Li-ion Battery Cell (18650)', 'Standard cylindrical lithium-ion battery cell', 'per unit', 4.5, 85, 180, 'Ecoinvent 3.10 - Battery cell production', 'electrical'),
  ('Power Supply Unit (100W)', 'AC-DC switching power supply', 'per unit', 3.8, 55, 80, 'GaBi Database - PSU manufacturing', 'electrical'),
  ('Display Module (5 inch)', 'LCD display with touch panel', 'per unit', 6.2, 95, 140, 'Ecoinvent 3.10 - Display production', 'electronics'),
  ('Brushless DC Motor (100W)', 'BLDC motor for precision applications', 'per unit', 8.5, 105, 160, 'IDEMAT 2026 - Motor production', 'electrical'),
  ('Transformer (50VA)', 'Small power transformer', 'per unit', 2.8, 42, 55, 'Ecoinvent 3.10 - Transformer production', 'electrical');