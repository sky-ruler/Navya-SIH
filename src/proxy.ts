import NextAuth from "next-auth"
import authConfig from "./auth.config"
import { NextResponse } from "next/server"

const { auth } = NextAuth(authConfig)

const PUBLIC_ROUTES = ["/", "/signin", "/register", "/api/auth/login", "/api/auth/register"]

export default auth((req) => {
  const { nextUrl } = req
  const isLoggedIn = !!req.auth

  const isPublicRoute = PUBLIC_ROUTES.some(
    (r) => nextUrl.pathname === r || nextUrl.pathname.startsWith(r + "/")
  )

  if (isPublicRoute) {
    // If logged in and trying to access signin, redirect to dashboard
    if (isLoggedIn && (nextUrl.pathname === "/signin" || nextUrl.pathname === "/register")) {
      return NextResponse.redirect(new URL("/dashboard", nextUrl))
    }
    return NextResponse.next()
  }

  if (!isLoggedIn) {
    return NextResponse.redirect(new URL("/signin", nextUrl))
  }

  return NextResponse.next()
})

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
}
