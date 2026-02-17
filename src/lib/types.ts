export interface User {
  id: string;
  name: string;
  email: string;
  role: "admin" | "customer";
  phone?: string;
  avatar?: string;
  createdAt: string;
}

export interface Branch {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  phone: string;
  email: string;
  openingHours: string;
  vehicleCount: number;
}

export interface VehicleType {
  id: string;
  name: string;
  description: string;
  pricePerDay: number;
  pricePerHour: number;
}

export interface Vehicle {
  id: string;
  name: string;
  brand: string;
  model: string;
  year: number;
  type: string;
  typeId: string;
  transmission: "Automatic" | "Manual";
  fuelType: "Petrol" | "Diesel" | "Electric" | "Hybrid";
  seats: number;
  pricePerDay: number;
  pricePerHour: number;
  image: string;
  status: "available" | "rented" | "maintenance";
  branchId: string;
  branchName: string;
  features: string[];
  mileage: number;
  registrationNumber: string;
  rating: number;
  reviewCount: number;
}

export interface Booking {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  vehicleId: string;
  vehicleName: string;
  vehicleImage: string;
  branchId: string;
  branchName: string;
  pickupDate: string;
  returnDate: string;
  pickupTime: string;
  returnTime: string;
  totalDays: number;
  basePrice: number;
  driverFee: number;
  insuranceFee: number;
  totalAmount: number;
  status: "pending" | "confirmed" | "active" | "completed" | "cancelled";
  withDriver: boolean;
  driverId?: string;
  createdAt: string;
}

export interface Payment {
  id: string;
  bookingId: string;
  customerId: string;
  customerName: string;
  amount: number;
  method: "UPI" | "Card" | "Net Banking";
  status: "pending" | "completed" | "failed" | "refunded";
  transactionId: string;
  createdAt: string;
}

export interface MaintenanceRecord {
  id: string;
  vehicleId: string;
  vehicleName: string;
  type: "Routine" | "Repair" | "Inspection";
  description: string;
  cost: number;
  startDate: string;
  endDate?: string;
  status: "scheduled" | "in_progress" | "completed";
  mechanicName: string;
}

export interface DamageReport {
  id: string;
  vehicleId: string;
  vehicleName: string;
  bookingId: string;
  customerId: string;
  customerName: string;
  description: string;
  severity: "minor" | "moderate" | "major";
  repairCost: number;
  images: string[];
  reportedAt: string;
  status: "reported" | "under_review" | "resolved";
}

export interface Insurance {
  id: string;
  vehicleId: string;
  vehicleName: string;
  provider: string;
  policyNumber: string;
  type: "Comprehensive" | "Third Party" | "Basic";
  premium: number;
  startDate: string;
  endDate: string;
  status: "active" | "expired" | "cancelled";
}

export interface Driver {
  id: string;
  name: string;
  phone: string;
  email: string;
  licenseNumber: string;
  experience: number;
  rating: number;
  status: "available" | "on_trip" | "off_duty";
  photo: string;
  pricePerDay: number;
}

export interface Review {
  id: string;
  customerId: string;
  customerName: string;
  vehicleId: string;
  vehicleName: string;
  bookingId: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: "booking" | "payment" | "maintenance" | "general";
  read: boolean;
  createdAt: string;
}

export interface DashboardStats {
  totalVehicles: number;
  availableVehicles: number;
  activeRentals: number;
  monthlyRevenue: number;
  revenueGrowth: number;
  totalCustomers: number;
  customerGrowth: number;
  vehiclesInMaintenance: number;
  pendingBookings: number;
  completedBookings: number;
  averageRating: number;
}

export interface BookingTrend {
  month: string;
  bookings: number;
  revenue: number;
}

export interface VehicleTypeDistribution {
  name: string;
  value: number;
  color: string;
}

export interface RevenueByBranch {
  branch: string;
  revenue: number;
}
