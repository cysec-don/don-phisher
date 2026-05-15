// =============================================================================
// Don Phisher - Enterprise Security Awareness & Ethical Phishing Simulation Platform
// Zustand Store
// =============================================================================

import { create } from 'zustand';
import type {
  NavPage,
  Notification,
  Campaign,
  User,
  TrainingModule,
  Template,
  AuditLog,
  ComplianceEvent,
  Integration,
  Report,
  IRScenario,
  AIProviderConfig,
  AIUseCase,
} from '@/lib/types';
import { getDefaultModelForProvider } from '@/lib/ai-providers';

interface AppState {
  // Navigation
  currentPage: NavPage;
  sidebarOpen: boolean;
  sidebarCollapsed: boolean;
  setCurrentPage: (page: NavPage) => void;
  setSidebarOpen: (open: boolean) => void;
  setSidebarCollapsed: (collapsed: boolean) => void;

  // Theme
  theme: 'dark' | 'light';
  setTheme: (theme: 'dark' | 'light') => void;

  // Notifications
  notifications: Notification[];
  unreadCount: number;
  addNotification: (notification: Omit<Notification, 'id' | 'createdAt'>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;

  // Campaigns
  campaigns: Campaign[];
  selectedCampaign: Campaign | null;
  setCampaigns: (campaigns: Campaign[]) => void;
  setSelectedCampaign: (campaign: Campaign | null) => void;

  // Users
  users: User[];
  setUsers: (users: User[]) => void;

  // Training
  trainingModules: TrainingModule[];
  setTrainingModules: (modules: TrainingModule[]) => void;

  // Templates
  templates: Template[];
  setTemplates: (templates: Template[]) => void;

  // Audit Logs
  auditLogs: AuditLog[];
  setAuditLogs: (logs: AuditLog[]) => void;

  // Compliance Events
  complianceEvents: ComplianceEvent[];
  setComplianceEvents: (events: ComplianceEvent[]) => void;

  // Integrations
  integrations: Integration[];
  setIntegrations: (integrations: Integration[]) => void;

  // Reports
  reports: Report[];
  setReports: (reports: Report[]) => void;

  // IR Scenarios
  irScenarios: IRScenario[];
  setIRScenarios: (scenarios: IRScenario[]) => void;

  // AI Provider Management
  aiProviders: AIProviderConfig[];
  setAIProviders: (providers: AIProviderConfig[]) => void;
  addAIProvider: (provider: AIProviderConfig) => void;
  updateAIProvider: (id: string, updates: Partial<AIProviderConfig>) => void;
  removeAIProvider: (id: string) => void;
  setActiveProviderForUseCase: (useCase: AIUseCase, providerId: string) => void;

  // Dialog states
  createCampaignOpen: boolean;
  setCreateCampaignOpen: (open: boolean) => void;
  createUserOpen: boolean;
  setCreateUserOpen: (open: boolean) => void;
  createTemplateOpen: boolean;
  setCreateTemplateOpen: (open: boolean) => void;
  configureAIOpen: boolean;
  setConfigureAIOpen: (open: boolean) => void;
}

export const useAppStore = create<AppState>((set) => ({
  // Navigation
  currentPage: 'dashboard',
  sidebarOpen: true,
  sidebarCollapsed: false,
  setCurrentPage: (page) => set({ currentPage: page }),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),

  // Theme
  theme: 'dark',
  setTheme: (theme) => set({ theme }),

  // Notifications
  notifications: [],
  unreadCount: 0,
  addNotification: (notification) =>
    set((state) => {
      const newNotification: Notification = {
        ...notification,
        id: `notif-${crypto.randomUUID()}`,
        createdAt: new Date().toISOString(),
      };
      const notifications = [newNotification, ...state.notifications];
      const unreadCount = notifications.filter((n) => !n.isRead).length;
      return { notifications, unreadCount };
    }),
  markAsRead: (id) =>
    set((state) => {
      const notifications = state.notifications.map((n) =>
        n.id === id ? { ...n, isRead: true } : n
      );
      const unreadCount = notifications.filter((n) => !n.isRead).length;
      return { notifications, unreadCount };
    }),
  markAllAsRead: () =>
    set((state) => {
      const notifications = state.notifications.map((n) => ({
        ...n,
        isRead: true,
      }));
      return { notifications, unreadCount: 0 };
    }),

  // Campaigns
  campaigns: [],
  selectedCampaign: null,
  setCampaigns: (campaigns) => set({ campaigns }),
  setSelectedCampaign: (campaign) => set({ selectedCampaign: campaign }),

  // Users
  users: [],
  setUsers: (users) => set({ users }),

  // Training
  trainingModules: [],
  setTrainingModules: (modules) => set({ trainingModules: modules }),

  // Templates
  templates: [],
  setTemplates: (templates) => set({ templates }),

  // Audit Logs
  auditLogs: [],
  setAuditLogs: (logs) => set({ auditLogs: logs }),

  // Compliance Events
  complianceEvents: [],
  setComplianceEvents: (events) => set({ complianceEvents: events }),

  // Integrations
  integrations: [],
  setIntegrations: (integrations) => set({ integrations }),

  // Reports
  reports: [],
  setReports: (reports) => set({ reports }),

  // IR Scenarios
  irScenarios: [],
  setIRScenarios: (scenarios) => set({ irScenarios: scenarios }),

  // AI Provider Management
  aiProviders: [],
  setAIProviders: (providers) => set({ aiProviders: providers }),
  addAIProvider: (provider) => set((state) => ({ aiProviders: [...state.aiProviders, provider] })),
  updateAIProvider: (id, updates) => set((state) => ({
    aiProviders: state.aiProviders.map((p) => p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p),
  })),
  removeAIProvider: (id) => set((state) => ({
    aiProviders: state.aiProviders.filter((p) => p.id !== id),
  })),
  setActiveProviderForUseCase: (useCase, providerId) => set((state) => ({
    aiProviders: state.aiProviders.map((p) => ({
      ...p,
      assignedUseCases: p.id === providerId
        ? [...new Set([...p.assignedUseCases, useCase])]
        : p.assignedUseCases.filter((uc) => uc !== useCase),
    })),
  })),

  // Dialog states
  createCampaignOpen: false,
  setCreateCampaignOpen: (open) => set({ createCampaignOpen: open }),
  createUserOpen: false,
  setCreateUserOpen: (open) => set({ createUserOpen: open }),
  createTemplateOpen: false,
  setCreateTemplateOpen: (open) => set({ createTemplateOpen: open }),
  configureAIOpen: false,
  setConfigureAIOpen: (open) => set({ configureAIOpen: open }),
}));
