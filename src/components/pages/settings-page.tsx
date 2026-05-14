'use client';

import { Settings, Shield, Bell, Users, Mail, Key, Globe, Database } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';

const settingSections = [
  {
    icon: Shield,
    title: 'Security Policies',
    description: 'MFA enforcement, password policies, session timeout',
    items: [
      { label: 'Enforce MFA for all users', enabled: true },
      { label: 'Auto-lock after 3 failed simulations', enabled: true },
      { label: 'Session timeout (30 min)', enabled: false },
    ],
  },
  {
    icon: Bell,
    title: 'Notifications',
    description: 'Email alerts, Slack notifications, escalation rules',
    items: [
      { label: 'Campaign completion alerts', enabled: true },
      { label: 'High-risk user alerts', enabled: true },
      { label: 'Compliance violation alerts', enabled: true },
      { label: 'Integration error alerts', enabled: false },
    ],
  },
  {
    icon: Mail,
    title: 'Email Configuration',
    description: 'SMTP settings, sending domains, DKIM/SPF',
    items: [
      { label: 'Custom sending domain', enabled: true },
      { label: 'DKIM signing', enabled: true },
      { label: 'SPF validation', enabled: false },
    ],
  },
];

export function SettingsPage() {
  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Settings</h2>
        <p className="text-sm text-muted-foreground">Platform configuration & preferences</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {settingSections.map((section, index) => {
          const Icon = section.icon;
          return (
            <Card key={index} className="cyber-card">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <Icon className="size-4 text-primary" />
                  <CardTitle className="text-sm font-semibold">{section.title}</CardTitle>
                </div>
                <CardDescription className="text-xs">{section.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {section.items.map((item, itemIndex) => (
                  <div key={itemIndex}>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">{item.label}</span>
                      <Switch defaultChecked={item.enabled} />
                    </div>
                    {itemIndex < section.items.length - 1 && <Separator className="mt-3" />}
                  </div>
                ))}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
