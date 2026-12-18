import { describe, expect, it } from "vitest"
import { servicesForBarber } from "@/lib/api/booking"

const services = [
  { id: 1, name: "Стрижка", isActive: true },
  { id: 2, name: "Борода", isActive: true },
  { id: 3, name: "Архив", isActive: false },
]

describe("servicesForBarber", () => {
  it("оставляет только активные услуги выбранного мастера", () => {
    expect(servicesForBarber(services, { serviceIds: [1, 3] })).toEqual([
      { id: 1, name: "Стрижка", isActive: true },
    ])
  })

  it("без мастера услуг нет", () => {
    expect(servicesForBarber(services, undefined)).toEqual([])
  })
})
