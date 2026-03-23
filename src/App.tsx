import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import Dashboard from "./pages/Dashboard";
import Index from "./pages/Index";
import Sources from "./pages/Sources";
import Pricing from "./pages/Pricing";
import MaterialLibrary from "./pages/MaterialLibrary";
import CoatingsLibrary from "./pages/CoatingsLibrary";
import ManufacturingLibrary from "./pages/ManufacturingLibrary";
import SubassemblyLibrary from "./pages/SubassemblyLibrary";
import Questions from "./pages/Questions";
import Profile from "./pages/Profile";
import Auth from "./pages/Auth";
import Splash from "./pages/Splash";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import MaterialAdvisor from "./pages/MaterialAdvisor";
import About from "./pages/About";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

// Protected route wrapper with sidebar layout
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    );
  }
  
  if (!user) {
    return <Navigate to="/splash" replace />;
  }
  
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AppSidebar />
        <main className="flex-1 flex flex-col">
          <header className="h-12 flex items-center border-b border-border/50 bg-card/50 backdrop-blur-xl sticky top-0 z-10 md:hidden">
            <SidebarTrigger className="ml-2" />
          </header>
          <div className="flex-1">
            {children}
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
};

const AppRoutes = () => (
  <Routes>
    <Route path="/splash" element={<Splash />} />
    <Route path="/auth" element={<Auth />} />
    <Route path="/forgot-password" element={<ForgotPassword />} />
    <Route path="/reset-password" element={<ResetPassword />} />
    <Route path="/" element={
      <ProtectedRoute>
        <Dashboard />
      </ProtectedRoute>
    } />
    <Route path="/library" element={
      <ProtectedRoute>
        <MaterialLibrary />
      </ProtectedRoute>
    } />
    <Route path="/coatings" element={
      <ProtectedRoute>
        <CoatingsLibrary />
      </ProtectedRoute>
    } />
    <Route path="/processes" element={
      <ProtectedRoute>
        <ManufacturingLibrary />
      </ProtectedRoute>
    } />
    <Route path="/subassemblies" element={
      <ProtectedRoute>
        <SubassemblyLibrary />
      </ProtectedRoute>
    } />
    <Route path="/calculator" element={
      <ProtectedRoute>
        <Index />
      </ProtectedRoute>
    } />
    <Route path="/sources" element={
      <ProtectedRoute>
        <Sources />
      </ProtectedRoute>
    } />
    <Route path="/about" element={
      <ProtectedRoute>
        <About />
      </ProtectedRoute>
    } />
    <Route path="/advisor" element={
      <ProtectedRoute>
        <MaterialAdvisor />
      </ProtectedRoute>
    } />
    <Route path="/pricing" element={
      <ProtectedRoute>
        <Pricing />
      </ProtectedRoute>
    } />
    <Route path="/questions" element={
      <ProtectedRoute>
        <Questions />
      </ProtectedRoute>
    } />
    <Route path="/profile" element={
      <ProtectedRoute>
        <Profile />
      </ProtectedRoute>
    } />
    {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
    <Route path="*" element={<NotFound />} />
  </Routes>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
