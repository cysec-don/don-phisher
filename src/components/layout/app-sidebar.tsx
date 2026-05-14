'use client';

import {
  LayoutDashboard,
  Target,
  GraduationCap,
  BarChart3,
  Shield,
  Brain,
  Puzzle,
  Users,
  FileCode,
  Settings,
  ShieldCheck,
  Siren,
  Crosshair,
  FileBarChart,
  LogOut,
} from 'lucide-react';
import { useAppStore } from '@/lib/store';
import type { NavPage } from '@/lib/types';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
} from '@/components/ui/sidebar';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

// Icon mapping
const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  LayoutDashboard,
  Crosshair,
  Target,
  GraduationCap,
  BarChart3,
  Shield,
  Brain,
  Puzzle,
  Users,
  FileCode,
  FileBarChart,
  Settings,
  ShieldCheck,
  Siren,
};

interface NavItem {
  id: NavPage;
  label: string;
  iconName: string;
  badge?: number;
  group: 'main' | 'security' | 'admin';
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', iconName: 'LayoutDashboard', group: 'main' },
  { id: 'campaigns', label: 'Campaigns', iconName: 'Crosshair', badge: 3, group: 'main' },
  { id: 'training', label: 'Training', iconName: 'GraduationCap', group: 'main' },
  { id: 'analytics', label: 'Analytics', iconName: 'BarChart3', group: 'main' },
  { id: 'incident-response', label: 'Incident Response', iconName: 'Siren', badge: 1, group: 'security' },
  { id: 'ai-engine', label: 'AI Engine', iconName: 'Brain', group: 'security' },
  { id: 'compliance', label: 'Compliance', iconName: 'ShieldCheck', group: 'security' },
  { id: 'integrations', label: 'Integrations', iconName: 'Puzzle', group: 'admin' },
  { id: 'users', label: 'Users', iconName: 'Users', group: 'admin' },
  { id: 'templates', label: 'Templates', iconName: 'FileCode', group: 'admin' },
  { id: 'reports', label: 'Reports', iconName: 'FileBarChart', group: 'admin' },
  { id: 'settings', label: 'Settings', iconName: 'Settings', group: 'admin' },
];

const GROUP_LABELS: Record<string, string> = {
  main: 'MAIN',
  security: 'SECURITY',
  admin: 'ADMIN',
};

const GROUP_ORDER = ['main', 'security', 'admin'];

export function AppSidebar() {
  const { currentPage, setCurrentPage } = useAppStore();

  const groupedItems = GROUP_ORDER.map((group) => ({
    group,
    label: GROUP_LABELS[group],
    items: NAV_ITEMS.filter((item) => item.group === group),
  }));

  return (
    <Sidebar collapsible="icon" className="border-r-0">
      {/* Logo Header */}
      <SidebarHeader className="p-3">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              className="hover:bg-sidebar-accent/50"
              onClick={() => setCurrentPage('dashboard')}
            >
              <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Shield className="size-4" />
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-bold tracking-tight">Don Phisher</span>
                <span className="truncate text-[11px] text-muted-foreground">by Cysec Don</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarSeparator />

      {/* Navigation Groups */}
      <SidebarContent>
        {groupedItems.map(({ group, label, items }) => (
          <SidebarGroup key={group}>
            <SidebarGroupLabel className="text-[10px] font-semibold tracking-widest text-muted-foreground/60 uppercase">
              {label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {items.map((item) => {
                  const Icon = iconMap[item.iconName] || Shield;
                  const isActive = currentPage === item.id;

                  return (
                    <SidebarMenuItem key={item.id}>
                      <SidebarMenuButton
                        isActive={isActive}
                        tooltip={item.label}
                        onClick={() => setCurrentPage(item.id)}
                        className={
                          isActive
                            ? 'bg-primary/15 text-primary hover:bg-primary/20 hover:text-primary font-medium'
                            : 'hover:bg-sidebar-accent/60'
                        }
                      >
                        <Icon className={isActive ? 'text-primary' : ''} />
                        <span>{item.label}</span>
                      </SidebarMenuButton>
                      {item.badge ? (
                        <SidebarMenuBadge className="bg-primary/20 text-primary text-[10px] font-bold">
                          {item.badge}
                        </SidebarMenuBadge>
                      ) : null}
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarSeparator />

      {/* User Profile Footer */}
      <SidebarFooter className="p-3">
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton
                  size="lg"
                  className="hover:bg-sidebar-accent/50 data-[state=open]:bg-sidebar-accent/50"
                >
                  <Avatar className="size-8 rounded-lg">
                    <AvatarFallback className="rounded-lg bg-primary/20 text-primary text-xs font-bold">
                      DK
                    </AvatarFallback>
                  </Avatar>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-semibold">David Kim</span>
                    <span className="truncate text-[11px] text-muted-foreground">Security Admin</span>
                  </div>
                  <Badge variant="outline" className="ml-auto text-[9px] px-1.5 py-0 h-4 border-primary/30 text-primary group-data-[collapsible=icon]:hidden">
                    Admin
                  </Badge>
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                className="w-[--radix-dropdown-menu-trigger-width] min-w-56"
                side="top"
                align="start"
                sideOffset={4}
              >
                <DropdownMenuItem className="flex items-center gap-2">
                  <div className="flex flex-col text-sm">
                    <span className="font-medium">David Kim</span>
                    <span className="text-xs text-muted-foreground">david.kim@cysecdon.io</span>
                  </div>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setCurrentPage('settings')}>
                  <Settings className="mr-2 size-4" />
                  Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-destructive focus:text-destructive">
                  <LogOut className="mr-2 size-4" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
