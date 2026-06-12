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

    // 2. Fetch the allowed password from the internal API
    let allowedPassword = 'MalixKK' // default fallback
    try {
      const origin = request.nextUrl.origin
      const res = await fetch(`${origin}/api/admin/password`)
      if (res.ok) {
        const data = await res.json()
        if (data && data.password) {
          allowedPassword = data.password
        }
      }
    } catch (err) {
      console.error('Middleware: Error fetching admin password:', err)
    }

    // 3. Verify user has the correct cookie
    const adminPasswordCookie = request.cookies.get('admin_password')?.value
    if (adminPasswordCookie !== allowedPassword) {
      return NextResponse.redirect(new URL('/admin/login', request.url))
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
