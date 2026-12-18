export type UserRole = "CLIENT" | "BARBER" | "ADMIN"

export type AppointmentStatus =
  "PENDING" | "CONFIRMED" | "CANCELLED" | "COMPLETED"

export interface ApiErrorDto {
  statusCode: number
  message: string | string[]
  error: string
}

export interface UserResponseDto {
  id: number
  email: string
  firstName: string
  lastName: string
  phone: string | null
  role: UserRole
  createdAt: string
  updatedAt: string
}

export interface RegisterDto {
  email: string
  password: string
  firstName: string
  lastName: string
  phone?: string
}

export interface LoginDto {
  email: string
  password: string
}

export interface AuthResponseDto {
  user: UserResponseDto
  accessToken: string
}

export interface ServiceResponseDto {
  id: number
  name: string
  description: string | null
  durationMinutes: number
  price: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface CreateServiceDto {
  name: string
  description?: string
  durationMinutes: number
  price: number
}

export interface UpdateServiceDto {
  name?: string
  description?: string
  durationMinutes?: number
  price?: number
  isActive?: boolean
}

export interface WorkingHourResponseDto {
  weekday: number
  startTime: string
  endTime: string
}

export interface BarberResponseDto {
  id: number
  userId: number
  firstName: string
  lastName: string
  bio: string | null
  isActive: boolean
  serviceIds: number[]
  workingHours: WorkingHourResponseDto[]
  createdAt: string
  updatedAt: string
}

export interface CreateBarberDto {
  userId: number
  bio?: string
}

export interface UpdateBarberDto {
  bio?: string
  isActive?: boolean
}

export interface WorkingHourItemDto {
  weekday: number
  startTime: string
  endTime: string
}

export interface ReplaceWorkingHoursDto {
  hours: WorkingHourItemDto[]
}

export interface SetBarberServicesDto {
  serviceIds: number[]
}

export interface CreateAppointmentDto {
  barberId: number
  serviceId: number
  startsAt: string
  note?: string
}

export interface AppointmentResponseDto {
  id: number
  clientId: number
  clientName: string
  barberId: number
  barberName: string
  serviceId: number
  serviceName: string
  startsAt: string
  endsAt: string
  status: AppointmentStatus
  note: string | null
  price: string
  durationMinutes: number
  createdAt: string
  updatedAt: string
}

export interface UpdateAppointmentStatusDto {
  status: AppointmentStatus
}

export interface ListAppointmentsQuery {
  status?: AppointmentStatus
  barberId?: number
  clientId?: number
}

export interface HealthResponseDto {
  status: string
}
