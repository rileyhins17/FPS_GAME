// app/api/finance/accounts/route.ts
import { NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/session-helper'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const user = await getSessionUser()
  if (!user) return new NextResponse('Unauthorized', { status: 401 })
  // @ts-ignore
  const userId = user.id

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
    const user = await getSessionUser()
    if (!user) return new NextResponse('Unauthorized', { status: 401 })
    // @ts-ignore
    const userId = user.id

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
