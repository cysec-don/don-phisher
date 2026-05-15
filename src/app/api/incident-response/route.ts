import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyAuth } from '@/lib/auth';

/**
 * GET /api/incident-response
 * List incident response scenarios (stored as campaigns with type='incident_response').
 * Supports filtering by status, priority, orgId.
 * Supports pagination via `page` and `limit` query parameters.
 */
export async function GET(request: NextRequest) {
  const authResult = await verifyAuth(request);
  if (authResult instanceof NextResponse) return authResult;

  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const priority = searchParams.get('priority');
    const orgId = searchParams.get('orgId');
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '20', 10)));
    const skip = (page - 1) * limit;

    // Build filter — only incident_response type campaigns, not soft-deleted
    const where: Record<string, unknown> = {
      type: 'incident_response',
      deletedAt: null,
    };

    if (status) {
      where.status = status;
    }
    if (priority) {
      where.priority = priority;
    }
    if (orgId) {
      where.organizationId = orgId;
    }

    const [scenarios, total] = await Promise.all([
      db.campaign.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          organization: {
            select: { id: true, name: true, slug: true },
          },
          _count: {
            select: { targets: true, awarenessEvents: true },
          },
        },
      }),
      db.campaign.count({ where }),
    ]);

    // Enrich scenarios with IR-specific data from config
    const enrichedScenarios = scenarios.map(scenario => {
      let irConfig: Record<string, unknown> = {};
      if (scenario.config) {
        try {
          irConfig = JSON.parse(scenario.config);
        } catch {
          // Config is not valid JSON — leave empty
        }
      }

      return {
        ...scenario,
        irConfig,
        scenarioType: (irConfig as Record<string, unknown>).scenarioType || 'generic',
        estimatedTimeMinutes: (irConfig as Record<string, unknown>).estimatedTimeMinutes || 30,
        participants: (irConfig as Record<string, unknown>).participants || [],
        objectives: (irConfig as Record<string, unknown>).objectives || [],
      };
    });

    return NextResponse.json({
      success: true,
      data: enrichedScenarios,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('[INCIDENT_RESPONSE_GET]', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch incident response scenarios' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/incident-response
 * Create a new incident response scenario (stored as campaign type='incident_response').
 * Required fields: name, organizationId
 * Optional IR-specific fields: scenarioType, estimatedTimeMinutes, participants, objectives
 */
export async function POST(request: NextRequest) {
  const authResult = await verifyAuth(request);
  if (authResult instanceof NextResponse) return authResult;

  try {
    const body = await request.json();
    const {
      name, description, organizationId, priority,
      scenarioType, estimatedTimeMinutes, participants, objectives,
      scheduledStart, scheduledEnd,
    } = body;

    // Validate required fields
    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: 'Scenario name is required' },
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

    // Build IR config JSON
    const irConfig = JSON.stringify({
      scenarioType: scenarioType || 'generic',
      estimatedTimeMinutes: estimatedTimeMinutes || 30,
      participants: participants || [],
      objectives: objectives || [],
    });

    const scenario = await db.campaign.create({
      data: {
        name: name.trim(),
        description: description?.trim() || null,
        type: 'incident_response',
        status: 'draft',
        priority: priority || 'medium',
        config: irConfig,
        scheduledStart: scheduledStart ? new Date(scheduledStart) : null,
        scheduledEnd: scheduledEnd ? new Date(scheduledEnd) : null,
        organizationId,
        approvalRequired: false,
        internalOnly: true,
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
        action: 'incident_response.create',
        resource: 'campaign',
        resourceId: scenario.id,
        description: `Incident response scenario "${scenario.name}" created`,
        newValues: JSON.stringify(scenario),
        severity: 'info',
        organizationId,
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          ...scenario,
          irConfig: {
            scenarioType: scenarioType || 'generic',
            estimatedTimeMinutes: estimatedTimeMinutes || 30,
            participants: participants || [],
            objectives: objectives || [],
          },
        },
        message: 'Incident response scenario created successfully',
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('[INCIDENT_RESPONSE_POST]', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create incident response scenario' },
      { status: 500 }
    );
  }
}
