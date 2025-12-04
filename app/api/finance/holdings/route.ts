// app/api/finance/holdings/route.ts
import { NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/session-helper'
import { prisma } from '@/lib/prisma'

export async function POST(req: Request) {
    const user = await getSessionUser()
    if (!user) return new NextResponse('Unauthorized', { status: 401 })

    const body = await req.json()
    const { accountId, ticker, name, shares, avgCost, sector } = body

    // Verify account belongs to user
    // @ts-ignore
    const userId = user.id
    const account = await prisma.account.findUnique({ where: { id: accountId } })
    if (!account || account.userId !== userId) {
        return new NextResponse('Unauthorized', { status: 401 })
    }

    const holding = await prisma.holding.create({
      data: {
        accountId,
        ticker,
        name,
        shares: parseFloat(shares),
        avgCost: parseFloat(avgCost),
        sector
      }
    })

    return NextResponse.json(holding)
}
