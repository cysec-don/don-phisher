<p align="center">
  <img src="public/logo.svg" alt="Don Phisher Logo" width="80" height="80" />
</p>

<h1 align="center">Don Phisher</h1>

<p align="center">
  <strong>Enterprise Security Awareness & Ethical Phishing Simulation Platform</strong>
</p>

<p align="center">
  <em>by <a href="https://github.com/cysec-don">Cysec Don</a></em>
</p>

<p align="center">
  <a href="#features">Features</a> •
  <a href="#tech-stack">Tech Stack</a> •
  <a href="#installation">Installation</a> •
  <a href="#usage-scenarios">Usage Scenarios</a> •
  <a href="#api-reference">API Reference</a> •
  <a href="#architecture">Architecture</a> •
  <a href="#ethical-safeguards">Ethical Safeguards</a> •
  <a href="#deployment">Deployment</a>
</p>

---

## About

**Don Phisher** is an enterprise-grade security awareness training and ethical phishing simulation platform designed to help organizations measure, improve, and maintain their human security posture. Built with a dark cybersecurity-themed UI featuring emerald accents, the platform provides security teams with the tools they need to run realistic phishing simulations, deliver targeted training, track compliance, and generate actionable intelligence — all within a strict ethical framework.

> **Important**: Don Phisher is built with ethical safeguards at its core. It does **not** harvest credentials, intercept authentication tokens, or collect session data. Every simulation is designed to educate, not exploit.

---

## Features

### Core Capabilities

- **Phishing Simulation Engine** — Launch realistic email, SMS, and QR code phishing campaigns against your organization to test employee awareness. Supports spear phishing, BEC (Business Email Compromise), credential harvest awareness, MFA bypass, and cloud phishing simulations.
- **Campaign Management** — Full lifecycle management with 8 status states (draft → pending_approval → approved → scheduled → running → paused → completed → cancelled), approval workflows, scheduling, recurrence, and domain restrictions.
- **Security Awareness Training** — Built-in training modules across 5 categories: Phishing Awareness, Social Engineering, Password Security, Data Protection, and Incident Response. Supports video, interactive, quiz, reading, and simulation content types.
- **Incident Response Training** — Hands-on IR scenarios including Suspicious Email Analysis, IOC Extraction, Email Header Analysis, Sandbox Exercises, and SOC Triage Simulations with beginner-to-advanced difficulty levels.
- **Democratized AI Engine** — Choose from 21 AI providers (OpenAI, Anthropic, Google Gemini, Mistral, Cohere, Hugging Face, Azure OpenAI, AWS Bedrock, Groq, Together AI, Anyscale, DeepSeek, Perplexity, AI21, Fireworks, Replicate, Ollama, LM Studio, LocalAI, vLLM, and Z AI). Run multiple LLMs simultaneously with parallel multi-model execution. Assign different providers to different use-cases (phishing analysis, risk scoring, compliance, content generation, etc.). For maximum privacy, use local providers like Ollama, LM Studio, LocalAI, or vLLM — all data stays on your machine with zero cloud transmission. Cloud providers are available for organizations that prefer managed services.

### Analytics & Reporting

- **Real-time Dashboard** — Security operations dashboard with live KPIs, trend analysis (30-day area charts), department risk breakdowns, campaign performance donut charts, radial security posture metrics, and at-risk user rankings.
- **Department Risk Analysis** — Compare risk scores, click rates, and training completion across all departments with heatmap visualization.
- **Report Generation** — Create campaign summaries, compliance reports, risk assessments, executive overviews, and department reports in PDF, CSV, or JSON formats.
- **Trend Tracking** — Monitor campaign activity, click rates, report rates, and training completion over time with interactive Recharts visualizations.

### Compliance & Governance

- **Multi-Framework Compliance** — Track compliance status across GDPR, SOC 2, ISO 27001, HIPAA, and PCI DSS with categorized events, severity levels, and remediation tracking.
- **Audit Logging** — Comprehensive audit trail with severity classification (info, warning, high, critical), IP address tracking, user attribution, and before/after value logging for all system actions.
- **RBAC** — Role-Based Access Control with system-defined roles (admin, security_admin, campaign_manager, compliance_admin, etc.) and granular permission checks.
- **Multi-Tenancy** — Full multi-tenant architecture with row-level organization isolation, per-organization branding, settings, API keys, and webhooks.

### Integrations & Automation

- **SIEM Connectors** — Native integrations with Splunk, Elastic SIEM, Microsoft Sentinel, IBM QRadar, and Syslog for real-time event forwarding and correlation.
- **Identity Providers** — SSO integration with Okta, Azure Active Directory, and LDAP for user provisioning and authentication.
- **Notification Channels** — Slack and Microsoft Teams webhook integrations for real-time security alerts and campaign notifications.
- **API & Webhooks** — RESTful API with API key management, webhook event subscriptions, and integration health monitoring.
- **Democratized Multi-LLM AI** — 21 AI provider integrations with parallel multi-model execution, use-case routing, and provider-agnostic safety layers. Includes both cloud (OpenAI, Anthropic, Gemini, etc.) and local/self-hosted (Ollama, LM Studio, LocalAI, vLLM) options.

### Security Features

- **MFA Support** — Multi-factor authentication enrollment and enforcement policies with configurable grace periods.
- **Account Lockout** — Automatic account locking after configurable failed simulation thresholds.
- **Domain Restrictions** — Restrict campaigns to internal-only or specific domain targets.
- **Approval Workflows** — Require managerial approval before campaigns go live.
- **Ethical Safeguards** — No credential harvesting, no token interception, no session collection. All simulations are strictly educational.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Framework** | Next.js 16 (App Router) with React 19 |
| **Language** | TypeScript 5 |
| **Styling** | Tailwind CSS 4 with custom dark cybersecurity theme |
| **UI Components** | shadcn/ui (50+ Radix UI primitives) |
| **State Management** | Zustand 5 |
| **Data Fetching** | TanStack React Query 5 |
| **Charts** | Recharts 2.15 (Area, Bar, Pie, Radial charts) |
| **Database** | SQLite (via Prisma ORM) — configurable to PostgreSQL |
| **ORM** | Prisma 6 with 19 data models |
| **Authentication** | JWT + Session-based with MFA support |
| **Forms** | React Hook Form 7 + Zod validation |
| **Animations** | Framer Motion 12 |
| **Date Handling** | date-fns 4 |
| **Icons** | Lucide React |
| **AI** | 21 providers (OpenAI, Anthropic, Ollama, LM Studio, etc.) |
| **Runtime** | Bun (package manager & runtime) |
| **Reverse Proxy** | Caddy (production) |

---

## Installation

### Prerequisites

- **Node.js** >= 18.17 or **Bun** >= 1.0 (recommended)
- **Git** >= 2.30
- A modern web browser (Chrome, Firefox, Safari, Edge)

> **Note**: The project uses SQLite by default, so no external database server is required for local development. For production, you can configure PostgreSQL by updating the Prisma datasource.

### Quick Start

```bash
# 1. Clone the repository
git clone https://github.com/cysec-don/don-phisher.git
cd don-phisher

# 2. Install dependencies (using Bun — recommended)
bun install

# OR using npm
npm install

# 3. Set up environment variables
cp .env.example .env
# Edit .env with your configuration (see Environment Variables below)

# 4. Generate Prisma client and push database schema
bun run db:generate
bun run db:push

# 5. Start the development server
bun run dev

# 6. Open your browser
# Navigate to http://localhost:3000
```

### Environment Variables

Create a `.env` file in the project root with the following variables:

```env
# Database — SQLite (default for development)
DATABASE_URL="file:./db/custom.db"

# Database — PostgreSQL (for production)
# DATABASE_URL="postgresql://user:password@localhost:5432/donphisher?schema=public"

# Authentication
JWT_SECRET="your-super-secret-jwt-key-change-in-production"
NEXTAUTH_SECRET="your-nextauth-secret-change-in-production"
NEXTAUTH_URL="http://localhost:3000"

# Optional: AI Provider API Keys (configure only the providers you use)
# The platform supports 21 AI providers. Configure only the ones you need.
# Cloud Providers:
# OPENAI_API_KEY="sk-..."
# ANTHROPIC_API_KEY="sk-ant-..."
# GOOGLE_GEMINI_API_KEY="AIza..."
# MISTRAL_API_KEY="your-mistral-api-key"
# COHERE_API_KEY="your-cohere-api-key"
# HUGGINGFACE_API_KEY="hf_..."
# AZURE_OPENAI_API_KEY="your-azure-api-key"
# GROQ_API_KEY="gsk_..."
# DEEPSEEK_API_KEY="your-deepseek-api-key"
# PERPLEXITY_API_KEY="pplx-..."

# Local / Self-Hosted Providers (no API keys needed):
# OLLAMA_ENDPOINT="http://localhost:11434"
# LM_STUDIO_ENDPOINT="http://localhost:1234/v1"
# LOCALAI_ENDPOINT="http://localhost:8080/v1"
# VLLM_ENDPOINT="http://localhost:8000/v1"

# Z AI (built-in, works out of the box — no configuration needed)

# Optional: Email Service (for sending phishing simulations)
# SMTP_HOST="smtp.example.com"
# SMTP_PORT="587"
# SMTP_USER="your-smtp-user"
# SMTP_PASS="your-smtp-password"

# Optional: SSO Integration
# OKTA_DOMAIN="your-okta-domain"
# OKTA_CLIENT_ID="your-okta-client-id"
# OKTA_CLIENT_SECRET="your-okta-client-secret"
# AZURE_AD_CLIENT_ID="your-azure-ad-client-id"
# AZURE_AD_CLIENT_SECRET="your-azure-ad-client-secret"
# AZURE_AD_TENANT_ID="your-azure-ad-tenant-id"
```

### Database Setup

The project ships with SQLite for zero-configuration local development. For production deployments:

#### SQLite (Development)

```bash
# Generate Prisma client
bun run db:generate

# Push schema to database (creates tables automatically)
bun run db:push
```

#### PostgreSQL (Production)

1. Update `prisma/schema.prisma` to use PostgreSQL:

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

2. Set the `DATABASE_URL` environment variable to your PostgreSQL connection string.

3. Run migrations:

```bash
bun run db:migrate
```

### Building for Production

```bash
# Build the application
bun run build

# Start the production server
bun run start
```

The production build creates a standalone output in `.next/standalone/` with static assets copied automatically, optimized for containerized deployments.

---

## Usage Scenarios

### Scenario 1: Quarterly Phishing Awareness Campaign

**Goal**: Test all employees' ability to identify phishing emails before the quarterly security review.

**Steps**:

1. **Navigate to Campaigns** — Click "Campaigns" in the sidebar.
2. **Create New Campaign** — Click the "New Campaign" button. Select "Phishing Simulation" as the type.
3. **Choose a Template** — Select from the template library (e.g., "Microsoft 365 Password Reset", "Amazon Package Delivery", or a custom template).
4. **Configure Targeting** — Set domain restrictions to `internal-only`, select target departments or all users.
5. **Set Schedule** — Choose start/end dates and optionally set quarterly recurrence.
6. **Submit for Approval** — With `approvalRequired: true`, the campaign enters "Pending Approval" status. A security admin must approve before sending begins.
7. **Monitor in Real-time** — Track opens, clicks, reports, and training completions on the dashboard's live campaign monitor.
8. **Review Results** — After completion, generate a Campaign Summary report for the quarterly review.

**Expected Outcome**: Organization-wide click rate benchmark, identification of high-risk departments and users, and automatic training assignment for users who clicked.

---

### Scenario 2: Onboarding New Hires with Security Training

**Goal**: Ensure all new employees complete mandatory security awareness training within their first 30 days.

**Steps**:

1. **Navigate to Training** — Click "Training" in the sidebar.
2. **Review Required Modules** — Filter by "Required" to see mandatory courses: Phishing Recognition Essentials, Password Security & MFA, GDPR Data Handling, Ransomware Awareness, and Security Reporting Protocol.
3. **Create Assignment Campaign** — Create an "Awareness Training" campaign targeting new hires. Set a 30-day completion deadline.
4. **Track Progress** — Monitor completion rates per module in the Training dashboard. The progress bar shows percentage completion for each module.
5. **Follow Up** — Use the Users page to identify employees with low training completion and send reminder notifications.

**Expected Outcome**: 100% compliance with mandatory security training requirements, documented in audit logs for compliance reporting.

---

### Scenario 3: BEC (Business Email Compromise) Simulation for Finance Team

**Goal**: Test whether the finance team can identify CEO fraud / wire transfer scam emails.

**Steps**:

1. **Navigate to Templates** — Review the "CEO Urgent Wire Transfer" BEC template (difficulty: hard).
2. **Create Targeted Campaign** — Create a new Phishing Simulation with the BEC template. Target only the Finance and Executive departments.
3. **Set Priority to Critical** — Mark the campaign as critical priority to ensure it appears prominently in the dashboard.
4. **Launch and Monitor** — Watch real-time results. Finance employees who click the malicious link are immediately redirected to an educational landing page.
5. **Analyze Results** — After the campaign completes, review the department risk analysis to see Finance's click rate vs. the company average.
6. **Assign Remedial Training** — Automatically assign "Advanced Social Engineering Defense" training to employees who fell for the simulation.

**Expected Outcome**: Measurable improvement in finance team's ability to identify BEC attacks, with documented evidence for SOC 2 and ISO 27001 auditors.

---

### Scenario 4: Compliance Audit Preparation

**Goal**: Prepare evidence for an upcoming GDPR and SOC 2 audit.

**Steps**:

1. **Navigate to Compliance** — Review the compliance dashboard showing status across all frameworks.
2. **Check GDPR Status** — Review all GDPR compliance events. Address any "violation" or "remediation_required" items before the audit.
3. **Export Audit Logs** — Use the Audit Logs tab to filter by relevant actions and export as CSV for auditors.
4. **Generate Compliance Report** — Go to Reports, select "Compliance Report", choose the period and frameworks, and generate a PDF.
5. **Verify Training Records** — Ensure all employees with access to PII have completed the "GDPR Data Handling for Employees" training module.
6. **SIEM Integration Check** — Verify that your Splunk/Elastic/Sentinel integration is active and forwarding events (check Integrations page for sync status).

**Expected Outcome**: Complete audit trail with documented compliance evidence, training completion records, and continuous monitoring through SIEM integration.

---

### Scenario 5: Incident Response Team Training

**Goal**: Train the SOC team on real-world incident response procedures through hands-on scenarios.

**Steps**:

1. **Navigate to Incident Response** — Access the IR training scenarios from the sidebar.
2. **Select Scenario** — Choose from scenarios like "Phishing Email Triage Challenge", "IOC Extraction Exercise", or "SOC Triage Simulation".
3. **Start at Appropriate Level** — Team members start at beginner difficulty and progress to advanced as they complete scenarios.
4. **Track Progress** — Monitor completion rates and scores across the IR team. Compare performance across different scenario types.
5. **Tabletop Exercise** — Create an "Incident Response" campaign type for a full-day tabletop exercise simulating a ransomware attack.

**Expected Outcome**: Improved incident response times, documented team capabilities, and training gap identification for the SOC.

---

### Scenario 6: Risk-Based User Segmentation

**Goal**: Identify and prioritize security interventions for high-risk users.

**Steps**:

1. **Navigate to Users** — Access the user management page with risk scores.
2. **Sort by Risk Score** — Sort users by risk score (descending) to see the most at-risk employees first.
3. **Analyze Risk Factors** — Click on individual users to see their campaign click history, training completion, MFA status, and department.
4. **Create Targeted Campaigns** — Build campaigns specifically targeting high-risk users with appropriate difficulty templates.
5. **Enforce MFA** — Use the Settings page to enforce MFA for users who haven't enrolled. Set a compliance deadline.
6. **Monitor Improvement** — Track risk score changes over time in the Analytics dashboard's trend charts.

**Expected Outcome**: Data-driven security interventions that reduce the organization's overall risk surface, with measurable risk score improvements tracked over time.

---

## API Reference

### Authentication

All API endpoints require authentication via one of:
- `Authorization: Bearer <JWT_TOKEN>` header
- `X-API-Key: <API_KEY>` header
- `session_token` cookie

In development mode, requests are auto-authenticated with `X-Organization-Id` and `X-User-Id` headers.

### Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api` | Health check endpoint |
| **Campaigns** | | |
| `GET` | `/api/campaigns` | List campaigns with filtering & pagination |
| `POST` | `/api/campaigns` | Create a new campaign |
| `GET` | `/api/campaigns/[id]` | Get campaign details |
| `PATCH` | `/api/campaigns/[id]` | Update a campaign |
| `DELETE` | `/api/campaigns/[id]` | Soft-delete a campaign |
| **Training** | | |
| `GET` | `/api/training` | List training modules |
| **Templates** | | |
| `GET` | `/api/templates` | List email/landing page/SMS/QR templates |
| **Users** | | |
| `GET` | `/api/users` | List users with filtering |
| `PATCH` | `/api/users/[id]` | Update user details |
| **Analytics** | | |
| `GET` | `/api/analytics/overview` | Get organization analytics overview |
| **Compliance** | | |
| `GET` | `/api/compliance` | List compliance events |
| **Audit Logs** | | |
| `GET` | `/api/audit-logs` | List audit log entries |
| **Notifications** | | |
| `GET` | `/api/notifications` | List user notifications |
| **Reports** | | |
| `GET` | `/api/reports` | List generated reports |
| **Integrations** | | |
| `GET` | `/api/integrations` | List configured integrations |
| **AI Engine** | | |
| `GET` | `/api/ai/recommendations` | Get AI-powered recommendations |
| `POST` | `/api/ai/recommendations` | Request AI analysis (multi-LLM) |
| `GET` | `/api/ai/providers` | List configured & available AI providers |
| `POST` | `/api/ai/providers` | Configure a new AI provider |
| **Incident Response** | | |
| `GET` | `/api/incident-response` | List IR scenarios |

### Example API Calls

```bash
# List active campaigns (with authentication)
curl -X GET http://localhost:3000/api/campaigns?status=running \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "X-Organization-Id: your-org-id"

# Create a new phishing campaign
curl -X POST http://localhost:3000/api/campaigns \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Q2 2025 Phishing Test",
    "type": "phishing_sim",
    "organizationId": "your-org-id",
    "priority": "high",
    "scheduledStart": "2025-04-01T09:00:00Z",
    "scheduledEnd": "2025-04-14T18:00:00Z",
    "internalOnly": true,
    "approvalRequired": true
  }'

# Get analytics overview
curl -X GET http://localhost:3000/api/analytics/overview \
  -H "X-API-Key: YOUR_API_KEY"
```

### Query Parameters

**Campaigns** (`GET /api/campaigns`):
- `status` — Filter by campaign status (draft, running, completed, etc.)
- `type` — Filter by campaign type (phishing_sim, awareness_training, etc.)
- `orgId` — Filter by organization ID
- `page` — Page number (default: 1)
- `limit` — Results per page (default: 20, max: 100)

---

## Architecture

### Project Structure

```
don-phisher/
├── prisma/
│   └── schema.prisma          # 18 data models (Prisma ORM)
├── src/
│   ├── app/
│   │   ├── layout.tsx          # Root layout with ThemeProvider + QueryClient
│   │   ├── page.tsx            # Main SPA page with ErrorBoundary
│   │   ├── globals.css         # Global styles + CSS variables
│   │   └── api/                # REST API routes
│   │       ├── route.ts                    # Health check
│   │       ├── campaigns/
│   │       │   ├── route.ts                # GET, POST /api/campaigns
│   │       │   └── [id]/route.ts           # GET, PUT, DELETE /api/campaigns/:id
│   │       ├── training/route.ts           # GET, POST /api/training
│   │       ├── templates/route.ts          # GET, POST /api/templates
│   │       ├── users/
│   │       │   ├── route.ts                # GET, POST /api/users
│   │       │   └── [id]/route.ts           # GET, PUT, DELETE /api/users/:id
│   │       ├── analytics/overview/route.ts # GET /api/analytics/overview
│   │       ├── compliance/route.ts         # GET /api/compliance
│   │       ├── audit-logs/route.ts         # GET /api/audit-logs
│   │       ├── notifications/route.ts      # GET, PUT /api/notifications
│   │       ├── reports/route.ts            # GET, POST /api/reports
│   │       ├── integrations/route.ts       # GET, POST /api/integrations
│   │       ├── ai/
│   │       │   ├── recommendations/route.ts # GET, POST /api/ai/recommendations
│   │       │   └── providers/route.ts        # GET, POST /api/ai/providers
│   │       └── incident-response/route.ts  # GET, POST /api/incident-response
│   ├── components/
│   │   ├── layout/             # Layout components
│   │   │   ├── app-sidebar.tsx         # Navigation sidebar
│   │   │   ├── app-header.tsx          # Top header bar
│   │   │   └── notification-panel.tsx  # Notification drawer
│   │   ├── pages/              # Page-level components
│   │   │   ├── dashboard-page.tsx      # Security operations dashboard
│   │   │   ├── campaigns-page.tsx      # Campaign management
│   │   │   ├── training-page.tsx       # Training modules
│   │   │   ├── analytics-page.tsx      # Analytics & trends
│   │   │   ├── users-page.tsx          # User management
│   │   │   ├── templates-page.tsx      # Template library
│   │   │   ├── ai-engine-page.tsx      # Democratized AI engine (21 providers)
│   │   │   ├── compliance-page.tsx     # Compliance tracking
│   │   │   ├── integrations-page.tsx   # SIEM/identity connectors
│   │   │   ├── reports-page.tsx        # Report generation
│   │   │   ├── incident-response-page.tsx # IR training
│   │   │   └── settings-page.tsx       # Organization settings
│   │   ├── providers/          # Context providers
│   │   │   └── query-provider.tsx      # React Query provider
│   │   └── ui/                 # 50+ shadcn/ui components
│   ├── hooks/                  # Custom React hooks
│   │   ├── use-mobile.ts       # Mobile breakpoint detection
│   │   └── use-toast.ts        # Toast notification hook
│   └── lib/                    # Core libraries
│       ├── auth.ts             # Authentication & RBAC middleware
│       ├── ai-service.ts       # Multi-LLM adapter layer & provider routing
│       ├── ai-providers.ts     # 21 AI provider metadata registry
│       ├── constants.ts        # Mock data, status mappings, navigation
│       ├── db.ts               # Prisma client singleton
│       ├── store.ts            # Zustand global state store
│       ├── types.ts            # TypeScript type definitions
│       └── utils.ts            # Utility functions (formatting, risk, etc.)
├── public/                     # Static assets
├── db/                         # SQLite database files
├── Caddyfile                   # Caddy reverse proxy config
├── next.config.ts              # Next.js configuration
├── tailwind.config.ts          # Tailwind CSS configuration
├── tsconfig.json               # TypeScript configuration
└── package.json                # Dependencies & scripts
```

### Database Schema

The Prisma schema defines **19 models** organized into 7 domains:

**Core Auth & User Management**:
- `Organization` — Multi-tenant root entity with branding, settings, plan tiers
- `User` — User accounts with risk scores, MFA status, training levels
- `Role` / `UserRole` — RBAC with system-defined and custom roles
- `Session` — JWT session management with device tracking
- `Permission` — Granular resource-action permission definitions

**Campaign System**:
- `Campaign` — Full lifecycle with scheduling, safety restrictions, and denormalized metrics
- `CampaignTarget` — Per-target tracking (sent → delivered → opened → clicked → reported → trained)

**Template Engine**:
- `Template` — Email, landing page, SMS, and QR code templates with versioning, tags, and locale support

**Training System**:
- `TrainingModule` — Categorized training content with difficulty levels and points
- `QuizResult` — Per-user quiz scores, attempts, and completion tracking

**Awareness & Tracking**:
- `AwarenessEvent` — Timeline of all user interactions (email_opened, link_clicked, reported, etc.)
- `Notification` — In-app notification system with categories and read tracking

**Audit & Compliance**:
- `AuditLog` — Immutable audit trail with severity levels and change tracking
- `ComplianceEvent` — GDPR, SOC 2, ISO 27001, HIPAA, PCI DSS status tracking with remediation

**Integrations**:
- `Integration` — SIEM, IdP, and notification channel configurations
- `ApiKey` — API key management with prefix identification and permissions
- `Webhook` — Event-driven webhook subscriptions with failure tracking

**AI Provider System**:
- `AIProvider` — Configured AI provider instances with 21 provider types, use-case routing, parallel execution flags, health checks, and token tracking

**Reporting**:
- `Report` — Generated reports with format, status, and period tracking

### Data Flow

```
User Browser
    │
    ├─→ Next.js App Router (SSR/CSR)
    │       │
    │       ├─→ Page Components (React 19)
    │       │       │
    │       │       ├─→ Zustand Store (client state)
    │       │       └─→ React Query (server state)
    │       │
    │       └─→ API Routes (REST)
    │               │
    │               ├─→ Auth Middleware (verifyAuth)
    │               ├─→ AI Service (multi-LLM routing)
    │               │       └─→ Provider Adapters (OpenAI, Anthropic, Gemini, Ollama, etc.)
    │               ├─→ Prisma ORM
    │               │       └─→ SQLite / PostgreSQL
    │               └─→ Audit Logging
    │
    └─→ Caddy (production reverse proxy)
```

---

## Ethical Safeguards

Don Phisher is designed with strict ethical boundaries. The platform enforces the following safeguards:

### What Don Phisher Does NOT Do

| Prohibited Action | Implementation |
|-------------------|---------------|
| **No credential harvesting** | Landing pages never collect or transmit passwords. Simulated login forms display educational content only. |
| **No token interception** | The platform does not intercept, store, or relay authentication tokens (OAuth, SAML, session cookies). |
| **No session collection** | No session data is captured from target users. Tracking is limited to open/click/report events only. |
| **No malware delivery** | No malicious payloads, exploits, or malware are delivered through any simulation channel. |
| **No external targeting** | Campaigns default to `internalOnly: true`. External targeting requires explicit approval and domain restrictions. |

### Enforced Safety Controls

- **Approval Workflows** — Campaigns require managerial approval before launch (`approvalRequired: true` by default).
- **Domain Restrictions** — Restrict simulations to specific corporate domains only.
- **Audit Trail** — Every action is logged with user attribution, IP address, and timestamp.
- **Compliance-First Design** — All campaign types are categorized for compliance mapping (GDPR, SOC 2, etc.).
- **Educational Landing Pages** — Every phishing simulation redirects to an educational page explaining the attack vector.

---

## Deployment

### Docker (Recommended)

```dockerfile
# Dockerfile (to be created)
FROM oven/bun:1 AS base
WORKDIR /app

# Install dependencies
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

# Copy source
COPY . .

# Generate Prisma client & build
RUN bun run db:generate
RUN bun run build

# Expose port
EXPOSE 3000

# Start production server
CMD ["bun", "run", "start"]
```

### Caddy Reverse Proxy

The included `Caddyfile` configures Caddy to:
1. Listen on port 81
2. Reverse proxy to the Next.js server on port 3000
3. Forward proper headers (Host, X-Forwarded-For, X-Real-IP)
4. Support dynamic port transformation via `?XTransformPort=` query parameter

### Production Checklist

- [ ] Change `DATABASE_URL` to PostgreSQL connection string
- [ ] Set strong `JWT_SECRET` and `NEXTAUTH_SECRET`
- [ ] Configure `NEXTAUTH_URL` to your production domain
- [ ] Update `prisma/schema.prisma` datasource to `postgresql`
- [ ] Run `bun run db:migrate` to apply production migrations
- [ ] Enable HTTPS (Caddy handles this automatically with Let's Encrypt)
- [ ] Configure SMTP for email delivery
- [ ] Set up SIEM integration for event forwarding
- [ ] Configure SSO with Okta/Azure AD
- [ ] Review and update RBAC roles for your organization
- [ ] Set `NODE_ENV=production`
- [ ] Configure AI providers for your organization's needs

---

## Available Scripts

| Script | Command | Description |
|--------|---------|-------------|
| `dev` | `bun run dev` | Start development server on port 3000 |
| `build` | `bun run build` | Create production build (standalone output) |
| `start` | `bun run start` | Start production server |
| `lint` | `bun run lint` | Run ESLint checks |
| `db:generate` | `bun run db:generate` | Generate Prisma client |
| `db:push` | `bun run db:push` | Push schema to database (no migrations) |
| `db:migrate` | `bun run db:migrate` | Run Prisma migrations (production-safe) |
| `db:reset` | `bun run db:reset` | Reset database (destroys all data) |

---

## Contributing

We welcome contributions to Don Phisher! Please follow these guidelines:

1. **Fork the repository** and create your feature branch from `main`.
2. **Follow the code style** — TypeScript strict mode, Prettier formatting, ESLint rules.
3. **Write meaningful commit messages** — Use conventional commits format.
4. **Test your changes** — Run `bun run lint` and `bun run build` before submitting.
5. **Respect the ethical framework** — No PRs that add credential harvesting, token interception, or session collection capabilities will be accepted.
6. **Submit a pull request** — Describe your changes, reference any related issues.

---

## License

**Don Phisher License v1.0** — Free for personal use; commercial use requires a license.

| Use Case | License Required | Cost |
|----------|-----------------|------|
| Personal learning & research | None | Free |
| Non-profit education & evaluation | None | Free |
| Hobby & open-source projects | None | Free |
| For-profit company internal use | Commercial License | Contact for pricing |
| SaaS / managed service hosting | Commercial License | Contact for pricing |
| Security consulting services | Commercial License | Contact for pricing |
| Government / institutional operational use | Commercial License | Contact for pricing |
| Distribution of derivative works (commercial) | Commercial License | Contact for pricing |

> **Personal Use** is defined as non-commercial use by an individual for learning, research, evaluation, hobby projects, and non-profit educational activities. All other uses require a Commercial License.

See the [LICENSE](LICENSE) file for the full license text. For commercial licensing inquiries, contact: [GitHub](https://github.com/cysec-don).

---

## Author

**Cysec Don**

- GitHub: [https://github.com/cysec-don](https://github.com/cysec-don)

---

<p align="center">
  <strong>Don Phisher</strong> — <em>Educate. Simulate. Protect.</em>
</p>
