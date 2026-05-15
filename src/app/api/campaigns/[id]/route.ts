import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyAuth } from '@/lib/auth';

interface RouteContext {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/campaigns/[id]
 * Get a single campaign by ID with its targets and related data.
 */
export async function GET(
  request: NextRequest,
  context: RouteContext
) {
  const authResult = await verifyAuth(request);
  if (authResult instanceof NextResponse) return authResult;

  try {
    const { id } = await context.params;

    const campaign = await db.campaign.findFirst({
      where: { id, deletedAt: null },
      include: {
        organization: {
          select: { id: true, name: true, slug: true },
        },
        template: {
          select: { id: true, name: true, type: true, category: true },
        },
        targets: {
          orderBy: { createdAt: 'desc' },
        },
        awarenessEvents: {
          take: 50,
          orderBy: { timestamp: 'desc' },
        },
      },
    });

    if (!campaign) {
      return NextResponse.json(
        { success: false, error: 'Campaign not found' },
        { status: 404 }
      );
    }

    // Compute derived metrics
    const totalTargets = campaign.targets.length;
    const metrics = {
      totalTargets,
      sent: campaign.targets.filter(t => t.status !== 'pending').length,
      delivered: campaign.targets.filter(t => ['delivered', 'opened', 'clicked', 'reported', 'training_completed'].includes(t.status)).length,
      opened: campaign.targets.filter(t => ['opened', 'clicked', 'reported', 'training_completed'].includes(t.status)).length,
      clicked: campaign.targets.filter(t => ['clicked'].includes(t.status)).length,
      reported: campaign.targets.filter(t => t.status === 'reported').length,
      trainingCompleted: campaign.targets.filter(t => t.status === 'training_completed').length,
      bounced: campaign.targets.filter(t => t.status === 'bounced').length,
    };

    // Calculate rates
    const openRate = metrics.delivered > 0 ? (metrics.opened / metrics.delivered) * 100 : 0;
    const clickRate = metrics.delivered > 0 ? (metrics.clicked / metrics.delivered) * 100 : 0;
    const reportRate = metrics.delivered > 0 ? (metrics.reported / metrics.delivered) * 100 : 0;

    return NextResponse.json({
      success: true,
      data: {
        ...campaign,
        computedMetrics: {
          ...metrics,
          openRate: Math.round(openRate * 100) / 100,
          clickRate: Math.round(clickRate * 100) / 100,
          reportRate: Math.round(reportRate * 100) / 100,
        },
      },
    });
  } catch (error) {
    console.error('[CAMPAIGN_GET_BY_ID]', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch campaign' },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/campaigns/[id]
 * Update a campaign — supports status changes, editing fields, and approval workflow.
 */
export async function PUT(
  request: NextRequest,
  context: RouteContext
) {
  const authResult = await verifyAuth(request);
  if (authResult instanceof NextResponse) return authResult;

  try {
    const { id } = await context.params;
    const body = await request.json();

    // Verify campaign exists and is not soft-deleted
    const existing = await db.campaign.findFirst({
      where: { id, deletedAt: null },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'Campaign not found' },
        { status: 404 }
      );
    }

    // Validate status transition if status is being changed
    if (body.status) {
      const validStatuses = ['draft', 'pending_approval', 'approved', 'scheduled', 'running', 'paused', 'completed', 'cancelled'];
      if (!validStatuses.includes(body.status)) {
        return NextResponse.json(
          { success: false, error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` },
          { status: 400 }
        );
      }

      // Enforce status transition rules
      const transitionRules: Record<string, string[]> = {
        draft: ['pending_approval', 'scheduled', 'cancelled'],
        pending_approval: ['approved', 'draft', 'cancelled'],
        approved: ['scheduled', 'running', 'cancelled'],
        scheduled: ['running', 'cancelled'],
        running: ['paused', 'completed', 'cancelled'],
        paused: ['running', 'cancelled'],
        completed: [],
        cancelled: ['draft'],
      };

      const allowedTransitions = transitionRules[existing.status] || [];
      if (!allowedTransitions.includes(body.status) && existing.status !== body.status) {
        return NextResponse.json(
          { success: false, error: `Cannot transition campaign from "${existing.status}" to "${body.status}"` },
          { status: 400 }
        );
      }
    }

    // Build update data — only include fields that are provided
    const updateData: Record<string, unknown> = {};
    const allowedFields = [
      'name', 'description', 'type', 'priority', 'category',
      'scheduledStart', 'scheduledEnd', 'timezone', 'recurrence',
      'domainRestrictions', 'internalOnly', 'approvalRequired',
      'config', 'templateId', 'landingPageId', 'status',
    ];

    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        if ((field === 'scheduledStart' || field === 'scheduledEnd') && body[field]) {
          updateData[field] = new Date(body[field]);
        } else {
          updateData[field] = body[field];
        }
      }
    }

    if (updateData.scheduledEnd && updateData.scheduledStart && 
    updateData.scheduledEnd <= updateData.scheduledStart) {
      return NextResponse.json(
        { success: false, error: 'Campaign end date must be after start date' },
        { status: 400 }
      );
    }

    // Handle approval workflow
    if (body.status === 'approved') {
      updateData.approvedAt = new Date();
      if (body.approvedBy) {
        updateData.approvedBy = body.approvedBy;
      }
    }

    const campaign = await db.campaign.update({
      where: { id },
      data: updateData,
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
        action: 'campaign.update',
        resource: 'campaign',
        resourceId: id,
        description: `Campaign "${campaign.name}" updated`,
        oldValues: JSON.stringify(existing),
        newValues: JSON.stringify(updateData),
        severity: 'info',
        organizationId: campaign.organizationId,
      },
    });

    return NextResponse.json({
      success: true,
      data: campaign,
      message: 'Campaign updated successfully',
    });
  } catch (error) {
    console.error('[CAMPAIGN_PUT_BY_ID]', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update campaign' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/campaigns/[id]
 * Soft delete a campaign by setting deletedAt timestamp.
 */
export async function DELETE(
  request: NextRequest,
  context: RouteContext
) {
  const authResult = await verifyAuth(request);
  if (authResult instanceof NextResponse) return authResult;

  try {
    const { id } = await context.params;

    const existing = await db.campaign.findFirst({
      where: { id, deletedAt: null },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'Campaign not found' },
        { status: 404 }
      );
    }

    // Soft delete by setting deletedAt
    const campaign = await db.campaign.update({
      where: { id },
      data: { deletedAt: new Date() },
    });

    // Create audit log entry
    await db.auditLog.create({
      data: {
        action: 'campaign.delete',
        resource: 'campaign',
        resourceId: id,
        description: `Campaign "${existing.name}" soft-deleted`,
        oldValues: JSON.stringify(existing),
        severity: 'warning',
        organizationId: existing.organizationId,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Campaign deleted successfully',
    });
  } catch (error) {
    console.error('[CAMPAIGN_DELETE_BY_ID]', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete campaign' },
      { status: 500 }
    );
  }
}
