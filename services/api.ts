import { Task, Project, User, TeamMember, TaskFilters } from '@/types'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://cs2031-2025-2-hackathon-2-backend-production.up.railway.app/v1'

// Helper to get auth header
function getAuthHeader(token: string | null) {
  return token ? { Authorization: `Bearer ${token}` } : {}
}

// Helper to handle errors
async function handleResponse(response: Response) {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Error desconocido' }))
    throw new Error(error.message || `Error ${response.status}`)
  }
  if (response.status === 204) return null
  return response.json()
}

// Auth API
export const authApi = {
  register: async (email: string, password: string, name: string) => {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, name }),
    })
    return handleResponse(response)
  },

  login: async (email: string, password: string) => {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
    return handleResponse(response)
  },

  getProfile: async (token: string) => {
    const response = await fetch(`${API_BASE_URL}/auth/profile`, {
      headers: getAuthHeader(token),
    })
    return handleResponse(response)
  },
}

// Projects API
export const projectsApi = {
  getAll: async (token: string, page = 1, limit = 10, search = '') => {
    const params = new URLSearchParams({ page: page.toString(), limit: limit.toString(), search })
    const response = await fetch(`${API_BASE_URL}/projects?${params}`, {
      headers: getAuthHeader(token),
    })
    return handleResponse(response)
  },

  create: async (token: string, data: { name: string; description: string; status: string }) => {
    const response = await fetch(`${API_BASE_URL}/projects`, {
      method: 'POST',
      headers: { ...getAuthHeader(token), 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    return handleResponse(response)
  },

  getById: async (token: string, id: string) => {
    const response = await fetch(`${API_BASE_URL}/projects/${id}`, {
      headers: getAuthHeader(token),
    })
    return handleResponse(response)
  },

  update: async (token: string, id: string, data: Partial<Project>) => {
    const response = await fetch(`${API_BASE_URL}/projects/${id}`, {
      method: 'PUT',
      headers: { ...getAuthHeader(token), 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    return handleResponse(response)
  },

  delete: async (token: string, id: string) => {
    const response = await fetch(`${API_BASE_URL}/projects/${id}`, {
      method: 'DELETE',
      headers: getAuthHeader(token),
    })
    return handleResponse(response)
  },
}

// Tasks API
export const tasksApi = {
  getAll: async (token: string, filters: TaskFilters = {}) => {
    const params = new URLSearchParams()
    if (filters.projectId) params.append('projectId', filters.projectId)
    if (filters.status) params.append('status', filters.status)
    if (filters.priority) params.append('priority', filters.priority)
    if (filters.assignedTo) params.append('assignedTo', filters.assignedTo)
    if (filters.page) params.append('page', filters.page.toString())
    if (filters.limit) params.append('limit', filters.limit.toString())

    const response = await fetch(`${API_BASE_URL}/tasks?${params}`, {
      headers: getAuthHeader(token),
    })
    return handleResponse(response)
  },

  create: async (token: string, data: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    const response = await fetch(`${API_BASE_URL}/tasks`, {
      method: 'POST',
      headers: { ...getAuthHeader(token), 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    return handleResponse(response)
  },

  getById: async (token: string, id: string) => {
    const response = await fetch(`${API_BASE_URL}/tasks/${id}`, {
      headers: getAuthHeader(token),
    })
    return handleResponse(response)
  },

  update: async (token: string, id: string, data: Partial<Task>) => {
    const response = await fetch(`${API_BASE_URL}/tasks/${id}`, {
      method: 'PUT',
      headers: { ...getAuthHeader(token), 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    return handleResponse(response)
  },

  updateStatus: async (token: string, id: string, status: TaskStatus) => {
    const response = await fetch(`${API_BASE_URL}/tasks/${id}/status`, {
      method: 'PATCH',
      headers: { ...getAuthHeader(token), 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
    return handleResponse(response)
  },

  delete: async (token: string, id: string) => {
    const response = await fetch(`${API_BASE_URL}/tasks/${id}`, {
      method: 'DELETE',
      headers: getAuthHeader(token),
    })
    return handleResponse(response)
  },
}

// Team API
export const teamApi = {
  getMembers: async (token: string) => {
    const response = await fetch(`${API_BASE_URL}/team/members`, {
      headers: getAuthHeader(token),
    })
    return handleResponse(response)
  },

  getMemberTasks: async (token: string, memberId: string) => {
    const response = await fetch(`${API_BASE_URL}/team/members/${memberId}/tasks`, {
      headers: getAuthHeader(token),
    })
    return handleResponse(response)
  },
}
