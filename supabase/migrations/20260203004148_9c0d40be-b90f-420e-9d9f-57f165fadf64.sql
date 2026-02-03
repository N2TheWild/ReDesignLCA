-- Drop the overly permissive UPDATE policy
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;

-- Create a security definer function to get current profile values
-- This avoids recursive RLS issues when checking current values
CREATE OR REPLACE FUNCTION public.get_profile_subscription_plan(p_user_id uuid)
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT subscription_plan 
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
  SELECT subscription_end 
  FROM public.profiles 
  WHERE user_id = p_user_id
$$;

-- Create a restricted UPDATE policy that prevents subscription field tampering
-- Users can update their profile but NOT subscription_plan or subscription_end
CREATE POLICY "Users can update profile except subscription fields"
ON public.profiles
FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (
  auth.uid() = user_id AND
  -- Prevent changing subscription_plan - must match current value
  subscription_plan IS NOT DISTINCT FROM public.get_profile_subscription_plan(user_id) AND
  -- Prevent changing subscription_end - must match current value
  subscription_end IS NOT DISTINCT FROM public.get_profile_subscription_end(user_id)
);