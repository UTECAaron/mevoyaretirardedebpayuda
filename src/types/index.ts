// User types
export interface User {
  id: string
  email: string
  name: string
  createdAt: string
}

export interface AuthResponse {
  token: string
  user: User
}

// Project types
export interface Project {
  id: string
  name: string
  description: string
  status: 'ACTIVE' | 'COMPLETED' | 'ON_HOLD'
  createdAt: string
  updatedAt: string
}

export interface ProjectsResponse {
  projects: Project[]
  totalPages: number
  currentPage: number
}

// Task types
export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'COMPLETED'
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'

export interface Task {
  id: string
  title: string
  description: string
  status: TaskStatus
  priority: TaskPriority
  projectId: string
  assignedTo?: string
  assignedToName?: string
  dueDate?: string
  createdAt: string
  updatedAt: string
}

export interface TasksResponse {
  tasks: Task[]
  totalPages: number
}

export interface TaskFilters {
  projectId?: string
  status?: TaskStatus
  priority?: TaskPriority
  assignedTo?: string
  page?: number
  limit?: number
}

// Team types
export interface TeamMember {
  id: string
  name: string
  email: string
}

export interface TeamMembersResponse {
  members: TeamMember[]
}

// API Error type
export interface ApiError {
  message: string
  status: number
}
