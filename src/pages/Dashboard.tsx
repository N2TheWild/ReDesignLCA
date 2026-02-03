import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Recycle, BookOpen, Plus, ArrowUpRight } from 'lucide-react';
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
    <div className="min-h-screen bg-background">
      <main className="container max-w-5xl mx-auto px-6 py-12">
        {/* Hero Section */}
        <div className="mb-12">
          <div className="border border-foreground bg-card p-8 md:p-10">
            <div className="flex items-start justify-between mb-6">
              <div>
                <span className="code-label block mb-2">Platform</span>
                <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-primary">REDESIGN LCA</h2>
              </div>
              <span className="gate-number">v1.0</span>
            </div>

            <p className="text-base text-muted-foreground max-w-xl mb-8 leading-relaxed">
              Validate the environmental impact of your product redesigns with LCA-based analysis. 
              Compare materials, manufacturing, and coatings to quantify carbon savings.
            </p>
            
            <CreateProjectDialog onProjectCreated={(id) => setSelectedProjectId(id)} />
          </div>
        </div>
        
        {/* Projects Section */}
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-sm font-bold uppercase tracking-wide">Your Projects</h3>
          <span className="text-xs text-muted-foreground">{projects.length} project{projects.length !== 1 ? 's' : ''}</span>
        </div>

        {isLoading ? (
          <div className="border border-foreground/30 p-12 text-center">
            <span className="text-muted-foreground text-sm">Loading projects...</span>
          </div>
        ) : projects.length === 0 ? (
          <div className="border border-foreground bg-card">
            {/* Empty state */}
            <div className="p-8 md:p-10">
              <div className="flex items-center gap-3 mb-6">
                <div className="bg-primary/10 p-3">
                  <Recycle className="h-6 w-6 text-primary" strokeWidth={2} />
                </div>
                <div>
                  <span className="code-label block">Get Started</span>
                  <h3 className="text-xl font-bold tracking-tight">Create Your First Project</h3>
                </div>
              </div>
              
              <p className="text-muted-foreground mb-8 max-w-md">
                Transform your sustainable design decisions into data-backed validation reports.
              </p>

              <div className="grid md:grid-cols-3 gap-6 mb-8">
                <div>
                  <span className="code-label block mb-2">01</span>
                  <h4 className="font-bold mb-1">Define Baseline</h4>
                  <p className="text-xs text-muted-foreground">Set up your legacy product materials and processes</p>
                </div>
                <div>
                  <span className="code-label block mb-2">02</span>
                  <h4 className="font-bold mb-1">Design Alternative</h4>
                  <p className="text-xs text-muted-foreground">Add your proposed sustainable redesign</p>
                </div>
                <div>
                  <span className="code-label block mb-2">03</span>
                  <h4 className="font-bold mb-1">Generate Report</h4>
                  <p className="text-xs text-muted-foreground">Get side-by-side comparison with savings data</p>
                </div>
              </div>

              <CreateProjectDialog 
                onProjectCreated={(id) => setSelectedProjectId(id)}
                trigger={
                  <Button className="bg-primary text-primary-foreground font-medium gap-2">
                    <Plus className="h-4 w-4" />
                    Create First Project
                    <ArrowUpRight className="h-4 w-4" />
                  </Button>
                }
              />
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
