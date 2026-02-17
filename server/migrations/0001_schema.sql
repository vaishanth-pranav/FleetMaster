CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL,
  phone TEXT,
  avatar TEXT,
  createdAt TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS branches (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  address TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL,
  openingHours TEXT NOT NULL,
  vehicleCount INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS vehicle_types (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  pricePerDay INTEGER NOT NULL,
  pricePerHour INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS vehicles (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  brand TEXT NOT NULL,
  model TEXT NOT NULL,
  year INTEGER NOT NULL,
  type TEXT NOT NULL,
  typeId TEXT NOT NULL,
  transmission TEXT NOT NULL,
  fuelType TEXT NOT NULL,
  seats INTEGER NOT NULL,
  pricePerDay INTEGER NOT NULL,
  pricePerHour INTEGER NOT NULL,
  image TEXT NOT NULL,
  status TEXT NOT NULL,
  branchId TEXT NOT NULL,
  branchName TEXT NOT NULL,
  features TEXT NOT NULL,
  mileage INTEGER NOT NULL,
  registrationNumber TEXT NOT NULL,
  rating REAL NOT NULL,
  reviewCount INTEGER NOT NULL,
  FOREIGN KEY (typeId) REFERENCES vehicle_types(id),
  FOREIGN KEY (branchId) REFERENCES branches(id)
);

CREATE TABLE IF NOT EXISTS bookings (
  id TEXT PRIMARY KEY,
  customerId TEXT NOT NULL,
  customerName TEXT NOT NULL,
  customerEmail TEXT NOT NULL,
  vehicleId TEXT NOT NULL,
  vehicleName TEXT NOT NULL,
  vehicleImage TEXT NOT NULL,
  branchId TEXT NOT NULL,
  branchName TEXT NOT NULL,
  pickupDate TEXT NOT NULL,
  returnDate TEXT NOT NULL,
  pickupTime TEXT NOT NULL,
  returnTime TEXT NOT NULL,
  totalDays INTEGER NOT NULL,
  basePrice INTEGER NOT NULL,
  driverFee INTEGER NOT NULL,
  insuranceFee INTEGER NOT NULL,
  totalAmount INTEGER NOT NULL,
  status TEXT NOT NULL,
  withDriver INTEGER NOT NULL,
  driverId TEXT,
  createdAt TEXT NOT NULL,
  FOREIGN KEY (customerId) REFERENCES users(id),
  FOREIGN KEY (vehicleId) REFERENCES vehicles(id),
  FOREIGN KEY (branchId) REFERENCES branches(id),
  FOREIGN KEY (driverId) REFERENCES drivers(id)
);

CREATE TABLE IF NOT EXISTS payments (
  id TEXT PRIMARY KEY,
  bookingId TEXT NOT NULL,
  customerId TEXT NOT NULL,
  customerName TEXT NOT NULL,
  amount INTEGER NOT NULL,
  method TEXT NOT NULL,
  status TEXT NOT NULL,
  transactionId TEXT NOT NULL,
  createdAt TEXT NOT NULL,
  FOREIGN KEY (bookingId) REFERENCES bookings(id),
  FOREIGN KEY (customerId) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS drivers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL,
  licenseNumber TEXT NOT NULL,
  experience INTEGER NOT NULL,
  rating REAL NOT NULL,
  status TEXT NOT NULL,
  photo TEXT NOT NULL,
  pricePerDay INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS maintenance_records (
  id TEXT PRIMARY KEY,
  vehicleId TEXT NOT NULL,
  vehicleName TEXT NOT NULL,
  type TEXT NOT NULL,
  description TEXT NOT NULL,
  cost INTEGER NOT NULL,
  startDate TEXT NOT NULL,
  endDate TEXT,
  status TEXT NOT NULL,
  mechanicName TEXT NOT NULL,
  FOREIGN KEY (vehicleId) REFERENCES vehicles(id)
);

CREATE TABLE IF NOT EXISTS damage_reports (
  id TEXT PRIMARY KEY,
  vehicleId TEXT NOT NULL,
  vehicleName TEXT NOT NULL,
  bookingId TEXT NOT NULL,
  customerId TEXT NOT NULL,
  customerName TEXT NOT NULL,
  description TEXT NOT NULL,
  severity TEXT NOT NULL,
  repairCost INTEGER NOT NULL,
  images TEXT NOT NULL,
  reportedAt TEXT NOT NULL,
  status TEXT NOT NULL,
  FOREIGN KEY (vehicleId) REFERENCES vehicles(id),
  FOREIGN KEY (bookingId) REFERENCES bookings(id),
  FOREIGN KEY (customerId) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS reviews (
  id TEXT PRIMARY KEY,
  customerId TEXT NOT NULL,
  customerName TEXT NOT NULL,
  vehicleId TEXT NOT NULL,
  vehicleName TEXT NOT NULL,
  bookingId TEXT NOT NULL,
  rating INTEGER NOT NULL,
  comment TEXT NOT NULL,
  createdAt TEXT NOT NULL,
  FOREIGN KEY (customerId) REFERENCES users(id),
  FOREIGN KEY (vehicleId) REFERENCES vehicles(id),
  FOREIGN KEY (bookingId) REFERENCES bookings(id)
);

CREATE TABLE IF NOT EXISTS notifications (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL,
  read INTEGER NOT NULL,
  createdAt TEXT NOT NULL,
  FOREIGN KEY (userId) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS dashboard_stats (
  id TEXT PRIMARY KEY,
  totalVehicles INTEGER NOT NULL,
  availableVehicles INTEGER NOT NULL,
  activeRentals INTEGER NOT NULL,
  monthlyRevenue INTEGER NOT NULL,
  revenueGrowth REAL NOT NULL,
  totalCustomers INTEGER NOT NULL,
  customerGrowth REAL NOT NULL,
  vehiclesInMaintenance INTEGER NOT NULL,
  pendingBookings INTEGER NOT NULL,
  completedBookings INTEGER NOT NULL,
  averageRating REAL NOT NULL
);

CREATE TABLE IF NOT EXISTS booking_trends (
  id TEXT PRIMARY KEY,
  month TEXT NOT NULL,
  bookings INTEGER NOT NULL,
  revenue INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS vehicle_type_distribution (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  value INTEGER NOT NULL,
  color TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS revenue_by_branch (
  id TEXT PRIMARY KEY,
  branch TEXT NOT NULL,
  revenue INTEGER NOT NULL
);
