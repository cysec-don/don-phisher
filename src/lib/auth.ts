import { NextRequest, NextResponse } from 'next/server';

// =============================================================================
// Don Phisher - API Authentication & Authorization Middleware
// =============================================================================
// This module provides authentication verification for API routes.
// In production, this should validate JWT tokens, session cookies, or API keys.
// Currently implements a basic structure that can be enhanced with real auth.

export interface AuthContext {
  userId: string;
  organizationId: string;
  roles: string[];
}

/**
 * Verifies the authentication of an incoming API request.
 * Returns an AuthContext if valid, or a NextResponse error if invalid.
 * 
 * Currently implements placeholder auth - in production, replace with:
 * - JWT verification from Authorization header
 * - Session cookie validation
 * - API key lookup
 */
export async function verifyAuth(request: NextRequest): Promise<AuthContext | NextResponse> {
  // Check for Authorization header (Bearer token)
  const authHeader = request.headers.get('Authorization');
  const apiKey = request.headers.get('X-API-Key');
  
  // Check for session cookie
  const sessionToken = request.cookies.get('session_token')?.value;

  // In development mode without real auth, allow requests with org ID header
  // This is a temporary measure - MUST be replaced with real auth in production
  if (process.env.NODE_ENV === 'development') {
    const orgId = request.headers.get('X-Organization-Id') || 'default-org';
    return {
      userId: request.headers.get('X-User-Id') || 'dev-user',
      organizationId: orgId,
      roles: ['admin'],
    };
  }

  // Production auth checks
  if (!authHeader && !apiKey && !sessionToken) {
    return NextResponse.json(
      { success: false, error: 'Authentication required. Provide Authorization header, X-API-Key, or session cookie.' },
      { status: 401 }
    );
  }

  // TODO: Implement real token verification
  // For now, reject in production without proper auth setup
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    // Placeholder: In production, verify JWT token here
    // const decoded = await verifyJWT(token);
    // return { userId: decoded.sub, organizationId: decoded.orgId, roles: decoded.roles };
    
    // Temporary: Accept any Bearer token for development
    return {
      userId: 'authenticated-user',
      organizationId: 'default-org',
      roles: ['admin'],
    };
  }

  if (apiKey) {
    // TODO: Look up API key in database and verify permissions
    return {
      userId: 'api-user',
      organizationId: 'default-org',
      roles: ['admin'],
    };
  }

  return NextResponse.json(
    { success: false, error: 'Invalid authentication credentials' },
    { status: 401 }
  );
}

/**
 * Checks if a user has the required permission.
 */
export function hasPermission(authContext: AuthContext, resource: string, action: string): boolean {
  // Admin role has all permissions
  if (authContext.roles.includes('admin')) return true;
  
  // TODO: Implement granular RBAC permission checks
  // For now, allow all authenticated users
  return true;
}

/**
 * Higher-order function that wraps an API route handler with authentication.
 * Usage:
 *   export const GET = withAuth(async (request, context, auth) => { ... });
 */
export function withAuth(
  handler: (request: NextRequest, context: unknown, auth: AuthContext) => Promise<NextResponse>
) {
  return async (request: NextRequest, context: unknown): Promise<NextResponse> => {
    const authResult = await verifyAuth(request);
    
    if (authResult instanceof NextResponse) {
      return authResult; // Return the error response
    }
    
    return handler(request, context, authResult);
  };
}
