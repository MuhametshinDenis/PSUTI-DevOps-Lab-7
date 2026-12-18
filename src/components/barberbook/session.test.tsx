import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it } from "vitest"
import { SessionProvider, useSession } from "@/components/barberbook/session"

function Probe() {
  const session = useSession()
  return (
    <div>
      <span>{session.apiUrl ?? "нет адреса"}</span>
      <span>{session.token ?? "нет токена"}</span>
      <button type="button" onClick={() => session.saveApiUrl("http://localhost:8000/v1")}>
        сохранить адрес
      </button>
      <button type="button" onClick={() => session.saveToken("secret")}>
        сохранить токен
      </button>
      <button
        type="button"
        onClick={() => session.saveApiUrl("http://127.0.0.1:8000")}
      >
        сменить адрес
      </button>
      <button type="button" onClick={() => session.clearApiUrl()}>
        сбросить
      </button>
    </div>
  )
}

afterEach(() => {
  localStorage.clear()
})

describe("SessionProvider", () => {
  it("нормализует адрес, а смена origin сбрасывает токен", async () => {
    const user = userEvent.setup()
    render(
      <SessionProvider>
        <Probe />
      </SessionProvider>
    )

    await user.click(screen.getByRole("button", { name: "сохранить адрес" }))
    await user.click(screen.getByRole("button", { name: "сохранить токен" }))
    expect(screen.getByText("http://localhost:8000")).toBeInTheDocument()
    expect(screen.getByText("secret")).toBeInTheDocument()
    expect(localStorage.getItem("barberbook.apiUrl")).toBe(
      "http://localhost:8000"
    )

    await user.click(screen.getByRole("button", { name: "сменить адрес" }))
    expect(screen.getByText("http://127.0.0.1:8000")).toBeInTheDocument()
    expect(screen.getByText("нет токена")).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: "сбросить" }))
    expect(screen.getByText("нет адреса")).toBeInTheDocument()
    expect(localStorage.getItem("barberbook.apiUrl")).toBeNull()
  })

  it("тот же origin не сбрасывает токен", async () => {
    const user = userEvent.setup()
    render(
      <SessionProvider>
        <Probe />
      </SessionProvider>
    )

    await user.click(screen.getByRole("button", { name: "сохранить адрес" }))
    await user.click(screen.getByRole("button", { name: "сохранить токен" }))
    await user.click(screen.getByRole("button", { name: "сохранить адрес" }))
    expect(screen.getByText("secret")).toBeInTheDocument()
  })

  it("требует SessionProvider", () => {
    expect(() => render(<Probe />)).toThrow(/SessionProvider/)
  })
})
