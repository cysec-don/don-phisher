'use client';

import { useMemo } from 'react';
import {
  Activity,
  Users,
  AlertTriangle,
  MousePointerClick,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  Clock,
  Shield,
  Crosshair,
  GraduationCap,
  FileBarChart,
  ShieldCheck,
  Siren,
  UserCog,
  Zap,
  Bell,
  Lock,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Info,
  Radio,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  RadialBarChart,
  RadialBar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';

import { useAppStore } from '@/lib/store';
import type { TrendDataPoint, DepartmentRisk, Campaign, User } from '@/lib/types';
import {
  MOCK_TREND_DATA,
  MOCK_DEPARTMENT_RISKS,
  MOCK_CAMPAIGNS,
  MOCK_NOTIFICATIONS,
  MOCK_USERS,
} from '@/lib/constants';
import { formatPercentage, formatNumber, formatDate, getRiskLevel } from '@/lib/utils';

// ---------------------------------------------------------------------------
// Color palette
// ---------------------------------------------------------------------------
const CHART_COLORS = {
  emerald: '#10b981',
  cyan: '#06b6d4',
  amber: '#f59e0b',
  red: '#ef4444',
  purple: '#8b5cf6',
  slate: '#64748b',
};

const RADIAL_COLORS = ['#10b981', '#06b6d4', '#f59e0b', '#ef4444'];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function getRiskColor(score: number): string {
  const level = getRiskLevel(score);
  switch (level) {
    case 'critical':
      return 'text-red-400';
    case 'high':
      return 'text-orange-400';
    case 'medium':
      return 'text-yellow-400';
    case 'low':
      return 'text-green-400';
  }
}

function getRiskBadgeClasses(score: number): string {
  const level = getRiskLevel(score);
  switch (level) {
    case 'critical':
      return 'bg-red-500/20 text-red-400 border-red-500/30';
    case 'high':
      return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
    case 'medium':
      return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
    case 'low':
      return 'bg-green-500/20 text-green-400 border-green-500/30';
  }
}

function getInitials(name?: string | null): string {
  if (!name) return '??';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

/** Single stat card in the top row */
function StatCard({
  title,
  value,
  icon: Icon,
  iconBg,
  trend,
  trendUp,
  subtitle,
}: {
  title: string;
  value: string;
  icon: React.ComponentType<{ className?: string }>;
  iconBg: string;
  trend: string;
  trendUp: boolean;
  subtitle?: string;
}) {
  return (
    <Card className="cyber-card transition-all duration-300 hover:shadow-lg hover:shadow-emerald-500/5 hover:-translate-y-0.5">
      <CardContent className="p-4 md:p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground font-medium">{title}</p>
            <p className="text-2xl md:text-3xl font-bold tracking-tight">{value}</p>
            <div className="flex items-center gap-1.5 text-xs">
              {trendUp ? (
                <TrendingUp className="size-3 text-emerald-400" />
              ) : (
                <TrendingDown className="size-3 text-red-400" />
              )}
              <span className={trendUp ? 'text-emerald-400' : 'text-red-400'}>{trend}</span>
              {subtitle && <span className="text-muted-foreground ml-1">{subtitle}</span>}
            </div>
          </div>
          <div className={`flex items-center justify-center size-10 md:size-12 rounded-xl ${iconBg}`}>
            <Icon className="size-5 md:size-6 text-white" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Main Dashboard Page
// ---------------------------------------------------------------------------
export function DashboardPage() {
  const { campaigns, notifications } = useAppStore();

  // ---- Derived data ----
  const activeCampaigns = useMemo(
    () => (campaigns.length > 0 ? campaigns : MOCK_CAMPAIGNS).filter(
      (c) => c.status === 'running' || c.status === 'scheduled'
    ).length,
    [campaigns]
  );

  const totalUsers = useMemo(() => MOCK_USERS.length, []);
  const avgRiskScore = useMemo(
    () => Math.round(MOCK_USERS.reduce((s, u) => s + u.riskScore, 0) / MOCK_USERS.length),
    []
  );
  const avgClickRate = useMemo(() => {
    const depts = MOCK_DEPARTMENT_RISKS;
    return +(depts.reduce((s, d) => s + d.clickRate, 0) / depts.length).toFixed(1);
  }, []);

  // Top at-risk users
  const topRiskUsers = useMemo(
    () => [...MOCK_USERS].sort((a, b) => b.riskScore - a.riskScore).slice(0, 5),
    []
  );

  // Campaign status distribution for donut chart
  const campaignStatusData = useMemo(() => {
    const all = campaigns.length > 0 ? campaigns : MOCK_CAMPAIGNS;
    const counts: Record<string, number> = {};
    all.forEach((c) => {
      counts[c.status] = (counts[c.status] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [campaigns]);

  // Security posture radial data
  const postureData = useMemo(
    () => [
      { name: 'Phishing Resilience', value: 72, fill: RADIAL_COLORS[0] },
      { name: 'Training', value: 68, fill: RADIAL_COLORS[1] },
      { name: 'MFA', value: 85, fill: RADIAL_COLORS[2] },
      { name: 'Report Rate', value: 54, fill: RADIAL_COLORS[3] },
    ],
    []
  );

  // Recent activity items
  const recentActivity = useMemo(
    () => [
      {
        id: '1',
        icon: Crosshair,
        iconColor: 'text-emerald-400',
        dotColor: 'bg-emerald-400',
        text: 'Q1 2025 Spear Phishing Exercise started',
        time: '2 hours ago',
      },
      {
        id: '2',
        icon: Lock,
        iconColor: 'text-red-400',
        dotColor: 'bg-red-400',
        text: 'Emily Thompson account locked - 3 failed simulations',
        time: '4 hours ago',
      },
      {
        id: '3',
        icon: ShieldCheck,
        iconColor: 'text-amber-400',
        dotColor: 'bg-amber-400',
        text: 'GDPR compliance violation detected',
        time: '6 hours ago',
      },
      {
        id: '4',
        icon: GraduationCap,
        iconColor: 'text-cyan-400',
        dotColor: 'bg-cyan-400',
        text: '12 users completed Phishing Recognition Essentials',
        time: '8 hours ago',
      },
      {
        id: '5',
        icon: AlertCircle,
        iconColor: 'text-red-400',
        dotColor: 'bg-red-400',
        text: 'Splunk SIEM integration sync failed',
        time: '12 hours ago',
      },
      {
        id: '6',
        icon: Shield,
        iconColor: 'text-emerald-400',
        dotColor: 'bg-emerald-400',
        text: 'MFA enforcement policy enabled for all users',
        time: '1 day ago',
      },
      {
        id: '7',
        icon: Siren,
        iconColor: 'text-orange-400',
        dotColor: 'bg-orange-400',
        text: 'Incident Response Tabletop Exercise awaiting approval',
        time: '1 day ago',
      },
      {
        id: '8',
        icon: CheckCircle2,
        iconColor: 'text-green-400',
        dotColor: 'bg-green-400',
        text: 'CEO Fraud Awareness Campaign completed successfully',
        time: '2 days ago',
      },
    ],
    []
  );

  // Quick actions
  const quickActions = useMemo(
    () => [
      {
        title: 'New Campaign',
        description: 'Launch a phishing simulation',
        icon: Crosshair,
        color: 'text-emerald-400',
        bg: 'bg-emerald-500/10 hover:bg-emerald-500/20',
        border: 'border-emerald-500/20',
      },
      {
        title: 'Schedule Training',
        description: 'Assign security training',
        icon: GraduationCap,
        color: 'text-cyan-400',
        bg: 'bg-cyan-500/10 hover:bg-cyan-500/20',
        border: 'border-cyan-500/20',
      },
      {
        title: 'View Reports',
        description: 'Security analytics & reports',
        icon: FileBarChart,
        color: 'text-amber-400',
        bg: 'bg-amber-500/10 hover:bg-amber-500/20',
        border: 'border-amber-500/20',
      },
      {
        title: 'Run Assessment',
        description: 'Risk assessment scan',
        icon: Shield,
        color: 'text-purple-400',
        bg: 'bg-purple-500/10 hover:bg-purple-500/20',
        border: 'border-purple-500/20',
      },
      {
        title: 'Check Compliance',
        description: 'Compliance status review',
        icon: ShieldCheck,
        color: 'text-green-400',
        bg: 'bg-green-500/10 hover:bg-green-500/20',
        border: 'border-green-500/20',
      },
      {
        title: 'Manage Users',
        description: 'User administration',
        icon: UserCog,
        color: 'text-orange-400',
        bg: 'bg-orange-500/10 hover:bg-orange-500/20',
        border: 'border-orange-500/20',
      },
    ],
    []
  );

  // Custom tooltip style for dark theme
  const darkTooltipStyle: React.CSSProperties = {
    backgroundColor: 'rgba(15, 23, 42, 0.95)',
    border: '1px solid rgba(16, 185, 129, 0.2)',
    borderRadius: '8px',
    boxShadow: '0 0 20px rgba(16, 185, 129, 0.1)',
    color: '#e2e8f0',
    fontSize: '12px',
    padding: '8px 12px',
  };

  // -----------------------------------------------------------------------
  // Render
  // -----------------------------------------------------------------------
  return (
    <TooltipProvider>
      <div className="flex flex-col gap-6 p-4 md:p-6">
        {/* ========== Header ========== */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
              <Shield className="size-6 text-primary" />
              Security Operations Dashboard
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              Real-time overview of your organization&apos;s security posture
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="gap-1.5 border-primary/30 text-primary px-3 py-1">
              <Radio className="size-3 animate-pulse" />
              LIVE
            </Badge>
            <Button variant="outline" size="sm" className="text-xs gap-1.5">
              <Clock className="size-3.5" />
              Last 30 days
            </Button>
          </div>
        </div>

        {/* ========== Top Stats Row (4 cards) ========== */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Active Campaigns"
            value={String(activeCampaigns)}
            icon={Activity}
            iconBg="bg-emerald-600"
            trend="+2 this month"
            trendUp={true}
            subtitle="from 1 last month"
          />
          <StatCard
            title="Total Users"
            value={formatNumber(totalUsers)}
            icon={Users}
            iconBg="bg-cyan-600"
            trend="+18 this week"
            trendUp={true}
            subtitle="new enrollments"
          />
          <StatCard
            title="Avg Risk Score"
            value={String(avgRiskScore)}
            icon={AlertTriangle}
            iconBg="bg-amber-600"
            trend="-5 from last month"
            trendUp={true}
            subtitle="improving"
          />
          <StatCard
            title="Click Rate"
            value={formatPercentage(avgClickRate)}
            icon={MousePointerClick}
            iconBg="bg-red-600"
            trend="-2.1% from last quarter"
            trendUp={true}
            subtitle="lower is better"
          />
        </div>

        {/* ========== Security Posture Overview (2-column) ========== */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          {/* Left: Trend Area Chart */}
          <Card className="cyber-card lg:col-span-3 transition-all duration-300 hover:shadow-lg hover:shadow-emerald-500/5">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-sm font-semibold">Security Posture Trend</CardTitle>
                  <CardDescription className="text-xs">30-day campaign & engagement metrics</CardDescription>
                </div>
                <Tabs defaultValue="all" className="hidden sm:block">
                  <TabsList className="h-7 text-xs">
                    <TabsTrigger value="all" className="text-xs px-2 h-5">All</TabsTrigger>
                    <TabsTrigger value="clicks" className="text-xs px-2 h-5">Clicks</TabsTrigger>
                    <TabsTrigger value="reports" className="text-xs px-2 h-5">Reports</TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={MOCK_TREND_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorCampaigns" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={CHART_COLORS.emerald} stopOpacity={0.3} />
                        <stop offset="95%" stopColor={CHART_COLORS.emerald} stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="colorClicks" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={CHART_COLORS.red} stopOpacity={0.3} />
                        <stop offset="95%" stopColor={CHART_COLORS.red} stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="colorReports" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={CHART_COLORS.cyan} stopOpacity={0.3} />
                        <stop offset="95%" stopColor={CHART_COLORS.cyan} stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="colorTraining" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={CHART_COLORS.amber} stopOpacity={0.3} />
                        <stop offset="95%" stopColor={CHART_COLORS.amber} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,116,139,0.15)" />
                    <XAxis
                      dataKey="date"
                      tickFormatter={(v: string) => {
                        const d = new Date(v);
                        return `${d.getMonth() + 1}/${d.getDate()}`;
                      }}
                      stroke="#64748b"
                      fontSize={10}
                      tickLine={false}
                    />
                    <YAxis stroke="#64748b" fontSize={10} tickLine={false} />
                    <RechartsTooltip
                      contentStyle={darkTooltipStyle}
                      labelFormatter={(label: string) => {
                        const d = new Date(label);
                        return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
                      }}
                    />
                    <Legend
                      wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }}
                      iconType="circle"
                      iconSize={8}
                    />
                    <Area
                      type="monotone"
                      dataKey="campaigns"
                      name="Campaigns"
                      stroke={CHART_COLORS.emerald}
                      fill="url(#colorCampaigns)"
                      strokeWidth={2}
                      dot={false}
                      activeDot={{ r: 4, strokeWidth: 0 }}
                    />
                    <Area
                      type="monotone"
                      dataKey="clicks"
                      name="Clicks"
                      stroke={CHART_COLORS.red}
                      fill="url(#colorClicks)"
                      strokeWidth={2}
                      dot={false}
                      activeDot={{ r: 4, strokeWidth: 0 }}
                    />
                    <Area
                      type="monotone"
                      dataKey="reports"
                      name="Reports"
                      stroke={CHART_COLORS.cyan}
                      fill="url(#colorReports)"
                      strokeWidth={2}
                      dot={false}
                      activeDot={{ r: 4, strokeWidth: 0 }}
                    />
                    <Area
                      type="monotone"
                      dataKey="training"
                      name="Training"
                      stroke={CHART_COLORS.amber}
                      fill="url(#colorTraining)"
                      strokeWidth={2}
                      dot={false}
                      activeDot={{ r: 4, strokeWidth: 0 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Right: Radial Bar Chart */}
          <Card className="cyber-card lg:col-span-2 transition-all duration-300 hover:shadow-lg hover:shadow-emerald-500/5">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">Security Posture Metrics</CardTitle>
              <CardDescription className="text-xs">Key resilience indicators</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="h-[220px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RadialBarChart
                    cx="50%"
                    cy="50%"
                    innerRadius="25%"
                    outerRadius="90%"
                    data={postureData}
                    startAngle={180}
                    endAngle={0}
                    barSize={14}
                  >
                    <RadialBar
                      background={{ fill: 'rgba(100,116,139,0.1)' }}
                      dataKey="value"
                      cornerRadius={6}
                    />
                    <Legend
                      iconType="circle"
                      iconSize={8}
                      wrapperStyle={{ fontSize: '11px' }}
                      formatter={(value: string, entry) => {
                        const item = postureData.find((d) => d.name === value);
                        return (
                          <span style={{ color: entry.color || '#94a3b8' }}>
                            {value} {item ? `${item.value}%` : ''}
                          </span>
                        );
                      }}
                    />
                    <RechartsTooltip contentStyle={darkTooltipStyle} />
                  </RadialBarChart>
                </ResponsiveContainer>
              </div>
              {/* Compact metric bars */}
              <div className="grid grid-cols-2 gap-3 mt-2">
                {postureData.map((item) => (
                  <div key={item.name} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground truncate">{item.name}</span>
                      <span className="font-semibold" style={{ color: item.fill }}>
                        {item.value}%
                      </span>
                    </div>
                    <Progress value={item.value} className="h-1.5" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* ========== Middle Row (3-column) ========== */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Department Risk Scores */}
          <Card className="cyber-card transition-all duration-300 hover:shadow-lg hover:shadow-emerald-500/5">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">Department Risk Scores</CardTitle>
              <CardDescription className="text-xs">Risk level by department</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={MOCK_DEPARTMENT_RISKS}
                    layout="vertical"
                    margin={{ top: 0, right: 20, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,116,139,0.1)" horizontal={false} />
                    <XAxis type="number" domain={[0, 100]} stroke="#64748b" fontSize={10} tickLine={false} />
                    <YAxis
                      type="category"
                      dataKey="department"
                      stroke="#64748b"
                      fontSize={10}
                      tickLine={false}
                      width={75}
                    />
                    <RechartsTooltip contentStyle={darkTooltipStyle} />
                    <Bar dataKey="riskScore" name="Risk Score" radius={[0, 6, 6, 0]} barSize={16}>
                      {MOCK_DEPARTMENT_RISKS.map((entry, index) => {
                        const level = getRiskLevel(entry.riskScore);
                        let color = CHART_COLORS.emerald;
                        if (level === 'critical') color = CHART_COLORS.red;
                        else if (level === 'high') color = CHART_COLORS.amber;
                        else if (level === 'medium') color = '#eab308';
                        return <Cell key={`cell-${index}`} fill={color} />;
                      })}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Campaign Performance - Donut Chart */}
          <Card className="cyber-card transition-all duration-300 hover:shadow-lg hover:shadow-emerald-500/5">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">Campaign Performance</CardTitle>
              <CardDescription className="text-xs">Status distribution</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="h-[220px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={campaignStatusData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={85}
                      paddingAngle={3}
                      dataKey="value"
                      stroke="none"
                    >
                      {campaignStatusData.map((_, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={
                            [
                              CHART_COLORS.emerald,
                              CHART_COLORS.cyan,
                              CHART_COLORS.amber,
                              CHART_COLORS.red,
                              CHART_COLORS.purple,
                              CHART_COLORS.slate,
                              '#22c55e',
                              '#6366f1',
                            ][index % 8]
                          }
                        />
                      ))}
                    </Pie>
                    <RechartsTooltip contentStyle={darkTooltipStyle} />
                    <Legend
                      wrapperStyle={{ fontSize: '10px' }}
                      iconType="circle"
                      iconSize={7}
                      layout="vertical"
                      verticalAlign="middle"
                      align="right"
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              {/* Quick stats below donut */}
              <div className="grid grid-cols-3 gap-2 mt-2">
                <div className="text-center p-2 rounded-lg bg-emerald-500/10">
                  <p className="text-lg font-bold text-emerald-400">
                    {campaignStatusData.find((d) => d.name === 'running')?.value || 0}
                  </p>
                  <p className="text-[10px] text-muted-foreground">Running</p>
                </div>
                <div className="text-center p-2 rounded-lg bg-cyan-500/10">
                  <p className="text-lg font-bold text-cyan-400">
                    {campaignStatusData.find((d) => d.name === 'completed')?.value || 0}
                  </p>
                  <p className="text-[10px] text-muted-foreground">Completed</p>
                </div>
                <div className="text-center p-2 rounded-lg bg-amber-500/10">
                  <p className="text-lg font-bold text-amber-400">
                    {campaignStatusData.filter((d) => !['running', 'completed'].includes(d.name)).reduce((s, d) => s + d.value, 0)}
                  </p>
                  <p className="text-[10px] text-muted-foreground">Other</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Top At-Risk Users */}
          <Card className="cyber-card transition-all duration-300 hover:shadow-lg hover:shadow-emerald-500/5">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-sm font-semibold">Top At-Risk Users</CardTitle>
                  <CardDescription className="text-xs">Highest risk scores</CardDescription>
                </div>
                <Badge variant="outline" className="text-[10px] border-red-500/30 text-red-400">
                  {MOCK_USERS.filter((u) => u.riskScore >= 70).length} high risk
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <ScrollArea className="h-[340px]">
                <div className="space-y-3">
                  {topRiskUsers.map((user, idx) => (
                    <div
                      key={user.id}
                      className="flex items-center gap-3 p-2.5 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                    >
                      <div className="relative">
                        <Avatar className="size-9">
                          <AvatarFallback className="bg-muted text-xs font-semibold">
                            {getInitials(user.name)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="absolute -top-1 -left-1 size-4 rounded-full bg-muted text-[9px] font-bold flex items-center justify-center border border-background">
                          {idx + 1}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{user.name}</p>
                        <p className="text-[10px] text-muted-foreground">{user.department}</p>
                      </div>
                      <Badge
                        variant="outline"
                        className={`text-[10px] font-bold ${getRiskBadgeClasses(user.riskScore)}`}
                      >
                        {user.riskScore}
                      </Badge>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>

        {/* ========== Bottom Row (2-column) ========== */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          {/* Recent Activity Feed */}
          <Card className="cyber-card lg:col-span-3 transition-all duration-300 hover:shadow-lg hover:shadow-emerald-500/5">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-sm font-semibold">Recent Activity</CardTitle>
                  <CardDescription className="text-xs">Latest security events & alerts</CardDescription>
                </div>
                <Button variant="ghost" size="sm" className="text-xs text-muted-foreground h-7 gap-1">
                  View all
                  <ArrowUpRight className="size-3" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <ScrollArea className="h-[360px]">
                <div className="relative">
                  {/* Timeline line */}
                  <div className="absolute left-[15px] top-2 bottom-2 w-px bg-border" />
                  <div className="space-y-1">
                    {recentActivity.map((item) => {
                      const Icon = item.icon;
                      return (
                        <div
                          key={item.id}
                          className="flex items-start gap-3 p-2.5 rounded-lg hover:bg-muted/30 transition-colors relative"
                        >
                          <div className="relative z-10 flex items-center justify-center size-[30px] rounded-full bg-background border border-border shrink-0">
                            <Icon className={`size-3.5 ${item.iconColor}`} />
                          </div>
                          <div className="flex-1 min-w-0 pt-0.5">
                            <p className="text-sm leading-snug">{item.text}</p>
                            <p className="text-[10px] text-muted-foreground mt-0.5 flex items-center gap-1">
                              <div className={`size-1.5 rounded-full ${item.dotColor}`} />
                              {item.time}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card className="cyber-card lg:col-span-2 transition-all duration-300 hover:shadow-lg hover:shadow-emerald-500/5">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">Quick Actions</CardTitle>
              <CardDescription className="text-xs">Common security operations</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="grid grid-cols-2 gap-3">
                {quickActions.map((action) => {
                  const Icon = action.icon;
                  return (
                    <Tooltip key={action.title}>
                      <TooltipTrigger asChild>
                        <button
                          className={`flex flex-col items-center gap-2 p-4 rounded-xl border ${action.border} ${action.bg} transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md text-center cursor-pointer`}
                        >
                          <Icon className={`size-6 ${action.color}`} />
                          <span className="text-xs font-medium">{action.title}</span>
                          <span className="text-[10px] text-muted-foreground leading-tight hidden sm:block">
                            {action.description}
                          </span>
                        </button>
                      </TooltipTrigger>
                      <TooltipContent side="bottom" className="text-xs">
                        {action.description}
                      </TooltipContent>
                    </Tooltip>
                  );
                })}
              </div>

              <Separator className="my-4" />

              {/* Threat Level Indicator */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-muted-foreground">Current Threat Level</span>
                  <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30 text-[10px]">
                    ELEVATED
                  </Badge>
                </div>
                <div className="flex gap-1">
                  {['LOW', 'GUARDED', 'ELEVATED', 'HIGH', 'SEVERE'].map((level, idx) => (
                    <div
                      key={level}
                      className={`h-2 flex-1 rounded-full ${
                        idx <= 2
                          ? idx === 0
                            ? 'bg-green-500'
                            : idx === 1
                              ? 'bg-cyan-500'
                              : 'bg-amber-500'
                          : 'bg-muted/30'
                      }`}
                    />
                  ))}
                </div>
                <div className="flex justify-between text-[9px] text-muted-foreground">
                  <span>Low</span>
                  <span>Guarded</span>
                  <span>Elevated</span>
                  <span>High</span>
                  <span>Severe</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </TooltipProvider>
  );
}
