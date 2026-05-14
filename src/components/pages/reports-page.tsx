'use client';

import { useEffect, useState } from 'react';
import {
  FileBarChart,
  Download,
  Plus,
  Clock,
  CheckCircle,
  Loader2,
  Trash2,
  BarChart3,
  Shield,
  AlertTriangle,
  TrendingUp,
  Users,
  FileText,
  Search,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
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
import { useAppStore } from '@/lib/store';
import {
  MOCK_REPORTS,
  REPORT_TYPE_LABELS,
  REPORT_STATUS_COLORS,
} from '@/lib/constants';
import { formatDate, snakeToTitle } from '@/lib/utils';
import type { Report, ReportType, ReportFormat, ReportStatus } from '@/lib/types';

const REPORT_TYPE_ICONS: Record<ReportType, React.ComponentType<{ className?: string }>> = {
  campaign_summary: BarChart3,
  compliance: Shield,
  risk_assessment: AlertTriangle,
  executive: TrendingUp,
  department: Users,
};

const REPORT_TYPE_COLORS: Record<ReportType, string> = {
  campaign_summary: 'bg-blue-500/15 text-blue-400',
  compliance: 'bg-emerald-500/15 text-emerald-400',
  risk_assessment: 'bg-orange-500/15 text-orange-400',
  executive: 'bg-purple-500/15 text-purple-400',
  department: 'bg-cyan-500/15 text-cyan-400',
};

const REPORT_TYPE_DESCRIPTIONS: Record<ReportType, string> = {
  campaign_summary: 'Comprehensive overview of campaign performance, click rates, and user engagement metrics.',
  compliance: 'Regulatory compliance status, framework scores, and audit findings summary.',
  risk_assessment: 'Organization-wide risk analysis with department breakdowns and trend data.',
  executive: 'High-level security posture summary for C-suite and board reporting.',
  department: 'Department-specific security metrics, training progress, and risk comparisons.',
};

const STATUS_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  ready: CheckCircle,
  generating: Loader2,
  failed: Clock,
};

export function ReportsPage() {
  const { reports, setReports } = useAppStore();
  const [generateOpen, setGenerateOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (reports.length === 0) {
      setReports(MOCK_REPORTS);
    }
  }, [reports.length, setReports]);

  const filteredReports = reports.filter((r) => {
    if (!searchQuery) return true;
    return (
      r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      REPORT_TYPE_LABELS[r.type].toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  const formatBadge = (fmt: string) => {
    const map: Record<string, string> = {
      pdf: 'bg-red-500/15 text-red-400',
      csv: 'bg-green-500/15 text-green-400',
      json: 'bg-yellow-500/15 text-yellow-400',
    };
    return map[fmt] || 'bg-muted text-muted-foreground';
  };

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Reports</h2>
          <p className="text-sm text-muted-foreground">
            Generate, download, and manage security reports
          </p>
        </div>
        <Dialog open={generateOpen} onOpenChange={setGenerateOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="size-4" />
              Generate Report
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[480px]">
            <DialogHeader>
              <DialogTitle>Generate New Report</DialogTitle>
              <DialogDescription>
                Create a new security report with custom parameters.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label>Report Title</Label>
                <Input placeholder="e.g., Q1 2025 Security Assessment" />
              </div>
              <div className="space-y-2">
                <Label>Report Type</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select report type" />
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.entries(REPORT_TYPE_LABELS) as [ReportType, string][]).map(
                      ([key, label]) => (
                        <SelectItem key={key} value={key}>
                          {label}
                        </SelectItem>
                      )
                    )}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Output Format</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select format" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pdf">PDF Document</SelectItem>
                    <SelectItem value="csv">CSV Spreadsheet</SelectItem>
                    <SelectItem value="json">JSON Data</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Start Date</Label>
                  <Input type="date" />
                </div>
                <div className="space-y-2">
                  <Label>End Date</Label>
                  <Input type="date" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Period Label</Label>
                <Input placeholder="e.g., Q1 2025, Feb 2025" />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setGenerateOpen(false)}>
                Cancel
              </Button>
              <Button onClick={() => setGenerateOpen(false)}>
                <FileBarChart className="size-3.5 mr-1.5" />
                Generate
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Report Type Cards */}
      <div>
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          Report Types
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {(Object.entries(REPORT_TYPE_LABELS) as [ReportType, string][]).map(([type, label]) => {
            const Icon = REPORT_TYPE_ICONS[type] || FileBarChart;
            const color = REPORT_TYPE_COLORS[type];
            const desc = REPORT_TYPE_DESCRIPTIONS[type];
            return (
              <Card
                key={type}
                className="cyber-card hover:border-primary/20 transition-colors cursor-pointer group"
              >
                <CardHeader className="pb-2">
                  <div className="flex items-center gap-2.5">
                    <div className={`size-9 rounded-lg flex items-center justify-center ${color.split(' ')[0]}`}>
                      <Icon className={`size-4 ${color.split(' ')[1]}`} />
                    </div>
                    <CardTitle className="text-sm font-semibold">{label}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3">
                    {desc}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Search */}
      <div className="flex gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="Search reports..."
            className="pl-9 bg-background"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Reports Table */}
      <Card className="cyber-card overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-border/50 hover:bg-transparent">
                  <TableHead>Report</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead className="text-center">Format</TableHead>
                  <TableHead>Period</TableHead>
                  <TableHead className="text-center">Status</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredReports.map((report) => {
                  const StatusIcon = STATUS_ICONS[report.status] || Clock;
                  const TypeIcon = REPORT_TYPE_ICONS[report.type] || FileBarChart;
                  return (
                    <TableRow
                      key={report.id}
                      className="border-border/30 hover:bg-muted/30"
                    >
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="size-9 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                            <TypeIcon className="size-4 text-primary" />
                          </div>
                          <p className="text-sm font-medium">{report.title}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          className={`${REPORT_TYPE_COLORS[report.type]} border-0 text-[10px]`}
                        >
                          {REPORT_TYPE_LABELS[report.type]}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge
                          className={`${formatBadge(report.format)} border-0 text-[10px] uppercase`}
                        >
                          {report.format}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {report.period || '—'}
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge
                          className={`${REPORT_STATUS_COLORS[report.status]} border-0 text-[10px] gap-0.5`}
                        >
                          <StatusIcon
                            className={`size-3 ${
                              report.status === 'generating' ? 'animate-spin' : ''
                            }`}
                          />
                          {snakeToTitle(report.status)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {formatDate(report.createdAt)}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          {report.status === 'ready' && (
                            <Button variant="ghost" size="icon" className="size-7">
                              <Download className="size-4 text-primary" />
                              <span className="sr-only">Download</span>
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-7 text-muted-foreground hover:text-red-400"
                          >
                            <Trash2 className="size-4" />
                            <span className="sr-only">Delete</span>
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
                {filteredReports.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      <FileBarChart className="size-12 mx-auto mb-3 opacity-30" />
                      <p className="text-sm">No reports found.</p>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
