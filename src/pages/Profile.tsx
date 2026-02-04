import { useState } from 'react';
import { User, Mail, Calendar, CreditCard, Crown, Shield, ExternalLink, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { useUserStore, SubscriptionPlan } from '@/stores/userStore';
import { useCustomerPortal } from '@/hooks/useCustomerPortal';
import { useCheckout } from '@/hooks/useCheckout';
import { format } from 'date-fns';

const getPlanDetails = (plan: SubscriptionPlan) => {
  switch (plan) {
    case 'annual':
      return {
        name: 'Pro Annual',
        price: '$160/year',
        features: ['Unlimited projects', 'PDF exports', 'Early access to new data'],
        badge: 'bg-gold/20 text-gold border-gold/30',
      };
    case 'monthly':
      return {
        name: 'Pro Monthly',
        price: '$20/month',
        features: ['Unlimited projects', 'PDF exports'],
        badge: 'bg-primary/20 text-primary border-primary/30',
      };
    default:
      return {
        name: 'Free',
        price: 'Free',
        features: ['1 project', 'Basic features'],
        badge: 'bg-muted text-muted-foreground border-border',
      };
  }
};

const Profile = () => {
  const { user } = useAuth();
  const subscriptionPlan = useUserStore((state) => state.subscriptionPlan);
  const isPremium = useUserStore((state) => state.isPremium());
  const { openCustomerPortal, isLoading: isPortalLoading } = useCustomerPortal();
  const { initiateCheckout, isLoading: isCheckoutLoading } = useCheckout();

  const planDetails = getPlanDetails(subscriptionPlan);
  const accountCreated = user?.created_at ? new Date(user.created_at) : null;

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto p-6 md:p-8 space-y-8">
        {/* Page Header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground">Account Settings</h1>
          <p className="text-muted-foreground mt-1">Manage your account and subscription</p>
        </div>

        {/* Account Information */}
        <Card className="hydra-card">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-primary/10">
                <User className="h-5 w-5 text-primary" />
              </div>
              <div>
                <CardTitle className="text-lg">Account Information</CardTitle>
                <CardDescription>Your personal account details</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-1">
                <label className="text-xs uppercase tracking-wide text-muted-foreground font-medium">
                  Email Address
                </label>
                <div className="flex items-center gap-2 text-foreground">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span>{user?.email || 'Not available'}</span>
                </div>
              </div>
              
              <div className="space-y-1">
                <label className="text-xs uppercase tracking-wide text-muted-foreground font-medium">
                  Account Created
                </label>
                <div className="flex items-center gap-2 text-foreground">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span>
                    {accountCreated ? format(accountCreated, 'MMMM d, yyyy') : 'Unknown'}
                  </span>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs uppercase tracking-wide text-muted-foreground font-medium">
                  User ID
                </label>
                <div className="flex items-center gap-2 text-foreground">
                  <Shield className="h-4 w-4 text-muted-foreground" />
                  <span className="font-mono text-sm truncate">{user?.id || 'N/A'}</span>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs uppercase tracking-wide text-muted-foreground font-medium">
                  Email Verified
                </label>
                <div className="flex items-center gap-2">
                  {user?.email_confirmed_at ? (
                    <Badge variant="outline" className="bg-success/10 text-success border-success/30">
                      Verified
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="bg-warning/10 text-warning border-warning/30">
                      Pending
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Subscription & Billing */}
        <Card className="hydra-card">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-gold/10">
                <Crown className="h-5 w-5 text-gold" />
              </div>
              <div className="flex-1">
                <CardTitle className="text-lg">Subscription & Billing</CardTitle>
                <CardDescription>Manage your subscription plan</CardDescription>
              </div>
              <Badge variant="outline" className={planDetails.badge}>
                {planDetails.name}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Current Plan */}
            <div className="p-4 rounded-xl bg-muted/30 border border-border">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-foreground">{planDetails.name}</h3>
                  <p className="text-2xl font-bold text-primary">{planDetails.price}</p>
                </div>
                {isPremium && (
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-gold/10 border border-gold/30">
                    <Crown className="h-4 w-4 text-gold" />
                    <span className="text-sm font-medium text-gold">Active</span>
                  </div>
                )}
              </div>
              <ul className="space-y-1">
                {planDetails.features.map((feature, index) => (
                  <li key={index} className="text-sm text-muted-foreground flex items-center gap-2">
                    <span className="w-1 h-1 rounded-full bg-primary" />
                    {feature}
                  </li>
                ))}
              </ul>
            </div>

            <Separator />

            {/* Billing Actions */}
            <div className="space-y-4">
              <h4 className="text-sm font-medium text-foreground">Billing Management</h4>
              
              {isPremium ? (
                <div className="space-y-3">
                  <p className="text-sm text-muted-foreground">
                    Manage your subscription, update payment methods, view invoices, or cancel your plan through the Stripe Customer Portal.
                  </p>
                  <Button 
                    onClick={openCustomerPortal}
                    disabled={isPortalLoading}
                    className="w-full sm:w-auto"
                    variant="outline"
                  >
                    {isPortalLoading ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <CreditCard className="h-4 w-4 mr-2" />
                    )}
                    Manage Billing & Cancel Subscription
                    <ExternalLink className="h-3 w-3 ml-2" />
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-sm text-muted-foreground">
                    Upgrade to Pro to unlock unlimited projects, PDF exports, and more.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <Button 
                      onClick={() => initiateCheckout('monthly')}
                      disabled={isCheckoutLoading}
                      variant="outline"
                    >
                      {isCheckoutLoading ? (
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      ) : null}
                      Upgrade Monthly — $20/mo
                    </Button>
                    <Button 
                      onClick={() => initiateCheckout('annual')}
                      disabled={isCheckoutLoading}
                      variant="lime"
                    >
                      {isCheckoutLoading ? (
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <Crown className="h-4 w-4 mr-2" />
                      )}
                      Upgrade Annual — $160/yr (Save 33%)
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Security Section */}
        <Card className="hydra-card">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-info/10">
                <Shield className="h-5 w-5 text-info" />
              </div>
              <div>
                <CardTitle className="text-lg">Security</CardTitle>
                <CardDescription>Account security settings</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Your account is secured with email and password authentication. 
              To change your password, use the "Forgot Password" option on the login screen.
            </p>
            <div className="flex items-center gap-2 text-sm">
              <div className="w-2 h-2 rounded-full bg-success" />
              <span className="text-muted-foreground">Password authentication enabled</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Profile;
