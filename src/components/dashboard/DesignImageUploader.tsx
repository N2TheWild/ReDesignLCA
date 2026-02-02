import { useState, useRef } from 'react';
import { Upload, X, Image as ImageIcon, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface DesignImageUploaderProps {
  projectId: string;
  tabType: 'legacy' | 'proposed';
  currentImageUrl: string | null;
  onImageUpdate: (url: string | null) => void;
}

export const DesignImageUploader = ({
  projectId,
  tabType,
  currentImageUrl,
  onImageUpdate,
}: DesignImageUploaderProps) => {
  const [isUploading, setIsUploading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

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

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('project-images')
        .getPublicUrl(fileName);

      // Update project with image URL
      const updateField = tabType === 'legacy' ? 'legacy_image_url' : 'proposed_image_url';
      const { error: updateError } = await supabase
        .from('projects')
        .update({ [updateField]: publicUrl })
        .eq('id', projectId);

      if (updateError) throw updateError;

      onImageUpdate(publicUrl);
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
    if (!currentImageUrl) return;

    setIsDeleting(true);

    try {
      // Extract file path from URL
      const urlParts = currentImageUrl.split('/project-images/');
      if (urlParts.length > 1) {
        const filePath = decodeURIComponent(urlParts[1]);
        await supabase.storage.from('project-images').remove([filePath]);
      }

      // Update project to remove image URL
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

  return (
    <div className="space-y-3">
      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
        Design Reference
      </p>
      
      {currentImageUrl ? (
        <div className="relative group rounded-lg overflow-hidden border border-border bg-muted/20">
          <img
            src={currentImageUrl}
            alt={`${tabType} design`}
            className="w-full h-48 object-contain bg-background"
          />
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
            border-2 border-dashed border-border rounded-lg 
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
              <div className="rounded-full bg-muted p-3 mb-2">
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
