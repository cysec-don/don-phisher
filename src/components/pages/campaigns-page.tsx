'use client';

import { useEffect, useState, useMemo } from 'react';
import {
  Crosshair, Plus, Search, MoreHorizontal, Calendar, Users, Mail,
  ArrowUpDown, ArrowUp, ArrowDown, Eye, Edit, Pause, Play, XCircle,
  Copy, Clock, Shield, Target, TrendingUp, BarChart3, CheckCircle2,
  Send, MessageSquare, QrCode, GraduationCap, Siren,
  Globe, Lock, FileText, Activity, ChevronLeft
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  Dialog, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle, DialogTrigger,
} from '@/components/ui/dialog';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { Area, AreaChart, XAxis, YAxis } from 'recharts';

import { useAppStore } from '@/lib/store';
import type { Campaign, CampaignStatus, CampaignType, CampaignPriority } from '@/lib/types';
import {
  MOCK_CAMPAIGNS, CAMPAIGN_STATUS_COLORS, CAMPAIGN_STATUS_LABELS,
  CAMPAIGN_TYPE_LABELS, CAMPAIGN_PRIORITY_LABELS, CAMPAIGN_PRIORITY_COLORS,
} from '@/lib/constants';
import {
  formatDate, formatPercentage, getCampaignStatusColor, cn, calculatePercentage,
} from '@/lib/utils';

// =============================================================================
// Types & Helpers
// =============================================================================

type SortField = 'name' | 'status' | 'scheduledStart' | 'type' | 'priority' | 'totalTargets';
type SortDir = 'asc' | 'desc';

function getClickRateColor(rate: number): string {
  if (rate >= 25) return 'text-red-400';
  if (rate >= 15) return 'text-orange-400';
  if (rate >= 5) return 'text-yellow-400';
  return 'text-emerald-400';
}

function getReportRateColor(rate: number): string {
  if (rate >= 30) return 'text-emerald-400';
  if (rate >= 15) return 'text-yellow-400';
  return 'text-orange-400';
}

const TYPE_ICONS: Record<CampaignType, React.ElementType> = {
  phishing_sim: Mail,
  awareness_training: GraduationCap,
  incident_response: Siren,
  sms_sim: MessageSquare,
  qr_sim: QrCode,
};

const TIMEZONES = [
  'America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles',
  'America/Sao_Paulo', 'Europe/London', 'Europe/Paris', 'Europe/Berlin',
  'Asia/Tokyo', 'Asia/Shanghai', 'Asia/Singapore', 'Australia/Sydney',
  'UTC',
];

// Generate fake trend data for click rate chart
function generateClickTrend(campaign: Campaign) {
  const points = [];
  const base = campaign.clicksCount / Math.max(campaign.emailsDelivered, 1) * 100;
  for (let i = 6; i >= 0; i--) {
    const variance = (Math.random() - 0.5) * 4;
    points.push({
      day: `Day ${7 - i}`,
      rate: Math.max(0, Math.min(100, base + variance + i * 0.3)),
    });
  }
  return points;
}

// Generate fake target list
function generateTargets(campaign: Campaign) {
  const depts = ['Engineering', 'Sales', 'Finance', 'Marketing', 'HR', 'Legal', 'Executive', 'Operations'];
  const statuses: Array<'sent' | 'delivered' | 'opened' | 'clicked' | 'reported' | 'trained'> = [
    'sent', 'delivered', 'delivered', 'opened', 'opened', 'clicked', 'reported', 'trained',
  ];
  const targets = [];
  const count = Math.min(campaign.totalTargets, 12);
  for (let i = 0; i < count; i++) {
    const dept = depts[i % depts.length];
    targets.push({
      id: `target-${i}`,
      email: `user.${i + 1}@${campaign.domainRestrictions?.[0] || 'cysecdon.io'}`,
      department: dept,
      status: statuses[i % statuses.length],
    });
  }
  return targets;
}

const TARGET_STATUS_COLORS: Record<string, string> = {
  sent: 'bg-blue-500/20 text-blue-400',
  delivered: 'bg-cyan-500/20 text-cyan-400',
  opened: 'bg-yellow-500/20 text-yellow-400',
  clicked: 'bg-red-500/20 text-red-400',
  reported: 'bg-emerald-500/20 text-emerald-400',
  trained: 'bg-green-500/20 text-green-400',
};

// =============================================================================
// Campaign Stats Bar
// =============================================================================

function CampaignStatsBar({ campaigns }: { campaigns: Campaign[] }) {
  const total = campaigns.length;
  const active = campaigns.filter(c => c.status === 'running').length;
  const scheduled = campaigns.filter(c => c.status === 'scheduled').length;
  const completedThisMonth = campaigns.filter(c => {
    if (c.status !== 'completed') return false;
    if (!c.scheduledEnd) return false;
    const d = new Date(c.scheduledEnd);
    const now = new Date();
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }).length;

  const stats = [
    { title: 'Total Campaigns', value: total, icon: Crosshair, color: 'text-primary' },
    { title: 'Active Now', value: active, icon: Activity, color: 'text-emerald-400' },
    { title: 'Scheduled', value: scheduled, icon: Clock, color: 'text-yellow-400' },
    { title: 'Completed This Month', value: completedThisMonth, icon: CheckCircle2, color: 'text-green-400' },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <Card key={stat.title} className="cyber-card">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
                    {stat.title}
                  </p>
                  <p className="text-2xl font-bold mt-1">{stat.value}</p>
                </div>
                <div className="size-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Icon className={`size-5 ${stat.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

// =============================================================================
// Sort Icon
// =============================================================================

function SortIndicator({ field, sortField, sortDir }: { field: SortField; sortField: SortField; sortDir: SortDir }) {
  if (sortField !== field) return <ArrowUpDown className="size-3 ml-1 opacity-40" />;
  return sortDir === 'asc'
    ? <ArrowUp className="size-3 ml-1 text-primary" />
    : <ArrowDown className="size-3 ml-1 text-primary" />;
}

// =============================================================================
// Campaigns Table
// =============================================================================

function CampaignsTable({
  campaigns,
  sortField,
  sortDir,
  onSort,
  onViewDetails,
  onAction,
}: {
  campaigns: Campaign[];
  sortField: SortField;
  sortDir: SortDir;
  onSort: (field: SortField) => void;
  onViewDetails: (campaign: Campaign) => void;
  onAction: (action: string, campaign: Campaign) => void;
}) {
  return (
    <Card className="cyber-card overflow-hidden">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent border-border/50">
              <TableHead className="w-[280px]">
                <button
                  className="flex items-center gap-0.5 hover:text-foreground transition-colors font-medium"
                  onClick={() => onSort('name')}
                >
                  Name <SortIndicator field="name" sortField={sortField} sortDir={sortDir} />
                </button>
              </TableHead>
              <TableHead>
                <button
                  className="flex items-center gap-0.5 hover:text-foreground transition-colors font-medium"
                  onClick={() => onSort('type')}
                >
                  Type <SortIndicator field="type" sortField={sortField} sortDir={sortDir} />
                </button>
              </TableHead>
              <TableHead>
                <button
                  className="flex items-center gap-0.5 hover:text-foreground transition-colors font-medium"
                  onClick={() => onSort('status')}
                >
                  Status <SortIndicator field="status" sortField={sortField} sortDir={sortDir} />
                </button>
              </TableHead>
              <TableHead>
                <button
                  className="flex items-center gap-0.5 hover:text-foreground transition-colors font-medium"
                  onClick={() => onSort('priority')}
                >
                  Priority <SortIndicator field="priority" sortField={sortField} sortDir={sortDir} />
                </button>
              </TableHead>
              <TableHead>
                <button
                  className="flex items-center gap-0.5 hover:text-foreground transition-colors font-medium"
                  onClick={() => onSort('totalTargets')}
                >
                  Targets <SortIndicator field="totalTargets" sortField={sortField} sortDir={sortDir} />
                </button>
              </TableHead>
              <TableHead>Click Rate</TableHead>
              <TableHead>Report Rate</TableHead>
              <TableHead>
                <button
                  className="flex items-center gap-0.5 hover:text-foreground transition-colors font-medium"
                  onClick={() => onSort('scheduledStart')}
                >
                  Scheduled <SortIndicator field="scheduledStart" sortField={sortField} sortDir={sortDir} />
                </button>
              </TableHead>
              <TableHead className="w-[60px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {campaigns.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="h-24 text-center text-muted-foreground">
                  No campaigns found. Adjust filters or create a new campaign.
                </TableCell>
              </TableRow>
            ) : (
              campaigns.map((campaign) => {
                const clickRate = campaign.emailsDelivered > 0
                  ? calculatePercentage(campaign.clicksCount, campaign.emailsDelivered)
                  : 0;
                const reportRate = campaign.emailsDelivered > 0
                  ? calculatePercentage(campaign.reportsCount, campaign.emailsDelivered)
                  : 0;
                const TypeIcon = TYPE_ICONS[campaign.type];

                return (
                  <TableRow
                    key={campaign.id}
                    className="cursor-pointer hover:bg-muted/30 transition-colors group"
                    onClick={() => onViewDetails(campaign)}
                  >
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="size-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <TypeIcon className="size-4 text-primary" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate max-w-[220px]">
                            {campaign.name}
                          </p>
                          {campaign.internalOnly && (
                            <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                              <Lock className="size-2.5" /> Internal
                            </span>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-xs text-muted-foreground">
                        {CAMPAIGN_TYPE_LABELS[campaign.type]}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={cn(
                          'text-[10px] h-5 border-0 font-semibold',
                          getCampaignStatusColor(campaign.status)
                        )}
                      >
                        {campaign.status === 'running' && (
                          <span className="size-1.5 rounded-full bg-current mr-1 animate-pulse" />
                        )}
                        {CAMPAIGN_STATUS_LABELS[campaign.status]}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={cn(
                          'text-[10px] h-5 border-0 font-semibold',
                          CAMPAIGN_PRIORITY_COLORS[campaign.priority]
                        )}
                      >
                        {CAMPAIGN_PRIORITY_LABELS[campaign.priority]}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <Users className="size-3.5 text-muted-foreground" />
                        <span className="text-sm">{campaign.totalTargets}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {campaign.emailsDelivered > 0 ? (
                        <span className={cn('text-sm font-medium', getClickRateColor(clickRate))}>
                          {formatPercentage(clickRate)}
                        </span>
                      ) : (
                        <span className="text-xs text-muted-foreground">--</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {campaign.emailsDelivered > 0 ? (
                        <span className={cn('text-sm font-medium', getReportRateColor(reportRate))}>
                          {formatPercentage(reportRate)}
                        </span>
                      ) : (
                        <span className="text-xs text-muted-foreground">--</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {campaign.scheduledStart ? (
                        <span className="text-xs text-muted-foreground">
                          {formatDate(campaign.scheduledStart)}
                        </span>
                      ) : (
                        <span className="text-xs text-muted-foreground">Not set</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-8 opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <MoreHorizontal className="size-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onViewDetails(campaign); }}>
                            <Eye className="size-4" /> View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onAction('edit', campaign); }}>
                            <Edit className="size-4" /> Edit
                          </DropdownMenuItem>
                          {(campaign.status === 'running' || campaign.status === 'scheduled') && (
                            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onAction('pause', campaign); }}>
                              <Pause className="size-4" /> Pause
                            </DropdownMenuItem>
                          )}
                          {campaign.status === 'paused' && (
                            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onAction('resume', campaign); }}>
                              <Play className="size-4" /> Resume
                            </DropdownMenuItem>
                          )}
                          {!['completed', 'cancelled'].includes(campaign.status) && (
                            <DropdownMenuItem
                              variant="destructive"
                              onClick={(e) => { e.stopPropagation(); onAction('cancel', campaign); }}
                            >
                              <XCircle className="size-4" /> Cancel
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onAction('duplicate', campaign); }}>
                            <Copy className="size-4" /> Duplicate
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
}

// =============================================================================
// Create Campaign Dialog
// =============================================================================

function CreateCampaignDialog({
  open,
  onOpenChange,
  onCreate,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreate: (data: Partial<Campaign>) => void;
}) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<CampaignType>('phishing_sim');
  const [priority, setPriority] = useState<CampaignPriority>('medium');
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('');
  const [timezone, setTimezone] = useState('America/New_York');
  const [domainRestrictions, setDomainRestrictions] = useState('');
  const [internalOnly, setInternalOnly] = useState(true);
  const [templateId, setTemplateId] = useState('');
  const [targetCount, setTargetCount] = useState('');
  const [complianceChecked, setComplianceChecked] = useState(false);

  const handleCreate = (asDraft: boolean) => {
    if (!name.trim()) return;
    onCreate({
      name: name.trim(),
      description: description.trim() || undefined,
      type,
      priority,
      status: asDraft ? 'draft' : 'scheduled',
      scheduledStart: scheduledDate && scheduledTime
        ? new Date(`${scheduledDate}T${scheduledTime}`).toISOString()
        : undefined,
      timezone,
      domainRestrictions: domainRestrictions
        ? domainRestrictions.split(',').map(d => d.trim()).filter(Boolean)
        : undefined,
      internalOnly,
      totalTargets: targetCount ? parseInt(targetCount, 10) : 0,
    });
    // Reset form
    setName('');
    setDescription('');
    setType('phishing_sim');
    setPriority('medium');
    setScheduledDate('');
    setScheduledTime('');
    setTimezone('America/New_York');
    setDomainRestrictions('');
    setInternalOnly(true);
    setTemplateId('');
    setTargetCount('');
    setComplianceChecked(false);
    onOpenChange(false);
  };

  const templates = [
    { id: 'tmpl-001', name: 'Microsoft 365 Password Reset', type: 'email' },
    { id: 'tmpl-002', name: 'DocuSign Document Review', type: 'email' },
    { id: 'tmpl-004', name: 'MFA Alert - Unusual Sign-In', type: 'sms' },
    { id: 'tmpl-005', name: 'Office Wi-Fi QR Code', type: 'qr_code' },
    { id: 'tmpl-006', name: 'CEO Urgent Wire Transfer', type: 'email' },
    { id: 'tmpl-007', name: 'Amazon Package Delivery', type: 'email' },
  ];

  const filteredTemplates = templates.filter(t => {
    if (type === 'phishing_sim' || type === 'incident_response') return t.type === 'email' || t.type === 'landing_page';
    if (type === 'sms_sim') return t.type === 'sms';
    if (type === 'qr_sim') return t.type === 'qr_code';
    return true;
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Crosshair className="size-5 text-primary" />
            Create New Campaign
          </DialogTitle>
          <DialogDescription>
            Set up a new security awareness campaign or phishing simulation.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-5 py-2">
          {/* Name */}
          <div className="grid gap-2">
            <Label htmlFor="camp-name">Campaign Name *</Label>
            <Input
              id="camp-name"
              placeholder="e.g. Q1 2025 Phishing Exercise"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          {/* Description */}
          <div className="grid gap-2">
            <Label htmlFor="camp-desc">Description</Label>
            <Textarea
              id="camp-desc"
              placeholder="Describe the purpose and scope of this campaign..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </div>

          {/* Type & Priority */}
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label>Campaign Type</Label>
              <Select value={type} onValueChange={(v) => { setType(v as CampaignType); setTemplateId(''); }}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="phishing_sim">
                    <span className="flex items-center gap-2"><Mail className="size-3.5" /> Phishing Simulation</span>
                  </SelectItem>
                  <SelectItem value="awareness_training">
                    <span className="flex items-center gap-2"><GraduationCap className="size-3.5" /> Awareness Training</span>
                  </SelectItem>
                  <SelectItem value="incident_response">
                    <span className="flex items-center gap-2"><Siren className="size-3.5" /> Incident Response</span>
                  </SelectItem>
                  <SelectItem value="sms_sim">
                    <span className="flex items-center gap-2"><MessageSquare className="size-3.5" /> SMS Simulation</span>
                  </SelectItem>
                  <SelectItem value="qr_sim">
                    <span className="flex items-center gap-2"><QrCode className="size-3.5" /> QR Code Simulation</span>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Priority</Label>
              <Select value={priority} onValueChange={(v) => setPriority(v as CampaignPriority)}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Schedule */}
          <div className="grid gap-2">
            <Label className="flex items-center gap-1.5">
              <Calendar className="size-3.5" /> Schedule
            </Label>
            <div className="grid grid-cols-3 gap-3">
              <Input
                type="date"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                className="text-sm"
              />
              <Input
                type="time"
                value={scheduledTime}
                onChange={(e) => setScheduledTime(e.target.value)}
                className="text-sm"
              />
              <Select value={timezone} onValueChange={setTimezone}>
                <SelectTrigger className="w-full text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TIMEZONES.map((tz) => (
                    <SelectItem key={tz} value={tz}>{tz.replace(/_/g, ' ')}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Template */}
          <div className="grid gap-2">
            <Label className="flex items-center gap-1.5">
              <FileText className="size-3.5" /> Template
            </Label>
            <Select value={templateId} onValueChange={setTemplateId}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select a template..." />
              </SelectTrigger>
              <SelectContent>
                {filteredTemplates.map((t) => (
                  <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Target Count */}
          <div className="grid gap-2">
            <Label className="flex items-center gap-1.5">
              <Target className="size-3.5" /> Estimated Target Count
            </Label>
            <Input
              type="number"
              placeholder="e.g. 250"
              value={targetCount}
              onChange={(e) => setTargetCount(e.target.value)}
              min={1}
            />
          </div>

          {/* Domain Restrictions */}
          <div className="grid gap-2">
            <Label className="flex items-center gap-1.5">
              <Globe className="size-3.5" /> Domain Restrictions
            </Label>
            <Input
              placeholder="Comma-separated domains, e.g. corp.cysecdon.io, internal.cysecdon.io"
              value={domainRestrictions}
              onChange={(e) => setDomainRestrictions(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Restrict simulation emails to these domains only.
            </p>
          </div>

          {/* Internal Only */}
          <div className="flex items-center justify-between rounded-lg border border-border/50 p-3">
            <div className="space-y-0.5">
              <Label className="flex items-center gap-1.5">
                <Lock className="size-3.5" /> Internal Only
              </Label>
              <p className="text-xs text-muted-foreground">
                Restrict to internal employees only (no external contractors)
              </p>
            </div>
            <Switch checked={internalOnly} onCheckedChange={setInternalOnly} />
          </div>

          <Separator />

          {/* Compliance Checkbox */}
          <div className="flex items-start gap-3 rounded-lg border border-primary/20 bg-primary/5 p-4">
            <Checkbox
              id="compliance"
              checked={complianceChecked}
              onCheckedChange={(checked) => setComplianceChecked(checked === true)}
              className="mt-0.5"
            />
            <div className="grid gap-1">
              <Label htmlFor="compliance" className="text-sm font-medium flex items-center gap-1.5">
                <Shield className="size-3.5 text-primary" /> Safety Compliance
              </Label>
              <p className="text-xs text-muted-foreground leading-relaxed">
                I confirm this campaign is for authorized defensive security testing only.
                All targets have been notified per organizational policy and applicable regulations.
              </p>
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={() => handleCreate(true)}>
            Save as Draft
          </Button>
          <Button
            className="bg-emerald-600 hover:bg-emerald-700 text-white"
            onClick={() => handleCreate(false)}
            disabled={!name.trim() || !complianceChecked}
          >
            <Send className="size-4 mr-1.5" />
            Create & Schedule
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// =============================================================================
// Campaign Detail View
// =============================================================================

function CampaignDetailView({
  campaign,
  onBack,
  onAction,
}: {
  campaign: Campaign;
  onBack: () => void;
  onAction: (action: string, campaign: Campaign) => void;
}) {
  const clickRate = campaign.emailsDelivered > 0
    ? calculatePercentage(campaign.clicksCount, campaign.emailsDelivered) : 0;
  const reportRate = campaign.emailsDelivered > 0
    ? calculatePercentage(campaign.reportsCount, campaign.emailsDelivered) : 0;
  const openRate = campaign.emailsDelivered > 0
    ? calculatePercentage(campaign.opensCount, campaign.emailsDelivered) : 0;
  const deliveryRate = campaign.emailsSent > 0
    ? calculatePercentage(campaign.emailsDelivered, campaign.emailsSent) : 0;
  const trainingRate = campaign.totalTargets > 0
    ? calculatePercentage(campaign.trainingCompleted, campaign.totalTargets) : 0;

  const trendData = useMemo(() => generateClickTrend(campaign), [campaign]);
  const targets = useMemo(() => generateTargets(campaign), [campaign]);

  const TypeIcon = TYPE_ICONS[campaign.type];

  const lifecycleSteps = [
    { label: 'Created', date: campaign.createdAt, done: true },
    { label: 'Approved', date: null, done: !['draft', 'pending_approval'].includes(campaign.status) },
    { label: 'Scheduled', date: campaign.scheduledStart || null, done: ['scheduled', 'running', 'paused', 'completed'].includes(campaign.status) },
    { label: 'Running', date: null, done: ['running', 'paused', 'completed'].includes(campaign.status) },
    { label: 'Completed', date: campaign.scheduledEnd || null, done: campaign.status === 'completed' },
  ];

  const metrics = [
    { label: 'Emails Sent', value: campaign.emailsSent, icon: Send, color: 'text-blue-400' },
    { label: 'Delivered', value: campaign.emailsDelivered, icon: Mail, color: 'text-cyan-400' },
    { label: 'Opens', value: campaign.opensCount, icon: Eye, color: 'text-yellow-400' },
    { label: 'Clicks', value: campaign.clicksCount, icon: Target, color: 'text-red-400' },
    { label: 'Reports', value: campaign.reportsCount, icon: Shield, color: 'text-emerald-400' },
    { label: 'Training Done', value: campaign.trainingCompleted, icon: GraduationCap, color: 'text-green-400' },
  ];

  const chartConfig = {
    rate: { label: 'Click Rate', color: 'oklch(0.696 0.17 162.48)' },
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Back & Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="flex items-start gap-3">
          <Button variant="ghost" size="icon" className="mt-0.5" onClick={onBack}>
            <ChevronLeft className="size-5" />
          </Button>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-xl font-bold">{campaign.name}</h2>
              <Badge variant="outline" className={cn('text-[10px] h-5 border-0 font-semibold', getCampaignStatusColor(campaign.status))}>
                {campaign.status === 'running' && (
                  <span className="size-1.5 rounded-full bg-current mr-1 animate-pulse" />
                )}
                {CAMPAIGN_STATUS_LABELS[campaign.status]}
              </Badge>
              <Badge variant="outline" className={cn('text-[10px] h-5 border-0 font-semibold', CAMPAIGN_PRIORITY_COLORS[campaign.priority])}>
                {CAMPAIGN_PRIORITY_LABELS[campaign.priority]}
              </Badge>
            </div>
            <div className="flex items-center gap-3 mt-1.5">
              <Badge variant="outline" className="text-[10px] h-5 gap-1">
                <TypeIcon className="size-3" />
                {CAMPAIGN_TYPE_LABELS[campaign.type]}
              </Badge>
              {campaign.internalOnly && (
                <Badge variant="outline" className="text-[10px] h-5 gap-1">
                  <Lock className="size-2.5" /> Internal
                </Badge>
              )}
            </div>
            {campaign.description && (
              <p className="text-sm text-muted-foreground mt-2 max-w-2xl">
                {campaign.description}
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0 ml-10 sm:ml-0">
          {(campaign.status === 'running' || campaign.status === 'scheduled') && (
            <Button variant="outline" size="sm" className="gap-1.5" onClick={() => onAction('pause', campaign)}>
              <Pause className="size-3.5" /> Pause
            </Button>
          )}
          {campaign.status === 'paused' && (
            <Button variant="outline" size="sm" className="gap-1.5" onClick={() => onAction('resume', campaign)}>
              <Play className="size-3.5" /> Resume
            </Button>
          )}
          {!['completed', 'cancelled'].includes(campaign.status) && (
            <Button variant="outline" size="sm" className="gap-1.5 text-destructive hover:text-destructive" onClick={() => onAction('cancel', campaign)}>
              <XCircle className="size-3.5" /> Cancel
            </Button>
          )}
          <Button variant="outline" size="sm" className="gap-1.5" onClick={() => onAction('duplicate', campaign)}>
            <Copy className="size-3.5" /> Duplicate
          </Button>
        </div>
      </div>

      {/* Lifecycle Timeline */}
      <Card className="cyber-card">
        <CardContent className="p-4">
          <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium mb-3">
            Campaign Lifecycle
          </p>
          <div className="flex items-center gap-0">
            {lifecycleSteps.map((step, i) => (
              <div key={step.label} className="flex items-center flex-1 last:flex-none">
                <div className="flex flex-col items-center">
                  <div className={cn(
                    'size-6 rounded-full flex items-center justify-center border-2 transition-colors',
                    step.done
                      ? 'bg-primary border-primary text-primary-foreground'
                      : 'bg-muted border-border text-muted-foreground'
                  )}>
                    {step.done && <CheckCircle2 className="size-3.5" />}
                  </div>
                  <span className={cn(
                    'text-[10px] mt-1 font-medium',
                    step.done ? 'text-foreground' : 'text-muted-foreground'
                  )}>
                    {step.label}
                  </span>
                </div>
                {i < lifecycleSteps.length - 1 && (
                  <div className={cn(
                    'flex-1 h-0.5 mx-2 mt-[-12px]',
                    step.done && lifecycleSteps[i + 1]?.done ? 'bg-primary' : 'bg-border'
                  )} />
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {metrics.map((m) => {
          const Icon = m.icon;
          return (
            <Card key={m.label} className="cyber-card">
              <CardContent className="p-3 text-center">
                <Icon className={cn('size-4 mx-auto mb-1', m.color)} />
                <p className="text-lg font-bold">{m.value.toLocaleString()}</p>
                <p className="text-[10px] text-muted-foreground">{m.label}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts & Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Click Rate Trend */}
        <Card className="cyber-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <TrendingUp className="size-4 text-primary" />
              Click Rate Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[200px] w-full aspect-auto">
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="clickGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="oklch(0.696 0.17 162.48)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="oklch(0.696 0.17 162.48)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fontSize: 10 }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 10 }} domain={[0, 'auto']} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Area
                  type="monotone"
                  dataKey="rate"
                  stroke="oklch(0.696 0.17 162.48)"
                  fill="url(#clickGradient)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Rate Summary */}
        <Card className="cyber-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <BarChart3 className="size-4 text-primary" />
              Performance Rates
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Delivery Rate</span>
                <span className="font-medium">{formatPercentage(deliveryRate)}</span>
              </div>
              <Progress value={deliveryRate} className="h-2" />
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Open Rate</span>
                <span className="font-medium">{formatPercentage(openRate)}</span>
              </div>
              <Progress value={openRate} className="h-2" />
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Click Rate</span>
                <span className={cn('font-medium', getClickRateColor(clickRate))}>{formatPercentage(clickRate)}</span>
              </div>
              <Progress value={clickRate} className="h-2" />
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Report Rate</span>
                <span className={cn('font-medium', getReportRateColor(reportRate))}>{formatPercentage(reportRate)}</span>
              </div>
              <Progress value={reportRate} className="h-2" />
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Training Completion</span>
                <span className="font-medium">{formatPercentage(trainingRate)}</span>
              </div>
              <Progress value={trainingRate} className="h-2" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Target List */}
      <Card className="cyber-card">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Users className="size-4 text-primary" />
            Target List
            <Badge variant="outline" className="text-[10px] h-5 ml-1">
              {campaign.totalTargets} total
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="max-h-64">
            <div className="space-y-2">
              {targets.map((target) => (
                <div
                  key={target.id}
                  className="flex items-center justify-between p-2 rounded-lg border border-border/30 hover:bg-muted/20 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="size-7 rounded-full bg-muted flex items-center justify-center text-xs font-medium">
                      {target.email.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-xs font-medium">{target.email}</p>
                      <p className="text-[10px] text-muted-foreground">{target.department}</p>
                    </div>
                  </div>
                  <Badge
                    variant="outline"
                    className={cn('text-[9px] h-4 border-0', TARGET_STATUS_COLORS[target.status])}
                  >
                    {target.status.charAt(0).toUpperCase() + target.status.slice(1)}
                  </Badge>
                </div>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}

// =============================================================================
// Main Campaigns Page
// =============================================================================

export function CampaignsPage() {
  const {
    campaigns,
    setCampaigns,
    selectedCampaign,
    setSelectedCampaign,
    createCampaignOpen,
    setCreateCampaignOpen,
  } = useAppStore();

  // Initialize campaigns from mock data
  useEffect(() => {
    if (campaigns.length === 0) {
      setCampaigns(MOCK_CAMPAIGNS);
    }
  }, [campaigns.length, setCampaigns]);

  // Local state
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [sortField, setSortField] = useState<SortField>('scheduledStart');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [showDetail, setShowDetail] = useState(false);

  // Filter and sort campaigns
  const filteredCampaigns = useMemo(() => {
    let result = [...campaigns];

    // Search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(c =>
        c.name.toLowerCase().includes(q) ||
        c.description?.toLowerCase().includes(q) ||
        CAMPAIGN_TYPE_LABELS[c.type].toLowerCase().includes(q)
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      result = result.filter(c => c.status === statusFilter);
    }

    // Type filter
    if (typeFilter !== 'all') {
      result = result.filter(c => c.type === typeFilter);
    }

    // Sort
    result.sort((a, b) => {
      let cmp = 0;
      switch (sortField) {
        case 'name':
          cmp = a.name.localeCompare(b.name);
          break;
        case 'status':
          cmp = a.status.localeCompare(b.status);
          break;
        case 'type':
          cmp = a.type.localeCompare(b.type);
          break;
        case 'priority': {
          const priorityOrder: Record<CampaignPriority, number> = { critical: 0, high: 1, medium: 2, low: 3 };
          cmp = priorityOrder[a.priority] - priorityOrder[b.priority];
          break;
        }
        case 'totalTargets':
          cmp = a.totalTargets - b.totalTargets;
          break;
        case 'scheduledStart':
          cmp = (a.scheduledStart || '').localeCompare(b.scheduledEnd || '');
          break;
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });

    return result;
  }, [campaigns, searchQuery, statusFilter, typeFilter, sortField, sortDir]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const handleViewDetails = (campaign: Campaign) => {
    setSelectedCampaign(campaign);
    setShowDetail(true);
  };

  const handleBackFromDetail = () => {
    setShowDetail(false);
    setSelectedCampaign(null);
  };

  const handleAction = (action: string, campaign: Campaign) => {
    const updatedCampaigns = campaigns.map(c => {
      if (c.id !== campaign.id) return c;
      switch (action) {
        case 'pause':
          return { ...c, status: 'paused' as CampaignStatus, updatedAt: new Date().toISOString() };
        case 'resume':
          return { ...c, status: 'running' as CampaignStatus, updatedAt: new Date().toISOString() };
        case 'cancel':
          return { ...c, status: 'cancelled' as CampaignStatus, updatedAt: new Date().toISOString() };
        case 'duplicate': {
          const newCampaign: Campaign = {
            ...c,
            id: `camp-${Date.now()}`,
            name: `${c.name} (Copy)`,
            status: 'draft' as CampaignStatus,
            emailsSent: 0,
            emailsDelivered: 0,
            opensCount: 0,
            clicksCount: 0,
            reportsCount: 0,
            trainingCompleted: 0,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
          return newCampaign;
        }
        default:
          return c;
      }
    });

    // For duplicate, add the new campaign
    if (action === 'duplicate') {
      const original = campaigns.find(c => c.id === campaign.id);
      if (original) {
        const newCampaign: Campaign = {
          ...original,
          id: `camp-${Date.now()}`,
          name: `${original.name} (Copy)`,
          status: 'draft',
          emailsSent: 0,
          emailsDelivered: 0,
          opensCount: 0,
          clicksCount: 0,
          reportsCount: 0,
          trainingCompleted: 0,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        setCampaigns([...campaigns, newCampaign]);
      }
    } else {
      setCampaigns(updatedCampaigns);
      // Update selected campaign if it's the one being modified
      if (selectedCampaign?.id === campaign.id) {
        const updated = updatedCampaigns.find(c => c.id === campaign.id);
        if (updated) setSelectedCampaign(updated);
      }
    }
  };

  const handleCreate = (data: Partial<Campaign>) => {
    const newCampaign: Campaign = {
      id: `camp-${Date.now()}`,
      name: data.name || 'Untitled Campaign',
      description: data.description,
      type: data.type || 'phishing_sim',
      status: data.status || 'draft',
      priority: data.priority || 'medium',
      scheduledStart: data.scheduledStart,
      timezone: data.timezone || 'America/New_York',
      domainRestrictions: data.domainRestrictions,
      internalOnly: data.internalOnly ?? true,
      totalTargets: data.totalTargets || 0,
      emailsSent: 0,
      emailsDelivered: 0,
      opensCount: 0,
      clicksCount: 0,
      reportsCount: 0,
      trainingCompleted: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setCampaigns([...campaigns, newCampaign]);
  };

  // Show detail view if a campaign is selected
  if (showDetail && selectedCampaign) {
    return (
      <div className="flex flex-col gap-6 p-4 md:p-6">
        <CampaignDetailView
          campaign={selectedCampaign}
          onBack={handleBackFromDetail}
          onAction={handleAction}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Crosshair className="size-6 text-primary" />
            Campaign Management
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Create, manage, and monitor security awareness campaigns and phishing simulations
          </p>
        </div>
        <Button
          className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white"
          onClick={() => setCreateCampaignOpen(true)}
        >
          <Plus className="size-4" />
          New Campaign
        </Button>
      </div>

      {/* Stats Bar */}
      <CampaignStatsBar campaigns={campaigns} />

      {/* Filters Row */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="Search campaigns by name, description, or type..."
            className="pl-9 bg-background"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
            <SelectItem value="pending_approval">Pending Approval</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="scheduled">Scheduled</SelectItem>
            <SelectItem value="running">Running</SelectItem>
            <SelectItem value="paused">Paused</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Filter by type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="phishing_sim">Phishing Simulation</SelectItem>
            <SelectItem value="awareness_training">Awareness Training</SelectItem>
            <SelectItem value="incident_response">Incident Response</SelectItem>
            <SelectItem value="sms_sim">SMS Simulation</SelectItem>
            <SelectItem value="qr_sim">QR Code Simulation</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Campaigns Table */}
      <CampaignsTable
        campaigns={filteredCampaigns}
        sortField={sortField}
        sortDir={sortDir}
        onSort={handleSort}
        onViewDetails={handleViewDetails}
        onAction={handleAction}
      />

      {/* Results count */}
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>
          Showing {filteredCampaigns.length} of {campaigns.length} campaigns
        </span>
        {(searchQuery || statusFilter !== 'all' || typeFilter !== 'all') && (
          <Button
            variant="ghost"
            size="sm"
            className="text-xs h-6"
            onClick={() => {
              setSearchQuery('');
              setStatusFilter('all');
              setTypeFilter('all');
            }}
          >
            Clear filters
          </Button>
        )}
      </div>

      {/* Create Campaign Dialog */}
      <CreateCampaignDialog
        open={createCampaignOpen}
        onOpenChange={setCreateCampaignOpen}
        onCreate={handleCreate}
      />
    </div>
  );
}
