import { useState } from 'react';
import { Plus, ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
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
      toast.error('PROJECT_NAME_REQUIRED');
      return;
    }

    try {
      const newProject = await createProject.mutateAsync({
        name: name.trim(),
        description: description.trim() || undefined,
      });
      
      toast.success('PROJECT_CREATED');
      setOpen(false);
      setName('');
      setDescription('');
      
      if (onProjectCreated && newProject?.id) {
        onProjectCreated(newProject.id);
      }
    } catch (error) {
      toast.error('CREATE_FAILED');
    }
  };

  const defaultTrigger = (
    <Button className="btn-industrial-orange gap-2">
      <Plus className="h-5 w-5" strokeWidth={3} />
      NEW_PROJECT
      <ArrowUpRight className="h-5 w-5" strokeWidth={3} />
    </Button>
  );

  return (
    <>
      <div onClick={handleTriggerClick} className="cursor-pointer">
        {trigger || defaultTrigger}
      </div>
      
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-[425px] border-2 border-foreground rounded-none bg-card">
          <form onSubmit={handleSubmit}>
            <DialogHeader className="border-b-2 border-dashed border-foreground pb-4">
              <DialogTitle className="font-extrabold uppercase tracking-tight">CREATE_NEW_PROJECT</DialogTitle>
              <DialogDescription className="font-medium text-sm">
                START A NEW LCA VALIDATION PROJECT TO COMPARE LEGACY AND PROPOSED MATERIAL CHOICES.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-6">
              <div className="grid gap-2">
                <Label htmlFor="name" className="code-label !text-foreground">PROJECT_NAME</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="E.G., SMARTPHONE_ENCLOSURE_REDESIGN"
                  className="h-12 border-2 border-foreground rounded-none font-mono uppercase focus:border-foreground focus-visible:ring-0 focus-visible:ring-offset-0"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="description" className="code-label !text-foreground">DESCRIPTION (OPTIONAL)</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="BRIEF DESCRIPTION OF PROJECT GOALS..."
                  rows={3}
                  className="border-2 border-foreground rounded-none font-mono uppercase focus:border-foreground focus-visible:ring-0 focus-visible:ring-offset-0 resize-none"
                />
              </div>
            </div>
            <DialogFooter className="border-t-2 border-dashed border-foreground pt-4">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setOpen(false)}
                className="border-2 border-foreground rounded-none font-bold uppercase"
              >
                CANCEL
              </Button>
              <Button 
                type="submit" 
                disabled={createProject.isPending}
                className="bg-foreground text-background hover:bg-foreground/90 rounded-none font-bold uppercase"
              >
                {createProject.isPending ? 'CREATING...' : 'CREATE_PROJECT'}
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
