INSERT INTO users (id, name, email, role, phone, avatar, createdAt) VALUES
  ('1', 'John Admin', 'admin@fleetmaster.com', 'admin', '+1 234 567 890', NULL, '2024-01-15'),
  ('2', 'Sarah Customer', 'sarah@email.com', 'customer', '+1 345 678 901', NULL, '2024-02-20'),
  ('3', 'Mike Johnson', 'mike@email.com', 'customer', '+1 456 789 012', NULL, '2024-03-10'),
  ('4', 'Emily Davis', 'emily@email.com', 'customer', '+1 567 890 123', NULL, '2024-03-25'),
  ('5', 'James Wilson', 'james@email.com', 'customer', '+1 678 901 234', NULL, '2024-04-05'),
  ('6', 'Jennifer Lee', 'jennifer@email.com', 'customer', '+1 789 012 345', NULL, '2024-04-15'),
  ('7', 'Robert Brown', 'robert@email.com', 'customer', '+1 890 123 456', NULL, '2024-05-01'),
  ('8', 'Lisa Martinez', 'lisa@email.com', 'customer', '+1 901 234 567', NULL, '2024-05-10'),
  ('9', 'Admin Manager', 'manager@fleetmaster.com', 'admin', '+1 212 555 0199', NULL, '2024-01-01');

INSERT INTO branches (id, name, address, city, state, phone, email, openingHours, vehicleCount) VALUES
  ('1', 'Downtown Hub', '123 Main Street', 'New York', 'NY', '+1 212 555 0100', 'downtown@fleetmaster.com', '8:00 AM - 8:00 PM', 45),
  ('2', 'Airport Terminal', 'JFK Airport Terminal 4', 'New York', 'NY', '+1 212 555 0200', 'airport@fleetmaster.com', '24/7', 60),
  ('3', 'Brooklyn Center', '456 Atlantic Ave', 'Brooklyn', 'NY', '+1 718 555 0300', 'brooklyn@fleetmaster.com', '7:00 AM - 9:00 PM', 35),
  ('4', 'Manhattan Midtown', '789 5th Avenue', 'New York', 'NY', '+1 212 555 0400', 'midtown@fleetmaster.com', '8:00 AM - 10:00 PM', 50),
  ('5', 'Queens Plaza', '321 Queens Blvd', 'Queens', 'NY', '+1 718 555 0500', 'queens@fleetmaster.com', '7:00 AM - 9:00 PM', 30),
  ('6', 'Long Island Hub', '654 Hempstead Tpke', 'Hempstead', 'NY', '+1 516 555 0600', 'longisland@fleetmaster.com', '8:00 AM - 8:00 PM', 40);

INSERT INTO vehicle_types (id, name, description, pricePerDay, pricePerHour) VALUES
  ('1', 'Economy', 'Fuel-efficient compact cars', 45, 8),
  ('2', 'Sedan', 'Comfortable mid-size sedans', 65, 12),
  ('3', 'SUV', 'Spacious sport utility vehicles', 95, 18),
  ('4', 'Luxury', 'Premium luxury vehicles', 150, 28),
  ('5', 'Van', 'Multi-passenger vans', 120, 22);

INSERT INTO vehicles (id, name, brand, model, year, type, typeId, transmission, fuelType, seats, pricePerDay, pricePerHour, image, status, branchId, branchName, features, mileage, registrationNumber, rating, reviewCount) VALUES
  ('1', 'Toyota Camry', 'Toyota', 'Camry', 2024, 'Sedan', '2', 'Automatic', 'Hybrid', 5, 65, 12, 'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=800', 'available', '1', 'Downtown Hub', '["GPS Navigation","Bluetooth","Backup Camera","Apple CarPlay","Heated Seats"]', 15420, 'NYC-1234', 4.8, 124),
  ('2', 'Honda CR-V', 'Honda', 'CR-V', 2024, 'SUV', '3', 'Automatic', 'Petrol', 5, 95, 18, 'https://images.unsplash.com/photo-1568844293986-ca047c5dbe5c?w=800', 'available', '1', 'Downtown Hub', '["GPS Navigation","Sunroof","Leather Seats","Lane Assist","Wireless Charging"]', 8200, 'NYC-2345', 4.9, 89),
  ('3', 'BMW 5 Series', 'BMW', '530i', 2024, 'Luxury', '4', 'Automatic', 'Petrol', 5, 150, 28, 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800', 'rented', '2', 'Airport Terminal', '["Premium Sound","Massage Seats","Night Vision","Head-up Display","Ambient Lighting"]', 5600, 'NYC-3456', 4.9, 56),
  ('4', 'Hyundai Elantra', 'Hyundai', 'Elantra', 2023, 'Economy', '1', 'Automatic', 'Petrol', 5, 45, 8, 'https://images.unsplash.com/photo-1619682817481-e994891cd1f5?w=800', 'available', '3', 'Brooklyn Center', '["Bluetooth","USB Charging","Backup Camera","Cruise Control"]', 22100, 'NYC-4567', 4.6, 203),
  ('5', 'Tesla Model 3', 'Tesla', 'Model 3', 2024, 'Sedan', '2', 'Automatic', 'Electric', 5, 120, 22, 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=800', 'available', '1', 'Downtown Hub', '["Autopilot","Premium Audio","Glass Roof","Fast Charging","Full Self-Driving"]', 12300, 'NYC-5678', 4.9, 178),
  ('6', 'Mercedes-Benz E-Class', 'Mercedes-Benz', 'E350', 2024, 'Luxury', '4', 'Automatic', 'Diesel', 5, 175, 32, 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=800', 'maintenance', '4', 'Manhattan Midtown', '["MBUX System","Air Suspension","Burmester Audio","360 Camera","Heated Steering"]', 9800, 'NYC-6789', 5.0, 42),
  ('7', 'Toyota Sienna', 'Toyota', 'Sienna', 2024, 'Van', '5', 'Automatic', 'Hybrid', 8, 120, 22, 'https://images.unsplash.com/photo-1559038465-e0ca2910a795?w=800', 'available', '2', 'Airport Terminal', '["Rear Entertainment","Power Sliding Doors","AWD","Captain Chairs","WiFi Hotspot"]', 18500, 'NYC-7890', 4.7, 67),
  ('8', 'Ford Mustang', 'Ford', 'Mustang GT', 2024, 'Luxury', '4', 'Manual', 'Petrol', 4, 180, 35, 'https://images.unsplash.com/photo-1584345604476-8ec5e12e42dd?w=800', 'available', '4', 'Manhattan Midtown', '["V8 Engine","Track Mode","Brembo Brakes","Recaro Seats","Active Exhaust"]', 7200, 'NYC-8901', 4.8, 93),
  ('9', 'Nissan Altima', 'Nissan', 'Altima', 2023, 'Sedan', '2', 'Automatic', 'Petrol', 5, 60, 11, 'https://images.unsplash.com/photo-1620287360956-d62c14b80caf?w=800', 'available', '5', 'Queens Plaza', '["Bluetooth","Touchscreen","Backup Camera","Cruise Control"]', 28900, 'NYC-9012', 4.7, 156),
  ('10', 'Chevrolet Traverse', 'Chevrolet', 'Traverse', 2024, 'SUV', '3', 'Automatic', 'Petrol', 8, 105, 20, 'https://images.unsplash.com/photo-1533473359331-35ad069b5bef?w=800', 'available', '6', 'Long Island Hub', '["3-Row Seating","Touchscreen","Backup Camera","Bluetooth","Teen Driver"]', 11200, 'NYC-1012', 4.8, 78),
  ('11', 'Audi Q7', 'Audi', 'Q7', 2024, 'SUV', '3', 'Automatic', 'Petrol', 7, 140, 26, 'https://images.unsplash.com/photo-1606611013016-969c19d4a42f?w=800', 'available', '2', 'Airport Terminal', '["Virtual Cockpit","Bang Olufsen Audio","Adaptive Air Suspension","Matrix Headlights"]', 6500, 'NYC-1134', 4.9, 89),
  ('12', 'Honda Civic', 'Honda', 'Civic', 2023, 'Economy', '1', 'Automatic', 'Petrol', 5, 48, 9, 'https://images.unsplash.com/photo-1631435550821-ac4ba2a7ada2?w=800', 'available', '3', 'Brooklyn Center', '["Bluetooth","Touchscreen","Rearview Camera","Adaptive Cruise"]', 19800, 'NYC-1256', 4.7, 234);

INSERT INTO drivers (id, name, phone, email, licenseNumber, experience, rating, status, photo, pricePerDay) VALUES
  ('1', 'David Williams', '+1 555 123 456', 'david@fleetmaster.com', 'DL-123456', 8, 4.9, 'on_trip', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400', 50),
  ('2', 'Chris Anderson', '+1 555 234 567', 'chris@fleetmaster.com', 'DL-234567', 5, 4.7, 'available', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400', 45),
  ('3', 'Maria Garcia', '+1 555 345 678', 'maria@fleetmaster.com', 'DL-345678', 10, 5.0, 'available', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400', 55),
  ('4', 'Thomas Rodriguez', '+1 555 456 789', 'thomas@fleetmaster.com', 'DL-456789', 7, 4.8, 'available', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400', 52),
  ('5', 'Amanda White', '+1 555 567 890', 'amanda@fleetmaster.com', 'DL-567890', 6, 4.6, 'off_duty', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400', 48);

INSERT INTO bookings (id, customerId, customerName, customerEmail, vehicleId, vehicleName, vehicleImage, branchId, branchName, pickupDate, returnDate, pickupTime, returnTime, totalDays, basePrice, driverFee, insuranceFee, totalAmount, status, withDriver, driverId, createdAt) VALUES
  ('1', '2', 'Sarah Customer', 'sarah@email.com', '3', 'BMW 5 Series', 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800', '2', 'Airport Terminal', '2024-02-01', '2024-02-05', '10:00', '18:00', 4, 600, 200, 80, 880, 'active', 1, '1', '2024-01-28'),
  ('2', '3', 'Mike Johnson', 'mike@email.com', '1', 'Toyota Camry', 'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=800', '1', 'Downtown Hub', '2024-02-10', '2024-02-12', '09:00', '17:00', 2, 130, 0, 40, 170, 'confirmed', 0, NULL, '2024-02-05'),
  ('3', '4', 'Emily Davis', 'emily@email.com', '5', 'Tesla Model 3', 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=800', '1', 'Downtown Hub', '2024-01-20', '2024-01-25', '14:00', '14:00', 5, 600, 0, 100, 700, 'completed', 0, NULL, '2024-01-15'),
  ('4', '2', 'Sarah Customer', 'sarah@email.com', '7', 'Toyota Sienna', 'https://images.unsplash.com/photo-1559038465-e0ca2910a795?w=800', '2', 'Airport Terminal', '2024-02-15', '2024-02-18', '11:00', '11:00', 3, 360, 150, 60, 570, 'pending', 1, '2', '2024-02-08'),
  ('5', '5', 'James Wilson', 'james@email.com', '2', 'Honda CR-V', 'https://images.unsplash.com/photo-1568844293986-ca047c5dbe5c?w=800', '1', 'Downtown Hub', '2024-02-20', '2024-02-24', '08:00', '17:00', 4, 380, 200, 76, 656, 'completed', 1, '3', '2024-02-15'),
  ('6', '6', 'Jennifer Lee', 'jennifer@email.com', '4', 'Hyundai Elantra', 'https://images.unsplash.com/photo-1619682817481-e994891cd1f5?w=800', '3', 'Brooklyn Center', '2024-01-28', '2024-02-02', '10:00', '16:00', 5, 225, 0, 45, 270, 'completed', 0, NULL, '2024-01-22'),
  ('7', '7', 'Robert Brown', 'robert@email.com', '8', 'Ford Mustang', 'https://images.unsplash.com/photo-1584345604476-8ec5e12e42dd?w=800', '4', 'Manhattan Midtown', '2024-02-22', '2024-02-25', '12:00', '18:00', 3, 540, 150, 90, 780, 'confirmed', 1, '4', '2024-02-18'),
  ('8', '8', 'Lisa Martinez', 'lisa@email.com', '10', 'Chevrolet Traverse', 'https://images.unsplash.com/photo-1533473359331-35ad069b5bef?w=800', '6', 'Long Island Hub', '2024-02-26', '2024-03-02', '09:00', '17:00', 6, 630, 300, 108, 1038, 'pending', 1, '5', '2024-02-20'),
  ('9', '3', 'Mike Johnson', 'mike@email.com', '9', 'Nissan Altima', 'https://images.unsplash.com/photo-1620287360956-d62c14b80caf?w=800', '5', 'Queens Plaza', '2024-02-05', '2024-02-07', '14:00', '14:00', 2, 120, 0, 24, 144, 'completed', 0, NULL, '2024-02-01'),
  ('10', '4', 'Emily Davis', 'emily@email.com', '11', 'Audi Q7', 'https://images.unsplash.com/photo-1606611013016-969c19d4a42f?w=800', '2', 'Airport Terminal', '2024-02-28', '2024-03-05', '10:00', '10:00', 7, 980, 350, 147, 1477, 'active', 1, '1', '2024-02-22');

INSERT INTO payments (id, bookingId, customerId, customerName, amount, method, status, transactionId, createdAt) VALUES
  ('1', '1', '2', 'Sarah Customer', 880, 'Card', 'completed', 'TXN001234', '2024-01-28'),
  ('2', '2', '3', 'Mike Johnson', 170, 'UPI', 'completed', 'TXN002345', '2024-02-05'),
  ('3', '3', '4', 'Emily Davis', 700, 'Net Banking', 'completed', 'TXN003456', '2024-01-15'),
  ('4', '4', '2', 'Sarah Customer', 570, 'Card', 'pending', 'TXN004567', '2024-02-08'),
  ('5', '5', '5', 'James Wilson', 656, 'Card', 'completed', 'TXN005678', '2024-02-15'),
  ('6', '6', '6', 'Jennifer Lee', 270, 'UPI', 'completed', 'TXN006789', '2024-01-22'),
  ('7', '7', '7', 'Robert Brown', 780, 'Net Banking', 'completed', 'TXN007890', '2024-02-18'),
  ('8', '8', '8', 'Lisa Martinez', 1038, 'Card', 'pending', 'TXN008901', '2024-02-20'),
  ('9', '9', '3', 'Mike Johnson', 144, 'UPI', 'completed', 'TXN009012', '2024-02-01'),
  ('10', '10', '4', 'Emily Davis', 1477, 'Card', 'completed', 'TXN0010123', '2024-02-22');

INSERT INTO maintenance_records (id, vehicleId, vehicleName, type, description, cost, startDate, endDate, status, mechanicName) VALUES
  ('1', '6', 'Mercedes-Benz E-Class', 'Routine', 'Oil change and filter replacement', 450, '2024-02-01', NULL, 'in_progress', 'Robert Smith'),
  ('2', '4', 'Hyundai Elantra', 'Inspection', 'Annual safety inspection', 120, '2024-01-25', '2024-01-25', 'completed', 'James Wilson'),
  ('3', '8', 'Ford Mustang', 'Repair', 'Brake pad replacement', 380, '2024-02-10', NULL, 'scheduled', 'Michael Brown'),
  ('4', '1', 'Toyota Camry', 'Routine', 'Tire rotation and alignment', 180, '2024-02-15', '2024-02-15', 'completed', 'Robert Smith'),
  ('5', '5', 'Tesla Model 3', 'Inspection', 'Battery check and software update', 250, '2024-01-30', '2024-01-30', 'completed', 'Sarah Johnson'),
  ('6', '10', 'Chevrolet Traverse', 'Repair', 'Transmission fluid service', 320, '2024-02-20', NULL, 'in_progress', 'Michael Brown');

INSERT INTO damage_reports (id, vehicleId, vehicleName, bookingId, customerId, customerName, description, severity, repairCost, images, reportedAt, status) VALUES
  ('1', '4', 'Hyundai Elantra', '2', '3', 'Mike Johnson', 'Minor scratch on rear bumper', 'minor', 150, '[]', '2024-02-13', 'under_review'),
  ('2', '1', 'Toyota Camry', '1', '2', 'Sarah Customer', 'Cracked windshield from road debris', 'moderate', 450, '[]', '2024-02-06', 'resolved'),
  ('3', '9', 'Nissan Altima', '9', '3', 'Mike Johnson', 'Minor dent on driver door', 'minor', 200, '[]', '2024-02-08', 'resolved'),
  ('4', '7', 'Toyota Sienna', '4', '2', 'Sarah Customer', 'Scuff mark on front bumper', 'minor', 120, '[]', '2024-02-18', 'under_review');

INSERT INTO reviews (id, customerId, customerName, vehicleId, vehicleName, bookingId, rating, comment, createdAt) VALUES
  ('1', '2', 'Sarah Customer', '3', 'BMW 5 Series', '1', 5, 'Excellent car! Very clean and comfortable. Will definitely rent again.', '2024-02-06'),
  ('2', '4', 'Emily Davis', '5', 'Tesla Model 3', '3', 5, 'Amazing experience with the Tesla. Smooth ride and great range.', '2024-01-26'),
  ('3', '3', 'Mike Johnson', '1', 'Toyota Camry', '2', 4, 'Good reliable car. Minor issue with GPS but otherwise great.', '2024-02-13'),
  ('4', '5', 'James Wilson', '2', 'Honda CR-V', '5', 5, 'Spacious and comfortable. Perfect for family trips!', '2024-02-25'),
  ('5', '6', 'Jennifer Lee', '4', 'Hyundai Elantra', '6', 4, 'Good value for money. Clean interior and good fuel efficiency.', '2024-02-03'),
  ('6', '7', 'Robert Brown', '8', 'Ford Mustang', '7', 5, 'What an amazing performance! Worth every penny.', '2024-02-26'),
  ('7', '8', 'Lisa Martinez', '10', 'Chevrolet Traverse', '8', 4, 'Great for long drives with family. Comfortable seats.', '2024-03-03'),
  ('8', '3', 'Mike Johnson', '9', 'Nissan Altima', '9', 5, 'Excellent sedan at great price. Will rent again.', '2024-02-08');

INSERT INTO notifications (id, userId, title, message, type, read, createdAt) VALUES
  ('1', '1', 'New Booking', 'Sarah Customer has made a new booking for Toyota Sienna', 'booking', 0, '2024-02-08'),
  ('2', '1', 'Payment Received', 'Payment of $700 received from Emily Davis', 'payment', 1, '2024-01-15'),
  ('3', '1', 'Maintenance Alert', 'Mercedes-Benz E-Class scheduled for maintenance', 'maintenance', 0, '2024-02-01'),
  ('4', '1', 'New Review', 'James Wilson left a 5-star review for Honda CR-V', 'review', 0, '2024-02-25'),
  ('5', '1', 'Damage Report', 'Damage report filed for Toyota Sienna on booking #4', 'damage', 0, '2024-02-18'),
  ('6', '9', 'Booking Completed', 'Booking #3 completed by Emily Davis - Tesla Model 3', 'booking', 1, '2024-01-26');

INSERT INTO dashboard_stats (id, totalVehicles, availableVehicles, activeRentals, monthlyRevenue, revenueGrowth, totalCustomers, customerGrowth, vehiclesInMaintenance, pendingBookings, completedBookings, averageRating) VALUES
  ('1', 12, 8, 3, 15840, 22.5, 234, 12.8, 2, 4, 58, 4.85);

INSERT INTO booking_trends (id, month, bookings, revenue) VALUES
  ('1', 'Jan', 42, 8500),
  ('2', 'Feb', 72, 15840),
  ('3', 'Mar', 58, 12400),
  ('4', 'Apr', 68, 14200),
  ('5', 'May', 75, 16800),
  ('6', 'Jun', 82, 18900);

INSERT INTO vehicle_type_distribution (id, name, value, color) VALUES
  ('1', 'Sedan', 35, '#000000'),
  ('2', 'SUV', 28, '#333333'),
  ('3', 'Luxury', 18, '#666666'),
  ('4', 'Economy', 12, '#999999'),
  ('5', 'Van', 7, '#CCCCCC');

INSERT INTO revenue_by_branch (id, branch, revenue) VALUES
  ('1', 'Downtown Hub', 32500),
  ('2', 'Airport Terminal', 48900),
  ('3', 'Brooklyn Center', 21400),
  ('4', 'Manhattan Midtown', 42300),
  ('5', 'Queens Plaza', 18600),
  ('6', 'Long Island Hub', 16500);
