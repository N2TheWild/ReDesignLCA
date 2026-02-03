import { Loader2, ImageIcon } from 'lucide-react';
import { useSignedImageUrl, extractFilePath } from '@/hooks/useSignedImageUrl';

interface SignedImageProps {
  filePath: string | null;
  alt: string;
  className?: string;
  fallbackClassName?: string;
}

/**
 * Component that displays an image from private storage using signed URLs.
 * Handles loading state and fallback for missing images.
 */
export const SignedImage = ({ 
  filePath, 
  alt, 
  className = "w-full h-44 object-contain bg-background",
  fallbackClassName = "h-44"
}: SignedImageProps) => {
  const extractedPath = extractFilePath(filePath);
  const { signedUrl, isLoading, error } = useSignedImageUrl(extractedPath);

  if (!filePath) {
    return (
      <div className={`border border-dashed border-border/50 bg-muted/10 flex items-center justify-center ${fallbackClassName}`}>
        <div className="text-center">
          <ImageIcon className="h-10 w-10 text-muted-foreground/30 mx-auto mb-2" />
          <span className="text-sm text-muted-foreground/50">No image uploaded</span>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className={`bg-muted/20 flex items-center justify-center ${fallbackClassName}`}>
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error || !signedUrl) {
    return (
      <div className={`border border-dashed border-destructive/30 bg-destructive/5 flex items-center justify-center ${fallbackClassName}`}>
        <div className="text-center">
          <ImageIcon className="h-10 w-10 text-destructive/30 mx-auto mb-2" />
          <span className="text-sm text-destructive/50">Failed to load image</span>
        </div>
      </div>
    );
  }

  return (
    <img
      src={signedUrl}
      alt={alt}
      className={className}
    />
  );
};
