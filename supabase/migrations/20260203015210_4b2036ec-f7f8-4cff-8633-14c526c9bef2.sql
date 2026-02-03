-- Ensure RLS is enabled on profiles table
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Force RLS to apply to table owner as well (prevents bypass)
ALTER TABLE public.profiles FORCE ROW LEVEL SECURITY;