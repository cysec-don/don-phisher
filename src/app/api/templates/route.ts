import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyAuth } from '@/lib/auth';

/**
 * GET /api/templates
 * List all templates with optional filtering by type and category.
 * Supports pagination via `page` and `limit` query parameters.
 */
export async function GET(request: NextRequest) {
  const authResult = await verifyAuth(request);
  if (authResult instanceof NextResponse) return authResult;

  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    const category = searchParams.get('category');
    const orgId = searchParams.get('orgId');
    const isPublic = searchParams.get('isPublic');
    const isDefault = searchParams.get('isDefault');
    const search = searchParams.get('search');
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '20', 10)));
    const skip = (page - 1) * limit;

    // Build filter conditions — exclude soft-deleted records
    const where: Record<string, unknown> = {
      deletedAt: null,
    };

    if (type) {
      where.type = type;
    }
    if (category) {
      where.category = category;
    }
    if (orgId) {
      where.organizationId = orgId;
    }
    if (isPublic !== null && isPublic !== undefined) {
      where.isPublic = isPublic === 'true';
    }
    if (isDefault !== null && isDefault !== undefined) {
      where.isDefault = isDefault === 'true';
    }
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { description: { contains: search } },
        { subject: { contains: search } },
      ];
    }

    const [templates, total] = await Promise.all([
      db.template.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          organization: {
            select: { id: true, name: true, slug: true },
          },
          _count: {
            select: { campaigns: true },
          },
        },
      }),
      db.template.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: templates,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('[TEMPLATES_GET]', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch templates' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/templates
 * Create a new template with validation.
 * Required fields: name, type, content, organizationId
 */
export async function POST(request: NextRequest) {
  const authResult = await verifyAuth(request);
  if (authResult instanceof NextResponse) return authResult;

  try {
    const body = await request.json();
    const {
      name, description, type, category, content,
      subject, previewText, htmlContent, variables, tags,
      isDefault, isPublic, difficulty, locale, organizationId,
    } = body;

    // Validate required fields
    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: 'Template name is required' },
        { status: 400 }
      );
    }
    if (!type || typeof type !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Template type is required' },
        { status: 400 }
      );
    }
    if (!content || typeof content !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Template content is required' },
        { status: 400 }
      );
    }
    if (!organizationId || typeof organizationId !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Organization ID is required' },
        { status: 400 }
      );
    }

    // Validate template type
    const validTypes = ['email', 'landing_page', 'sms', 'qr_code'];
    if (!validTypes.includes(type)) {
      return NextResponse.json(
        { success: false, error: `Invalid template type. Must be one of: ${validTypes.join(', ')}` },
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

    // Validate difficulty if provided
    if (difficulty) {
      const validDifficulties = ['easy', 'medium', 'hard'];
      if (!validDifficulties.includes(difficulty)) {
        return NextResponse.json(
          { success: false, error: `Invalid difficulty. Must be one of: ${validDifficulties.join(', ')}` },
          { status: 400 }
        );
      }
    }

    // Email templates should have a subject
    if (type === 'email' && !subject) {
      return NextResponse.json(
        { success: false, error: 'Email templates must have a subject line' },
        { status: 400 }
      );
    }

    // SECURITY: Prevent credential harvesting by rejecting templates with form/script elements
    if (htmlContent) {
      const dangerousPatterns = [/<form[\s>]/i, /<script[\s>]/i, /on\w+\s*=/i];
      for (const pattern of dangerousPatterns) {
        if (pattern.test(htmlContent)) {
          return NextResponse.json(
            { success: false, error: 'Template content contains prohibited elements (forms, scripts, or event handlers). This platform is for awareness training only.' },
            { status: 400 }
          );
        }
      }
    }

    if (content) {
      const dangerousPatterns = [/<form[\s>]/i, /<script[\s>]/i, /on\w+\s*=/i];
      for (const pattern of dangerousPatterns) {
        if (pattern.test(content)) {
          return NextResponse.json(
            { success: false, error: 'Template content contains prohibited elements (forms, scripts, or event handlers). This platform is for awareness training only.' },
            { status: 400 }
          );
        }
      }
    }

    const template = await db.template.create({
      data: {
        name: name.trim(),
        description: description?.trim() || null,
        type,
        category: category || null,
        content,
        subject: subject?.trim() || null,
        previewText: previewText?.trim() || null,
        htmlContent: htmlContent || null,
        variables: variables || null,
        tags: tags || null,
        isDefault: isDefault ?? false,
        isPublic: isPublic ?? false,
        difficulty: difficulty || 'medium',
        locale: locale || 'en',
        version: 1,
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
        action: 'template.create',
        resource: 'template',
        resourceId: template.id,
        description: `Template "${template.name}" created`,
        newValues: JSON.stringify(template),
        severity: 'info',
        organizationId,
      },
    });

    return NextResponse.json(
      { success: true, data: template, message: 'Template created successfully' },
      { status: 201 }
    );
  } catch (error) {
    console.error('[TEMPLATES_POST]', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create template' },
      { status: 500 }
    );
  }
}
