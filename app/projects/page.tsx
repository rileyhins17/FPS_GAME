// app/projects/page.tsx
'use client'

import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Plus } from 'lucide-react'

// --- Components ---

function AddProjectForm({ onClose }: { onClose: () => void }) {
    const queryClient = useQueryClient()
    const [title, setTitle] = useState('')
    const [description, setDescription] = useState('')
    const [status, setStatus] = useState('IDEA')

    const mutation = useMutation({
        mutationFn: async (data: any) => {
            await fetch('/api/projects', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            })
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['projects'] })
            onClose()
        }
    })

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        mutation.mutate({ title, description, status })
    }

    return (
        <Card className="mb-6">
            <CardHeader><CardTitle>New Project Idea</CardTitle></CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <Label>Title</Label>
                        <Input value={title} onChange={e => setTitle(e.target.value)} required />
                    </div>
                    <div>
                        <Label>Description</Label>
                        <Input value={description} onChange={e => setDescription(e.target.value)} />
                    </div>
                    <div>
                        <Label>Status</Label>
                        <select
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                            value={status}
                            onChange={e => setStatus(e.target.value)}
                        >
                            <option value="IDEA">Idea</option>
                            <option value="PLANNING">Planning</option>
                            <option value="IN_PROGRESS">In Progress</option>
                            <option value="DONE">Done</option>
                        </select>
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

function ProjectCard({ project }: { project: any }) {
    const queryClient = useQueryClient()
    const [newTaskTitle, setNewTaskTitle] = useState('')

    const addTaskMutation = useMutation({
        mutationFn: async () => {
             await fetch('/api/projects', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ projectIdeaId: project.id, title: newTaskTitle })
            })
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['projects'] })
            setNewTaskTitle('')
        }
    })

    const toggleTaskMutation = useMutation({
         mutationFn: async ({ taskId, status }: { taskId: string, status: string }) => {
             await fetch('/api/projects', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ taskId, status })
            })
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['projects'] })
        }
    })

    const moveProjectMutation = useMutation({
        mutationFn: async (status: string) => {
            await fetch('/api/projects', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ projectId: project.id, status })
            })
        },
        onSuccess: () => {
             queryClient.invalidateQueries({ queryKey: ['projects'] })
        }
    })

    return (
        <Card className="mb-4">
            <CardHeader className="pb-2">
                <CardTitle className="text-base flex justify-between">
                    {project.title}
                    <select
                        className="text-xs font-normal border rounded px-1"
                        value={project.status}
                        onChange={(e) => moveProjectMutation.mutate(e.target.value)}
                    >
                        <option value="IDEA">Idea</option>
                        <option value="PLANNING">Planning</option>
                        <option value="IN_PROGRESS">Doing</option>
                        <option value="DONE">Done</option>
                    </select>
                </CardTitle>
                <CardDescription className="text-xs">{project.description}</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-2 mb-3">
                    {project.tasks.map((task: any) => (
                        <div key={task.id} className="flex items-center space-x-2 text-sm">
                            <input
                                type="checkbox"
                                checked={task.status === 'DONE'}
                                onChange={(e) => toggleTaskMutation.mutate({ taskId: task.id, status: e.target.checked ? 'DONE' : 'TODO' })}
                            />
                            <span className={task.status === 'DONE' ? 'line-through text-muted-foreground' : ''}>
                                {task.title}
                            </span>
                        </div>
                    ))}
                </div>
                <div className="flex gap-2">
                    <Input
                        placeholder="New task..."
                        className="h-7 text-xs"
                        value={newTaskTitle}
                        onChange={(e) => setNewTaskTitle(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') addTaskMutation.mutate() }}
                    />
                    <Button size="sm" variant="ghost" className="h-7" onClick={() => addTaskMutation.mutate()}>
                        <Plus className="h-3 w-3" />
                    </Button>
                </div>
            </CardContent>
        </Card>
    )
}

export default function ProjectsPage() {
    const [showAddForm, setShowAddForm] = useState(false)
    const { data: projects, isLoading } = useQuery({
        queryKey: ['projects'],
        queryFn: async () => (await fetch('/api/projects')).json()
    })

    if (isLoading) return <div>Loading...</div>

    const columns = [
        { id: 'IDEA', label: 'Ideas' },
        { id: 'PLANNING', label: 'Planning' },
        { id: 'IN_PROGRESS', label: 'In Progress' },
        { id: 'DONE', label: 'Done' }
    ]

    return (
        <div className="space-y-6 h-full flex flex-col">
            <div className="flex justify-between items-center flex-none">
                <h1 className="text-3xl font-bold">Automation & Projects</h1>
                <Button onClick={() => setShowAddForm(!showAddForm)}>
                    <Plus className="mr-2 h-4 w-4" /> New Project
                </Button>
            </div>

            {showAddForm && <AddProjectForm onClose={() => setShowAddForm(false)} />}

            <div className="flex-1 overflow-x-auto">
                <div className="flex gap-4 min-w-[1000px] h-full">
                    {columns.map(col => (
                        <div key={col.id} className="flex-1 min-w-[240px] bg-muted/30 p-4 rounded-lg">
                            <h3 className="font-semibold mb-4 text-sm text-muted-foreground uppercase tracking-wider">
                                {col.label}
                            </h3>
                            <div className="space-y-4">
                                {projects
                                    ?.filter((p: any) => p.status === col.id)
                                    .map((p: any) => <ProjectCard key={p.id} project={p} />)
                                }
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
