'use client';

import { useEffect, useState } from 'react';
import {
  Puzzle,
  Plus,
  CheckCircle,
  XCircle,
  AlertTriangle,
  RefreshCw,
  Settings,
  TestTube,
  Power,
  Shield,
  Database,
  Users,
  MessageSquare,
  Radio,
  Search,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useAppStore } from '@/lib/store';
import {
  MOCK_INTEGRATIONS,
  INTEGRATION_TYPE_LABELS,
  INTEGRATION_STATUS_COLORS,
} from '@/lib/constants';
import { formatRelativeTime, snakeToTitle } from '@/lib/utils';
import type { Integration, IntegrationType, IntegrationStatus } from '@/lib/types';

const STATUS_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  active: CheckCircle,
  error: XCircle,
  inactive: AlertTriangle,
};

const INTEGRATION_CATEGORY: Record<string, string> = {
  splunk: 'SIEM',
  elastic: 'SIEM',
  sentinel: 'SIEM',
  qradar: 'SIEM',
  syslog: 'SIEM',
  ldap: 'Identity',
  okta: 'Identity',
  azure_ad: 'Identity',
  slack: 'Messaging',
  teams: 'Messaging',
};

const INTEGRATION_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  splunk: Database,
  elastic: Database,
  sentinel: Shield,
  qradar: Shield,
  syslog: Radio,
  ldap: Users,
  okta: Users,
  azure_ad: Users,
  slack: MessageSquare,
  teams: MessageSquare,
};

const CATEGORY_COLORS: Record<string, string> = {
  SIEM: 'bg-blue-500/15 text-blue-400',
  Identity: 'bg-purple-500/15 text-purple-400',
  Messaging: 'bg-orange-500/15 text-orange-400',
};

export function IntegrationsPage() {
  const { integrations, setIntegrations } = useAppStore();
  const [addOpen, setAddOpen] = useState(false);
  const [selectedType, setSelectedType] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (integrations.length === 0) {
      setIntegrations(MOCK_INTEGRATIONS);
    }
  }, [integrations.length, setIntegrations]);

  const stats = {
    total: integrations.length,
    active: integrations.filter((i) => i.status === 'active').length,
    errors: integrations.filter((i) => i.status === 'error').length,
    inactive: integrations.filter((i) => i.status === 'inactive').length,
  };

  const filteredIntegrations = integrations.filter((i) => {
    if (!searchQuery) return true;
    return (
      i.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      INTEGRATION_TYPE_LABELS[i.type].toLowerCase().includes(searchQuery.toLowerCase()) ||
      INTEGRATION_CATEGORY[i.type]?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  const availableTypes = Object.keys(INTEGRATION_TYPE_LABELS).filter(
    (type) => !integrations.some((i) => i.type === type)
  );

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Integrations</h2>
          <p className="text-sm text-muted-foreground">
            Manage SIEM connectors, identity providers, and notification services
          </p>
        </div>
        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="size-4" />
              Add Integration
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Add New Integration</DialogTitle>
              <DialogDescription>
                Connect a third-party service to your security platform.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label>Integration Type</Label>
                <Select value={selectedType} onValueChange={setSelectedType}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select integration type" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(INTEGRATION_TYPE_LABELS)
                      .filter(([key]) => availableTypes.includes(key) || true)
                      .map(([key, label]) => (
                        <SelectItem key={key} value={key}>
                          {label}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Instance Name</Label>
                <Input placeholder="e.g., Production Splunk SIEM" />
              </div>
              {selectedType && (
                <>
                  <Separator />
                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground">
                      Configuration for {INTEGRATION_TYPE_LABELS[selectedType as IntegrationType]}
                    </Label>
                    <div className="space-y-3">
                      <div className="space-y-2">
                        <Label>API Endpoint URL</Label>
                        <Input placeholder="https://api.example.com/v1" />
                      </div>
                      <div className="space-y-2">
                        <Label>API Key / Token</Label>
                        <Input type="password" placeholder="Enter API key..." />
                      </div>
                      {INTEGRATION_CATEGORY[selectedType] === 'SIEM' && (
                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-2">
                            <Label>Index / Dataset</Label>
                            <Input placeholder="security_events" />
                          </div>
                          <div className="space-y-2">
                            <Label>Sync Interval</Label>
                            <Select>
                              <SelectTrigger>
                                <SelectValue placeholder="Interval" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="1min">1 minute</SelectItem>
                                <SelectItem value="5min">5 minutes</SelectItem>
                                <SelectItem value="15min">15 minutes</SelectItem>
                                <SelectItem value="1hr">1 hour</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      )}
                      {INTEGRATION_CATEGORY[selectedType] === 'Identity' && (
                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-2">
                            <Label>Directory Base DN</Label>
                            <Input placeholder="dc=cysecdon,dc=io" />
                          </div>
                          <div className="space-y-2">
                            <Label>Sync Direction</Label>
                            <Select>
                              <SelectTrigger>
                                <SelectValue placeholder="Direction" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="inbound">Inbound</SelectItem>
                                <SelectItem value="bidirectional">Bidirectional</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      )}
                      {INTEGRATION_CATEGORY[selectedType] === 'Messaging' && (
                        <div className="space-y-2">
                          <Label>Notification Channel</Label>
                          <Input placeholder="#security-alerts" />
                        </div>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setAddOpen(false)}>
                Cancel
              </Button>
              <Button onClick={() => setAddOpen(false)}>
                <TestTube className="size-3.5 mr-1.5" />
                Test & Connect
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="cyber-card">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="size-10 rounded-lg bg-primary/15 flex items-center justify-center">
              <Puzzle className="size-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.total}</p>
              <p className="text-xs text-muted-foreground">Total</p>
            </div>
          </CardContent>
        </Card>
        <Card className="cyber-card">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="size-10 rounded-lg bg-green-500/15 flex items-center justify-center">
              <CheckCircle className="size-5 text-green-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.active}</p>
              <p className="text-xs text-muted-foreground">Active</p>
            </div>
          </CardContent>
        </Card>
        <Card className="cyber-card">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="size-10 rounded-lg bg-red-500/15 flex items-center justify-center">
              <XCircle className="size-5 text-red-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.errors}</p>
              <p className="text-xs text-muted-foreground">Errors</p>
            </div>
          </CardContent>
        </Card>
        <Card className="cyber-card">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="size-10 rounded-lg bg-gray-500/15 flex items-center justify-center">
              <Power className="size-5 text-gray-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.inactive}</p>
              <p className="text-xs text-muted-foreground">Inactive</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <div className="flex gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="Search integrations..."
            className="pl-9 bg-background"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Integration Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredIntegrations.map((integration) => {
          const StatusIcon = STATUS_ICONS[integration.status] || AlertTriangle;
          const IntIcon = INTEGRATION_ICONS[integration.type] || Puzzle;
          const category = INTEGRATION_CATEGORY[integration.type] || 'Other';
          const categoryColor = CATEGORY_COLORS[category] || 'bg-muted text-muted-foreground';

          return (
            <Card
              key={integration.id}
              className={`cyber-card hover:border-primary/20 transition-colors ${
                integration.status === 'error' ? 'border-red-500/20' : ''
              }`}
            >
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="size-9 rounded-lg bg-primary/10 flex items-center justify-center">
                      <IntIcon className="size-4 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-sm font-semibold">
                        {integration.name}
                      </CardTitle>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <Badge className={`${categoryColor} border-0 text-[9px]`}>
                          {category}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <Badge
                    className={`${INTEGRATION_STATUS_COLORS[integration.status]} border-0 text-[10px] gap-0.5`}
                  >
                    <StatusIcon className="size-3" />
                    {snakeToTitle(integration.status)}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {integration.lastError && (
                  <div className="bg-red-500/10 border border-red-500/20 rounded-md p-2">
                    <p className="text-[11px] text-red-400 leading-relaxed">
                      <span className="font-medium">Error:</span> {integration.lastError}
                    </p>
                  </div>
                )}

                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>
                    Last sync:{' '}
                    {integration.lastSyncAt
                      ? formatRelativeTime(integration.lastSyncAt)
                      : 'Never'}
                  </span>
                </div>

                <div className="flex gap-2 pt-1 border-t border-border/30">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 text-[11px] gap-1 flex-1"
                  >
                    <Settings className="size-3" />
                    Configure
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 text-[11px] gap-1 flex-1 text-primary"
                  >
                    <TestTube className="size-3" />
                    Test
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 text-[11px] gap-1"
                  >
                    <RefreshCw className="size-3" />
                  </Button>
                  {integration.status !== 'inactive' ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 text-[11px] gap-1 text-red-400 hover:text-red-300"
                    >
                      <Power className="size-3" />
                    </Button>
                  ) : (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 text-[11px] gap-1 text-emerald-400"
                    >
                      <Power className="size-3" />
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
