'use client';

import { useState } from 'react';
import {
  Settings, Shield, Bell, Mail, Key, Globe, Database,
  Lock, UserCog, Webhook, FileText, Palette, Server,
  AlertTriangle, CheckCircle2, Save, RotateCcw
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

interface SettingItem {
  id: string;
  label: string;
  description?: string;
  enabled: boolean;
  requiresEnterprise?: boolean;
}

interface SettingSection {
  icon: React.ElementType;
  title: string;
  description: string;
  items: SettingItem[];
}

const settingSections: SettingSection[] = [
  {
    icon: Shield,
    title: 'Security Policies',
    description: 'MFA enforcement, password policies, session management',
    items: [
      { id: 'mfa-enforce', label: 'Enforce MFA for all users', description: 'Require multi-factor authentication for every account', enabled: true },
      { id: 'auto-lock', label: 'Auto-lock after 3 failed simulations', description: 'Automatically lock accounts after repeated phishing failures', enabled: true },
      { id: 'session-timeout', label: 'Session timeout (30 min)', description: 'Auto-expire idle sessions after 30 minutes', enabled: false },
      { id: 'ip-allowlist', label: 'IP allowlist enforcement', description: 'Restrict admin access to allowed IP ranges only', enabled: false, requiresEnterprise: true },
      { id: 'device-tracking', label: 'Device fingerprint tracking', description: 'Track and verify user devices for anomaly detection', enabled: true, requiresEnterprise: true },
    ],
  },
  {
    icon: Bell,
    title: 'Notifications',
    description: 'Email alerts, Slack notifications, escalation rules',
    items: [
      { id: 'campaign-alerts', label: 'Campaign completion alerts', description: 'Notify when a campaign reaches its end date', enabled: true },
      { id: 'high-risk-alerts', label: 'High-risk user alerts', description: 'Immediate alert when a user exceeds risk threshold', enabled: true },
      { id: 'compliance-alerts', label: 'Compliance violation alerts', description: 'Alert on GDPR, SOC2, or ISO 27001 violations', enabled: true },
      { id: 'integration-alerts', label: 'Integration error alerts', description: 'Notify when SIEM or SSO integrations fail', enabled: false },
      { id: 'escalation-rules', label: 'Auto-escalation rules', description: 'Automatically escalate unacknowledged critical alerts', enabled: false, requiresEnterprise: true },
    ],
  },
  {
    icon: Mail,
    title: 'Email Configuration',
    description: 'SMTP settings, sending domains, DKIM/SPF',
    items: [
      { id: 'custom-domain', label: 'Custom sending domain', description: 'Use your own domain for simulation emails', enabled: true },
      { id: 'dkim', label: 'DKIM signing', description: 'Sign outgoing emails with DKIM for deliverability', enabled: true },
      { id: 'spf', label: 'SPF validation', description: 'Validate SPF records on sending domains', enabled: false },
      { id: 'bounce-tracking', label: 'Bounce tracking', description: 'Track and suppress bounced email addresses', enabled: true },
    ],
  },
  {
    icon: Lock,
    title: 'Campaign Safety',
    description: 'Abuse prevention, domain restrictions, target validation',
    items: [
      { id: 'internal-only', label: 'Internal-only enforcement', description: 'Restrict all campaigns to internal employees', enabled: true },
      { id: 'domain-restrict', label: 'Domain restrictions', description: 'Only allow simulations on approved domains', enabled: true },
      { id: 'approval-workflow', label: 'Approval workflow', description: 'Require admin approval before campaign launch', enabled: true },
      { id: 'abuse-heuristics', label: 'Abuse heuristics', description: 'AI-powered detection of suspicious campaign patterns', enabled: true, requiresEnterprise: true },
    ],
  },
  {
    icon: UserCog,
    title: 'User Management',
    description: 'Account policies, role assignments, onboarding',
    items: [
      { id: 'auto-enroll', label: 'Auto-enroll new hires', description: 'Automatically assign onboarding training to new employees', enabled: true },
      { id: 'role-sync', label: 'Role sync from SSO', description: 'Sync user roles from Okta/Azure AD', enabled: false, requiresEnterprise: true },
      { id: 'deprovision', label: 'Auto-deprovisioning', description: 'Automatically disable accounts on SSO deactivation', enabled: false, requiresEnterprise: true },
    ],
  },
  {
    icon: Database,
    title: 'Data & Privacy',
    description: 'Retention policies, data export, GDPR compliance',
    items: [
      { id: 'data-retention', label: 'Auto data retention (90 days)', description: 'Automatically purge campaign data older than 90 days', enabled: false },
      { id: 'pii-encryption', label: 'PII field encryption', description: 'Encrypt personally identifiable information at rest', enabled: true },
      { id: 'audit-export', label: 'Audit log export', description: 'Enable automatic weekly audit log exports', enabled: false, requiresEnterprise: true },
      { id: 'right-to-delete', label: 'Right-to-delete compliance', description: 'Allow users to request data deletion per GDPR', enabled: true },
    ],
  },
];

export function SettingsPage() {
  const [activeTab, setActiveTab] = useState('policies');
  const [saved, setSaved] = useState(false);

  // Build controlled settings state from the static sections data
  const [settings, setSettings] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    settingSections.forEach((section) => {
      section.items.forEach((item) => {
        initial[item.id] = item.enabled;
      });
    });
    return initial;
  });

  const handleToggle = (id: string, checked: boolean) => {
    setSettings((prev) => ({ ...prev, [id]: checked }));
  };

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Settings className="size-6 text-primary" />
            Platform Settings
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Configure security policies, notifications, email settings, and platform preferences
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-2 text-xs">
            <RotateCcw className="size-3.5" />
            Reset to Defaults
          </Button>
          <Button
            size="sm"
            className="gap-2 text-xs bg-emerald-600 hover:bg-emerald-700 text-white"
            onClick={handleSave}
          >
            <Save className="size-3.5" />
            {saved ? 'Saved!' : 'Save Changes'}
          </Button>
        </div>
      </div>

      {/* Organization Info Card */}
      <Card className="cyber-card">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Globe className="size-4 text-primary" />
              <CardTitle className="text-sm font-semibold">Organization</CardTitle>
            </div>
            <Badge variant="outline" className="text-[10px] border-primary/30 text-primary">
              Enterprise
            </Badge>
          </div>
          <CardDescription className="text-xs">Your organization details and branding configuration</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="org-name" className="text-xs">Organization Name</Label>
              <Input id="org-name" defaultValue="Cysec Don Security" className="h-9 text-sm" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="org-domain" className="text-xs">Primary Domain</Label>
              <Input id="org-domain" defaultValue="cysecdon.io" className="h-9 text-sm" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="org-timezone" className="text-xs">Default Timezone</Label>
              <Select defaultValue="America/New_York">
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="America/New_York">Eastern Time (ET)</SelectItem>
                  <SelectItem value="America/Chicago">Central Time (CT)</SelectItem>
                  <SelectItem value="America/Denver">Mountain Time (MT)</SelectItem>
                  <SelectItem value="America/Los_Angeles">Pacific Time (PT)</SelectItem>
                  <SelectItem value="Europe/London">Greenwich Mean Time (GMT)</SelectItem>
                  <SelectItem value="UTC">UTC</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Settings Sections Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {settingSections.map((section) => {
          const Icon = section.icon;
          return (
            <Card key={section.title} className="cyber-card">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <div className="size-8 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Icon className="size-4 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-sm font-semibold">{section.title}</CardTitle>
                    <CardDescription className="text-xs">{section.description}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-1">
                {section.items.map((item, itemIndex) => (
                  <div key={item.id}>
                    <div className="flex items-center justify-between py-2">
                      <div className="flex-1 min-w-0 pr-4">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">{item.label}</span>
                          {item.requiresEnterprise && (
                            <Badge variant="outline" className="text-[9px] h-4 px-1.5 border-amber-500/30 text-amber-400">
                              ENTERPRISE
                            </Badge>
                          )}
                        </div>
                        {item.description && (
                          <p className="text-[11px] text-muted-foreground mt-0.5">{item.description}</p>
                        )}
                      </div>
                      <Switch
                        checked={settings[item.id] ?? item.enabled}
                        onCheckedChange={(checked) => handleToggle(item.id, checked)}
                        disabled={item.requiresEnterprise}
                      />
                    </div>
                    {itemIndex < section.items.length - 1 && <Separator />}
                  </div>
                ))}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* API & Webhooks Card */}
      <Card className="cyber-card">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <div className="size-8 rounded-md bg-violet-500/10 flex items-center justify-center flex-shrink-0">
              <Webhook className="size-4 text-violet-400" />
            </div>
            <div>
              <CardTitle className="text-sm font-semibold">API & Webhooks</CardTitle>
              <CardDescription className="text-xs">Manage API keys and webhook endpoints</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="webhook-url" className="text-xs">Webhook URL</Label>
              <Input id="webhook-url" placeholder="https://hooks.example.com/phisher" className="h-9 text-sm" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="api-prefix" className="text-xs">API Key Prefix</Label>
              <Input id="api-prefix" value="dp_live_****" disabled className="h-9 text-sm" />
            </div>
          </div>
          <div className="flex items-center gap-2 mt-3">
            <Button variant="outline" size="sm" className="text-xs gap-1.5">
              <Key className="size-3.5" />
              Regenerate API Key
            </Button>
            <Button variant="outline" size="sm" className="text-xs gap-1.5">
              <FileText className="size-3.5" />
              View API Docs
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Danger Zone */}
      <Card className="border-red-500/20">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <div className="size-8 rounded-md bg-red-500/10 flex items-center justify-center flex-shrink-0">
              <AlertTriangle className="size-4 text-red-400" />
            </div>
            <div>
              <CardTitle className="text-sm font-semibold text-red-400">Danger Zone</CardTitle>
              <CardDescription className="text-xs">Irreversible actions that affect the entire organization</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between py-2">
              <div>
                <p className="text-sm font-medium">Reset all campaign data</p>
                <p className="text-[11px] text-muted-foreground">Permanently delete all campaigns, targets, and metrics</p>
              </div>
              <Button variant="outline" size="sm" className="text-xs text-destructive hover:text-destructive border-destructive/30">
                Reset Data
              </Button>
            </div>
            <Separator />
            <div className="flex items-center justify-between py-2">
              <div>
                <p className="text-sm font-medium">Delete organization</p>
                <p className="text-[11px] text-muted-foreground">Permanently delete this organization and all associated data</p>
              </div>
              <Button variant="outline" size="sm" className="text-xs text-destructive hover:text-destructive border-destructive/30">
                Delete Org
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
