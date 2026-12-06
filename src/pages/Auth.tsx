import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowRight, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { 
  SpiralIcon, 
  DotGridIcon, 
  WaveIcon, 
  HexagonIcon, 
  CircleGridIcon,
  DiagonalStripesIcon 
} from '@/components/decorative/GeometricIcons';

const authSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(6, 'Minimum 6 characters required'),
});

type AuthFormData = z.infer<typeof authSchema>;

const Auth = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isAppleLoading, setIsAppleLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'signin' | 'signup'>('signin');
  const { signIn, signUp, user } = useAuth();
  const navigate = useNavigate();

  const form = useForm<AuthFormData>({
    resolver: zodResolver(authSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  useEffect(() => {
    if (user) {
      navigate('/', { replace: true });
    }
  }, [user, navigate]);

  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: window.location.origin },
      });
      if (error) {
        toast.error('Google auth failed');
      }
    } catch (error) {
      toast.error('Unexpected error');
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleAppleSignIn = async () => {
    setIsAppleLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "apple",
        options: { redirectTo: window.location.origin },
      });
      if (error) {
        toast.error('Apple auth failed');
      }
    } catch (error) {
      toast.error('Unexpected error');
    } finally {
      setIsAppleLoading(false);
    }
  };

  const onSubmit = async (data: AuthFormData) => {
    setIsLoading(true);
    
    try {
      if (activeTab === 'signin') {
        const { error } = await signIn(data.email, data.password);
        if (error) {
          if (error.message.includes('Invalid login credentials')) {
            toast.error('Invalid credentials');
          } else if (error.message.includes('Email not confirmed')) {
            toast.error('Email not confirmed');
          } else {
            toast.error(error.message);
          }
        } else {
          toast.success('Welcome back');
          navigate('/');
        }
      } else {
        const { error } = await signUp(data.email, data.password);
        if (error) {
          if (error.message.includes('User already registered')) {
            toast.error('User exists');
            setActiveTab('signin');
          } else {
            toast.error(error.message);
          }
        } else {
          toast.success('Check your email to confirm');
        }
      }
    } catch (error) {
      toast.error('Unexpected error');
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
        <CircleGridIcon className="absolute top-[50%] left-[3%] text-foreground/6" size={48} />
        <DiagonalStripesIcon className="absolute top-[60%] right-[5%] text-foreground/6" size={52} />
      </div>

      <div className="w-full max-w-sm relative z-10">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold tracking-tight mb-2">REDESIGN LCA</h1>
          <p className="text-sm text-muted-foreground">
            {activeTab === 'signin' ? 'Sign in to continue' : 'Create your account'}
          </p>
        </div>

        {/* Auth Card */}
        <div className="bg-card border border-foreground p-6">
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'signin' | 'signup')}>
            <TabsList className="grid w-full grid-cols-2 mb-6 bg-secondary p-1 h-auto">
              <TabsTrigger 
                value="signin" 
                className="data-[state=active]:bg-foreground data-[state=active]:text-background font-medium py-2"
              >
                Sign In
              </TabsTrigger>
              <TabsTrigger 
                value="signup"
                className="data-[state=active]:bg-foreground data-[state=active]:text-background font-medium py-2"
              >
                Register
              </TabsTrigger>
            </TabsList>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <TabsContent value="signin" className="space-y-4 mt-0">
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
                          />
                        </FormControl>
                        <FormMessage className="text-destructive text-xs" />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs font-medium">Password</FormLabel>
                        <FormControl>
                          <Input 
                            {...field} 
                            type="password" 
                            placeholder="••••••••"
                            className="h-11 bg-background border-foreground/30 focus:border-primary"
                            disabled={isLoading}
                          />
                        </FormControl>
                        <FormMessage className="text-destructive text-xs" />
                      </FormItem>
                    )}
                  />

                </TabsContent>

                <TabsContent value="signup" className="space-y-4 mt-0">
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
                          />
                        </FormControl>
                        <FormMessage className="text-destructive text-xs" />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs font-medium">Password</FormLabel>
                        <FormControl>
                          <Input 
                            {...field} 
                            type="password" 
                            placeholder="••••••••"
                            className="h-11 bg-background border-foreground/30 focus:border-primary"
                            disabled={isLoading}
                          />
                        </FormControl>
                        <FormMessage className="text-destructive text-xs" />
                      </FormItem>
                    )}
                  />
                </TabsContent>

                <Button 
                  type="submit" 
                  className="w-full h-11 bg-primary text-primary-foreground font-medium"
                  disabled={isLoading || isGoogleLoading || isAppleLoading}
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <span className="flex items-center gap-2">
                      {activeTab === 'signin' ? 'Sign In' : 'Create Account'}
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  )}
                </Button>

                <div className="relative my-4">
                  <div className="border-t border-foreground/20" />
                  <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-card px-3 text-xs text-muted-foreground">
                    or
                  </span>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  className="w-full h-11 border-foreground/30 hover:bg-secondary font-medium"
                  onClick={handleGoogleSignIn}
                  disabled={isLoading || isGoogleLoading || isAppleLoading}
                >
                  {isGoogleLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <span className="flex items-center gap-3">
                      <svg className="h-4 w-4" viewBox="0 0 24 24">
                        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                      </svg>
                      Continue with Google
                    </span>
                  )}
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  className="w-full h-11 border-foreground/30 hover:bg-secondary font-medium"
                  onClick={handleAppleSignIn}
                  disabled={isLoading || isGoogleLoading || isAppleLoading}
                >
                  {isAppleLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <span className="flex items-center gap-3">
                      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
                      </svg>
                      Continue with Apple
                    </span>
                  )}
                </Button>
              </form>
            </Form>
          </Tabs>
        </div>

        {/* Bottom links */}
        <div className="mt-6 space-y-3 text-center">
          {activeTab === 'signin' && (
            <div>
              <Link
                to="/forgot-password"
                className="text-sm text-primary font-medium hover:underline transition-colors"
              >
                Forgot password?
              </Link>
            </div>
          )}

          <span className="text-sm text-muted-foreground">
            {activeTab === 'signin' ? "Don't have an account? " : 'Already have an account? '}
            <button 
              onClick={() => setActiveTab(activeTab === 'signin' ? 'signup' : 'signin')}
              className="text-primary font-medium hover:underline"
            >
              {activeTab === 'signin' ? 'Register' : 'Sign In'}
            </button>
          </span>
        </div>
      </div>
    </div>
  );
};

export default Auth;
