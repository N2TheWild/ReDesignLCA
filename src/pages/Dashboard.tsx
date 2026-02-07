import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Recycle, BookOpen, Plus, ArrowUpRight, Leaf, Layers, Cloud, Zap, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useProjects } from '@/hooks/useProjects';
import { useProjectsMetrics } from '@/hooks/useProjectsMetrics';
import { CreateProjectDialog } from '@/components/dashboard/CreateProjectDialog';
import { ProjectCard } from '@/components/dashboard/ProjectCard';
import { ProjectDetail } from '@/components/dashboard/ProjectDetail';
import { useUserStore, FREE_EDIT_LIMIT } from '@/stores/userStore';
import splashHero from '@/assets/splash-hero.png';

const Dashboard = () => {
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const { data: projects = [], isLoading } = useProjects();
  const { data: metrics } = useProjectsMetrics();
  const location = useLocation();
  
  const isPremium = useUserStore((state) => state.isPremium());
  const editCount = useUserStore((state) => state.editCount);
  const editsRemaining = useUserStore((state) => state.getEditsRemaining());
  const hasReachedEditLimit = useUserStore((state) => state.hasReachedEditLimit());

  // Reset selectedProjectId when navigating to dashboard root via sidebar
  useEffect(() => {
    if (location.key !== 'default') {
      // Navigation occurred, reset to project list view
      setSelectedProjectId(null);
    }
  }, [location.key]);

  const formatMetricValue = (value: number, type: 'percent' | 'number') => {
    if (type === 'percent') {
      return `${value.toFixed(1)}%`;
    }
    if (value >= 1000) {
      return `${(value / 1000).toFixed(1)}K`;
    }
    return value.toFixed(1);
  };

  if (selectedProjectId) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b border-foreground bg-card sticky top-0 z-10">
          <div className="container max-w-7xl mx-auto px-6 py-4">
            <div 
              className="flex items-center gap-3 justify-center cursor-pointer hover:opacity-70 transition-opacity"
              onClick={() => setSelectedProjectId(null)}
            >
              <div className="bg-primary p-2">
                <Recycle className="h-4 w-4 text-primary-foreground" strokeWidth={2} />
              </div>
              <h1 className="text-lg font-bold tracking-tight">REDESIGN LCA</h1>
            </div>
          </div>
        </header>

        <main className="container max-w-7xl mx-auto px-6 py-8">
          <ProjectDetail
            projectId={selectedProjectId}
            onBack={() => setSelectedProjectId(null)}
          />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Hero Section with Background Image */}
      <div className="relative">
        {/* Fixed Parallax Background Image */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat bg-accent"
          style={{ 
            backgroundImage: `url(${splashHero})`,
            backgroundAttachment: 'fixed'
          }}
        />
        {/* Dark Overlay */}
        <div className="absolute inset-0 bg-black/30" />
        
        {/* Content over background */}
        <div className="relative z-10">
          <div className="container max-w-5xl mx-auto px-6 pt-12 pb-16">
            {/* Hero Section - Clean Corporate */}
            <div className="mb-16">
              <div className="rounded-2xl bg-primary p-8 md:p-12 relative overflow-hidden">
                {/* Organic curve decoration */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary-foreground/5 rounded-full -translate-y-1/2 translate-x-1/2" />
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-primary-foreground/5 rounded-full translate-y-1/2 -translate-x-1/2" />
                
                <div className="relative z-10">
                  <span className="code-label text-primary-foreground/70 block mb-4">Platform</span>
                  <div className="flex items-baseline gap-3 mb-6">
                    <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-primary-foreground">
                      ReDesign LCA
                    </h1>
                    <span className="text-xs font-bold uppercase tracking-widest px-2 py-1 bg-primary-foreground/20 text-primary-foreground rounded">
                      Beta
                    </span>
                  </div>

                  <p className="text-primary-foreground/80 max-w-xl mb-8 leading-relaxed">
                    The intuitive Environmental Impact Assessment Tool for designers and engineers. Measure, analyze, and reduce the environmental impact of your products by creating a product BOM, or compare an existing product.
                  </p>
                  
                  <CreateProjectDialog onProjectCreated={(id) => setSelectedProjectId(id)} />
                </div>
              </div>
            </div>

            {/* Stats Grid - Show real metrics when data exists */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="text-center">
                {metrics?.hasProposedData ? (
                  <span className="hero-metric text-white">{formatMetricValue(metrics.carbonReduction, 'percent')}</span>
                ) : projects.length > 0 ? (
                  <span className="hero-metric text-white">—</span>
                ) : (
                  <div className="w-12 h-12 mx-auto rounded-xl bg-white/20 flex items-center justify-center">
                    <Leaf className="h-6 w-6 text-white" />
                  </div>
                )}
                <p className="text-sm font-bold text-white/80 mt-2">Carbon Reduction</p>
              </div>
              <div className="text-center">
                {metrics && metrics.materialsAnalyzed > 0 ? (
                  <span className="hero-metric text-white">{metrics.materialsAnalyzed}</span>
                ) : projects.length > 0 ? (
                  <span className="hero-metric text-white">—</span>
                ) : (
                  <div className="w-12 h-12 mx-auto rounded-xl bg-white/20 flex items-center justify-center">
                    <Layers className="h-6 w-6 text-white" />
                  </div>
                )}
                <p className="text-sm font-bold text-white/80 mt-2">Materials Analyzed</p>
              </div>
              <div className="text-center">
                {metrics?.hasProposedData && metrics.co2Saved > 0 ? (
                  <span className="hero-metric text-white">{formatMetricValue(metrics.co2Saved, 'number')}</span>
                ) : projects.length > 0 ? (
                  <span className="hero-metric text-white">—</span>
                ) : (
                  <div className="w-12 h-12 mx-auto rounded-xl bg-white/20 flex items-center justify-center">
                    <Cloud className="h-6 w-6 text-white" />
                  </div>
                )}
                <p className="text-sm font-bold text-white/80 mt-2">kg CO₂ Saved</p>
              </div>
              <div className="text-center">
                {metrics?.hasProposedData && metrics.energySaved > 0 ? (
                  <span className="hero-metric text-white">{formatMetricValue(metrics.energySaved, 'number')}</span>
                ) : projects.length > 0 ? (
                  <span className="hero-metric text-white">—</span>
                ) : (
                  <div className="w-12 h-12 mx-auto rounded-xl bg-white/20 flex items-center justify-center">
                    <Zap className="h-6 w-6 text-white" />
                  </div>
                )}
                <p className="text-sm font-bold text-white/80 mt-2">MJ Energy Saved</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Projects Section - White background below hero */}
      <main className="bg-background">
        <div className="container max-w-5xl mx-auto px-6 py-12">
          {/* Edit Limit Warning for Free Users */}
          {!isPremium && projects.length > 0 && (
            <Alert className={`mb-6 ${hasReachedEditLimit ? 'border-destructive bg-destructive/10' : 'border-primary/30 bg-primary/5'}`}>
              <AlertCircle className={`h-4 w-4 ${hasReachedEditLimit ? 'text-destructive' : 'text-primary'}`} />
              <AlertDescription className="flex items-center justify-between">
                <span>
                  {hasReachedEditLimit ? (
                    <>You've used all {FREE_EDIT_LIMIT} free edits. <strong>Upgrade to continue editing.</strong></>
                  ) : (
                    <>Free plan: <strong>{editsRemaining}</strong> of {FREE_EDIT_LIMIT} edits remaining</>
                  )}
                </span>
                <Link to="/pricing">
                  <Button size="sm" variant={hasReachedEditLimit ? "destructive" : "outline"} className="ml-4">
                    {hasReachedEditLimit ? 'Upgrade Now' : 'View Plans'}
                  </Button>
                </Link>
              </AlertDescription>
            </Alert>
          )}

          {/* Projects Section - Only show header when projects exist */}
          {projects.length > 0 && (
            <div className="mb-8">
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-bold tracking-tight">Your Projects</h3>
                <CreateProjectDialog 
                  onProjectCreated={(id) => setSelectedProjectId(id)}
                  trigger={
                    <Button size="sm" className="gap-2 bg-foreground text-background hover:bg-foreground/90">
                      <Plus className="h-4 w-4" />
                      Add Project
                    </Button>
                  }
                />
              </div>
            </div>
          )}

          {isLoading ? (
            <div className="rounded-xl border border-border p-12 text-center bg-card">
              <span className="text-muted-foreground">Loading projects...</span>
            </div>
          ) : projects.length === 0 ? (
            <div className="rounded-2xl bg-card border border-border overflow-hidden">
              {/* Empty state */}
              <div className="p-8 md:p-12">
                <span className="code-label block mb-4">How This Works</span>
                <div className="flex items-center gap-4 mb-6">
                  <div className="bg-primary/10 p-4 rounded-xl">
                    <Recycle className="h-8 w-8 text-primary" strokeWidth={1.5} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold tracking-tight">Creating Your First Project</h3>
                    <p className="text-muted-foreground">Transform sustainable design decisions into data-backed reports</p>
                  </div>
                </div>

                <div className="grid md:grid-cols-3 gap-6 my-8">
                  <div className="hydra-card p-6">
                    <span className="corner-dot corner-dot-tr" />
                    <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center mb-4">
                      <span className="text-lg font-bold text-muted-foreground">01</span>
                    </div>
                    <h4 className="font-semibold mb-2">Define Your Product</h4>
                    <p className="text-sm text-muted-foreground">Add Materials, Manufacturing Process, and Coatings</p>
                  </div>
                  <div className="hydra-card p-6">
                    <span className="corner-dot corner-dot-tr" />
                    <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center mb-4">
                      <span className="text-lg font-bold text-muted-foreground">02</span>
                    </div>
                    <h4 className="font-semibold mb-2">Design Alternative</h4>
                    <p className="text-sm text-muted-foreground">Add your proposed, lower impact redesign</p>
                  </div>
                  <div className="hydra-card p-6">
                    <span className="corner-dot corner-dot-tr" />
                    <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center mb-4">
                      <span className="text-lg font-bold text-muted-foreground">03</span>
                    </div>
                    <h4 className="font-semibold mb-2">Generate Report</h4>
                    <p className="text-sm text-muted-foreground">Get side-by-side comparison with savings data</p>
                  </div>
                </div>

                <CreateProjectDialog 
                  onProjectCreated={(id) => setSelectedProjectId(id)}
                  trigger={
                    <Button className="gap-2">
                      <Plus className="h-4 w-4" />
                      Create First Project
                      <ArrowUpRight className="h-4 w-4" />
                    </Button>
                  }
                />
              </div>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {projects.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  onSelect={setSelectedProjectId}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-foreground/20 bg-card mt-auto">
        <div className="container max-w-5xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link 
              to="/sources" 
              className="flex items-center gap-2 text-xs font-medium text-muted-foreground hover:text-primary transition-colors"
            >
              <BookOpen className="h-3 w-3" />
              Sources & Methodology
            </Link>
            <p className="text-xs text-muted-foreground">
              Data: ICE & IDEMAT 2026
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Dashboard;
