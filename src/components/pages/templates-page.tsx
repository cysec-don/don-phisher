'use client';

import { useEffect, useState, useMemo } from 'react';
import {
  FileCode,
  Plus,
  Search,
  Eye,
  Pencil,
  Copy,
  Mail,
  Layout,
  MessageSquare,
  QrCode,
  Tag,
  Globe,
  Lock,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { useAppStore } from '@/lib/store';
import {
  MOCK_TEMPLATES,
  TEMPLATE_TYPE_LABELS,
  TEMPLATE_DIFFICULTY_COLORS,
} from '@/lib/constants';
import { formatDate, snakeToTitle } from '@/lib/utils';
import type { Template, TemplateType, TemplateDifficulty } from '@/lib/types';

const TYPE_ICONS: Record<TemplateType, React.ComponentType<{ className?: string }>> = {
  email: Mail,
  landing_page: Layout,
  sms: MessageSquare,
  qr_code: QrCode,
};

const TYPE_COLORS: Record<TemplateType, string> = {
  email: 'bg-blue-500/15 text-blue-400',
  landing_page: 'bg-purple-500/15 text-purple-400',
  sms: 'bg-orange-500/15 text-orange-400',
  qr_code: 'bg-primary/15 text-primary',
};

export function TemplatesPage() {
  const { templates, setTemplates, createTemplateOpen, setCreateTemplateOpen } = useAppStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<string>('all');

  useEffect(() => {
    if (templates.length === 0) {
      setTemplates(MOCK_TEMPLATES);
    }
  }, [templates.length, setTemplates]);

  const filteredTemplates = useMemo(() => {
    return templates.filter((tmpl) => {
      const matchesSearch =
        !searchQuery ||
        tmpl.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tmpl.category?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesTab = activeTab === 'all' || tmpl.type === activeTab;
      return matchesSearch && matchesTab;
    });
  }, [templates, searchQuery, activeTab]);

  const typeCounts = useMemo(() => {
    const counts: Record<string, number> = { all: templates.length };
    templates.forEach((t) => {
      counts[t.type] = (counts[t.type] || 0) + 1;
    });
    return counts;
  }, [templates]);

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Template Library</h2>
          <p className="text-sm text-muted-foreground">
            Manage phishing simulation templates across all channels
          </p>
        </div>
        <Dialog open={createTemplateOpen} onOpenChange={setCreateTemplateOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="size-4" />
              Create Template
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[550px]">
            <DialogHeader>
              <DialogTitle>Create New Template</DialogTitle>
              <DialogDescription>
                Design a new phishing simulation template for your campaigns.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Template Name</Label>
                  <Input placeholder="e.g., Microsoft 365 Alert" />
                </div>
                <div className="space-y-2">
                  <Label>Template Type</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="email">Email</SelectItem>
                      <SelectItem value="landing_page">Landing Page</SelectItem>
                      <SelectItem value="sms">SMS</SelectItem>
                      <SelectItem value="qr_code">QR Code</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Input placeholder="e.g., Credential Harvesting" />
                </div>
                <div className="space-y-2">
                  <Label>Difficulty</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select difficulty" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="easy">Easy</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="hard">Hard</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea placeholder="Describe the template purpose and scenario..." rows={3} />
              </div>
              <div className="space-y-2">
                <Label>Subject Line (Email only)</Label>
                <Input placeholder="e.g., Action Required: Password Reset" />
              </div>
              <div className="space-y-2">
                <Label>Tags</Label>
                <Input placeholder="microsoft, credential-harvest, password-reset" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2">
                  <input type="checkbox" id="isPublic" className="rounded" />
                  <Label htmlFor="isPublic">Public Template</Label>
                </div>
                <div className="flex items-center gap-2">
                  <input type="checkbox" id="isDefault" className="rounded" />
                  <Label htmlFor="isDefault">Default Template</Label>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setCreateTemplateOpen(false)}>
                Cancel
              </Button>
              <Button onClick={() => setCreateTemplateOpen(false)}>Create Template</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="Search templates by name or category..."
            className="pl-9 bg-background"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Filter Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="bg-muted/50">
          <TabsTrigger value="all">
            All <Badge variant="secondary" className="ml-1.5 text-[10px] px-1.5 py-0 h-4">{typeCounts.all || 0}</Badge>
          </TabsTrigger>
          <TabsTrigger value="email">
            Email <Badge variant="secondary" className="ml-1.5 text-[10px] px-1.5 py-0 h-4">{typeCounts.email || 0}</Badge>
          </TabsTrigger>
          <TabsTrigger value="landing_page">
            Landing Page <Badge variant="secondary" className="ml-1.5 text-[10px] px-1.5 py-0 h-4">{typeCounts.landing_page || 0}</Badge>
          </TabsTrigger>
          <TabsTrigger value="sms">
            SMS <Badge variant="secondary" className="ml-1.5 text-[10px] px-1.5 py-0 h-4">{typeCounts.sms || 0}</Badge>
          </TabsTrigger>
          <TabsTrigger value="qr_code">
            QR Code <Badge variant="secondary" className="ml-1.5 text-[10px] px-1.5 py-0 h-4">{typeCounts.qr_code || 0}</Badge>
          </TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredTemplates.map((tmpl) => {
              const TypeIcon = TYPE_ICONS[tmpl.type] || FileCode;
              return (
                <Card
                  key={tmpl.id}
                  className="cyber-card hover:border-primary/20 transition-colors cursor-pointer group"
                >
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <Badge
                        className={`${TYPE_COLORS[tmpl.type]} border-0 text-[10px] gap-1`}
                      >
                        <TypeIcon className="size-3" />
                        {TEMPLATE_TYPE_LABELS[tmpl.type]}
                      </Badge>
                      <div className="flex items-center gap-1">
                        {tmpl.isPublic && (
                          <Globe className="size-3 text-muted-foreground" />
                        )}
                        {!tmpl.isPublic && (
                          <Lock className="size-3 text-muted-foreground/40" />
                        )}
                        <span className="text-[10px] text-muted-foreground">
                          v{tmpl.version}
                        </span>
                      </div>
                    </div>
                    <CardTitle className="text-sm font-semibold mt-1.5 leading-tight line-clamp-2">
                      {tmpl.name}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {/* Category & Difficulty */}
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">
                        {tmpl.category || '—'}
                      </span>
                      <Badge
                        className={`${TEMPLATE_DIFFICULTY_COLORS[tmpl.difficulty]} border-0 text-[10px] capitalize`}
                      >
                        {tmpl.difficulty}
                      </Badge>
                    </div>

                    {/* Subject (email) */}
                    {tmpl.subject && (
                      <p className="text-[11px] text-muted-foreground line-clamp-1 italic">
                        &quot;{tmpl.subject}&quot;
                      </p>
                    )}

                    {/* Description */}
                    {tmpl.description && (
                      <p className="text-[11px] text-muted-foreground line-clamp-2">
                        {tmpl.description}
                      </p>
                    )}

                    {/* Tags */}
                    {tmpl.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {tmpl.tags.slice(0, 3).map((tag) => (
                          <Badge
                            key={tag}
                            variant="outline"
                            className="text-[9px] px-1.5 py-0 h-4"
                          >
                            {tag}
                          </Badge>
                        ))}
                        {tmpl.tags.length > 3 && (
                          <Badge variant="outline" className="text-[9px] px-1.5 py-0 h-4">
                            +{tmpl.tags.length - 3}
                          </Badge>
                        )}
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex items-center justify-between pt-1 border-t border-border/30">
                      <span className="text-[10px] text-muted-foreground">
                        {formatDate(tmpl.createdAt)}
                      </span>
                      <div className="flex gap-0.5">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-7 text-muted-foreground hover:text-primary"
                        >
                          <Eye className="size-3.5" />
                          <span className="sr-only">Preview</span>
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-7 text-muted-foreground hover:text-primary"
                        >
                          <Pencil className="size-3.5" />
                          <span className="sr-only">Edit</span>
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-7 text-muted-foreground hover:text-primary"
                        >
                          <Copy className="size-3.5" />
                          <span className="sr-only">Duplicate</span>
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {filteredTemplates.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <FileCode className="size-12 mx-auto mb-3 opacity-30" />
              <p className="text-sm">No templates found matching your criteria.</p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
