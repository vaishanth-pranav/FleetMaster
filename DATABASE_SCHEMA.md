# DriveSmart Rentals - Database Schema

## Overview
This document describes the complete database schema for the DriveSmart Rentals application, including all tables, columns, data types, constraints, and foreign key relationships.

## Entity Relationship Diagram Reference

### Core Tables

#### 1. users
Primary table for storing user information (customers and admins).

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | TEXT | PRIMARY KEY | Unique user identifier |
| name | TEXT | NOT NULL | User's full name |
| email | TEXT | NOT NULL, UNIQUE | User's email address |
| role | TEXT | NOT NULL | User role (customer/admin) |
| phone | TEXT | - | Contact phone number |
| avatar | TEXT | - | Profile picture URL |
| createdAt | TEXT | NOT NULL | Account creation date |

#### 2. branches
Stores information about rental branch locations.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | TEXT | PRIMARY KEY | Unique branch identifier |
| name | TEXT | NOT NULL | Branch name |
| address | TEXT | NOT NULL | Physical address |
| city | TEXT | NOT NULL | City location |
| state | TEXT | NOT NULL | State/province |
| phone | TEXT | NOT NULL | Contact phone number |
| email | TEXT | NOT NULL | Branch email address |
| openingHours | TEXT | NOT NULL | Business hours |
| vehicleCount | INTEGER | NOT NULL | Number of vehicles at branch |

#### 3. vehicle_types
Defines categories of vehicles (Sedan, SUV, etc.).

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | TEXT | PRIMARY KEY | Unique type identifier |
| name | TEXT | NOT NULL | Type name (e.g., "Sedan") |
| description | TEXT | NOT NULL | Type description |
| pricePerDay | INTEGER | NOT NULL | Base daily rate |
| pricePerHour | INTEGER | NOT NULL | Base hourly rate |

#### 4. vehicles
Main vehicle inventory table.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | TEXT | PRIMARY KEY | Unique vehicle identifier |
| name | TEXT | NOT NULL | Vehicle display name |
| brand | TEXT | NOT NULL | Manufacturer brand |
| model | TEXT | NOT NULL | Model name |
| year | INTEGER | NOT NULL | Manufacturing year |
| type | TEXT | NOT NULL | Vehicle type name |
| typeId | TEXT | NOT NULL, FK | Foreign key to vehicle_types(id) |
| transmission | TEXT | NOT NULL | Automatic/Manual |
| fuelType | TEXT | NOT NULL | Petrol/Diesel/Electric/Hybrid |
| seats | INTEGER | NOT NULL | Seating capacity |
| pricePerDay | INTEGER | NOT NULL | Daily rental rate |
| pricePerHour | INTEGER | NOT NULL | Hourly rental rate |
| image | TEXT | NOT NULL | Vehicle image URL |
| status | TEXT | NOT NULL | available/rented/maintenance |
| branchId | TEXT | NOT NULL, FK | Foreign key to branches(id) |
| branchName | TEXT | NOT NULL | Branch name (denormalized) |
| features | TEXT | NOT NULL | JSON array of features |
| mileage | INTEGER | NOT NULL | Current mileage |
| registrationNumber | TEXT | NOT NULL | License plate number |
| rating | REAL | NOT NULL | Average rating (0-5) |
| reviewCount | INTEGER | NOT NULL | Number of reviews |

**Foreign Keys:**
- typeId → vehicle_types(id)
- branchId → branches(id)

#### 5. drivers
Professional drivers available for hire.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | TEXT | PRIMARY KEY | Unique driver identifier |
| name | TEXT | NOT NULL | Driver's full name |
| phone | TEXT | NOT NULL | Contact phone number |
| email | TEXT | NOT NULL | Email address |
| licenseNumber | TEXT | NOT NULL | Driver's license number |
| experience | INTEGER | NOT NULL | Years of experience |
| rating | REAL | NOT NULL | Average rating (0-5) |
| status | TEXT | NOT NULL | available/busy |
| photo | TEXT | NOT NULL | Profile photo URL |
| pricePerDay | INTEGER | NOT NULL | Daily driver fee |

#### 6. bookings
Customer vehicle reservations.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | TEXT | PRIMARY KEY | Unique booking identifier |
| customerId | TEXT | NOT NULL, FK | Foreign key to users(id) |
| customerName | TEXT | NOT NULL | Customer name (denormalized) |
| customerEmail | TEXT | NOT NULL | Customer email (denormalized) |
| vehicleId | TEXT | NOT NULL, FK | Foreign key to vehicles(id) |
| vehicleName | TEXT | NOT NULL | Vehicle name (denormalized) |
| vehicleImage | TEXT | NOT NULL | Vehicle image (denormalized) |
| branchId | TEXT | NOT NULL, FK | Foreign key to branches(id) |
| branchName | TEXT | NOT NULL | Branch name (denormalized) |
| pickupDate | TEXT | NOT NULL | Rental start date |
| returnDate | TEXT | NOT NULL | Rental end date |
| pickupTime | TEXT | NOT NULL | Pickup time |
| returnTime | TEXT | NOT NULL | Return time |
| totalDays | INTEGER | NOT NULL | Duration in days |
| basePrice | INTEGER | NOT NULL | Vehicle rental cost |
| driverFee | INTEGER | NOT NULL | Driver service fee (if any) |
| insuranceFee | INTEGER | NOT NULL | Insurance cost |
| totalAmount | INTEGER | NOT NULL | Total booking cost |
| status | TEXT | NOT NULL | pending/confirmed/completed/cancelled |
| withDriver | INTEGER | NOT NULL | 1 if driver requested, 0 otherwise |
| driverId | TEXT | FK | Foreign key to drivers(id) (optional) |
| createdAt | TEXT | NOT NULL | Booking creation date |

**Foreign Keys:**
- customerId → users(id)
- vehicleId → vehicles(id)
- branchId → branches(id)
- driverId → drivers(id) (optional)

#### 7. payments
Payment transactions for bookings.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | TEXT | PRIMARY KEY | Unique payment identifier |
| bookingId | TEXT | NOT NULL, FK | Foreign key to bookings(id) |
| customerId | TEXT | NOT NULL, FK | Foreign key to users(id) |
| customerName | TEXT | NOT NULL | Customer name (denormalized) |
| amount | INTEGER | NOT NULL | Payment amount |
| method | TEXT | NOT NULL | credit_card/debit_card/paypal/cash |
| status | TEXT | NOT NULL | pending/completed/failed/refunded |
| transactionId | TEXT | NOT NULL | Payment gateway transaction ID |
| createdAt | TEXT | NOT NULL | Payment date |

**Foreign Keys:**
- bookingId → bookings(id)
- customerId → users(id)

#### 8. maintenance_records
Vehicle maintenance and service history.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | TEXT | PRIMARY KEY | Unique maintenance record identifier |
| vehicleId | TEXT | NOT NULL, FK | Foreign key to vehicles(id) |
| vehicleName | TEXT | NOT NULL | Vehicle name (denormalized) |
| type | TEXT | NOT NULL | routine/repair/inspection |
| description | TEXT | NOT NULL | Maintenance details |
| cost | INTEGER | NOT NULL | Service cost |
| startDate | TEXT | NOT NULL | Maintenance start date |
| endDate | TEXT | - | Maintenance completion date |
| status | TEXT | NOT NULL | scheduled/in_progress/completed |
| mechanicName | TEXT | NOT NULL | Technician name |

**Foreign Keys:**
- vehicleId → vehicles(id)

#### 9. damage_reports
Vehicle damage incidents and reports.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | TEXT | PRIMARY KEY | Unique damage report identifier |
| vehicleId | TEXT | NOT NULL, FK | Foreign key to vehicles(id) |
| vehicleName | TEXT | NOT NULL | Vehicle name (denormalized) |
| bookingId | TEXT | NOT NULL, FK | Foreign key to bookings(id) |
| customerId | TEXT | NOT NULL, FK | Foreign key to users(id) |
| customerName | TEXT | NOT NULL | Customer name (denormalized) |
| description | TEXT | NOT NULL | Damage description |
| severity | TEXT | NOT NULL | minor/moderate/severe |
| repairCost | INTEGER | NOT NULL | Estimated repair cost |
| images | TEXT | NOT NULL | JSON array of image URLs |
| reportedAt | TEXT | NOT NULL | Report date |
| status | TEXT | NOT NULL | reported/under_review/approved/repaired |

**Foreign Keys:**
- vehicleId → vehicles(id)
- bookingId → bookings(id)
- customerId → users(id)

#### 10. reviews
Customer reviews and ratings for vehicles.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | TEXT | PRIMARY KEY | Unique review identifier |
| customerId | TEXT | NOT NULL, FK | Foreign key to users(id) |
| customerName | TEXT | NOT NULL | Customer name (denormalized) |
| vehicleId | TEXT | NOT NULL, FK | Foreign key to vehicles(id) |
| vehicleName | TEXT | NOT NULL | Vehicle name (denormalized) |
| bookingId | TEXT | NOT NULL, FK | Foreign key to bookings(id) |
| rating | INTEGER | NOT NULL | Rating (1-5 stars) |
| comment | TEXT | NOT NULL | Review text |
| createdAt | TEXT | NOT NULL | Review date |

**Foreign Keys:**
- customerId → users(id)
- vehicleId → vehicles(id)
- bookingId → bookings(id)

#### 11. notifications
User notifications and alerts.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | TEXT | PRIMARY KEY | Unique notification identifier |
| userId | TEXT | NOT NULL, FK | Foreign key to users(id) |
| title | TEXT | NOT NULL | Notification title |
| message | TEXT | NOT NULL | Notification message |
| type | TEXT | NOT NULL | info/success/warning/error |
| read | INTEGER | NOT NULL | 1 if read, 0 if unread |
| createdAt | TEXT | NOT NULL | Notification creation date |

**Foreign Keys:**
- userId → users(id)

---

### Dashboard/Analytics Tables

These tables store pre-computed statistics and analytics data.

#### 12. dashboard_stats
Aggregated dashboard statistics.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | TEXT | PRIMARY KEY | Unique identifier |
| totalVehicles | INTEGER | NOT NULL | Total vehicle count |
| availableVehicles | INTEGER | NOT NULL | Available vehicles |
| activeRentals | INTEGER | NOT NULL | Current active rentals |
| monthlyRevenue | INTEGER | NOT NULL | Current month revenue |
| revenueGrowth | REAL | NOT NULL | Revenue growth percentage |
| totalCustomers | INTEGER | NOT NULL | Total registered customers |
| customerGrowth | REAL | NOT NULL | Customer growth percentage |
| vehiclesInMaintenance | INTEGER | NOT NULL | Vehicles under maintenance |
| pendingBookings | INTEGER | NOT NULL | Pending booking count |
| completedBookings | INTEGER | NOT NULL | Completed booking count |
| averageRating | REAL | NOT NULL | Overall average rating |

#### 13. booking_trends
Monthly booking statistics for trend analysis.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | TEXT | PRIMARY KEY | Unique identifier |
| month | TEXT | NOT NULL | Month name |
| bookings | INTEGER | NOT NULL | Number of bookings |
| revenue | INTEGER | NOT NULL | Revenue for month |

#### 14. vehicle_type_distribution
Vehicle inventory distribution by type.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | TEXT | PRIMARY KEY | Unique identifier |
| name | TEXT | NOT NULL | Vehicle type name |
| value | INTEGER | NOT NULL | Count of vehicles |
| color | TEXT | NOT NULL | Chart color code |

#### 15. revenue_by_branch
Revenue breakdown by branch location.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | TEXT | PRIMARY KEY | Unique identifier |
| branch | TEXT | NOT NULL | Branch name |
| revenue | INTEGER | NOT NULL | Revenue amount |

---

## Foreign Key Relationships

### Visual Relationship Map

```
users (1) ━━━━< (M) bookings [customerId]
users (1) ━━━━< (M) payments [customerId]
users (1) ━━━━< (M) damage_reports [customerId]
users (1) ━━━━< (M) reviews [customerId]
users (1) ━━━━< (M) notifications [userId]

branches (1) ━━━━< (M) vehicles [branchId]
branches (1) ━━━━< (M) bookings [branchId]

vehicle_types (1) ━━━━< (M) vehicles [typeId]

vehicles (1) ━━━━< (M) bookings [vehicleId]
vehicles (1) ━━━━< (M) maintenance_records [vehicleId]
vehicles (1) ━━━━< (M) damage_reports [vehicleId]
vehicles (1) ━━━━< (M) reviews [vehicleId]

drivers (1) ━━━━< (M) bookings [driverId] (optional)

bookings (1) ━━━━< (M) payments [bookingId]
bookings (1) ━━━━< (M) damage_reports [bookingId]
bookings (1) ━━━━< (M) reviews [bookingId]
```

### Relationship Details

| Parent Table | Child Table | Relationship | Foreign Key | Type |
|--------------|-------------|--------------|-------------|------|
| users | bookings | One-to-Many | customerId | Required |
| users | payments | One-to-Many | customerId | Required |
| users | damage_reports | One-to-Many | customerId | Required |
| users | reviews | One-to-Many | customerId | Required |
| users | notifications | One-to-Many | userId | Required |
| branches | vehicles | One-to-Many | branchId | Required |
| branches | bookings | One-to-Many | branchId | Required |
| vehicle_types | vehicles | One-to-Many | typeId | Required |
| vehicles | bookings | One-to-Many | vehicleId | Required |
| vehicles | maintenance_records | One-to-Many | vehicleId | Required |
| vehicles | damage_reports | One-to-Many | vehicleId | Required |
| vehicles | reviews | One-to-Many | vehicleId | Required |
| drivers | bookings | One-to-Many | driverId | Optional |
| bookings | payments | One-to-Many | bookingId | Required |
| bookings | damage_reports | One-to-Many | bookingId | Required |
| bookings | reviews | One-to-Many | bookingId | Required |

---

## Cardinality Summary

- **1 user** can have **many bookings, payments, damage reports, reviews, and notifications**
- **1 branch** can have **many vehicles and bookings**
- **1 vehicle type** can be assigned to **many vehicles**
- **1 vehicle** can have **many bookings, maintenance records, damage reports, and reviews**
- **1 driver** can be assigned to **many bookings** (optional)
- **1 booking** can have **many payments, damage reports, and reviews**

---

## Data Integrity Rules

1. **Users** - Email must be unique across all users
2. **Vehicles** - Must belong to a valid branch and vehicle type
3. **Bookings** - Must reference valid customer, vehicle, and branch; driverId is optional
4. **Payments** - Must reference a valid booking and customer
5. **Maintenance Records** - Must reference a valid vehicle
6. **Damage Reports** - Must reference valid vehicle, booking, and customer
7. **Reviews** - Must reference valid customer, vehicle, and booking
8. **Notifications** - Must reference a valid user

---

## Indexes Recommendation

For optimal query performance, consider creating indexes on:

- `users.email` (already unique, auto-indexed)
- `vehicles.status`
- `vehicles.branchId`
- `vehicles.typeId`
- `bookings.customerId`
- `bookings.vehicleId`
- `bookings.status`
- `bookings.pickupDate` and `bookings.returnDate`
- `payments.bookingId`
- `payments.customerId`
- `maintenance_records.vehicleId`
- `damage_reports.vehicleId`
- `reviews.vehicleId`
- `notifications.userId`

---

## Notes

- All `id` fields use TEXT (UUID) as primary keys
- Date/time fields are stored as TEXT in ISO 8601 format
- Boolean values are stored as INTEGER (0 or 1)
- JSON arrays (features, images) are stored as TEXT
- Dashboard tables are denormalized for performance
- Some fields are denormalized (e.g., customerName, vehicleName) to reduce JOIN operations

---

Generated: February 6, 2026
Database Type: SQLite (Cloudflare D1)
