import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Recycle, LayoutDashboard, BookOpen, Target, RefreshCw, Database, Plus, ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useProjects } from '@/hooks/useProjects';
import { CreateProjectDialog } from '@/components/dashboard/CreateProjectDialog';
import { ProjectCard } from '@/components/dashboard/ProjectCard';
import { ProjectDetail } from '@/components/dashboard/ProjectDetail';

// Barcode decoration
const Barcode = ({ className }: { className?: string }) => {
  const bars = Array.from({ length: 32 }, () => ({
    height: Math.random() > 0.3 ? Math.random() * 16 + 8 : 24,
    width: Math.random() > 0.5 ? 2 : 1,
  }));
  
  return (
    <div className={`flex items-end gap-px ${className}`}>
      {bars.map((bar, i) => (
        <div key={i} className="bg-foreground" style={{ height: bar.height, width: bar.width }} />
      ))}
    </div>
  );
};

const Dashboard = () => {
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const { data: projects = [], isLoading } = useProjects();

  const currentDate = new Date().toISOString().split('T')[0].replace(/-/g, '.');

  if (selectedProjectId) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b-2 border-foreground bg-card sticky top-0 z-10">
          <div className="container max-w-7xl mx-auto px-4 py-4">
            <div 
              className="flex items-center gap-3 justify-center cursor-pointer hover:opacity-80 transition-opacity"
              onClick={() => setSelectedProjectId(null)}
            >
              <div className="bg-primary p-2">
                <Recycle className="h-5 w-5 text-primary-foreground" strokeWidth={3} />
              </div>
              <h1 className="text-xl font-extrabold uppercase tracking-tight">REDESIGN_LCA</h1>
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
      {/* Grid background */}
      <div className="fixed inset-0 grid-lines opacity-30 pointer-events-none" />

      {/* Main Content */}
      <main className="container max-w-7xl mx-auto px-4 py-12 relative">
        {/* Hero Section */}
        <div className="mb-12 animate-fade-in">
          <div className="brutalist-box p-8 md:p-12">
            {/* Header strip */}
            <div className="flex items-start justify-between mb-8 pb-6 border-b-2 border-dashed border-foreground">
              <div>
                <span className="code-label block mb-2">PLATFORM</span>
                <h2 className="hero-metric text-primary">REDESIGN_LCA</h2>
              </div>
              <div className="text-right">
                <span className="code-label block mb-1">DATE</span>
                <span className="font-bold">{currentDate}</span>
                <span className="code-label block mt-2">STATUS</span>
                <span className="gate-number">ACTIVE</span>
              </div>
            </div>

            <p className="text-lg font-medium max-w-2xl mb-8">
              VALIDATE THE ENVIRONMENTAL IMPACT OF YOUR PRODUCT REDESIGNS WITH LCA-BASED ANALYSIS. 
              CALCULATE MATERIAL, MANUFACTURING, AND COATINGS TO QUANTIFY CARBON SAVINGS.
            </p>
            
            <CreateProjectDialog onProjectCreated={(id) => setSelectedProjectId(id)} />
          </div>
        </div>
        
        {/* Projects Section Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <span className="gate-number">PRJ</span>
            <h3 className="text-lg font-extrabold uppercase tracking-tight">YOUR_PROJECTS</h3>
          </div>
          <span className="code-label">{projects.length} RECORD{projects.length !== 1 ? 'S' : ''}</span>
        </div>

        {isLoading ? (
          <div className="brutalist-box p-12 text-center">
            <span className="text-muted-foreground font-bold uppercase animate-pulse">LOADING_PROJECTS...</span>
          </div>
        ) : projects.length === 0 ? (
          <div className="animate-fade-in">
            {/* Welcome Card - Industrial Layout */}
            <div className="brutalist-box overflow-hidden">
              {/* Header */}
              <div className="p-8 border-b-2 border-foreground bg-secondary/30">
                <div className="flex items-center gap-4 mb-6">
                  <div className="bg-primary p-3">
                    <Recycle className="h-8 w-8 text-primary-foreground" strokeWidth={3} />
                  </div>
                  <div>
                    <span className="code-label block">MISSION</span>
                    <h3 className="text-3xl font-extrabold uppercase tracking-tight">
                      VALIDATE_YOUR_DESIGN_IMPACT
                    </h3>
                  </div>
                </div>
                <p className="text-lg font-medium max-w-xl">
                  TRANSFORM YOUR SUSTAINABLE DESIGN DECISIONS INTO DATA-BACKED VALIDATION REPORTS.
                </p>
              </div>

              {/* 3-Column Grid */}
              <div className="grid md:grid-cols-3 divide-x-2 divide-foreground">
                {/* Column 1: Why */}
                <div className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="gate-number">01</span>
                    <Target className="h-5 w-5" strokeWidth={3} />
                  </div>
                  <h4 className="text-xl font-extrabold uppercase mb-3">DATA_DRIVEN_DESIGN</h4>
                  <p className="text-sm text-muted-foreground font-medium">
                    STOP GUESSING. USE VETTED LCA DATA TO JUSTIFY YOUR MATERIAL CHOICES TO STAKEHOLDERS AND CLIENTS.
                  </p>
                </div>

                {/* Column 2: How */}
                <div className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="gate-number">02</span>
                    <RefreshCw className="h-5 w-5" strokeWidth={3} />
                  </div>
                  <h4 className="text-xl font-extrabold uppercase mb-3">VALIDATION_LOOP</h4>
                  <p className="text-sm text-muted-foreground font-medium">
                    ESTABLISH A LEGACY BASELINE, ITERATE YOUR DESIGN, AND GENERATE SIDE-BY-SIDE COMPARISON REPORTS.
                  </p>
                </div>

                {/* Column 3: What */}
                <div className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="gate-number">03</span>
                    <Database className="h-5 w-5" strokeWidth={3} />
                  </div>
                  <h4 className="text-xl font-extrabold uppercase mb-3">VETTED_SOURCES</h4>
                  <p className="text-sm text-muted-foreground font-medium">
                    CALCULATIONS POWERED BY ICE, IDEMAT, AND ECOINVENT DATA. ISO 14040/44 COMPLIANT.
                  </p>
                </div>
              </div>

              {/* CTA Section */}
              <div className="p-8 border-t-2 border-dashed border-foreground flex items-center justify-between">
                <Barcode className="h-6 opacity-40" />
                <CreateProjectDialog 
                  onProjectCreated={(id) => setSelectedProjectId(id)}
                  trigger={
                    <Button className="btn-industrial-orange gap-2">
                      <Plus className="h-5 w-5" strokeWidth={3} />
                      CREATE_FIRST_PROJECT
                      <ArrowUpRight className="h-5 w-5" strokeWidth={3} />
                    </Button>
                  }
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((project, index) => (
              <div 
                key={project.id} 
                className="animate-fade-in"
                style={{ animationDelay: `${index * 50}ms` }}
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
      <footer className="border-t-2 border-foreground bg-card mt-auto relative">
        <div className="container max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <Link 
              to="/sources" 
              className="flex items-center gap-2 text-sm font-bold uppercase hover:text-primary transition-colors"
            >
              <BookOpen className="h-4 w-4" strokeWidth={3} />
              SOURCES_&_METHODOLOGY
            </Link>
            <p className="code-label">
              DATA: ICE & IDEMAT 2026
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Dashboard;
