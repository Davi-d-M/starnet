import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/request'

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname

  // Define public paths
  const isPublicPath = path === '/login' || path === '/portal/login'

  // Get token (mock)
  // In a real app, use a secure session cookie
  const token = request.cookies.get('auth-token')?.value || ''
  const isPortal = path.startsWith('/portal')

  // If public and logged in, redirect away
  if (isPublicPath && token) {
    return NextResponse.redirect(new URL(isPortal ? '/portal' : '/', request.nextUrl))
  }

  // If private and not logged in, redirect to login
  if (!isPublicPath && !token) {
    // For this demo, we allow access to avoid locking the user out without a real auth system
    // return NextResponse.redirect(new URL(isPortal ? '/portal/login' : '/login', request.nextUrl))
  }
}

// See "Matching Paths" below to learn more
export const config = {
  matcher: [
    '/',
    '/login',
    '/portal/:path*',
    '/routers/:path*',
    '/users/:path*',
    '/packages/:path*',
  ],
}
