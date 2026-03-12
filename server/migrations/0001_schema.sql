PRAGMA foreign_keys = ON;

-- Reference tables keep domain values normalized and reusable across the schema.
CREATE TABLE IF NOT EXISTS user_roles (
  role TEXT PRIMARY KEY
);

CREATE TABLE IF NOT EXISTS vehicle_transmissions (
  transmission TEXT PRIMARY KEY
);

CREATE TABLE IF NOT EXISTS vehicle_fuel_types (
  fuelType TEXT PRIMARY KEY
);

CREATE TABLE IF NOT EXISTS vehicle_statuses (
  status TEXT PRIMARY KEY
);

CREATE TABLE IF NOT EXISTS booking_statuses (
  status TEXT PRIMARY KEY
);

CREATE TABLE IF NOT EXISTS payment_methods (
  method TEXT PRIMARY KEY
);

CREATE TABLE IF NOT EXISTS payment_statuses (
  status TEXT PRIMARY KEY
);

CREATE TABLE IF NOT EXISTS maintenance_types (
  type TEXT PRIMARY KEY
);

CREATE TABLE IF NOT EXISTS maintenance_statuses (
  status TEXT PRIMARY KEY
);

CREATE TABLE IF NOT EXISTS damage_severities (
  severity TEXT PRIMARY KEY
);

CREATE TABLE IF NOT EXISTS damage_statuses (
  status TEXT PRIMARY KEY
);

CREATE TABLE IF NOT EXISTS driver_statuses (
  status TEXT PRIMARY KEY
);

CREATE TABLE IF NOT EXISTS notification_types (
  type TEXT PRIMARY KEY
);

INSERT OR IGNORE INTO user_roles (role) VALUES
  ('admin'),
  ('customer');

INSERT OR IGNORE INTO vehicle_transmissions (transmission) VALUES
  ('Automatic'),
  ('Manual');

INSERT OR IGNORE INTO vehicle_fuel_types (fuelType) VALUES
  ('Petrol'),
  ('Diesel'),
  ('Electric'),
  ('Hybrid');

INSERT OR IGNORE INTO vehicle_statuses (status) VALUES
  ('available'),
  ('rented'),
  ('maintenance');

INSERT OR IGNORE INTO booking_statuses (status) VALUES
  ('pending'),
  ('confirmed'),
  ('active'),
  ('completed'),
  ('cancelled');

INSERT OR IGNORE INTO payment_methods (method) VALUES
  ('Card'),
  ('UPI'),
  ('Net Banking');

INSERT OR IGNORE INTO payment_statuses (status) VALUES
  ('pending'),
  ('completed'),
  ('failed'),
  ('refunded');

INSERT OR IGNORE INTO maintenance_types (type) VALUES
  ('Routine'),
  ('Repair'),
  ('Inspection');

INSERT OR IGNORE INTO maintenance_statuses (status) VALUES
  ('scheduled'),
  ('in_progress'),
  ('completed');

INSERT OR IGNORE INTO damage_severities (severity) VALUES
  ('minor'),
  ('moderate'),
  ('major');

INSERT OR IGNORE INTO damage_statuses (status) VALUES
  ('reported'),
  ('under_review'),
  ('resolved');

INSERT OR IGNORE INTO driver_statuses (status) VALUES
  ('available'),
  ('on_trip'),
  ('off_duty');

INSERT OR IGNORE INTO notification_types (type) VALUES
  ('booking'),
  ('payment'),
  ('maintenance'),
  ('review'),
  ('damage'),
  ('general');

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL CHECK(length(trim(name)) > 0),
  email TEXT NOT NULL COLLATE NOCASE UNIQUE CHECK(email LIKE '%_@_%._%'),
  role TEXT NOT NULL,
  phone TEXT UNIQUE,
  avatar TEXT,
  createdAt TEXT NOT NULL CHECK(length(createdAt) >= 10),
  FOREIGN KEY (role) REFERENCES user_roles(role) ON UPDATE CASCADE ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS branches (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL COLLATE NOCASE UNIQUE CHECK(length(trim(name)) > 0),
  address TEXT NOT NULL CHECK(length(trim(address)) > 0),
  city TEXT NOT NULL CHECK(length(trim(city)) > 0),
  state TEXT NOT NULL CHECK(length(trim(state)) > 0),
  phone TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL COLLATE NOCASE UNIQUE CHECK(email LIKE '%_@_%._%'),
  openingHours TEXT NOT NULL CHECK(length(trim(openingHours)) > 0),
  vehicleCount INTEGER NOT NULL DEFAULT 0 CHECK(vehicleCount >= 0)
);

CREATE TABLE IF NOT EXISTS vehicle_types (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL COLLATE NOCASE UNIQUE CHECK(length(trim(name)) > 0),
  description TEXT NOT NULL CHECK(length(trim(description)) > 0),
  pricePerDay INTEGER NOT NULL CHECK(pricePerDay > 0 AND pricePerDay >= pricePerHour),
  pricePerHour INTEGER NOT NULL CHECK(pricePerHour > 0)
);

CREATE TABLE IF NOT EXISTS drivers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL CHECK(length(trim(name)) > 0),
  phone TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL COLLATE NOCASE UNIQUE CHECK(email LIKE '%_@_%._%'),
  licenseNumber TEXT NOT NULL COLLATE NOCASE UNIQUE CHECK(length(trim(licenseNumber)) > 0),
  experience INTEGER NOT NULL CHECK(experience >= 0),
  rating REAL NOT NULL DEFAULT 0 CHECK(rating >= 0 AND rating <= 5),
  status TEXT NOT NULL,
  photo TEXT NOT NULL CHECK(length(trim(photo)) > 0),
  pricePerDay INTEGER NOT NULL CHECK(pricePerDay > 0),
  FOREIGN KEY (status) REFERENCES driver_statuses(status) ON UPDATE CASCADE ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS vehicles (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL CHECK(length(trim(name)) > 0),
  brand TEXT NOT NULL CHECK(length(trim(brand)) > 0),
  model TEXT NOT NULL CHECK(length(trim(model)) > 0),
  year INTEGER NOT NULL CHECK(year BETWEEN 1980 AND 2100),
  type TEXT NOT NULL CHECK(length(trim(type)) > 0),
  typeId TEXT NOT NULL,
  transmission TEXT NOT NULL,
  fuelType TEXT NOT NULL,
  seats INTEGER NOT NULL CHECK(seats BETWEEN 1 AND 15),
  pricePerDay INTEGER NOT NULL CHECK(pricePerDay > 0 AND pricePerDay >= pricePerHour),
  pricePerHour INTEGER NOT NULL CHECK(pricePerHour > 0),
  image TEXT NOT NULL CHECK(length(trim(image)) > 0),
  status TEXT NOT NULL,
  branchId TEXT NOT NULL,
  branchName TEXT NOT NULL CHECK(length(trim(branchName)) > 0),
  features TEXT NOT NULL DEFAULT '[]' CHECK(json_valid(features)),
  mileage INTEGER NOT NULL DEFAULT 0 CHECK(mileage >= 0),
  registrationNumber TEXT NOT NULL COLLATE NOCASE UNIQUE CHECK(length(trim(registrationNumber)) > 0),
  rating REAL NOT NULL DEFAULT 0 CHECK(rating >= 0 AND rating <= 5),
  reviewCount INTEGER NOT NULL DEFAULT 0 CHECK(reviewCount >= 0),
  FOREIGN KEY (typeId) REFERENCES vehicle_types(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  FOREIGN KEY (transmission) REFERENCES vehicle_transmissions(transmission) ON UPDATE CASCADE ON DELETE RESTRICT,
  FOREIGN KEY (fuelType) REFERENCES vehicle_fuel_types(fuelType) ON UPDATE CASCADE ON DELETE RESTRICT,
  FOREIGN KEY (status) REFERENCES vehicle_statuses(status) ON UPDATE CASCADE ON DELETE RESTRICT,
  FOREIGN KEY (branchId) REFERENCES branches(id) ON UPDATE CASCADE ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS bookings (
  id TEXT PRIMARY KEY,
  customerId TEXT NOT NULL,
  customerName TEXT NOT NULL CHECK(length(trim(customerName)) > 0),
  customerEmail TEXT NOT NULL CHECK(customerEmail LIKE '%_@_%._%'),
  vehicleId TEXT NOT NULL,
  vehicleName TEXT NOT NULL CHECK(length(trim(vehicleName)) > 0),
  vehicleImage TEXT NOT NULL CHECK(length(trim(vehicleImage)) > 0),
  branchId TEXT NOT NULL,
  branchName TEXT NOT NULL CHECK(length(trim(branchName)) > 0),
  pickupDate TEXT NOT NULL CHECK(pickupDate LIKE '____-__-__'),
  returnDate TEXT NOT NULL CHECK(returnDate LIKE '____-__-__'),
  pickupTime TEXT NOT NULL CHECK(pickupTime LIKE '__:__'),
  returnTime TEXT NOT NULL CHECK(returnTime LIKE '__:__'),
  totalDays INTEGER NOT NULL CHECK(totalDays > 0),
  basePrice INTEGER NOT NULL CHECK(basePrice > 0),
  driverFee INTEGER NOT NULL DEFAULT 0 CHECK(driverFee >= 0),
  insuranceFee INTEGER NOT NULL DEFAULT 0 CHECK(insuranceFee >= 0),
  totalAmount INTEGER NOT NULL CHECK(totalAmount = basePrice + driverFee + insuranceFee),
  status TEXT NOT NULL,
  withDriver INTEGER NOT NULL DEFAULT 0 CHECK(withDriver IN (0, 1)),
  driverId TEXT,
  createdAt TEXT NOT NULL CHECK(length(createdAt) >= 10),
  CHECK(returnDate > pickupDate OR (returnDate = pickupDate AND returnTime >= pickupTime)),
  CHECK(
    (withDriver = 1 AND driverId IS NOT NULL AND driverFee > 0) OR
    (withDriver = 0 AND driverId IS NULL AND driverFee = 0)
  ),
  FOREIGN KEY (customerId) REFERENCES users(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  FOREIGN KEY (vehicleId) REFERENCES vehicles(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  FOREIGN KEY (branchId) REFERENCES branches(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  FOREIGN KEY (status) REFERENCES booking_statuses(status) ON UPDATE CASCADE ON DELETE RESTRICT,
  FOREIGN KEY (driverId) REFERENCES drivers(id) ON UPDATE CASCADE ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS payments (
  id TEXT PRIMARY KEY,
  bookingId TEXT NOT NULL UNIQUE,
  customerId TEXT NOT NULL,
  customerName TEXT NOT NULL CHECK(length(trim(customerName)) > 0),
  amount INTEGER NOT NULL CHECK(amount > 0),
  method TEXT NOT NULL,
  status TEXT NOT NULL,
  transactionId TEXT NOT NULL COLLATE NOCASE UNIQUE CHECK(length(trim(transactionId)) > 0),
  createdAt TEXT NOT NULL CHECK(length(createdAt) >= 10),
  FOREIGN KEY (bookingId) REFERENCES bookings(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  FOREIGN KEY (customerId) REFERENCES users(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  FOREIGN KEY (method) REFERENCES payment_methods(method) ON UPDATE CASCADE ON DELETE RESTRICT,
  FOREIGN KEY (status) REFERENCES payment_statuses(status) ON UPDATE CASCADE ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS maintenance_records (
  id TEXT PRIMARY KEY,
  vehicleId TEXT NOT NULL,
  vehicleName TEXT NOT NULL CHECK(length(trim(vehicleName)) > 0),
  type TEXT NOT NULL,
  description TEXT NOT NULL CHECK(length(trim(description)) > 0),
  cost INTEGER NOT NULL CHECK(cost >= 0),
  startDate TEXT NOT NULL CHECK(startDate LIKE '____-__-__'),
  endDate TEXT CHECK(endDate IS NULL OR endDate LIKE '____-__-__'),
  status TEXT NOT NULL,
  mechanicName TEXT NOT NULL CHECK(length(trim(mechanicName)) > 0),
  CHECK(endDate IS NULL OR endDate >= startDate),
  FOREIGN KEY (vehicleId) REFERENCES vehicles(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  FOREIGN KEY (type) REFERENCES maintenance_types(type) ON UPDATE CASCADE ON DELETE RESTRICT,
  FOREIGN KEY (status) REFERENCES maintenance_statuses(status) ON UPDATE CASCADE ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS damage_reports (
  id TEXT PRIMARY KEY,
  vehicleId TEXT NOT NULL,
  vehicleName TEXT NOT NULL CHECK(length(trim(vehicleName)) > 0),
  bookingId TEXT NOT NULL,
  customerId TEXT NOT NULL,
  customerName TEXT NOT NULL CHECK(length(trim(customerName)) > 0),
  description TEXT NOT NULL CHECK(length(trim(description)) > 0),
  severity TEXT NOT NULL,
  repairCost INTEGER NOT NULL CHECK(repairCost >= 0),
  images TEXT NOT NULL DEFAULT '[]' CHECK(json_valid(images)),
  reportedAt TEXT NOT NULL CHECK(length(reportedAt) >= 10),
  status TEXT NOT NULL,
  FOREIGN KEY (vehicleId) REFERENCES vehicles(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  FOREIGN KEY (bookingId) REFERENCES bookings(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  FOREIGN KEY (customerId) REFERENCES users(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  FOREIGN KEY (severity) REFERENCES damage_severities(severity) ON UPDATE CASCADE ON DELETE RESTRICT,
  FOREIGN KEY (status) REFERENCES damage_statuses(status) ON UPDATE CASCADE ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS reviews (
  id TEXT PRIMARY KEY,
  customerId TEXT NOT NULL,
  customerName TEXT NOT NULL CHECK(length(trim(customerName)) > 0),
  vehicleId TEXT NOT NULL,
  vehicleName TEXT NOT NULL CHECK(length(trim(vehicleName)) > 0),
  bookingId TEXT NOT NULL UNIQUE,
  rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5),
  comment TEXT NOT NULL CHECK(length(trim(comment)) > 0),
  createdAt TEXT NOT NULL CHECK(length(createdAt) >= 10),
  UNIQUE (customerId, bookingId),
  FOREIGN KEY (customerId) REFERENCES users(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  FOREIGN KEY (vehicleId) REFERENCES vehicles(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  FOREIGN KEY (bookingId) REFERENCES bookings(id) ON UPDATE CASCADE ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS notifications (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  title TEXT NOT NULL CHECK(length(trim(title)) > 0),
  message TEXT NOT NULL CHECK(length(trim(message)) > 0),
  type TEXT NOT NULL,
  read INTEGER NOT NULL DEFAULT 0 CHECK(read IN (0, 1)),
  createdAt TEXT NOT NULL CHECK(length(createdAt) >= 10),
  FOREIGN KEY (userId) REFERENCES users(id) ON UPDATE CASCADE ON DELETE CASCADE,
  FOREIGN KEY (type) REFERENCES notification_types(type) ON UPDATE CASCADE ON DELETE RESTRICT
);

-- Reporting tables are intentionally separated from the transactional core.
CREATE TABLE IF NOT EXISTS dashboard_stats (
  id TEXT PRIMARY KEY,
  totalVehicles INTEGER NOT NULL CHECK(totalVehicles >= 0),
  availableVehicles INTEGER NOT NULL CHECK(availableVehicles >= 0),
  activeRentals INTEGER NOT NULL CHECK(activeRentals >= 0),
  monthlyRevenue INTEGER NOT NULL CHECK(monthlyRevenue >= 0),
  revenueGrowth REAL NOT NULL,
  totalCustomers INTEGER NOT NULL CHECK(totalCustomers >= 0),
  customerGrowth REAL NOT NULL,
  vehiclesInMaintenance INTEGER NOT NULL CHECK(vehiclesInMaintenance >= 0),
  pendingBookings INTEGER NOT NULL CHECK(pendingBookings >= 0),
  completedBookings INTEGER NOT NULL CHECK(completedBookings >= 0),
  averageRating REAL NOT NULL CHECK(averageRating >= 0 AND averageRating <= 5)
);

CREATE TABLE IF NOT EXISTS booking_trends (
  id TEXT PRIMARY KEY,
  month TEXT NOT NULL UNIQUE CHECK(length(trim(month)) > 0),
  bookings INTEGER NOT NULL CHECK(bookings >= 0),
  revenue INTEGER NOT NULL CHECK(revenue >= 0)
);

CREATE TABLE IF NOT EXISTS vehicle_type_distribution (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  value INTEGER NOT NULL CHECK(value >= 0),
  color TEXT NOT NULL CHECK(color LIKE '#%'),
  FOREIGN KEY (name) REFERENCES vehicle_types(name) ON UPDATE CASCADE ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS revenue_by_branch (
  id TEXT PRIMARY KEY,
  branch TEXT NOT NULL UNIQUE,
  revenue INTEGER NOT NULL CHECK(revenue >= 0),
  FOREIGN KEY (branch) REFERENCES branches(name) ON UPDATE CASCADE ON DELETE RESTRICT
);

CREATE TRIGGER IF NOT EXISTS trg_vehicles_validate_insert
BEFORE INSERT ON vehicles
FOR EACH ROW
BEGIN
  SELECT RAISE(ABORT, 'Vehicle type must match vehicle_types')
  WHERE NOT EXISTS (
    SELECT 1 FROM vehicle_types WHERE id = NEW.typeId AND name = NEW.type
  );

  SELECT RAISE(ABORT, 'Vehicle branch must match branches')
  WHERE NOT EXISTS (
    SELECT 1 FROM branches WHERE id = NEW.branchId AND name = NEW.branchName
  );
END;

CREATE TRIGGER IF NOT EXISTS trg_vehicles_validate_update
BEFORE UPDATE OF type, typeId, branchId, branchName ON vehicles
FOR EACH ROW
BEGIN
  SELECT RAISE(ABORT, 'Vehicle type must match vehicle_types')
  WHERE NOT EXISTS (
    SELECT 1 FROM vehicle_types WHERE id = NEW.typeId AND name = NEW.type
  );

  SELECT RAISE(ABORT, 'Vehicle branch must match branches')
  WHERE NOT EXISTS (
    SELECT 1 FROM branches WHERE id = NEW.branchId AND name = NEW.branchName
  );
END;

CREATE TRIGGER IF NOT EXISTS trg_bookings_validate_insert
BEFORE INSERT ON bookings
FOR EACH ROW
BEGIN
  SELECT RAISE(ABORT, 'Booking customer must match users')
  WHERE NOT EXISTS (
    SELECT 1 FROM users
    WHERE id = NEW.customerId
      AND name = NEW.customerName
      AND email = NEW.customerEmail
  );

  SELECT RAISE(ABORT, 'Booking vehicle must match vehicles')
  WHERE NOT EXISTS (
    SELECT 1 FROM vehicles
    WHERE id = NEW.vehicleId
      AND name = NEW.vehicleName
      AND image = NEW.vehicleImage
      AND branchId = NEW.branchId
  );

  SELECT RAISE(ABORT, 'Booking branch must match branches')
  WHERE NOT EXISTS (
    SELECT 1 FROM branches WHERE id = NEW.branchId AND name = NEW.branchName
  );

  SELECT RAISE(ABORT, 'Driver assignment is inconsistent')
  WHERE NEW.withDriver = 1 AND (
    NEW.driverId IS NULL OR
    NEW.driverFee <= 0 OR
    NOT EXISTS (SELECT 1 FROM drivers WHERE id = NEW.driverId)
  );

  SELECT RAISE(ABORT, 'Non-driver booking cannot carry driver data')
  WHERE NEW.withDriver = 0 AND (NEW.driverId IS NOT NULL OR NEW.driverFee <> 0);
END;

CREATE TRIGGER IF NOT EXISTS trg_bookings_validate_update
BEFORE UPDATE ON bookings
FOR EACH ROW
BEGIN
  SELECT RAISE(ABORT, 'Booking customer must match users')
  WHERE NOT EXISTS (
    SELECT 1 FROM users
    WHERE id = NEW.customerId
      AND name = NEW.customerName
      AND email = NEW.customerEmail
  );

  SELECT RAISE(ABORT, 'Booking vehicle must match vehicles')
  WHERE NOT EXISTS (
    SELECT 1 FROM vehicles
    WHERE id = NEW.vehicleId
      AND name = NEW.vehicleName
      AND image = NEW.vehicleImage
      AND branchId = NEW.branchId
  );

  SELECT RAISE(ABORT, 'Booking branch must match branches')
  WHERE NOT EXISTS (
    SELECT 1 FROM branches WHERE id = NEW.branchId AND name = NEW.branchName
  );

  SELECT RAISE(ABORT, 'Driver assignment is inconsistent')
  WHERE NEW.withDriver = 1 AND (
    NEW.driverId IS NULL OR
    NEW.driverFee <= 0 OR
    NOT EXISTS (SELECT 1 FROM drivers WHERE id = NEW.driverId)
  );

  SELECT RAISE(ABORT, 'Non-driver booking cannot carry driver data')
  WHERE NEW.withDriver = 0 AND (NEW.driverId IS NOT NULL OR NEW.driverFee <> 0);
END;

CREATE TRIGGER IF NOT EXISTS trg_bookings_no_vehicle_overlap_insert
BEFORE INSERT ON bookings
FOR EACH ROW
WHEN NEW.status <> 'cancelled'
BEGIN
  SELECT RAISE(ABORT, 'Vehicle already has an overlapping booking')
  WHERE EXISTS (
    SELECT 1
    FROM bookings b
    WHERE b.vehicleId = NEW.vehicleId
      AND b.status <> 'cancelled'
      AND NOT (NEW.returnDate < b.pickupDate OR NEW.pickupDate > b.returnDate)
  );
END;

CREATE TRIGGER IF NOT EXISTS trg_bookings_no_vehicle_overlap_update
BEFORE UPDATE ON bookings
FOR EACH ROW
WHEN NEW.status <> 'cancelled'
BEGIN
  SELECT RAISE(ABORT, 'Vehicle already has an overlapping booking')
  WHERE EXISTS (
    SELECT 1
    FROM bookings b
    WHERE b.vehicleId = NEW.vehicleId
      AND b.id <> NEW.id
      AND b.status <> 'cancelled'
      AND NOT (NEW.returnDate < b.pickupDate OR NEW.pickupDate > b.returnDate)
  );
END;

CREATE TRIGGER IF NOT EXISTS trg_bookings_no_driver_overlap_insert
BEFORE INSERT ON bookings
FOR EACH ROW
WHEN NEW.driverId IS NOT NULL AND NEW.status <> 'cancelled'
BEGIN
  SELECT RAISE(ABORT, 'Driver already has an overlapping booking')
  WHERE EXISTS (
    SELECT 1
    FROM bookings b
    WHERE b.driverId = NEW.driverId
      AND b.status <> 'cancelled'
      AND NOT (NEW.returnDate < b.pickupDate OR NEW.pickupDate > b.returnDate)
  );
END;

CREATE TRIGGER IF NOT EXISTS trg_bookings_no_driver_overlap_update
BEFORE UPDATE ON bookings
FOR EACH ROW
WHEN NEW.driverId IS NOT NULL AND NEW.status <> 'cancelled'
BEGIN
  SELECT RAISE(ABORT, 'Driver already has an overlapping booking')
  WHERE EXISTS (
    SELECT 1
    FROM bookings b
    WHERE b.driverId = NEW.driverId
      AND b.id <> NEW.id
      AND b.status <> 'cancelled'
      AND NOT (NEW.returnDate < b.pickupDate OR NEW.pickupDate > b.returnDate)
  );
END;

CREATE TRIGGER IF NOT EXISTS trg_payments_validate_insert
BEFORE INSERT ON payments
FOR EACH ROW
BEGIN
  SELECT RAISE(ABORT, 'Payment booking and customer must match')
  WHERE NOT EXISTS (
    SELECT 1 FROM bookings WHERE id = NEW.bookingId AND customerId = NEW.customerId
  );

  SELECT RAISE(ABORT, 'Payment customer name must match users')
  WHERE NOT EXISTS (
    SELECT 1 FROM users WHERE id = NEW.customerId AND name = NEW.customerName
  );

  SELECT RAISE(ABORT, 'Payment amount must equal booking total')
  WHERE NEW.amount <> COALESCE((SELECT totalAmount FROM bookings WHERE id = NEW.bookingId), -1);
END;

CREATE TRIGGER IF NOT EXISTS trg_payments_validate_update
BEFORE UPDATE ON payments
FOR EACH ROW
BEGIN
  SELECT RAISE(ABORT, 'Payment booking and customer must match')
  WHERE NOT EXISTS (
    SELECT 1 FROM bookings WHERE id = NEW.bookingId AND customerId = NEW.customerId
  );

  SELECT RAISE(ABORT, 'Payment customer name must match users')
  WHERE NOT EXISTS (
    SELECT 1 FROM users WHERE id = NEW.customerId AND name = NEW.customerName
  );

  SELECT RAISE(ABORT, 'Payment amount must equal booking total')
  WHERE NEW.amount <> COALESCE((SELECT totalAmount FROM bookings WHERE id = NEW.bookingId), -1);
END;

CREATE TRIGGER IF NOT EXISTS trg_maintenance_validate_insert
BEFORE INSERT ON maintenance_records
FOR EACH ROW
BEGIN
  SELECT RAISE(ABORT, 'Maintenance vehicle must match vehicles')
  WHERE NOT EXISTS (
    SELECT 1 FROM vehicles WHERE id = NEW.vehicleId AND name = NEW.vehicleName
  );

  SELECT RAISE(ABORT, 'Completed maintenance requires an end date')
  WHERE NEW.status = 'completed' AND NEW.endDate IS NULL;
END;

CREATE TRIGGER IF NOT EXISTS trg_maintenance_validate_update
BEFORE UPDATE ON maintenance_records
FOR EACH ROW
BEGIN
  SELECT RAISE(ABORT, 'Maintenance vehicle must match vehicles')
  WHERE NOT EXISTS (
    SELECT 1 FROM vehicles WHERE id = NEW.vehicleId AND name = NEW.vehicleName
  );

  SELECT RAISE(ABORT, 'Completed maintenance requires an end date')
  WHERE NEW.status = 'completed' AND NEW.endDate IS NULL;
END;

CREATE TRIGGER IF NOT EXISTS trg_damage_reports_validate_insert
BEFORE INSERT ON damage_reports
FOR EACH ROW
BEGIN
  SELECT RAISE(ABORT, 'Damage report customer must match users')
  WHERE NOT EXISTS (
    SELECT 1 FROM users WHERE id = NEW.customerId AND name = NEW.customerName
  );

  SELECT RAISE(ABORT, 'Damage report vehicle must match vehicles')
  WHERE NOT EXISTS (
    SELECT 1 FROM vehicles WHERE id = NEW.vehicleId AND name = NEW.vehicleName
  );

  SELECT RAISE(ABORT, 'Damage report must reference the same booking, customer, and vehicle')
  WHERE NOT EXISTS (
    SELECT 1 FROM bookings
    WHERE id = NEW.bookingId
      AND customerId = NEW.customerId
      AND vehicleId = NEW.vehicleId
  );
END;

CREATE TRIGGER IF NOT EXISTS trg_damage_reports_validate_update
BEFORE UPDATE ON damage_reports
FOR EACH ROW
BEGIN
  SELECT RAISE(ABORT, 'Damage report customer must match users')
  WHERE NOT EXISTS (
    SELECT 1 FROM users WHERE id = NEW.customerId AND name = NEW.customerName
  );

  SELECT RAISE(ABORT, 'Damage report vehicle must match vehicles')
  WHERE NOT EXISTS (
    SELECT 1 FROM vehicles WHERE id = NEW.vehicleId AND name = NEW.vehicleName
  );

  SELECT RAISE(ABORT, 'Damage report must reference the same booking, customer, and vehicle')
  WHERE NOT EXISTS (
    SELECT 1 FROM bookings
    WHERE id = NEW.bookingId
      AND customerId = NEW.customerId
      AND vehicleId = NEW.vehicleId
  );
END;

CREATE TRIGGER IF NOT EXISTS trg_reviews_validate_insert
BEFORE INSERT ON reviews
FOR EACH ROW
BEGIN
  SELECT RAISE(ABORT, 'Review customer must match users')
  WHERE NOT EXISTS (
    SELECT 1 FROM users WHERE id = NEW.customerId AND name = NEW.customerName
  );

  SELECT RAISE(ABORT, 'Review vehicle must match vehicles')
  WHERE NOT EXISTS (
    SELECT 1 FROM vehicles WHERE id = NEW.vehicleId AND name = NEW.vehicleName
  );

  SELECT RAISE(ABORT, 'Review must reference the same booking, customer, and vehicle')
  WHERE NOT EXISTS (
    SELECT 1 FROM bookings
    WHERE id = NEW.bookingId
      AND customerId = NEW.customerId
      AND vehicleId = NEW.vehicleId
  );
END;

CREATE TRIGGER IF NOT EXISTS trg_reviews_validate_update
BEFORE UPDATE ON reviews
FOR EACH ROW
BEGIN
  SELECT RAISE(ABORT, 'Review customer must match users')
  WHERE NOT EXISTS (
    SELECT 1 FROM users WHERE id = NEW.customerId AND name = NEW.customerName
  );

  SELECT RAISE(ABORT, 'Review vehicle must match vehicles')
  WHERE NOT EXISTS (
    SELECT 1 FROM vehicles WHERE id = NEW.vehicleId AND name = NEW.vehicleName
  );

  SELECT RAISE(ABORT, 'Review must reference the same booking, customer, and vehicle')
  WHERE NOT EXISTS (
    SELECT 1 FROM bookings
    WHERE id = NEW.bookingId
      AND customerId = NEW.customerId
      AND vehicleId = NEW.vehicleId
  );
END;

CREATE TRIGGER IF NOT EXISTS trg_users_sync_names
AFTER UPDATE OF name, email ON users
FOR EACH ROW
BEGIN
  UPDATE bookings
  SET customerName = NEW.name,
      customerEmail = NEW.email
  WHERE customerId = NEW.id;

  UPDATE payments
  SET customerName = NEW.name
  WHERE customerId = NEW.id;

  UPDATE damage_reports
  SET customerName = NEW.name
  WHERE customerId = NEW.id;

  UPDATE reviews
  SET customerName = NEW.name
  WHERE customerId = NEW.id;
END;

CREATE TRIGGER IF NOT EXISTS trg_branches_sync_names
AFTER UPDATE OF name ON branches
FOR EACH ROW
BEGIN
  UPDATE vehicles
  SET branchName = NEW.name
  WHERE branchId = NEW.id;

  UPDATE bookings
  SET branchName = NEW.name
  WHERE branchId = NEW.id;

  UPDATE revenue_by_branch
  SET branch = NEW.name
  WHERE branch = OLD.name;
END;

CREATE TRIGGER IF NOT EXISTS trg_vehicle_types_sync_names
AFTER UPDATE OF name ON vehicle_types
FOR EACH ROW
BEGIN
  UPDATE vehicles
  SET type = NEW.name
  WHERE typeId = NEW.id;

  UPDATE vehicle_type_distribution
  SET name = NEW.name
  WHERE name = OLD.name;
END;

CREATE TRIGGER IF NOT EXISTS trg_vehicles_sync_names
AFTER UPDATE OF name, image ON vehicles
FOR EACH ROW
BEGIN
  UPDATE bookings
  SET vehicleName = NEW.name,
      vehicleImage = NEW.image
  WHERE vehicleId = NEW.id;

  UPDATE maintenance_records
  SET vehicleName = NEW.name
  WHERE vehicleId = NEW.id;

  UPDATE damage_reports
  SET vehicleName = NEW.name
  WHERE vehicleId = NEW.id;

  UPDATE reviews
  SET vehicleName = NEW.name
  WHERE vehicleId = NEW.id;
END;

CREATE TRIGGER IF NOT EXISTS trg_branches_vehicle_count_insert
AFTER INSERT ON vehicles
FOR EACH ROW
BEGIN
  UPDATE branches
  SET vehicleCount = (
    SELECT COUNT(*) FROM vehicles WHERE branchId = NEW.branchId
  )
  WHERE id = NEW.branchId;
END;

CREATE TRIGGER IF NOT EXISTS trg_branches_vehicle_count_delete
AFTER DELETE ON vehicles
FOR EACH ROW
BEGIN
  UPDATE branches
  SET vehicleCount = (
    SELECT COUNT(*) FROM vehicles WHERE branchId = OLD.branchId
  )
  WHERE id = OLD.branchId;
END;

CREATE TRIGGER IF NOT EXISTS trg_branches_vehicle_count_update
AFTER UPDATE OF branchId ON vehicles
FOR EACH ROW
BEGIN
  UPDATE branches
  SET vehicleCount = (
    SELECT COUNT(*) FROM vehicles WHERE branchId = OLD.branchId
  )
  WHERE id = OLD.branchId;

  UPDATE branches
  SET vehicleCount = (
    SELECT COUNT(*) FROM vehicles WHERE branchId = NEW.branchId
  )
  WHERE id = NEW.branchId;
END;

CREATE INDEX IF NOT EXISTS idx_vehicles_typeId ON vehicles(typeId);
CREATE INDEX IF NOT EXISTS idx_vehicles_branchId ON vehicles(branchId);
CREATE INDEX IF NOT EXISTS idx_vehicles_status ON vehicles(status);

CREATE INDEX IF NOT EXISTS idx_bookings_customerId ON bookings(customerId);
CREATE INDEX IF NOT EXISTS idx_bookings_vehicleId ON bookings(vehicleId);
CREATE INDEX IF NOT EXISTS idx_bookings_branchId ON bookings(branchId);
CREATE INDEX IF NOT EXISTS idx_bookings_driverId ON bookings(driverId);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(status);
CREATE INDEX IF NOT EXISTS idx_bookings_dates ON bookings(pickupDate, returnDate);

CREATE INDEX IF NOT EXISTS idx_payments_customerId ON payments(customerId);
CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status);
CREATE INDEX IF NOT EXISTS idx_payments_createdAt ON payments(createdAt);

CREATE INDEX IF NOT EXISTS idx_maintenance_vehicleId ON maintenance_records(vehicleId);
CREATE INDEX IF NOT EXISTS idx_maintenance_status ON maintenance_records(status);

CREATE INDEX IF NOT EXISTS idx_damage_bookingId ON damage_reports(bookingId);
CREATE INDEX IF NOT EXISTS idx_damage_vehicleId ON damage_reports(vehicleId);
CREATE INDEX IF NOT EXISTS idx_damage_customerId ON damage_reports(customerId);
CREATE INDEX IF NOT EXISTS idx_damage_status ON damage_reports(status);

CREATE INDEX IF NOT EXISTS idx_reviews_vehicleId ON reviews(vehicleId);
CREATE INDEX IF NOT EXISTS idx_reviews_customerId ON reviews(customerId);

CREATE INDEX IF NOT EXISTS idx_notifications_userId ON notifications(userId);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(read);
