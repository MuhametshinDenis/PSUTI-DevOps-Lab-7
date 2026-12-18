import axios from "axios"
import type {
  AppointmentResponseDto,
  AuthResponseDto,
  BarberResponseDto,
  CreateAppointmentDto,
  CreateBarberDto,
  CreateServiceDto,
  HealthResponseDto,
  ListAppointmentsQuery,
  LoginDto,
  RegisterDto,
  ReplaceWorkingHoursDto,
  ServiceResponseDto,
  SetBarberServicesDto,
  UpdateAppointmentStatusDto,
  UpdateBarberDto,
  UpdateServiceDto,
  UserResponseDto,
} from "@/lib/api/types"

export function createApiClient(baseUrl: string, token: string | null) {
  const http = axios.create({
    baseURL: baseUrl,
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  })

  return {
    health: async () => {
      const response = await http.get<HealthResponseDto>("/v1/health")
      return response.data
    },
    register: async (body: RegisterDto) => {
      const response = await http.post<AuthResponseDto>(
        "/v1/auth/register",
        body
      )
      return response.data
    },
    login: async (body: LoginDto) => {
      const response = await http.post<AuthResponseDto>("/v1/auth/login", body)
      return response.data
    },
    me: async () => {
      const response = await http.get<UserResponseDto>("/v1/auth/me")
      return response.data
    },
    listUsers: async () => {
      const response = await http.get<UserResponseDto[]>("/v1/users")
      return response.data
    },
    listServices: async () => {
      const response = await http.get<ServiceResponseDto[]>("/v1/services")
      return response.data
    },
    createService: async (body: CreateServiceDto) => {
      const response = await http.post<ServiceResponseDto>("/v1/services", body)
      return response.data
    },
    updateService: async (id: number, body: UpdateServiceDto) => {
      const response = await http.patch<ServiceResponseDto>(
        `/v1/services/${id}`,
        body
      )
      return response.data
    },
    listBarbers: async () => {
      const response = await http.get<BarberResponseDto[]>("/v1/barbers")
      return response.data
    },
    createBarber: async (body: CreateBarberDto) => {
      const response = await http.post<BarberResponseDto>("/v1/barbers", body)
      return response.data
    },
    updateBarber: async (id: number, body: UpdateBarberDto) => {
      const response = await http.patch<BarberResponseDto>(
        `/v1/barbers/${id}`,
        body
      )
      return response.data
    },
    replaceWorkingHours: async (id: number, body: ReplaceWorkingHoursDto) => {
      const response = await http.put<BarberResponseDto>(
        `/v1/barbers/${id}/working-hours`,
        body
      )
      return response.data
    },
    replaceBarberServices: async (id: number, body: SetBarberServicesDto) => {
      const response = await http.put<BarberResponseDto>(
        `/v1/barbers/${id}/services`,
        body
      )
      return response.data
    },
    listAppointments: async (query: ListAppointmentsQuery) => {
      const response = await http.get<AppointmentResponseDto[]>(
        "/v1/appointments",
        { params: query }
      )
      return response.data
    },
    createAppointment: async (body: CreateAppointmentDto) => {
      const response = await http.post<AppointmentResponseDto>(
        "/v1/appointments",
        body
      )
      return response.data
    },
    updateAppointmentStatus: async (
      id: number,
      body: UpdateAppointmentStatusDto
    ) => {
      const response = await http.patch<AppointmentResponseDto>(
        `/v1/appointments/${id}/status`,
        body
      )
      return response.data
    },
  }
}

export type ApiClient = ReturnType<typeof createApiClient>
