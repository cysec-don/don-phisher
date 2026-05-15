import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyAuth } from '@/lib/auth';
import { AI_PROVIDERS, getProviderMeta, getDefaultModelForProvider } from '@/lib/ai-providers';

/**
 * GET /api/ai/providers
 * List all configured AI providers for the organization, plus available provider types.
 */
export async function GET(request: NextRequest) {
  const authResult = await verifyAuth(request);
  if (authResult instanceof NextResponse) return authResult;

  try {
    const { searchParams } = new URL(request.url);
    const orgId = searchParams.get('orgId') || authResult.organizationId;

    const configuredProviders = await db.aIProvider.findMany({
      where: { organizationId: orgId },
      orderBy: { priority: 'asc' },
    });

    return NextResponse.json({
      success: true,
      data: {
        configured: configuredProviders,
        available: AI_PROVIDERS.map((p) => ({
          id: p.id,
          name: p.name,
          description: p.description,
          deployment: p.deployment,
          requiresApiKey: p.requiresApiKey,
          defaultEndpoint: p.defaultEndpoint,
          models: p.models,
          recommendedUseCases: p.recommendedUseCases,
          tags: p.tags,
          brandColor: p.brandColor,
        })),
        stats: {
          totalAvailable: AI_PROVIDERS.length,
          localProviders: AI_PROVIDERS.filter((p) => p.deployment === 'local').length,
          cloudProviders: AI_PROVIDERS.filter((p) => p.deployment === 'cloud').length,
          configuredCount: configuredProviders.length,
          activeCount: configuredProviders.filter((p) => p.status === 'active').length,
        },
      },
    });
  } catch (error) {
    console.error('[AI_PROVIDERS_GET]', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch AI providers' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/ai/providers
 * Add a new AI provider configuration.
 */
export async function POST(request: NextRequest) {
  const authResult = await verifyAuth(request);
  if (authResult instanceof NextResponse) return authResult;

  try {
    const body = await request.json();
    const {
      providerType,
      name,
      description,
      organizationId,
      apiKey,
      apiEndpoint,
      selectedModelId,
      assignedUseCases,
      priority,
      rateLimit,
      parallelEnabled,
    } = body;

    const meta = getProviderMeta(providerType);
    if (!meta) {
      return NextResponse.json(
        { success: false, error: `Invalid provider type: ${providerType}. Available types: ${AI_PROVIDERS.map((p) => p.id).join(', ')}` },
        { status: 400 }
      );
    }

    if (!organizationId) {
      return NextResponse.json(
        { success: false, error: 'Organization ID is required' },
        { status: 400 }
      );
    }

    const org = await db.organization.findUnique({ where: { id: organizationId } });
    if (!org) {
      return NextResponse.json(
        { success: false, error: 'Organization not found' },
        { status: 404 }
      );
    }

    const defaultModel = selectedModelId || getDefaultModelForProvider(providerType)?.id || null;

    const provider = await db.aIProvider.create({
      data: {
        providerType,
        name: name || meta.name,
        description: description || meta.description,
        status: 'inactive',
        deployment: meta.deployment,
        apiKey: apiKey || null,
        apiEndpoint: apiEndpoint || meta.defaultEndpoint,
        selectedModelId: defaultModel,
        assignedUseCases: assignedUseCases ? JSON.stringify(assignedUseCases) : JSON.stringify(meta.recommendedUseCases),
        priority: priority ?? 0,
        rateLimit: rateLimit ?? 60,
        parallelEnabled: parallelEnabled ?? false,
        organizationId,
      },
    });

    await db.auditLog.create({
      data: {
        action: 'ai_provider.create',
        resource: 'ai_provider',
        resourceId: provider.id,
        description: `AI provider "${provider.name}" (${providerType}) configured`,
        newValues: JSON.stringify({ providerType, deployment: meta.deployment, parallelEnabled: provider.parallelEnabled }),
        severity: 'info',
        organizationId,
      },
    });

    return NextResponse.json(
      { success: true, data: provider, message: `AI provider "${meta.name}" configured successfully` },
      { status: 201 }
    );
  } catch (error) {
    console.error('[AI_PROVIDERS_POST]', error);
    return NextResponse.json(
      { success: false, error: 'Failed to configure AI provider' },
      { status: 500 }
    );
  }
}
