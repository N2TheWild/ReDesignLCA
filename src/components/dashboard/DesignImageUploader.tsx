import { useState, useRef } from 'react';
import { X, Image as ImageIcon, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useSignedImageUrl, extractFilePath } from '@/hooks/useSignedImageUrl';

interface DesignImageUploaderProps {
  projectId: string;
  tabType: 'legacy' | 'proposed';
  currentImageUrl: string | null;
  onImageUpdate: (url: string | null) => void;
  compact?: boolean;
}

export const DesignImageUploader = ({
  projectId,
  tabType,
  currentImageUrl,
  onImageUpdate,
  compact = false,
}: DesignImageUploaderProps) => {
  const [isUploading, setIsUploading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Extract file path and generate signed URL for display
  const filePath = extractFilePath(currentImageUrl);
  const { signedUrl, isLoading: isLoadingUrl } = useSignedImageUrl(filePath);

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be less than 5MB');
      return;
    }

    setIsUploading(true);

    try {
      // Generate unique filename
      const fileExt = file.name.split('.').pop();
      const fileName = `${projectId}/${tabType}-${Date.now()}.${fileExt}`;

      // Upload to storage
      const { error: uploadError } = await supabase.storage
        .from('project-images')
        .upload(fileName, file, { upsert: true });

      if (uploadError) throw uploadError;

      // Store the file PATH (not URL) in the database
      // Signed URLs will be generated on-demand when displaying
      const updateField = tabType === 'legacy' ? 'legacy_image_url' : 'proposed_image_url';
      const { error: updateError } = await supabase
        .from('projects')
        .update({ [updateField]: fileName })
        .eq('id', projectId);

      if (updateError) throw updateError;

      onImageUpdate(fileName);
      toast.success('Image uploaded successfully');
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Failed to upload image');
    } finally {
      setIsUploading(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemoveImage = async () => {
    if (!filePath) return;

    setIsDeleting(true);

    try {
      // Remove file from storage
      await supabase.storage.from('project-images').remove([filePath]);

      // Update project to remove image path
      const updateField = tabType === 'legacy' ? 'legacy_image_url' : 'proposed_image_url';
      const { error: updateError } = await supabase
        .from('projects')
        .update({ [updateField]: null })
        .eq('id', projectId);

      if (updateError) throw updateError;

      onImageUpdate(null);
      toast.success('Image removed');
    } catch (error) {
      console.error('Delete error:', error);
      toast.error('Failed to remove image');
    } finally {
      setIsDeleting(false);
    }
  };

  if (compact) {
    return (
      <div className="space-y-2">
        {currentImageUrl ? (
          <div className="relative group aspect-square overflow-hidden border border-border bg-muted/20 rounded-xl">
            {isLoadingUrl ? (
              <div className="w-full h-full flex items-center justify-center bg-background">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : signedUrl ? (
              <img
                src={signedUrl}
                alt={`${tabType} design`}
                className="w-full h-full object-cover bg-background"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-background">
                <span className="text-xs text-muted-foreground">Failed to load</span>
              </div>
            )}
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <Button
                variant="destructive"
                size="sm"
                onClick={handleRemoveImage}
                disabled={isDeleting}
                className="h-8 text-xs"
              >
                {isDeleting ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <X className="h-3 w-3" />
                )}
              </Button>
            </div>
          </div>
        ) : (
          <label
            className={`
              flex flex-col items-center justify-center aspect-square 
              border-2 border-dashed border-border rounded-xl
              bg-muted/10 hover:bg-muted/20 transition-colors cursor-pointer
              ${isUploading ? 'pointer-events-none opacity-50' : ''}
            `}
          >
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              accept="image/*"
              onChange={handleFileSelect}
              disabled={isUploading}
            />
            {isUploading ? (
              <Loader2 className="h-6 w-6 text-muted-foreground animate-spin" />
            ) : (
              <>
                <ImageIcon className="h-8 w-8 text-muted-foreground mb-2" />
                <span className="text-xs text-muted-foreground text-center px-2">
                  Add Image
                </span>
              </>
            )}
          </label>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
        Design Reference
      </p>
      
      {currentImageUrl ? (
        <div className="relative group overflow-hidden border border-border bg-muted/20">
          {isLoadingUrl ? (
            <div className="w-full h-48 flex items-center justify-center bg-background">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : signedUrl ? (
            <img
              src={signedUrl}
              alt={`${tabType} design`}
              className="w-full h-48 object-contain bg-background"
            />
          ) : (
            <div className="w-full h-48 flex items-center justify-center bg-background">
              <span className="text-sm text-muted-foreground">Failed to load image</span>
            </div>
          )}
          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <Button
              variant="destructive"
              size="sm"
              onClick={handleRemoveImage}
              disabled={isDeleting}
            >
              {isDeleting ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <X className="h-4 w-4 mr-2" />
              )}
              Remove
            </Button>
          </div>
        </div>
      ) : (
        <label
          className={`
            flex flex-col items-center justify-center w-full h-32 
            border-2 border-dashed border-border 
            bg-muted/10 hover:bg-muted/20 transition-colors cursor-pointer
            ${isUploading ? 'pointer-events-none opacity-50' : ''}
          `}
        >
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            accept="image/*"
            onChange={handleFileSelect}
            disabled={isUploading}
          />
          {isUploading ? (
            <>
              <Loader2 className="h-8 w-8 text-muted-foreground animate-spin mb-2" />
              <span className="text-sm text-muted-foreground">Uploading...</span>
            </>
          ) : (
            <>
              <div className="bg-muted p-3 mb-2">
                <ImageIcon className="h-6 w-6 text-muted-foreground" />
              </div>
              <span className="text-sm text-muted-foreground">
                Click to upload design image
              </span>
              <span className="text-xs text-muted-foreground/70 mt-1">
                PNG, JPG up to 5MB
              </span>
            </>
          )}
        </label>
      )}
    </div>
  );
};
