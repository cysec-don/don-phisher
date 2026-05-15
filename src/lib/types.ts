// =============================================================================
// Don Phisher - Enterprise Security Awareness & Ethical Phishing Simulation Platform
// Type Definitions
// =============================================================================

// Navigation
export type NavPage =
  | 'dashboard'
  | 'campaigns'
  | 'training'
  | 'analytics'
  | 'users'
  | 'templates'
  | 'ai-engine'
  | 'compliance'
  | 'integrations'
  | 'reports'
  | 'incident-response'
  | 'settings';

// Campaign types
export type CampaignStatus =
  | 'draft'
  | 'pending_approval'
  | 'approved'
  | 'scheduled'
  | 'running'
  | 'paused'
  | 'completed'
  | 'cancelled';

export type CampaignType =
  | 'phishing_sim'
  | 'awareness_training'
  | 'incident_response'
  | 'sms_sim'
  | 'qr_sim';

export type CampaignPriority = 'low' | 'medium' | 'high' | 'critical';

export interface Campaign {
  id: string;
  name: string;
  description?: string;
  type: CampaignType;
  status: CampaignStatus;
  priority: CampaignPriority;
  category?: string;
  scheduledStart?: string;
  scheduledEnd?: string;
  timezone: string;
  recurrence?: string;
  domainRestrictions?: string[];
  internalOnly: boolean;
  totalTargets: number;
  emailsSent: number;
  emailsDelivered: number;
  opensCount: number;
  clicksCount: number;
  reportsCount: number;
  trainingCompleted: number;
  createdAt: string;
  updatedAt: string;
}

// Template types
export type TemplateType = 'email' | 'landing_page' | 'sms' | 'qr_code';
export type TemplateDifficulty = 'easy' | 'medium' | 'hard';

export interface Template {
  id: string;
  name: string;
  description?: string;
  type: TemplateType;
  category?: string;
  subject?: string;
  previewText?: string;
  difficulty: TemplateDifficulty;
  isDefault: boolean;
  isPublic: boolean;
  tags: string[];
  locale: string;
  version: number;
  createdAt: string;
}

// Training types
export type TrainingCategory =
  | 'phishing_awareness'
  | 'social_engineering'
  | 'password_security'
  | 'data_protection'
  | 'incident_response';

export type TrainingType = 'video' | 'interactive' | 'quiz' | 'reading' | 'simulation';

export type TrainingDifficulty = 'beginner' | 'intermediate' | 'advanced';

export interface TrainingModule {
  id: string;
  title: string;
  description?: string;
  content?: string;
  category: TrainingCategory;
  type: TrainingType;
  duration: number;
  difficulty: TrainingDifficulty;
  points: number;
  isRequired: boolean;
  isPublished: boolean;
  completionRate?: number;
  enrolledCount?: number;
  createdAt: string;
}

export interface QuizResult {
  id: string;
  userId: string;
  moduleId: string;
  score: number;
  maxScore: number;
  passed: boolean;
  attempts: number;
  completedAt: string;
}

// User types
export type UserStatus = 'active' | 'suspended' | 'locked';
export type TrainingLevel = 'beginner' | 'intermediate' | 'advanced';

export interface User {
  id: string;
  email: string;
  name?: string;
  avatarUrl?: string;
  status: UserStatus;
  mfaEnabled: boolean;
  department?: string;
  jobTitle?: string;
  riskScore: number;
  trainingLevel: TrainingLevel;
  lastLoginAt?: string;
  roles: string[];
  createdAt: string;
}

// Analytics types
export interface AnalyticsOverview {
  totalCampaigns: number;
  activeCampaigns: number;
  totalUsers: number;
  avgRiskScore: number;
  clickRate: number;
  reportRate: number;
  trainingCompletionRate: number;
  repeatOffenderRate: number;
}

export interface TrendDataPoint {
  date: string;
  campaigns: number;
  clicks: number;
  reports: number;
  training: number;
}

export interface DepartmentRisk {
  department: string;
  riskScore: number;
  userCount: number;
  clickRate: number;
  trainingCompletion: number;
}

// Audit & Compliance
export type AuditSeverity = 'info' | 'warning' | 'high' | 'critical';
export type ComplianceType = 'gdpr' | 'soc2' | 'iso27001' | 'hipaa' | 'pci_dss';
export type ComplianceStatus = 'compliant' | 'warning' | 'violation' | 'remediation_required';

export interface AuditLog {
  id: string;
  action: string;
  resource: string;
  resourceId?: string;
  description?: string;
  severity: AuditSeverity;
  userName?: string;
  ipAddress?: string;
  timestamp: string;
}

export interface ComplianceEvent {
  id: string;
  type: ComplianceType;
  category: string;
  status: ComplianceStatus;
  description: string;
  remediation?: string;
  dueDate?: string;
  createdAt: string;
}

// Notification
export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'error' | 'security_alert';
  category?: string;
  isRead: boolean;
  createdAt: string;
}

// Integration
export type IntegrationType =
  | 'splunk'
  | 'elastic'
  | 'sentinel'
  | 'qradar'
  | 'syslog'
  | 'ldap'
  | 'okta'
  | 'azure_ad'
  | 'slack'
  | 'teams';

export type IntegrationStatus = 'active' | 'inactive' | 'error';

export interface Integration {
  id: string;
  type: IntegrationType;
  name: string;
  status: IntegrationStatus;
  lastSyncAt?: string;
  lastError?: string;
  createdAt: string;
}

// Report
export type ReportType = 'campaign_summary' | 'compliance' | 'risk_assessment' | 'executive' | 'department';
export type ReportFormat = 'pdf' | 'csv' | 'json';
export type ReportStatus = 'generating' | 'ready' | 'failed';

export interface Report {
  id: string;
  title: string;
  type: ReportType;
  format: ReportFormat;
  status: ReportStatus;
  period?: string;
  createdAt: string;
}

// Incident Response
export type IRScenarioType =
  | 'suspicious_email'
  | 'ioc_extraction'
  | 'header_analysis'
  | 'sandbox_exercise'
  | 'soc_triage';

export type IRScenarioDifficulty = 'beginner' | 'intermediate' | 'advanced';

export interface IRScenario {
  id: string;
  title: string;
  description: string;
  type: IRScenarioType;
  difficulty: IRScenarioDifficulty;
  duration: number;
  objectives: string[];
  isPublished: boolean;
  completionRate?: number;
  createdAt: string;
}
