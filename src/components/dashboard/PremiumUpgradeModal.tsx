import { Crown, Sparkles, Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useCheckout } from '@/hooks/useCheckout';

interface PremiumUpgradeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const PremiumUpgradeModal = ({ open, onOpenChange }: PremiumUpgradeModalProps) => {
  const { initiateCheckout, isLoading } = useCheckout();

  const handleSelectMonthly = async () => {
    await initiateCheckout('monthly');
  };

  const handleSelectAnnual = async () => {
    await initiateCheckout('annual');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px] rounded-3xl p-8">
        <DialogHeader className="text-center">
          <div className="mx-auto mb-6 rounded-2xl bg-primary/20 p-5">
            <Crown className="h-12 w-12 text-primary" strokeWidth={1.5} />
          </div>
          <DialogTitle className="text-3xl font-bold mb-3">Project Limit Reached</DialogTitle>
          <DialogDescription className="text-lg text-muted-foreground leading-relaxed">
            You've validated your first product! Upgrade to Pro to unlock unlimited redesigns and client reports.
          </DialogDescription>
        </DialogHeader>
        
        {/* Pricing Cards */}
        <div className="grid grid-cols-2 gap-4 mt-8">
          {/* Monthly Option */}
          <div 
            className="bento-box text-center cursor-pointer hover:border-muted-foreground/50 transition-colors"
            onClick={handleSelectMonthly}
          >
            <p className="text-sm text-muted-foreground mb-2">Monthly</p>
            <p className="hero-number text-foreground">$20</p>
            <p className="text-xs text-muted-foreground mt-1">per month</p>
          </div>

          {/* Annual Option */}
          <div 
            className="bento-box text-center cursor-pointer glow-sage border-primary/30 relative"
            onClick={handleSelectAnnual}
          >
            <div className="absolute -top-2.5 left-1/2 -translate-x-1/2">
              <span className="gradient-sage text-primary-foreground text-[10px] font-semibold px-2.5 py-1 rounded-full">
                Save $80
              </span>
            </div>
            <p className="text-sm text-muted-foreground mb-2 mt-1">Annual</p>
            <p className="hero-number text-gradient-sage">$160</p>
            <p className="text-xs text-muted-foreground mt-1">per year</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-3 mt-6">
          <Button 
            className="w-full gradient-sage text-primary-foreground py-6 text-base font-semibold rounded-2xl"
            onClick={handleSelectAnnual}
            disabled={isLoading}
          >
            {isLoading ? (
              <Loader2 className="h-5 w-5 mr-2 animate-spin" />
            ) : (
              <Sparkles className="h-5 w-5 mr-2" />
            )}
            Save with Annual ($160)
          </Button>
          <Button 
            variant="outline"
            className="w-full py-6 text-base rounded-2xl"
            onClick={handleSelectMonthly}
            disabled={isLoading}
          >
            {isLoading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            Upgrade Monthly ($20)
          </Button>
        </div>

        {/* Maybe Later */}
        <div className="text-center mt-4">
          <Button 
            variant="ghost" 
            className="text-muted-foreground text-sm"
            onClick={() => onOpenChange(false)}
          >
            Maybe later
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
