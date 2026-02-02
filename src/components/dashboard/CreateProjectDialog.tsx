import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useCreateProject, useProjects } from '@/hooks/useProjects';
import { useUserStore } from '@/stores/userStore';
import { PremiumUpgradeModal } from './PremiumUpgradeModal';
import { toast } from 'sonner';

interface CreateProjectDialogProps {
  trigger?: React.ReactNode;
  onProjectCreated?: (projectId: string) => void;
}

export const CreateProjectDialog = ({ trigger, onProjectCreated }: CreateProjectDialogProps) => {
  const [open, setOpen] = useState(false);
  const [premiumModalOpen, setPremiumModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  
  const createProject = useCreateProject();
  const { data: projects = [] } = useProjects();
  const isPremium = useUserStore((state) => state.isPremium());

  const handleTriggerClick = () => {
    if (!isPremium && projects.length >= 1) {
      setPremiumModalOpen(true);
    } else {
      setOpen(true);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim()) {
      toast.error('Please enter a project name');
      return;
    }

    try {
      const newProject = await createProject.mutateAsync({
        name: name.trim(),
        description: description.trim() || undefined,
      });
      
      toast.success('Project created successfully');
      setOpen(false);
      setName('');
      setDescription('');
      
      // Navigate to the new project
      if (onProjectCreated && newProject?.id) {
        onProjectCreated(newProject.id);
      }
    } catch (error) {
      toast.error('Failed to create project');
    }
  };

  const defaultTrigger = (
    <Button className="gradient-sage text-primary-foreground">
      <Plus className="h-4 w-4 mr-2" />
      New Project
    </Button>
  );

  return (
    <>
      <div onClick={handleTriggerClick}>
        {trigger || defaultTrigger}
      </div>
      
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <form onSubmit={handleSubmit}>
            <DialogHeader>
              <DialogTitle>Create New Project</DialogTitle>
              <DialogDescription>
                Start a new LCA validation project to compare legacy and proposed material choices.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="name">Project Name</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Smartphone Enclosure Redesign"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="description">Description (optional)</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Brief description of the project goals..."
                  rows={3}
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={createProject.isPending}>
                {createProject.isPending ? 'Creating...' : 'Create Project'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <PremiumUpgradeModal 
        open={premiumModalOpen} 
        onOpenChange={setPremiumModalOpen} 
      />
    </>
  );
};
