import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Recycle, LayoutDashboard, BookOpen, Target, RefreshCw, Database, Plus, LogOut, CreditCard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useProjects } from '@/hooks/useProjects';
import { CreateProjectDialog } from '@/components/dashboard/CreateProjectDialog';
import { ProjectCard } from '@/components/dashboard/ProjectCard';
import { ProjectDetail } from '@/components/dashboard/ProjectDetail';
import { useAuth } from '@/contexts/AuthContext';
import { useUserStore } from '@/stores/userStore';

const Dashboard = () => {
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const { data: projects = [], isLoading } = useProjects();
  const { user, signOut } = useAuth();
  const subscriptionPlan = useUserStore((state) => state.subscriptionPlan);

  const handleSignOut = async () => {
    await signOut();
  };

  if (selectedProjectId) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b border-border/50 bg-card/50 backdrop-blur-xl sticky top-0 z-10">
          <div className="container max-w-7xl mx-auto px-4 py-4">
            <div 
              className="flex items-center gap-3 justify-center cursor-pointer hover:opacity-80 transition-opacity"
              onClick={() => setSelectedProjectId(null)}
            >
              <div className="rounded-2xl gradient-sage p-2.5">
                <Recycle className="h-5 w-5 text-primary-foreground" strokeWidth={1.5} />
              </div>
              <h1 className="text-xl font-bold text-foreground tracking-tight">ReDesign LCA</h1>
            </div>
          </div>
        </header>

        <main className="container max-w-7xl mx-auto px-4 py-8">
          <ProjectDetail
            projectId={selectedProjectId}
            onBack={() => setSelectedProjectId(null)}
          />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-xl sticky top-0 z-10">
        <div className="container max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl gradient-sage p-2.5">
                <Recycle className="h-5 w-5 text-primary-foreground" strokeWidth={1.5} />
              </div>
              <h1 className="text-xl font-bold text-foreground tracking-tight">ReDesign LCA</h1>
            </div>
            
            <div className="flex items-center gap-3">
              {subscriptionPlan !== 'free' && (
                <span className="text-xs px-2 py-1 rounded-full bg-primary/20 text-primary font-medium">
                  {subscriptionPlan === 'annual' ? 'Annual' : 'Monthly'}
                </span>
              )}
              <Link to="/pricing">
                <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                  <CreditCard className="h-4 w-4 mr-2" />
                  Pricing
                </Button>
              </Link>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={handleSignOut}
                className="text-muted-foreground hover:text-foreground"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container max-w-7xl mx-auto px-4 py-12">
        {/* Hero Section */}
        <div className="mb-12 animate-fade-in text-center">
          <h2 className="hero-number text-gradient-sage mb-4">ReDesign LCA</h2>
          <p className="text-xl text-muted-foreground max-w-xl mx-auto mb-8">
            Validate the environmental impact of your product redesigns with LCA-based analysis by calculating material, manufacturing, and coatings to quantify carbon savings and justify design pivots to stakeholders.
          </p>
          <CreateProjectDialog />
        </div>
        
        <div className="flex items-center gap-3 mb-8">
          <LayoutDashboard className="h-5 w-5 text-muted-foreground" />
          <h3 className="text-lg font-semibold text-foreground">Your Projects</h3>
        </div>

        {isLoading ? (
          <div className="bento-box text-center py-12 text-muted-foreground animate-pulse">
            Loading projects...
          </div>
        ) : projects.length === 0 ? (
          <div className="animate-fade-in-up">
            {/* Welcome Card - Bento Layout */}
            <div className="bento-box-lg glow-sage">
              {/* Header */}
              <div className="text-center mb-12">
                <div className="inline-flex items-center justify-center rounded-2xl bg-primary/20 p-4 mb-6">
                  <Recycle className="h-10 w-10 text-primary" strokeWidth={1.5} />
                </div>
                <h3 className="hero-number text-foreground mb-4">
                  Validate Your Design's Impact.
                </h3>
                <p className="text-lg text-muted-foreground max-w-lg mx-auto">
                  Transform your sustainable design decisions into data-backed validation reports.
                </p>
              </div>

              {/* 3-Column Bento Grid */}
              <div className="grid gap-4 md:grid-cols-3 mb-12">
                {/* Column 1: Why - Large */}
                <div className="bento-box bg-impact-gwp/5 border-impact-gwp/20">
                  <div className="inline-flex items-center justify-center rounded-xl bg-impact-gwp/20 p-3 mb-4">
                    <Target className="h-6 w-6 text-impact-gwp" />
                  </div>
                  <h4 className="text-2xl font-bold text-foreground mb-3">Data-Driven Design.</h4>
                  <p className="text-muted-foreground leading-relaxed">
                    Stop guessing. Use vetted LCA data to justify your material choices to stakeholders and clients.
                  </p>
                </div>

                {/* Column 2: How */}
                <div className="bento-box bg-info/5 border-info/20">
                  <div className="inline-flex items-center justify-center rounded-xl bg-info/20 p-3 mb-4">
                    <RefreshCw className="h-6 w-6 text-info" />
                  </div>
                  <h4 className="text-2xl font-bold text-foreground mb-3">The Validation Loop.</h4>
                  <p className="text-muted-foreground leading-relaxed">
                    Establish a legacy baseline, iterate your design in the lab, and generate a side-by-side comparison report.
                  </p>
                </div>

                {/* Column 3: What */}
                <div className="bento-box bg-impact-toxicity/5 border-impact-toxicity/20">
                  <div className="inline-flex items-center justify-center rounded-xl bg-impact-toxicity/20 p-3 mb-4">
                    <Database className="h-6 w-6 text-impact-toxicity" />
                  </div>
                  <h4 className="text-2xl font-bold text-foreground mb-3">Vetted Sources.</h4>
                  <p className="text-muted-foreground leading-relaxed">
                    Calculations are powered by ICE, IDEMAT, and Ecoinvent data, adhering to ISO 14040/44 standards.
                  </p>
                </div>
              </div>

              {/* CTA */}
              <div className="text-center">
                <CreateProjectDialog 
                  trigger={
                    <Button size="lg" className="px-10 py-7 text-lg font-semibold rounded-2xl gradient-sage text-primary-foreground hover:opacity-90 transition-opacity">
                      <Plus className="h-6 w-6 mr-3" />
                      Create Your First Validation Project
                    </Button>
                  }
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((project, index) => (
              <div 
                key={project.id} 
                className="animate-fade-in-up"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <ProjectCard
                  project={project}
                  onSelect={setSelectedProjectId}
                />
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-border/50 bg-card/30 mt-auto">
        <div className="container max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-center gap-6">
            <Link 
              to="/sources" 
              className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
            >
              <BookOpen className="h-4 w-4" />
              Sources & Methodology
            </Link>
            <span className="text-muted-foreground/30">•</span>
            <p className="text-xs text-muted-foreground">
              Data from ICE & IDEMAT 2026
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Dashboard;
