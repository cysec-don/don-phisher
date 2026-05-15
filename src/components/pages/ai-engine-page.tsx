'use client';

import { useState, useMemo } from 'react';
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
  Plus,
  Search,
  Server,
  Cloud,
  HardDrive,
  Settings2,
  ToggleLeft,
  ToggleRight,
  ChevronDown,
  ChevronUp,
  X,
  Globe,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  Radio,
  Layers,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Progress } from '@/components/ui/progress';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useAppStore } from '@/lib/store';
import {
  AI_PROVIDERS,
  getProviderMeta,
  AI_USE_CASE_LABELS,
  AI_DEPLOYMENT_LABELS,
  AI_DEPLOYMENT_COLORS,
  AI_PROVIDER_STATUS_COLORS,
} from '@/lib/ai-providers';
import type { AIProviderType, AIProviderConfig, AIUseCase, AIProviderDeployment } from '@/lib/types';

// ---------------------------------------------------------------------------
// Default seed providers for demo
// ---------------------------------------------------------------------------

const SEED_PROVIDERS: AIProviderConfig[] = [
  {
    id: 'aip-zai',
    providerType: 'z_ai',
    name: 'Z AI (Built-in)',
    description: 'Built-in AI provider — zero configuration required.',
    status: 'active',
    deployment: 'cloud',
    models: AI_PROVIDERS.find((p) => p.id === 'z_ai')!.models,
    assignedUseCases: ['recommendations', 'general'],
    priority: 0,
    rateLimit: 60,
    currentUsage: 12,
    avgLatencyMs: 1200,
    tokensUsed: 45230,
    parallelEnabled: false,
    createdAt: '2025-01-01T00:00:00Z',
    updatedAt: '2025-02-14T10:00:00Z',
  },
  {
    id: 'aip-ollama',
    providerType: 'ollama',
    name: 'Ollama (Local)',
    description: 'Local LLM inference — all data stays on your machine.',
    status: 'active',
    deployment: 'local',
    apiEndpoint: 'http://localhost:11434',
    models: AI_PROVIDERS.find((p) => p.id === 'ollama')!.models,
    selectedModelId: 'llama3.1:70b',
    assignedUseCases: ['content_generation', 'phishing_analysis', 'risk_scoring'],
    priority: 1,
    rateLimit: 120,
    currentUsage: 8,
    avgLatencyMs: 3400,
    tokensUsed: 128500,
    parallelEnabled: true,
    createdAt: '2025-01-15T08:00:00Z',
    updatedAt: '2025-02-14T09:55:00Z',
  },
  {
    id: 'aip-openai',
    providerType: 'openai',
    name: 'OpenAI GPT-4o',
    description: 'Industry-leading GPT-4o for complex reasoning and content generation.',
    status: 'inactive',
    deployment: 'cloud',
    models: AI_PROVIDERS.find((p) => p.id === 'openai')!.models,
    selectedModelId: 'gpt-4o',
    assignedUseCases: ['template_optimization', 'report_generation'],
    priority: 2,
    rateLimit: 60,
    currentUsage: 0,
    avgLatencyMs: 0,
    tokensUsed: 0,
    parallelEnabled: true,
    createdAt: '2025-02-01T10:00:00Z',
    updatedAt: '2025-02-01T10:00:00Z',
  },
  {
    id: 'aip-lmstudio',
    providerType: 'lm_studio',
    name: 'LM Studio (Local)',
    description: 'Desktop LLM runner with OpenAI-compatible server mode.',
    status: 'inactive',
    deployment: 'local',
    apiEndpoint: 'http://localhost:1234/v1',
    models: AI_PROVIDERS.find((p) => p.id === 'lm_studio')!.models,
    assignedUseCases: ['adaptive_training'],
    priority: 3,
    rateLimit: 60,
    currentUsage: 0,
    avgLatencyMs: 0,
    tokensUsed: 0,
    parallelEnabled: false,
    createdAt: '2025-02-10T14:00:00Z',
    updatedAt: '2025-02-10T14:00:00Z',
  },
];

// ---------------------------------------------------------------------------
// Configure Provider Dialog
// ---------------------------------------------------------------------------

function ConfigureProviderDialog({
  open,
  onOpenChange,
  providerType,
  onSave,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  providerType: AIProviderType | null;
  onSave: (config: Partial<AIProviderConfig>) => void;
}) {
  const [apiKey, setApiKey] = useState('');
  const [endpoint, setEndpoint] = useState('');
  const [modelId, setModelId] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [parallelEnabled, setParallelEnabled] = useState(false);
  const [useCases, setUseCases] = useState<AIUseCase[]>([]);

  const meta = providerType ? getProviderMeta(providerType) : null;

  if (!meta) return null;

  const handleSave = () => {
    onSave({
      providerType: meta.id,
      name: meta.name,
      description: meta.description,
      deployment: meta.deployment,
      apiKey: apiKey || undefined,
      apiEndpoint: endpoint || meta.defaultEndpoint,
      selectedModelId: modelId || meta.models.find((m) => m.isDefault)?.id,
      assignedUseCases: useCases.length > 0 ? useCases : meta.recommendedUseCases,
      parallelEnabled,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg bg-card border-border">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="size-6 rounded-md flex items-center justify-center" style={{ backgroundColor: `${meta.brandColor}20` }}>
              <Brain className="size-3.5" style={{ color: meta.brandColor }} />
            </div>
            Configure {meta.name}
          </DialogTitle>
          <DialogDescription className="text-xs">{meta.description}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* API Key */}
          {meta.requiresApiKey && (
            <div className="space-y-1.5">
              <label className="text-xs font-medium">API Key</label>
              <div className="relative">
                <Input
                  type={showKey ? 'text' : 'password'}
                  placeholder={meta.apiKeyPlaceholder}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  className="pr-10 text-xs"
                />
                <button
                  onClick={() => setShowKey(!showKey)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showKey ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                </button>
              </div>
            </div>
          )}

          {/* Endpoint */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium">API Endpoint</label>
            <Input
              type="text"
              placeholder={meta.defaultEndpoint}
              value={endpoint}
              onChange={(e) => setEndpoint(e.target.value)}
              className="text-xs"
            />
            <p className="text-[10px] text-muted-foreground">Leave empty to use default: {meta.defaultEndpoint}</p>
          </div>

          {/* Model Selection */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium">Default Model</label>
            <Select value={modelId} onValueChange={setModelId}>
              <SelectTrigger className="text-xs">
                <SelectValue placeholder="Select a model" />
              </SelectTrigger>
              <SelectContent>
                {meta.models.map((model) => (
                  <SelectItem key={model.id} value={model.id}>
                    <span className="text-xs">{model.name}</span>
                    {model.contextWindow && (
                      <span className="text-[10px] text-muted-foreground ml-2">
                        ({Math.round(model.contextWindow / 1000)}K ctx)
                      </span>
                    )}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Use Cases */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium">Assigned Use Cases</label>
            <div className="flex flex-wrap gap-1.5">
              {(Object.entries(AI_USE_CASE_LABELS) as [AIUseCase, string][]).map(([uc, label]) => {
                const isSelected = useCases.includes(uc) || (useCases.length === 0 && meta.recommendedUseCases.includes(uc));
                return (
                  <button
                    key={uc}
                    onClick={() => {
                      setUseCases((prev) =>
                        prev.includes(uc) ? prev.filter((u) => u !== uc) : [...prev, uc]
                      );
                    }}
                    className={`px-2 py-1 rounded-md text-[10px] border transition-colors ${
                      isSelected
                        ? 'bg-primary/15 text-primary border-primary/30'
                        : 'bg-muted/30 text-muted-foreground border-border hover:bg-muted/50'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Parallel Execution */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium">Parallel Multi-Model</p>
              <p className="text-[10px] text-muted-foreground">Enable this provider for simultaneous multi-model execution</p>
            </div>
            <Switch checked={parallelEnabled} onCheckedChange={setParallelEnabled} />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)} className="text-xs">
            Cancel
          </Button>
          <Button size="sm" onClick={handleSave} className="text-xs gap-1.5">
            <Plus className="size-3" />
            Add Provider
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ---------------------------------------------------------------------------
// Provider Card
// ---------------------------------------------------------------------------

function ProviderCard({
  provider,
  onToggle,
  onRemove,
}: {
  provider: AIProviderConfig;
  onToggle: (id: string) => void;
  onRemove: (id: string) => void;
}) {
  const meta = getProviderMeta(provider.providerType);
  const [expanded, setExpanded] = useState(false);

  return (
    <Card className="cyber-card transition-all duration-200 hover:shadow-lg hover:shadow-emerald-500/5">
      <CardContent className="p-4">
        {/* Header Row */}
        <div className="flex items-start gap-3">
          {/* Brand Icon */}
          <div
            className="size-10 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ backgroundColor: `${meta?.brandColor || '#10b981'}20` }}
          >
            <Brain className="size-5" style={{ color: meta?.brandColor || '#10b981' }} />
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="text-sm font-semibold truncate">{provider.name}</h4>
              <Badge className={`${AI_DEPLOYMENT_COLORS[provider.deployment]} border text-[9px]`}>
                {provider.deployment === 'local' ? <HardDrive className="size-2.5 mr-0.5" /> : <Cloud className="size-2.5 mr-0.5" />}
                {AI_DEPLOYMENT_LABELS[provider.deployment]}
              </Badge>
              <Badge className={`${AI_PROVIDER_STATUS_COLORS[provider.status]} border-0 text-[9px]`}>
                {provider.status}
              </Badge>
              {provider.parallelEnabled && (
                <Badge className="bg-purple-500/20 text-purple-400 border-0 text-[9px] gap-0.5">
                  <Layers className="size-2.5" />
                  Parallel
                </Badge>
              )}
            </div>
            <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-2">
              {provider.description || meta?.description}
            </p>
            {/* Model & Use Cases */}
            <div className="flex items-center gap-2 mt-1.5 flex-wrap">
              {provider.selectedModelId && (
                <span className="text-[10px] text-muted-foreground bg-muted/40 px-1.5 py-0.5 rounded">
                  Model: {provider.models.find((m) => m.id === provider.selectedModelId)?.name || provider.selectedModelId}
                </span>
              )}
              {provider.assignedUseCases.slice(0, 3).map((uc) => (
                <span key={uc} className="text-[9px] text-primary bg-primary/10 px-1.5 py-0.5 rounded">
                  {AI_USE_CASE_LABELS[uc]}
                </span>
              ))}
              {provider.assignedUseCases.length > 3 && (
                <span className="text-[9px] text-muted-foreground">+{provider.assignedUseCases.length - 3} more</span>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <button
              onClick={() => onToggle(provider.id)}
              className={`transition-colors ${provider.status === 'active' ? 'text-emerald-400' : 'text-muted-foreground hover:text-foreground'}`}
              title={provider.status === 'active' ? 'Deactivate' : 'Activate'}
            >
              {provider.status === 'active' ? <ToggleRight className="size-5" /> : <ToggleLeft className="size-5" />}
            </button>
            <button onClick={() => setExpanded(!expanded)} className="text-muted-foreground hover:text-foreground">
              {expanded ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
            </button>
          </div>
        </div>

        {/* Expanded Details */}
        {expanded && (
          <div className="mt-3 pt-3 border-t border-border/30 space-y-2">
            {/* Stats */}
            <div className="grid grid-cols-4 gap-2 text-center">
              <div>
                <p className="text-xs font-bold">{provider.avgLatencyMs > 0 ? `${provider.avgLatencyMs}ms` : '-'}</p>
                <p className="text-[9px] text-muted-foreground">Latency</p>
              </div>
              <div>
                <p className="text-xs font-bold">{provider.tokensUsed > 0 ? `${(provider.tokensUsed / 1000).toFixed(1)}K` : '0'}</p>
                <p className="text-[9px] text-muted-foreground">Tokens Used</p>
              </div>
              <div>
                <p className="text-xs font-bold">{provider.rateLimit}/min</p>
                <p className="text-[9px] text-muted-foreground">Rate Limit</p>
              </div>
              <div>
                <p className="text-xs font-bold">#{provider.priority + 1}</p>
                <p className="text-[9px] text-muted-foreground">Priority</p>
              </div>
            </div>

            {/* Endpoint */}
            {provider.apiEndpoint && (
              <div className="text-[10px] text-muted-foreground">
                <span className="font-medium">Endpoint:</span> {provider.apiEndpoint}
              </div>
            )}

            {/* Error */}
            {provider.lastError && (
              <div className="text-[10px] text-red-400 bg-red-500/10 p-2 rounded">
                <AlertTriangle className="size-3 inline mr-1" />
                {provider.lastError}
              </div>
            )}

            {/* Remove */}
            <div className="flex justify-end pt-1">
              <Button
                variant="ghost"
                size="sm"
                className="text-[10px] text-destructive hover:text-destructive h-6 px-2"
                onClick={() => onRemove(provider.id)}
              >
                <X className="size-3 mr-1" />
                Remove
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Available Provider Card (for the "Add Provider" gallery)
// ---------------------------------------------------------------------------

function AvailableProviderCard({
  meta,
  onAdd,
}: {
  meta: (typeof AI_PROVIDERS)[number];
  onAdd: (providerType: AIProviderType) => void;
}) {
  return (
    <Card className="cyber-card hover:border-primary/30 transition-all duration-200 hover:shadow-md group cursor-pointer" onClick={() => onAdd(meta.id)}>
      <CardContent className="p-3.5">
        <div className="flex items-start gap-2.5">
          <div
            className="size-9 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ backgroundColor: `${meta.brandColor}20` }}
          >
            <Brain className="size-4" style={{ color: meta.brandColor }} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <h4 className="text-xs font-semibold truncate">{meta.name}</h4>
              <Badge className={`${AI_DEPLOYMENT_COLORS[meta.deployment]} border text-[8px] py-0`}>
                {AI_DEPLOYMENT_LABELS[meta.deployment]}
              </Badge>
            </div>
            <p className="text-[10px] text-muted-foreground mt-0.5 line-clamp-2">{meta.description}</p>
            <div className="flex items-center gap-1 mt-1.5 flex-wrap">
              {meta.tags.slice(0, 3).map((tag) => (
                <span key={tag} className="text-[8px] text-muted-foreground bg-muted/30 px-1.5 py-0.5 rounded">
                  {tag}
                </span>
              ))}
              <span className="text-[8px] text-muted-foreground">
                {meta.models.length} model{meta.models.length !== 1 ? 's' : ''}
              </span>
            </div>
          </div>
          <Plus className="size-4 text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0 mt-1" />
        </div>
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Main AI Engine Page
// ---------------------------------------------------------------------------

export function AIEnginePage() {
  const { aiProviders, addAIProvider, updateAIProvider, removeAIProvider } = useAppStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [deploymentFilter, setDeploymentFilter] = useState<string>('all');
  const [activeTab, setActiveTab] = useState('configured');
  const [configureOpen, setConfigureOpen] = useState(false);
  const [selectedProviderType, setSelectedProviderType] = useState<AIProviderType | null>(null);

  // Use seed data if store is empty
  const providers = aiProviders.length > 0 ? aiProviders : SEED_PROVIDERS;

  const activeProviders = providers.filter((p) => p.status === 'active');
  const parallelProviders = providers.filter((p) => p.parallelEnabled && p.status === 'active');

  // Filter available providers
  const filteredAvailable = useMemo(() => {
    const configuredTypes = new Set(providers.map((p) => p.providerType));
    let available = AI_PROVIDERS;

    // Filter out already-configured providers (optional — user may want duplicates)
    // available = available.filter((p) => !configuredTypes.has(p.id));

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      available = available.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
      );
    }

    if (deploymentFilter !== 'all') {
      available = available.filter((p) => p.deployment === deploymentFilter);
    }

    return available;
  }, [searchQuery, deploymentFilter, providers]);

  const handleAddProvider = (providerType: AIProviderType) => {
    setSelectedProviderType(providerType);
    setConfigureOpen(true);
  };

  const handleSaveProvider = (config: Partial<AIProviderConfig>) => {
    const meta = getProviderMeta(config.providerType!);
    const newProvider: AIProviderConfig = {
      id: `aip-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      providerType: config.providerType!,
      name: config.name || meta?.name || 'Unknown',
      description: config.description,
      status: 'inactive',
      deployment: config.deployment || meta?.deployment || 'cloud',
      apiKey: config.apiKey,
      apiEndpoint: config.apiEndpoint,
      models: meta?.models || [],
      selectedModelId: config.selectedModelId,
      assignedUseCases: config.assignedUseCases || [],
      priority: providers.length,
      rateLimit: 60,
      currentUsage: 0,
      avgLatencyMs: 0,
      tokensUsed: 0,
      parallelEnabled: config.parallelEnabled ?? false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    addAIProvider(newProvider);
  };

  const handleToggleProvider = (id: string) => {
    const provider = providers.find((p) => p.id === id);
    if (!provider) return;
    updateAIProvider(id, {
      status: provider.status === 'active' ? 'inactive' : 'active',
    });
  };

  // ---- Render ----
  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      {/* ========== Header ========== */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Brain className="size-6 text-primary" />
            AI Security Engine
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Democratized AI — choose your providers, run multiple LLMs in parallel
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="gap-1.5 border-primary/30 text-primary px-3 py-1">
            <Radio className="size-3 animate-pulse" />
            {activeProviders.length} Active
          </Badge>
          <Badge variant="outline" className="gap-1.5 border-purple-500/30 text-purple-400 px-3 py-1">
            <Layers className="size-3" />
            {parallelProviders.length} Parallel
          </Badge>
          <Button size="sm" className="text-xs gap-1.5" onClick={() => { setSelectedProviderType(null); setConfigureOpen(true); }}>
            <Plus className="size-3.5" />
            Add Provider
          </Button>
        </div>
      </div>

      {/* ========== Engine Status Banner ========== */}
      <Card className="cyber-card cyber-glow">
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <div className="size-14 rounded-2xl bg-primary/15 flex items-center justify-center cyber-pulse">
              <Brain className="size-7 text-primary" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold">Multi-Model AI Engine</h3>
                <Badge className="bg-primary/15 text-primary border-0 text-[10px] gap-1">
                  <Sparkles className="size-3" />
                  {activeProviders.length > 0 ? 'Active' : 'No Providers Active'}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                {AI_PROVIDERS.length} providers available ({AI_PROVIDERS.filter((p) => p.deployment === 'local').length} local, {AI_PROVIDERS.filter((p) => p.deployment === 'cloud').length} cloud).
                {activeProviders.length > 0
                  ? ` Currently using ${activeProviders.map((p) => p.name).join(', ')}.`
                  : ' Configure at least one provider to get started.'}
              </p>
            </div>
            <div className="hidden sm:flex items-center gap-4 text-xs text-muted-foreground">
              <div className="text-center">
                <p className="text-lg font-bold text-primary">{providers.length}</p>
                <p>Configured</p>
              </div>
              <Separator orientation="vertical" className="h-10" />
              <div className="text-center">
                <p className="text-lg font-bold text-primary">{activeProviders.length}</p>
                <p>Active</p>
              </div>
              <Separator orientation="vertical" className="h-10" />
              <div className="text-center">
                <p className="text-lg font-bold text-purple-400">{parallelProviders.length}</p>
                <p>Parallel</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ========== Tabs: Configured / Available / Use Cases / Safety ========== */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="h-9">
          <TabsTrigger value="configured" className="text-xs px-3">
            Configured ({providers.length})
          </TabsTrigger>
          <TabsTrigger value="available" className="text-xs px-3">
            Available ({AI_PROVIDERS.length})
          </TabsTrigger>
          <TabsTrigger value="use-cases" className="text-xs px-3">
            Use Cases
          </TabsTrigger>
          <TabsTrigger value="safety" className="text-xs px-3">
            Safety
          </TabsTrigger>
        </TabsList>

        {/* ===== Configured Providers ===== */}
        <TabsContent value="configured" className="mt-4">
          {providers.length === 0 ? (
            <Card className="cyber-card">
              <CardContent className="p-8 text-center">
                <Cpu className="size-10 text-muted-foreground/40 mx-auto mb-3" />
                <h3 className="text-sm font-semibold">No AI Providers Configured</h3>
                <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
                  Add your first AI provider from the Available tab. You can use local providers like Ollama or cloud providers like OpenAI.
                </p>
                <Button size="sm" className="mt-3 text-xs gap-1.5" onClick={() => setActiveTab('available')}>
                  <Plus className="size-3" />
                  Browse Providers
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {providers.map((provider) => (
                <ProviderCard
                  key={provider.id}
                  provider={provider}
                  onToggle={handleToggleProvider}
                  onRemove={removeAIProvider}
                />
              ))}
            </div>
          )}
        </TabsContent>

        {/* ===== Available Providers ===== */}
        <TabsContent value="available" className="mt-4 space-y-4">
          {/* Search & Filters */}
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
              <Input
                placeholder="Search providers by name, description, or tag..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 text-xs h-8"
              />
            </div>
            <div className="flex gap-1.5">
              {(['all', 'cloud', 'local'] as const).map((dep) => (
                <Button
                  key={dep}
                  variant={deploymentFilter === dep ? 'default' : 'outline'}
                  size="sm"
                  className="text-[10px] h-8 gap-1"
                  onClick={() => setDeploymentFilter(dep)}
                >
                  {dep === 'cloud' && <Cloud className="size-3" />}
                  {dep === 'local' && <HardDrive className="size-3" />}
                  {dep === 'all' ? 'All' : AI_DEPLOYMENT_LABELS[dep as AIProviderDeployment]}
                </Button>
              ))}
            </div>
          </div>

          {/* Provider Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredAvailable.map((meta) => (
              <AvailableProviderCard key={meta.id} meta={meta} onAdd={handleAddProvider} />
            ))}
          </div>

          {filteredAvailable.length === 0 && (
            <div className="text-center py-8 text-sm text-muted-foreground">
              No providers match your search. Try adjusting filters.
            </div>
          )}
        </TabsContent>

        {/* ===== Use Cases ===== */}
        <TabsContent value="use-cases" className="mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {(Object.entries(AI_USE_CASE_LABELS) as [AIUseCase, string][]).map(([useCase, label]) => {
              const assignedProviders = providers.filter(
                (p) => p.assignedUseCases.includes(useCase) && p.status === 'active'
              );
              return (
                <Card key={useCase} className="cyber-card">
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-sm font-semibold">{label}</CardTitle>
                        <CardDescription className="text-[10px] mt-0.5">
                          {useCase.replace(/_/g, ' ')}
                        </CardDescription>
                      </div>
                      <Badge
                        className={`border-0 text-[9px] ${
                          assignedProviders.length > 0
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : 'bg-gray-500/20 text-gray-400'
                        }`}
                      >
                        {assignedProviders.length} provider{assignedProviders.length !== 1 ? 's' : ''}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {assignedProviders.length > 0 ? (
                      <div className="space-y-1.5">
                        {assignedProviders.map((p) => {
                          const meta = getProviderMeta(p.providerType);
                          return (
                            <div key={p.id} className="flex items-center gap-2 text-xs">
                              <div
                                className="size-5 rounded flex items-center justify-center"
                                style={{ backgroundColor: `${meta?.brandColor || '#10b981'}20` }}
                              >
                                <Brain className="size-2.5" style={{ color: meta?.brandColor || '#10b981' }} />
                              </div>
                              <span className="font-medium">{p.name}</span>
                              {p.parallelEnabled && (
                                <Layers className="size-3 text-purple-400" />
                              )}
                              <span className="text-muted-foreground ml-auto">#{p.priority + 1}</span>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-[10px] text-muted-foreground">
                        No active providers assigned. Configure a provider from the Available tab.
                      </p>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        {/* ===== Safety & Ethics ===== */}
        <TabsContent value="safety" className="mt-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                icon: Filter,
                title: 'Content Filtering',
                description: 'All AI-generated content passes through multi-layer content safety filters to prevent generation of harmful or inappropriate material, regardless of which provider processes the request.',
              },
              {
                icon: ShieldAlert,
                title: 'Abuse Detection',
                description: 'Automated monitoring for misuse patterns, prompt injection attempts, and unauthorized content generation requests across all configured providers.',
              },
              {
                icon: ShieldCheck,
                title: 'Prompt Validation',
                description: 'Input validation and sanitization pipeline that prevents malicious prompts from reaching any AI model. Provider-agnostic safety layer enforced before routing.',
              },
            ].map((feature, index) => {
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
                          <span className="text-[10px] text-emerald-400">Active</span>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-xs text-muted-foreground leading-relaxed">{feature.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Data Privacy Notice */}
          <Card className="cyber-card border-emerald-500/20 bg-emerald-500/5">
            <CardContent className="p-4 flex items-start gap-3">
              <div className="size-8 rounded-lg bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
                <Lock className="size-4 text-emerald-400" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-emerald-400">Data Privacy & Provider Choice</h4>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                  Don Phisher democratizes AI by letting you choose your own providers. For maximum privacy, use
                  <strong> local providers</strong> like Ollama, LM Studio, LocalAI, or vLLM — all data stays on your
                  machine with zero cloud transmission. Cloud providers (OpenAI, Anthropic, etc.) are available for
                  organizations that prefer managed services. You can run multiple providers simultaneously and assign
                  different use-cases to different models. All provider communications use encrypted connections, and API
                  keys are stored securely.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Ethical Compliance Notice */}
          <Card className="cyber-card border-blue-500/20 bg-blue-500/5">
            <CardContent className="p-4 flex items-start gap-3">
              <div className="size-8 rounded-lg bg-blue-500/20 flex items-center justify-center flex-shrink-0">
                <Info className="size-4 text-blue-400" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-blue-400">Ethical AI Compliance Notice</h4>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                  All AI-generated content within Don Phisher is designed exclusively for authorized security awareness
                  training and ethical phishing simulations. Regardless of which provider processes the request, the
                  platform enforces strict ethical guidelines ensuring that no harmful, discriminatory, or deceptive
                  content is generated for purposes outside of organizational security improvement. All generated content
                  undergoes automated safety review before deployment. Human oversight is required for all AI-generated
                  campaign materials before they reach end users.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* ========== Configure Dialog ========== */}
      <ConfigureProviderDialog
        open={configureOpen}
        onOpenChange={setConfigureOpen}
        providerType={selectedProviderType}
        onSave={handleSaveProvider}
      />
    </div>
  );
}
