import type { NextAuthConfig } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"

export default {
  providers: [],
  pages: {
    signIn: '/signin',
  }
} satisfies NextAuthConfig
