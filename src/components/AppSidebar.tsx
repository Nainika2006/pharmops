import {
  LayoutDashboard, Package, ShoppingCart, BarChart3, Brain, LogOut, Store, Bell, Settings
} from 'lucide-react';
import { NavLink } from '@/components/NavLink';
import { useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useStoreContext } from '@/contexts/StoreContext';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarFooter, useSidebar,
} from '@/components/ui/sidebar';
import { mockAlerts } from '@/data/mockData';

const mainNav = [
  { title: 'Dashboard', url: '/dashboard', icon: LayoutDashboard, roles: ['admin', 'supervisor', 'pharmacist', 'sales_associate'] },
  { title: 'Inventory', url: '/inventory', icon: Package, roles: ['admin', 'supervisor', 'pharmacist'] },
  { title: 'Billing / POS', url: '/billing', icon: ShoppingCart, roles: ['admin', 'supervisor', 'pharmacist', 'sales_associate'] },
  { title: 'Reports', url: '/reports', icon: BarChart3, roles: ['admin', 'supervisor'] },
  { title: 'AI Insights', url: '/ai', icon: Brain, roles: ['admin', 'supervisor'] },
  { title: 'Alerts', url: '/alerts', icon: Bell, roles: ['admin', 'supervisor', 'pharmacist'] },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === 'collapsed';
  const location = useLocation();
  const { user, logout, hasRole } = useAuth();
  const { selectedStore, setSelectedStore, stores } = useStoreContext();
  const unreadAlerts = mockAlerts.filter(a => !a.is_read).length;

  const visibleNav = mainNav.filter(item => hasRole(...item.roles as any));

  return (
    <Sidebar collapsible="icon">
      <SidebarContent>
        {/* Brand */}
        <SidebarGroup>
          <SidebarGroupLabel className="text-lg font-bold tracking-tight">
            {collapsed ? '💊' : '💊 PharmaOps'}
          </SidebarGroupLabel>
        </SidebarGroup>

        {/* Store Selector */}
        {!collapsed && hasRole('admin', 'supervisor') && (
          <SidebarGroup>
            <SidebarGroupLabel>Store</SidebarGroupLabel>
            <SidebarGroupContent className="px-2">
              <Select value={selectedStore} onValueChange={setSelectedStore}>
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue placeholder="All Stores" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Stores</SelectItem>
                  {stores.map(s => (
                    <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        {/* Navigation */}
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {visibleNav.map(item => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      className="hover:bg-accent/50 flex items-center gap-2"
                      activeClassName="bg-accent text-accent-foreground font-medium"
                    >
                      <item.icon className="h-4 w-4 shrink-0" />
                      {!collapsed && <span>{item.title}</span>}
                      {!collapsed && item.title === 'Alerts' && unreadAlerts > 0 && (
                        <Badge variant="destructive" className="ml-auto text-xs h-5 px-1.5">{unreadAlerts}</Badge>
                      )}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        {!collapsed && user && (
          <div className="px-3 py-2 border-t border-border">
            <p className="text-sm font-medium text-foreground truncate">{user.full_name}</p>
            <p className="text-xs text-muted-foreground capitalize">{user.role.replace('_', ' ')}</p>
          </div>
        )}
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={logout} className="text-destructive hover:bg-destructive/10">
              <LogOut className="h-4 w-4 shrink-0" />
              {!collapsed && <span>Logout</span>}
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
