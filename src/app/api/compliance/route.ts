import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyAuth } from '@/lib/auth';

/**
 * GET /api/compliance
 * List compliance events with filtering by type, category, status, orgId.
 * Supports pagination and date range filtering.
 */
export async function GET(request: NextRequest) {
  const authResult = await verifyAuth(request);
  if (authResult instanceof NextResponse) return authResult;

  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    const category = searchParams.get('category');
    const status = searchParams.get('status');
    const orgId = searchParams.get('orgId');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '20', 10)));
    const skip = (page - 1) * limit;

    // Build filter conditions
    const where: Record<string, unknown> = {};

    if (type) {
      where.type = type;
    }
    if (category) {
      where.category = category;
    }
    if (status) {
      where.status = status;
    }
    if (orgId) {
      where.organizationId = orgId;
    }

    // Date range filtering on createdAt
    if (startDate || endDate) {
      const dateFilter: Record<string, Date> = {};
      if (startDate) {
        dateFilter.gte = new Date(startDate);
      }
      if (endDate) {
        dateFilter.lte = new Date(endDate);
      }
      where.createdAt = dateFilter;
    }

    const [events, total] = await Promise.all([
      db.complianceEvent.findMany({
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
      db.complianceEvent.count({ where }),
    ]);

    // Compute compliance summary statistics
    const [
      statusDistribution,
      typeDistribution,
      overdueCount,
    ] = await Promise.all([
      db.complianceEvent.groupBy({
        by: ['status'],
        where: orgId ? { organizationId: orgId } : {},
        _count: { status: true },
      }),
      db.complianceEvent.groupBy({
        by: ['type'],
        where: orgId ? { organizationId: orgId } : {},
        _count: { type: true },
      }),
      // Count overdue remediation items
      db.complianceEvent.count({
        where: {
          status: 'remediation_required',
          dueDate: { lt: new Date() },
          resolvedAt: null,
          ...(orgId ? { organizationId: orgId } : {}),
        },
      }),
    ]);

    return NextResponse.json({
      success: true,
      data: events,
      summary: {
        statusDistribution: statusDistribution.map(s => ({
          status: s.status,
          count: s._count.status,
        })),
        typeDistribution: typeDistribution.map(t => ({
          type: t.type,
          count: t._count.type,
        })),
        overdueRemediations: overdueCount,
      },
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('[COMPLIANCE_GET]', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch compliance events' },
      { status: 500 }
    );
  }
}
