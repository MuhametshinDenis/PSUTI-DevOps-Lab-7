export function servicesForBarber<
  T extends { id: number; isActive: boolean },
>(services: T[], barber: { serviceIds: number[] } | undefined): T[] {
  if (!barber) {
    return []
  }
  return services.filter(
    (service) => service.isActive && barber.serviceIds.includes(service.id)
  )
}
