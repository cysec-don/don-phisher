import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyAuth } from '@/lib/auth';

/**
 * GET /api/campaigns
 * List all campaigns with optional filtering by status, type, orgId.
 * Supports pagination via `page` and `limit` query parameters.
 */
export async function GET(request: NextRequest) {
  const authResult = await verifyAuth(request);
  if (authResult instanceof NextResponse) return authResult;
  const auth = authResult;

  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const type = searchParams.get('type');
    const orgId = searchParams.get('orgId');
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '20', 10)));
    const skip = (page - 1) * limit;

    // Build filter conditions — exclude soft-deleted records
    const where: Record<string, unknown> = {
      deletedAt: null,
    };

    if (status) {
      where.status = status;
    }
    if (type) {
      where.type = type;
    }
    if (orgId) {
      where.organizationId = orgId;
    }

    const [campaigns, total] = await Promise.all([
      db.campaign.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          organization: {
            select: { id: true, name: true, slug: true },
          },
          template: {
            select: { id: true, name: true, type: true },
          },
          _count: {
            select: { targets: true },
          },
        },
      }),
      db.campaign.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: campaigns,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('[CAMPAIGNS_GET]', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch campaigns' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/campaigns
 * Create a new campaign with validation.
 * Required fields: name, type, organizationId
 */
export async function POST(request: NextRequest) {
  const authResult = await verifyAuth(request);
  if (authResult instanceof NextResponse) return authResult;
  const auth = authResult;

  try {
    const body = await request.json();
    const { name, type, organizationId, description, priority, category,
            scheduledStart, scheduledEnd, timezone, recurrence,
            domainRestrictions, internalOnly, approvalRequired,
            config, templateId, landingPageId } = body;

    // Validate required fields
    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: 'Campaign name is required' },
        { status: 400 }
      );
    }
    if (!type || typeof type !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Campaign type is required' },
        { status: 400 }
      );
    }
    if (!organizationId || typeof organizationId !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Organization ID is required' },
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

    // Validate campaign type
    const validTypes = ['phishing_sim', 'awareness_training', 'incident_response', 'sms_sim', 'qr_sim'];
    if (!validTypes.includes(type)) {
      return NextResponse.json(
        { success: false, error: `Invalid campaign type. Must be one of: ${validTypes.join(', ')}` },
        { status: 400 }
      );
    }

    // Validate priority if provided
    if (priority) {
      const validPriorities = ['low', 'medium', 'high', 'critical'];
      if (!validPriorities.includes(priority)) {
        return NextResponse.json(
          { success: false, error: `Invalid priority. Must be one of: ${validPriorities.join(', ')}` },
          { status: 400 }
        );
      }
    }

    if (scheduledStart && scheduledEnd && new Date(scheduledEnd) <= new Date(scheduledStart)) {
      return NextResponse.json(
        { success: false, error: 'Campaign end date must be after start date' },
        { status: 400 }
      );
    }

    const campaign = await db.campaign.create({
      data: {
        name: name.trim(),
        description: description || null,
        type,
        priority: priority || 'medium',
        category: category || null,
        scheduledStart: scheduledStart ? new Date(scheduledStart) : null,
        scheduledEnd: scheduledEnd ? new Date(scheduledEnd) : null,
        timezone: timezone || 'UTC',
        recurrence: recurrence || null,
        domainRestrictions: domainRestrictions || null,
        internalOnly: internalOnly ?? true,
        approvalRequired: approvalRequired ?? true,
        config: config || null,
        templateId: templateId || null,
        landingPageId: landingPageId || null,
        organizationId,
        status: 'draft',
      },
      include: {
        organization: {
          select: { id: true, name: true, slug: true },
        },
        template: {
          select: { id: true, name: true, type: true },
        },
      },
    });

    // Create audit log entry
    await db.auditLog.create({
      data: {
        action: 'campaign.create',
        resource: 'campaign',
        resourceId: campaign.id,
        description: `Campaign "${campaign.name}" created`,
        newValues: JSON.stringify(campaign),
        severity: 'info',
        organizationId,
      },
    });

    return NextResponse.json(
      { success: true, data: campaign, message: 'Campaign created successfully' },
      { status: 201 }
    );
  } catch (error) {
    console.error('[CAMPAIGNS_POST]', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create campaign' },
      { status: 500 }
    );
  }
}
