import type { AppointmentStatus, UserRole } from "@/lib/api/types"

export const ROLE_LABEL: Record<UserRole, string> = {
  CLIENT: "Клиент",
  BARBER: "Мастер",
  ADMIN: "Администратор",
}

export const STATUS_LABEL: Record<AppointmentStatus, string> = {
  PENDING: "Ожидает",
  CONFIRMED: "Подтверждена",
  CANCELLED: "Отменена",
  COMPLETED: "Завершена",
}

export const WEEKDAY_LABEL: Record<number, string> = {
  1: "Понедельник",
  2: "Вторник",
  3: "Среда",
  4: "Четверг",
  5: "Пятница",
  6: "Суббота",
  7: "Воскресенье",
}

export function personName(firstName: string, lastName: string) {
  return `${firstName} ${lastName}`
}

export function formatMoney(price: string) {
  return `${price} ₽`
}

export function formatUtc(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return value
  }
  return `${date.toLocaleString("ru-RU", { timeZone: "UTC" })} UTC`
}
