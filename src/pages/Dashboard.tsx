import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Recycle, LayoutDashboard, BookOpen } from 'lucide-react';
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
              <div>
                <h1 className="text-lg font-semibold text-foreground">LCA Validation Tool</h1>
                <p className="text-xs text-muted-foreground">Material Impact Analysis</p>
              </div>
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
              <div>
                <h1 className="text-lg font-semibold text-foreground">LCA Validation Tool</h1>
                <p className="text-xs text-muted-foreground">Material Impact Analysis</p>
              </div>
            </div>
            <CreateProjectDialog />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-6">
          <LayoutDashboard className="h-5 w-5 text-muted-foreground" />
          <h2 className="text-lg font-semibold text-foreground">Your Projects</h2>
        </div>

        {isLoading ? (
          <div className="text-center py-12 text-muted-foreground">
            Loading projects...
          </div>
        ) : projects.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-muted/20 p-12 text-center">
            <Recycle className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" strokeWidth={1} />
            <p className="text-muted-foreground">No projects yet</p>
            <p className="text-sm text-muted-foreground/70 mt-1">
              Create your first LCA validation project to get started
            </p>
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
