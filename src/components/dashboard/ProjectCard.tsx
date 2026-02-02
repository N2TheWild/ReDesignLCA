import { formatDistanceToNow, format } from 'date-fns';
import { Folder, ChevronRight, Trash2, ImageIcon, Calendar } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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
      toast.error('Failed to delete project');
    }
  };

  return (
    <div className="group bento-box overflow-hidden cursor-pointer hover:glow-sage">
      {/* Legacy Image Preview */}
      {project.legacy_image_url ? (
        <div 
          className="h-36 rounded-2xl overflow-hidden mb-4 -mx-2 -mt-2"
          onClick={() => onSelect(project.id)}
        >
          <img
            src={project.legacy_image_url}
            alt={`${project.name} design`}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </div>
      ) : (
        <div 
          className="h-36 rounded-2xl bg-muted/30 flex items-center justify-center mb-4 -mx-2 -mt-2"
          onClick={() => onSelect(project.id)}
        >
          <div className="text-center">
            <ImageIcon className="h-10 w-10 text-muted-foreground/30 mx-auto mb-2" />
            <span className="text-sm text-muted-foreground/50">No design image</span>
          </div>
        </div>
      )}
      
      {/* Content */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3" onClick={() => onSelect(project.id)}>
          <div className="rounded-xl bg-primary/20 p-2.5">
            <Folder className="h-5 w-5 text-primary" strokeWidth={1.5} />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-foreground">{project.name}</h3>
            <p className="text-sm text-muted-foreground">
              Updated {formatDistanceToNow(new Date(project.updated_at), { addSuffix: true })}
            </p>
          </div>
        </div>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="opacity-0 group-hover:opacity-100 transition-opacity h-9 w-9 rounded-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent className="rounded-3xl" onClick={(e) => e.stopPropagation()}>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Project</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete "{project.name}"? This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDelete}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90 rounded-xl"
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
      
      {project.description && (
        <p className="text-sm text-muted-foreground line-clamp-2 mt-3" onClick={() => onSelect(project.id)}>
          {project.description}
        </p>
      )}
      
      <div className="flex items-center justify-between mt-4 pt-4 border-t border-border/50" onClick={() => onSelect(project.id)}>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Calendar className="h-3.5 w-3.5" />
          {format(new Date(project.created_at), 'MMM d, yyyy')}
        </div>
        <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
      </div>
    </div>
  );
};
