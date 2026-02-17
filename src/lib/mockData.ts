// Mock Data for Vehicle Rental & Fleet Management System

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'customer';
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
  transmission: 'Automatic' | 'Manual';
  fuelType: 'Petrol' | 'Diesel' | 'Electric' | 'Hybrid';
  seats: number;
  pricePerDay: number;
  pricePerHour: number;
  image: string;
  status: 'available' | 'rented' | 'maintenance';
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
  status: 'pending' | 'confirmed' | 'active' | 'completed' | 'cancelled';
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
  method: 'UPI' | 'Card' | 'Net Banking';
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  transactionId: string;
  createdAt: string;
}

export interface MaintenanceRecord {
  id: string;
  vehicleId: string;
  vehicleName: string;
  type: 'Routine' | 'Repair' | 'Inspection';
  description: string;
  cost: number;
  startDate: string;
  endDate?: string;
  status: 'scheduled' | 'in_progress' | 'completed';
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
  severity: 'minor' | 'moderate' | 'major';
  repairCost: number;
  images: string[];
  reportedAt: string;
  status: 'reported' | 'under_review' | 'resolved';
}

export interface Insurance {
  id: string;
  vehicleId: string;
  vehicleName: string;
  provider: string;
  policyNumber: string;
  type: 'Comprehensive' | 'Third Party' | 'Basic';
  premium: number;
  startDate: string;
  endDate: string;
  status: 'active' | 'expired' | 'cancelled';
}

export interface Driver {
  id: string;
  name: string;
  phone: string;
  email: string;
  licenseNumber: string;
  experience: number;
  rating: number;
  status: 'available' | 'on_trip' | 'off_duty';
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
  type: 'booking' | 'payment' | 'maintenance' | 'general';
  read: boolean;
  createdAt: string;
}

// Mock Users
export const users: User[] = [
  { id: '1', name: 'John Admin', email: 'admin@fleetmaster.com', role: 'admin', phone: '+1 234 567 890', createdAt: '2024-01-15' },
  { id: '2', name: 'Sarah Customer', email: 'sarah@email.com', role: 'customer', phone: '+1 345 678 901', createdAt: '2024-02-20' },
  { id: '3', name: 'Mike Johnson', email: 'mike@email.com', role: 'customer', phone: '+1 456 789 012', createdAt: '2024-03-10' },
  { id: '4', name: 'Emily Davis', email: 'emily@email.com', role: 'customer', phone: '+1 567 890 123', createdAt: '2024-03-25' },
];

// Mock Branches
export const branches: Branch[] = [
  { id: '1', name: 'Downtown Hub', address: '123 Main Street', city: 'New York', state: 'NY', phone: '+1 212 555 0100', email: 'downtown@fleetmaster.com', openingHours: '8:00 AM - 8:00 PM', vehicleCount: 45 },
  { id: '2', name: 'Airport Terminal', address: 'JFK Airport Terminal 4', city: 'New York', state: 'NY', phone: '+1 212 555 0200', email: 'airport@fleetmaster.com', openingHours: '24/7', vehicleCount: 60 },
  { id: '3', name: 'Brooklyn Center', address: '456 Atlantic Ave', city: 'Brooklyn', state: 'NY', phone: '+1 718 555 0300', email: 'brooklyn@fleetmaster.com', openingHours: '7:00 AM - 9:00 PM', vehicleCount: 35 },
  { id: '4', name: 'Manhattan Midtown', address: '789 5th Avenue', city: 'New York', state: 'NY', phone: '+1 212 555 0400', email: 'midtown@fleetmaster.com', openingHours: '8:00 AM - 10:00 PM', vehicleCount: 50 },
];

// Mock Vehicle Types
export const vehicleTypes: VehicleType[] = [
  { id: '1', name: 'Economy', description: 'Fuel-efficient compact cars', pricePerDay: 45, pricePerHour: 8 },
  { id: '2', name: 'Sedan', description: 'Comfortable mid-size sedans', pricePerDay: 65, pricePerHour: 12 },
  { id: '3', name: 'SUV', description: 'Spacious sport utility vehicles', pricePerDay: 95, pricePerHour: 18 },
  { id: '4', name: 'Luxury', description: 'Premium luxury vehicles', pricePerDay: 150, pricePerHour: 28 },
  { id: '5', name: 'Van', description: 'Multi-passenger vans', pricePerDay: 120, pricePerHour: 22 },
];

// Mock Vehicles
export const vehicles: Vehicle[] = [
  {
    id: '1', name: 'Toyota Camry', brand: 'Toyota', model: 'Camry', year: 2024, type: 'Sedan', typeId: '2',
    transmission: 'Automatic', fuelType: 'Hybrid', seats: 5, pricePerDay: 65, pricePerHour: 12,
    image: 'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=800',
    status: 'available', branchId: '1', branchName: 'Downtown Hub',
    features: ['GPS Navigation', 'Bluetooth', 'Backup Camera', 'Apple CarPlay', 'Heated Seats'],
    mileage: 15420, registrationNumber: 'NYC-1234', rating: 4.8, reviewCount: 124
  },
  {
    id: '2', name: 'Honda CR-V', brand: 'Honda', model: 'CR-V', year: 2024, type: 'SUV', typeId: '3',
    transmission: 'Automatic', fuelType: 'Petrol', seats: 5, pricePerDay: 95, pricePerHour: 18,
    image: 'https://images.unsplash.com/photo-1568844293986-ca047c5dbe5c?w=800',
    status: 'available', branchId: '1', branchName: 'Downtown Hub',
    features: ['GPS Navigation', 'Sunroof', 'Leather Seats', 'Lane Assist', 'Wireless Charging'],
    mileage: 8200, registrationNumber: 'NYC-2345', rating: 4.9, reviewCount: 89
  },
  {
    id: '3', name: 'BMW 5 Series', brand: 'BMW', model: '530i', year: 2024, type: 'Luxury', typeId: '4',
    transmission: 'Automatic', fuelType: 'Petrol', seats: 5, pricePerDay: 150, pricePerHour: 28,
    image: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800',
    status: 'rented', branchId: '2', branchName: 'Airport Terminal',
    features: ['Premium Sound', 'Massage Seats', 'Night Vision', 'Head-up Display', 'Ambient Lighting'],
    mileage: 5600, registrationNumber: 'NYC-3456', rating: 4.9, reviewCount: 56
  },
  {
    id: '4', name: 'Hyundai Elantra', brand: 'Hyundai', model: 'Elantra', year: 2023, type: 'Economy', typeId: '1',
    transmission: 'Automatic', fuelType: 'Petrol', seats: 5, pricePerDay: 45, pricePerHour: 8,
    image: 'https://images.unsplash.com/photo-1619682817481-e994891cd1f5?w=800',
    status: 'available', branchId: '3', branchName: 'Brooklyn Center',
    features: ['Bluetooth', 'USB Charging', 'Backup Camera', 'Cruise Control'],
    mileage: 22100, registrationNumber: 'NYC-4567', rating: 4.6, reviewCount: 203
  },
  {
    id: '5', name: 'Tesla Model 3', brand: 'Tesla', model: 'Model 3', year: 2024, type: 'Sedan', typeId: '2',
    transmission: 'Automatic', fuelType: 'Electric', seats: 5, pricePerDay: 120, pricePerHour: 22,
    image: 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=800',
    status: 'available', branchId: '1', branchName: 'Downtown Hub',
    features: ['Autopilot', 'Premium Audio', 'Glass Roof', 'Fast Charging', 'Full Self-Driving'],
    mileage: 12300, registrationNumber: 'NYC-5678', rating: 4.9, reviewCount: 178
  },
  {
    id: '6', name: 'Mercedes-Benz E-Class', brand: 'Mercedes-Benz', model: 'E350', year: 2024, type: 'Luxury', typeId: '4',
    transmission: 'Automatic', fuelType: 'Diesel', seats: 5, pricePerDay: 175, pricePerHour: 32,
    image: 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=800',
    status: 'maintenance', branchId: '4', branchName: 'Manhattan Midtown',
    features: ['MBUX System', 'Air Suspension', 'Burmester Audio', '360 Camera', 'Heated Steering'],
    mileage: 9800, registrationNumber: 'NYC-6789', rating: 5.0, reviewCount: 42
  },
  {
    id: '7', name: 'Toyota Sienna', brand: 'Toyota', model: 'Sienna', year: 2024, type: 'Van', typeId: '5',
    transmission: 'Automatic', fuelType: 'Hybrid', seats: 8, pricePerDay: 120, pricePerHour: 22,
    image: 'https://images.unsplash.com/photo-1559038465-e0ca2910a795?w=800',
    status: 'available', branchId: '2', branchName: 'Airport Terminal',
    features: ['Rear Entertainment', 'Power Sliding Doors', 'AWD', 'Captain Chairs', 'WiFi Hotspot'],
    mileage: 18500, registrationNumber: 'NYC-7890', rating: 4.7, reviewCount: 67
  },
  {
    id: '8', name: 'Ford Mustang', brand: 'Ford', model: 'Mustang GT', year: 2024, type: 'Luxury', typeId: '4',
    transmission: 'Manual', fuelType: 'Petrol', seats: 4, pricePerDay: 180, pricePerHour: 35,
    image: 'https://images.unsplash.com/photo-1584345604476-8ec5e12e42dd?w=800',
    status: 'available', branchId: '4', branchName: 'Manhattan Midtown',
    features: ['V8 Engine', 'Track Mode', 'Brembo Brakes', 'Recaro Seats', 'Active Exhaust'],
    mileage: 7200, registrationNumber: 'NYC-8901', rating: 4.8, reviewCount: 93
  },
];

// Mock Bookings
export const bookings: Booking[] = [
  {
    id: '1', customerId: '2', customerName: 'Sarah Customer', customerEmail: 'sarah@email.com',
    vehicleId: '3', vehicleName: 'BMW 5 Series', vehicleImage: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800',
    branchId: '2', branchName: 'Airport Terminal',
    pickupDate: '2024-02-01', returnDate: '2024-02-05', pickupTime: '10:00', returnTime: '18:00',
    totalDays: 4, basePrice: 600, driverFee: 200, insuranceFee: 80, totalAmount: 880,
    status: 'active', withDriver: true, driverId: '1', createdAt: '2024-01-28'
  },
  {
    id: '2', customerId: '3', customerName: 'Mike Johnson', customerEmail: 'mike@email.com',
    vehicleId: '1', vehicleName: 'Toyota Camry', vehicleImage: 'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=800',
    branchId: '1', branchName: 'Downtown Hub',
    pickupDate: '2024-02-10', returnDate: '2024-02-12', pickupTime: '09:00', returnTime: '17:00',
    totalDays: 2, basePrice: 130, driverFee: 0, insuranceFee: 40, totalAmount: 170,
    status: 'confirmed', withDriver: false, createdAt: '2024-02-05'
  },
  {
    id: '3', customerId: '4', customerName: 'Emily Davis', customerEmail: 'emily@email.com',
    vehicleId: '5', vehicleName: 'Tesla Model 3', vehicleImage: 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=800',
    branchId: '1', branchName: 'Downtown Hub',
    pickupDate: '2024-01-20', returnDate: '2024-01-25', pickupTime: '14:00', returnTime: '14:00',
    totalDays: 5, basePrice: 600, driverFee: 0, insuranceFee: 100, totalAmount: 700,
    status: 'completed', withDriver: false, createdAt: '2024-01-15'
  },
  {
    id: '4', customerId: '2', customerName: 'Sarah Customer', customerEmail: 'sarah@email.com',
    vehicleId: '7', vehicleName: 'Toyota Sienna', vehicleImage: 'https://images.unsplash.com/photo-1559038465-e0ca2910a795?w=800',
    branchId: '2', branchName: 'Airport Terminal',
    pickupDate: '2024-02-15', returnDate: '2024-02-18', pickupTime: '11:00', returnTime: '11:00',
    totalDays: 3, basePrice: 360, driverFee: 150, insuranceFee: 60, totalAmount: 570,
    status: 'pending', withDriver: true, driverId: '2', createdAt: '2024-02-08'
  },
];

// Mock Payments
export const payments: Payment[] = [
  { id: '1', bookingId: '1', customerId: '2', customerName: 'Sarah Customer', amount: 880, method: 'Card', status: 'completed', transactionId: 'TXN001234', createdAt: '2024-01-28' },
  { id: '2', bookingId: '2', customerId: '3', customerName: 'Mike Johnson', amount: 170, method: 'UPI', status: 'completed', transactionId: 'TXN002345', createdAt: '2024-02-05' },
  { id: '3', bookingId: '3', customerId: '4', customerName: 'Emily Davis', amount: 700, method: 'Net Banking', status: 'completed', transactionId: 'TXN003456', createdAt: '2024-01-15' },
  { id: '4', bookingId: '4', customerId: '2', customerName: 'Sarah Customer', amount: 570, method: 'Card', status: 'pending', transactionId: 'TXN004567', createdAt: '2024-02-08' },
];

// Mock Maintenance Records
export const maintenanceRecords: MaintenanceRecord[] = [
  { id: '1', vehicleId: '6', vehicleName: 'Mercedes-Benz E-Class', type: 'Routine', description: 'Oil change and filter replacement', cost: 450, startDate: '2024-02-01', status: 'in_progress', mechanicName: 'Robert Smith' },
  { id: '2', vehicleId: '4', vehicleName: 'Hyundai Elantra', type: 'Inspection', description: 'Annual safety inspection', cost: 120, startDate: '2024-01-25', endDate: '2024-01-25', status: 'completed', mechanicName: 'James Wilson' },
  { id: '3', vehicleId: '8', vehicleName: 'Ford Mustang', type: 'Repair', description: 'Brake pad replacement', cost: 380, startDate: '2024-02-10', status: 'scheduled', mechanicName: 'Michael Brown' },
];

// Mock Damage Reports
export const damageReports: DamageReport[] = [
  { id: '1', vehicleId: '4', vehicleName: 'Hyundai Elantra', bookingId: '2', customerId: '3', customerName: 'Mike Johnson', description: 'Minor scratch on rear bumper', severity: 'minor', repairCost: 150, images: [], reportedAt: '2024-02-13', status: 'under_review' },
  { id: '2', vehicleId: '1', vehicleName: 'Toyota Camry', bookingId: '1', customerId: '2', customerName: 'Sarah Customer', description: 'Cracked windshield from road debris', severity: 'moderate', repairCost: 450, images: [], reportedAt: '2024-02-06', status: 'resolved' },
];

// Mock Drivers
export const drivers: Driver[] = [
  { id: '1', name: 'David Williams', phone: '+1 555 123 456', email: 'david@fleetmaster.com', licenseNumber: 'DL-123456', experience: 8, rating: 4.9, status: 'on_trip', photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400', pricePerDay: 50 },
  { id: '2', name: 'Chris Anderson', phone: '+1 555 234 567', email: 'chris@fleetmaster.com', licenseNumber: 'DL-234567', experience: 5, rating: 4.7, status: 'available', photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400', pricePerDay: 45 },
  { id: '3', name: 'Maria Garcia', phone: '+1 555 345 678', email: 'maria@fleetmaster.com', licenseNumber: 'DL-345678', experience: 10, rating: 5.0, status: 'available', photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400', pricePerDay: 55 },
];

// Mock Reviews
export const reviews: Review[] = [
  { id: '1', customerId: '2', customerName: 'Sarah Customer', vehicleId: '3', vehicleName: 'BMW 5 Series', bookingId: '1', rating: 5, comment: 'Excellent car! Very clean and comfortable. Will definitely rent again.', createdAt: '2024-02-06' },
  { id: '2', customerId: '4', customerName: 'Emily Davis', vehicleId: '5', vehicleName: 'Tesla Model 3', bookingId: '3', rating: 5, comment: 'Amazing experience with the Tesla. Smooth ride and great range.', createdAt: '2024-01-26' },
  { id: '3', customerId: '3', customerName: 'Mike Johnson', vehicleId: '1', vehicleName: 'Toyota Camry', bookingId: '2', rating: 4, comment: 'Good reliable car. Minor issue with GPS but otherwise great.', createdAt: '2024-02-13' },
];

// Mock Notifications
export const notifications: Notification[] = [
  { id: '1', userId: '1', title: 'New Booking', message: 'Sarah Customer has made a new booking for Toyota Sienna', type: 'booking', read: false, createdAt: '2024-02-08' },
  { id: '2', userId: '1', title: 'Payment Received', message: 'Payment of $700 received from Emily Davis', type: 'payment', read: true, createdAt: '2024-01-15' },
  { id: '3', userId: '1', title: 'Maintenance Alert', message: 'Mercedes-Benz E-Class scheduled for maintenance', type: 'maintenance', read: false, createdAt: '2024-02-01' },
];

// Dashboard Stats
export const dashboardStats = {
  totalVehicles: 8,
  availableVehicles: 5,
  activeRentals: 2,
  monthlyRevenue: 12450,
  revenueGrowth: 15.3,
  totalCustomers: 156,
  customerGrowth: 8.2,
  vehiclesInMaintenance: 1,
  pendingBookings: 3,
  completedBookings: 45,
  averageRating: 4.8,
};

// Chart Data
export const bookingTrendsData = [
  { month: 'Jan', bookings: 42, revenue: 8500 },
  { month: 'Feb', bookings: 55, revenue: 11200 },
  { month: 'Mar', bookings: 48, revenue: 9800 },
  { month: 'Apr', bookings: 62, revenue: 12600 },
  { month: 'May', bookings: 58, revenue: 11800 },
  { month: 'Jun', bookings: 71, revenue: 14500 },
];

export const vehicleTypeDistribution = [
  { name: 'Sedan', value: 35, color: '#000000' },
  { name: 'SUV', value: 28, color: '#333333' },
  { name: 'Luxury', value: 18, color: '#666666' },
  { name: 'Economy', value: 12, color: '#999999' },
  { name: 'Van', value: 7, color: '#CCCCCC' },
];

export const revenueByBranch = [
  { branch: 'Downtown Hub', revenue: 28500 },
  { branch: 'Airport Terminal', revenue: 42300 },
  { branch: 'Brooklyn Center', revenue: 18900 },
  { branch: 'Manhattan Midtown', revenue: 35200 },
];
