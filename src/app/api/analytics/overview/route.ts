import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyAuth } from '@/lib/auth';

/**
 * GET /api/analytics/overview
 * Return computed analytics overview data aggregated from campaigns and users.
 * Provides key metrics: campaign stats, user risk distribution, training progress, etc.
 */
export async function GET(request: NextRequest) {
  const authResult = await verifyAuth(request);
  if (authResult instanceof NextResponse) return authResult;

  try {
    const { searchParams } = new URL(request.url);
    const orgId = searchParams.get('orgId');

    // Build base filter for organization if provided
    const orgFilter = orgId ? { organizationId: orgId } : {};

    // ---- Campaign Metrics ----
    const [
      totalCampaigns,
      activeCampaigns,
      completedCampaigns,
      draftCampaigns,
      campaignTypeDistribution,
    ] = await Promise.all([
      // Total campaigns (non-deleted)
      db.campaign.count({
        where: { deletedAt: null, ...orgFilter },
      }),
      // Active/running campaigns
      db.campaign.count({
        where: { deletedAt: null, status: 'running', ...orgFilter },
      }),
      // Completed campaigns
      db.campaign.count({
        where: { deletedAt: null, status: 'completed', ...orgFilter },
      }),
      // Draft campaigns
      db.campaign.count({
        where: { deletedAt: null, status: 'draft', ...orgFilter },
      }),
      // Campaign type distribution
      db.campaign.groupBy({
        by: ['type'],
        where: { deletedAt: null, ...orgFilter },
        _count: { type: true },
      }),
    ]);

    // ---- Aggregate Campaign Performance ----
    const campaignMetrics = await db.campaign.aggregate({
      where: { deletedAt: null, status: 'completed', ...orgFilter },
      _sum: {
        totalTargets: true,
        emailsSent: true,
        emailsDelivered: true,
        opensCount: true,
        clicksCount: true,
        reportsCount: true,
        trainingCompleted: true,
      },
    });

    // Calculate overall rates from completed campaigns
    const totalDelivered = campaignMetrics._sum.emailsDelivered || 0;
    const totalOpens = campaignMetrics._sum.opensCount || 0;
    const totalClicks = campaignMetrics._sum.clicksCount || 0;
    const totalReports = campaignMetrics._sum.reportsCount || 0;
    const totalTrainingDone = campaignMetrics._sum.trainingCompleted || 0;

    const openRate = totalDelivered > 0 ? (totalOpens / totalDelivered) * 100 : 0;
    const clickRate = totalDelivered > 0 ? (totalClicks / totalDelivered) * 100 : 0;
    const reportRate = totalDelivered > 0 ? (totalReports / totalDelivered) * 100 : 0;

    // ---- User Metrics ----
    const userOrgFilter = orgId ? { organizationId: orgId } : {};

    const [
      totalUsers,
      activeUsers,
      usersByTrainingLevel,
      usersByRiskScore,
    ] = await Promise.all([
      db.user.count({
        where: { deletedAt: null, ...userOrgFilter },
      }),
      db.user.count({
        where: { deletedAt: null, status: 'active', ...userOrgFilter },
      }),
      // Users by training level
      db.user.groupBy({
        by: ['trainingLevel'],
        where: { deletedAt: null, ...userOrgFilter },
        _count: { trainingLevel: true },
      }),
      // Risk score distribution — bucket users into risk tiers
      db.user.findMany({
        where: { deletedAt: null, ...userOrgFilter },
        select: { riskScore: true },
      }),
    ]);

    // Bucket risk scores into tiers
    const riskDistribution = {
      low: usersByRiskScore.filter(u => u.riskScore >= 0 && u.riskScore < 30).length,
      medium: usersByRiskScore.filter(u => u.riskScore >= 30 && u.riskScore < 60).length,
      high: usersByRiskScore.filter(u => u.riskScore >= 60 && u.riskScore < 80).length,
      critical: usersByRiskScore.filter(u => u.riskScore >= 80).length,
    };

    // ---- Training Metrics ----
    const [
      totalModules,
      publishedModules,
      quizPassRate,
    ] = await Promise.all([
      db.trainingModule.count({
        where: { deletedAt: null },
      }),
      db.trainingModule.count({
        where: { deletedAt: null, isPublished: true },
      }),
      // Quiz pass/fail ratio
      db.quizResult.groupBy({
        by: ['passed'],
        _count: { passed: true },
      }),
    ]);

    const totalQuizzes = quizPassRate.reduce((sum, q) => sum + q._count.passed, 0);
    const passedQuizzes = quizPassRate
      .filter(q => q.passed)
      .reduce((sum, q) => sum + q._count.passed, 0);
    const overallPassRate = totalQuizzes > 0 ? (passedQuizzes / totalQuizzes) * 100 : 0;

    // ---- Recent Activity (last 30 days) ----
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentEvents = await db.awarenessEvent.groupBy({
      by: ['eventType'],
      where: {
        timestamp: { gte: thirtyDaysAgo },
        ...(orgId ? { campaign: { organizationId: orgId } } : {}),
      },
      _count: { eventType: true },
      orderBy: { _count: { eventType: 'desc' } },
    });

    // ---- Compliance Overview ----
    const complianceOverview = await db.complianceEvent.groupBy({
      by: ['status'],
      where: orgId ? { organizationId: orgId } : {},
      _count: { status: true },
    });

    // ---- Department Risk Breakdown ----
    const departmentRisk = await db.user.findMany({
      where: { deletedAt: null, department: { not: null }, ...userOrgFilter },
      select: { department: true, riskScore: true },
    });

    const deptRiskMap: Record<string, { count: number; totalRisk: number }> = {};
    for (const user of departmentRisk) {
      const dept = user.department!;
      if (!deptRiskMap[dept]) {
        deptRiskMap[dept] = { count: 0, totalRisk: 0 };
      }
      deptRiskMap[dept].count += 1;
      deptRiskMap[dept].totalRisk += user.riskScore;
    }

    const departmentRiskBreakdown = Object.entries(deptRiskMap).map(
      ([department, data]) => ({
        department,
        userCount: data.count,
        averageRiskScore: Math.round((data.totalRisk / data.count) * 100) / 100,
      })
    ).sort((a, b) => b.averageRiskScore - a.averageRiskScore);

    return NextResponse.json({
      success: true,
      data: {
        campaigns: {
          total: totalCampaigns,
          active: activeCampaigns,
          completed: completedCampaigns,
          draft: draftCampaigns,
          typeDistribution: campaignTypeDistribution.map(c => ({
            type: c.type,
            count: c._count.type,
          })),
        },
        performance: {
          totalTargets: campaignMetrics._sum.totalTargets || 0,
          emailsSent: campaignMetrics._sum.emailsSent || 0,
          emailsDelivered: totalDelivered,
          opens: totalOpens,
          clicks: totalClicks,
          reports: totalReports,
          trainingCompleted: totalTrainingDone,
          openRate: Math.round(openRate * 100) / 100,
          clickRate: Math.round(clickRate * 100) / 100,
          reportRate: Math.round(reportRate * 100) / 100,
        },
        users: {
          total: totalUsers,
          active: activeUsers,
          trainingLevelDistribution: usersByTrainingLevel.map(u => ({
            level: u.trainingLevel,
            count: u._count.trainingLevel,
          })),
          riskDistribution,
        },
        training: {
          totalModules,
          publishedModules,
          quizPassRate: Math.round(overallPassRate * 100) / 100,
          totalQuizAttempts: totalQuizzes,
        },
        recentActivity: recentEvents.map(e => ({
          eventType: e.eventType,
          count: e._count.eventType,
        })),
        compliance: complianceOverview.map(c => ({
          status: c.status,
          count: c._count.status,
        })),
        departmentRiskBreakdown,
      },
    });
  } catch (error) {
    console.error('[ANALYTICS_OVERVIEW_GET]', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch analytics overview' },
      { status: 500 }
    );
  }
}
