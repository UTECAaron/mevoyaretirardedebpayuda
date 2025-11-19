import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/auth-context'
import { tasksApi, projectsApi, teamApi } from '@/services/api'
import { Task, Project, TeamMember, TaskStatus, TaskPriority } from '@/types'
import Card from '@/components/common/card'
import Button from '@/components/common/button'
import Input from '@/components/common/input'
import Select from '@/components/common/select'
import Modal from '@/components/common/modal'
import Pagination from '@/components/common/pagination'

export default function TasksPage() {
  const { token, logout } = useAuth()
  const navigate = useNavigate()
  const [tasks, setTasks] = useState<Task[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(0)
  const [showModal, setShowModal] = useState(false)

  // Filters
  const [filters, setFilters] = useState({
    projectId: '',
    status: '' as TaskStatus | '',
    priority: '' as TaskPriority | '',
    assignedTo: '',
  })

  // Form data
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    projectId: '',
    priority: 'MEDIUM' as TaskPriority,
    dueDate: '',
    assignedTo: '',
  })

  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (!token) {
      navigate('/login')
      return
    }
    loadData()
  }, [token, page, filters])

  const loadData = async () => {
    if (!token) return
    try {
      setIsLoading(true)
      const [tasksRes, projectsRes, teamRes] = await Promise.all([
        tasksApi.getAll(token, { ...filters, page, limit: 10 }),
        projectsApi.getAll(token, 1, 100),
        teamApi.getMembers(token),
      ])
      setTasks(tasksRes.tasks)
      setTotalPages(tasksRes.totalPages)
      setProjects(projectsRes.projects)
      setTeamMembers(teamRes.members)
    } catch (err) {
      console.error('Error loading data:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!token) return

    try {
      setIsSubmitting(true)
      await tasksApi.create(token, {
        title: formData.title,
        description: formData.description,
        projectId: formData.projectId || undefined,
        priority: formData.priority,
        dueDate: formData.dueDate || undefined,
        assignedTo: formData.assignedTo || undefined,
        status: 'TODO',
      })
      setFormData({
        title: '',
        description: '',
        projectId: '',
        priority: 'MEDIUM',
        dueDate: '',
        assignedTo: '',
      })
      setShowModal(false)
      setPage(1)
      loadData()
    } catch (err) {
      console.error('Error creating task:', err)
      alert('Error al crear tarea')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleStatusChange = async (taskId: string, newStatus: TaskStatus) => {
    if (!token) return
    try {
      await tasksApi.updateStatus(token, taskId, newStatus)
      loadData()
    } catch (err) {
      console.error('Error updating task status:', err)
      alert('Error al actualizar tarea')
    }
  }

  const handleDelete = async (id: string) => {
    if (!token || !confirm('¿Eliminar esta tarea?')) return
    try {
      await tasksApi.delete(token, id)
      loadData()
    } catch (err) {
      console.error('Error deleting task:', err)
      alert('Error al eliminar tarea')
    }
  }

  const getStatusColor = (status: TaskStatus) => {
    switch (status) {
      case 'COMPLETED':
        return 'bg-accent/20 text-accent'
      case 'IN_PROGRESS':
        return 'bg-yellow-500/20 text-yellow-500'
      case 'TODO':
        return 'bg-primary/20 text-primary'
    }
  }

  const getPriorityColor = (priority: TaskPriority) => {
    switch (priority) {
      case 'URGENT':
        return 'bg-destructive/20 text-destructive'
      case 'HIGH':
        return 'bg-orange-500/20 text-orange-500'
      case 'MEDIUM':
        return 'bg-yellow-500/20 text-yellow-500'
      case 'LOW':
        return 'bg-muted/50 text-muted-foreground'
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <div className="bg-card border-b border-border p-4 md:p-6">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <h1 className="text-2xl md:text-3xl font-bold text-primary">Tareas</h1>
          <div className="flex gap-2">
            <Button variant="primary" onClick={() => setShowModal(true)}>
              + Nueva Tarea
            </Button>
            <Button variant="outline" onClick={() => navigate('/dashboard')}>
              Dashboard
            </Button>
            <Button variant="destructive" onClick={() => { logout(); navigate('/login'); }}>
              Salir
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 md:p-8 max-w-7xl mx-auto">
        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Select
            label="Proyecto"
            value={filters.projectId}
            onChange={(e) => {
              setFilters({ ...filters, projectId: e.target.value })
              setPage(1)
            }}
            options={projects.map((p) => ({ value: p.id, label: p.name }))}
          />
          <Select
            label="Estado"
            value={filters.status}
            onChange={(e) => {
              setFilters({ ...filters, status: e.target.value as TaskStatus | '' })
              setPage(1)
            }}
            options={[
              { value: 'TODO', label: 'Por hacer' },
              { value: 'IN_PROGRESS', label: 'En progreso' },
              { value: 'COMPLETED', label: 'Completada' },
            ]}
          />
          <Select
            label="Prioridad"
            value={filters.priority}
            onChange={(e) => {
              setFilters({ ...filters, priority: e.target.value as TaskPriority | '' })
              setPage(1)
            }}
            options={[
              { value: 'LOW', label: 'Baja' },
              { value: 'MEDIUM', label: 'Media' },
              { value: 'HIGH', label: 'Alta' },
              { value: 'URGENT', label: 'Urgente' },
            ]}
          />
          <Select
            label="Asignado a"
            value={filters.assignedTo}
            onChange={(e) => {
              setFilters({ ...filters, assignedTo: e.target.value })
              setPage(1)
            }}
            options={teamMembers.map((m) => ({ value: m.id, label: m.name }))}
          />
        </div>

        {/* Tasks List */}
        {isLoading ? (
          <p className="text-muted-foreground text-center py-8">Cargando tareas...</p>
        ) : tasks.length > 0 ? (
          <>
            <div className="space-y-3 mb-8">
              {tasks.map((task) => (
                <Card key={task.id} className="flex items-start justify-between p-4">
                  <div className="flex-1">
                    <h3 className="font-semibold text-foreground text-lg">{task.title}</h3>
                    <p className="text-sm text-muted-foreground mt-1">{task.description}</p>
                    <div className="flex flex-wrap gap-2 mt-3">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(task.status)}`}>
                        {task.status}
                      </span>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${getPriorityColor(task.priority)}`}>
                        {task.priority}
                      </span>
                      {task.dueDate && (
                        <span className="px-2 py-1 bg-muted rounded text-xs text-muted-foreground">
                          {new Date(task.dueDate).toLocaleDateString('es-ES')}
                        </span>
                      )}
                      {task.assignedToName && (
                        <span className="px-2 py-1 bg-accent/20 text-accent rounded text-xs">
                          {task.assignedToName}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2 ml-4">
                    <select
                      value={task.status}
                      onChange={(e) => handleStatusChange(task.id, e.target.value as TaskStatus)}
                      className="px-2 py-1 bg-input border border-border rounded text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                      <option value="TODO">Por hacer</option>
                      <option value="IN_PROGRESS">En progreso</option>
                      <option value="COMPLETED">Completada</option>
                    </select>
                    <Button variant="destructive" size="sm" onClick={() => handleDelete(task.id)}>
                      ✕
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
            {totalPages > 1 && <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />}
          </>
        ) : (
          <Card className="text-center py-8">
            <p className="text-muted-foreground mb-4">No hay tareas</p>
            <Button variant="primary" onClick={() => setShowModal(true)}>
              Crear la primera tarea
            </Button>
          </Card>
        )}
      </div>

      {/* Modal for creating task */}
      <Modal isOpen={showModal} title="Nueva Tarea" onClose={() => setShowModal(false)}>
        <form onSubmit={handleCreate} className="space-y-4">
          <Input
            label="Título"
            placeholder="Título de la tarea"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            required
          />
          <Input
            label="Descripción"
            placeholder="Descripción de la tarea"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />
          <Select
            label="Proyecto"
            value={formData.projectId}
            onChange={(e) => setFormData({ ...formData, projectId: e.target.value })}
            options={projects.map((p) => ({ value: p.id, label: p.name }))}
          />
          <Select
            label="Prioridad"
            value={formData.priority}
            onChange={(e) => setFormData({ ...formData, priority: e.target.value as TaskPriority })}
            options={[
              { value: 'LOW', label: 'Baja' },
              { value: 'MEDIUM', label: 'Media' },
              { value: 'HIGH', label: 'Alta' },
              { value: 'URGENT', label: 'Urgente' },
            ]}
          />
          <Input
            label="Fecha límite"
            type="date"
            value={formData.dueDate}
            onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
          />
          <Select
            label="Asignar a"
            value={formData.assignedTo}
            onChange={(e) => setFormData({ ...formData, assignedTo: e.target.value })}
            options={teamMembers.map((m) => ({ value: m.id, label: m.name }))}
          />
          <div className="flex gap-2">
            <Button type="submit" variant="primary" className="flex-1" isLoading={isSubmitting}>
              Crear
            </Button>
            <Button type="button" variant="outline" className="flex-1" onClick={() => setShowModal(false)}>
              Cancelar
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
