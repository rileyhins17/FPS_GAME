// app/study/page.tsx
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

function AddCourseForm({ onClose }: { onClose: () => void }) {
    const queryClient = useQueryClient()
    const [name, setName] = useState('')
    const [code, setCode] = useState('')
    const [semester, setSemester] = useState('')

    const mutation = useMutation({
        mutationFn: async (data: any) => {
            await fetch('/api/study/courses', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            })
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['courses'] })
            onClose()
        }
    })

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        mutation.mutate({ name, code, semester })
    }

    return (
        <Card className="mb-6">
            <CardHeader><CardTitle>Add Course</CardTitle></CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label>Course Name</Label>
                            <Input value={name} onChange={e => setName(e.target.value)} required />
                        </div>
                        <div>
                            <Label>Code</Label>
                            <Input value={code} onChange={e => setCode(e.target.value)} required />
                        </div>
                    </div>
                    <div>
                        <Label>Semester</Label>
                        <Input value={semester} onChange={e => setSemester(e.target.value)} />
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

export default function StudyPage() {
    const [showAddForm, setShowAddForm] = useState(false)
    const { data: courses, isLoading } = useQuery({
        queryKey: ['courses'],
        queryFn: async () => (await fetch('/api/study/courses')).json()
    })

    if (isLoading) return <div>Loading...</div>

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold">Study</h1>
                <Button onClick={() => setShowAddForm(!showAddForm)}>
                    <Plus className="mr-2 h-4 w-4" /> Add Course
                </Button>
            </div>

            {showAddForm && <AddCourseForm onClose={() => setShowAddForm(false)} />}

            <div className="grid gap-6 md:grid-cols-2">
                {courses?.map((course: any) => (
                    <Card key={course.id}>
                        <CardHeader>
                            <div className="flex justify-between items-center">
                                <CardTitle>{course.code}: {course.name}</CardTitle>
                                <span className="text-sm text-muted-foreground">{course.semester}</span>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <h4 className="font-semibold mb-2">Assignments</h4>
                            <div className="space-y-2">
                                {course.assignments.map((a: any) => (
                                    <div key={a.id} className="flex justify-between text-sm border-b pb-1 last:border-0">
                                        <span>{a.title}</span>
                                        <div className="flex gap-2 text-muted-foreground">
                                            <span>{formatDate(a.dueDate)}</span>
                                            <span className={`
                                                ${a.status === 'DONE' ? 'text-green-500' : ''}
                                                ${a.status === 'IN_PROGRESS' ? 'text-yellow-500' : ''}
                                            `}>
                                                {a.status}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                                {course.assignments.length === 0 && <p className="text-muted-foreground text-sm">No assignments.</p>}
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    )
}
