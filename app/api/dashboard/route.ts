// app/api/dashboard/route.ts
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  console.log('[API] Dashboard: Started')

  try {
    const session = await getServerSession(authOptions)
    console.log('[API] Dashboard: Session retrieved', session?.user?.email)

    if (!session?.user?.email) {
      console.log('[API] Dashboard: Unauthorized')
      return new NextResponse('Unauthorized', { status: 401 })
    }

    // @ts-ignore
    const userId = session.user.id

    // Sequential queries to avoid SQLite locking issues
    console.log('[API] Dashboard: Fetching workouts')
    const recentWorkouts = await prisma.workoutSession.findMany({
      where: { userId },
      take: 1,
      orderBy: { date: 'desc' },
      include: { sets: { include: { exerciseTemplate: true } } }
    })

    console.log('[API] Dashboard: Fetching accounts')
    const accounts = await prisma.account.findMany({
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
    })

    console.log('[API] Dashboard: Fetching assignments')
    const upcomingAssignments = await prisma.assignment.findMany({
      where: {
        course: { userId },
        dueDate: { gte: new Date() }
      },
      take: 5,
      orderBy: { dueDate: 'asc' },
      include: { course: true }
    })

    console.log('[API] Dashboard: Fetching habits')
    const habits = await prisma.habit.findMany({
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
    })

    console.log('[API] Dashboard: Fetching interactions')
    const interactionLogs = await prisma.interactionLog.findMany({
        where: { person: { userId } },
        take: 3,
        orderBy: { date: 'desc' },
        include: { person: true }
    })

    console.log('[API] Dashboard: Calculating equity')
    // Calculate Portfolio Value
    let totalEquity = 0
    accounts.forEach(acc => {
      acc.holdings.forEach(h => {
          const price = h.priceSnapshots[0]?.price || 0
          totalEquity += price * h.shares
      })
    })

    console.log('[API] Dashboard: Done')
    return NextResponse.json({
      recentWorkouts,
      totalEquity,
      upcomingAssignments,
      habits,
      interactionLogs
    })
  } catch (error) {
    console.error('[API] Dashboard: Error', error)
    return new NextResponse('Internal Server Error', { status: 500 })
  }
}
