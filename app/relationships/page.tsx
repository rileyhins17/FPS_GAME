// app/relationships/page.tsx
'use client'

import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { formatDate } from '@/lib/utils'
import { Plus } from 'lucide-react'

// --- Components ---

function AddPersonForm({ onClose }: { onClose: () => void }) {
    const queryClient = useQueryClient()
    const [name, setName] = useState('')
    const [relation, setRelation] = useState('friend')

    const mutation = useMutation({
        mutationFn: async (data: any) => {
            await fetch('/api/relationships', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            })
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['people'] })
            onClose()
        }
    })

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        mutation.mutate({ name, relation })
    }

    return (
        <Card className="mb-6">
            <CardHeader><CardTitle>Add Person</CardTitle></CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label>Name</Label>
                            <Input value={name} onChange={e => setName(e.target.value)} required />
                        </div>
                        <div>
                            <Label>Relation</Label>
                            <Input value={relation} onChange={e => setRelation(e.target.value)} />
                        </div>
                    </div>
                    <div className="flex justify-end gap-2">
                        <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
                        <Button type="submit">Save</Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    )
}

function AddInteractionForm({ personId, onClose }: { personId: string, onClose: () => void }) {
     const queryClient = useQueryClient()
    const [date, setDate] = useState(new Date().toISOString().split('T')[0])
    const [type, setType] = useState('DATE')
    const [summary, setSummary] = useState('')
    const [rating, setRating] = useState('5')

    const mutation = useMutation({
        mutationFn: async (data: any) => {
            await fetch('/api/relationships', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            })
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['people'] })
            onClose()
        }
    })

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        mutation.mutate({ personId, date, type, summary, rating })
    }

    return (
        <div className="mt-4 border-t pt-4">
            <h4 className="font-medium mb-2">Log Interaction</h4>
             <form onSubmit={handleSubmit} className="space-y-3">
                 <div className="grid grid-cols-2 gap-2">
                     <Input type="date" value={date} onChange={e => setDate(e.target.value)} />
                     <select
                         className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                         value={type}
                         onChange={e => setType(e.target.value)}
                     >
                         <option>DATE</option>
                         <option>CALL</option>
                         <option>TEXT</option>
                         <option>EVENT</option>
                     </select>
                 </div>
                 <Input placeholder="Summary" value={summary} onChange={e => setSummary(e.target.value)} />
                 <div className="flex items-center gap-2">
                     <Label>Rating</Label>
                     <Input type="number" min="1" max="10" value={rating} onChange={e => setRating(e.target.value)} className="w-20" />
                 </div>
                 <div className="flex justify-end gap-2">
                     <Button type="button" variant="ghost" size="sm" onClick={onClose}>Cancel</Button>
                     <Button type="submit" size="sm">Log</Button>
                 </div>
             </form>
        </div>
    )
}

export default function RelationshipsPage() {
    const [showAddPerson, setShowAddPerson] = useState(false)
    const [logInteractionId, setLogInteractionId] = useState<string | null>(null)

    const { data: people, isLoading } = useQuery({
        queryKey: ['people'],
        queryFn: async () => (await fetch('/api/relationships')).json()
    })

    if (isLoading) return <div>Loading...</div>

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold">Relationships</h1>
                <Button onClick={() => setShowAddPerson(!showAddPerson)}>
                    <Plus className="mr-2 h-4 w-4" /> Add Person
                </Button>
            </div>

            {showAddPerson && <AddPersonForm onClose={() => setShowAddPerson(false)} />}

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {people?.map((person: any) => (
                    <Card key={person.id}>
                        <CardHeader>
                            <div className="flex justify-between items-start">
                                <div>
                                    <CardTitle>{person.name}</CardTitle>
                                    <CardDescription>{person.relation}</CardDescription>
                                </div>
                                <Button variant="outline" size="sm" onClick={() => setLogInteractionId(logInteractionId === person.id ? null : person.id)}>
                                    Log
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-3">
                                <h4 className="text-sm font-semibold text-muted-foreground">Recent History</h4>
                                {person.interactionLogs.map((log: any) => (
                                    <div key={log.id} className="text-sm border-b pb-2 last:border-0">
                                        <div className="flex justify-between font-medium">
                                            <span>{log.type}</span>
                                            <span>{formatDate(log.date)}</span>
                                        </div>
                                        <p className="text-muted-foreground">{log.summary}</p>
                                        <div className="text-xs text-right mt-1">Rating: {log.rating}/10</div>
                                    </div>
                                ))}
                                {person.interactionLogs.length === 0 && <p className="text-xs text-muted-foreground">No interactions logged.</p>}
                            </div>

                            {logInteractionId === person.id && (
                                <AddInteractionForm personId={person.id} onClose={() => setLogInteractionId(null)} />
                            )}
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    )
}
