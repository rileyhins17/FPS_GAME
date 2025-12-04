// app/finance/page.tsx
'use client'

import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { formatCurrency } from '@/lib/utils'
import { Plus } from 'lucide-react'
import Papa from 'papaparse'

// --- Components ---

function AddHoldingForm({ accounts, onClose }: { accounts: any[], onClose: () => void }) {
    const queryClient = useQueryClient()
    const [accountId, setAccountId] = useState(accounts[0]?.id || '')
    const [ticker, setTicker] = useState('')
    const [name, setName] = useState('')
    const [shares, setShares] = useState('')
    const [avgCost, setAvgCost] = useState('')
    const [sector, setSector] = useState('')

    const mutation = useMutation({
        mutationFn: async (data: any) => {
            await fetch('/api/finance/holdings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            })
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['accounts'] })
            onClose()
        }
    })

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        mutation.mutate({ accountId, ticker, name, shares, avgCost, sector })
    }

    return (
        <Card className="mb-6">
            <CardHeader><CardTitle>Add Holding</CardTitle></CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label>Account</Label>
                            <select
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                value={accountId}
                                onChange={e => setAccountId(e.target.value)}
                            >
                                {accounts.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <Label>Ticker</Label>
                            <Input value={ticker} onChange={e => setTicker(e.target.value)} placeholder="VFV.TO" required />
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                         <div>
                            <Label>Shares</Label>
                            <Input type="number" step="0.0001" value={shares} onChange={e => setShares(e.target.value)} required />
                        </div>
                        <div>
                            <Label>Avg Cost</Label>
                            <Input type="number" step="0.01" value={avgCost} onChange={e => setAvgCost(e.target.value)} required />
                        </div>
                    </div>
                    <div>
                        <Label>Name</Label>
                        <Input value={name} onChange={e => setName(e.target.value)} placeholder="S&P 500 ETF" />
                    </div>
                     <div>
                        <Label>Sector</Label>
                        <Input value={sector} onChange={e => setSector(e.target.value)} placeholder="Core ETF" />
                    </div>
                    <div className="flex justify-end gap-2">
                        <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
                        <Button type="submit">Add</Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    )
}

function CsvImport({ onImport }: { onImport: (data: any[]) => void }) {
    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        Papa.parse(file, {
            header: true,
            complete: (results) => {
                onImport(results.data)
            }
        })
    }

    return (
        <div className="mb-4">
            <Label>Import CSV (ticker, date, price, shares, avgCost)</Label>
            <Input type="file" accept=".csv" onChange={handleFileUpload} />
        </div>
    )
}

export default function FinancePage() {
    const [showAddForm, setShowAddForm] = useState(false)
    const { data: accounts, isLoading } = useQuery({
        queryKey: ['accounts'],
        queryFn: async () => (await fetch('/api/finance/accounts')).json()
    })

    if (isLoading) return <div>Loading...</div>

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold">Finance</h1>
                <Button onClick={() => setShowAddForm(!showAddForm)}>
                    <Plus className="mr-2 h-4 w-4" /> Add Holding
                </Button>
            </div>

            {showAddForm && accounts && <AddHoldingForm accounts={accounts} onClose={() => setShowAddForm(false)} />}

            {/* Portfolio Table */}
            {accounts?.map((account: any) => (
                <Card key={account.id}>
                    <CardHeader>
                        <CardTitle>{account.name} ({account.currency})</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="relative w-full overflow-auto">
                            <table className="w-full caption-bottom text-sm text-left">
                                <thead className="[&_tr]:border-b">
                                    <tr className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                                        <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Ticker</th>
                                        <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Name</th>
                                        <th className="h-12 px-4 align-middle font-medium text-muted-foreground text-right">Shares</th>
                                        <th className="h-12 px-4 align-middle font-medium text-muted-foreground text-right">Avg Cost</th>
                                        <th className="h-12 px-4 align-middle font-medium text-muted-foreground text-right">Price</th>
                                        <th className="h-12 px-4 align-middle font-medium text-muted-foreground text-right">Market Value</th>
                                        <th className="h-12 px-4 align-middle font-medium text-muted-foreground text-right">Return</th>
                                    </tr>
                                </thead>
                                <tbody className="[&_tr:last-child]:border-0">
                                    {account.holdings.map((h: any) => {
                                        const price = h.priceSnapshots[0]?.price || h.avgCost // Fallback
                                        const marketValue = h.shares * price
                                        const totalCost = h.shares * h.avgCost
                                        const ret = marketValue - totalCost
                                        const retPercent = (ret / totalCost) * 100

                                        return (
                                            <tr key={h.id} className="border-b transition-colors hover:bg-muted/50">
                                                <td className="p-4 align-middle font-medium">{h.ticker}</td>
                                                <td className="p-4 align-middle">{h.name}</td>
                                                <td className="p-4 align-middle text-right">{h.shares}</td>
                                                <td className="p-4 align-middle text-right">{formatCurrency(h.avgCost)}</td>
                                                <td className="p-4 align-middle text-right">{formatCurrency(price)}</td>
                                                <td className="p-4 align-middle text-right">{formatCurrency(marketValue)}</td>
                                                <td className={`p-4 align-middle text-right ${ret >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                                                    {formatCurrency(ret)} ({retPercent.toFixed(2)}%)
                                                </td>
                                            </tr>
                                        )
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>
    )
}
