import type { AppointmentStatus, UserRole } from "@/lib/api/types"

export function nextStatuses(
  status: AppointmentStatus,
  role: UserRole
): AppointmentStatus[] {
  if (status === "PENDING") {
    return role === "CLIENT" ? ["CANCELLED"] : ["CONFIRMED", "CANCELLED"]
  }
  if (status === "CONFIRMED") {
    return role === "CLIENT" ? ["CANCELLED"] : ["COMPLETED", "CANCELLED"]
  }
  return []
}
