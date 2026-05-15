import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyAuth } from '@/lib/auth';

function sanitizeForAudit(obj: Record<string, unknown>): Record<string, unknown> {
  const { passwordHash, mfaSecret, ...safe } = obj;
  return safe;
}

interface RouteContext {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/users/[id]
 * Get a single user by ID with related data (roles, organization, activity stats).
 */
export async function GET(
  request: NextRequest,
  context: RouteContext
) {
  const authResult = await verifyAuth(request);
  if (authResult instanceof NextResponse) return authResult;
  const auth = authResult;

  try {
    const { id } = await context.params;

    const user = await db.user.findFirst({
      where: { id, deletedAt: null },
      select: {
        id: true,
        email: true,
        name: true,
        avatarUrl: true,
        status: true,
        mfaEnabled: true,
        department: true,
        jobTitle: true,
        riskScore: true,
        trainingLevel: true,
        lastLoginAt: true,
        lastLoginIp: true,
        loginAttempts: true,
        timezone: true,
        locale: true,
        organizationId: true,
        createdAt: true,
        updatedAt: true,
        organization: {
          select: { id: true, name: true, slug: true },
        },
        roles: {
          include: {
            role: {
              select: { id: true, name: true, description: true, permissions: true },
            },
          },
        },
        _count: {
          select: {
            campaignTargets: true,
            quizResults: true,
            awarenessEvents: true,
            notifications: true,
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }

    // Get recent activity stats
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentEvents = await db.awarenessEvent.findMany({
      where: {
        userId: id,
        timestamp: { gte: thirtyDaysAgo },
      },
      orderBy: { timestamp: 'desc' },
      take: 20,
    });

    // Get recent quiz results
    const recentQuizResults = await db.quizResult.findMany({
      where: { userId: id },
      orderBy: { completedAt: 'desc' },
      take: 10,
      include: {
        module: {
          select: { id: true, title: true, category: true },
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        ...user,
        recentEvents,
        recentQuizResults,
      },
    });
  } catch (error) {
    console.error('[USER_GET_BY_ID]', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch user' },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/users/[id]
 * Update a user's profile and settings.
 */
export async function PUT(
  request: NextRequest,
  context: RouteContext
) {
  const authResult = await verifyAuth(request);
  if (authResult instanceof NextResponse) return authResult;
  const auth = authResult;

  try {
    const { id } = await context.params;
    const body = await request.json();

    // Verify user exists and is not soft-deleted
    const existing = await db.user.findFirst({
      where: { id, deletedAt: null },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }

    // Build update data — only include fields that are provided
    const updateData: Record<string, unknown> = {};
    const allowedFields = [
      'name', 'avatarUrl', 'department', 'jobTitle',
      'timezone', 'locale', 'mfaEnabled',
      'trainingLevel', 'status',
    ];

    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        updateData[field] = body[field];
      }
    }

    // Handle email change with uniqueness check
    if (body.email && body.email !== existing.email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(body.email)) {
        return NextResponse.json(
          { success: false, error: 'Invalid email format' },
          { status: 400 }
        );
      }
      const duplicate = await db.user.findUnique({
        where: { email: body.email.trim().toLowerCase() },
      });
      if (duplicate && duplicate.id !== id) {
        return NextResponse.json(
          { success: false, error: 'Email is already in use' },
          { status: 409 }
        );
      }
      updateData.email = body.email.trim().toLowerCase();
    }

    // Handle password update
    if (body.passwordHash) {
      // SECURITY NOTE: The caller must provide a pre-hashed password.
      // Never store plaintext passwords.
      updateData.passwordHash = body.passwordHash;
    }

    // Validate status if changing
    if (body.status) {
      const validStatuses = ['active', 'suspended', 'locked'];
      if (!validStatuses.includes(body.status)) {
        return NextResponse.json(
          { success: false, error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` },
          { status: 400 }
        );
      }

      // Reset login attempts when reactivating
      if (body.status === 'active' && existing.status !== 'active') {
        updateData.loginAttempts = 0;
        updateData.lockedUntil = null;
      }
    }

    const user = await db.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        email: true,
        name: true,
        avatarUrl: true,
        status: true,
        mfaEnabled: true,
        department: true,
        jobTitle: true,
        riskScore: true,
        trainingLevel: true,
        timezone: true,
        locale: true,
        organizationId: true,
        createdAt: true,
        updatedAt: true,
        organization: {
          select: { id: true, name: true, slug: true },
        },
      },
    });

    // Create audit log entry
    await db.auditLog.create({
      data: {
        action: 'user.update',
        resource: 'user',
        resourceId: id,
        description: `User "${existing.email}" updated`,
        oldValues: JSON.stringify(sanitizeForAudit(existing as unknown as Record<string, unknown>)),
        newValues: JSON.stringify(updateData),
        severity: 'info',
        organizationId: existing.organizationId,
      },
    });

    return NextResponse.json({
      success: true,
      data: user,
      message: 'User updated successfully',
    });
  } catch (error) {
    console.error('[USER_PUT_BY_ID]', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update user' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/users/[id]
 * Soft delete a user by setting deletedAt timestamp.
 */
export async function DELETE(
  request: NextRequest,
  context: RouteContext
) {
  const authResult = await verifyAuth(request);
  if (authResult instanceof NextResponse) return authResult;
  const auth = authResult;

  try {
    const { id } = await context.params;

    const existing = await db.user.findFirst({
      where: { id, deletedAt: null },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }

    // Soft delete the user
    const user = await db.user.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        status: 'suspended', // Also suspend the user
      },
    });

    // Revoke all active sessions for this user
    await db.session.updateMany({
      where: {
        userId: id,
        revokedAt: null,
      },
      data: { revokedAt: new Date() },
    });

    // Create audit log entry
    await db.auditLog.create({
      data: {
        action: 'user.delete',
        resource: 'user',
        resourceId: id,
        description: `User "${existing.email}" soft-deleted`,
        oldValues: JSON.stringify(sanitizeForAudit(existing as unknown as Record<string, unknown>)),
        severity: 'warning',
        organizationId: existing.organizationId,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'User deleted successfully',
    });
  } catch (error) {
    console.error('[USER_DELETE_BY_ID]', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete user' },
      { status: 500 }
    );
  }
}
