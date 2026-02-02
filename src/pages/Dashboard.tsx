import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Recycle, LayoutDashboard, BookOpen, Target, RefreshCw, Database, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useProjects } from '@/hooks/useProjects';
import { CreateProjectDialog } from '@/components/dashboard/CreateProjectDialog';
import { ProjectCard } from '@/components/dashboard/ProjectCard';
import { ProjectDetail } from '@/components/dashboard/ProjectDetail';

const Dashboard = () => {
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const { data: projects = [], isLoading } = useProjects();

  if (selectedProjectId) {
    return (
      <div className="min-h-screen gradient-industrial">
        <header className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-10">
          <div className="container max-w-6xl mx-auto px-4 py-4">
            <div className="flex items-center gap-3">
              <div className="rounded-lg gradient-sage p-2">
                <Recycle className="h-5 w-5 text-primary-foreground" strokeWidth={1.5} />
              </div>
              <h1 className="text-xl font-bold text-foreground tracking-tight">RedesignLab</h1>
            </div>
          </div>
        </header>

        <main className="container max-w-6xl mx-auto px-4 py-8">
          <ProjectDetail
            projectId={selectedProjectId}
            onBack={() => setSelectedProjectId(null)}
          />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen gradient-industrial">
      {/* Header */}
      <header className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="container max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-lg gradient-sage p-2">
                <Recycle className="h-5 w-5 text-primary-foreground" strokeWidth={1.5} />
              </div>
              <h1 className="text-xl font-bold text-foreground tracking-tight">RedesignLab</h1>
            </div>
            <CreateProjectDialog />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container max-w-6xl mx-auto px-4 py-8">
        <h2 className="text-3xl font-bold text-foreground tracking-tight mb-2">RedesignLab</h2>
        <p className="text-muted-foreground mb-8">Validate the environmental impact of your product redesigns</p>
        
        <div className="flex items-center gap-3 mb-6">
          <LayoutDashboard className="h-5 w-5 text-muted-foreground" />
          <h3 className="text-lg font-semibold text-foreground">Your Projects</h3>
        </div>

        {isLoading ? (
          <div className="text-center py-12 text-muted-foreground">
            Loading projects...
          </div>
        ) : projects.length === 0 ? (
          <div className="animate-fade-in">
            {/* Welcome Card */}
            <div className="rounded-2xl border-2 border-primary/50 bg-card p-8 md:p-10 shadow-sm">
              {/* Header */}
              <div className="text-center mb-10">
                <div className="inline-flex items-center justify-center rounded-full bg-primary/10 p-3 mb-4">
                  <Recycle className="h-8 w-8 text-primary" strokeWidth={1.5} />
                </div>
                <h3 className="text-2xl md:text-3xl font-bold text-foreground tracking-tight mb-2">
                  Validate Your Design's Impact.
                </h3>
                <p className="text-muted-foreground max-w-lg mx-auto">
                  Transform your sustainable design decisions into data-backed validation reports.
                </p>
              </div>

              {/* 3-Column Layout */}
              <div className="grid gap-6 md:grid-cols-3 mb-10">
                {/* Column 1: Why */}
                <div className="rounded-xl border border-border bg-muted/30 p-6 text-center md:text-left">
                  <div className="inline-flex items-center justify-center rounded-lg bg-primary/10 p-2 mb-4">
                    <Target className="h-5 w-5 text-primary" />
                  </div>
                  <h4 className="font-semibold text-foreground mb-2">Data-Driven Design.</h4>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Stop guessing. Use vetted LCA data to justify your material choices to stakeholders and clients.
                  </p>
                </div>

                {/* Column 2: How */}
                <div className="rounded-xl border border-border bg-muted/30 p-6 text-center md:text-left">
                  <div className="inline-flex items-center justify-center rounded-lg bg-primary/10 p-2 mb-4">
                    <RefreshCw className="h-5 w-5 text-primary" />
                  </div>
                  <h4 className="font-semibold text-foreground mb-2">The Validation Loop.</h4>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Establish a legacy baseline, iterate your design in the lab, and generate a side-by-side comparison report.
                  </p>
                </div>

                {/* Column 3: What */}
                <div className="rounded-xl border border-border bg-muted/30 p-6 text-center md:text-left">
                  <div className="inline-flex items-center justify-center rounded-lg bg-primary/10 p-2 mb-4">
                    <Database className="h-5 w-5 text-primary" />
                  </div>
                  <h4 className="font-semibold text-foreground mb-2">Vetted Sources.</h4>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Calculations are powered by ICE, IDEMAT, and Ecoinvent data, adhering to ISO 14040/44 standards.
                  </p>
                </div>
              </div>

              {/* CTA */}
              <div className="text-center">
                <CreateProjectDialog 
                  trigger={
                    <Button size="lg" className="px-8 py-6 text-base font-semibold">
                      <Plus className="h-5 w-5 mr-2" />
                      Create Your First Validation Project
                    </Button>
                  }
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onSelect={setSelectedProjectId}
              />
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card/50 mt-auto">
        <div className="container max-w-6xl mx-auto px-4 py-6">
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
