import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyAuth } from '@/lib/auth';

/**
 * GET /api/integrations
 * List integrations with optional filtering by type, status, orgId.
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

    const [integrations, total] = await Promise.all([
      db.integration.findMany({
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
      db.integration.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: integrations,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('[INTEGRATIONS_GET]', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch integrations' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/integrations
 * Create a new integration with validation.
 * Required fields: type, name, config, organizationId
 */
export async function POST(request: NextRequest) {
  const authResult = await verifyAuth(request);
  if (authResult instanceof NextResponse) return authResult;

  try {
    const body = await request.json();
    const { type, name, config, organizationId, status } = body;

    // Validate required fields
    if (!type || typeof type !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Integration type is required' },
        { status: 400 }
      );
    }
    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: 'Integration name is required' },
        { status: 400 }
      );
    }
    if (!config || typeof config !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Integration config (JSON string) is required' },
        { status: 400 }
      );
    }
    if (!organizationId || typeof organizationId !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Organization ID is required' },
        { status: 400 }
      );
    }

    // Validate integration type
    const validTypes = [
      'splunk', 'elastic', 'sentinel', 'qradar', 'syslog',
      'ldap', 'okta', 'azure_ad', 'slack', 'teams',
    ];
    if (!validTypes.includes(type)) {
      return NextResponse.json(
        { success: false, error: `Invalid integration type. Must be one of: ${validTypes.join(', ')}` },
        { status: 400 }
      );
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

    // Validate config is valid JSON
    try {
      JSON.parse(config);
    } catch {
      return NextResponse.json(
        { success: false, error: 'Config must be a valid JSON string' },
        { status: 400 }
      );
    }

    const integration = await db.integration.create({
      data: {
        type,
        name: name.trim(),
        config,
        status: status || 'inactive',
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
        action: 'integration.create',
        resource: 'integration',
        resourceId: integration.id,
        description: `Integration "${integration.name}" (${integration.type}) created`,
        newValues: JSON.stringify({ type: integration.type, name: integration.name, status: integration.status }),
        severity: 'info',
        organizationId,
      },
    });

    return NextResponse.json(
      { success: true, data: integration, message: 'Integration created successfully' },
      { status: 201 }
    );
  } catch (error) {
    console.error('[INTEGRATIONS_POST]', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create integration' },
      { status: 500 }
    );
  }
}
