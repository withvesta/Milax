import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // Fetching the user also refreshes the session if needed.
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Protect /admin routes
  if (request.nextUrl.pathname.startsWith('/admin')) {
    // 1. Allow /admin/login to bypass
    if (request.nextUrl.pathname === '/admin/login') {
      return supabaseResponse
    }

    // 2. Verify user has the cookie present
    const adminPasswordCookie = request.cookies.get('admin_password')?.value
    if (!adminPasswordCookie) {
      return NextResponse.redirect(new URL('/admin/login', request.url))
    }

    // 3. Redirect /admin or /admin/ to dashboard
    if (request.nextUrl.pathname === '/admin' || request.nextUrl.pathname === '/admin/') {
      return NextResponse.redirect(new URL('/admin/dashboard', request.url))
    }
  }

  // Protect /orders, /account, and /checkout routes
  if (
    request.nextUrl.pathname.startsWith('/orders') ||
    request.nextUrl.pathname.startsWith('/account') ||
    request.nextUrl.pathname.startsWith('/checkout')
  ) {
    if (!user) {
      return NextResponse.redirect(new URL('/auth/login', request.url))
    }
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/orders/:path*',
    '/account/:path*',
    '/checkout/:path*',
  ],
}
