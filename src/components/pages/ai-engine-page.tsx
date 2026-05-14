'use client';

import {
  Brain,
  Sparkles,
  Cpu,
  Zap,
  BarChart3,
  GraduationCap,
  UserCheck,
  ShieldCheck,
  AlertTriangle,
  Filter,
  ScanEye,
  ShieldAlert,
  MessageSquare,
  CheckCircle,
  Info,
  Activity,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

const capabilities = [
  {
    icon: MessageSquare,
    title: 'Content Generation',
    description:
      'AI-powered phishing email and landing page generation based on current threat landscape, organizational context, and target demographics.',
    status: 'Active',
    statusColor: 'bg-emerald-500/20 text-emerald-400',
  },
  {
    icon: ScanEye,
    title: 'Phishing Analysis',
    description:
      'Deep analysis of phishing patterns, attack vectors, and social engineering techniques to generate realistic simulation content.',
    status: 'Active',
    statusColor: 'bg-emerald-500/20 text-emerald-400',
  },
  {
    icon: BarChart3,
    title: 'Risk Scoring',
    description:
      'Machine learning models that predict user susceptibility, calculate dynamic risk scores, and identify high-risk behavioral patterns.',
    status: 'Active',
    statusColor: 'bg-emerald-500/20 text-emerald-400',
  },
  {
    icon: GraduationCap,
    title: 'Adaptive Training',
    description:
      'Automated generation of personalized training paths based on individual risk profiles, past performance, and learning preferences.',
    status: 'Active',
    statusColor: 'bg-emerald-500/20 text-emerald-400',
  },
  {
    icon: UserCheck,
    title: 'Learning Personalization',
    description:
      'Tailored content delivery that adapts in real-time to user interactions, optimizing engagement and knowledge retention.',
    status: 'Beta',
    statusColor: 'bg-yellow-500/20 text-yellow-400',
  },
];

const safetyFeatures = [
  {
    icon: Filter,
    title: 'Content Filtering',
    description: 'All AI-generated content passes through multi-layer content safety filters to prevent generation of harmful or inappropriate material.',
    status: 'Active',
  },
  {
    icon: ShieldAlert,
    title: 'Abuse Detection',
    description: 'Automated monitoring for misuse patterns, prompt injection attempts, and unauthorized content generation requests.',
    status: 'Active',
  },
  {
    icon: ShieldCheck,
    title: 'Prompt Validation',
    description: 'Input validation and sanitization pipeline that prevents malicious prompts from reaching the AI model.',
    status: 'Active',
  },
];

const recentRecommendations = [
  {
    id: 1,
    title: 'Increase phishing simulation frequency for Sales department',
    reason: 'Sales team click rate (34.5%) exceeds organizational average by 2.3x',
    confidence: 94,
    type: 'Campaign',
    typeColor: 'bg-blue-500/15 text-blue-400',
    timestamp: '2 hours ago',
  },
  {
    id: 2,
    title: 'Enroll James Wilson in advanced MFA training',
    reason: 'High-risk user (score: 78) with no MFA enabled and beginner training level',
    confidence: 91,
    type: 'Training',
    typeColor: 'bg-purple-500/15 text-purple-400',
    timestamp: '4 hours ago',
  },
  {
    id: 3,
    title: 'Deploy BEC simulation targeting Finance team',
    reason: 'Finance department shows 18.7% click rate with increasing wire-transfer email volume',
    confidence: 87,
    type: 'Template',
    typeColor: 'bg-orange-500/15 text-orange-400',
    timestamp: '6 hours ago',
  },
  {
    id: 4,
    title: 'Schedule QR code awareness campaign for Operations',
    reason: 'Operations dept has lowest training completion (62%) and rising physical security incidents',
    confidence: 82,
    type: 'Campaign',
    typeColor: 'bg-blue-500/15 text-blue-400',
    timestamp: '1 day ago',
  },
  {
    id: 5,
    title: 'Update GDPR training module for 2025 regulations',
    reason: 'New EU regulatory changes effective Q1 2025 require updated compliance training content',
    confidence: 96,
    type: 'Compliance',
    typeColor: 'bg-emerald-500/15 text-emerald-400',
    timestamp: '1 day ago',
  },
];

export function AIEnginePage() {
  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight">AI Security Engine</h2>
        <p className="text-sm text-muted-foreground">
          AI-powered threat simulation, behavioral analysis, and adaptive learning
        </p>
      </div>

      {/* Engine Status */}
      <Card className="cyber-card cyber-glow">
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <div className="size-14 rounded-2xl bg-primary/15 flex items-center justify-center cyber-pulse">
              <Brain className="size-7 text-primary" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold">Don Phisher AI</h3>
                <Badge className="bg-primary/15 text-primary border-0 text-[10px] gap-1">
                  <Sparkles className="size-3" />
                  Active — Online
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                AI engine is operational and processing threat intelligence data in real-time.
                Models are up-to-date with the latest attack patterns and organizational risk profiles.
              </p>
            </div>
            <div className="hidden sm:flex items-center gap-4 text-xs text-muted-foreground">
              <div className="text-center">
                <p className="text-lg font-bold text-primary">99.7%</p>
                <p>Uptime</p>
              </div>
              <Separator orientation="vertical" className="h-10" />
              <div className="text-center">
                <p className="text-lg font-bold text-primary">1.2s</p>
                <p>Avg Response</p>
              </div>
              <Separator orientation="vertical" className="h-10" />
              <div className="text-center">
                <p className="text-lg font-bold text-primary">847</p>
                <p>Analyses Today</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Capabilities Grid */}
      <div>
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          Engine Capabilities
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {capabilities.map((cap, index) => {
            const Icon = cap.icon;
            return (
              <Card key={index} className="cyber-card hover:border-primary/20 transition-colors">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="size-9 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Icon className="size-4 text-primary" />
                      </div>
                      <CardTitle className="text-sm font-semibold">{cap.title}</CardTitle>
                    </div>
                    <Badge className={`${cap.statusColor} border-0 text-[10px]`}>
                      {cap.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {cap.description}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* AI Safety Section */}
      <div>
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          AI Safety & Ethics
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {safetyFeatures.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Card key={index} className="cyber-card">
                <CardHeader className="pb-2">
                  <div className="flex items-center gap-2.5">
                    <div className="size-9 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                      <Icon className="size-4 text-emerald-400" />
                    </div>
                    <div>
                      <CardTitle className="text-sm font-semibold">{feature.title}</CardTitle>
                      <div className="flex items-center gap-1 mt-0.5">
                        <CheckCircle className="size-3 text-emerald-400" />
                        <span className="text-[10px] text-emerald-400">{feature.status}</span>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Recent AI Recommendations */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
            Recent AI Recommendations
          </h3>
          <Button variant="outline" size="sm" className="text-xs gap-1.5">
            <Activity className="size-3.5" />
            View All
          </Button>
        </div>
        <Card className="cyber-card overflow-hidden">
          <div className="divide-y divide-border/30">
            {recentRecommendations.map((rec) => (
              <div
                key={rec.id}
                className="flex items-start gap-4 p-4 hover:bg-muted/20 transition-colors"
              >
                <div className="size-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Zap className="size-4 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium leading-tight">{rec.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{rec.reason}</p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Badge className={`${rec.typeColor} border-0 text-[10px]`}>
                        {rec.type}
                      </Badge>
                      <div className="text-right">
                        <p className="text-xs font-bold text-primary">{rec.confidence}%</p>
                        <p className="text-[10px] text-muted-foreground">confidence</p>
                      </div>
                    </div>
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-1">{rec.timestamp}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Ethical Compliance Notice */}
      <Card className="cyber-card border-emerald-500/20 bg-emerald-500/5">
        <CardContent className="p-4 flex items-start gap-3">
          <div className="size-8 rounded-lg bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
            <Info className="size-4 text-emerald-400" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-emerald-400">
              Ethical AI Compliance Notice
            </h4>
            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
              All AI-generated content within Don Phisher is designed exclusively for authorized
              security awareness training and ethical phishing simulations. The AI engine operates
              under strict ethical guidelines, ensuring that no harmful, discriminatory, or
              deceptive content is generated for purposes outside of organizational security
              improvement. All generated content undergoes automated safety review before deployment.
              Human oversight is required for all AI-generated campaign materials before they reach
              end users.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
