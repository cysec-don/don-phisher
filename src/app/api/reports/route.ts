import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyAuth } from '@/lib/auth';

/**
 * GET /api/reports
 * List reports with optional filtering by type, status, orgId.
 * Supports pagination via `page` and `limit` query parameters.
 */
export async function GET(request: NextRequest) {
  const authResult = await verifyAuth(request);
  if (authResult instanceof NextResponse) return authResult;

  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    const status = searchParams.get('status');
    const orgId = searchParams.get('orgId');
    const period = searchParams.get('period');
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '20', 10)));
    const skip = (page - 1) * limit;

    // Build filter conditions
    const where: Record<string, unknown> = {};

    if (type) {
      where.type = type;
    }
    if (status) {
      where.status = status;
    }
    if (orgId) {
      where.organizationId = orgId;
    }
    if (period) {
      where.period = period;
    }

    const [reports, total] = await Promise.all([
      db.report.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          organization: {
            select: { id: true, name: true, slug: true },
          },
        },
      }),
      db.report.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: reports,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('[REPORTS_GET]', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch reports' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/reports
 * Generate a new report (creates a report record).
 * Required fields: title, type, organizationId
 * The report data is computed based on the report type and stored.
 */
export async function POST(request: NextRequest) {
  const authResult = await verifyAuth(request);
  if (authResult instanceof NextResponse) return authResult;

  try {
    const body = await request.json();
    const { title, type, format, organizationId, period } = body;

    // Validate required fields
    if (!title || typeof title !== 'string' || title.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: 'Report title is required' },
        { status: 400 }
      );
    }
    if (!type || typeof type !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Report type is required' },
        { status: 400 }
      );
    }
    if (!organizationId || typeof organizationId !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Organization ID is required' },
        { status: 400 }
      );
    }

    // Validate report type
    const validTypes = ['campaign_summary', 'compliance', 'risk_assessment', 'executive', 'department'];
    if (!validTypes.includes(type)) {
      return NextResponse.json(
        { success: false, error: `Invalid report type. Must be one of: ${validTypes.join(', ')}` },
        { status: 400 }
      );
    }

    // Validate format if provided
    if (format) {
      const validFormats = ['pdf', 'csv', 'json'];
      if (!validFormats.includes(format)) {
        return NextResponse.json(
          { success: false, error: `Invalid format. Must be one of: ${validFormats.join(', ')}` },
          { status: 400 }
        );
      }
    }

    // Verify organization exists
    const org = await db.organization.findUnique({
      where: { id: organizationId },
    });
    if (!org || org.deletedAt) {
      return NextResponse.json(
        { success: false, error: 'Organization not found' },
        { status: 404 }
      );
    }

    // Compute report data based on type
    let reportData: Record<string, unknown> = {};

    if (type === 'campaign_summary') {
      // Aggregate campaign performance data
      const campaigns = await db.campaign.findMany({
        where: { organizationId, deletedAt: null, status: 'completed' },
        select: {
          id: true,
          name: true,
          type: true,
          totalTargets: true,
          emailsSent: true,
          emailsDelivered: true,
          opensCount: true,
          clicksCount: true,
          reportsCount: true,
          trainingCompleted: true,
          createdAt: true,
          scheduledStart: true,
          scheduledEnd: true,
        },
      });

      const totalTargets = campaigns.reduce((sum, c) => sum + c.totalTargets, 0);
      const totalDelivered = campaigns.reduce((sum, c) => sum + c.emailsDelivered, 0);
      const totalOpens = campaigns.reduce((sum, c) => sum + c.opensCount, 0);
      const totalClicks = campaigns.reduce((sum, c) => sum + c.clicksCount, 0);

      reportData = {
        totalCampaigns: campaigns.length,
        totalTargets,
        totalDelivered,
        totalOpens,
        totalClicks,
        openRate: totalDelivered > 0 ? ((totalOpens / totalDelivered) * 100).toFixed(2) : '0',
        clickRate: totalDelivered > 0 ? ((totalClicks / totalDelivered) * 100).toFixed(2) : '0',
        campaigns,
      };
    } else if (type === 'risk_assessment') {
      // Risk assessment data
      const users = await db.user.findMany({
        where: { organizationId, deletedAt: null },
        select: {
          id: true,
          email: true,
          name: true,
          department: true,
          riskScore: true,
          trainingLevel: true,
        },
      });

      const avgRisk = users.length > 0
        ? users.reduce((sum, u) => sum + u.riskScore, 0) / users.length
        : 0;

      reportData = {
        totalUsers: users.length,
        averageRiskScore: Math.round(avgRisk * 100) / 100,
        highRiskUsers: users.filter(u => u.riskScore >= 70).length,
        departmentBreakdown: users.reduce<Record<string, number[]>>((acc, u) => {
          const dept = u.department || 'unassigned';
          if (!acc[dept]) acc[dept] = [];
          acc[dept].push(u.riskScore);
          return acc;
        }, {}),
        users,
      };
    } else if (type === 'compliance') {
      // Compliance report data
      const complianceEvents = await db.complianceEvent.findMany({
        where: { organizationId },
        include: {
          organization: {
            select: { name: true },
          },
        },
      });

      reportData = {
        totalEvents: complianceEvents.length,
        compliant: complianceEvents.filter(e => e.status === 'compliant').length,
        violations: complianceEvents.filter(e => e.status === 'violation').length,
        pendingRemediation: complianceEvents.filter(e => e.status === 'remediation_required').length,
        events: complianceEvents,
      };
    } else if (type === 'executive') {
      // Executive summary — high-level stats
      const [
        campaignCount,
        userCount,
        avgRisk,
        complianceIssues,
      ] = await Promise.all([
        db.campaign.count({
          where: { organizationId, deletedAt: null },
        }),
        db.user.count({
          where: { organizationId, deletedAt: null },
        }),
        db.user.aggregate({
          where: { organizationId, deletedAt: null },
          _avg: { riskScore: true },
        }),
        db.complianceEvent.count({
          where: { organizationId, status: { in: ['violation', 'remediation_required'] } },
        }),
      ]);

      reportData = {
        totalCampaigns: campaignCount,
        totalUsers: userCount,
        averageRiskScore: Math.round((avgRisk._avg.riskScore || 0) * 100) / 100,
        complianceIssues,
      };
    } else if (type === 'department') {
      // Department breakdown
      const users = await db.user.findMany({
        where: { organizationId, deletedAt: null, department: { not: null } },
        select: {
          department: true,
          riskScore: true,
          trainingLevel: true,
          campaignTargets: {
            select: { status: true },
          },
        },
      });

      const deptMap: Record<string, Record<string, unknown>> = {};
      for (const user of users) {
        const dept = user.department!;
        if (!deptMap[dept]) {
          deptMap[dept] = { userCount: 0, totalRisk: 0, clicked: 0, totalTargets: 0 };
        }
        deptMap[dept].userCount = (deptMap[dept].userCount as number) + 1;
        deptMap[dept].totalRisk = (deptMap[dept].totalRisk as number) + user.riskScore;
        deptMap[dept].clicked = (deptMap[dept].clicked as number) +
          user.campaignTargets.filter(t => t.status === 'clicked').length;
        deptMap[dept].totalTargets = (deptMap[dept].totalTargets as number) +
          user.campaignTargets.length;
      }

      reportData = {
        departments: Object.entries(deptMap).map(([dept, data]) => ({
          department: dept,
          userCount: data.userCount,
          averageRiskScore: Math.round(((data.totalRisk as number) / (data.userCount as number)) * 100) / 100,
          clickRate: (data.totalTargets as number) > 0
            ? Math.round((((data.clicked as number) / (data.totalTargets as number)) * 100) * 100) / 100
            : 0,
        })),
      };
    }

    // Create the report record
    const report = await db.report.create({
      data: {
        title: title.trim(),
        type,
        format: format || 'pdf',
        status: 'ready',
        data: JSON.stringify(reportData),
        period: period || null,
        organizationId,
      },
      include: {
        organization: {
          select: { id: true, name: true, slug: true },
        },
      },
    });

    // Create audit log entry
    await db.auditLog.create({
      data: {
        action: 'report.generate',
        resource: 'report',
        resourceId: report.id,
        description: `Report "${report.title}" (${report.type}) generated`,
        newValues: JSON.stringify({ type: report.type, format: report.format, period: report.period }),
        severity: 'info',
        organizationId,
      },
    });

    return NextResponse.json(
      { success: true, data: report, message: 'Report generated successfully' },
      { status: 201 }
    );
  } catch (error) {
    console.error('[REPORTS_POST]', error);
    return NextResponse.json(
      { success: false, error: 'Failed to generate report' },
      { status: 500 }
    );
  }
}
