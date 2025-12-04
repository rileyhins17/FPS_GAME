// app/api/finance/accounts/route.ts
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.email) return new NextResponse('Unauthorized', { status: 401 })
  // @ts-ignore
  const userId = session.user.id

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

  return NextResponse.json(accounts)
}

export async function POST(req: Request) {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) return new NextResponse('Unauthorized', { status: 401 })
    // @ts-ignore
    const userId = session.user.id

    const body = await req.json()
    const { name, currency } = body

    const account = await prisma.account.create({
      data: {
        userId,
        name,
        currency
      }
    })

    return NextResponse.json(account)
}
