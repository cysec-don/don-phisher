'use client';

import { Bell, Menu, Moon, Plus, Search, Sun, Zap } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useAppStore } from '@/lib/store';
import type { NavPage } from '@/lib/types';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Separator } from '@/components/ui/separator';

const PAGE_TITLES: Record<NavPage, string> = {
  dashboard: 'Dashboard',
  campaigns: 'Campaigns',
  training: 'Training',
  analytics: 'Analytics',
  users: 'Users',
  templates: 'Templates',
  'ai-engine': 'AI Engine',
  compliance: 'Compliance',
  integrations: 'Integrations',
  reports: 'Reports',
  'incident-response': 'Incident Response',
  settings: 'Settings',
};

const PAGE_DESCRIPTIONS: Record<NavPage, string> = {
  dashboard: 'Security awareness overview & metrics',
  campaigns: 'Manage phishing simulation campaigns',
  training: 'Security training modules & progress',
  analytics: 'Risk analytics & reporting',
  users: 'User management & risk profiles',
  templates: 'Phishing & training templates',
  'ai-engine': 'AI-powered threat simulation',
  compliance: 'Compliance monitoring & audit',
  integrations: 'Third-party service integrations',
  reports: 'Generate & download reports',
  'incident-response': 'IR scenarios & exercises',
  settings: 'Platform configuration',
};

export function AppHeader() {
  const { currentPage, unreadCount } = useAppStore();
  const { theme, setTheme } = useTheme();

  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border bg-background/80 backdrop-blur-sm px-4">
      {/* Sidebar Toggle + Page Title */}
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <SidebarTrigger className="-ml-1 hover:bg-sidebar-accent/50" />
        <Separator orientation="vertical" className="h-5" />
        <div className="flex flex-col min-w-0">
          <h1 className="text-sm font-semibold truncate">{PAGE_TITLES[currentPage]}</h1>
          <p className="text-[11px] text-muted-foreground truncate hidden sm:block">
            {PAGE_DESCRIPTIONS[currentPage]}
          </p>
        </div>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-1">
        {/* Search Button */}
        <Button
          variant="outline"
          size="sm"
          className="hidden md:flex items-center gap-2 h-8 text-muted-foreground text-xs bg-transparent"
        >
          <Search className="size-3.5" />
          <span>Search</span>
          <kbd className="pointer-events-none ml-1 inline-flex h-4 select-none items-center gap-0.5 rounded border border-border bg-muted px-1 font-mono text-[10px] font-medium text-muted-foreground">
            <span className="text-[9px]">⌘</span>K
          </kbd>
        </Button>

        {/* Mobile Search */}
        <Button variant="ghost" size="icon" className="md:hidden size-8">
          <Search className="size-4" />
          <span className="sr-only">Search</span>
        </Button>

        <Separator orientation="vertical" className="h-5 mx-1 hidden sm:block" />

        {/* Theme Toggle */}
        <Button
          variant="ghost"
          size="icon"
          className="size-8"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        >
          <Sun className="size-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute size-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          <span className="sr-only">Toggle theme</span>
        </Button>

        {/* Notification Bell */}
        <Button
          variant="ghost"
          size="icon"
          className="size-8 relative"
          onClick={() => {
            const event = new CustomEvent('toggle-notification-panel');
            window.dispatchEvent(event);
          }}
        >
          <Bell className="size-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 flex size-4 items-center justify-center rounded-full bg-destructive text-[9px] font-bold text-destructive-foreground">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
          <span className="sr-only">
            Notifications{unreadCount > 0 ? ` (${unreadCount} unread)` : ''}
          </span>
        </Button>

        {/* Quick Actions Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="default" size="sm" className="h-8 gap-1.5 text-xs">
              <Plus className="size-3.5" />
              <span className="hidden sm:inline">New</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuLabel>Quick Actions</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => useAppStore.getState().setCurrentPage('campaigns')}>
              <Zap className="mr-2 size-4 text-primary" />
              New Campaign
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => useAppStore.getState().setCurrentPage('training')}>
              <Plus className="mr-2 size-4 text-primary" />
              Add Training
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => useAppStore.getState().setCurrentPage('users')}>
              <Plus className="mr-2 size-4 text-primary" />
              Add User
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => useAppStore.getState().setCurrentPage('templates')}>
              <Plus className="mr-2 size-4 text-primary" />
              New Template
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
