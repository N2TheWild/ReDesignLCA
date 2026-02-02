import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Recycle, Check, Sparkles, Zap, Crown, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useUserStore, SubscriptionPlan } from '@/stores/userStore';
import { useCheckout } from '@/hooks/useCheckout';
import { toast } from 'sonner';

const Pricing = () => {
  const [isAnnual, setIsAnnual] = useState(false);
  const { subscriptionPlan } = useUserStore();
  const { initiateCheckout, isLoading } = useCheckout();

  const handleSelectPlan = async (plan: SubscriptionPlan) => {
    if (plan === 'free') {
      toast.info('You are already on the Free plan');
      return;
    }
    await initiateCheckout(plan);
  };

  const plans = [
    {
      id: 'free' as SubscriptionPlan,
      name: 'Free',
      price: '$0',
      period: '/forever',
      description: 'Get started with basic validation',
      icon: Zap,
      features: [
        '1 validation project',
        'Basic LCA calculations',
        'Material database access',
        'Legacy vs Proposed comparison',
      ],
      cta: subscriptionPlan === 'free' ? 'Current Plan' : 'Downgrade',
      variant: 'outline' as const,
    },
    {
      id: 'monthly' as SubscriptionPlan,
      name: 'Monthly',
      price: '$20',
      period: '/month',
      description: 'For active product designers',
      icon: Sparkles,
      features: [
        'Unlimited projects',
        'PDF export reports',
        'Advanced comparison charts',
        'Priority email support',
        'Full manufacturing data',
      ],
      cta: subscriptionPlan === 'monthly' ? 'Current Plan' : 'Upgrade',
      variant: 'default' as const,
      popular: !isAnnual,
    },
    {
      id: 'annual' as SubscriptionPlan,
      name: 'Annual',
      price: '$160',
      period: '/year',
      description: 'Best value for teams',
      icon: Crown,
      features: [
        'Everything in Monthly',
        'Early Access to new data',
        'New manufacturing processes',
        'Beta feature access',
        'Priority support',
        'Save $80/year',
      ],
      cta: subscriptionPlan === 'annual' ? 'Current Plan' : 'Upgrade',
      variant: 'default' as const,
      popular: isAnnual,
    },
  ];

  const displayedPlans = isAnnual 
    ? plans.filter(p => p.id !== 'monthly')
    : plans.filter(p => p.id !== 'annual');

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-xl sticky top-0 z-10">
        <div className="container max-w-7xl mx-auto px-4 py-4">
          <Link to="/" className="flex items-center gap-3 justify-center hover:opacity-80 transition-opacity">
            <div className="rounded-2xl gradient-sage p-2.5">
              <Recycle className="h-5 w-5 text-primary-foreground" strokeWidth={1.5} />
            </div>
            <h1 className="text-xl font-bold text-foreground tracking-tight">ReDesign LCA</h1>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="container max-w-5xl mx-auto px-4 py-16">
        {/* Hero */}
        <div className="text-center mb-12 animate-fade-in">
          <h2 className="hero-number text-gradient-sage mb-4">Simple Pricing</h2>
          <p className="text-xl text-muted-foreground max-w-lg mx-auto">
            Choose the plan that fits your sustainability validation needs
          </p>
        </div>

        {/* Billing Toggle */}
        <div className="flex items-center justify-center gap-4 mb-12">
          <Label 
            htmlFor="billing-toggle" 
            className={`text-sm font-medium transition-colors ${!isAnnual ? 'text-foreground' : 'text-muted-foreground'}`}
          >
            Monthly
          </Label>
          <Switch
            id="billing-toggle"
            checked={isAnnual}
            onCheckedChange={setIsAnnual}
          />
          <Label 
            htmlFor="billing-toggle" 
            className={`text-sm font-medium transition-colors ${isAnnual ? 'text-foreground' : 'text-muted-foreground'}`}
          >
            Annual
            <span className="ml-2 text-xs text-primary font-semibold">Save 33%</span>
          </Label>
        </div>

        {/* Pricing Cards */}
        <div className={`grid gap-6 ${displayedPlans.length === 2 ? 'md:grid-cols-2 max-w-3xl mx-auto' : 'md:grid-cols-3'}`}>
          {displayedPlans.map((plan, index) => {
            const Icon = plan.icon;
            const isCurrentPlan = subscriptionPlan === plan.id;
            
            return (
              <div
                key={plan.id}
                className={`bento-box relative animate-fade-in-up ${
                  plan.popular ? 'glow-sage border-primary/50' : ''
                }`}
                style={{ animationDelay: `${index * 100}ms` }}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="bg-primary text-primary-foreground text-xs font-semibold px-3 py-1 rounded-full">
                      Most Popular
                    </span>
                  </div>
                )}

                <div className="text-center mb-6">
                  <div className={`inline-flex items-center justify-center rounded-2xl p-3 mb-4 ${
                    plan.popular ? 'bg-primary/20' : 'bg-muted/50'
                  }`}>
                    <Icon className={`h-6 w-6 ${plan.popular ? 'text-primary' : 'text-muted-foreground'}`} />
                  </div>
                  <h3 className="text-xl font-bold text-foreground">{plan.name}</h3>
                  <p className="text-sm text-muted-foreground mt-1">{plan.description}</p>
                </div>

                <div className="text-center mb-6">
                  <span className="text-4xl font-bold text-foreground">{plan.price}</span>
                  <span className="text-muted-foreground">{plan.period}</span>
                </div>

                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-3 text-sm">
                      <div className={`rounded-full p-1 ${plan.popular ? 'bg-primary/20' : 'bg-muted/50'}`}>
                        <Check className={`h-3 w-3 ${plan.popular ? 'text-primary' : 'text-muted-foreground'}`} />
                      </div>
                      <span className="text-foreground">{feature}</span>
                    </li>
                  ))}
                </ul>

                <Button
                  className={`w-full rounded-xl py-6 ${
                    plan.popular ? 'gradient-sage text-primary-foreground' : ''
                  }`}
                  variant={plan.variant}
                  disabled={isCurrentPlan || (isLoading && plan.id !== 'free')}
                  onClick={() => handleSelectPlan(plan.id)}
                >
                  {isLoading && plan.id !== 'free' ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : null}
                  {plan.cta}
                </Button>
              </div>
            );
          })}
        </div>

        {/* Back to Dashboard */}
        <div className="text-center mt-12">
          <Link to="/">
            <Button variant="ghost" className="text-muted-foreground">
              ← Back to Dashboard
            </Button>
          </Link>
        </div>
      </main>
    </div>
  );
};

export default Pricing;
