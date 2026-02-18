import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Import existing API utilities
import { authApi } from '@/lib/api';
import type { ApiUserStatus } from '@/lib/types/api.types';

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const authToken = request.cookies.get('auth_token')?.value;

  const isAuthenticated = !!authToken;

  // Allow /dev routes in development mode without authentication
  if (process.env.NEXT_PUBLIC_TESTING === 'true') {
    return NextResponse.next();
  }

  if (process.env.NODE_ENV === 'development' && path.startsWith('/dev')) {
    return NextResponse.next();
  }

  // Route definitions
  const authRoutes = ['/login', '/register'];
  const publicRoutes = ['/', '/profile'];
  const onboardingRoutes = ['/onboarding'];
  const protectedRoutes = ['/profile-management'];

  const isAuthRoute = authRoutes.some((route) => path === route);
  const isPublicRoute = publicRoutes.some((route) =>
    route === '/' ? path === route : path.startsWith(route),
  );
  const isOnboardingRoute = onboardingRoutes.some((route) =>
    path.startsWith(route),
  );
  const isProtectedRoute = protectedRoutes.some((route) =>
    path.startsWith(route),
  );

  // 1. Handle unauthenticated users
  if (!isAuthenticated) {
    // Allow access to auth routes and public routes
    if (isAuthRoute || isPublicRoute) {
      return NextResponse.next();
    }
    // Redirect to login for any other route
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // 2. For authenticated users, check user status
  let userStatus: ApiUserStatus | null = null;

  try {
    const statusResponse = await authApi.getUserStatus(authToken);
    if (statusResponse.success && statusResponse.data) {
      userStatus = statusResponse.data;
    }
  } catch (error) {
    // API error - invalid token or server issue
    console.error('Middleware: Failed to get user status:', error);
  }

  // If we can't get user status, clear cookies and redirect to login
  if (!userStatus) {
    const response = NextResponse.redirect(new URL('/login', request.url));
    response.cookies.delete('auth_token');
    response.cookies.delete('user_email');
    response.cookies.delete('user_role');
    return response;
  }

  // 3. Implement route protection matrix based on user status

  // Redirect authenticated users away from auth pages to appropriate destination
  if (isAuthRoute) {
    // For unverified users, let them access login to see error message
    if (!userStatus.isEmailVerified) {
      // Clear cookies and let them re-login to see verification error
      const response = NextResponse.next();
      response.cookies.delete('auth_token');
      response.cookies.delete('user_email');
      response.cookies.delete('user_role');
      return response;
    }
    if (!userStatus.onboardingCompleted) {
      return NextResponse.redirect(
        new URL('/onboarding/personal-information', request.url),
      );
    }
    // Redirect to root for better UX instead of profile-management
    return NextResponse.redirect(new URL('/', request.url));
  }

  // Email not verified - redirect to login for proper error handling
  if (!userStatus.isEmailVerified) {
    // Clear cookies and redirect to login
    const response = NextResponse.redirect(new URL('/login', request.url));
    response.cookies.delete('auth_token');
    response.cookies.delete('user_email');
    response.cookies.delete('user_role');
    return response;
  }

  // Email verified but onboarding incomplete - only allow onboarding routes
  if (!userStatus.onboardingCompleted) {
    // If accessing /onboarding directly, redirect to first step
    if (path === '/onboarding') {
      return NextResponse.redirect(
        new URL('/onboarding/personal-information', request.url),
      );
    }
    if (isOnboardingRoute) {
      return NextResponse.next();
    }
    // Redirect to onboarding for fresh start
    return NextResponse.redirect(
      new URL('/onboarding/personal-information', request.url),
    );
  }

  // Email verified and onboarding completed - full access
  if (userStatus.onboardingCompleted) {
    // Redirect completed users away from onboarding to root for better UX
    if (isOnboardingRoute) {
      return NextResponse.redirect(new URL('/', request.url));
    }
    // Allow access to protected routes and public routes
    if (isProtectedRoute || isPublicRoute) {
      return NextResponse.next();
    }
  }

  // Default: allow access
  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api/|_next/static|_next/image|favicon.ico|static/).*)',
  ],
};
