// lib/auth.ts
import { NextAuthOptions } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import { prisma } from "@/lib/prisma"

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: "Email", type: "email", placeholder: "demo@example.com" },
      },
      async authorize(credentials, req) {
        if (!credentials?.email) return null

        // This is a "Life OS" for a single user, so we are lax with auth logic for now.
        // We just check if the email exists in our DB.
        // In a real multi-user app, you'd check passwords here.
        const user = await prisma.user.findUnique({
          where: { email: credentials.email }
        })

        if (user) {
          return { id: user.id, email: user.email, name: user.name }
        } else {
          // Optional: Auto-create user or fail.
          // For now, fail if not found to prevent strangers from just logging in.
          return null
        }
      }
    })
  ],
  pages: {
    signIn: '/auth/signin',
  },
  callbacks: {
    async session({ session, token }) {
        if (session.user && token.sub) {
             // @ts-ignore
            session.user.id = token.sub
        }
        return session
    }
  },
  session: {
    strategy: "jwt",
  },
}
