// app/api/habits/route.ts
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.email) return new NextResponse('Unauthorized', { status: 401 })
  // @ts-ignore
  const userId = session.user.id

  // Get habits with today's checkin
  const habits = await prisma.habit.findMany({
    where: { userId },
    include: {
      checkins: {
        where: {
            // Very basic "today" check. In production, use proper timezone handling.
            date: {
                gte: new Date(new Date().setHours(0, 0, 0, 0))
            }
        }
      }
    }
  })

  return NextResponse.json(habits)
}

export async function POST(req: Request) {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) return new NextResponse('Unauthorized', { status: 401 })
    // @ts-ignore
    const userId = session.user.id

    const body = await req.json()
    // If it has 'name', it's creating a habit. If 'habitId', it's a checkin.

    if (body.name) {
        const habit = await prisma.habit.create({
            data: {
                userId,
                name: body.name,
                frequency: body.frequency || 'DAILY'
            }
        })
        return NextResponse.json(habit)
    } else if (body.habitId) {
        const checkin = await prisma.habitCheckin.create({
            data: {
                habitId: body.habitId,
                date: new Date(),
                value: 1
            }
        })
        return NextResponse.json(checkin)
    }

    return new NextResponse('Bad Request', { status: 400 })
}
