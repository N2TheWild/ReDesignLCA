import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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
import { lovable } from '@/integrations/lovable/index';

const authSchema = z.object({
  email: z.string().email('INVALID_EMAIL_FORMAT'),
  password: z.string().min(6, 'MIN_6_CHARACTERS_REQUIRED'),
});

type AuthFormData = z.infer<typeof authSchema>;

// Generate a simple barcode pattern
const BarcodeDecoration = () => {
  const bars = Array.from({ length: 32 }, (_, i) => ({
    height: Math.random() > 0.3 ? (Math.random() * 16 + 8) : 24,
    width: Math.random() > 0.5 ? 2 : 1,
  }));
  
  return (
    <div className="flex items-end gap-px h-6 opacity-40">
      {bars.map((bar, i) => (
        <div
          key={i}
          className="bg-foreground"
          style={{ height: bar.height, width: bar.width }}
        />
      ))}
    </div>
  );
};

const Auth = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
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
      const { error } = await lovable.auth.signInWithOAuth("google", {
        redirect_uri: window.location.origin,
      });
      if (error) {
        toast.error('AUTH_GOOGLE_FAILED');
      }
    } catch (error) {
      toast.error('UNEXPECTED_ERROR');
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const onSubmit = async (data: AuthFormData) => {
    setIsLoading(true);
    
    try {
      if (activeTab === 'signin') {
        const { error } = await signIn(data.email, data.password);
        if (error) {
          if (error.message.includes('Invalid login credentials')) {
            toast.error('INVALID_CREDENTIALS');
          } else if (error.message.includes('Email not confirmed')) {
            toast.error('EMAIL_NOT_CONFIRMED');
          } else {
            toast.error(error.message);
          }
        } else {
          toast.success('AUTH_SUCCESS');
          navigate('/');
        }
      } else {
        const { error } = await signUp(data.email, data.password);
        if (error) {
          if (error.message.includes('User already registered')) {
            toast.error('USER_EXISTS');
            setActiveTab('signin');
          } else {
            toast.error(error.message);
          }
        } else {
          toast.success('REGISTRATION_COMPLETE');
        }
      }
    } catch (error) {
      toast.error('UNEXPECTED_ERROR');
    } finally {
      setIsLoading(false);
    }
  };

  const currentDate = new Date().toISOString().split('T')[0].replace(/-/g, '.');
  const currentTime = new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' });

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      {/* Grid background */}
      <div className="absolute inset-0 grid-lines opacity-50" />

      <div className="w-full max-w-md relative z-10">
        {/* Main auth card - Industrial ticket style */}
        <div className="brutalist-box bg-card relative overflow-hidden">
          {/* Top edge perforation line */}
          <div className="absolute top-0 left-0 right-0 h-3 perforated-edge" />
          
          {/* Header section */}
          <div className="border-b-2 border-foreground p-6 pt-8">
            <div className="flex items-start justify-between mb-4">
              <div>
                <span className="code-label block mb-1">PLATFORM</span>
                <h1 className="text-2xl font-extrabold tracking-tight">REDESIGN_LAB</h1>
              </div>
              <div className="text-right">
                <span className="code-label block mb-1">GATE</span>
                <span className="gate-number">A-01</span>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <span className="code-label block">STATUS</span>
                <span className="text-lg font-bold">
                  {activeTab === 'signin' ? 'RETURN_USER' : 'NEW_REGISTRATION'}
                </span>
              </div>
              <div className="text-right">
                <span className="code-label block">DATE</span>
                <span className="text-sm font-medium">{currentDate}</span>
              </div>
            </div>
          </div>

          {/* Dashed divider with circles */}
          <div className="relative">
            <div className="absolute left-0 top-1/2 w-4 h-8 -translate-y-1/2 -translate-x-1/2 bg-background rounded-full border-2 border-foreground" />
            <div className="absolute right-0 top-1/2 w-4 h-8 -translate-y-1/2 translate-x-1/2 bg-background rounded-full border-2 border-foreground" />
            <div className="border-t-2 border-dashed border-foreground mx-6" />
          </div>

          {/* Form section */}
          <div className="p-6">
            <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'signin' | 'signup')}>
              <TabsList className="grid w-full grid-cols-2 mb-6 bg-secondary border-2 border-foreground p-0 h-auto">
                <TabsTrigger 
                  value="signin" 
                  className="data-[state=active]:bg-foreground data-[state=active]:text-background font-bold uppercase tracking-wider py-3 rounded-none"
                >
                  SIGN_IN
                </TabsTrigger>
                <TabsTrigger 
                  value="signup"
                  className="data-[state=active]:bg-foreground data-[state=active]:text-background font-bold uppercase tracking-wider py-3 rounded-none"
                >
                  REGISTER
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
                          <FormLabel className="code-label">EMAIL_ADDRESS</FormLabel>
                          <FormControl>
                            <Input 
                              {...field} 
                              type="email" 
                              placeholder="user@domain.com"
                              className="h-12 bg-card border-2 border-foreground font-mono text-sm focus:border-primary focus:ring-0 rounded-none"
                              disabled={isLoading}
                            />
                          </FormControl>
                          <FormMessage className="text-destructive text-xs font-mono" />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="code-label">PASSWORD</FormLabel>
                          <FormControl>
                            <Input 
                              {...field} 
                              type="password" 
                              placeholder="••••••••"
                              className="h-12 bg-card border-2 border-foreground font-mono text-sm focus:border-primary focus:ring-0 rounded-none"
                              disabled={isLoading}
                            />
                          </FormControl>
                          <FormMessage className="text-destructive text-xs font-mono" />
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
                          <FormLabel className="code-label">EMAIL_ADDRESS</FormLabel>
                          <FormControl>
                            <Input 
                              {...field} 
                              type="email" 
                              placeholder="user@domain.com"
                              className="h-12 bg-card border-2 border-foreground font-mono text-sm focus:border-primary focus:ring-0 rounded-none"
                              disabled={isLoading}
                            />
                          </FormControl>
                          <FormMessage className="text-destructive text-xs font-mono" />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="code-label">PASSWORD</FormLabel>
                          <FormControl>
                            <Input 
                              {...field} 
                              type="password" 
                              placeholder="••••••••"
                              className="h-12 bg-card border-2 border-foreground font-mono text-sm focus:border-primary focus:ring-0 rounded-none"
                              disabled={isLoading}
                            />
                          </FormControl>
                          <FormMessage className="text-destructive text-xs font-mono" />
                        </FormItem>
                      )}
                    />
                  </TabsContent>

                  <Button 
                    type="submit" 
                    className="w-full h-12 btn-industrial-orange rounded-none"
                    disabled={isLoading || isGoogleLoading}
                  >
                    {isLoading ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <span className="flex items-center gap-2">
                        {activeTab === 'signin' ? 'AUTHENTICATE' : 'CREATE_ACCOUNT'}
                        <ArrowRight className="h-5 w-5" strokeWidth={3} />
                      </span>
                    )}
                  </Button>

                  {/* Divider */}
                  <div className="relative my-6">
                    <div className="border-t border-dashed border-foreground" />
                    <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-card px-3 code-label">
                      OR
                    </span>
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    className="w-full h-12 border-2 border-foreground bg-card hover:bg-secondary font-bold uppercase tracking-wider rounded-none"
                    onClick={handleGoogleSignIn}
                    disabled={isLoading || isGoogleLoading}
                  >
                    {isGoogleLoading ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <span className="flex items-center gap-3">
                        <svg className="h-5 w-5" viewBox="0 0 24 24">
                          <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#000"/>
                          <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#000"/>
                          <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#000"/>
                          <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#000"/>
                        </svg>
                        GOOGLE_AUTH
                      </span>
                    )}
                  </Button>
                </form>
              </Form>
            </Tabs>
          </div>

          {/* Footer section */}
          <div className="border-t-2 border-dashed border-foreground p-4 flex items-center justify-between">
            <BarcodeDecoration />
            <div className="text-right">
              <span className="timestamp block">SYS_TIME: {currentTime}</span>
              <span className="timestamp">REF: RDL-{Math.random().toString(36).substring(2, 8).toUpperCase()}</span>
            </div>
          </div>
        </div>

        {/* Bottom registration/login toggle */}
        <div className="mt-4 text-center">
          <span className="text-sm text-muted-foreground">
            {activeTab === 'signin' ? 'NO_ACCOUNT? ' : 'EXISTING_USER? '}
            <button 
              onClick={() => setActiveTab(activeTab === 'signin' ? 'signup' : 'signin')}
              className="text-primary font-bold hover:underline underline-offset-4"
            >
              {activeTab === 'signin' ? 'REGISTER_NOW' : 'SIGN_IN'}
            </button>
          </span>
        </div>
      </div>
    </div>
  );
};

export default Auth;
