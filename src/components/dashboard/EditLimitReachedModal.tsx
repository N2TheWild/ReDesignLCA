import { AlertTriangle, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { FREE_EDIT_LIMIT } from '@/stores/userStore';

interface EditLimitReachedModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const EditLimitReachedModal = ({ open, onOpenChange }: EditLimitReachedModalProps) => {
  const navigate = useNavigate();

  const handleUpgrade = () => {
    onOpenChange(false);
    navigate('/pricing');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md border-2 border-destructive/50 rounded-2xl">
        <DialogHeader className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-destructive/10 flex items-center justify-center">
            <AlertTriangle className="h-8 w-8 text-destructive" />
          </div>
          <DialogTitle className="text-xl font-bold">
            Edit Limit Reached
          </DialogTitle>
          <DialogDescription className="text-base">
            You've used all {FREE_EDIT_LIMIT} edits included with the free plan. 
            Upgrade to Pro for unlimited edits and access to all features.
          </DialogDescription>
        </DialogHeader>

        <div className="bg-muted/50 rounded-xl p-4 my-4">
          <h4 className="font-semibold text-sm mb-2">Pro includes:</h4>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>✓ Unlimited project edits</li>
            <li>✓ Unlimited projects</li>
            <li>✓ PDF report exports</li>
            <li>✓ Full validation reports</li>
            <li>✓ Detailed impact breakdowns</li>
          </ul>
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button 
            variant="outline" 
            onClick={() => onOpenChange(false)}
            className="w-full sm:w-auto"
          >
            Maybe Later
          </Button>
          <Button 
            onClick={handleUpgrade}
            className="w-full sm:w-auto gap-2 bg-primary text-primary-foreground"
          >
            <Sparkles className="h-4 w-4" />
            Upgrade to Pro
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};