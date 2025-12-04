// app/api/dashboard/route.ts
import { NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/session-helper'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const user = await getSessionUser()
    if (!user) {
      return new NextResponse('Unauthorized', { status: 401 })
    }

    // @ts-ignore
    const userId = user.id

    // Sequential queries to avoid SQLite locking issues
    const recentWorkouts = await prisma.workoutSession.findMany({
      where: { userId },
      take: 1,
      orderBy: { date: 'desc' },
      include: { sets: { include: { exerciseTemplate: true } } }
    })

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

    const upcomingAssignments = await prisma.assignment.findMany({
      where: {
        course: { userId },
        dueDate: { gte: new Date() }
      },
      take: 5,
      orderBy: { dueDate: 'asc' },
      include: { course: true }
    })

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

    const interactionLogs = await prisma.interactionLog.findMany({
        where: { person: { userId } },
        take: 3,
        orderBy: { date: 'desc' },
        include: { person: true }
    })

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
  } catch (error) {
    console.error('[API] Dashboard: Error', error)
    return new NextResponse('Internal Server Error', { status: 500 })
  }
}
