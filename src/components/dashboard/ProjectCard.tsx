import { format } from 'date-fns';
import { Trash2, ImageIcon, ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Project, useDeleteProject } from '@/hooks/useProjects';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

interface ProjectCardProps {
  project: Project;
  onSelect: (id: string) => void;
}

export const ProjectCard = ({ project, onSelect }: ProjectCardProps) => {
  const deleteProject = useDeleteProject();

  const handleDelete = async () => {
    try {
      await deleteProject.mutateAsync(project.id);
      toast.success('Project deleted');
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  // Generate a pseudo serial number from project ID
  const serialNumber = project.id.slice(0, 8).toUpperCase();
  
  return (
    <div className="group bg-card border-2 border-foreground overflow-hidden transition-all hover:border-primary relative">
      {/* Corner Metadata */}
      <span className="absolute top-2 left-2 z-10 code-label bg-card/90 px-1">#{serialNumber}</span>
      
      {/* Image Preview */}
      {project.legacy_image_url ? (
        <div 
          className="h-32 border-b-2 border-foreground overflow-hidden cursor-pointer"
          onClick={() => onSelect(project.id)}
        >
          <img
            src={project.legacy_image_url}
            alt={`${project.name} design`}
            className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all"
          />
        </div>
      ) : (
        <div 
          className="h-32 bg-muted border-b-2 border-foreground flex items-center justify-center cursor-pointer"
          onClick={() => onSelect(project.id)}
        >
          <div className="text-center">
            <ImageIcon className="h-6 w-6 text-muted-foreground mx-auto mb-1" strokeWidth={2} />
            <span className="text-[10px] text-muted-foreground uppercase tracking-widest">No image</span>
          </div>
        </div>
      )}
      
      {/* Content */}
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <div onClick={() => onSelect(project.id)} className="cursor-pointer flex-1">
            <h3 className="font-bold text-sm uppercase tracking-wide">{project.name}</h3>
          </div>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8 hover:bg-destructive hover:text-destructive-foreground"
                onClick={(e) => e.stopPropagation()}
              >
                <Trash2 className="h-4 w-4" strokeWidth={2} />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="border-2 border-foreground" onClick={(e) => e.stopPropagation()}>
              <AlertDialogHeader>
                <AlertDialogTitle className="font-bold uppercase tracking-wide">Delete Project</AlertDialogTitle>
                <AlertDialogDescription className="text-sm">
                  Are you sure you want to delete "{project.name}"? This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="border-2 border-foreground uppercase tracking-wide text-xs font-bold">Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDelete}
                  className="bg-destructive text-destructive-foreground uppercase tracking-wide text-xs font-bold"
                >
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
        
        {project.description && (
          <p className="text-[11px] text-muted-foreground line-clamp-2 mb-3 uppercase tracking-wide" onClick={() => onSelect(project.id)}>
            {project.description}
          </p>
        )}
        
        <div className="divider-dashed my-3" />
        
        <div className="flex items-center justify-between" onClick={() => onSelect(project.id)}>
          <span className="code-label">
            {format(new Date(project.created_at), 'dd.MM.yyyy')}
          </span>
          <span className="arrow-right text-muted-foreground group-hover:text-primary transition-colors" />
        </div>
      </div>
    </div>
  );
};
