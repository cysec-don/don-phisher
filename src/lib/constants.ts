// =============================================================================
// Don Phisher - Enterprise Security Awareness & Ethical Phishing Simulation Platform
// Constants & Mock Data
// =============================================================================

import type {
  Campaign,
  User,
  TrainingModule,
  Template,
  TrendDataPoint,
  DepartmentRisk,
  AuditLog,
  ComplianceEvent,
  Integration,
  Report,
  IRScenario,
  Notification,
  NavPage,
  CampaignStatus,
  CampaignType,
  CampaignPriority,
  TemplateType,
  TemplateDifficulty,
  TrainingCategory,
  TrainingType,
  TrainingDifficulty,
  UserStatus,
  TrainingLevel,
  AuditSeverity,
  ComplianceType,
  ComplianceStatus,
  IntegrationType,
  IntegrationStatus,
  ReportType,
  ReportFormat,
  ReportStatus,
  IRScenarioType,
  IRScenarioDifficulty,
} from '@/lib/types';

// =============================================================================
// Navigation Items
// =============================================================================

export interface NavItem {
  id: NavPage;
  label: string;
  iconName: string;
  badge?: number;
  group: 'main' | 'security' | 'admin';
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', iconName: 'LayoutDashboard', group: 'main' },
  { id: 'campaigns', label: 'Campaigns', iconName: 'Crosshair', badge: 3, group: 'main' },
  { id: 'training', label: 'Training', iconName: 'GraduationCap', group: 'main' },
  { id: 'analytics', label: 'Analytics', iconName: 'BarChart3', group: 'main' },
  { id: 'incident-response', label: 'Incident Response', iconName: 'Siren', badge: 1, group: 'security' },
  { id: 'ai-engine', label: 'AI Engine', iconName: 'Brain', group: 'security' },
  { id: 'compliance', label: 'Compliance', iconName: 'ShieldCheck', group: 'security' },
  { id: 'templates', label: 'Templates', iconName: 'FileCode', group: 'security' },
  { id: 'integrations', label: 'Integrations', iconName: 'Puzzle', group: 'admin' },
  { id: 'users', label: 'Users', iconName: 'Users', group: 'admin' },
  { id: 'reports', label: 'Reports', iconName: 'FileBarChart', group: 'admin' },
  { id: 'settings', label: 'Settings', iconName: 'Settings', group: 'admin' },
];

// =============================================================================
// Status & Color Mappings
// =============================================================================

export const CAMPAIGN_STATUS_COLORS: Record<CampaignStatus, string> = {
  draft: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
  pending_approval: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  approved: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  scheduled: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30',
  running: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  paused: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  completed: 'bg-green-500/20 text-green-400 border-green-500/30',
  cancelled: 'bg-red-500/20 text-red-400 border-red-500/30',
};

export const CAMPAIGN_STATUS_LABELS: Record<CampaignStatus, string> = {
  draft: 'Draft',
  pending_approval: 'Pending Approval',
  approved: 'Approved',
  scheduled: 'Scheduled',
  running: 'Running',
  paused: 'Paused',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

export const CAMPAIGN_TYPE_LABELS: Record<CampaignType, string> = {
  phishing_sim: 'Phishing Simulation',
  awareness_training: 'Awareness Training',
  incident_response: 'Incident Response',
  sms_sim: 'SMS Simulation',
  qr_sim: 'QR Code Simulation',
};

export const CAMPAIGN_PRIORITY_COLORS: Record<CampaignPriority, string> = {
  low: 'bg-gray-500/20 text-gray-400',
  medium: 'bg-yellow-500/20 text-yellow-400',
  high: 'bg-orange-500/20 text-orange-400',
  critical: 'bg-red-500/20 text-red-400',
};

export const CAMPAIGN_PRIORITY_LABELS: Record<CampaignPriority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  critical: 'Critical',
};

export const RISK_LEVEL_COLORS: Record<string, string> = {
  critical: 'text-red-400',
  high: 'text-orange-400',
  medium: 'text-yellow-400',
  low: 'text-green-400',
};

export const RISK_LEVEL_BG: Record<string, string> = {
  critical: 'bg-red-500/20 text-red-400 border-red-500/30',
  high: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  medium: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  low: 'bg-green-500/20 text-green-400 border-green-500/30',
};

export const TEMPLATE_TYPE_LABELS: Record<TemplateType, string> = {
  email: 'Email',
  landing_page: 'Landing Page',
  sms: 'SMS',
  qr_code: 'QR Code',
};

export const TEMPLATE_DIFFICULTY_COLORS: Record<TemplateDifficulty, string> = {
  easy: 'bg-green-500/20 text-green-400',
  medium: 'bg-yellow-500/20 text-yellow-400',
  hard: 'bg-red-500/20 text-red-400',
};

export const TRAINING_CATEGORY_LABELS: Record<TrainingCategory, string> = {
  phishing_awareness: 'Phishing Awareness',
  social_engineering: 'Social Engineering',
  password_security: 'Password Security',
  data_protection: 'Data Protection',
  incident_response: 'Incident Response',
};

export const TRAINING_TYPE_LABELS: Record<TrainingType, string> = {
  video: 'Video',
  interactive: 'Interactive',
  quiz: 'Quiz',
  reading: 'Reading',
  simulation: 'Simulation',
};

export const TRAINING_DIFFICULTY_COLORS: Record<TrainingDifficulty, string> = {
  beginner: 'bg-green-500/20 text-green-400',
  intermediate: 'bg-yellow-500/20 text-yellow-400',
  advanced: 'bg-red-500/20 text-red-400',
};

export const USER_STATUS_COLORS: Record<UserStatus, string> = {
  active: 'bg-green-500/20 text-green-400',
  suspended: 'bg-yellow-500/20 text-yellow-400',
  locked: 'bg-red-500/20 text-red-400',
};

export const TRAINING_LEVEL_COLORS: Record<TrainingLevel, string> = {
  beginner: 'bg-green-500/20 text-green-400',
  intermediate: 'bg-yellow-500/20 text-yellow-400',
  advanced: 'bg-purple-500/20 text-purple-400',
};

export const AUDIT_SEVERITY_COLORS: Record<AuditSeverity, string> = {
  info: 'bg-blue-500/20 text-blue-400',
  warning: 'bg-yellow-500/20 text-yellow-400',
  high: 'bg-orange-500/20 text-orange-400',
  critical: 'bg-red-500/20 text-red-400',
};

export const COMPLIANCE_STATUS_COLORS: Record<ComplianceStatus, string> = {
  compliant: 'bg-green-500/20 text-green-400 border-green-500/30',
  warning: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  violation: 'bg-red-500/20 text-red-400 border-red-500/30',
  remediation_required: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
};

export const COMPLIANCE_TYPE_LABELS: Record<ComplianceType, string> = {
  gdpr: 'GDPR',
  soc2: 'SOC 2',
  iso27001: 'ISO 27001',
  hipaa: 'HIPAA',
  pci_dss: 'PCI DSS',
};

export const INTEGRATION_TYPE_LABELS: Record<IntegrationType, string> = {
  splunk: 'Splunk',
  elastic: 'Elastic SIEM',
  sentinel: 'Microsoft Sentinel',
  qradar: 'IBM QRadar',
  syslog: 'Syslog',
  ldap: 'LDAP',
  okta: 'Okta',
  azure_ad: 'Azure AD',
  slack: 'Slack',
  teams: 'Microsoft Teams',
};

export const INTEGRATION_STATUS_COLORS: Record<IntegrationStatus, string> = {
  active: 'bg-green-500/20 text-green-400',
  inactive: 'bg-gray-500/20 text-gray-400',
  error: 'bg-red-500/20 text-red-400',
};

export const REPORT_TYPE_LABELS: Record<ReportType, string> = {
  campaign_summary: 'Campaign Summary',
  compliance: 'Compliance Report',
  risk_assessment: 'Risk Assessment',
  executive: 'Executive Report',
  department: 'Department Report',
};

export const REPORT_STATUS_COLORS: Record<ReportStatus, string> = {
  generating: 'bg-yellow-500/20 text-yellow-400',
  ready: 'bg-green-500/20 text-green-400',
  failed: 'bg-red-500/20 text-red-400',
};

export const IR_SCENARIO_TYPE_LABELS: Record<IRScenarioType, string> = {
  suspicious_email: 'Suspicious Email Analysis',
  ioc_extraction: 'IOC Extraction',
  header_analysis: 'Email Header Analysis',
  sandbox_exercise: 'Sandbox Exercise',
  soc_triage: 'SOC Triage Simulation',
};

export const IR_SCENARIO_DIFFICULTY_COLORS: Record<IRScenarioDifficulty, string> = {
  beginner: 'bg-green-500/20 text-green-400',
  intermediate: 'bg-yellow-500/20 text-yellow-400',
  advanced: 'bg-red-500/20 text-red-400',
};

// =============================================================================
// Mock Campaigns
// =============================================================================

export const MOCK_CAMPAIGNS: Campaign[] = [
  {
    id: 'camp-001',
    name: 'Q1 2025 Spear Phishing Exercise',
    description: 'Quarterly spear phishing awareness simulation targeting all departments to test resilience against credential harvesting attacks.',
    type: 'phishing_sim',
    status: 'running',
    priority: 'high',
    category: 'Credential Theft Awareness',
    scheduledStart: '2025-02-01T09:00:00Z',
    scheduledEnd: '2025-02-14T18:00:00Z',
    timezone: 'America/New_York',
    recurrence: 'quarterly',
    domainRestrictions: ['corp.cysecdon.io'],
    internalOnly: true,
    totalTargets: 450,
    emailsSent: 438,
    emailsDelivered: 421,
    opensCount: 187,
    clicksCount: 52,
    reportsCount: 89,
    trainingCompleted: 38,
    createdAt: '2025-01-15T10:30:00Z',
    updatedAt: '2025-02-10T14:22:00Z',
  },
  {
    id: 'camp-002',
    name: 'CEO Fraud Awareness Campaign',
    description: 'Simulated BEC (Business Email Compromise) attack targeting finance and executive teams.',
    type: 'phishing_sim',
    status: 'completed',
    priority: 'critical',
    category: 'BEC Simulation',
    scheduledStart: '2025-01-10T08:00:00Z',
    scheduledEnd: '2025-01-24T17:00:00Z',
    timezone: 'America/New_York',
    internalOnly: true,
    totalTargets: 85,
    emailsSent: 85,
    emailsDelivered: 83,
    opensCount: 61,
    clicksCount: 14,
    reportsCount: 42,
    trainingCompleted: 14,
    createdAt: '2025-01-02T11:00:00Z',
    updatedAt: '2025-01-25T09:15:00Z',
  },
  {
    id: 'camp-003',
    name: 'New Hire Onboarding Security Training',
    description: 'Mandatory security awareness training for all employees onboarded in Q1 2025.',
    type: 'awareness_training',
    status: 'running',
    priority: 'medium',
    category: 'Onboarding',
    scheduledStart: '2025-01-01T00:00:00Z',
    scheduledEnd: '2025-03-31T23:59:00Z',
    timezone: 'America/New_York',
    recurrence: 'monthly',
    internalOnly: true,
    totalTargets: 120,
    emailsSent: 120,
    emailsDelivered: 118,
    opensCount: 95,
    clicksCount: 0,
    reportsCount: 0,
    trainingCompleted: 87,
    createdAt: '2024-12-20T15:00:00Z',
    updatedAt: '2025-02-08T16:45:00Z',
  },
  {
    id: 'camp-004',
    name: 'Smishing Attack Simulation - IT Dept',
    description: 'SMS phishing simulation targeting the IT department with fake MFA alert messages.',
    type: 'sms_sim',
    status: 'scheduled',
    priority: 'high',
    category: 'SMS Phishing',
    scheduledStart: '2025-02-20T10:00:00Z',
    scheduledEnd: '2025-02-27T18:00:00Z',
    timezone: 'America/New_York',
    internalOnly: true,
    totalTargets: 65,
    emailsSent: 0,
    emailsDelivered: 0,
    opensCount: 0,
    clicksCount: 0,
    reportsCount: 0,
    trainingCompleted: 0,
    createdAt: '2025-02-05T09:30:00Z',
    updatedAt: '2025-02-05T09:30:00Z',
  },
  {
    id: 'camp-005',
    name: 'QR Code Phishing - Office Entry',
    description: 'Simulated malicious QR codes placed at office entry points to test employee awareness.',
    type: 'qr_sim',
    status: 'draft',
    priority: 'medium',
    category: 'QR Phishing',
    timezone: 'America/New_York',
    internalOnly: true,
    totalTargets: 200,
    emailsSent: 0,
    emailsDelivered: 0,
    opensCount: 0,
    clicksCount: 0,
    reportsCount: 0,
    trainingCompleted: 0,
    createdAt: '2025-02-12T14:00:00Z',
    updatedAt: '2025-02-12T14:00:00Z',
  },
  {
    id: 'camp-006',
    name: 'Holiday Season Phishing Blast',
    description: 'Annual holiday-themed phishing simulation with fake package delivery and gift card scams.',
    type: 'phishing_sim',
    status: 'completed',
    priority: 'high',
    category: 'Seasonal Scam',
    scheduledStart: '2024-12-15T08:00:00Z',
    scheduledEnd: '2024-12-22T17:00:00Z',
    timezone: 'America/New_York',
    internalOnly: false,
    totalTargets: 580,
    emailsSent: 572,
    emailsDelivered: 558,
    opensCount: 312,
    clicksCount: 89,
    reportsCount: 145,
    trainingCompleted: 89,
    createdAt: '2024-12-01T10:00:00Z',
    updatedAt: '2024-12-23T11:00:00Z',
  },
  {
    id: 'camp-007',
    name: 'Incident Response Tabletop Exercise',
    description: 'Tabletop exercise simulating a real-world ransomware attack for the SOC and IR teams.',
    type: 'incident_response',
    status: 'pending_approval',
    priority: 'critical',
    category: 'Ransomware Response',
    scheduledStart: '2025-03-01T09:00:00Z',
    scheduledEnd: '2025-03-01T17:00:00Z',
    timezone: 'America/New_York',
    internalOnly: true,
    totalTargets: 30,
    emailsSent: 0,
    emailsDelivered: 0,
    opensCount: 0,
    clicksCount: 0,
    reportsCount: 0,
    trainingCompleted: 0,
    createdAt: '2025-02-10T08:00:00Z',
    updatedAt: '2025-02-14T10:00:00Z',
  },
  {
    id: 'camp-008',
    name: 'Multi-Factor Auth Bypass Simulation',
    description: 'Testing employee resilience against MFA bypass and AiTM phishing techniques.',
    type: 'phishing_sim',
    status: 'paused',
    priority: 'high',
    category: 'MFA Bypass',
    scheduledStart: '2025-02-05T09:00:00Z',
    scheduledEnd: '2025-02-19T18:00:00Z',
    timezone: 'America/New_York',
    internalOnly: true,
    totalTargets: 150,
    emailsSent: 72,
    emailsDelivered: 70,
    opensCount: 31,
    clicksCount: 8,
    reportsCount: 22,
    trainingCompleted: 8,
    createdAt: '2025-01-28T12:00:00Z',
    updatedAt: '2025-02-11T16:30:00Z',
  },
  {
    id: 'camp-009',
    name: 'Data Protection Awareness - GDPR',
    description: 'Training module focused on GDPR compliance and data handling best practices.',
    type: 'awareness_training',
    status: 'completed',
    priority: 'medium',
    category: 'Compliance Training',
    scheduledStart: '2025-01-05T00:00:00Z',
    scheduledEnd: '2025-01-31T23:59:00Z',
    timezone: 'Europe/London',
    internalOnly: false,
    totalTargets: 320,
    emailsSent: 320,
    emailsDelivered: 315,
    opensCount: 256,
    clicksCount: 0,
    reportsCount: 0,
    trainingCompleted: 241,
    createdAt: '2024-12-28T09:00:00Z',
    updatedAt: '2025-02-01T08:00:00Z',
  },
  {
    id: 'camp-010',
    name: 'Cloud Storage Phishing Test',
    description: 'Simulating fake cloud storage sharing notifications (OneDrive, Google Drive) to test click rates.',
    type: 'phishing_sim',
    status: 'approved',
    priority: 'medium',
    category: 'Cloud Phishing',
    scheduledStart: '2025-02-25T09:00:00Z',
    scheduledEnd: '2025-03-07T18:00:00Z',
    timezone: 'America/New_York',
    internalOnly: true,
    totalTargets: 380,
    emailsSent: 0,
    emailsDelivered: 0,
    opensCount: 0,
    clicksCount: 0,
    reportsCount: 0,
    trainingCompleted: 0,
    createdAt: '2025-02-08T11:30:00Z',
    updatedAt: '2025-02-14T09:00:00Z',
  },
];

// =============================================================================
// Mock Users
// =============================================================================

export const MOCK_USERS: User[] = [
  {
    id: 'usr-001',
    email: 'sarah.chen@cysecdon.io',
    name: 'Sarah Chen',
    status: 'active',
    mfaEnabled: true,
    department: 'Engineering',
    jobTitle: 'Senior Software Engineer',
    riskScore: 22,
    trainingLevel: 'advanced',
    lastLoginAt: '2025-02-14T09:15:00Z',
    roles: ['user', 'campaign_manager'],
    createdAt: '2024-06-15T10:00:00Z',
  },
  {
    id: 'usr-002',
    email: 'james.wilson@cysecdon.io',
    name: 'James Wilson',
    status: 'active',
    mfaEnabled: false,
    department: 'Sales',
    jobTitle: 'Account Executive',
    riskScore: 78,
    trainingLevel: 'beginner',
    lastLoginAt: '2025-02-13T16:42:00Z',
    roles: ['user'],
    createdAt: '2024-08-22T14:30:00Z',
  },
  {
    id: 'usr-003',
    email: 'maria.rodriguez@cysecdon.io',
    name: 'Maria Rodriguez',
    status: 'active',
    mfaEnabled: true,
    department: 'Finance',
    jobTitle: 'Financial Controller',
    riskScore: 35,
    trainingLevel: 'intermediate',
    lastLoginAt: '2025-02-14T08:30:00Z',
    roles: ['user', 'finance_admin'],
    createdAt: '2024-03-10T09:00:00Z',
  },
  {
    id: 'usr-004',
    email: 'david.kim@cysecdon.io',
    name: 'David Kim',
    status: 'active',
    mfaEnabled: true,
    department: 'Security',
    jobTitle: 'Security Operations Lead',
    riskScore: 8,
    trainingLevel: 'advanced',
    lastLoginAt: '2025-02-14T10:05:00Z',
    roles: ['user', 'security_admin', 'campaign_manager'],
    createdAt: '2024-01-05T08:00:00Z',
  },
  {
    id: 'usr-005',
    email: 'emily.thompson@cysecdon.io',
    name: 'Emily Thompson',
    status: 'locked',
    mfaEnabled: false,
    department: 'Marketing',
    jobTitle: 'Marketing Coordinator',
    riskScore: 92,
    trainingLevel: 'beginner',
    lastLoginAt: '2025-02-10T11:20:00Z',
    roles: ['user'],
    createdAt: '2024-09-01T12:00:00Z',
  },
  {
    id: 'usr-006',
    email: 'alex.petrov@cysecdon.io',
    name: 'Alex Petrov',
    status: 'active',
    mfaEnabled: true,
    department: 'Engineering',
    jobTitle: 'DevOps Engineer',
    riskScore: 15,
    trainingLevel: 'advanced',
    lastLoginAt: '2025-02-14T07:55:00Z',
    roles: ['user', 'infra_admin'],
    createdAt: '2024-04-18T10:30:00Z',
  },
  {
    id: 'usr-007',
    email: 'lisa.nakamura@cysecdon.io',
    name: 'Lisa Nakamura',
    status: 'active',
    mfaEnabled: true,
    department: 'HR',
    jobTitle: 'HR Director',
    riskScore: 41,
    trainingLevel: 'intermediate',
    lastLoginAt: '2025-02-13T14:10:00Z',
    roles: ['user', 'hr_admin'],
    createdAt: '2024-02-20T09:15:00Z',
  },
  {
    id: 'usr-008',
    email: 'robert.jackson@cysecdon.io',
    name: 'Robert Jackson',
    status: 'suspended',
    mfaEnabled: false,
    department: 'Sales',
    jobTitle: 'Regional Sales Manager',
    riskScore: 85,
    trainingLevel: 'beginner',
    lastLoginAt: '2025-02-07T09:30:00Z',
    roles: ['user'],
    createdAt: '2024-07-12T11:00:00Z',
  },
  {
    id: 'usr-009',
    email: 'anna.kowalski@cysecdon.io',
    name: 'Anna Kowalski',
    status: 'active',
    mfaEnabled: true,
    department: 'Legal',
    jobTitle: 'Compliance Officer',
    riskScore: 12,
    trainingLevel: 'advanced',
    lastLoginAt: '2025-02-14T08:00:00Z',
    roles: ['user', 'compliance_admin'],
    createdAt: '2024-05-08T08:45:00Z',
  },
  {
    id: 'usr-010',
    email: 'michael.brown@cysecdon.io',
    name: 'Michael Brown',
    status: 'active',
    mfaEnabled: true,
    department: 'Executive',
    jobTitle: 'CTO',
    riskScore: 28,
    trainingLevel: 'intermediate',
    lastLoginAt: '2025-02-14T06:30:00Z',
    roles: ['user', 'executive', 'admin'],
    createdAt: '2024-01-01T00:00:00Z',
  },
];

// =============================================================================
// Mock Training Modules
// =============================================================================

export const MOCK_TRAINING_MODULES: TrainingModule[] = [
  {
    id: 'train-001',
    title: 'Phishing Recognition Essentials',
    description: 'Learn to identify common phishing indicators including suspicious URLs, sender spoofing, and social engineering tactics.',
    category: 'phishing_awareness',
    type: 'interactive',
    duration: 25,
    difficulty: 'beginner',
    points: 100,
    isRequired: true,
    isPublished: true,
    completionRate: 78,
    enrolledCount: 520,
    createdAt: '2024-10-15T09:00:00Z',
  },
  {
    id: 'train-002',
    title: 'Advanced Social Engineering Defense',
    description: 'Deep dive into pretexting, baiting, tailgating, and other advanced social engineering techniques.',
    category: 'social_engineering',
    type: 'simulation',
    duration: 45,
    difficulty: 'advanced',
    points: 250,
    isRequired: false,
    isPublished: true,
    completionRate: 42,
    enrolledCount: 180,
    createdAt: '2024-11-01T10:00:00Z',
  },
  {
    id: 'train-003',
    title: 'Password Security & MFA Best Practices',
    description: 'Understand password policies, password managers, multi-factor authentication, and credential hygiene.',
    category: 'password_security',
    type: 'video',
    duration: 15,
    difficulty: 'beginner',
    points: 75,
    isRequired: true,
    isPublished: true,
    completionRate: 89,
    enrolledCount: 580,
    createdAt: '2024-09-20T08:00:00Z',
  },
  {
    id: 'train-004',
    title: 'GDPR Data Handling for Employees',
    description: 'Comprehensive guide to GDPR compliance, PII handling, data subject rights, and breach notification procedures.',
    category: 'data_protection',
    type: 'reading',
    duration: 30,
    difficulty: 'intermediate',
    points: 150,
    isRequired: true,
    isPublished: true,
    completionRate: 65,
    enrolledCount: 320,
    createdAt: '2024-10-01T12:00:00Z',
  },
  {
    id: 'train-005',
    title: 'Incident Response Fundamentals',
    description: 'Learn the IR lifecycle: preparation, identification, containment, eradication, recovery, and lessons learned.',
    category: 'incident_response',
    type: 'quiz',
    duration: 35,
    difficulty: 'intermediate',
    points: 200,
    isRequired: false,
    isPublished: true,
    completionRate: 55,
    enrolledCount: 210,
    createdAt: '2024-11-15T14:00:00Z',
  },
  {
    id: 'train-006',
    title: 'Spear Phishing Deep Dive',
    description: 'Analyze real-world spear phishing campaigns targeting enterprises and learn advanced detection techniques.',
    category: 'phishing_awareness',
    type: 'interactive',
    duration: 40,
    difficulty: 'advanced',
    points: 225,
    isRequired: false,
    isPublished: true,
    completionRate: 38,
    enrolledCount: 145,
    createdAt: '2025-01-10T09:30:00Z',
  },
  {
    id: 'train-007',
    title: 'Ransomware Awareness & Prevention',
    description: 'Understand ransomware attack vectors, prevention strategies, and recovery procedures.',
    category: 'data_protection',
    type: 'video',
    duration: 20,
    difficulty: 'beginner',
    points: 100,
    isRequired: true,
    isPublished: true,
    completionRate: 72,
    enrolledCount: 490,
    createdAt: '2025-01-20T11:00:00Z',
  },
  {
    id: 'train-008',
    title: 'Security Reporting Protocol',
    description: 'How to properly report security incidents, suspicious emails, and potential breaches through internal channels.',
    category: 'incident_response',
    type: 'reading',
    duration: 10,
    difficulty: 'beginner',
    points: 50,
    isRequired: true,
    isPublished: true,
    completionRate: 91,
    enrolledCount: 600,
    createdAt: '2024-08-05T08:00:00Z',
  },
];

// =============================================================================
// Mock Templates
// =============================================================================

export const MOCK_TEMPLATES: Template[] = [
  {
    id: 'tmpl-001',
    name: 'Microsoft 365 Password Reset',
    description: 'Realistic Microsoft 365 password reset notification with branded styling.',
    type: 'email',
    category: 'Credential Theft Awareness',
    subject: 'Action Required: Your password has expired',
    previewText: 'Your Microsoft 365 password needs to be updated immediately...',
    difficulty: 'easy',
    isDefault: true,
    isPublic: true,
    tags: ['microsoft', 'password-reset', 'credential-harvest'],
    locale: 'en-US',
    version: 3,
    createdAt: '2024-09-15T10:00:00Z',
  },
  {
    id: 'tmpl-002',
    name: 'DocuSign Document Review',
    description: 'Fake DocuSign email requesting document review and signature.',
    type: 'email',
    category: 'Document Scam',
    subject: 'Please review and sign: Q4 Agreement',
    previewText: 'You have a document waiting for your signature...',
    difficulty: 'medium',
    isDefault: true,
    isPublic: true,
    tags: ['docusign', 'document', 'signature-scam'],
    locale: 'en-US',
    version: 2,
    createdAt: '2024-10-01T09:00:00Z',
  },
  {
    id: 'tmpl-003',
    name: 'IT Helpdesk Credential Verify',
    description: 'Landing page mimicking internal IT portal for credential verification.',
    type: 'landing_page',
    category: 'Credential Theft Awareness',
    difficulty: 'hard',
    isDefault: false,
    isPublic: false,
    tags: ['it-portal', 'credential-harvest', 'internal'],
    locale: 'en-US',
    version: 5,
    createdAt: '2024-08-20T14:00:00Z',
  },
  {
    id: 'tmpl-004',
    name: 'MFA Alert - Unusual Sign-In',
    description: 'SMS message alerting about unusual sign-in activity with verification link.',
    type: 'sms',
    category: 'MFA Bypass',
    difficulty: 'medium',
    isDefault: false,
    isPublic: true,
    tags: ['mfa', 'sms', 'bypass'],
    locale: 'en-US',
    version: 2,
    createdAt: '2024-11-10T11:00:00Z',
  },
  {
    id: 'tmpl-005',
    name: 'Office Wi-Fi QR Code',
    description: 'Malicious QR code disguised as office Wi-Fi access point configuration.',
    type: 'qr_code',
    category: 'QR Phishing',
    difficulty: 'hard',
    isDefault: false,
    isPublic: false,
    tags: ['qr-code', 'wifi', 'physical'],
    locale: 'en-US',
    version: 1,
    createdAt: '2025-01-05T16:00:00Z',
  },
  {
    id: 'tmpl-006',
    name: 'CEO Urgent Wire Transfer',
    description: 'BEC email impersonating CEO requesting urgent wire transfer.',
    type: 'email',
    category: 'BEC Simulation',
    subject: 'Urgent: Wire Transfer Required - Time Sensitive',
    previewText: 'I need you to process this payment immediately...',
    difficulty: 'hard',
    isDefault: false,
    isPublic: false,
    tags: ['bec', 'wire-transfer', 'ceo-fraud'],
    locale: 'en-US',
    version: 4,
    createdAt: '2024-07-15T08:00:00Z',
  },
  {
    id: 'tmpl-007',
    name: 'Amazon Package Delivery',
    description: 'Fake Amazon delivery notification with tracking link.',
    type: 'email',
    category: 'Seasonal Scam',
    subject: 'Your Amazon package could not be delivered',
    previewText: 'We attempted to deliver your package but no one was available...',
    difficulty: 'easy',
    isDefault: true,
    isPublic: true,
    tags: ['amazon', 'delivery', 'seasonal'],
    locale: 'en-US',
    version: 2,
    createdAt: '2024-11-20T10:00:00Z',
  },
  {
    id: 'tmpl-008',
    name: 'Shared Cloud Document',
    description: 'Landing page mimicking Google Drive/OneDrive shared document view.',
    type: 'landing_page',
    category: 'Cloud Phishing',
    difficulty: 'medium',
    isDefault: true,
    isPublic: true,
    tags: ['cloud', 'google-drive', 'onedrive', 'sharing'],
    locale: 'en-US',
    version: 3,
    createdAt: '2024-12-01T13:00:00Z',
  },
];

// =============================================================================
// Mock Trend Data (30 days)
// =============================================================================

function generateTrendData(): TrendDataPoint[] {
  const data: TrendDataPoint[] = [];
  const baseDate = new Date('2025-01-15');
  
  // Simple seeded PRNG for deterministic mock data
  let seed = 42;
  function seededRandom(): number {
    seed = (seed * 16807 + 0) % 2147483647;
    return (seed - 1) / 2147483646;
  }

  for (let i = 0; i < 30; i++) {
    const date = new Date(baseDate);
    date.setDate(date.getDate() + i);
    const dateStr = date.toISOString().split('T')[0];

    const dayOfWeek = date.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

    data.push({
      date: dateStr,
      campaigns: isWeekend ? Math.floor(seededRandom() * 2) + 1 : Math.floor(seededRandom() * 4) + 2,
      clicks: isWeekend ? Math.floor(seededRandom() * 8) + 2 : Math.floor(seededRandom() * 25) + 8,
      reports: isWeekend ? Math.floor(seededRandom() * 5) + 1 : Math.floor(seededRandom() * 18) + 5,
      training: isWeekend ? Math.floor(seededRandom() * 10) + 3 : Math.floor(seededRandom() * 30) + 10,
    });
  }

  return data;
}

export const MOCK_TREND_DATA: TrendDataPoint[] = generateTrendData();

// =============================================================================
// Mock Department Risks
// =============================================================================

export const MOCK_DEPARTMENT_RISKS: DepartmentRisk[] = [
  {
    department: 'Engineering',
    riskScore: 18,
    userCount: 95,
    clickRate: 8.2,
    trainingCompletion: 92,
  },
  {
    department: 'Sales',
    riskScore: 76,
    userCount: 120,
    clickRate: 34.5,
    trainingCompletion: 48,
  },
  {
    department: 'Finance',
    riskScore: 42,
    userCount: 45,
    clickRate: 18.7,
    trainingCompletion: 71,
  },
  {
    department: 'Marketing',
    riskScore: 68,
    userCount: 60,
    clickRate: 29.3,
    trainingCompletion: 55,
  },
  {
    department: 'HR',
    riskScore: 38,
    userCount: 25,
    clickRate: 15.1,
    trainingCompletion: 78,
  },
  {
    department: 'Executive',
    riskScore: 32,
    userCount: 15,
    clickRate: 12.8,
    trainingCompletion: 85,
  },
  {
    department: 'Legal',
    riskScore: 14,
    userCount: 20,
    clickRate: 5.5,
    trainingCompletion: 95,
  },
  {
    department: 'Operations',
    riskScore: 55,
    userCount: 80,
    clickRate: 22.4,
    trainingCompletion: 62,
  },
];

// =============================================================================
// Mock Audit Logs
// =============================================================================

export const MOCK_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'audit-001',
    action: 'campaign.created',
    resource: 'campaign',
    resourceId: 'camp-001',
    description: 'New phishing simulation campaign "Q1 2025 Spear Phishing Exercise" created by David Kim.',
    severity: 'info',
    userName: 'David Kim',
    ipAddress: '10.0.1.45',
    timestamp: '2025-01-15T10:30:00Z',
  },
  {
    id: 'audit-002',
    action: 'campaign.launched',
    resource: 'campaign',
    resourceId: 'camp-002',
    description: 'Campaign "CEO Fraud Awareness Campaign" launched and emails started sending.',
    severity: 'info',
    userName: 'David Kim',
    ipAddress: '10.0.1.45',
    timestamp: '2025-01-10T08:00:00Z',
  },
  {
    id: 'audit-003',
    action: 'user.locked',
    resource: 'user',
    resourceId: 'usr-005',
    description: 'User Emily Thompson account locked after 3 failed phishing simulations in 30 days.',
    severity: 'warning',
    userName: 'System',
    ipAddress: '10.0.0.1',
    timestamp: '2025-02-10T15:30:00Z',
  },
  {
    id: 'audit-004',
    action: 'integration.error',
    resource: 'integration',
    resourceId: 'int-003',
    description: 'Splunk SIEM integration failed to sync - authentication token expired.',
    severity: 'high',
    userName: 'System',
    ipAddress: '10.0.0.1',
    timestamp: '2025-02-13T03:15:00Z',
  },
  {
    id: 'audit-005',
    action: 'compliance.violation',
    resource: 'compliance',
    resourceId: 'comp-004',
    description: 'GDPR Article 32 violation: Data processing agreement not updated for new sub-processor.',
    severity: 'critical',
    userName: 'Anna Kowalski',
    ipAddress: '10.0.3.22',
    timestamp: '2025-02-12T11:00:00Z',
  },
  {
    id: 'audit-006',
    action: 'template.imported',
    resource: 'template',
    resourceId: 'tmpl-006',
    description: 'Custom BEC template "CEO Urgent Wire Transfer" imported from community library.',
    severity: 'info',
    userName: 'David Kim',
    ipAddress: '10.0.1.45',
    timestamp: '2024-07-15T08:00:00Z',
  },
  {
    id: 'audit-007',
    action: 'user.suspended',
    resource: 'user',
    resourceId: 'usr-008',
    description: 'User Robert Jackson suspended due to repeated security policy violations.',
    severity: 'warning',
    userName: 'Lisa Nakamura',
    ipAddress: '10.0.2.18',
    timestamp: '2025-02-07T09:45:00Z',
  },
  {
    id: 'audit-008',
    action: 'campaign.paused',
    resource: 'campaign',
    resourceId: 'camp-008',
    description: 'Campaign "Multi-Factor Auth Bypass Simulation" paused - awaiting compliance review.',
    severity: 'warning',
    userName: 'Anna Kowalski',
    ipAddress: '10.0.3.22',
    timestamp: '2025-02-11T16:30:00Z',
  },
  {
    id: 'audit-009',
    action: 'settings.mfa_enforced',
    resource: 'settings',
    description: 'MFA enforcement policy enabled for all users - 7 users without MFA will be required to enroll within 48 hours.',
    severity: 'high',
    userName: 'Michael Brown',
    ipAddress: '10.0.0.5',
    timestamp: '2025-02-14T08:00:00Z',
  },
  {
    id: 'audit-010',
    action: 'report.generated',
    resource: 'report',
    resourceId: 'rpt-002',
    description: 'Q4 2024 Executive Security Report generated and distributed to C-suite.',
    severity: 'info',
    userName: 'Anna Kowalski',
    ipAddress: '10.0.3.22',
    timestamp: '2025-01-15T14:00:00Z',
  },
  {
    id: 'audit-011',
    action: 'ir_scenario.created',
    resource: 'ir_scenario',
    resourceId: 'ir-001',
    description: 'New incident response scenario "Phishing Email Triage Challenge" created and published.',
    severity: 'info',
    userName: 'David Kim',
    ipAddress: '10.0.1.45',
    timestamp: '2025-01-22T10:00:00Z',
  },
  {
    id: 'audit-012',
    action: 'data.export',
    resource: 'campaign',
    resourceId: 'camp-006',
    description: 'Campaign results exported to CSV by compliance admin - contains PII, encrypted at rest.',
    severity: 'warning',
    userName: 'Anna Kowalski',
    ipAddress: '10.0.3.22',
    timestamp: '2024-12-24T09:30:00Z',
  },
];

// =============================================================================
// Mock Compliance Events
// =============================================================================

export const MOCK_COMPLIANCE_EVENTS: ComplianceEvent[] = [
  {
    id: 'comp-001',
    type: 'gdpr',
    category: 'Data Processing',
    status: 'compliant',
    description: 'Annual data processing impact assessment completed and documented.',
    createdAt: '2025-01-10T09:00:00Z',
  },
  {
    id: 'comp-002',
    type: 'soc2',
    category: 'Access Control',
    status: 'compliant',
    description: 'SOC 2 Type II audit completed - all trust service criteria met.',
    createdAt: '2025-01-20T14:00:00Z',
  },
  {
    id: 'comp-003',
    type: 'iso27001',
    category: 'Risk Assessment',
    status: 'warning',
    description: 'Information security risk assessment requires update - 3 new assets not yet evaluated.',
    remediation: 'Complete risk assessment for newly onboarded cloud infrastructure assets.',
    dueDate: '2025-03-01',
    createdAt: '2025-02-01T10:00:00Z',
  },
  {
    id: 'comp-004',
    type: 'gdpr',
    category: 'Data Processing Agreement',
    status: 'violation',
    description: 'DPA not updated for new sub-processor engaged in Q4 2024 - Article 28 non-compliance.',
    remediation: 'Update data processing agreement with new sub-processor details and notify affected data subjects.',
    dueDate: '2025-02-28',
    createdAt: '2025-02-12T11:00:00Z',
  },
  {
    id: 'comp-005',
    type: 'hipaa',
    category: 'PHI Access Controls',
    status: 'remediation_required',
    description: 'PHI access logging gap identified - 12 workstations not capturing access events.',
    remediation: 'Deploy access logging agents to all identified workstations and verify event forwarding.',
    dueDate: '2025-03-15',
    createdAt: '2025-01-28T15:00:00Z',
  },
  {
    id: 'comp-006',
    type: 'pci_dss',
    category: 'Network Security',
    status: 'compliant',
    description: 'Quarterly vulnerability scan completed - no critical or high-severity findings.',
    createdAt: '2025-02-05T12:00:00Z',
  },
  {
    id: 'comp-007',
    type: 'soc2',
    category: 'Change Management',
    status: 'warning',
    description: 'Change management process gap - 5 emergency changes not documented in Q4.',
    remediation: 'Implement post-incident change documentation workflow and train operations team.',
    dueDate: '2025-03-10',
    createdAt: '2025-02-08T09:30:00Z',
  },
  {
    id: 'comp-008',
    type: 'iso27001',
    category: 'Incident Management',
    status: 'compliant',
    description: 'Incident response procedures tested and validated - average response time within SLA.',
    createdAt: '2025-02-10T16:00:00Z',
  },
];

// =============================================================================
// Mock Integrations
// =============================================================================

export const MOCK_INTEGRATIONS: Integration[] = [
  {
    id: 'int-001',
    type: 'okta',
    name: 'Okta SSO',
    status: 'active',
    lastSyncAt: '2025-02-14T10:00:00Z',
    createdAt: '2024-06-01T09:00:00Z',
  },
  {
    id: 'int-002',
    type: 'sentinel',
    name: 'Microsoft Sentinel',
    status: 'active',
    lastSyncAt: '2025-02-14T09:55:00Z',
    createdAt: '2024-07-15T11:00:00Z',
  },
  {
    id: 'int-003',
    type: 'splunk',
    name: 'Splunk Enterprise SIEM',
    status: 'error',
    lastSyncAt: '2025-02-13T03:15:00Z',
    lastError: 'Authentication token expired. Please re-configure API credentials.',
    createdAt: '2024-05-20T14:00:00Z',
  },
  {
    id: 'int-004',
    type: 'slack',
    name: 'Slack Notifications',
    status: 'active',
    lastSyncAt: '2025-02-14T10:02:00Z',
    createdAt: '2024-08-10T10:00:00Z',
  },
  {
    id: 'int-005',
    type: 'azure_ad',
    name: 'Azure Active Directory',
    status: 'active',
    lastSyncAt: '2025-02-14T08:00:00Z',
    createdAt: '2024-04-01T08:00:00Z',
  },
  {
    id: 'int-006',
    type: 'elastic',
    name: 'Elastic SIEM',
    status: 'inactive',
    lastSyncAt: '2025-01-15T12:00:00Z',
    createdAt: '2024-09-05T16:00:00Z',
  },
];

// =============================================================================
// Mock Reports
// =============================================================================

export const MOCK_REPORTS: Report[] = [
  {
    id: 'rpt-001',
    title: 'Q4 2024 Campaign Summary',
    type: 'campaign_summary',
    format: 'pdf',
    status: 'ready',
    period: 'Q4 2024',
    createdAt: '2025-01-10T14:00:00Z',
  },
  {
    id: 'rpt-002',
    title: 'Q4 2024 Executive Security Overview',
    type: 'executive',
    format: 'pdf',
    status: 'ready',
    period: 'Q4 2024',
    createdAt: '2025-01-15T14:00:00Z',
  },
  {
    id: 'rpt-003',
    title: 'February 2025 Risk Assessment',
    type: 'risk_assessment',
    format: 'pdf',
    status: 'generating',
    period: 'Feb 2025',
    createdAt: '2025-02-14T10:00:00Z',
  },
  {
    id: 'rpt-004',
    title: 'GDPR Compliance Status - Q1 2025',
    type: 'compliance',
    format: 'pdf',
    status: 'ready',
    period: 'Q1 2025',
    createdAt: '2025-02-01T09:00:00Z',
  },
  {
    id: 'rpt-005',
    title: 'Sales Department Risk Analysis',
    type: 'department',
    format: 'csv',
    status: 'ready',
    period: 'Jan 2025',
    createdAt: '2025-02-05T11:30:00Z',
  },
  {
    id: 'rpt-006',
    title: 'Annual Security Metrics Export',
    type: 'campaign_summary',
    format: 'json',
    status: 'failed',
    period: '2024',
    createdAt: '2025-01-30T16:00:00Z',
  },
];

// =============================================================================
// Mock IR Scenarios
// =============================================================================

export const MOCK_IR_SCENARIOS: IRScenario[] = [
  {
    id: 'ir-001',
    title: 'Phishing Email Triage Challenge',
    description: 'Analyze a set of suspicious emails, identify phishing indicators, and determine the appropriate response actions.',
    type: 'suspicious_email',
    difficulty: 'beginner',
    duration: 30,
    objectives: [
      'Identify at least 4 out of 5 phishing emails',
      'Correctly categorize email threat type',
      'Draft an incident report for confirmed phishing',
      'Escalate appropriately based on severity',
    ],
    isPublished: true,
    completionRate: 72,
    createdAt: '2025-01-22T10:00:00Z',
  },
  {
    id: 'ir-002',
    title: 'IOC Extraction & Threat Intelligence',
    description: 'Extract indicators of compromise from a simulated phishing email and cross-reference with threat intelligence feeds.',
    type: 'ioc_extraction',
    difficulty: 'intermediate',
    duration: 45,
    objectives: [
      'Extract all malicious URLs and domains',
      'Identify sender IP reputation',
      'Locate embedded attachment hashes',
      'Cross-reference IOCs with known threat actors',
      'Produce a threat intelligence brief',
    ],
    isPublished: true,
    completionRate: 45,
    createdAt: '2025-01-28T09:00:00Z',
  },
  {
    id: 'ir-003',
    title: 'Email Header Forensic Analysis',
    description: 'Perform deep forensic analysis of email headers to trace origin, detect spoofing, and identify relay paths.',
    type: 'header_analysis',
    difficulty: 'advanced',
    duration: 60,
    objectives: [
      'Trace email origin through Received headers',
      'Identify SPF/DKIM/DMARC failures',
      'Detect email header manipulation',
      'Map the relay path and identify anomalies',
      'Write a forensic analysis report',
    ],
    isPublished: true,
    completionRate: 28,
    createdAt: '2025-02-03T11:00:00Z',
  },
  {
    id: 'ir-004',
    title: 'Malware Sandbox Investigation',
    description: 'Safely analyze a suspicious email attachment in a sandboxed environment and document behavioral indicators.',
    type: 'sandbox_exercise',
    difficulty: 'advanced',
    duration: 75,
    objectives: [
      'Set up isolated sandbox environment',
      'Execute the suspicious attachment safely',
      'Monitor network connections and DNS queries',
      'Document file system modifications',
      'Identify malware family and capabilities',
    ],
    isPublished: true,
    completionRate: 18,
    createdAt: '2025-02-08T14:00:00Z',
  },
  {
    id: 'ir-005',
    title: 'SOC Triage Simulation',
    description: 'Simulate a SOC analyst shift handling multiple incoming security alerts, prioritizing and triaging incidents.',
    type: 'soc_triage',
    difficulty: 'intermediate',
    duration: 50,
    objectives: [
      'Triage 10 incoming alerts within time limit',
      'Correctly prioritize critical incidents',
      'Assign appropriate severity levels',
      'Initiate response procedures for confirmed incidents',
      'Document triage decisions and rationale',
    ],
    isPublished: true,
    completionRate: 52,
    createdAt: '2025-02-10T08:00:00Z',
  },
  {
    id: 'ir-006',
    title: 'Ransomware Response Drill',
    description: 'Execute the incident response plan for a simulated ransomware attack originating from a phishing email.',
    type: 'suspicious_email',
    difficulty: 'advanced',
    duration: 90,
    objectives: [
      'Identify the initial infection vector',
      'Execute containment procedures',
      'Coordinate with IR team members',
      'Manage stakeholder communications',
      'Complete the recovery checklist',
    ],
    isPublished: false,
    createdAt: '2025-02-13T16:00:00Z',
  },
];

// =============================================================================
// Mock Notifications
// =============================================================================

export const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: 'notif-001',
    title: 'Critical: Splunk Integration Error',
    message: 'The Splunk Enterprise SIEM integration has encountered an authentication error. Event forwarding has been suspended. Please re-configure API credentials immediately.',
    type: 'security_alert',
    category: 'integration',
    isRead: false,
    createdAt: '2025-02-13T03:15:00Z',
  },
  {
    id: 'notif-002',
    title: 'Campaign "MFA Bypass Simulation" Paused',
    message: 'Campaign camp-008 has been paused by Anna Kowalski pending compliance review. 72 of 150 emails have been sent.',
    type: 'warning',
    category: 'campaign',
    isRead: false,
    createdAt: '2025-02-11T16:30:00Z',
  },
  {
    id: 'notif-003',
    title: 'User Account Locked: Emily Thompson',
    message: 'User Emily Thompson (Marketing) has been automatically locked after 3 failed phishing simulations within 30 days. Manual review recommended.',
    type: 'error',
    category: 'user',
    isRead: false,
    createdAt: '2025-02-10T15:30:00Z',
  },
  {
    id: 'notif-004',
    title: 'GDPR Compliance Violation Detected',
    message: 'A GDPR Article 28 violation has been identified: Data processing agreement not updated for new sub-processor. Remediation required by Feb 28.',
    type: 'security_alert',
    category: 'compliance',
    isRead: false,
    createdAt: '2025-02-12T11:00:00Z',
  },
  {
    id: 'notif-005',
    title: 'Q1 Phishing Campaign: 52 Clicks Detected',
    message: 'Campaign "Q1 2025 Spear Phishing Exercise" has recorded 52 click events out of 421 delivered emails (12.4% click rate). View detailed metrics.',
    type: 'info',
    category: 'campaign',
    isRead: true,
    createdAt: '2025-02-09T14:00:00Z',
  },
  {
    id: 'notif-006',
    title: 'Training Module Published',
    message: 'New training module "Ransomware Awareness & Prevention" has been published and assigned to 490 users.',
    type: 'success',
    category: 'training',
    isRead: true,
    createdAt: '2025-01-20T11:00:00Z',
  },
  {
    id: 'notif-007',
    title: 'MFA Enforcement Policy Activated',
    message: 'MFA enforcement policy has been enabled for all users. 7 users without MFA will be required to enroll within 48 hours.',
    type: 'warning',
    category: 'policy',
    isRead: true,
    createdAt: '2025-02-14T08:00:00Z',
  },
  {
    id: 'notif-008',
    title: 'Report Generation Complete',
    message: 'The "GDPR Compliance Status - Q1 2025" report has been generated and is ready for download.',
    type: 'success',
    category: 'report',
    isRead: false,
    createdAt: '2025-02-01T09:15:00Z',
  },
];

// =============================================================================
// Platform Configuration
// =============================================================================

export const PLATFORM_NAME = 'Don Phisher';
export const PLATFORM_TAGLINE = 'Enterprise Security Awareness & Ethical Phishing Simulation';
export const PLATFORM_ORG = 'Cysec Don';
export const PLATFORM_VERSION = '2.1.0';

export const RISK_THRESHOLDS = {
  critical: { min: 80, max: 100 },
  high: { min: 60, max: 79 },
  medium: { min: 30, max: 59 },
  low: { min: 0, max: 29 },
} as const;

export const CAMPAIGN_METRICS_CONFIG = {
  clickRateWarning: 15,
  clickRateCritical: 25,
  reportRateGood: 30,
  trainingCompletionTarget: 80,
  repeatOffenderThreshold: 3,
} as const;

export const DEFAULT_PAGE_SIZE = 10;
export const MAX_EXPORT_ROWS = 50000;
