import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

/**
 * Hook to generate signed URLs for private storage bucket images.
 * Takes a file path (stored in DB) and returns a signed URL for display.
 * URLs are refreshed before expiration.
 */
export const useSignedImageUrl = (filePath: string | null) => {
  const [signedUrl, setSignedUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!filePath) {
      setSignedUrl(null);
      return;
    }

    let mounted = true;
    let refreshTimeout: NodeJS.Timeout;

    const generateSignedUrl = async () => {
      setIsLoading(true);
      setError(null);

      try {
        // Generate signed URL valid for 1 hour
        const { data, error: signError } = await supabase.storage
          .from('project-images')
          .createSignedUrl(filePath, 3600); // 1 hour expiration

        if (signError) throw signError;

        if (mounted && data?.signedUrl) {
          setSignedUrl(data.signedUrl);
          
          // Refresh URL 5 minutes before expiration
          refreshTimeout = setTimeout(() => {
            if (mounted) generateSignedUrl();
          }, 55 * 60 * 1000); // 55 minutes
        }
      } catch (err) {
        console.error('Error generating signed URL:', err);
        if (mounted) {
          setError('Failed to load image');
          setSignedUrl(null);
        }
      } finally {
        if (mounted) setIsLoading(false);
      }
    };

    generateSignedUrl();

    return () => {
      mounted = false;
      if (refreshTimeout) clearTimeout(refreshTimeout);
    };
  }, [filePath]);

  return { signedUrl, isLoading, error };
};

/**
 * Utility to extract file path from stored image URL or path.
 * Handles both legacy full URLs and new path-only storage.
 */
export const extractFilePath = (storedValue: string | null): string | null => {
  if (!storedValue) return null;
  
  // If it's already just a path (new format), return as-is
  if (!storedValue.startsWith('http')) {
    return storedValue;
  }
  
  // Extract path from legacy full URL
  const match = storedValue.match(/\/project-images\/(.+)$/);
  if (match) {
    return decodeURIComponent(match[1]);
  }
  
  return null;
};
