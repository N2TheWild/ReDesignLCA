import { useState } from 'react';
import { AlertTriangle, Check, Loader2, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { FREE_EDIT_LIMIT } from '@/stores/userStore';
import { useCheckout } from '@/hooks/useCheckout';

interface EditLimitReachedModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const EditLimitReachedModal = ({ open, onOpenChange }: EditLimitReachedModalProps) => {
  const [isAnnual, setIsAnnual] = useState(false);
  const { initiateCheckout, isLoading } = useCheckout();

  const handleSelectPlan = async (plan: 'monthly' | 'annual') => {
    await initiateCheckout(plan);
  };

  const plans: Array<{
    id: 'monthly' | 'annual';
    name: string;
    price: string;
    period: string;
    description: string;
    features: string[];
    popular: boolean;
    savings?: string;
  }> = [
    {
      id: 'monthly',
      name: 'Pro Monthly',
      price: '$20',
      period: '/month',
      description: 'For active product designers',
      features: [
        'Unlimited projects',
        'Unlimited edits',
        'PDF export reports',
        'Full validation reports',
        'Detailed metrics breakdown',
      ],
      popular: !isAnnual,
    },
    {
      id: 'annual',
      name: 'Pro Annual',
      price: '$160',
      period: '/year',
      savings: 'Save 33%',
      description: 'Best value for teams',
      features: [
        'Everything in Monthly',
        'Early access to new data',
        'Beta feature access',
        'Priority support',
      ],
      popular: isAnnual,
    },
  ];

  const displayedPlan = isAnnual ? plans[1] : plans[0];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg border-2 border-destructive/30 rounded-2xl p-0 overflow-hidden">
        {/* Header with warning */}
        <div className="bg-destructive/10 px-6 pt-6 pb-4">
          <DialogHeader className="text-center">
            <div className="w-14 h-14 mx-auto mb-3 rounded-full bg-destructive/20 flex items-center justify-center">
              <AlertTriangle className="h-7 w-7 text-destructive" />
            </div>
            <DialogTitle className="text-xl font-bold">
              Free Trial Limit Reached
            </DialogTitle>
            <DialogDescription className="text-base">
              You've used all {FREE_EDIT_LIMIT} edits included with the free plan.
              Upgrade to Pro for unlimited access.
            </DialogDescription>
          </DialogHeader>
        </div>

        {/* Billing Toggle */}
        <div className="flex items-center justify-center gap-4 py-4 border-b border-border">
          <Label 
            htmlFor="modal-billing-toggle" 
            className={`text-sm font-medium cursor-pointer ${!isAnnual ? 'text-foreground' : 'text-muted-foreground'}`}
          >
            Monthly
          </Label>
          <Switch
            id="modal-billing-toggle"
            checked={isAnnual}
            onCheckedChange={setIsAnnual}
          />
          <Label 
            htmlFor="modal-billing-toggle" 
            className={`text-sm font-medium cursor-pointer ${isAnnual ? 'text-foreground' : 'text-muted-foreground'}`}
          >
            Annual
            <span className="ml-2 text-xs text-primary font-semibold">Save 33%</span>
          </Label>
        </div>

        {/* Plan Card */}
        <div className="px-6 py-5">
          <div className="border-2 border-primary rounded-xl p-5 relative bg-primary/5">
            {displayedPlan.popular && (
              <div className="absolute -top-3 left-4">
                <span className="bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-full">
                  {isAnnual ? 'Best Value' : 'Popular'}
                </span>
              </div>
            )}

            <div className="flex items-baseline justify-between mb-4 mt-1">
              <div>
                <h3 className="text-lg font-bold">{displayedPlan.name}</h3>
                <p className="text-xs text-muted-foreground">{displayedPlan.description}</p>
              </div>
              <div className="text-right">
                <span className="text-3xl font-bold">{displayedPlan.price}</span>
                <span className="text-muted-foreground text-sm">{displayedPlan.period}</span>
              </div>
            </div>

            <ul className="space-y-2 mb-5">
              {displayedPlan.features.map((feature) => (
                <li key={feature} className="flex items-center gap-2 text-sm">
                  <Check className="h-4 w-4 text-primary flex-shrink-0" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>

            <Button
              className="w-full gap-2 bg-primary text-primary-foreground hover:bg-primary/90 h-11 text-base font-semibold"
              disabled={isLoading}
              onClick={() => handleSelectPlan(displayedPlan.id)}
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              {isLoading ? 'Processing...' : `Upgrade to ${displayedPlan.name}`}
            </Button>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 pb-5 text-center">
          <button 
            onClick={() => onOpenChange(false)}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Maybe later
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
};