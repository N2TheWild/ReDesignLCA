-- Add transportation data columns to projects table (for both legacy and proposed products)
-- Store the input parameters as JSONB for flexibility
ALTER TABLE public.projects
ADD COLUMN legacy_transportation jsonb DEFAULT NULL,
ADD COLUMN proposed_transportation jsonb DEFAULT NULL;

-- Add comments for clarity
COMMENT ON COLUMN public.projects.legacy_transportation IS 'Transportation configuration for legacy design: {modeId, weight, weightUnit, distance, distanceUnit, loadFactor}';
COMMENT ON COLUMN public.projects.proposed_transportation IS 'Transportation configuration for proposed design: {modeId, weight, weightUnit, distance, distanceUnit, loadFactor}';