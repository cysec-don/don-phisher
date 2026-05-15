import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyAuth } from '@/lib/auth';
import { executeMultiModel, getProvidersForUseCase, DON_PHISHER_SYSTEM_PROMPT } from '@/lib/ai-service';
import type { AIProviderConfig } from '@/lib/types';

/**
 * GET /api/ai/recommendations
 * Get AI-generated security recommendations based on current platform data.
 * Analyzes campaigns, user risk scores, and compliance status to provide
 * defensive security awareness recommendations.
 */
export async function GET(request: NextRequest) {
  const authResult = await verifyAuth(request);
  if (authResult instanceof NextResponse) return authResult;

  try {
    const { searchParams } = new URL(request.url);
    const orgId = searchParams.get('orgId');
    const category = searchParams.get('category'); // training, risk, compliance, general

    // Gather current platform state for recommendations context
    const orgFilter = orgId ? { organizationId: orgId } : {};

    const [
      recentCampaigns,
      highRiskUsers,
      complianceIssues,
      trainingGaps,
    ] = await Promise.all([
      // Recent completed campaigns performance
      db.campaign.findMany({
        where: {
          deletedAt: null,
          status: 'completed',
          ...orgFilter,
        },
        take: 10,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          name: true,
          type: true,
          totalTargets: true,
          emailsDelivered: true,
          opensCount: true,
          clicksCount: true,
          reportsCount: true,
          trainingCompleted: true,
        },
      }),
      // High risk users (risk score >= 70)
      db.user.findMany({
        where: {
          deletedAt: null,
          riskScore: { gte: 70 },
          ...orgFilter,
        },
        select: {
          id: true,
          department: true,
          riskScore: true,
          trainingLevel: true,
        },
        take: 20,
      }),
      // Unresolved compliance issues
      db.complianceEvent.findMany({
        where: {
          status: { in: ['violation', 'remediation_required', 'warning'] },
          resolvedAt: null,
          ...(orgId ? { organizationId: orgId } : {}),
        },
        take: 10,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          type: true,
          category: true,
          status: true,
          description: true,
        },
      }),
      // Training gaps — users with low training levels
      db.user.groupBy({
        by: ['trainingLevel'],
        where: { deletedAt: null, ...orgFilter },
        _count: { trainingLevel: true },
      }),
    ]);

    // Calculate key metrics for recommendations
    const avgClickRate = recentCampaigns.length > 0
      ? recentCampaigns.reduce((sum, c) => {
          const rate = c.emailsDelivered > 0 ? (c.clicksCount / c.emailsDelivered) * 100 : 0;
          return sum + rate;
        }, 0) / recentCampaigns.length
      : 0;

    const avgReportRate = recentCampaigns.length > 0
      ? recentCampaigns.reduce((sum, c) => {
          const rate = c.emailsDelivered > 0 ? (c.reportsCount / c.emailsDelivered) * 100 : 0;
          return sum + rate;
        }, 0) / recentCampaigns.length
      : 0;

    // Build rule-based recommendations from platform data
    const recommendations: Array<{
      id: string;
      category: string;
      priority: string;
      title: string;
      description: string;
      actionItems: string[];
      relatedData: Record<string, unknown>;
    }> = [];

    // High click rate recommendation
    if (avgClickRate > 15) {
      recommendations.push({
        id: 'rec-click-rate-high',
        category: 'training',
        priority: 'high',
        title: 'High Phishing Click Rate Detected',
        description: `Average click rate across campaigns is ${avgClickRate.toFixed(1)}%, which is above the 15% threshold. Users need additional phishing awareness training.`,
        actionItems: [
          'Deploy targeted phishing awareness training modules',
          'Increase simulation frequency for high-risk departments',
          'Implement just-in-time training for users who click',
          'Review and update email templates to cover trending tactics',
        ],
        relatedData: {
          avgClickRate: Math.round(avgClickRate * 100) / 100,
          campaignCount: recentCampaigns.length,
        },
      });
    }

    // High risk users recommendation
    if (highRiskUsers.length > 0) {
      const departments = highRiskUsers.reduce<Record<string, number>>((acc, u) => {
        const dept = u.department || 'unassigned';
        acc[dept] = (acc[dept] || 0) + 1;
        return acc;
      }, {});

      recommendations.push({
        id: 'rec-high-risk-users',
        category: 'risk',
        priority: 'critical',
        title: `${highRiskUsers.length} High-Risk Users Identified`,
        description: `${highRiskUsers.length} users have a risk score of 70 or above. These users are most vulnerable to social engineering attacks and need immediate attention.`,
        actionItems: [
          'Assign mandatory advanced training to high-risk users',
          'Enforce MFA for all high-risk accounts',
          'Schedule one-on-one security awareness sessions',
          'Monitor high-risk user activity more closely',
        ],
        relatedData: {
          highRiskUserCount: highRiskUsers.length,
          departmentBreakdown: departments,
        },
      });
    }

    // Low report rate recommendation
    if (avgReportRate < 10 && recentCampaigns.length > 0) {
      recommendations.push({
        id: 'rec-low-report-rate',
        category: 'training',
        priority: 'medium',
        title: 'Low Phishing Report Rate',
        description: `Average report rate is ${avgReportRate.toFixed(1)}%, which is below the recommended 10%. Users may not know how to properly report suspicious emails.`,
        actionItems: [
          'Train users on how to use the "Report Phish" button',
          'Simplify the phishing reporting process',
          'Gamify reporting with leaderboards and rewards',
          'Send regular reminders about reporting procedures',
        ],
        relatedData: {
          avgReportRate: Math.round(avgReportRate * 100) / 100,
        },
      });
    }

    // Compliance issues recommendation
    if (complianceIssues.length > 0) {
      recommendations.push({
        id: 'rec-compliance-issues',
        category: 'compliance',
        priority: 'high',
        title: `${complianceIssues.length} Unresolved Compliance Issues`,
        description: `There are ${complianceIssues.length} unresolved compliance issues that require attention. Failure to remediate may result in regulatory penalties.`,
        actionItems: [
          'Review and prioritize open compliance violations',
          'Assign remediation owners with deadlines',
          'Update policies to prevent recurring violations',
          'Schedule compliance audit within 30 days',
        ],
        relatedData: {
          issueCount: complianceIssues.length,
          issues: complianceIssues.map(i => ({ type: i.type, status: i.status, description: i.description })),
        },
      });
    }

    // Training gap recommendation
    const beginnerCount = trainingGaps.find(g => g.trainingLevel === 'beginner')?._count.trainingLevel || 0;
    if (beginnerCount > 0) {
      recommendations.push({
        id: 'rec-training-gap',
        category: 'training',
        priority: 'medium',
        title: `${beginnerCount} Users at Beginner Training Level`,
        description: `${beginnerCount} users are still at the beginner training level. A structured training progression plan should be implemented.`,
        actionItems: [
          'Create a mandatory training curriculum for beginners',
          'Set quarterly training completion goals',
          'Track and report on training progress',
          'Consider department-specific training tracks',
        ],
        relatedData: {
          trainingDistribution: trainingGaps.map(g => ({
            level: g.trainingLevel,
            count: g._count.trainingLevel,
          })),
        },
      });
    }

    // Filter by category if requested
    const filteredRecommendations = category
      ? recommendations.filter(r => r.category === category)
      : recommendations;

    // Sort by priority
    const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
    filteredRecommendations.sort(
      (a, b) => (priorityOrder[a.priority as keyof typeof priorityOrder] ?? 4) -
                 (priorityOrder[b.priority as keyof typeof priorityOrder] ?? 4)
    );

    return NextResponse.json({
      success: true,
      data: {
        recommendations: filteredRecommendations,
        totalRecommendations: filteredRecommendations.length,
        platformMetrics: {
          avgClickRate: Math.round(avgClickRate * 100) / 100,
          avgReportRate: Math.round(avgReportRate * 100) / 100,
          highRiskUserCount: highRiskUsers.length,
          unresolvedComplianceIssues: complianceIssues.length,
        },
      },
    });
  } catch (error) {
    console.error('[AI_RECOMMENDATIONS_GET]', error);
    return NextResponse.json(
      { success: false, error: 'Failed to generate recommendations' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/ai/recommendations
 * Request new AI-powered analysis using z-ai-web-dev-sdk.
 * Accepts a user prompt and platform context to generate personalized
 * defensive security awareness recommendations.
 * Required fields: prompt, orgId
 */
export async function POST(request: NextRequest) {
  const authResult = await verifyAuth(request);
  if (authResult instanceof NextResponse) return authResult;

  try {
    const body = await request.json();
    const { prompt, orgId, context: userContext } = body;

    // Validate required fields
    if (!prompt || typeof prompt !== 'string' || prompt.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: 'A prompt describing your security question is required' },
        { status: 400 }
      );
    }

    if (!orgId || typeof orgId !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Organization ID is required' },
        { status: 400 }
      );
    }

    // Gather platform context for the AI
    const [
      campaignStats,
      userStats,
      complianceStats,
    ] = await Promise.all([
      db.campaign.aggregate({
        where: { organizationId: orgId, deletedAt: null, status: 'completed' },
        _count: true,
        _sum: {
          totalTargets: true,
          emailsDelivered: true,
          clicksCount: true,
          opensCount: true,
          reportsCount: true,
          trainingCompleted: true,
        },
      }),
      db.user.aggregate({
        where: { organizationId: orgId, deletedAt: null },
        _count: true,
        _avg: { riskScore: true },
      }),
      db.complianceEvent.count({
        where: { organizationId: orgId, status: { in: ['violation', 'remediation_required'] } },
      }),
    ]);

    // Build context string for the AI
    const platformContext = `
Platform Statistics:
- Total completed campaigns: ${campaignStats._count}
- Total targets reached: ${campaignStats._sum.totalTargets || 0}
- Emails delivered: ${campaignStats._sum.emailsDelivered || 0}
- Opens: ${campaignStats._sum.opensCount || 0}
- Clicks: ${campaignStats._sum.clicksCount || 0}
- Reports: ${campaignStats._sum.reportsCount || 0}
- Training completions: ${campaignStats._sum.trainingCompleted || 0}
- Total users: ${userStats._count}
- Average risk score: ${Math.round((userStats._avg.riskScore || 0) * 100) / 100}
- Open compliance issues: ${complianceStats}
${userContext ? `\nAdditional Context:\n${userContext}` : ''}

User Question: ${prompt}
    `.trim();

    // Use the democratized multi-LLM AI service
    // First, look for configured providers assigned to the 'recommendations' use-case
    const configuredProviders = await db.aIProvider.findMany({
      where: {
        organizationId: orgId,
        status: 'active',
        assignedUseCases: { contains: 'recommendations' },
      },
      orderBy: { priority: 'asc' },
    });

    let aiResponse: string;

    if (configuredProviders.length > 0) {
      // Convert DB provider records to AIProviderConfig format
      const providerConfigs: AIProviderConfig[] = configuredProviders.map((p) => ({
        id: p.id,
        providerType: p.providerType as AIProviderConfig['providerType'],
        name: p.name,
        description: p.description ?? undefined,
        status: p.status as AIProviderConfig['status'],
        deployment: p.deployment as AIProviderConfig['deployment'],
        apiKey: p.apiKey ?? undefined,
        apiEndpoint: p.apiEndpoint ?? undefined,
        selectedModelId: p.selectedModelId ?? undefined,
        assignedUseCases: p.assignedUseCases ? JSON.parse(p.assignedUseCases) : [],
        priority: p.priority,
        rateLimit: p.rateLimit,
        currentUsage: 0,
        avgLatencyMs: p.avgLatencyMs,
        tokensUsed: p.tokensUsed,
        parallelEnabled: p.parallelEnabled,
        lastHealthCheck: p.lastHealthCheck?.toISOString(),
        lastError: p.lastError ?? undefined,
        createdAt: p.createdAt.toISOString(),
        updatedAt: p.updatedAt.toISOString(),
        models: [],
      }));

      // Use multi-model execution if multiple providers are available
      const activeProviders = getProvidersForUseCase(providerConfigs, 'recommendations');
      if (activeProviders.length > 0) {
        const result = await executeMultiModel(
          activeProviders,
          platformContext,
          'recommendations',
          DON_PHISHER_SYSTEM_PROMPT,
        );
        aiResponse = result.selectedResponse || 'No recommendation generated';
      } else {
        aiResponse = 'No active AI providers configured for recommendations. Please configure an AI provider in the AI Engine page.';
      }
    } else {
      // Fallback: Use z-ai-web-dev-sdk when no providers are configured
      try {
        const ZAI = (await import('z-ai-web-dev-sdk')).default;
        const zai = await ZAI.create();
        const completion = await zai.chat.completions.create({
          messages: [
            {
              role: 'system',
              content: 'You are a cybersecurity awareness advisor for the Don Phisher platform. You ONLY provide defensive security recommendations. You MUST refuse any requests for offensive phishing techniques, credential theft, MFA bypass, or malicious impersonation. Focus on: awareness training improvements, risk mitigation strategies, compliance recommendations, and user education.',
            },
            {
              role: 'user',
              content: platformContext,
            },
          ],
        });
        aiResponse = completion.choices?.[0]?.message?.content || 'No recommendation generated';
      } catch {
        aiResponse = 'AI service is currently unavailable. Please configure an AI provider in the AI Engine settings to enable AI-powered recommendations.';
      }
    }

    // Store the AI interaction as an audit log for traceability
    await db.auditLog.create({
      data: {
        action: 'ai.recommendation_request',
        resource: 'ai',
        description: `AI recommendation requested for org ${orgId}`,
        newValues: JSON.stringify({
          prompt: prompt.trim(),
          responseLength: aiResponse.length,
        }),
        severity: 'info',
        organizationId: orgId,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        recommendation: aiResponse,
        platformMetrics: {
          campaignCount: campaignStats._count,
          totalUsers: userStats._count,
          avgRiskScore: Math.round((userStats._avg.riskScore || 0) * 100) / 100,
          complianceIssues: complianceStats,
        },
        prompt: prompt.trim(),
      },
      message: 'AI recommendation generated successfully',
    });
  } catch (error) {
    console.error('[AI_RECOMMENDATIONS_POST]', error);
    return NextResponse.json(
      { success: false, error: 'Failed to generate AI recommendation' },
      { status: 500 }
    );
  }
}
