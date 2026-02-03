-- Make the project-images bucket private
UPDATE storage.buckets SET public = false WHERE id = 'project-images';

-- Drop existing permissive storage policies
DROP POLICY IF EXISTS "Anyone can view project images" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can upload project images" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can update project images" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can delete project images" ON storage.objects;

-- Create user-scoped policy for viewing project images
CREATE POLICY "Users can view their project images"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'project-images' AND
    (storage.foldername(name))[1]::uuid IN (
      SELECT id FROM public.projects WHERE user_id = auth.uid()
    )
  );

-- Create user-scoped policy for uploading project images
CREATE POLICY "Users can upload to their project folders"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'project-images' AND
    (storage.foldername(name))[1]::uuid IN (
      SELECT id FROM public.projects WHERE user_id = auth.uid()
    )
  );

-- Create user-scoped policy for updating project images
CREATE POLICY "Users can update their project images"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'project-images' AND
    (storage.foldername(name))[1]::uuid IN (
      SELECT id FROM public.projects WHERE user_id = auth.uid()
    )
  );

-- Create user-scoped policy for deleting project images
CREATE POLICY "Users can delete their project images"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'project-images' AND
    (storage.foldername(name))[1]::uuid IN (
      SELECT id FROM public.projects WHERE user_id = auth.uid()
    )
  );