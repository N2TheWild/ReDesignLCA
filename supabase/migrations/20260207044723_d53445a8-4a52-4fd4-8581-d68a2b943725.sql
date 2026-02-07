-- Fix subassemblies RLS policy to require explicit authentication check
-- Drop the existing overly permissive policy
DROP POLICY IF EXISTS "Subassemblies are viewable by authenticated users" ON public.subassemblies;

-- Create a new policy with explicit auth check
CREATE POLICY "Subassemblies are viewable by authenticated users"
ON public.subassemblies
FOR SELECT
TO authenticated
USING (auth.uid() IS NOT NULL);