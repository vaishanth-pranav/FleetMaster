export interface Env {
  DB: any; // D1Database
}

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

function jsonResponse(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      ...corsHeaders,
    },
  });
}

function parseJsonArray(value: unknown) {
  if (typeof value !== "string" || value.length === 0) {
    return [];
  }
  try {
    return JSON.parse(value);
  } catch {
    return [];
  }
}

function toBoolean(value: unknown) {
  if (typeof value === "boolean") {
    return value;
  }
  if (typeof value === "number") {
    return value === 1;
  }
  if (typeof value === "string") {
    return value === "1" || value.toLowerCase() === "true";
  }
  return false;
}

function mapVehicle(row: Record<string, unknown>) {
  return {
    ...row,
    features: parseJsonArray(row.features),
  };
}

function mapDamageReport(row: Record<string, unknown>) {
  return {
    ...row,
    images: parseJsonArray(row.images),
  };
}

function mapBooking(row: Record<string, unknown>) {
  return {
    ...row,
    withDriver: toBoolean(row.withDriver),
  };
}

function mapNotification(row: Record<string, unknown>) {
  return {
    ...row,
    read: toBoolean(row.read),
  };
}

async function listTable(env: Env, table: string) {
  const { results } = await env.DB.prepare(`SELECT * FROM ${table}`).all();
  return results ?? [];
}

async function getRowById(env: Env, table: string, id: string) {
  const { results } = await env.DB.prepare(`SELECT * FROM ${table} WHERE id = ? LIMIT 1`).bind(id).all();
  if (!results || results.length === 0) {
    return null;
  }
  return results[0];
}

export default {
  async fetch(request: Request, env: Env) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    const url = new URL(request.url);
    const segments = url.pathname.replace(/^\/+|\/+$/g, "").split("/");

    if (segments[0] !== "api") {
      return new Response("Not found", { status: 404, headers: corsHeaders });
    }

    const resource = segments[1];
    const resourceId = segments[2];

    if (resource === "health" && request.method === "GET") {
      return jsonResponse({ ok: true });
    }

    if (resource === "vehicles") {
      if (request.method === "GET" && resourceId) {
        const vehicle = await getRowById(env, "vehicles", resourceId);
        return vehicle ? jsonResponse(mapVehicle(vehicle as Record<string, unknown>)) : jsonResponse(null, 404);
      }
      if (request.method === "GET") {
        const rows = await listTable(env, "vehicles");
        return jsonResponse(rows.map((row: Record<string, unknown>) => mapVehicle(row as Record<string, unknown>)));
      }
      if (request.method === "POST") {
        const payload = (await request.json()) as Record<string, unknown>;
        const id = crypto.randomUUID();
        const features = Array.isArray(payload.features) ? JSON.stringify(payload.features) : "[]";
        const status = typeof payload.status === "string" ? payload.status : "available";
        const rating = typeof payload.rating === "number" ? payload.rating : 0;
        const reviewCount = typeof payload.reviewCount === "number" ? payload.reviewCount : 0;
        const mileage = typeof payload.mileage === "number" ? payload.mileage : 0;
        
        await env.DB.prepare(
          "INSERT INTO vehicles (id, name, brand, model, year, type, typeId, transmission, fuelType, seats, pricePerDay, pricePerHour, image, status, branchId, branchName, features, mileage, registrationNumber, rating, reviewCount) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
        ).bind(
          id,
          payload.name,
          payload.brand,
          payload.model,
          payload.year,
          payload.type,
          payload.typeId,
          payload.transmission,
          payload.fuelType,
          payload.seats,
          payload.pricePerDay,
          payload.pricePerHour,
          payload.image,
          status,
          payload.branchId,
          payload.branchName,
          features,
          mileage,
          payload.registrationNumber,
          rating,
          reviewCount
        ).run();
        
        return jsonResponse({ id, ...payload, status, rating, reviewCount, mileage, features: payload.features }, 201);
      }
    }

    if (resource === "vehicle-types" && request.method === "GET") {
      return jsonResponse(await listTable(env, "vehicle_types"));
    }

    if (resource === "branches") {
      if (request.method === "GET") {
        return jsonResponse(await listTable(env, "branches"));
      }
      if (request.method === "POST") {
        const payload = (await request.json()) as Record<string, unknown>;
        const id = crypto.randomUUID();
        const vehicleCount = typeof payload.vehicleCount === "number" ? payload.vehicleCount : 0;
        await env.DB.prepare(
          "INSERT INTO branches (id, name, address, city, state, phone, email, openingHours, vehicleCount) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
        ).bind(
          id,
          payload.name,
          payload.address,
          payload.city,
          payload.state,
          payload.phone,
          payload.email,
          payload.openingHours,
          vehicleCount
        ).run();
        return jsonResponse({ id, ...payload, vehicleCount }, 201);
      }
    }

    if (resource === "drivers" && request.method === "GET") {
      return jsonResponse(await listTable(env, "drivers"));
    }

    if (resource === "reviews" && request.method === "GET") {
      return jsonResponse(await listTable(env, "reviews"));
    }

    if (resource === "bookings") {
      if (request.method === "GET") {
        const rows = await listTable(env, "bookings");
        return jsonResponse(rows.map((row: Record<string, unknown>) => mapBooking(row as Record<string, unknown>)));
      }
      if (request.method === "POST") {
        const payload = (await request.json()) as Record<string, unknown>;
        const id = crypto.randomUUID();
        const status = typeof payload.status === "string" ? payload.status : "pending";
        const createdAt = typeof payload.createdAt === "string" ? payload.createdAt : new Date().toISOString().split("T")[0];
        await env.DB.prepare(
          "INSERT INTO bookings (id, customerId, customerName, customerEmail, vehicleId, vehicleName, vehicleImage, branchId, branchName, pickupDate, returnDate, pickupTime, returnTime, totalDays, basePrice, driverFee, insuranceFee, totalAmount, status, withDriver, driverId, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
        ).bind(
          id,
          payload.customerId,
          payload.customerName,
          payload.customerEmail,
          payload.vehicleId,
          payload.vehicleName,
          payload.vehicleImage,
          payload.branchId,
          payload.branchName,
          payload.pickupDate,
          payload.returnDate,
          payload.pickupTime,
          payload.returnTime,
          payload.totalDays,
          payload.basePrice,
          payload.driverFee,
          payload.insuranceFee,
          payload.totalAmount,
          status,
          payload.withDriver ? 1 : 0,
          payload.driverId ?? null,
          createdAt
        ).run();
        return jsonResponse({ id, ...payload, status, createdAt }, 201);
      }
    }

    if (resource === "payments") {
      if (request.method === "GET") {
        return jsonResponse(await listTable(env, "payments"));
      }
      if (request.method === "POST") {
        const payload = (await request.json()) as Record<string, unknown>;
        const id = crypto.randomUUID();
        const status = typeof payload.status === "string" ? payload.status : "completed";
        const createdAt = typeof payload.createdAt === "string" ? payload.createdAt : new Date().toISOString().split("T")[0];
        const transactionId = typeof payload.transactionId === "string" ? payload.transactionId : `TXN-${Date.now()}`;
        await env.DB.prepare(
          "INSERT INTO payments (id, bookingId, customerId, customerName, amount, method, status, transactionId, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
        ).bind(
          id,
          payload.bookingId,
          payload.customerId,
          payload.customerName,
          payload.amount,
          payload.method,
          status,
          transactionId,
          createdAt
        ).run();
        return jsonResponse({ id, ...payload, status, transactionId, createdAt }, 201);
      }
    }

    if (resource === "maintenance-records") {
      if (request.method === "GET") {
        return jsonResponse(await listTable(env, "maintenance_records"));
      }
      if (request.method === "POST") {
        const payload = (await request.json()) as Record<string, unknown>;
        const id = crypto.randomUUID();
        const status = typeof payload.status === "string" ? payload.status : "scheduled";
        await env.DB.prepare(
          "INSERT INTO maintenance_records (id, vehicleId, vehicleName, type, description, cost, startDate, endDate, status, mechanicName) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
        ).bind(
          id,
          payload.vehicleId,
          payload.vehicleName,
          payload.type,
          payload.description,
          payload.cost,
          payload.startDate,
          payload.endDate ?? null,
          status,
          payload.mechanicName
        ).run();
        return jsonResponse({ id, ...payload, status }, 201);
      }
    }

    if (resource === "damage-reports") {
      if (request.method === "GET") {
        const rows = await listTable(env, "damage_reports");
        return jsonResponse(rows.map((row: Record<string, unknown>) => mapDamageReport(row as Record<string, unknown>)));
      }
      if (request.method === "POST") {
        const payload = (await request.json()) as Record<string, unknown>;
        const id = crypto.randomUUID();
        const images = Array.isArray(payload.images) ? JSON.stringify(payload.images) : "[]";
        const status = typeof payload.status === "string" ? payload.status : "reported";
        const reportedAt = typeof payload.reportedAt === "string" ? payload.reportedAt : new Date().toISOString().split("T")[0];
        await env.DB.prepare(
          "INSERT INTO damage_reports (id, vehicleId, vehicleName, bookingId, customerId, customerName, description, severity, repairCost, images, reportedAt, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
        ).bind(
          id,
          payload.vehicleId,
          payload.vehicleName,
          payload.bookingId,
          payload.customerId,
          payload.customerName,
          payload.description,
          payload.severity,
          payload.repairCost,
          images,
          reportedAt,
          status
        ).run();
        return jsonResponse({ id, ...payload, images: payload.images, status, reportedAt }, 201);
      }
    }

    if (resource === "notifications" && request.method === "GET") {
      const rows = await listTable(env, "notifications");
      return jsonResponse(rows.map((row: Record<string, unknown>) => mapNotification(row as Record<string, unknown>)));
    }

    if (resource === "users") {
      if (request.method === "GET") {
        const email = url.searchParams.get("email");
        if (email) {
          const { results } = await env.DB.prepare("SELECT * FROM users WHERE lower(email) = lower(?) LIMIT 1").bind(email).all();
          return jsonResponse(results && results[0] ? results[0] : null);
        }
        return jsonResponse(await listTable(env, "users"));
      }
      if (request.method === "POST") {
        const payload = (await request.json()) as Record<string, unknown>;
        const id = crypto.randomUUID();
        const createdAt = typeof payload.createdAt === "string" ? payload.createdAt : new Date().toISOString().split("T")[0];
        const role = typeof payload.role === "string" ? payload.role : "customer";
        await env.DB.prepare(
          "INSERT INTO users (id, name, email, role, phone, avatar, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?)"
        ).bind(
          id,
          payload.name,
          payload.email,
          role,
          payload.phone ?? null,
          payload.avatar ?? null,
          createdAt
        ).run();
        return jsonResponse({ id, ...payload, role, createdAt }, 201);
      }
    }

    if (resource === "dashboard-stats" && request.method === "GET") {
      const stats = await getRowById(env, "dashboard_stats", "1");
      return jsonResponse(stats ?? null);
    }

    if (resource === "booking-trends" && request.method === "GET") {
      return jsonResponse(await listTable(env, "booking_trends"));
    }

    if (resource === "vehicle-type-distribution" && request.method === "GET") {
      return jsonResponse(await listTable(env, "vehicle_type_distribution"));
    }

    if (resource === "revenue-by-branch" && request.method === "GET") {
      return jsonResponse(await listTable(env, "revenue_by_branch"));
    }

    return new Response("Not found", { status: 404, headers: corsHeaders });
  },
};
