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
    <div className="min-h-screen bg-background manifest-grid">
      <main className="container max-w-5xl mx-auto px-6 py-12">
        {/* Hero Section - Manifest Style */}
        <div className="mb-12">
          <div className="border-2 border-foreground bg-card p-8 md:p-10 relative">
            {/* Corner Metadata */}
            <span className="corner-tl code-label">SYS.MANIFEST</span>
            <span className="corner-tr gate-number">v1.0</span>
            
            <div className="pt-6">
              <div className="flex items-start justify-between mb-8">
                <div>
                  <span className="code-label block mb-3">PLATFORM // LCA-VALIDATION</span>
                  <h2 className="hero-metric text-foreground">REDESIGN<span className="text-primary">LCA</span></h2>
                </div>
              </div>

              <div className="divider-dashed my-8" />

              <p className="text-sm text-muted-foreground max-w-xl mb-8 leading-relaxed uppercase tracking-wide">
                Validate the environmental impact of your product redesigns with LCA-based analysis. 
                Compare materials, manufacturing, and coatings to quantify carbon savings.
              </p>
              
              <CreateProjectDialog onProjectCreated={(id) => setSelectedProjectId(id)} />
            </div>
          </div>
        </div>
        
        {/* Projects Section - Inspection Tags */}
        <div className="flex items-center justify-between mb-6 border-b-2 border-foreground pb-4">
          <div className="flex items-center gap-4">
            <span className="gate-number">PRJ</span>
            <h3 className="text-sm font-bold uppercase tracking-widest">Your Projects</h3>
          </div>
          <span className="code-label">{projects.length} RECORD{projects.length !== 1 ? 'S' : ''}</span>
        </div>

        {isLoading ? (
          <div className="border-2 border-foreground p-12 text-center bg-card">
            <span className="text-muted-foreground text-xs uppercase tracking-widest">Loading manifests...</span>
          </div>
        ) : projects.length === 0 ? (
          <div className="border-2 border-foreground bg-card relative">
            {/* Corner Metadata */}
            <span className="corner-tl code-label">INIT.GUIDE</span>
            <span className="corner-tr badge-orange">NEW</span>
            
            {/* Empty state */}
            <div className="p-8 md:p-10 pt-12">
              <div className="flex items-center gap-4 mb-8">
                <div className="bg-foreground p-3">
                  <Recycle className="h-6 w-6 text-background" strokeWidth={2.5} />
                </div>
                <div>
                  <span className="code-label block">GETTING STARTED</span>
                  <h3 className="text-xl font-bold tracking-tight uppercase">Create Your First Project</h3>
                </div>
              </div>
              
              <p className="text-muted-foreground mb-8 max-w-md text-sm uppercase tracking-wide">
                Transform your sustainable design decisions into data-backed validation reports.
              </p>

              <div className="divider-dashed my-8" />

              <div className="grid md:grid-cols-3 gap-8 mb-8">
                <div className="border-l-2 border-foreground pl-4">
                  <span className="gate-number mb-3 inline-block">01</span>
                  <h4 className="font-bold mb-2 uppercase text-sm">Define Baseline</h4>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Set up your legacy product materials and processes</p>
                </div>
                <div className="border-l-2 border-foreground pl-4">
                  <span className="gate-number mb-3 inline-block">02</span>
                  <h4 className="font-bold mb-2 uppercase text-sm">Design Alternative</h4>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Add your proposed sustainable redesign</p>
                </div>
                <div className="border-l-2 border-foreground pl-4">
                  <span className="gate-number mb-3 inline-block">03</span>
                  <h4 className="font-bold mb-2 uppercase text-sm">Generate Report</h4>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Get side-by-side comparison with savings data</p>
                </div>
              </div>

              <div className="divider-solid my-8" />

              <CreateProjectDialog 
                onProjectCreated={(id) => setSelectedProjectId(id)}
                trigger={
                  <Button className="btn-industrial-orange gap-3 text-sm">
                    <Plus className="h-4 w-4" strokeWidth={2.5} />
                    Create First Project
                    <span className="arrow-right" />
                  </Button>
                }
              />
            </div>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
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
