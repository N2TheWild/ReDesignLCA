import { Link, useLocation } from 'react-router-dom';
import { Recycle, LayoutDashboard, ArrowLeftRight, BookOpen, CreditCard, LogOut, Crown, Library, Paintbrush, HelpCircle, UserCircle, Factory, Box, Sparkles, Lock, Info } from 'lucide-react';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useUserStore } from '@/stores/userStore';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

const navItems = [
  { title: 'Dashboard', url: '/', icon: LayoutDashboard },
  { title: 'Material Library', url: '/library', icon: Library },
  { title: 'Coatings Library', url: '/coatings', icon: Paintbrush },
  { title: 'Process Library', url: '/processes', icon: Factory },
  { title: 'Subassembly Library', url: '/subassemblies', icon: Box },
  { title: 'Compare Materials', url: '/calculator', icon: ArrowLeftRight },
  { title: 'Material Advisor', url: '/advisor', icon: Sparkles, proOnly: true },
  { title: 'Sources', url: '/sources', icon: BookOpen },
  { title: 'About This Tool', url: '/about', icon: Info },
  { title: 'Pricing', url: '/pricing', icon: CreditCard },
];

const bottomNavItems = [
  { title: 'Questions?', url: '/questions', icon: HelpCircle },
  { title: 'Account', url: '/profile', icon: UserCircle },
];

export function AppSidebar() {
  const location = useLocation();
  const { user, signOut } = useAuth();
  const isPremium = useUserStore((state) => state.isPremium());

  const handleSignOut = async () => {
    await signOut();
  };

  return (
    <Sidebar className="border-r border-sidebar-border">
      {/* Header with Logo */}
      <SidebarHeader className="p-4">
        <Link to="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
          <div className="rounded-2xl gradient-sage p-2.5">
            <Recycle className="h-5 w-5 text-primary-foreground" strokeWidth={1.5} />
          </div>
          <span className="text-lg font-bold text-sidebar-foreground tracking-tight">ReDesign LCA</span>
        </Link>
      </SidebarHeader>

      <SidebarSeparator />

      {/* Navigation */}
      <SidebarContent className="flex flex-col">
        <SidebarGroup className="flex-1">
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
                const isActive = location.pathname === item.url;
                const isLocked = item.proOnly && !isPremium;
                
                if (isLocked) {
                  return (
                    <SidebarMenuItem key={item.title}>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <div className="flex items-center gap-3 px-3 py-2 rounded-md opacity-40 cursor-not-allowed select-none">
                            <item.icon className="h-4 w-4" />
                            <span className="flex-1">{item.title}</span>
                            <Lock className="h-3 w-3" />
                          </div>
                        </TooltipTrigger>
                        <TooltipContent side="right">
                          <p className="text-xs">Pro feature — upgrade to unlock</p>
                        </TooltipContent>
                      </Tooltip>
                    </SidebarMenuItem>
                  );
                }

                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild isActive={isActive}>
                      <Link to={item.url} className="flex items-center gap-3">
                        <item.icon className="h-4 w-4" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Bottom Nav Items - Questions & Account */}
        <SidebarGroup className="mt-auto">
          <SidebarGroupContent>
            <SidebarMenu>
              {bottomNavItems.map((item) => {
                const isActive = location.pathname === item.url;
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild isActive={isActive}>
                      <Link to={item.url} className="flex items-center gap-3">
                        <item.icon className="h-4 w-4" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* Footer with User Info & Sign Out */}
      <SidebarFooter className="p-4">
        <SidebarSeparator className="mb-4" />
        
        {/* User Info */}
        {user && (
          <div className="mb-4 px-2">
            <div className="flex flex-col gap-2">
              {isPremium && (
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-gold/10 border border-gold/30 glow-gold">
                  <Crown className="h-4 w-4 text-gold" />
                  <span className="text-sm font-bold text-gold-light tracking-wide">
                    PRO
                  </span>
                </div>
              )}
              <span className="text-sm text-sidebar-foreground/70 truncate">
                {user.email}
              </span>
            </div>
          </div>
        )}

        {/* Sign Out Button */}
        <Button
          variant="ghost"
          size="sm"
          onClick={handleSignOut}
          className="w-full justify-start text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent"
        >
          <LogOut className="h-4 w-4 mr-2" />
          Sign Out
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
