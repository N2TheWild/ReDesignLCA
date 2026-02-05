-- Add life expectancy columns to projects table (for both legacy and proposed products)
ALTER TABLE public.projects
ADD COLUMN legacy_life_expectancy integer DEFAULT NULL,
ADD COLUMN proposed_life_expectancy integer DEFAULT NULL;

-- Add comment for clarity
COMMENT ON COLUMN public.projects.legacy_life_expectancy IS 'Expected product lifespan in years for the legacy design';
COMMENT ON COLUMN public.projects.proposed_life_expectancy IS 'Expected product lifespan in years for the proposed redesign';