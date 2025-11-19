import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/auth-context'
import { tasksApi, projectsApi } from '@/services/api'
import { Task, Project } from '@/types'
import StatsCard from '@/components/dashboard/stats-card'
import Card from '@/components/common/card'
import Button from '@/components/common/button'

export default function DashboardPage() {
  const { user, token, logout } = useAuth()
  const navigate = useNavigate()
  const [tasks, setTasks] = useState<Task[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!token) {
      navigate('/login')
      return
    }

    const loadData = async () => {
      try {
        const [tasksRes, projectsRes] = await Promise.all([
          tasksApi.getAll(token, { limit: 5 }),
          projectsApi.getAll(token, 1, 5),
        ])
        setTasks(tasksRes.tasks)
        setProjects(projectsRes.projects)
      } catch (err) {
        console.error('Error loading dashboard data:', err)
      } finally {
        setIsLoading(false)
      }
    }

    loadData()
  }, [token, navigate])

  const totalTasks = tasks.length
  const completedTasks = tasks.filter((t) => t.status === 'COMPLETED').length
  const pendingTasks = tasks.filter((t) => t.status !== 'COMPLETED').length
  const overdueTasks = tasks.filter((t) => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'COMPLETED').length

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <div className="bg-card border-b border-border p-4 md:p-6">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-primary">Dashboard</h1>
            <p className="text-muted-foreground">Bienvenido, {user?.name}</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => navigate('/profile')}>
              Perfil
            </Button>
            <Button variant="destructive" onClick={handleLogout}>
              Salir
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-4 md:p-8 max-w-7xl mx-auto">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatsCard title="Total de Tareas" value={totalTasks} icon="📊" color="primary" />
          <StatsCard title="Completadas" value={completedTasks} icon="✅" color="accent" />
          <StatsCard title="Pendientes" value={pendingTasks} icon="⏳" color="warning" />
          <StatsCard title="Vencidas" value={overdueTasks} icon="⚠️" color="destructive" />
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Button variant="primary" size="lg" className="w-full" onClick={() => navigate('/tasks/new')}>
            + Nueva Tarea
          </Button>
          <Button variant="secondary" size="lg" className="w-full" onClick={() => navigate('/projects/new')}>
            + Nuevo Proyecto
          </Button>
          <Button variant="outline" size="lg" className="w-full" onClick={() => navigate('/team')}>
            👥 Ver Equipo
          </Button>
        </div>

        {/* Recent Activity & Projects */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Tasks */}
          <Card>
            <h2 className="text-xl font-semibold mb-4 text-foreground flex items-center gap-2">
              📋 Tareas Recientes
            </h2>
            {tasks.length > 0 ? (
              <div className="space-y-3">
                {tasks.slice(0, 5).map((task) => (
                  <div key={task.id} className="p-3 bg-muted rounded-lg">
                    <div className="flex justify-between items-start gap-2">
                      <div className="flex-1">
                        <p className="font-medium text-foreground">{task.title}</p>
                        <p className="text-sm text-muted-foreground">{task.description?.substring(0, 50)}...</p>
                      </div>
                      <span
                        className={`px-2 py-1 rounded text-xs font-medium ${
                          task.status === 'COMPLETED' ? 'bg-accent/20 text-accent' : 'bg-primary/20 text-primary'
                        }`}
                      >
                        {task.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground">No hay tareas. ¡Crea una nueva!</p>
            )}
            <Button variant="outline" className="w-full mt-4" onClick={() => navigate('/tasks')}>
              Ver todas las tareas
            </Button>
          </Card>

          {/* Projects */}
          <Card>
            <h2 className="text-xl font-semibold mb-4 text-foreground flex items-center gap-2">
              📁 Proyectos
            </h2>
            {projects.length > 0 ? (
              <div className="space-y-3">
                {projects.slice(0, 5).map((project) => (
                  <div key={project.id} className="p-3 bg-muted rounded-lg">
                    <div className="flex justify-between items-start gap-2">
                      <div className="flex-1">
                        <p className="font-medium text-foreground">{project.name}</p>
                        <p className="text-sm text-muted-foreground">{project.description?.substring(0, 50)}...</p>
                      </div>
                      <span
                        className={`px-2 py-1 rounded text-xs font-medium ${
                          project.status === 'ACTIVE' ? 'bg-accent/20 text-accent' : 'bg-muted/50 text-muted-foreground'
                        }`}
                      >
                        {project.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground">No hay proyectos. ¡Crea uno nuevo!</p>
            )}
            <Button variant="outline" className="w-full mt-4" onClick={() => navigate('/projects')}>
              Ver todos los proyectos
            </Button>
          </Card>
        </div>
      </div>
    </div>
  )
}
