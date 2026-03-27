import React from 'react';
import { 
  Home, 
  Building, 
  UtensilsCrossed, 
  Car,
  MapPin, 
  Settings, 
  User, 
  Bell,
  CreditCard,
  HelpCircle,
  Shield,
  Users,
  Wifi,
  WifiOff,
  Gift,
  Plane,
  Heart,
  LayoutDashboard,
} from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';
import wezonLogo from '@/assets/wezon-logo.png';

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar';

const navigationItems = [
  { title: 'Accueil', url: '/', icon: Home },
  { title: 'Mes Réservations', url: '/bookings', icon: CreditCard },
  { title: 'Logements', url: '/properties', icon: Building },
  { title: 'Restaurants', url: '/restaurants', icon: UtensilsCrossed },
  { title: 'Location Voitures', url: '/car-rentals', icon: Car },
  { title: 'Transferts Aéroport', url: '/airport-transfers', icon: Plane },
  { title: 'Expériences', url: '/experiences', icon: MapPin },
  { title: 'Voyage en Groupe', url: '/group-travel', icon: Users },
  { title: 'Dons', url: '/donations', icon: Heart },
];

const userItems = [
  { title: 'Mon Profil', url: '/profile', icon: User },
  { title: 'Programme Fidélité', url: '/loyalty', icon: Gift },
  { title: 'Notifications', url: '/notifications', icon: Bell },
  { title: 'Sécurité', url: '/security', icon: Shield },
];

const supportItems = [
  { title: 'Tableau de Bord Hôte', url: '/host-dashboard', icon: LayoutDashboard },
  { title: 'Aide', url: '/help', icon: HelpCircle },
  { title: 'Paramètres', url: '/settings', icon: Settings },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === 'collapsed';
  const location = useLocation();
  const currentPath = location.pathname;
  const [isOnline, setIsOnline] = React.useState(navigator.onLine);

  React.useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const isActive = (path: string) => {
    if (path === '/') return currentPath === '/';
    return currentPath.startsWith(path);
  };

  const getNavCls = (path: string) => {
    const active = isActive(path);
    return active 
      ? 'bg-primary/10 text-primary font-medium border-r-2 border-primary' 
      : 'hover:bg-muted/50 text-muted-foreground hover:text-foreground transition-colors';
  };

  return (
    <Sidebar
      className={collapsed ? 'w-16' : 'w-64'}
      collapsible="icon"
      variant="sidebar"
    >
      <SidebarContent className="p-2">
        {/* Logo Section */}
        <div className="mb-6 p-4">
          <div className="flex items-center gap-3">
            <img 
              src={wezonLogo} 
              alt="WEZON" 
              className={`${collapsed ? 'w-10 h-10' : 'w-12 h-12'} object-contain`}
            />
            {!collapsed && (
              <div className="flex flex-col">
                <span className="text-lg font-bold text-gradient">
                  WEZON
                </span>
                <span className="text-xs text-muted-foreground">The Number One</span>
              </div>
            )}
          </div>
          {/* Connection Status */}
          <div className={`mt-3 flex items-center gap-2 text-xs ${collapsed ? 'justify-center' : ''}`}>
            {isOnline ? (
              <>
                <Wifi className="h-3 w-3 text-primary" />
                {!collapsed && <span className="text-primary">En ligne</span>}
              </>
            ) : (
              <>
                <WifiOff className="h-3 w-3 text-accent-foreground" />
                {!collapsed && <span className="text-accent-foreground">Mode hors ligne</span>}
              </>
            )}
          </div>
        </div>

        {/* Main Navigation */}
        <SidebarGroup>
          <SidebarGroupLabel className={collapsed ? 'sr-only' : ''}>
            Services
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navigationItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink 
                      to={item.url} 
                      className={getNavCls(item.url)}
                      title={item.title}
                    >
                      <item.icon className="h-4 w-4 flex-shrink-0" />
                      {!collapsed && <span className="ml-3">{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* User Section */}
        <SidebarGroup>
          <SidebarGroupLabel className={collapsed ? 'sr-only' : ''}>
            Mon Compte
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {userItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink 
                      to={item.url} 
                      className={getNavCls(item.url)}
                      title={item.title}
                    >
                      <item.icon className="h-4 w-4 flex-shrink-0" />
                      {!collapsed && <span className="ml-3">{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Support Section */}
        <SidebarGroup>
          <SidebarGroupLabel className={collapsed ? 'sr-only' : ''}>
            Gestion & Support
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {supportItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink 
                      to={item.url} 
                      className={getNavCls(item.url)}
                      title={item.title}
                    >
                      <item.icon className="h-4 w-4 flex-shrink-0" />
                      {!collapsed && <span className="ml-3">{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
