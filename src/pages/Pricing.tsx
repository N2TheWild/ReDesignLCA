import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Recycle, Check, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useUserStore, SubscriptionPlan } from '@/stores/userStore';
import { useCheckout } from '@/hooks/useCheckout';
import { SEO } from '@/components/SEO';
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
      features: [
        '1 validation project',
        'Basic LCA calculations',
        'Material database access',
        'Legacy vs Proposed comparison',
      ],
      cta: subscriptionPlan === 'free' ? 'Current Plan' : 'Downgrade',
    },
    {
      id: 'monthly' as SubscriptionPlan,
      name: 'Pro Monthly',
      price: '$20',
      period: '/month',
      description: 'For active product designers',
      features: [
        'Unlimited projects',
        'PDF export reports',
        'Advanced comparison charts',
        'Priority email support',
        'Full manufacturing data',
      ],
      cta: subscriptionPlan === 'monthly' ? 'Current Plan' : 'Upgrade',
      popular: !isAnnual,
    },
    {
      id: 'annual' as SubscriptionPlan,
      name: 'Pro Annual',
      price: '$160',
      period: '/year',
      description: 'Best value — save 33%',
      features: [
        'Everything in Monthly',
        'Early access to new data',
        'New manufacturing processes',
        'Beta feature access',
        'Priority support',
      ],
      cta: subscriptionPlan === 'annual' ? 'Current Plan' : 'Upgrade',
      popular: isAnnual,
    },
  ];

  const displayedPlans = isAnnual 
    ? plans.filter(p => p.id !== 'monthly')
    : plans.filter(p => p.id !== 'annual');

  return (
    <>
      <SEO
        title="Pricing - ReDesign LCA Plans for Sustainable Product Design"
        description="Choose your ReDesign LCA plan. Free tier for basic validation, Pro for unlimited projects with PDF exports and full material database access. Start measuring environmental impact today."
        keywords="LCA software pricing, life cycle assessment tool cost, sustainable design software, environmental impact tool, product design sustainability, carbon footprint calculator pricing"
        canonicalPath="/pricing"
        noIndex={false}
      />
      <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-foreground bg-card sticky top-0 z-10">
        <div className="container max-w-5xl mx-auto px-6 py-4">
          <Link to="/" className="flex items-center gap-3 justify-center hover:opacity-70 transition-opacity">
            <div className="bg-primary p-2">
              <Recycle className="h-4 w-4 text-primary-foreground" strokeWidth={2} />
            </div>
            <h1 className="text-lg font-bold tracking-tight">REDESIGN LCA</h1>
          </Link>
        </div>
      </header>

      <main className="container max-w-4xl mx-auto px-6 py-16">
        {/* Hero */}
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold tracking-tight mb-3">Simple Pricing</h2>
          <p className="text-muted-foreground">
            Choose the plan that fits your needs
          </p>
        </div>

        {/* Billing Toggle */}
        <div className="flex items-center justify-center gap-4 mb-12">
          <Label 
            htmlFor="billing-toggle" 
            className={`text-sm font-medium ${!isAnnual ? 'text-foreground' : 'text-muted-foreground'}`}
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
            className={`text-sm font-medium ${isAnnual ? 'text-foreground' : 'text-muted-foreground'}`}
          >
            Annual
            <span className="ml-2 text-xs text-primary font-medium">Save 33%</span>
          </Label>
        </div>

        {/* Pricing Cards */}
        <div className={`grid gap-6 ${displayedPlans.length === 2 ? 'md:grid-cols-2 max-w-2xl mx-auto' : 'md:grid-cols-3'}`}>
          {displayedPlans.map((plan) => {
            const isCurrentPlan = subscriptionPlan === plan.id;
            
            return (
              <div
                key={plan.id}
                className={`border bg-card p-6 relative ${
                  plan.popular ? 'border-primary' : 'border-foreground/30'
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-4">
                    <span className="bg-primary text-primary-foreground text-xs font-medium px-3 py-1">
                      Popular
                    </span>
                  </div>
                )}

                <div className="mb-6">
                  <h3 className="text-lg font-bold mb-1">{plan.name}</h3>
                  <p className="text-xs text-muted-foreground">{plan.description}</p>
                </div>

                <div className="mb-6">
                  <span className="text-3xl font-bold">{plan.price}</span>
                  <span className="text-muted-foreground text-sm">{plan.period}</span>
                </div>

                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-sm">
                      <Check className={`h-4 w-4 mt-0.5 flex-shrink-0 ${plan.popular ? 'text-primary' : 'text-muted-foreground'}`} />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                <Button
                  className={`w-full ${
                    plan.popular 
                      ? 'bg-primary text-primary-foreground' 
                      : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                  }`}
                  disabled={isCurrentPlan || (isLoading && plan.id !== 'free')}
                  onClick={() => handleSelectPlan(plan.id)}
                >
                  {isLoading && plan.id !== 'free' ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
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
            <Button variant="ghost" className="text-muted-foreground text-sm">
              ← Back to Dashboard
            </Button>
          </Link>
        </div>
      </main>
    </div>
    </>
  );
};

export default Pricing;
