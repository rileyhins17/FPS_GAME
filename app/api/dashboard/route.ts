// app/api/dashboard/route.ts
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.email) {
    return new NextResponse('Unauthorized', { status: 401 })
  }

  // @ts-ignore
  const userId = session.user.id

  const [
    recentWorkouts,
    accounts,
    upcomingAssignments,
    habits,
    interactionLogs,
  ] = await Promise.all([
    prisma.workoutSession.findMany({
      where: { userId },
      take: 1,
      orderBy: { date: 'desc' },
      include: { sets: { include: { exerciseTemplate: true } } }
    }),
    prisma.account.findMany({
      where: { userId },
      include: {
        holdings: {
          include: {
            priceSnapshots: {
                orderBy: { date: 'desc' },
                take: 1
            }
          }
        }
      }
    }),
    prisma.assignment.findMany({
      where: {
        course: { userId },
        dueDate: { gte: new Date() }
      },
      take: 5,
      orderBy: { dueDate: 'asc' },
      include: { course: true }
    }),
    prisma.habit.findMany({
      where: { userId },
      include: {
        checkins: {
          where: {
            date: {
              gte: new Date(new Date().setHours(0, 0, 0, 0))
            }
          }
        }
      }
    }),
    prisma.interactionLog.findMany({
        where: { person: { userId } },
        take: 3,
        orderBy: { date: 'desc' },
        include: { person: true }
    })
  ])

  // Calculate Portfolio Value
  let totalEquity = 0
  accounts.forEach(acc => {
    acc.holdings.forEach(h => {
        const price = h.priceSnapshots[0]?.price || 0
        totalEquity += price * h.shares
    })
  })

  return NextResponse.json({
    recentWorkouts,
    totalEquity,
    upcomingAssignments,
    habits,
    interactionLogs
  })
}
