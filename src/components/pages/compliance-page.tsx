'use client';

import { useEffect, useState, useMemo } from 'react';
import {
  ShieldCheck,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Info,
  Clock,
  Search,
  Filter,
  FileWarning,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useAppStore } from '@/lib/store';
import {
  MOCK_COMPLIANCE_EVENTS,
  MOCK_AUDIT_LOGS,
  COMPLIANCE_STATUS_COLORS,
  COMPLIANCE_TYPE_LABELS,
  AUDIT_SEVERITY_COLORS,
} from '@/lib/constants';
import { formatDate, formatRelativeTime, snakeToTitle } from '@/lib/utils';
import type { ComplianceEvent, ComplianceType, ComplianceStatus, AuditLog, AuditSeverity } from '@/lib/types';

const FRAMEWORK_DATA = [
  {
    type: 'gdpr' as ComplianceType,
    label: 'GDPR',
    description: 'General Data Protection Regulation',
    score: 85,
    totalControls: 42,
    passedControls: 36,
    failedControls: 2,
    pendingControls: 4,
    icon: '🇪🇺',
  },
  {
    type: 'soc2' as ComplianceType,
    label: 'SOC 2',
    description: 'Service Organization Control Type II',
    score: 92,
    totalControls: 58,
    passedControls: 54,
    failedControls: 0,
    pendingControls: 4,
    icon: '🔒',
  },
  {
    type: 'iso27001' as ComplianceType,
    label: 'ISO 27001',
    description: 'Information Security Management System',
    score: 78,
    totalControls: 114,
    passedControls: 89,
    failedControls: 1,
    pendingControls: 24,
    icon: '📋',
  },
  {
    type: 'hipaa' as ComplianceType,
    label: 'HIPAA',
    description: 'Health Insurance Portability and Accountability',
    score: 70,
    totalControls: 35,
    passedControls: 25,
    failedControls: 1,
    pendingControls: 9,
    icon: '🏥',
  },
  {
    type: 'pci_dss' as ComplianceType,
    label: 'PCI DSS',
    description: 'Payment Card Industry Data Security Standard',
    score: 95,
    totalControls: 64,
    passedControls: 61,
    failedControls: 0,
    pendingControls: 3,
    icon: '💳',
  },
];

const STATUS_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  compliant: CheckCircle,
  warning: AlertTriangle,
  violation: XCircle,
  remediation_required: AlertTriangle,
};

const SEVERITY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  info: Info,
  warning: AlertTriangle,
  high: FileWarning,
  critical: XCircle,
};

export function CompliancePage() {
  const { complianceEvents, setComplianceEvents, auditLogs, setAuditLogs } = useAppStore();
  const [auditSeverityFilter, setAuditSeverityFilter] = useState<string>('all');
  const [auditResourceFilter, setAuditResourceFilter] = useState<string>('all');
  const [complianceSearch, setComplianceSearch] = useState('');

  useEffect(() => {
    if (complianceEvents.length === 0) {
      setComplianceEvents(MOCK_COMPLIANCE_EVENTS);
    }
    if (auditLogs.length === 0) {
      setAuditLogs(MOCK_AUDIT_LOGS);
    }
  }, [complianceEvents.length, auditLogs.length, setComplianceEvents, setAuditLogs]);

  const auditResources = useMemo(
    () => [...new Set(auditLogs.map((l) => l.resource))],
    [auditLogs]
  );

  const filteredAuditLogs = useMemo(() => {
    return auditLogs.filter((log) => {
      const matchesSeverity =
        auditSeverityFilter === 'all' || log.severity === auditSeverityFilter;
      const matchesResource =
        auditResourceFilter === 'all' || log.resource === auditResourceFilter;
      return matchesSeverity && matchesResource;
    });
  }, [auditLogs, auditSeverityFilter, auditResourceFilter]);

  const filteredComplianceEvents = useMemo(() => {
    if (!complianceSearch) return complianceEvents;
    return complianceEvents.filter(
      (e) =>
        e.description.toLowerCase().includes(complianceSearch.toLowerCase()) ||
        e.category.toLowerCase().includes(complianceSearch.toLowerCase()) ||
        COMPLIANCE_TYPE_LABELS[e.type].toLowerCase().includes(complianceSearch.toLowerCase())
    );
  }, [complianceEvents, complianceSearch]);

  const overallScore = useMemo(() => {
    const total = FRAMEWORK_DATA.reduce((sum, fw) => sum + fw.score, 0);
    return Math.round(total / FRAMEWORK_DATA.length);
  }, []);

  const complianceScoreColor = (score: number) => {
    if (score >= 90) return 'text-emerald-400';
    if (score >= 70) return 'text-yellow-400';
    if (score >= 50) return 'text-orange-400';
    return 'text-red-400';
  };

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Compliance Center</h2>
        <p className="text-sm text-muted-foreground">
          Regulatory compliance monitoring, audit trail, and framework management
        </p>
      </div>

      {/* Overall Compliance Score */}
      <Card className="cyber-card cyber-glow">
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            {/* Circular Progress */}
            <div className="relative size-28 flex-shrink-0">
              <svg className="size-28 -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="6"
                  className="text-muted/30"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="6"
                  strokeDasharray={`${overallScore * 2.64} 264`}
                  strokeLinecap="round"
                  className="text-primary"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <span className={`text-3xl font-bold ${complianceScoreColor(overallScore)}`}>
                    {overallScore}
                  </span>
                  <span className="text-xs text-muted-foreground block">/ 100</span>
                </div>
              </div>
            </div>

            <div className="flex-1">
              <h3 className="text-lg font-bold">Overall Compliance Score</h3>
              <p className="text-sm text-muted-foreground mt-1">
                {complianceEvents.filter((e) => e.status === 'violation').length} violations and{' '}
                {complianceEvents.filter((e) => e.status === 'remediation_required').length}{' '}
                remediation items require immediate attention across{' '}
                {FRAMEWORK_DATA.filter((fw) => fw.score < 90).length} frameworks.
              </p>
              <div className="flex flex-wrap gap-2 mt-3">
                <Badge className="bg-emerald-500/20 text-emerald-400 border-0 text-[10px]">
                  <CheckCircle className="size-3 mr-1" />
                  {FRAMEWORK_DATA.filter((fw) => fw.score >= 90).length} Compliant
                </Badge>
                <Badge className="bg-yellow-500/20 text-yellow-400 border-0 text-[10px]">
                  <AlertTriangle className="size-3 mr-1" />
                  {FRAMEWORK_DATA.filter((fw) => fw.score >= 70 && fw.score < 90).length} Warning
                </Badge>
                <Badge className="bg-orange-500/20 text-orange-400 border-0 text-[10px]">
                  <AlertTriangle className="size-3 mr-1" />
                  {FRAMEWORK_DATA.filter((fw) => fw.score < 70).length} Action Needed
                </Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Compliance Framework Cards */}
      <div>
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          Frameworks
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {FRAMEWORK_DATA.map((fw) => {
            const StatusIcon =
              fw.score >= 90
                ? CheckCircle
                : fw.score >= 70
                ? AlertTriangle
                : XCircle;
            const statusLabel =
              fw.score >= 90
                ? 'Compliant'
                : fw.score >= 70
                ? 'Warning'
                : 'Action Needed';
            const statusColor =
              fw.score >= 90
                ? 'bg-emerald-500/20 text-emerald-400'
                : fw.score >= 70
                ? 'bg-yellow-500/20 text-yellow-400'
                : 'bg-orange-500/20 text-orange-400';

            return (
              <Card
                key={fw.type}
                className="cyber-card hover:border-primary/20 transition-colors cursor-pointer"
              >
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{fw.icon}</span>
                      <CardTitle className="text-sm font-semibold">{fw.label}</CardTitle>
                    </div>
                    <Badge className={`${statusColor} border-0 text-[10px] gap-0.5`}>
                      <StatusIcon className="size-3" />
                      {statusLabel}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-muted-foreground">Score</span>
                      <span className={`font-bold ${complianceScoreColor(fw.score)}`}>
                        {fw.score}%
                      </span>
                    </div>
                    <Progress value={fw.score} className="h-2" />
                  </div>
                  <div className="grid grid-cols-3 gap-1 text-center text-[10px]">
                    <div className="bg-emerald-500/10 rounded p-1">
                      <p className="font-bold text-emerald-400">{fw.passedControls}</p>
                      <p className="text-muted-foreground">Passed</p>
                    </div>
                    <div className="bg-red-500/10 rounded p-1">
                      <p className="font-bold text-red-400">{fw.failedControls}</p>
                      <p className="text-muted-foreground">Failed</p>
                    </div>
                    <div className="bg-yellow-500/10 rounded p-1">
                      <p className="font-bold text-yellow-400">{fw.pendingControls}</p>
                      <p className="text-muted-foreground">Pending</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Compliance Events Table */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
            Compliance Events
          </h3>
        </div>
        <div className="mb-3">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input
              placeholder="Search events..."
              className="pl-9 bg-background"
              value={complianceSearch}
              onChange={(e) => setComplianceSearch(e.target.value)}
            />
          </div>
        </div>
        <Card className="cyber-card overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-border/50 hover:bg-transparent">
                  <TableHead>Framework</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead className="text-center">Status</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead>Created</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredComplianceEvents.map((event) => {
                  const StatusIcon = STATUS_ICONS[event.status] || Info;
                  return (
                    <TableRow
                      key={event.id}
                      className="border-border/30 hover:bg-muted/30"
                    >
                      <TableCell>
                        <Badge variant="outline" className="text-[10px]">
                          {COMPLIANCE_TYPE_LABELS[event.type]}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm">{event.category}</TableCell>
                      <TableCell className="text-sm max-w-[300px]">
                        <p className="truncate">{event.description}</p>
                        {event.remediation && (
                          <p className="text-xs text-muted-foreground mt-0.5 truncate">
                            <span className="font-medium">Remediation:</span> {event.remediation}
                          </p>
                        )}
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge
                          className={`${COMPLIANCE_STATUS_COLORS[event.status]} border-0 text-[10px] gap-0.5`}
                        >
                          <StatusIcon className="size-3" />
                          {snakeToTitle(event.status)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {event.dueDate ? formatDate(event.dueDate) : '—'}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {formatDate(event.createdAt)}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </Card>
      </div>

      {/* Audit Log Table */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
            Audit Log
          </h3>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 mb-3">
          <Select value={auditSeverityFilter} onValueChange={setAuditSeverityFilter}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Severity" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Severity</SelectItem>
              <SelectItem value="info">Info</SelectItem>
              <SelectItem value="warning">Warning</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="critical">Critical</SelectItem>
            </SelectContent>
          </Select>
          <Select value={auditResourceFilter} onValueChange={setAuditResourceFilter}>
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="Resource" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Resources</SelectItem>
              {auditResources.map((r) => (
                <SelectItem key={r} value={r}>
                  {snakeToTitle(r)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Card className="cyber-card overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-border/50 hover:bg-transparent">
                  <TableHead>Timestamp</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Resource</TableHead>
                  <TableHead>User</TableHead>
                  <TableHead className="text-center">Severity</TableHead>
                  <TableHead>Description</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAuditLogs.map((log) => {
                  const SevIcon = SEVERITY_ICONS[log.severity] || Info;
                  return (
                    <TableRow
                      key={log.id}
                      className="border-border/30 hover:bg-muted/30"
                    >
                      <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <Clock className="size-3" />
                          {formatRelativeTime(log.timestamp)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <code className="text-xs bg-muted/50 px-1.5 py-0.5 rounded font-mono">
                          {log.action}
                        </code>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-[10px]">
                          {snakeToTitle(log.resource)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm">{log.userName || 'System'}</TableCell>
                      <TableCell className="text-center">
                        <Badge
                          className={`${AUDIT_SEVERITY_COLORS[log.severity]} border-0 text-[10px] gap-0.5`}
                        >
                          <SevIcon className="size-3" />
                          {log.severity}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground max-w-[300px]">
                        <p className="truncate">{log.description}</p>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </Card>
      </div>
    </div>
  );
}
