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

  return (
    <div className="group bg-card border border-foreground/30 overflow-hidden transition-all hover:border-foreground">
      {/* Image Preview */}
      {project.legacy_image_url ? (
        <div 
          className="h-32 border-b border-foreground/20 overflow-hidden cursor-pointer"
          onClick={() => onSelect(project.id)}
        >
          <img
            src={project.legacy_image_url}
            alt={`${project.name} design`}
            className="w-full h-full object-cover"
          />
        </div>
      ) : (
        <div 
          className="h-32 bg-secondary/30 border-b border-foreground/20 flex items-center justify-center cursor-pointer"
          onClick={() => onSelect(project.id)}
        >
          <div className="text-center">
            <ImageIcon className="h-6 w-6 text-muted-foreground/40 mx-auto mb-1" />
            <span className="text-xs text-muted-foreground/50">No image</span>
          </div>
        </div>
      )}
      
      {/* Content */}
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <div onClick={() => onSelect(project.id)} className="cursor-pointer flex-1">
            <h3 className="font-bold text-base">{project.name}</h3>
          </div>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8 hover:bg-destructive hover:text-destructive-foreground"
                onClick={(e) => e.stopPropagation()}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="border border-foreground" onClick={(e) => e.stopPropagation()}>
              <AlertDialogHeader>
                <AlertDialogTitle className="font-bold">Delete Project</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete "{project.name}"? This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="border border-foreground/30">Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDelete}
                  className="bg-destructive text-destructive-foreground"
                >
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
        
        {project.description && (
          <p className="text-xs text-muted-foreground line-clamp-2 mb-3" onClick={() => onSelect(project.id)}>
            {project.description}
          </p>
        )}
        
        <div className="flex items-center justify-between pt-3 border-t border-foreground/10" onClick={() => onSelect(project.id)}>
          <span className="text-xs text-muted-foreground">
            {format(new Date(project.created_at), 'MMM d, yyyy')}
          </span>
          <ArrowUpRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
        </div>
      </div>
    </div>
  );
};
