// app/api/relationships/route.ts
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.email) return new NextResponse('Unauthorized', { status: 401 })
  // @ts-ignore
  const userId = session.user.id

  const people = await prisma.person.findMany({
    where: { userId },
    include: {
      interactionLogs: {
        orderBy: { date: 'desc' },
        take: 5
      }
    }
  })

  return NextResponse.json(people)
}

export async function POST(req: Request) {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) return new NextResponse('Unauthorized', { status: 401 })
    // @ts-ignore
    const userId = session.user.id

    const body = await req.json()

    if (body.name) {
        // Create Person
        const person = await prisma.person.create({
            data: {
                userId,
                name: body.name,
                relation: body.relation
            }
        })
        return NextResponse.json(person)
    } else if (body.personId) {
        // Log Interaction
        const log = await prisma.interactionLog.create({
            data: {
                personId: body.personId,
                date: new Date(body.date),
                type: body.type,
                summary: body.summary,
                rating: parseInt(body.rating),
            }
        })
        return NextResponse.json(log)
    }

    return new NextResponse('Bad Request', { status: 400 })
}
