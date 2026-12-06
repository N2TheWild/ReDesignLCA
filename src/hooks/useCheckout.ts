import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { serverFunctionsEnabled, notAvailableYet } from '@/lib/features';

export const useCheckout = () => {
  const [isLoading, setIsLoading] = useState(false);

  const initiateCheckout = async (plan: 'monthly' | 'annual') => {
    if (!serverFunctionsEnabled) {
      toast.info(notAvailableYet('Upgrading'));
      return;
    }
    setIsLoading(true);
    
    try {
      const { data, error } = await supabase.functions.invoke('create-checkout', {
        body: { plan },
      });

      if (error) {
        throw new Error(error.message);
      }

      if (data?.url) {
        // Open Stripe checkout in new tab
        window.open(data.url, '_blank');
      } else {
        throw new Error('No checkout URL returned');
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to start checkout';
      toast.error(message);
      console.error('Checkout error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return { initiateCheckout, isLoading };
};
