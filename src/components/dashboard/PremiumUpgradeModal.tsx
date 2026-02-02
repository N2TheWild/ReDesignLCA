import { useNavigate } from 'react-router-dom';
import { Crown, Sparkles, Check, Zap } from 'lucide-react';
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

const monthlyFeatures = [
  'Unlimited projects',
  'PDF export reports',
  'Full manufacturing data',
];

const annualFeatures = [
  'Everything in Monthly',
  'Early Access features',
  'Save $80/year',
];

export const PremiumUpgradeModal = ({ open, onOpenChange }: PremiumUpgradeModalProps) => {
  const navigate = useNavigate();

  const handleUpgrade = () => {
    onOpenChange(false);
    navigate('/pricing');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] rounded-3xl p-8">
        <DialogHeader className="text-center mb-6">
          <DialogTitle className="text-2xl font-bold">Upgrade to Pro</DialogTitle>
          <DialogDescription className="text-base">
            You've reached the free project limit. Choose a plan to continue.
          </DialogDescription>
        </DialogHeader>
        
        {/* Two-Card Bento Layout */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Monthly Card */}
          <div className="bento-box bg-card/50 hover:bg-card/80 transition-colors cursor-pointer group">
            <div className="flex items-center gap-2 mb-4">
              <div className="rounded-xl bg-muted/50 p-2">
                <Zap className="h-5 w-5 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold text-foreground">Pro Monthly</h3>
            </div>
            
            <div className="mb-6">
              <span className="hero-number-xl text-foreground">$20</span>
              <span className="text-muted-foreground ml-2">per month</span>
            </div>

            <ul className="space-y-2 mb-6">
              {monthlyFeatures.map((feature) => (
                <li key={feature} className="flex items-center gap-2 text-sm">
                  <Check className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">{feature}</span>
                </li>
              ))}
            </ul>

            <Button 
              variant="outline" 
              className="w-full rounded-xl"
              onClick={handleUpgrade}
            >
              Select Monthly
            </Button>
          </div>

          {/* Annual Card */}
          <div className="bento-box bg-card/50 hover:bg-card/80 transition-colors cursor-pointer group relative glow-sage border-primary/30">
            {/* Best Value Badge */}
            <div className="absolute -top-3 left-1/2 -translate-x-1/2">
              <span className="gradient-sage text-primary-foreground text-xs font-semibold px-4 py-1.5 rounded-full shadow-lg">
                Best Value
              </span>
            </div>

            <div className="flex items-center gap-2 mb-4 mt-2">
              <div className="rounded-xl bg-primary/20 p-2">
                <Crown className="h-5 w-5 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-foreground">Pro Annual</h3>
            </div>
            
            <div className="mb-6">
              <span className="hero-number-xl text-gradient-sage">$160</span>
              <span className="text-muted-foreground ml-2">per year</span>
            </div>

            <ul className="space-y-2 mb-6">
              {annualFeatures.map((feature) => (
                <li key={feature} className="flex items-center gap-2 text-sm">
                  <Check className="h-4 w-4 text-primary" />
                  <span className="text-foreground">{feature}</span>
                </li>
              ))}
            </ul>

            <Button 
              className="w-full rounded-xl gradient-sage text-primary-foreground"
              onClick={handleUpgrade}
            >
              <Sparkles className="h-4 w-4 mr-2" />
              Select Annual
            </Button>
          </div>
        </div>

        {/* Maybe Later */}
        <div className="text-center mt-6">
          <Button 
            variant="ghost" 
            className="text-muted-foreground"
            onClick={() => onOpenChange(false)}
          >
            Maybe later
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
