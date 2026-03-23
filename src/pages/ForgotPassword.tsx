import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, Loader2, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import splashHero from '@/assets/splash-hero.png';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { 
  SpiralIcon, 
  DotGridIcon, 
  WaveIcon, 
  HexagonIcon 
} from '@/components/decorative/GeometricIcons';

const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Invalid email format').max(255, 'Email must be less than 255 characters'),
});

type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;

const ForgotPassword = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  const form = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: '',
    },
  });

  const onSubmit = async (data: ForgotPasswordFormData) => {
    setIsLoading(true);
    
    try {
      const redirectUrl = `${window.location.origin}/reset-password`;
      
      const { error } = await supabase.auth.resetPasswordForEmail(data.email, {
        redirectTo: redirectUrl,
      });
      
      if (error) {
        // Don't reveal if email exists or not for security
        console.error('Password reset error:', error.message);
      }
      
      // Always show success message to prevent email enumeration
      setEmailSent(true);
      toast.success('Check your email for reset instructions');
    } catch (error) {
      toast.error('An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6 relative overflow-hidden">
      {/* Decorative geometric icons */}
      <div className="absolute inset-0 pointer-events-none">
        <SpiralIcon className="absolute top-[10%] left-[8%] text-foreground/10" size={64} />
        <DotGridIcon className="absolute top-[15%] right-[12%] text-foreground/8" size={56} />
        <WaveIcon className="absolute bottom-[20%] left-[5%] text-foreground/10" size={72} />
        <HexagonIcon className="absolute bottom-[15%] right-[8%] text-foreground/8" size={60} />
      </div>

      <div className="w-full max-w-sm relative z-10">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold tracking-tight mb-2">REDESIGN LCA</h1>
          <p className="text-sm text-muted-foreground">
            Reset your password
          </p>
        </div>

        {/* Card */}
        <div className="bg-card border border-foreground p-6">
          {emailSent ? (
            <div className="text-center space-y-4">
              <div className="w-12 h-12 mx-auto bg-primary/10 rounded-full flex items-center justify-center">
                <Mail className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h2 className="font-semibold mb-2">Check your email</h2>
                <p className="text-sm text-muted-foreground">
                  If an account exists with that email, we've sent password reset instructions.
                </p>
              </div>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => {
                  setEmailSent(false);
                  form.reset();
                }}
              >
                Try another email
              </Button>
            </div>
          ) : (
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <p className="text-sm text-muted-foreground mb-4">
                  Enter your email address and we'll send you a link to reset your password.
                </p>
                
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-medium">Email</FormLabel>
                      <FormControl>
                        <Input 
                          {...field} 
                          type="email" 
                          placeholder="you@example.com"
                          className="h-11 bg-background border-foreground/30 focus:border-primary"
                          disabled={isLoading}
                          autoComplete="email"
                        />
                      </FormControl>
                      <FormMessage className="text-destructive text-xs" />
                    </FormItem>
                  )}
                />

                <Button 
                  type="submit" 
                  className="w-full h-11 bg-primary text-primary-foreground font-medium"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    'Send Reset Link'
                  )}
                </Button>
              </form>
            </Form>
          )}
        </div>

        {/* Back to login */}
        <div className="mt-6 text-center">
          <Link 
            to="/auth" 
            className="text-sm text-muted-foreground hover:text-foreground inline-flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to sign in
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
