import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyAuth } from '@/lib/auth';

/**
 * GET /api/audit-logs
 * List audit logs with filtering by action, resource, severity, userId, orgId.
 * Supports pagination and date range filtering.
 */
export async function GET(request: NextRequest) {
  const authResult = await verifyAuth(request);
  if (authResult instanceof NextResponse) return authResult;

  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');
    const resource = searchParams.get('resource');
    const severity = searchParams.get('severity');
    const userId = searchParams.get('userId');
    const organizationId = searchParams.get('orgId');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '50', 10)));
    const skip = (page - 1) * limit;

    // Build filter conditions
    const where: Record<string, unknown> = {};

    if (action) {
      where.action = action;
    }
    if (resource) {
      where.resource = resource;
    }
    if (severity) {
      where.severity = severity;
    }
    if (userId) {
      where.userId = userId;
    }
    if (organizationId) {
      where.organizationId = organizationId;
    }

    // Date range filtering
    if (startDate || endDate) {
      const timestampFilter: Record<string, Date> = {};
      if (startDate) {
        timestampFilter.gte = new Date(startDate);
      }
      if (endDate) {
        timestampFilter.lte = new Date(endDate);
      }
      where.timestamp = timestampFilter;
    }

    const [logs, total] = await Promise.all([
      db.auditLog.findMany({
        where,
        skip,
        take: limit,
        orderBy: { timestamp: 'desc' },
        include: {
          user: {
            select: { id: true, email: true, name: true },
          },
          organization: {
            select: { id: true, name: true, slug: true },
          },
        },
      }),
      db.auditLog.count({ where }),
    ]);

    // Get available action types for filtering UI
    const actionTypes = await db.auditLog.groupBy({
      by: ['action'],
      _count: { action: true },
      orderBy: { _count: { action: 'desc' } },
    });

    // Get available resource types for filtering UI
    const resourceTypes = await db.auditLog.groupBy({
      by: ['resource'],
      _count: { resource: true },
      orderBy: { _count: { resource: 'desc' } },
    });

    return NextResponse.json({
      success: true,
      data: logs,
      filters: {
        actionTypes: actionTypes.map(a => ({ action: a.action, count: a._count.action })),
        resourceTypes: resourceTypes.map(r => ({ resource: r.resource, count: r._count.resource })),
      },
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('[AUDIT_LOGS_GET]', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch audit logs' },
      { status: 500 }
    );
  }
}
