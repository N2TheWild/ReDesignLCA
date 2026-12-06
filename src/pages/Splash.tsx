import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowRight, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { SEO } from '@/components/SEO';
import SliderCaptcha from '@/components/auth/SliderCaptcha';
import splashHero from '@/assets/splash-hero.png';

const authSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(6, 'Minimum 6 characters required'),
});

type AuthFormData = z.infer<typeof authSchema>;

const Splash = () => {
  const [showSignup, setShowSignup] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'signin' | 'signup'>('signup');
  const [captchaVerified, setCaptchaVerified] = useState(false);
  const { signIn, signUp, user } = useAuth();
  const navigate = useNavigate();

  const form = useForm<AuthFormData>({
    resolver: zodResolver(authSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  // Redirect if already logged in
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

  const onSubmit = async (data: AuthFormData) => {
    if (activeTab === 'signup' && !captchaVerified) {
      toast.error('Please complete the captcha verification');
      return;
    }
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
    <>
      <SEO
        title="ReDesign LCA - Life Cycle Assessment Tool for Sustainable Product Design"
        description="Free LCA software for engineers and industrial designers. Calculate carbon footprint, embodied energy, and environmental impact of materials and manufacturing processes. ISO 14040 compliant."
        keywords="life cycle assessment, LCA tool, carbon footprint calculator, sustainable design, environmental impact, embodied carbon, product design, industrial design, materials database, manufacturing processes, eco-design, sustainability engineering"
        canonicalPath="/"
      />
      <div className="min-h-screen relative overflow-hidden bg-accent">
      {/* Background Image with fallback color */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat bg-accent"
        style={{ backgroundImage: `url(${splashHero})` }}
      />
      
      {/* Black Tint Overlay - 30% */}
      <div className="absolute inset-0 bg-black/30" />
      
      {/* Content */}
      <div className="relative z-10 min-h-screen flex items-center justify-center p-6">
        {/* Green Rectangle Overlay */}
        <div className="bg-primary/90 backdrop-blur-sm p-8 md:p-12 max-w-2xl w-full">
          <h1 className="text-3xl md:text-5xl font-bold text-primary-foreground mb-4 tracking-tight">
            REDESIGN LCA
          </h1>
          <p className="text-primary-foreground/90 text-lg md:text-xl leading-relaxed">
            The intuitive Environmental Impact Assessment Tool for designers and engineers. 
            Measure, analyze, and reduce the environmental impact of your products by creating a product BOM, or compare an existing product.
          </p>
          
          <Button 
            onClick={() => setShowSignup(true)}
            className="mt-8 bg-foreground text-background hover:bg-foreground/90 h-12 px-8 text-base font-medium"
          >
            Get Started
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* Signup Dialog */}
      <Dialog open={showSignup} onOpenChange={setShowSignup}>
        <DialogContent className="sm:max-w-md bg-card border-foreground">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">
              {activeTab === 'signup' ? 'Create Your Account' : 'Welcome Back'}
            </DialogTitle>
            <DialogDescription className="text-muted-foreground">
              {activeTab === 'signup' 
                ? 'Start measuring your product\'s environmental impact'
                : 'Sign in to continue to your dashboard'
              }
            </DialogDescription>
          </DialogHeader>

          {/* Tab Toggle */}
          <div className="flex gap-2 p-1 bg-secondary rounded-full mb-4">
            <button
              onClick={() => { setActiveTab('signin'); setCaptchaVerified(false); }}
              className={`flex-1 py-2 px-4 rounded-full text-sm font-medium transition-colors ${
                activeTab === 'signin' 
                  ? 'bg-foreground text-background' 
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => setActiveTab('signup')}
              className={`flex-1 py-2 px-4 rounded-full text-sm font-medium transition-colors ${
                activeTab === 'signup' 
                  ? 'bg-foreground text-background' 
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Register
            </button>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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

              {activeTab === 'signup' && (
                <SliderCaptcha onVerified={() => setCaptchaVerified(true)} />
              )}

              <Button 
                type="submit" 
                className="w-full h-11 bg-primary text-primary-foreground font-medium"
                disabled={isLoading || isGoogleLoading}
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
                disabled={isLoading || isGoogleLoading}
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
            </form>
          </Form>

          <div className="mt-4 space-y-3 text-center">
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

            <p className="text-sm text-muted-foreground">
              {activeTab === 'signup' ? 'Already have an account? ' : "Don't have an account? "}
              <button 
                onClick={() => setActiveTab(activeTab === 'signup' ? 'signin' : 'signup')}
                className="text-primary font-medium hover:underline"
              >
                {activeTab === 'signup' ? 'Sign In' : 'Register'}
              </button>
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
    </>
  );
};

export default Splash;
