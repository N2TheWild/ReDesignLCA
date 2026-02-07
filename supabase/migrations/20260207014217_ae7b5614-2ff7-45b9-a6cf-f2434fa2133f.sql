-- Add Use Phase and End-of-Life fields to projects table for both legacy and proposed

-- Legacy Use Phase
ALTER TABLE public.projects
ADD COLUMN legacy_use_phase jsonb DEFAULT NULL;

-- Proposed Use Phase
ALTER TABLE public.projects
ADD COLUMN proposed_use_phase jsonb DEFAULT NULL;

-- Legacy End of Life
ALTER TABLE public.projects
ADD COLUMN legacy_end_of_life jsonb DEFAULT NULL;

-- Proposed End of Life
ALTER TABLE public.projects
ADD COLUMN proposed_end_of_life jsonb DEFAULT NULL;

-- Comments for documentation
COMMENT ON COLUMN public.projects.legacy_use_phase IS 'Use phase data: {powerWatts, hoursPerDay, gridIntensityId}';
COMMENT ON COLUMN public.projects.proposed_use_phase IS 'Use phase data: {powerWatts, hoursPerDay, gridIntensityId}';
COMMENT ON COLUMN public.projects.legacy_end_of_life IS 'End of life percentages: {landfillPercent, incinerationPercent, recycledPercent}';
COMMENT ON COLUMN public.projects.proposed_end_of_life IS 'End of life percentages: {landfillPercent, incinerationPercent, recycledPercent}';