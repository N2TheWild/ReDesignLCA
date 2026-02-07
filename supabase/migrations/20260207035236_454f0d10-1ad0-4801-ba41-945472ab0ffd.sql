-- Ensure RLS is enabled and FORCE is applied to prevent any bypass
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles FORCE ROW LEVEL SECURITY;

-- Drop existing policies and recreate them as RESTRICTIVE to ensure proper security
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update profile except subscription fields" ON public.profiles;
DROP POLICY IF EXISTS "Users can delete their own profile" ON public.profiles;

-- Recreate SELECT policy - only authenticated users can view their own profile
CREATE POLICY "Users can view their own profile"
ON public.profiles
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Recreate INSERT policy - only authenticated users can insert their own profile
CREATE POLICY "Users can insert their own profile"
ON public.profiles
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Recreate UPDATE policy - users can update their own profile but not subscription fields
CREATE POLICY "Users can update profile except subscription fields"
ON public.profiles
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (
  auth.uid() = user_id 
  AND (NOT (subscription_plan IS DISTINCT FROM get_profile_subscription_plan(user_id))) 
  AND (NOT (subscription_end IS DISTINCT FROM get_profile_subscription_end(user_id)))
);

-- Recreate DELETE policy - only authenticated users can delete their own profile
CREATE POLICY "Users can delete their own profile"
ON public.profiles
FOR DELETE
TO authenticated
USING (auth.uid() = user_id);