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
    <Card className="group hover:shadow-md transition-all duration-200 cursor-pointer border-border hover:border-primary/30 overflow-hidden">
      {/* Legacy Image Preview */}
      {project.legacy_image_url ? (
        <div 
          className="h-32 bg-muted/20 overflow-hidden"
          onClick={() => onSelect(project.id)}
        >
          <img
            src={project.legacy_image_url}
            alt={`${project.name} design`}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </div>
      ) : (
        <div 
          className="h-32 bg-muted/20 flex items-center justify-center"
          onClick={() => onSelect(project.id)}
        >
          <div className="text-center">
            <ImageIcon className="h-8 w-8 text-muted-foreground/30 mx-auto mb-1" />
            <span className="text-xs text-muted-foreground/50">No design image</span>
          </div>
        </div>
      )}
      
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-primary/10 p-2">
              <Folder className="h-5 w-5 text-primary" strokeWidth={1.5} />
            </div>
            <div>
              <CardTitle className="text-base font-medium">{project.name}</CardTitle>
              <CardDescription className="text-xs mt-0.5">
                Updated {formatDistanceToNow(new Date(project.updated_at), { addSuffix: true })}
              </CardDescription>
            </div>
          </div>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8"
                onClick={(e) => e.stopPropagation()}
              >
                <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent onClick={(e) => e.stopPropagation()}>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Project</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete "{project.name}"? This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDelete}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </CardHeader>
      <CardContent onClick={() => onSelect(project.id)}>
        {project.description && (
          <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
            {project.description}
          </p>
        )}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Calendar className="h-3 w-3" />
            <span>{format(new Date(project.created_at), 'MMM d, yyyy')}</span>
          </div>
          <Button variant="ghost" size="sm" className="text-primary">
            Open <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
