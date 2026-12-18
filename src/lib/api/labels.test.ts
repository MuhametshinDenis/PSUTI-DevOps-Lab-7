import { describe, expect, it } from "vitest"
import {
  ROLE_LABEL,
  STATUS_LABEL,
  WEEKDAY_LABEL,
  formatMoney,
  formatUtc,
  personName,
} from "@/lib/api/labels"

describe("labels", () => {
  it("подписывает роли, статусы и дни", () => {
    expect(ROLE_LABEL.ADMIN).toBe("Администратор")
    expect(STATUS_LABEL.PENDING).toBe("Ожидает")
    expect(WEEKDAY_LABEL[1]).toBe("Понедельник")
    expect(WEEKDAY_LABEL[7]).toBe("Воскресенье")
  })

  it("форматирует имя, цену и время в UTC", () => {
    expect(personName("Алексей", "Смирнов")).toBe("Алексей Смирнов")
    expect(formatMoney("1500.00")).toBe("1500.00 ₽")
    expect(formatUtc("2024-01-02T03:04:00.000Z")).toMatch(/02\.01\.2024/)
    expect(formatUtc("2024-01-02T03:04:00.000Z")).toMatch(/03:04/)
    expect(formatUtc("2024-01-02T03:04:00.000Z")).toMatch(/UTC$/)
    expect(formatUtc("не дата")).toBe("не дата")
  })
})
