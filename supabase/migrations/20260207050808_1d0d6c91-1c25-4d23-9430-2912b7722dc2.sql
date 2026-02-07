-- Add edit_count column to profiles table to track free user edits
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS edit_count integer NOT NULL DEFAULT 0;

-- Create a function to increment edit count for free users
CREATE OR REPLACE FUNCTION public.increment_edit_count()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  user_plan TEXT;
  current_count INT;
BEGIN
  -- Get the project owner's user_id
  -- For project_materials and project_subassemblies, we need to join to projects table
  
  -- Get the user's subscription plan
  SELECT p.subscription_plan, p.edit_count INTO user_plan, current_count
  FROM public.profiles p
  JOIN public.projects proj ON proj.user_id = p.user_id
  WHERE proj.id = NEW.project_id;
  
  -- Only increment for free users
  IF user_plan = 'free' THEN
    UPDATE public.profiles 
    SET edit_count = edit_count + 1
    WHERE user_id = (SELECT user_id FROM public.projects WHERE id = NEW.project_id);
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create trigger for project_materials inserts/updates
DROP TRIGGER IF EXISTS increment_edit_on_material_change ON public.project_materials;
CREATE TRIGGER increment_edit_on_material_change
AFTER INSERT OR UPDATE ON public.project_materials
FOR EACH ROW
EXECUTE FUNCTION public.increment_edit_count();

-- Create trigger for project_subassemblies inserts/updates
DROP TRIGGER IF EXISTS increment_edit_on_subassembly_change ON public.project_subassemblies;
CREATE TRIGGER increment_edit_on_subassembly_change
AFTER INSERT OR UPDATE ON public.project_subassemblies
FOR EACH ROW
EXECUTE FUNCTION public.increment_edit_count();

-- Create a function to check if user has exceeded edit limit
CREATE OR REPLACE FUNCTION public.check_edit_limit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  user_plan TEXT;
  current_count INT;
  project_owner_id UUID;
BEGIN
  -- Get the project owner's user_id
  SELECT user_id INTO project_owner_id FROM public.projects WHERE id = NEW.project_id;
  
  -- Get the user's subscription plan and edit count
  SELECT subscription_plan, edit_count INTO user_plan, current_count
  FROM public.profiles
  WHERE user_id = project_owner_id;
  
  -- Free users are limited to 10 edits
  IF user_plan = 'free' AND current_count >= 10 THEN
    RAISE EXCEPTION 'Free plan edit limit reached (10 edits). Please upgrade to continue editing your project.';
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create trigger to check edit limit before insert/update on project_materials
DROP TRIGGER IF EXISTS check_edit_limit_materials ON public.project_materials;
CREATE TRIGGER check_edit_limit_materials
BEFORE INSERT OR UPDATE ON public.project_materials
FOR EACH ROW
EXECUTE FUNCTION public.check_edit_limit();

-- Create trigger to check edit limit before insert/update on project_subassemblies
DROP TRIGGER IF EXISTS check_edit_limit_subassemblies ON public.project_subassemblies;
CREATE TRIGGER check_edit_limit_subassemblies
BEFORE INSERT OR UPDATE ON public.project_subassemblies
FOR EACH ROW
EXECUTE FUNCTION public.check_edit_limit();

-- Create a secure function to get edit count (similar to subscription plan function)
CREATE OR REPLACE FUNCTION public.get_profile_edit_count(p_user_id uuid)
RETURNS integer
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT CASE
    WHEN auth.uid() IS NULL OR auth.uid() != p_user_id THEN NULL
    ELSE edit_count
  END
  FROM public.profiles 
  WHERE user_id = p_user_id
$$;