'use client';

import { useState, useEffect, useMemo } from 'react';
import {
  GraduationCap,
  BookOpen,
  Video,
  MonitorPlay,
  FileText,
  FlaskConical,
  Clock,
  Star,
  Users,
  CheckCircle,
  Lock,
  Copy,
  Pencil,
  Eye,
  EyeOff,
  Plus,
  Search,
  CircleHelp,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { useAppStore } from '@/lib/store';
import { MOCK_TRAINING_MODULES, TRAINING_CATEGORY_LABELS, TRAINING_TYPE_LABELS, TRAINING_DIFFICULTY_COLORS } from '@/lib/constants';
import { formatDuration, formatNumber, formatDate } from '@/lib/utils';
import type { TrainingModule, TrainingCategory, TrainingType, TrainingDifficulty } from '@/lib/types';

// Category icon map
const CATEGORY_ICONS: Record<TrainingCategory, React.ComponentType<{ className?: string }>> = {
  phishing_awareness: MonitorPlay,
  social_engineering: Users,
  password_security: Lock,
  data_protection: FileText,
  incident_response: FlaskConical,
};

// Category color bar map
const CATEGORY_COLORS: Record<TrainingCategory, string> = {
  phishing_awareness: 'bg-emerald-500',
  social_engineering: 'bg-cyan-500',
  password_security: 'bg-amber-500',
  data_protection: 'bg-violet-500',
  incident_response: 'bg-rose-500',
};

const CATEGORY_BG_COLORS: Record<TrainingCategory, string> = {
  phishing_awareness: 'bg-emerald-500/10 text-emerald-400',
  social_engineering: 'bg-cyan-500/10 text-cyan-400',
  password_security: 'bg-amber-500/10 text-amber-400',
  data_protection: 'bg-violet-500/10 text-violet-400',
  incident_response: 'bg-rose-500/10 text-rose-400',
};

// Type icon map
const TYPE_ICONS: Record<TrainingType, React.ComponentType<{ className?: string }>> = {
  video: Video,
  interactive: MonitorPlay,
  quiz: CircleHelp,
  reading: FileText,
  simulation: FlaskConical,
};

const TYPE_COLORS: Record<TrainingType, string> = {
  video: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  interactive: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  quiz: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  reading: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
  simulation: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
};

type FilterTab = 'all' | TrainingCategory;

export function TrainingPage() {
  const { trainingModules, setTrainingModules } = useAppStore();
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [createOpen, setCreateOpen] = useState(false);

  // Form state for create dialog
  const [formTitle, setFormTitle] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formCategory, setFormCategory] = useState<TrainingCategory | ''>('');
  const [formType, setFormType] = useState<TrainingType | ''>('');
  const [formDifficulty, setFormDifficulty] = useState<TrainingDifficulty | ''>('');
  const [formDuration, setFormDuration] = useState('');
  const [formPoints, setFormPoints] = useState('');
  const [formRequired, setFormRequired] = useState(false);
  const [formContent, setFormContent] = useState('');

  // Initialize with mock data on mount
  useEffect(() => {
    if (trainingModules.length === 0) {
      setTrainingModules(MOCK_TRAINING_MODULES);
    }
  }, [trainingModules.length, setTrainingModules]);

  // Filter modules based on active tab and search
  const filteredModules = useMemo(() => {
    let filtered = trainingModules;
    if (activeTab !== 'all') {
      filtered = filtered.filter((m) => m.category === activeTab);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (m) =>
          m.title.toLowerCase().includes(q) ||
          m.description?.toLowerCase().includes(q)
      );
    }
    return filtered;
  }, [trainingModules, activeTab, searchQuery]);

  // Computed stats
  const stats = useMemo(() => {
    const total = trainingModules.length;
    const published = trainingModules.filter((m) => m.isPublished).length;
    const avgCompletion =
      trainingModules.length > 0
        ? Math.round(
            trainingModules.reduce((acc, m) => acc + (m.completionRate ?? 0), 0) /
              trainingModules.length
          )
        : 0;
    const totalEnrolled = trainingModules.reduce(
      (acc, m) => acc + (m.enrolledCount ?? 0),
      0
    );
    return { total, published, avgCompletion, totalEnrolled };
  }, [trainingModules]);

  // Handle create module
  const handleCreate = () => {
    if (!formTitle || !formCategory || !formType || !formDifficulty) return;

    const newModule: TrainingModule = {
      id: `train-${Date.now()}`,
      title: formTitle,
      description: formDescription || undefined,
      content: formContent || JSON.stringify({ sections: [] }),
      category: formCategory as TrainingCategory,
      type: formType as TrainingType,
      duration: parseInt(formDuration) || 15,
      difficulty: formDifficulty as TrainingDifficulty,
      points: parseInt(formPoints) || 100,
      isRequired: formRequired,
      isPublished: false,
      completionRate: 0,
      enrolledCount: 0,
      createdAt: new Date().toISOString(),
    };

    setTrainingModules([newModule, ...trainingModules]);
    resetForm();
    setCreateOpen(false);
  };

  const resetForm = () => {
    setFormTitle('');
    setFormDescription('');
    setFormCategory('');
    setFormType('');
    setFormDifficulty('');
    setFormDuration('');
    setFormPoints('');
    setFormRequired(false);
    setFormContent('');
  };

  // Handle duplicate module
  const handleDuplicate = (mod: TrainingModule) => {
    const dup: TrainingModule = {
      ...mod,
      id: `train-${Date.now()}`,
      title: `${mod.title} (Copy)`,
      isPublished: false,
      completionRate: 0,
      enrolledCount: 0,
      createdAt: new Date().toISOString(),
    };
    setTrainingModules([dup, ...trainingModules]);
  };

  // Handle publish/unpublish
  const handleTogglePublish = (mod: TrainingModule) => {
    const updated = trainingModules.map((m) =>
      m.id === mod.id ? { ...m, isPublished: !m.isPublished } : m
    );
    setTrainingModules(updated);
  };

  const filterTabs: { value: FilterTab; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'phishing_awareness', label: 'Phishing Awareness' },
    { value: 'social_engineering', label: 'Social Engineering' },
    { value: 'password_security', label: 'Password Security' },
    { value: 'data_protection', label: 'Data Protection' },
    { value: 'incident_response', label: 'Incident Response' },
  ];

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      {/* ========================================================= */}
      {/* Page Header                                               */}
      {/* ========================================================= */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            Security Awareness Training
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Manage training modules, track completion, and develop security skills across your organization
          </p>
        </div>
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 cyber-glow">
              <Plus className="size-4" />
              Create Module
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px] max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create Training Module</DialogTitle>
              <DialogDescription>
                Design a new security awareness training module for your organization.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              {/* Title */}
              <div className="grid gap-2">
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  placeholder="Enter module title..."
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                />
              </div>

              {/* Description */}
              <div className="grid gap-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Describe the training module..."
                  rows={3}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                />
              </div>

              {/* Category & Type */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label>Category *</Label>
                  <Select
                    value={formCategory}
                    onValueChange={(val) => setFormCategory(val as TrainingCategory)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(TRAINING_CATEGORY_LABELS).map(([key, label]) => (
                        <SelectItem key={key} value={key}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label>Type *</Label>
                  <Select
                    value={formType}
                    onValueChange={(val) => setFormType(val as TrainingType)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(TRAINING_TYPE_LABELS).map(([key, label]) => (
                        <SelectItem key={key} value={key}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Difficulty & Duration */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label>Difficulty *</Label>
                  <Select
                    value={formDifficulty}
                    onValueChange={(val) => setFormDifficulty(val as TrainingDifficulty)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select difficulty" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="beginner">Beginner</SelectItem>
                      <SelectItem value="intermediate">Intermediate</SelectItem>
                      <SelectItem value="advanced">Advanced</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="duration">Duration (minutes)</Label>
                  <Input
                    id="duration"
                    type="number"
                    min={1}
                    placeholder="15"
                    value={formDuration}
                    onChange={(e) => setFormDuration(e.target.value)}
                  />
                </div>
              </div>

              {/* Points & Required */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="points">Points</Label>
                  <Input
                    id="points"
                    type="number"
                    min={0}
                    placeholder="100"
                    value={formPoints}
                    onChange={(e) => setFormPoints(e.target.value)}
                  />
                </div>
                <div className="flex items-center gap-3 pt-7">
                  <Switch
                    checked={formRequired}
                    onCheckedChange={setFormRequired}
                    id="required"
                  />
                  <Label htmlFor="required" className="cursor-pointer">
                    Required Module
                  </Label>
                </div>
              </div>

              {/* Content Editor */}
              <div className="grid gap-2">
                <Label htmlFor="content">Module Content</Label>
                <Textarea
                  id="content"
                  placeholder="Enter training content, instructions, or notes here..."
                  rows={6}
                  value={formContent}
                  onChange={(e) => setFormContent(e.target.value)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => { resetForm(); setCreateOpen(false); }}>
                Cancel
              </Button>
              <Button
                onClick={handleCreate}
                disabled={!formTitle || !formCategory || !formType || !formDifficulty}
              >
                Create Module
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* ========================================================= */}
      {/* Training Stats Bar                                        */}
      {/* ========================================================= */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Total Modules',
            value: stats.total,
            icon: BookOpen,
            color: 'text-emerald-400',
            bg: 'bg-emerald-500/10',
          },
          {
            label: 'Published',
            value: stats.published,
            icon: CheckCircle,
            color: 'text-cyan-400',
            bg: 'bg-cyan-500/10',
          },
          {
            label: 'Avg. Completion',
            value: `${stats.avgCompletion}%`,
            icon: GraduationCap,
            color: 'text-amber-400',
            bg: 'bg-amber-500/10',
          },
          {
            label: 'Total Enrolled',
            value: formatNumber(stats.totalEnrolled),
            icon: Users,
            color: 'text-violet-400',
            bg: 'bg-violet-500/10',
          },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="cyber-card">
              <CardContent className="p-4 flex items-center gap-3">
                <div className={`size-10 rounded-lg ${stat.bg} flex items-center justify-center flex-shrink-0`}>
                  <Icon className={`size-5 ${stat.color}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* ========================================================= */}
      {/* Filter Tabs + Search                                      */}
      {/* ========================================================= */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <Tabs value={activeTab} onValueChange={(val) => setActiveTab(val as FilterTab)} className="w-full sm:w-auto">
          <TabsList className="h-9 flex flex-wrap gap-1 bg-muted/50 p-1">
            {filterTabs.map((tab) => (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                className="text-xs px-3 h-7 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
              >
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="Search modules..."
            className="pl-9 h-9"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* ========================================================= */}
      {/* Training Module Cards Grid                                */}
      {/* ========================================================= */}
      {filteredModules.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
          <BookOpen className="size-12 mb-4 opacity-30" />
          <p className="text-sm font-medium">No training modules found</p>
          <p className="text-xs mt-1">Try adjusting your filters or create a new module</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredModules.map((mod) => {
            const CategoryIcon = CATEGORY_ICONS[mod.category];
            const TypeIcon = TYPE_ICONS[mod.type];
            const categoryColor = CATEGORY_COLORS[mod.category];
            const categoryBg = CATEGORY_BG_COLORS[mod.category];
            const typeColor = TYPE_COLORS[mod.type];
            const diffColor = TRAINING_DIFFICULTY_COLORS[mod.difficulty];

            return (
              <Card
                key={mod.id}
                className="cyber-card hover:border-primary/30 transition-all duration-200 overflow-hidden group"
              >
                {/* Category color bar */}
                <div className={`h-1 w-full ${categoryColor}`} />

                <CardHeader className="pb-3 pt-4 px-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className={`size-8 rounded-md ${categoryBg} flex items-center justify-center flex-shrink-0`}>
                        <CategoryIcon className="size-4" />
                      </div>
                      <Badge variant="outline" className="text-[10px] capitalize">
                        {TRAINING_CATEGORY_LABELS[mod.category]}
                      </Badge>
                    </div>
                    {!mod.isPublished && (
                      <Badge variant="outline" className="text-[10px] bg-yellow-500/10 text-yellow-400 border-yellow-500/20">
                        Draft
                      </Badge>
                    )}
                  </div>
                  <CardTitle className="text-sm font-semibold mt-2 leading-tight line-clamp-2">
                    {mod.title}
                  </CardTitle>
                  {mod.description && (
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                      {mod.description}
                    </p>
                  )}
                </CardHeader>

                <CardContent className="px-4 pb-4 space-y-3">
                  {/* Type + Difficulty Row */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge className={`text-[10px] border gap-1 ${typeColor}`}>
                      <TypeIcon className="size-3" />
                      {TRAINING_TYPE_LABELS[mod.type]}
                    </Badge>
                    <Badge className={`text-[10px] border-0 ${diffColor}`}>
                      {mod.difficulty.charAt(0).toUpperCase() + mod.difficulty.slice(1)}
                    </Badge>
                    {mod.isRequired && (
                      <Badge className="text-[10px] bg-primary/10 text-primary border-primary/20 border gap-1">
                        <Lock className="size-2.5" />
                        Required
                      </Badge>
                    )}
                  </div>

                  {/* Meta Row */}
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Clock className="size-3" />
                      {formatDuration(mod.duration)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Star className="size-3 text-yellow-400" />
                      {mod.points} pts
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="size-3" />
                      {formatNumber(mod.enrolledCount ?? 0)}
                    </span>
                  </div>

                  {/* Completion Rate */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Completion Rate</span>
                      <span className="font-medium">{mod.completionRate ?? 0}%</span>
                    </div>
                    <Progress
                      value={mod.completionRate ?? 0}
                      className="h-1.5 [&>div]:bg-gradient-to-r [&>div]:from-emerald-500 [&>div]:to-cyan-500"
                    />
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-1 pt-1 border-t border-border/50">
                    <TooltipProvider delayDuration={200}>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button variant="ghost" size="icon" className="size-8 text-muted-foreground hover:text-foreground">
                            <Pencil className="size-3.5" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent side="bottom">Edit</TooltipContent>
                      </Tooltip>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-8 text-muted-foreground hover:text-foreground"
                            onClick={() => handleDuplicate(mod)}
                          >
                            <Copy className="size-3.5" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent side="bottom">Duplicate</TooltipContent>
                      </Tooltip>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className={`size-8 ${mod.isPublished ? 'text-muted-foreground hover:text-foreground' : 'text-emerald-400 hover:text-emerald-300'}`}
                            onClick={() => handleTogglePublish(mod)}
                          >
                            {mod.isPublished ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent side="bottom">
                          {mod.isPublished ? 'Unpublish' : 'Publish'}
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                    <div className="ml-auto text-[10px] text-muted-foreground">
                      {formatDate(mod.createdAt)}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
