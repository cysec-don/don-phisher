'use client';

import { useState, useMemo } from 'react';
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  MousePointerClick,
  Flag,
  GraduationCap,
  Shield,
  Download,
  Calendar,
  Users,
  Target,
  Activity,
  RefreshCw,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Progress } from '@/components/ui/progress';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { MOCK_TREND_DATA, MOCK_DEPARTMENT_RISKS } from '@/lib/constants';
import { formatPercentage, formatNumber, getRiskLevel, formatRiskScore } from '@/lib/utils';
import type { TrendDataPoint, DepartmentRisk, AnalyticsOverview } from '@/lib/types';

// =============================================================================
// Color Palette
// =============================================================================
const CHART_COLORS = {
  emerald: '#10b981',
  cyan: '#06b6d4',
  amber: '#f59e0b',
  red: '#ef4444',
  violet: '#8b5cf6',
  rose: '#f43f5e',
  green: '#22c55e',
  orange: '#f97316',
};

const PIE_COLORS = [
  CHART_COLORS.emerald,
  CHART_COLORS.cyan,
  CHART_COLORS.amber,
  CHART_COLORS.red,
  CHART_COLORS.violet,
];

// =============================================================================
// Overview Metrics Data
// =============================================================================
const OVERVIEW_METRICS: {
  label: string;
  value: string;
  trend: string;
  trendUp: boolean;
  trendGood: boolean;
  icon: React.ComponentType<{ className?: string }>;
  iconColor: string;
  iconBg: string;
  sparkColor: string;
}[] = [
  {
    label: 'Total Campaigns',
    value: '24',
    trend: '+3',
    trendUp: true,
    trendGood: true,
    icon: Target,
    iconColor: 'text-emerald-400',
    iconBg: 'bg-emerald-500/10',
    sparkColor: CHART_COLORS.emerald,
  },
  {
    label: 'Phishing Click Rate',
    value: '12.3%',
    trend: '-2.1%',
    trendUp: false,
    trendGood: true,
    icon: MousePointerClick,
    iconColor: 'text-amber-400',
    iconBg: 'bg-amber-500/10',
    sparkColor: CHART_COLORS.amber,
  },
  {
    label: 'Report Rate',
    value: '54.2%',
    trend: '+4.8%',
    trendUp: true,
    trendGood: true,
    icon: Flag,
    iconColor: 'text-cyan-400',
    iconBg: 'bg-cyan-500/10',
    sparkColor: CHART_COLORS.cyan,
  },
  {
    label: 'Training Completion',
    value: '68%',
    trend: '+12%',
    trendUp: true,
    trendGood: true,
    icon: GraduationCap,
    iconColor: 'text-emerald-400',
    iconBg: 'bg-emerald-500/10',
    sparkColor: CHART_COLORS.green,
  },
  {
    label: 'Repeat Offender Rate',
    value: '8.4%',
    trend: '-1.2%',
    trendUp: false,
    trendGood: true,
    icon: AlertTriangle,
    iconColor: 'text-amber-400',
    iconBg: 'bg-amber-500/10',
    sparkColor: CHART_COLORS.orange,
  },
  {
    label: 'Avg Risk Score',
    value: '42',
    trend: '-5',
    trendUp: false,
    trendGood: true,
    icon: Shield,
    iconColor: 'text-violet-400',
    iconBg: 'bg-violet-500/10',
    sparkColor: CHART_COLORS.violet,
  },
];

// =============================================================================
// Risk Heatmap Data
// =============================================================================
const HEATMAP_CATEGORIES = ['Phishing', 'Social Eng.', 'Passwords', 'Data Prot.', 'Incidents'];
const HEATMAP_DEPARTMENTS = ['Sales', 'Marketing', 'Operations', 'Finance', 'HR', 'Executive', 'Engineering', 'Legal'];

// Deterministic heatmap generation based on department risk scores (no Math.random)
function generateHeatmapData(): { dept: string; category: string; value: number }[] {
  const data: { dept: string; category: string; value: number }[] = [];
  const deptRiskMap: Record<string, number> = {};
  MOCK_DEPARTMENT_RISKS.forEach((d) => {
    deptRiskMap[d.department] = d.riskScore;
  });

  // Deterministic offsets per category, derived from category index
  const categoryOffsets = [-10, -5, 3, 8, 12];

  HEATMAP_DEPARTMENTS.forEach((dept) => {
    const baseRisk = deptRiskMap[dept] ?? 50;
    HEATMAP_CATEGORIES.forEach((cat, catIdx) => {
      // Deterministic: use base risk + a fixed offset per category
      const offset = categoryOffsets[catIdx] ?? 0;
      const value = Math.max(0, Math.min(100, baseRisk + offset));
      data.push({ dept, category: cat, value });
    });
  });
  return data;
}

const HEATMAP_DATA = generateHeatmapData();

function getHeatmapColor(value: number): string {
  if (value >= 80) return 'bg-red-500/80';
  if (value >= 60) return 'bg-orange-500/70';
  if (value >= 40) return 'bg-amber-500/60';
  if (value >= 20) return 'bg-yellow-500/50';
  return 'bg-emerald-500/50';
}

function getHeatmapTextColor(value: number): string {
  if (value >= 60) return 'text-white';
  return 'text-foreground';
}

// =============================================================================
// Campaign Type Distribution Data
// =============================================================================
const CAMPAIGN_TYPE_DATA = [
  { name: 'Phishing Sim', value: 42, color: PIE_COLORS[0] },
  { name: 'SMS Phishing', value: 15, color: PIE_COLORS[1] },
  { name: 'QR Phishing', value: 10, color: PIE_COLORS[2] },
  { name: 'Awareness', value: 20, color: PIE_COLORS[3] },
  { name: 'IR Exercise', value: 13, color: PIE_COLORS[4] },
];

// =============================================================================
// Custom Tooltip Component
// =============================================================================
function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ name: string; value: number; color: string }>; label?: string }) {
  if (!active || !payload) return null;
  return (
    <div className="rounded-lg border border-border bg-card/95 backdrop-blur-sm p-3 shadow-xl">
      <p className="text-xs font-medium text-foreground mb-1.5">{label}</p>
      {payload.map((entry, idx) => (
        <div key={idx} className="flex items-center gap-2 text-xs">
          <span className="size-2 rounded-full flex-shrink-0" style={{ backgroundColor: entry.color }} />
          <span className="text-muted-foreground">{entry.name}:</span>
          <span className="font-medium text-foreground">{entry.value}</span>
        </div>
      ))}
    </div>
  );
}

// =============================================================================
// Metric Card with Sparkline
// =============================================================================
function MetricCard({
  label,
  value,
  trend,
  trendUp,
  trendGood,
  icon: Icon,
  iconColor,
  iconBg,
}: {
  label: string;
  value: string;
  trend: string;
  trendUp: boolean;
  trendGood: boolean;
  icon: React.ComponentType<{ className?: string }>;
  iconColor: string;
  iconBg: string;
  sparkColor: string;
}) {
  const trendIsPositive = trendGood === trendUp;
  return (
    <Card className="cyber-card">
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className={`size-9 rounded-lg ${iconBg} flex items-center justify-center flex-shrink-0`}>
            <Icon className={`size-4 ${iconColor}`} />
          </div>
          <div className={`flex items-center gap-1 text-xs font-medium ${trendIsPositive ? 'text-emerald-400' : 'text-red-400'}`}>
            {trendUp ? <TrendingUp className="size-3" /> : <TrendingDown className="size-3" />}
            {trend}
          </div>
        </div>
        <div className="mt-3">
          <p className="text-2xl font-bold tracking-tight">{value}</p>
          <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
        </div>
      </CardContent>
    </Card>
  );
}

// =============================================================================
// Main Analytics Page
// =============================================================================
export function AnalyticsPage() {
  const [dateRange, setDateRange] = useState('30d');
  const [trendMetrics, setTrendMetrics] = useState({
    clicks: true,
    reports: true,
    training: true,
    campaigns: false,
  });

  // Sort department risks by risk score descending for the table
  // TODO: Connect to API with dateRange filter
  const sortedDepartments = useMemo(
    () => [...MOCK_DEPARTMENT_RISKS].sort((a, b) => b.riskScore - a.riskScore),
    [dateRange]
  );

  // Filtered trend data for the line chart
  const visibleTrendKeys = Object.entries(trendMetrics)
    .filter(([, visible]) => visible)
    .map(([key]) => key);

  const toggleMetric = (key: keyof typeof trendMetrics) => {
    setTrendMetrics((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      {/* ========================================================= */}
      {/* Page Header                                               */}
      {/* ========================================================= */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Security Analytics</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Comprehensive risk analysis, campaign metrics, and department-level security insights
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-[140px] h-9 text-xs">
              <Calendar className="size-3.5 mr-1.5 text-muted-foreground" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="14d">Last 14 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" className="gap-2 h-9 text-xs">
            <Download className="size-3.5" />
            Export
          </Button>
        </div>
      </div>

      {/* ========================================================= */}
      {/* Overview Metrics (6 cards)                                */}
      {/* ========================================================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {OVERVIEW_METRICS.map((metric) => (
          <MetricCard key={metric.label} {...metric} />
        ))}
      </div>

      {/* ========================================================= */}
      {/* Main Charts Row (2 columns)                               */}
      {/* ========================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Area Chart - Campaign Effectiveness Over Time */}
        <Card className="cyber-card">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm font-semibold">
                  Campaign Effectiveness Over Time
                </CardTitle>
                <CardDescription className="text-xs mt-0.5">
                  Clicks, reports, and training completions over 30 days
                </CardDescription>
              </div>
              <Activity className="size-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={MOCK_TREND_DATA} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="clicksGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={CHART_COLORS.red} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={CHART_COLORS.red} stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="reportsGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={CHART_COLORS.cyan} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={CHART_COLORS.cyan} stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="trainingGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={CHART_COLORS.emerald} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={CHART_COLORS.emerald} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 10, fill: '#94a3b8' }}
                    tickFormatter={(val: string) => {
                      const d = new Date(val);
                      return `${d.getMonth() + 1}/${d.getDate()}`;
                    }}
                    interval={4}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 10, fill: '#94a3b8' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <RechartsTooltip content={<ChartTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="clicks"
                    name="Clicks"
                    stroke={CHART_COLORS.red}
                    fill="url(#clicksGrad)"
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="reports"
                    name="Reports"
                    stroke={CHART_COLORS.cyan}
                    fill="url(#reportsGrad)"
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="training"
                    name="Training"
                    stroke={CHART_COLORS.emerald}
                    fill="url(#trainingGrad)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Bar Chart - Department Risk Scores */}
        <Card className="cyber-card">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm font-semibold">
                  Department Risk Scores
                </CardTitle>
                <CardDescription className="text-xs mt-0.5">
                  Risk assessment by department (lower is better)
                </CardDescription>
              </div>
              <BarChart3 className="size-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={sortedDepartments}
                  layout="vertical"
                  margin={{ top: 5, right: 20, left: 5, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" horizontal={false} />
                  <XAxis
                    type="number"
                    domain={[0, 100]}
                    tick={{ fontSize: 10, fill: '#94a3b8' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="department"
                    tick={{ fontSize: 11, fill: '#94a3b8' }}
                    axisLine={false}
                    tickLine={false}
                    width={80}
                  />
                  <RechartsTooltip
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null;
                      const data = payload[0].payload as DepartmentRisk;
                      return (
                        <div className="rounded-lg border border-border bg-card/95 backdrop-blur-sm p-3 shadow-xl">
                          <p className="text-xs font-medium text-foreground mb-1">{data.department}</p>
                          <div className="space-y-1 text-xs">
                            <div className="flex justify-between gap-4">
                              <span className="text-muted-foreground">Risk Score:</span>
                              <span className={`font-medium ${formatRiskScore(data.riskScore)}`}>{data.riskScore}</span>
                            </div>
                            <div className="flex justify-between gap-4">
                              <span className="text-muted-foreground">Users:</span>
                              <span className="font-medium">{data.userCount}</span>
                            </div>
                            <div className="flex justify-between gap-4">
                              <span className="text-muted-foreground">Click Rate:</span>
                              <span className="font-medium">{data.clickRate}%</span>
                            </div>
                          </div>
                        </div>
                      );
                    }}
                  />
                  <Bar dataKey="riskScore" radius={[0, 4, 4, 0]} maxBarSize={20}>
                    {sortedDepartments.map((entry, index) => {
                      const level = getRiskLevel(entry.riskScore);
                      const colorMap: Record<string, string> = {
                        critical: CHART_COLORS.red,
                        high: CHART_COLORS.orange,
                        medium: CHART_COLORS.amber,
                        low: CHART_COLORS.emerald,
                      };
                      return <Cell key={index} fill={colorMap[level]} />;
                    })}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ========================================================= */}
      {/* Risk Heatmap                                              */}
      {/* ========================================================= */}
      <Card className="cyber-card">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-sm font-semibold">Risk Heatmap</CardTitle>
              <CardDescription className="text-xs mt-0.5">
                Department vs. risk category assessment matrix
              </CardDescription>
            </div>
            <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
              <span>Low</span>
              <div className="flex gap-0.5">
                <div className="size-3 rounded-sm bg-emerald-500/50" />
                <div className="size-3 rounded-sm bg-yellow-500/50" />
                <div className="size-3 rounded-sm bg-amber-500/60" />
                <div className="size-3 rounded-sm bg-orange-500/70" />
                <div className="size-3 rounded-sm bg-red-500/80" />
              </div>
              <span>High</span>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-2">
          <div className="overflow-x-auto">
            <div className="min-w-[500px]">
              {/* Header row */}
              <div className="grid grid-cols-[100px_repeat(5,1fr)] gap-1 mb-1">
                <div />
                {HEATMAP_CATEGORIES.map((cat) => (
                  <div key={cat} className="text-[10px] text-muted-foreground text-center font-medium py-1">
                    {cat}
                  </div>
                ))}
              </div>
              {/* Data rows */}
              {HEATMAP_DEPARTMENTS.map((dept) => (
                <div key={dept} className="grid grid-cols-[100px_repeat(5,1fr)] gap-1 mb-1">
                  <div className="text-xs text-muted-foreground flex items-center pr-2 font-medium truncate">
                    {dept}
                  </div>
                  {HEATMAP_CATEGORIES.map((cat) => {
                    const cell = HEATMAP_DATA.find(
                      (d) => d.dept === dept && d.category === cat
                    );
                    const value = cell?.value ?? 0;
                    return (
                      <div
                        key={`${dept}-${cat}`}
                        className={`rounded-md flex items-center justify-center text-[10px] font-medium py-2 ${getHeatmapColor(value)} ${getHeatmapTextColor(value)} transition-colors hover:opacity-80 cursor-default`}
                        title={`${dept} - ${cat}: ${value}`}
                      >
                        {value}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ========================================================= */}
      {/* Trend Analysis (Full Width)                               */}
      {/* ========================================================= */}
      <Card className="cyber-card">
        <CardHeader className="pb-2">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <CardTitle className="text-sm font-semibold">Trend Analysis</CardTitle>
              <CardDescription className="text-xs mt-0.5">
                Key security metrics trends over the past 30 days
              </CardDescription>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {([
                { key: 'clicks' as const, label: 'Clicks', color: CHART_COLORS.red },
                { key: 'reports' as const, label: 'Reports', color: CHART_COLORS.cyan },
                { key: 'training' as const, label: 'Training', color: CHART_COLORS.emerald },
                { key: 'campaigns' as const, label: 'Campaigns', color: CHART_COLORS.amber },
              ]).map((metric) => (
                <button
                  key={metric.key}
                  onClick={() => toggleMetric(metric.key)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium transition-all border ${
                    trendMetrics[metric.key]
                      ? 'border-border/50 bg-muted/50 text-foreground'
                      : 'border-transparent text-muted-foreground opacity-50'
                  }`}
                >
                  <span
                    className="size-2 rounded-full"
                    style={{ backgroundColor: metric.color }}
                  />
                  {metric.label}
                </button>
              ))}
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={MOCK_TREND_DATA} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 10, fill: '#94a3b8' }}
                  tickFormatter={(val: string) => {
                    const d = new Date(val);
                    return `${d.getMonth() + 1}/${d.getDate()}`;
                  }}
                  interval={3}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 10, fill: '#94a3b8' }}
                  axisLine={false}
                  tickLine={false}
                />
                <RechartsTooltip content={<ChartTooltip />} />
                <Legend
                  wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }}
                  formatter={(value: string) => (
                    <span className="text-muted-foreground">{value}</span>
                  )}
                />
                {trendMetrics.clicks && (
                  <Line
                    type="monotone"
                    dataKey="clicks"
                    name="Clicks"
                    stroke={CHART_COLORS.red}
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 4, strokeWidth: 0 }}
                  />
                )}
                {trendMetrics.reports && (
                  <Line
                    type="monotone"
                    dataKey="reports"
                    name="Reports"
                    stroke={CHART_COLORS.cyan}
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 4, strokeWidth: 0 }}
                  />
                )}
                {trendMetrics.training && (
                  <Line
                    type="monotone"
                    dataKey="training"
                    name="Training"
                    stroke={CHART_COLORS.emerald}
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 4, strokeWidth: 0 }}
                  />
                )}
                {trendMetrics.campaigns && (
                  <Line
                    type="monotone"
                    dataKey="campaigns"
                    name="Campaigns"
                    stroke={CHART_COLORS.amber}
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 4, strokeWidth: 0 }}
                  />
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* ========================================================= */}
      {/* Bottom Row (2 columns)                                    */}
      {/* ========================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Left: Top At-Risk Departments Table */}
        <Card className="cyber-card">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm font-semibold">Top At-Risk Departments</CardTitle>
                <CardDescription className="text-xs mt-0.5">
                  Departments ranked by risk score
                </CardDescription>
              </div>
              <Users className="size-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="max-h-[300px] overflow-y-auto">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent border-border/50">
                    <TableHead className="text-[11px] h-8">Department</TableHead>
                    <TableHead className="text-[11px] h-8 text-center">Risk</TableHead>
                    <TableHead className="text-[11px] h-8 text-center">Users</TableHead>
                    <TableHead className="text-[11px] h-8 text-center">Click Rate</TableHead>
                    <TableHead className="text-[11px] h-8 text-center">Training</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedDepartments.map((dept) => {
                    const level = getRiskLevel(dept.riskScore);
                    const levelColors: Record<string, string> = {
                      critical: 'text-red-400 bg-red-500/10',
                      high: 'text-orange-400 bg-orange-500/10',
                      medium: 'text-yellow-400 bg-yellow-500/10',
                      low: 'text-emerald-400 bg-emerald-500/10',
                    };
                    return (
                      <TableRow key={dept.department} className="border-border/30">
                        <TableCell className="text-xs font-medium py-2.5">
                          {dept.department}
                        </TableCell>
                        <TableCell className="text-center py-2.5">
                          <Badge className={`text-[10px] border-0 ${levelColors[level]}`}>
                            {dept.riskScore}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs text-center text-muted-foreground py-2.5">
                          {dept.userCount}
                        </TableCell>
                        <TableCell className="text-xs text-center py-2.5">
                          <span className={dept.clickRate > 25 ? 'text-red-400 font-medium' : dept.clickRate > 15 ? 'text-amber-400' : 'text-emerald-400'}>
                            {formatPercentage(dept.clickRate)}
                          </span>
                        </TableCell>
                        <TableCell className="py-2.5">
                          <div className="flex items-center gap-2">
                            <Progress
                              value={dept.trainingCompletion}
                              className="h-1.5 flex-1 [&>div]:bg-emerald-500"
                            />
                            <span className="text-[10px] text-muted-foreground w-8 text-right">
                              {dept.trainingCompletion}%
                            </span>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Right: Campaign Type Distribution Pie Chart */}
        <Card className="cyber-card">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm font-semibold">Campaign Type Distribution</CardTitle>
                <CardDescription className="text-xs mt-0.5">
                  Breakdown of active campaigns by type
                </CardDescription>
              </div>
              <Target className="size-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="h-[300px] flex items-center">
              <div className="w-1/2 h-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={CAMPAIGN_TYPE_DATA}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={85}
                      paddingAngle={3}
                      dataKey="value"
                      stroke="none"
                    >
                      {CAMPAIGN_TYPE_DATA.map((entry, index) => (
                        <Cell key={index} fill={entry.color} />
                      ))}
                    </Pie>
                    <RechartsTooltip
                      content={({ active, payload }) => {
                        if (!active || !payload?.length) return null;
                        const data = payload[0].payload as typeof CAMPAIGN_TYPE_DATA[number];
                        return (
                          <div className="rounded-lg border border-border bg-card/95 backdrop-blur-sm p-3 shadow-xl">
                            <div className="flex items-center gap-2">
                              <span className="size-2.5 rounded-full" style={{ backgroundColor: data.color }} />
                              <span className="text-xs font-medium text-foreground">{data.name}</span>
                            </div>
                            <p className="text-lg font-bold mt-1">{data.value}%</p>
                          </div>
                        );
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="w-1/2 space-y-3 pl-4">
                {CAMPAIGN_TYPE_DATA.map((item) => (
                  <div key={item.name} className="flex items-center gap-3">
                    <span
                      className="size-3 rounded-sm flex-shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium truncate">{item.name}</span>
                        <span className="text-xs font-bold ml-2">{item.value}%</span>
                      </div>
                      <Progress
                        value={item.value}
                        className="h-1 mt-1"
                        style={{
                          ['--progress-color' as string]: item.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
