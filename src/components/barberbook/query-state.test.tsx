import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { QueryState } from "@/components/barberbook/query-state"

describe("QueryState", () => {
  it("показывает загрузку, ошибку, пустой список или данные", () => {
    const { rerender } = render(
      <QueryState pending error={null} isEmpty={false} empty={<p>пусто</p>}>
        <p>данные</p>
      </QueryState>
    )
    expect(document.querySelectorAll("[data-slot=skeleton]").length).toBeGreaterThan(0)

    rerender(
      <QueryState
        pending={false}
        error={new Error("сеть")}
        isEmpty={false}
        empty={<p>пусто</p>}
      >
        <p>данные</p>
      </QueryState>
    )
    expect(screen.getByText("сеть")).toBeInTheDocument()

    rerender(
      <QueryState pending={false} error={null} isEmpty empty={<p>пусто</p>}>
        <p>данные</p>
      </QueryState>
    )
    expect(screen.getByText("пусто")).toBeInTheDocument()

    rerender(
      <QueryState pending={false} error={null} isEmpty={false} empty={<p>пусто</p>}>
        <p>данные</p>
      </QueryState>
    )
    expect(screen.getByText("данные")).toBeInTheDocument()
  })
})
