import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyAuth } from '@/lib/auth';

/**
 * GET /api/notifications
 * List notifications for a given user (passed as query param `userId`).
 * Supports filtering by isRead, type, category.
 * Supports pagination via `page` and `limit` query parameters.
 */
export async function GET(request: NextRequest) {
  const authResult = await verifyAuth(request);
  if (authResult instanceof NextResponse) return authResult;

  try {
    const { searchParams } = new URL(request.url);
    // TODO: Use auth.userId instead of query param for production security
    const userId = searchParams.get('userId');
    const isRead = searchParams.get('isRead');
    const type = searchParams.get('type');
    const category = searchParams.get('category');
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '20', 10)));
    const skip = (page - 1) * limit;

    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'User ID is required (pass as ?userId=...)' },
        { status: 400 }
      );
    }

    // Build filter conditions
    const where: Record<string, unknown> = { userId };

    if (isRead !== null && isRead !== undefined) {
      where.isRead = isRead === 'true';
    }
    if (type) {
      where.type = type;
    }
    if (category) {
      where.category = category;
    }

    const [notifications, total] = await Promise.all([
      db.notification.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      db.notification.count({ where }),
    ]);

    // Get unread count for badge display
    const unreadCount = await db.notification.count({
      where: { userId, isRead: false },
    });

    return NextResponse.json({
      success: true,
      data: notifications,
      unreadCount,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('[NOTIFICATIONS_GET]', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch notifications' },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/notifications
 * Mark notifications as read.
 * Accepts: { userId: string, notificationIds?: string[], markAll?: boolean }
 * If markAll is true, all unread notifications for the user are marked as read.
 * Otherwise, only the specified notificationIds are marked.
 */
export async function PUT(request: NextRequest) {
  const authResult = await verifyAuth(request);
  if (authResult instanceof NextResponse) return authResult;

  try {
    const body = await request.json();
    const { userId, notificationIds, markAll } = body;

    if (!userId || typeof userId !== 'string') {
      return NextResponse.json(
        { success: false, error: 'User ID is required' },
        { status: 400 }
      );
    }

    const now = new Date();

    if (markAll) {
      // Mark all unread notifications as read for this user
      const result = await db.notification.updateMany({
        where: {
          userId,
          isRead: false,
        },
        data: {
          isRead: true,
          readAt: now,
        },
      });

      return NextResponse.json({
        success: true,
        data: { updatedCount: result.count },
        message: `${result.count} notifications marked as read`,
      });
    }

    // Mark specific notifications as read
    if (!notificationIds || !Array.isArray(notificationIds) || notificationIds.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Either notificationIds array or markAll flag is required' },
        { status: 400 }
      );
    }

    // Verify all notifications belong to the user
    const targetNotifications = await db.notification.findMany({
      where: {
        id: { in: notificationIds },
        userId,
      },
    });

    if (targetNotifications.length !== notificationIds.length) {
      return NextResponse.json(
        { success: false, error: 'Some notifications not found or do not belong to this user' },
        { status: 403 }
      );
    }

    const result = await db.notification.updateMany({
      where: {
        id: { in: notificationIds },
        userId,
        isRead: false,
      },
      data: {
        isRead: true,
        readAt: now,
      },
    });

    return NextResponse.json({
      success: true,
      data: { updatedCount: result.count },
      message: `${result.count} notifications marked as read`,
    });
  } catch (error) {
    console.error('[NOTIFICATIONS_PUT]', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update notifications' },
      { status: 500 }
    );
  }
}
