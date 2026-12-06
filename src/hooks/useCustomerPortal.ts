import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { serverFunctionsEnabled, notAvailableYet } from '@/lib/features';

export const useCustomerPortal = () => {
  const [isLoading, setIsLoading] = useState(false);

  const openCustomerPortal = async () => {
    if (!serverFunctionsEnabled) {
      toast.info(notAvailableYet('Billing management'));
      return;
    }
    setIsLoading(true);
    
    try {
      const { data, error } = await supabase.functions.invoke('customer-portal');

      if (error) {
        throw new Error(error.message);
      }

      if (data?.url) {
        window.open(data.url, '_blank');
      } else {
        throw new Error('No portal URL returned');
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to open billing portal';
      toast.error(message);
      console.error('Customer portal error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return { openCustomerPortal, isLoading };
};
