import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/auth-context'
import { projectsApi } from '@/services/api'
import { Project } from '@/types'
import Card from '@/components/common/card'
import Button from '@/components/common/button'
import Input from '@/components/common/input'
import Modal from '@/components/common/modal'
import Pagination from '@/components/common/pagination'

export default function ProjectsPage() {
  const { token, logout } = useAuth()
  const navigate = useNavigate()
  const [projects, setProjects] = useState<Project[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(0)
  const [showModal, setShowModal] = useState(false)
  const [formData, setFormData] = useState({ name: '', description: '', status: 'ACTIVE' })
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (!token) {
      navigate('/login')
      return
    }
    loadProjects()
  }, [token, page, search])

  const loadProjects = async () => {
    if (!token) return
    try {
      setIsLoading(true)
      const res = await projectsApi.getAll(token, page, 10, search)
      setProjects(res.projects)
      setTotalPages(res.totalPages)
    } catch (err) {
      console.error('Error loading projects:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!token) return

    try {
      setIsSubmitting(true)
      await projectsApi.create(token, formData)
      setFormData({ name: '', description: '', status: 'ACTIVE' })
      setShowModal(false)
      setPage(1)
      loadProjects()
    } catch (err) {
      console.error('Error creating project:', err)
      alert('Error al crear proyecto')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!token || !confirm('¿Eliminar este proyecto?')) return
    try {
      await projectsApi.delete(token, id)
      loadProjects()
    } catch (err) {
      console.error('Error deleting project:', err)
      alert('Error al eliminar proyecto')
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <div className="bg-card border-b border-border p-4 md:p-6">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <h1 className="text-2xl md:text-3xl font-bold text-primary">Proyectos</h1>
          <div className="flex gap-2">
            <Button variant="primary" onClick={() => setShowModal(true)}>
              + Nuevo Proyecto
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
        <div className="mb-6">
          <Input
            placeholder="Buscar proyectos..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
          />
        </div>

        {isLoading ? (
          <p className="text-muted-foreground text-center py-8">Cargando proyectos...</p>
        ) : projects.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
              {projects.map((project) => (
                <Card key={project.id}>
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-foreground">{project.name}</h3>
                      <p className="text-sm text-muted-foreground mt-1">{project.description}</p>
                    </div>
                    <span className={`px-3 py-1 rounded text-xs font-medium whitespace-nowrap ml-2 ${
                      project.status === 'ACTIVE' ? 'bg-accent/20 text-accent' : project.status === 'ON_HOLD' ? 'bg-yellow-500/20 text-yellow-500' : 'bg-muted/50 text-muted-foreground'
                    }`}>
                      {project.status}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mb-4">
                    {new Date(project.createdAt).toLocaleDateString('es-ES')}
                  </p>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="flex-1">
                      Ver
                    </Button>
                    <Button variant="destructive" size="sm" onClick={() => handleDelete(project.id)}>
                      Eliminar
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
            {totalPages > 1 && <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />}
          </>
        ) : (
          <Card className="text-center py-8">
            <p className="text-muted-foreground mb-4">No hay proyectos</p>
            <Button variant="primary" onClick={() => setShowModal(true)}>
              Crear el primer proyecto
            </Button>
          </Card>
        )}
      </div>

      {/* Modal for creating project */}
      <Modal isOpen={showModal} title="Nuevo Proyecto" onClose={() => setShowModal(false)}>
        <form onSubmit={handleCreate} className="space-y-4">
          <Input
            label="Nombre"
            placeholder="Nombre del proyecto"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />
          <Input
            label="Descripción"
            placeholder="Descripción del proyecto"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Estado</label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              className="w-full px-3 py-2 bg-input border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="ACTIVE">Activo</option>
              <option value="ON_HOLD">En espera</option>
              <option value="COMPLETED">Completado</option>
            </select>
          </div>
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
