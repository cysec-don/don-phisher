import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyAuth } from '@/lib/auth';

function sanitizeForAudit(obj: Record<string, unknown>): Record<string, unknown> {
  const { passwordHash, mfaSecret, ...safe } = obj;
  return safe;
}

/**
 * GET /api/users
 * List all users with optional filtering by status, department, orgId.
 * Supports pagination via `page` and `limit` query parameters.
 */
export async function GET(request: NextRequest) {
  const authResult = await verifyAuth(request);
  if (authResult instanceof NextResponse) return authResult;
  const auth = authResult;

  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const department = searchParams.get('department');
    const orgId = searchParams.get('orgId');
    const search = searchParams.get('search');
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
    if (department) {
      where.department = department;
    }
    if (orgId) {
      where.organizationId = orgId;
    }
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { email: { contains: search } },
        { department: { contains: search } },
        { jobTitle: { contains: search } },
      ];
    }

    const [users, total] = await Promise.all([
      db.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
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
                select: { id: true, name: true, description: true },
              },
            },
          },
          _count: {
            select: {
              campaignTargets: true,
              quizResults: true,
              notifications: true,
            },
          },
        },
      }),
      db.user.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: users,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('[USERS_GET]', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch users' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/users
 * Create a new user with validation.
 * Required fields: email, organizationId
 * Note: In production, password hashing should use bcrypt or argon2.
 * This endpoint stores passwordHash — the caller is responsible for hashing.
 */
export async function POST(request: NextRequest) {
  const authResult = await verifyAuth(request);
  if (authResult instanceof NextResponse) return authResult;
  const auth = authResult;

  try {
    const body = await request.json();
    const {
      email, name, organizationId, passwordHash,
      department, jobTitle, timezone, locale,
      mfaEnabled, trainingLevel, avatarUrl,
    } = body;

    // Validate required fields
    if (!email || typeof email !== 'string' || email.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: 'Email is required' },
        { status: 400 }
      );
    }

    // Basic email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { success: false, error: 'Invalid email format' },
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

    // Check for duplicate email
    const existingUser = await db.user.findUnique({
      where: { email: email.trim().toLowerCase() },
    });
    if (existingUser && !existingUser.deletedAt) {
      return NextResponse.json(
        { success: false, error: 'A user with this email already exists' },
        { status: 409 }
      );
    }

    // Validate training level if provided
    if (trainingLevel) {
      const validLevels = ['beginner', 'intermediate', 'advanced'];
      if (!validLevels.includes(trainingLevel)) {
        return NextResponse.json(
          { success: false, error: `Invalid training level. Must be one of: ${validLevels.join(', ')}` },
          { status: 400 }
        );
      }
    }

    // SECURITY NOTE: In production, the passwordHash field should contain a
    // properly hashed password (e.g., using bcrypt with salt rounds >= 12,
    // or argon2id). The caller of this API must hash the password before
    // sending it. Never store plaintext passwords.
    const user = await db.user.create({
      data: {
        email: email.trim().toLowerCase(),
        name: name?.trim() || null,
        avatarUrl: avatarUrl || null,
        passwordHash: passwordHash || null,
        department: department?.trim() || null,
        jobTitle: jobTitle?.trim() || null,
        timezone: timezone || 'UTC',
        locale: locale || 'en',
        mfaEnabled: mfaEnabled ?? false,
        trainingLevel: trainingLevel || 'beginner',
        organizationId,
        status: 'active',
      },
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
        organization: {
          select: { id: true, name: true, slug: true },
        },
      },
    });

    // Create audit log entry
    await db.auditLog.create({
      data: {
        action: 'user.create',
        resource: 'user',
        resourceId: user.id,
        description: `User "${user.email}" created`,
        newValues: JSON.stringify(sanitizeForAudit(user as unknown as Record<string, unknown>)),
        severity: 'info',
        organizationId,
      },
    });

    return NextResponse.json(
      { success: true, data: user, message: 'User created successfully' },
      { status: 201 }
    );
  } catch (error) {
    console.error('[USERS_POST]', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create user' },
      { status: 500 }
    );
  }
}
