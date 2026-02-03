import { formatDistanceToNow, format } from 'date-fns';
import { ChevronRight, Trash2, ImageIcon, ArrowUpRight } from 'lucide-react';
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
  const projectCode = project.id.substring(0, 8).toUpperCase();

  const handleDelete = async () => {
    try {
      await deleteProject.mutateAsync(project.id);
      toast.success('PROJECT_DELETED');
    } catch (error) {
      toast.error('DELETE_FAILED');
    }
  };

  return (
    <div className="group bg-card border-2 border-foreground overflow-hidden transition-all duration-150 hover:shadow-brutal hover:-translate-x-1 hover:-translate-y-1">
      {/* Image Preview */}
      {project.legacy_image_url ? (
        <div 
          className="h-32 border-b-2 border-foreground overflow-hidden cursor-pointer"
          onClick={() => onSelect(project.id)}
        >
          <img
            src={project.legacy_image_url}
            alt={`${project.name} design`}
            className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-300"
          />
        </div>
      ) : (
        <div 
          className="h-32 bg-secondary/50 border-b-2 border-foreground flex items-center justify-center cursor-pointer"
          onClick={() => onSelect(project.id)}
        >
          <div className="text-center">
            <ImageIcon className="h-8 w-8 text-muted-foreground/40 mx-auto mb-1" strokeWidth={2} />
            <span className="text-xs text-muted-foreground/50 font-bold">NO_IMAGE</span>
          </div>
        </div>
      )}
      
      {/* Content */}
      <div className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div onClick={() => onSelect(project.id)} className="cursor-pointer flex-1">
            <span className="code-label block mb-1">PROJECT_ID: {projectCode}</span>
            <h3 className="text-lg font-extrabold uppercase tracking-tight">{project.name.replace(/ /g, '_')}</h3>
          </div>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8 hover:bg-destructive hover:text-destructive-foreground"
                onClick={(e) => e.stopPropagation()}
              >
                <Trash2 className="h-4 w-4" strokeWidth={3} />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="border-2 border-foreground rounded-none" onClick={(e) => e.stopPropagation()}>
              <AlertDialogHeader>
                <AlertDialogTitle className="font-extrabold uppercase">DELETE_PROJECT</AlertDialogTitle>
                <AlertDialogDescription className="font-medium">
                  CONFIRM DELETION OF "{project.name.toUpperCase()}"? THIS ACTION IS IRREVERSIBLE.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="border-2 border-foreground rounded-none font-bold uppercase">CANCEL</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDelete}
                  className="bg-destructive text-destructive-foreground rounded-none font-bold uppercase"
                >
                  DELETE
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
        
        {project.description && (
          <p className="text-xs text-muted-foreground font-medium line-clamp-2 mb-3 uppercase" onClick={() => onSelect(project.id)}>
            {project.description}
          </p>
        )}
        
        <div className="flex items-center justify-between pt-3 border-t border-dashed border-foreground/50" onClick={() => onSelect(project.id)}>
          <span className="code-label">
            {format(new Date(project.created_at), 'yyyy.MM.dd')}
          </span>
          <ArrowUpRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" strokeWidth={3} />
        </div>
      </div>
    </div>
  );
};
