import type {
  Booking,
  BookingTrend,
  Branch,
  DamageReport,
  DashboardStats,
  Driver,
  MaintenanceRecord,
  Payment,
  RevenueByBranch,
  Review,
  User,
  Vehicle,
  VehicleType,
  VehicleTypeDistribution,
} from "@/lib/types";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8787";

async function fetchJson<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options?.headers ?? {}),
    },
    ...options,
  });

  if (!response.ok) {
    throw new Error(`API request failed: ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export const api = {
  getVehicles: () => fetchJson<Vehicle[]>("/api/vehicles"),
  getVehicle: (id: string) => fetchJson<Vehicle>(`/api/vehicles/${id}`),
  getVehicleTypes: () => fetchJson<VehicleType[]>("/api/vehicle-types"),
  getBranches: () => fetchJson<Branch[]>("/api/branches"),
  getReviews: () => fetchJson<Review[]>("/api/reviews"),
  getDrivers: () => fetchJson<Driver[]>("/api/drivers"),
  getBookings: () => fetchJson<Booking[]>("/api/bookings"),
  getPayments: () => fetchJson<Payment[]>("/api/payments"),
  getMaintenanceRecords: () => fetchJson<MaintenanceRecord[]>("/api/maintenance-records"),
  getDamageReports: () => fetchJson<DamageReport[]>("/api/damage-reports"),
  getDashboardStats: () => fetchJson<DashboardStats>("/api/dashboard-stats"),
  getBookingTrends: () => fetchJson<BookingTrend[]>("/api/booking-trends"),
  getVehicleTypeDistribution: () => fetchJson<VehicleTypeDistribution[]>("/api/vehicle-type-distribution"),
  getRevenueByBranch: () => fetchJson<RevenueByBranch[]>("/api/revenue-by-branch"),
  getUsers: () => fetchJson<User[]>("/api/users"),
  getUserByEmail: (email: string) => fetchJson<User | null>(`/api/users?email=${encodeURIComponent(email)}`),
  createUser: (payload: Partial<User>) =>
    fetchJson<User>("/api/users", { method: "POST", body: JSON.stringify(payload) }),
  createBooking: (payload: Partial<Booking>) =>
    fetchJson<Booking>("/api/bookings", { method: "POST", body: JSON.stringify(payload) }),
  createPayment: (payload: Partial<Payment>) =>
    fetchJson<Payment>("/api/payments", { method: "POST", body: JSON.stringify(payload) }),
  createVehicle: (payload: Partial<Vehicle>) =>
    fetchJson<Vehicle>("/api/vehicles", { method: "POST", body: JSON.stringify(payload) }),
  createBranch: (payload: Partial<Branch>) =>
    fetchJson<Branch>("/api/branches", { method: "POST", body: JSON.stringify(payload) }),
  createMaintenanceRecord: (payload: Partial<MaintenanceRecord>) =>
    fetchJson<MaintenanceRecord>("/api/maintenance-records", { method: "POST", body: JSON.stringify(payload) }),
  createDamageReport: (payload: Partial<DamageReport>) =>
    fetchJson<DamageReport>("/api/damage-reports", { method: "POST", body: JSON.stringify(payload) }),
};
