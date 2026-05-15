import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyAuth } from '@/lib/auth';

/**
 * GET /api/training
 * List all training modules with optional filtering.
 * Supports filtering by: category, difficulty, isPublished, type
 * Supports pagination via `page` and `limit` query parameters.
 */
export async function GET(request: NextRequest) {
  const authResult = await verifyAuth(request);
  if (authResult instanceof NextResponse) return authResult;

  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const difficulty = searchParams.get('difficulty');
    const type = searchParams.get('type');
    const isPublished = searchParams.get('isPublished');
    const search = searchParams.get('search');
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '20', 10)));
    const skip = (page - 1) * limit;

    // Build filter conditions — exclude soft-deleted records
    const where: Record<string, unknown> = {
      deletedAt: null,
    };

    if (category) {
      where.category = category;
    }
    if (difficulty) {
      where.difficulty = difficulty;
    }
    if (type) {
      where.type = type;
    }
    if (isPublished !== null && isPublished !== undefined) {
      where.isPublished = isPublished === 'true';
    }
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { description: { contains: search } },
      ];
    }

    const [modules, total] = await Promise.all([
      db.trainingModule.findMany({
        where,
        skip,
        take: limit,
        orderBy: [
          { order: 'asc' },
          { createdAt: 'desc' },
        ],
        include: {
          _count: {
            select: { quizResults: true },
          },
        },
      }),
      db.trainingModule.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: modules,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('[TRAINING_GET]', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch training modules' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/training
 * Create a new training module with validation.
 * Required fields: title, category, type, content
 */
export async function POST(request: NextRequest) {
  const authResult = await verifyAuth(request);
  if (authResult instanceof NextResponse) return authResult;

  try {
    const body = await request.json();
    const {
      title, description, category, type, content,
      duration, difficulty, points, isRequired,
      isPublished, order, tags,
    } = body;

    // Validate required fields
    if (!title || typeof title !== 'string' || title.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: 'Module title is required' },
        { status: 400 }
      );
    }
    if (!category || typeof category !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Module category is required' },
        { status: 400 }
      );
    }
    if (!type || typeof type !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Module type is required' },
        { status: 400 }
      );
    }
    if (!content || typeof content !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Module content is required' },
        { status: 400 }
      );
    }

    // Validate category
    const validCategories = [
      'phishing_awareness', 'social_engineering', 'password_security',
      'data_protection', 'incident_response',
    ];
    if (!validCategories.includes(category)) {
      return NextResponse.json(
        { success: false, error: `Invalid category. Must be one of: ${validCategories.join(', ')}` },
        { status: 400 }
      );
    }

    // Validate type
    const validTypes = ['video', 'interactive', 'quiz', 'reading', 'simulation'];
    if (!validTypes.includes(type)) {
      return NextResponse.json(
        { success: false, error: `Invalid module type. Must be one of: ${validTypes.join(', ')}` },
        { status: 400 }
      );
    }

    // Validate difficulty if provided
    if (difficulty) {
      const validDifficulties = ['beginner', 'intermediate', 'advanced'];
      if (!validDifficulties.includes(difficulty)) {
        return NextResponse.json(
          { success: false, error: `Invalid difficulty. Must be one of: ${validDifficulties.join(', ')}` },
          { status: 400 }
        );
      }
    }

    const trainingModule = await db.trainingModule.create({
      data: {
        title: title.trim(),
        description: description?.trim() || null,
        category,
        type,
        content,
        duration: duration || 0,
        difficulty: difficulty || 'beginner',
        points: points || 10,
        isRequired: isRequired ?? false,
        isPublished: isPublished ?? false,
        order: order || 0,
        tags: tags || null,
      },
    });

    return NextResponse.json(
      { success: true, data: trainingModule, message: 'Training module created successfully' },
      { status: 201 }
    );
  } catch (error) {
    console.error('[TRAINING_POST]', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create training module' },
      { status: 500 }
    );
  }
}
