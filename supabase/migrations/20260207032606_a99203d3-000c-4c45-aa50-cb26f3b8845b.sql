-- Fix SECURITY DEFINER functions to include authorization checks
-- This prevents users from querying other users' subscription data directly

CREATE OR REPLACE FUNCTION public.get_profile_subscription_plan(p_user_id uuid)
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT CASE
    WHEN auth.uid() IS NULL OR auth.uid() != p_user_id THEN NULL
    ELSE subscription_plan
  END
  FROM public.profiles 
  WHERE user_id = p_user_id
$$;

CREATE OR REPLACE FUNCTION public.get_profile_subscription_end(p_user_id uuid)
RETURNS timestamp with time zone
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT CASE
    WHEN auth.uid() IS NULL OR auth.uid() != p_user_id THEN NULL
    ELSE subscription_end
  END
  FROM public.profiles 
  WHERE user_id = p_user_id
$$;