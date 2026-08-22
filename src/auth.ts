import NextAuth from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import { PrismaAdapter } from "@auth/prisma-adapter"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"
import { UserRole } from "@prisma/client"
import authConfig from "./auth.config"

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.username || !credentials?.password) {
          return null
        }

        const identifier = credentials.username as string;

        // Try username or email first
        let user = await prisma.user.findFirst({
          where: { 
            OR: [
              { username: identifier },
              { email: identifier },
              { phone: identifier }
            ]
          }
        })

        // If not found, and it looks like an Aadhaar (12 digits), check hashes
        if (!user && /^\d{12}$/.test(identifier)) {
          const existingUsers = await prisma.user.findMany({
            where: { aadhaarHash: { not: null } }
          });
          for (const u of existingUsers) {
            if (u.aadhaarHash && await bcrypt.compare(identifier, u.aadhaarHash)) {
              user = u;
              break;
            }
          }
        }

        if (!user || !user.passwordHash) {
          return null
        }

        const isPasswordValid = await bcrypt.compare(
          credentials.password as string,
          user.passwordHash
        )

        if (!isPasswordValid) {
          return null
        }

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.role = user.role
      }
      return token
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id as string
        session.user.role = token.role as UserRole
      }
      return session
    }
  }
})
