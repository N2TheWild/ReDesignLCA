import { ReactNode } from 'react';
import { Lock, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useUserStore, FREE_EDIT_LIMIT } from '@/stores/userStore';
import { useNavigate } from 'react-router-dom';

interface FeatureGateProps {
  children: ReactNode;
  feature: 'pdf-export' | 'validation-report' | 'detailed-metrics';
  /** Optional: show a compact inline version instead of overlay */
  inline?: boolean;
  /** Optional: custom message to display */
  message?: string;
}

const featureLabels: Record<FeatureGateProps['feature'], string> = {
  'pdf-export': 'PDF Export',
  'validation-report': 'Validation Report',
  'detailed-metrics': 'Detailed Metrics',
};

export const FeatureGate = ({ children, feature, inline = false, message }: FeatureGateProps) => {
  const isPremium = useUserStore((state) => state.isPremium());
  const editCount = useUserStore((state) => state.editCount);
  const hasReachedEditLimit = useUserStore((state) => state.hasReachedEditLimit());
  const navigate = useNavigate();

  // Premium users have full access
  if (isPremium) {
    return <>{children}</>;
  }

  const defaultMessage = hasReachedEditLimit
    ? `You've reached the free plan limit of ${FREE_EDIT_LIMIT} edits. Upgrade to unlock ${featureLabels[feature]}.`
    : `${featureLabels[feature]} is a Pro feature. Upgrade to access this and more.`;

  const displayMessage = message || defaultMessage;

  if (inline) {
    return (
      <Button
        variant="outline"
        className="gap-2 border-primary/30 text-muted-foreground hover:text-foreground hover:border-primary"
        onClick={() => navigate('/pricing')}
      >
        <Lock className="h-4 w-4" />
        {featureLabels[feature]}
        <span className="text-xs bg-primary/20 text-primary px-2 py-0.5 rounded-full font-semibold">
          PRO
        </span>
      </Button>
    );
  }

  return (
    <div className="relative">
      {/* Ghosted/blurred content */}
      <div className="relative">
        <div className="blur-sm opacity-50 pointer-events-none select-none">
          {children}
        </div>
        
        {/* Overlay with upgrade prompt */}
        <div className="absolute inset-0 flex items-center justify-center bg-background/60 backdrop-blur-sm rounded-xl">
          <div className="text-center p-6 max-w-sm">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
              <Lock className="h-8 w-8 text-primary" />
            </div>
            <h3 className="text-lg font-bold text-foreground mb-2">
              {featureLabels[feature]} Locked
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              {displayMessage}
            </p>
            <Button 
              onClick={() => navigate('/pricing')}
              className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
            >
              <Sparkles className="h-4 w-4" />
              Upgrade to Pro
            </Button>
            {!hasReachedEditLimit && (
              <p className="text-xs text-muted-foreground mt-3">
                {FREE_EDIT_LIMIT - editCount} edits remaining on free plan
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * A simpler wrapper that just returns locked button for gated action buttons
 */
export const GatedButton = ({ 
  feature, 
  children, 
  ...buttonProps 
}: { 
  feature: FeatureGateProps['feature']; 
  children: ReactNode;
} & React.ComponentProps<typeof Button>) => {
  const isPremium = useUserStore((state) => state.isPremium());
  const navigate = useNavigate();

  if (isPremium) {
    return <Button {...buttonProps}>{children}</Button>;
  }

  return (
    <Button
      {...buttonProps}
      variant="outline"
      className="gap-2 border-primary/30 text-muted-foreground hover:text-foreground hover:border-primary relative"
      onClick={() => navigate('/pricing')}
    >
      <Lock className="h-4 w-4" />
      {children}
      <span className="text-xs bg-primary/20 text-primary px-2 py-0.5 rounded-full font-semibold ml-1">
        PRO
      </span>
    </Button>
  );
};