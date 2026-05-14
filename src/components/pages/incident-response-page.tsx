'use client';

import { useEffect, useMemo } from 'react';
import {
  Siren,
  Clock,
  Target,
  Shield,
  Play,
  AlertTriangle,
  Mail,
  Search as SearchIcon,
  FileSearch,
  FlaskConical,
  Radio,
  CheckCircle,
  Info,
  BookOpen,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useAppStore } from '@/lib/store';
import {
  MOCK_IR_SCENARIOS,
  IR_SCENARIO_TYPE_LABELS,
  IR_SCENARIO_DIFFICULTY_COLORS,
} from '@/lib/constants';
import { formatDuration } from '@/lib/utils';
import type { IRScenario, IRScenarioType, IRScenarioDifficulty } from '@/lib/types';

const TYPE_ICONS: Record<IRScenarioType, React.ComponentType<{ className?: string }>> = {
  suspicious_email: Mail,
  ioc_extraction: SearchIcon,
  header_analysis: FileSearch,
  sandbox_exercise: FlaskConical,
  soc_triage: Radio,
};

const TYPE_COLORS: Record<IRScenarioType, string> = {
  suspicious_email: 'bg-blue-500/15 text-blue-400',
  ioc_extraction: 'bg-orange-500/15 text-orange-400',
  header_analysis: 'bg-purple-500/15 text-purple-400',
  sandbox_exercise: 'bg-red-500/15 text-red-400',
  soc_triage: 'bg-cyan-500/15 text-cyan-400',
};

export function IncidentResponsePage() {
  const { irScenarios, setIRScenarios } = useAppStore();

  useEffect(() => {
    if (irScenarios.length === 0) {
      setIRScenarios(MOCK_IR_SCENARIOS);
    }
  }, [irScenarios.length, setIRScenarios]);

  const stats = useMemo(() => {
    const total = irScenarios.length;
    const published = irScenarios.filter((s) => s.isPublished).length;
    const avgCompletion =
      total > 0
        ? Math.round(
            irScenarios.reduce((sum, s) => sum + (s.completionRate || 0), 0) / total
          )
        : 0;
    return { total, published, avgCompletion };
  }, [irScenarios]);

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Incident Response Training</h2>
        <p className="text-sm text-muted-foreground">
          Hands-on IR scenarios and tabletop exercises for defensive security training
        </p>
      </div>

      {/* Safety Notice Banner */}
      <Card className="cyber-card border-emerald-500/20 bg-emerald-500/5">
        <CardContent className="p-4 flex items-start gap-3">
          <div className="size-8 rounded-lg bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
            <Shield className="size-4 text-emerald-400" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-emerald-400 flex items-center gap-1.5">
              <Info className="size-3.5" />
              Safety Disclaimer
            </h4>
            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
              All scenarios are for <span className="font-semibold text-emerald-400">defensive training only</span>.
              No real malware, exploits, or harmful tools are used. These exercises simulate security
              incidents in a controlled, safe environment to improve your organization&apos;s incident
              response capabilities. All artifacts are benign and sanitized.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="cyber-card">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="size-10 rounded-lg bg-primary/15 flex items-center justify-center">
              <Siren className="size-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.total}</p>
              <p className="text-xs text-muted-foreground">Total Scenarios</p>
            </div>
          </CardContent>
        </Card>
        <Card className="cyber-card">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="size-10 rounded-lg bg-emerald-500/15 flex items-center justify-center">
              <CheckCircle className="size-5 text-emerald-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.published}</p>
              <p className="text-xs text-muted-foreground">Published</p>
            </div>
          </CardContent>
        </Card>
        <Card className="cyber-card">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="size-10 rounded-lg bg-yellow-500/15 flex items-center justify-center">
              <Target className="size-5 text-yellow-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.avgCompletion}%</p>
              <p className="text-xs text-muted-foreground">Avg Completion</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Active Scenarios Section */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
            Training Scenarios
          </h3>
          <Badge className="bg-primary/15 text-primary border-0 text-[10px]">
            {irScenarios.filter((s) => s.isPublished).length} Available
          </Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {irScenarios
            .filter((s) => s.isPublished)
            .map((scenario) => {
              const TypeIcon = TYPE_ICONS[scenario.type] || Siren;
              const typeColor = TYPE_COLORS[scenario.type];
              const diffColor = IR_SCENARIO_DIFFICULTY_COLORS[scenario.difficulty];

              return (
                <Card
                  key={scenario.id}
                  className="cyber-card hover:border-primary/20 transition-colors group"
                >
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        <div
                          className={`size-8 rounded-lg flex items-center justify-center ${typeColor.split(' ')[0]}`}
                        >
                          <TypeIcon className={`size-4 ${typeColor.split(' ')[1]}`} />
                        </div>
                        <Badge
                          className={`${typeColor} border-0 text-[10px]`}
                        >
                          {IR_SCENARIO_TYPE_LABELS[scenario.type]}
                        </Badge>
                      </div>
                      <Badge className={`${diffColor} border-0 text-[10px] capitalize`}>
                        {scenario.difficulty}
                      </Badge>
                    </div>
                    <CardTitle className="text-sm font-semibold mt-2 leading-tight">
                      {scenario.title}
                    </CardTitle>
                    <CardDescription className="text-xs line-clamp-2 mt-1">
                      {scenario.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {/* Duration */}
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Clock className="size-3" />
                        {formatDuration(scenario.duration)}
                      </span>
                      <span className="flex items-center gap-1">
                        <BookOpen className="size-3" />
                        {scenario.objectives.length} objectives
                      </span>
                    </div>

                    {/* Objectives */}
                    <div className="space-y-1">
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">
                        Objectives
                      </p>
                      <ul className="space-y-0.5">
                        {scenario.objectives.slice(0, 3).map((obj, i) => (
                          <li
                            key={i}
                            className="text-[11px] text-muted-foreground flex items-start gap-1.5"
                          >
                            <span className="text-primary mt-0.5 flex-shrink-0">•</span>
                            <span className="line-clamp-1">{obj}</span>
                          </li>
                        ))}
                        {scenario.objectives.length > 3 && (
                          <li className="text-[11px] text-muted-foreground">
                            +{scenario.objectives.length - 3} more...
                          </li>
                        )}
                      </ul>
                    </div>

                    {/* Completion Rate */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground">Completion Rate</span>
                        <span className="font-medium">{scenario.completionRate || 0}%</span>
                      </div>
                      <Progress value={scenario.completionRate || 0} className="h-1.5" />
                    </div>

                    {/* Start Button */}
                    <Button
                      className="w-full gap-1.5 h-8 text-xs"
                      variant="outline"
                    >
                      <Play className="size-3" />
                      Start Scenario
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
        </div>
      </div>

      {/* Scenario Types Legend */}
      <div>
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          Scenario Categories
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {(Object.entries(IR_SCENARIO_TYPE_LABELS) as [IRScenarioType, string][]).map(
            ([type, label]) => {
              const Icon = TYPE_ICONS[type] || Siren;
              const color = TYPE_COLORS[type];
              const count = irScenarios.filter((s) => s.type === type).length;
              return (
                <Card key={type} className="cyber-card">
                  <CardContent className="p-3 flex items-center gap-2.5">
                    <div
                      className={`size-8 rounded-lg flex items-center justify-center ${color.split(' ')[0]}`}
                    >
                      <Icon className={`size-4 ${color.split(' ')[1]}`} />
                    </div>
                    <div>
                      <p className="text-xs font-medium">{label}</p>
                      <p className="text-[10px] text-muted-foreground">
                        {count} scenario{count !== 1 ? 's' : ''}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              );
            }
          )}
        </div>
      </div>
    </div>
  );
}
