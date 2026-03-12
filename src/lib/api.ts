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
const AUTH_TOKEN_KEY = "fleetmaster_token";

type AuthResponse = {
  token: string;
  user: User;
};

function hasStorage() {
  return typeof window !== "undefined" && typeof localStorage !== "undefined";
}

function getStoredToken() {
  if (!hasStorage()) {
    return null;
  }
  return localStorage.getItem(AUTH_TOKEN_KEY);
}

function setStoredToken(token: string) {
  if (!hasStorage()) {
    return;
  }
  localStorage.setItem(AUTH_TOKEN_KEY, token);
}

function clearStoredToken() {
  if (!hasStorage()) {
    return;
  }
  localStorage.removeItem(AUTH_TOKEN_KEY);
}

async function fetchJson<T>(path: string, options?: RequestInit): Promise<T> {
  const token = getStoredToken();

  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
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
  setAuthToken: (token: string) => setStoredToken(token),
  clearAuthToken: () => clearStoredToken(),
  getAuthToken: () => getStoredToken(),

  login: (email: string, password: string) =>
    fetchJson<AuthResponse>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  registerAuth: (name: string, email: string, password: string) =>
    fetchJson<AuthResponse>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    }),

  getCurrentUser: () => fetchJson<User>("/api/auth/me"),

  logout: () => fetchJson<{ success: boolean }>("/api/auth/logout", { method: "POST" }),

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
  createUser: (payload: Partial<User>) =>
    fetchJson<User>("/api/users", { method: "POST", body: JSON.stringify(payload) }),
  createBooking: (payload: Partial<Booking>) =>
    fetchJson<Booking>("/api/bookings", { method: "POST", body: JSON.stringify(payload) }),
  updateBookingStatus: (id: string, status: Booking["status"]) =>
    fetchJson<Booking>(`/api/bookings/${id}`, { method: "PUT", body: JSON.stringify({ status }) }),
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
  updateVehicleStatus: (id: string, status: string) =>
    fetchJson<Vehicle>(`/api/vehicles/${id}`, { method: "PUT", body: JSON.stringify({ status }) }),
};
