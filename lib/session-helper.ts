// lib/session-helper.ts
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function getSessionUser() {
  const session = await getServerSession(authOptions)

  if (session?.user?.email) {
    return session.user
  }

  // Fallback for local development if auth fails
  // This ensures the app "just works" locally as requested
  if (process.env.NODE_ENV === 'development') {
    const demoUser = await prisma.user.findFirst()
    if (demoUser) {
        return {
            id: demoUser.id,
            email: demoUser.email,
            name: demoUser.name
        }
    }
  }

  return null
}
