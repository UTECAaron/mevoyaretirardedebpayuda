'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import CreateTaskModal from './create-task-modal'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

interface Task {
  id: number
  title: string
  description: string
  status: string
  priority: string
  due_date: string
  assigned_to: number
}

interface TasksListProps {
  token: string
}

const statusColors: Record<string, string> = {
  'TODO': 'bg-muted/30 text-muted-foreground',
  'IN_PROGRESS': 'bg-accent/30 text-accent',
  'COMPLETED': 'bg-green-500/30 text-green-400',
}

const priorityColors: Record<string, string> = {
  'LOW': 'bg-blue-500/20 text-blue-400',
  'MEDIUM': 'bg-yellow-500/20 text-yellow-400',
  'HIGH': 'bg-orange-500/20 text-orange-400',
  'URGENT': 'bg-red-500/20 text-red-400',
}

export default function TasksList({ token }: TasksListProps) {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [filterStatus, setFilterStatus] = useState<string | null>(null)

  const fetchTasks = async () => {
    try {
      const params = new URLSearchParams()
      if (filterStatus) params.append('status', filterStatus)
      
      const response = await fetch(`${API_URL}/v1/tasks?${params}`, {
        headers: { 'Authorization': `Bearer ${token}` },
      })
      
      if (response.ok) {
        const data = await response.json()
        setTasks(data.tasks)
      }
    } catch (err) {
      console.error('Failed to fetch tasks:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTasks()
  }, [token, filterStatus])

  const handleStatusChange = async (taskId: number, newStatus: string) => {
    try {
      const response = await fetch(`${API_URL}/v1/tasks/${taskId}/status`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
      })
      
      if (response.ok) {
        fetchTasks()
      }
    } catch (err) {
      console.error('Failed to update task status:', err)
    }
  }

  const handleDelete = async (taskId: number) => {
    if (!confirm('Delete this task?')) return

    try {
      const response = await fetch(`${API_URL}/v1/tasks/${taskId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      })
      
      if (response.ok) {
        fetchTasks()
      }
    } catch (err) {
      console.error('Failed to delete task:', err)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex gap-2">
          <Button 
            variant={filterStatus === null ? 'default' : 'outline'}
            onClick={() => setFilterStatus(null)}
            className={filterStatus === null ? 'bg-primary text-primary-foreground' : 'border-border'}
          >
            All
          </Button>
          <Button 
            variant={filterStatus === 'TODO' ? 'default' : 'outline'}
            onClick={() => setFilterStatus('TODO')}
            className={filterStatus === 'TODO' ? 'bg-primary text-primary-foreground' : 'border-border'}
          >
            To Do
          </Button>
          <Button 
            variant={filterStatus === 'IN_PROGRESS' ? 'default' : 'outline'}
            onClick={() => setFilterStatus('IN_PROGRESS')}
            className={filterStatus === 'IN_PROGRESS' ? 'bg-primary text-primary-foreground' : 'border-border'}
          >
            In Progress
          </Button>
          <Button 
            variant={filterStatus === 'COMPLETED' ? 'default' : 'outline'}
            onClick={() => setFilterStatus('COMPLETED')}
            className={filterStatus === 'COMPLETED' ? 'bg-primary text-primary-foreground' : 'border-border'}
          >
            Done
          </Button>
        </div>
        <Button 
          onClick={() => setShowCreateModal(true)}
          className="bg-primary text-primary-foreground hover:bg-primary/90"
        >
          New Task
        </Button>
      </div>

      {showCreateModal && (
        <CreateTaskModal 
          token={token} 
          onClose={() => setShowCreateModal(false)}
          onSuccess={() => {
            setShowCreateModal(false)
            fetchTasks()
          }}
        />
      )}

      {loading ? (
        <p className="text-muted-foreground">Loading tasks...</p>
      ) : tasks.length === 0 ? (
        <Card className="border-border bg-card">
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">No tasks found</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => (
            <Card key={task.id} className="border-border bg-card hover:border-primary/50 transition-colors">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <h3 className="font-semibold text-foreground">{task.title}</h3>
                    <p className="text-sm text-muted-foreground mt-1">{task.description}</p>
                    <div className="flex gap-2 mt-3">
                      <span className={`text-xs px-2 py-1 rounded ${statusColors[task.status]}`}>
                        {task.status.replace('_', ' ')}
                      </span>
                      <span className={`text-xs px-2 py-1 rounded ${priorityColors[task.priority]}`}>
                        {task.priority}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <select
                      value={task.status}
                      onChange={(e) => handleStatusChange(task.id, e.target.value)}
                      className="text-xs bg-input border border-border rounded px-2 py-1 text-foreground"
                    >
                      <option value="TODO">To Do</option>
                      <option value="IN_PROGRESS">In Progress</option>
                      <option value="COMPLETED">Completed</option>
                    </select>
                    <Button 
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(task.id)}
                      className="text-destructive hover:bg-destructive/10"
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
