import axios from "axios"
import { afterEach, describe, expect, it, vi } from "vitest"
import { createApiClient } from "@/lib/api/client"

afterEach(() => {
  vi.restoreAllMocks()
})

function mockHttp() {
  const http = {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
    put: vi.fn(),
  }
  vi.spyOn(axios, "create").mockReturnValue(http as never)
  return http
}

describe("createApiClient", () => {
  it("кладёт токен в Authorization и ходит в /v1", async () => {
    const http = mockHttp()
    http.get.mockResolvedValue({ data: { status: "ok" } })
    http.post.mockResolvedValue({ data: { accessToken: "t" } })
    http.patch.mockResolvedValue({ data: { id: 4, status: "CONFIRMED" } })
    http.put.mockResolvedValue({ data: { id: 2 } })

    const client = createApiClient("http://localhost:8000", "secret")
    await client.health()
    await client.login({ email: "a@b.c", password: "password" })
    await client.listAppointments({ status: "PENDING" })
    await client.updateAppointmentStatus(4, { status: "CONFIRMED" })
    await client.replaceWorkingHours(2, {
      hours: [{ weekday: 1, startTime: "09:00", endTime: "18:00" }],
    })

    expect(axios.create).toHaveBeenCalledWith({
      baseURL: "http://localhost:8000",
      headers: { Authorization: "Bearer secret" },
    })
    expect(http.get).toHaveBeenCalledWith("/v1/health")
    expect(http.post).toHaveBeenCalledWith("/v1/auth/login", {
      email: "a@b.c",
      password: "password",
    })
    expect(http.get).toHaveBeenCalledWith("/v1/appointments", {
      params: { status: "PENDING" },
    })
    expect(http.patch).toHaveBeenCalledWith("/v1/appointments/4/status", {
      status: "CONFIRMED",
    })
    expect(http.put).toHaveBeenCalledWith("/v1/barbers/2/working-hours", {
      hours: [{ weekday: 1, startTime: "09:00", endTime: "18:00" }],
    })
  })

  it("не ставит заголовок без токена", () => {
    mockHttp()
    createApiClient("http://127.0.0.1:3000", null)
    expect(axios.create).toHaveBeenCalledWith({
      baseURL: "http://127.0.0.1:3000",
      headers: undefined,
    })
  })
})
