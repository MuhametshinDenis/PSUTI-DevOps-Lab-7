import { AxiosError } from "axios"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"
import { ServerForm, ServerGate } from "@/components/barberbook/server-form"
import { SessionProvider } from "@/components/barberbook/session"
import { Toaster } from "@/components/ui/toast"

const { health } = vi.hoisted(() => ({ health: vi.fn() }))

vi.mock("@/lib/api/client", () => ({
  createApiClient: () => ({ health }),
}))

afterEach(() => {
  localStorage.clear()
  health.mockReset()
})

function renderGate() {
  return render(
    <SessionProvider>
      <Toaster>
        <ServerGate>
          <p>рабочее место</p>
        </ServerGate>
      </Toaster>
    </SessionProvider>
  )
}

describe("ServerGate", () => {
  it("просит адрес и сохраняет origin после успешного health", async () => {
    health.mockResolvedValue({ status: "ok" })
    const user = userEvent.setup()
    renderGate()

    expect(screen.getByText("Сервер не выбран")).toBeInTheDocument()
    const input = screen.getByLabelText("Базовый URL")
    await user.clear(input)
    await user.type(input, "http://localhost:8000/v1/health")
    await user.click(screen.getByRole("button", { name: "Подключить" }))

    expect(await screen.findByText("рабочее место")).toBeInTheDocument()
    expect(localStorage.getItem("barberbook.apiUrl")).toBe(
      "http://localhost:8000"
    )
    expect(health).toHaveBeenCalledOnce()
  })

  it("не сохраняет адрес, если это не BarberBook или сервер молчит", async () => {
    health.mockResolvedValueOnce({ status: "down" })
    const user = userEvent.setup()
    renderGate()

    await user.click(screen.getByRole("button", { name: "Подключить" }))
    expect(
      await screen.findByText("Сервер ответил, но это не BarberBook API")
    ).toBeInTheDocument()
    expect(localStorage.getItem("barberbook.apiUrl")).toBeNull()

    health.mockRejectedValueOnce(new AxiosError("Network Error"))
    await user.click(screen.getByRole("button", { name: "Подключить" }))
    expect(await screen.findByText(/Сервер не отвечает/)).toBeInTheDocument()
    expect(localStorage.getItem("barberbook.apiUrl")).toBeNull()
  })

  it("показывает ошибку разбора адреса и не вызывает API", async () => {
    const user = userEvent.setup()
    render(
      <SessionProvider>
        <ServerForm />
      </SessionProvider>
    )

    const input = screen.getByLabelText("Базовый URL")
    await user.clear(input)
    await user.type(input, "ftp://localhost:8000")
    await user.click(screen.getByRole("button", { name: "Подключить" }))

    expect(await screen.findByText(/http/)).toBeInTheDocument()
    expect(health).not.toHaveBeenCalled()
    expect(localStorage.getItem("barberbook.apiUrl")).toBeNull()
  })
})
