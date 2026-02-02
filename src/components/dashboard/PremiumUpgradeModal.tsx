import { useNavigate } from 'react-router-dom';
import { Crown, Sparkles, Check } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

interface PremiumUpgradeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const features = [
  'Unlimited validation projects',
  'Advanced comparison reports',
  'Export to PDF & Excel',
  'Priority support',
  'Custom material database',
];

export const PremiumUpgradeModal = ({ open, onOpenChange }: PremiumUpgradeModalProps) => {
  const navigate = useNavigate();

  const handleUpgrade = () => {
    onOpenChange(false);
    navigate('/pricing');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[450px] rounded-3xl">
        <DialogHeader className="text-center">
          <div className="mx-auto mb-4 rounded-2xl bg-accent/20 p-4">
            <Crown className="h-10 w-10 text-accent" strokeWidth={1.5} />
          </div>
          <DialogTitle className="text-2xl font-bold">Upgrade to Premium</DialogTitle>
          <DialogDescription className="text-base">
            You've reached the free project limit. Upgrade to create unlimited validation projects.
          </DialogDescription>
        </DialogHeader>
        
        <div className="py-6">
          <div className="bento-box bg-muted/30 border-primary/20">
            <div className="flex items-baseline gap-2 mb-4">
              <span className="text-4xl font-bold text-foreground">$20</span>
              <span className="text-muted-foreground">/month</span>
            </div>
            <ul className="space-y-3">
              {features.map((feature) => (
                <li key={feature} className="flex items-center gap-3 text-sm">
                  <div className="rounded-full bg-primary/20 p-1">
                    <Check className="h-3 w-3 text-primary" />
                  </div>
                  <span className="text-foreground">{feature}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <Button 
            className="w-full gradient-sage text-primary-foreground py-6 text-lg font-semibold rounded-2xl"
            onClick={handleUpgrade}
          >
            <Sparkles className="h-5 w-5 mr-2" />
            View Pricing
          </Button>
          <Button 
            variant="ghost" 
            className="w-full text-muted-foreground"
            onClick={() => onOpenChange(false)}
          >
            Maybe later
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
