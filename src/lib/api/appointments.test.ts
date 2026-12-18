import { describe, expect, it } from "vitest"
import { nextStatuses } from "@/lib/api/appointments"

describe("nextStatuses", () => {
  it("клиент может только отменить ожидающую или подтверждённую запись", () => {
    expect(nextStatuses("PENDING", "CLIENT")).toEqual(["CANCELLED"])
    expect(nextStatuses("CONFIRMED", "CLIENT")).toEqual(["CANCELLED"])
  })

  it("мастер и администратор подтверждают, завершают и отменяют", () => {
    expect(nextStatuses("PENDING", "BARBER")).toEqual([
      "CONFIRMED",
      "CANCELLED",
    ])
    expect(nextStatuses("CONFIRMED", "ADMIN")).toEqual([
      "COMPLETED",
      "CANCELLED",
    ])
  })

  it("из отменённой и завершённой записи перехода нет", () => {
    expect(nextStatuses("CANCELLED", "ADMIN")).toEqual([])
    expect(nextStatuses("COMPLETED", "BARBER")).toEqual([])
  })
})
