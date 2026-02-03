-- Create a function to check project limits based on subscription plan
CREATE OR REPLACE FUNCTION public.check_project_limit()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  project_count INT;
  user_plan TEXT;
BEGIN
  -- Get the user's subscription plan
  SELECT subscription_plan INTO user_plan 
  FROM public.profiles 
  WHERE user_id = NEW.user_id;
  
  -- Default to 'free' if no profile found
  IF user_plan IS NULL THEN
    user_plan := 'free';
  END IF;
  
  -- Free plan is limited to 1 project
  IF user_plan = 'free' THEN
    SELECT COUNT(*) INTO project_count 
    FROM public.projects 
    WHERE user_id = NEW.user_id;
    
    IF project_count >= 1 THEN
      RAISE EXCEPTION 'Free plan is limited to 1 project. Please upgrade to create more projects.';
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create trigger to enforce project limits on insert
DROP TRIGGER IF EXISTS enforce_project_limit ON public.projects;
CREATE TRIGGER enforce_project_limit
  BEFORE INSERT ON public.projects
  FOR EACH ROW
  EXECUTE FUNCTION public.check_project_limit();