'use client';

import { Component, useEffect, ReactNode } from 'react';
import { useAppStore } from '@/lib/store';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { AppHeader } from '@/components/layout/app-header';
import { NotificationPanel } from '@/components/layout/notification-panel';
import { DashboardPage } from '@/components/pages/dashboard-page';
import { CampaignsPage } from '@/components/pages/campaigns-page';
import { TrainingPage } from '@/components/pages/training-page';
import { AnalyticsPage } from '@/components/pages/analytics-page';
import { UsersPage } from '@/components/pages/users-page';
import { TemplatesPage } from '@/components/pages/templates-page';
import { AIEnginePage } from '@/components/pages/ai-engine-page';
import { CompliancePage } from '@/components/pages/compliance-page';
import { IntegrationsPage } from '@/components/pages/integrations-page';
import { ReportsPage } from '@/components/pages/reports-page';
import { IncidentResponsePage } from '@/components/pages/incident-response-page';
import { SettingsPage } from '@/components/pages/settings-page';
import { AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';

// =============================================================================
// Error Boundary
// =============================================================================
interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[400px] gap-4 p-8 text-center">
          <div className="size-16 rounded-full bg-red-500/10 flex items-center justify-center">
            <AlertTriangle className="size-8 text-red-400" />
          </div>
          <h2 className="text-xl font-bold">Something went wrong</h2>
          <p className="text-sm text-muted-foreground max-w-md">
            An unexpected error occurred while rendering this page. Please try refreshing.
          </p>
          <p className="text-sm text-muted-foreground mt-2">
            {process.env.NODE_ENV === 'development' 
              ? this.state.error?.message || 'Unknown error'
              : 'An unexpected error occurred. Please try refreshing the page.'}
          </p>
          <Button
            variant="outline"
            onClick={() => this.setState({ hasError: false, error: null })}
          >
            Try Again
          </Button>
        </div>
      );
    }

    return this.props.children;
  }
}

// Seed some initial notifications
const SEED_NOTIFICATIONS = [
  {
    title: 'Campaign Started',
    message: 'Q1 2025 Spear Phishing Exercise has started sending emails to 450 targets.',
    type: 'info' as const,
    category: 'campaign',
    isRead: false,
  },
  {
    title: 'Account Locked',
    message: 'User Emily Thompson has been locked after 3 failed phishing simulations.',
    type: 'warning' as const,
    category: 'security',
    isRead: false,
  },
  {
    title: 'GDPR Violation Detected',
    message: 'Data processing agreement not updated for new sub-processor - Article 28 non-compliance.',
    type: 'error' as const,
    category: 'compliance',
    isRead: false,
  },
  {
    title: 'Integration Error',
    message: 'Splunk SIEM integration failed to sync - authentication token expired.',
    type: 'error' as const,
    category: 'integration',
    isRead: true,
  },
  {
    title: 'MFA Policy Enforced',
    message: 'MFA enforcement policy enabled for all users. 7 users need to enroll within 48 hours.',
    type: 'security_alert' as const,
    category: 'security',
    isRead: false,
  },
];

export default function Home() {
  const { currentPage, addNotification, notifications } = useAppStore();

  // Seed notifications on first load
  useEffect(() => {
    if (notifications.length === 0) {
      SEED_NOTIFICATIONS.forEach((notif) => {
        addNotification(notif);
      });
    }
  }, [notifications.length, addNotification]);

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard': return <DashboardPage />;
      case 'campaigns': return <CampaignsPage />;
      case 'training': return <TrainingPage />;
      case 'analytics': return <AnalyticsPage />;
      case 'users': return <UsersPage />;
      case 'templates': return <TemplatesPage />;
      case 'ai-engine': return <AIEnginePage />;
      case 'compliance': return <CompliancePage />;
      case 'integrations': return <IntegrationsPage />;
      case 'reports': return <ReportsPage />;
      case 'incident-response': return <IncidentResponsePage />;
      case 'settings': return <SettingsPage />;
      default: return <DashboardPage />;
    }
  };

  return (
    <SidebarProvider defaultOpen>
      <AppSidebar />
      <SidebarInset>
        <AppHeader />
        <main className="flex-1 overflow-auto">
          <ErrorBoundary>
            {renderPage()}
          </ErrorBoundary>
        </main>
      </SidebarInset>
      <NotificationPanel />
    </SidebarProvider>
  );
}
