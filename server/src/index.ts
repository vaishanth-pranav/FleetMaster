export interface Env {
  DB: any; // D1Database
}

interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: "admin" | "customer";
  phone?: string | null;
  avatar?: string | null;
  createdAt: string;
}

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

const PASSWORD_ITERATIONS = 100000;
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7;
const textEncoder = new TextEncoder();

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

function toHex(bytes: Uint8Array) {
  return Array.from(bytes)
    .map(byte => byte.toString(16).padStart(2, "0"))
    .join("");
}

function hexToBytes(value: string) {
  if (value.length % 2 !== 0) {
    throw new Error("Invalid hex string");
  }
  const bytes = new Uint8Array(value.length / 2);
  for (let i = 0; i < value.length; i += 2) {
    bytes[i / 2] = Number.parseInt(value.slice(i, i + 2), 16);
  }
  return bytes;
}

function generateRandomHex(byteLength: number) {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return toHex(bytes);
}

async function sha256Hex(value: string) {
  const digest = await crypto.subtle.digest("SHA-256", textEncoder.encode(value));
  return toHex(new Uint8Array(digest));
}

async function pbkdf2Hex(password: string, saltHex: string, iterations: number) {
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    textEncoder.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );

  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      hash: "SHA-256",
      iterations,
      salt: hexToBytes(saltHex),
    },
    keyMaterial,
    256
  );

  return toHex(new Uint8Array(derivedBits));
}

function timingSafeEqual(a: string, b: string) {
  if (a.length !== b.length) {
    return false;
  }

  let mismatch = 0;
  for (let i = 0; i < a.length; i++) {
    mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return mismatch === 0;
}

function isStrongPassword(password: string) {
  return password.length >= 8 && /[A-Z]/.test(password) && /\d/.test(password);
}

async function hashPassword(password: string) {
  const saltHex = generateRandomHex(16);
  const hashHex = await pbkdf2Hex(password, saltHex, PASSWORD_ITERATIONS);
  return `pbkdf2$${PASSWORD_ITERATIONS}$${saltHex}$${hashHex}`;
}

async function verifyPassword(password: string, storedHash: string) {
  const [algorithm, iterationText, saltHex, expectedHashHex] = storedHash.split("$");
  if (algorithm !== "pbkdf2") {
    return false;
  }

  const iterations = Number.parseInt(iterationText, 10);
  if (!Number.isFinite(iterations) || iterations < 1 || !saltHex || !expectedHashHex) {
    return false;
  }

  const actualHashHex = await pbkdf2Hex(password, saltHex, iterations);
  return timingSafeEqual(actualHashHex, expectedHashHex);
}

function getBearerToken(request: Request) {
  const authHeader = request.headers.get("Authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }
  const token = authHeader.slice("Bearer ".length).trim();
  return token.length > 0 ? token : null;
}

async function getAuthenticatedUser(request: Request, env: Env): Promise<AuthUser | null> {
  const token = getBearerToken(request);
  if (!token) {
    return null;
  }

  const tokenHash = await sha256Hex(token);
  const now = new Date().toISOString();

  const user = await env.DB.prepare(
    `SELECT u.id, u.name, u.email, u.role, u.phone, u.avatar, u.createdAt
     FROM user_sessions s
     JOIN users u ON u.id = s.userId
     WHERE s.tokenHash = ?
       AND s.revokedAt IS NULL
       AND s.expiresAt > ?
     LIMIT 1`
  ).bind(tokenHash, now).first<AuthUser>();

  return user ?? null;
}

async function createSession(env: Env, userId: string, request: Request) {
  const token = generateRandomHex(32);
  const tokenHash = await sha256Hex(token);
  const now = new Date().toISOString();
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();
  const sessionId = crypto.randomUUID();
  const userAgent = request.headers.get("User-Agent") ?? null;
  const ipAddress = request.headers.get("CF-Connecting-IP") ?? null;

  await env.DB.prepare(
    "INSERT INTO user_sessions (id, userId, tokenHash, createdAt, expiresAt, revokedAt, userAgent, ipAddress) VALUES (?, ?, ?, ?, ?, NULL, ?, ?)"
  ).bind(sessionId, userId, tokenHash, now, expiresAt, userAgent, ipAddress).run();

  return token;
}

function toAuthUserResponse(user: AuthUser) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone ?? null,
    avatar: user.avatar ?? null,
    createdAt: user.createdAt,
  };
}

function unauthorizedResponse() {
  return jsonResponse({ error: "Unauthorized" }, 401);
}

function forbiddenResponse() {
  return jsonResponse({ error: "Forbidden" }, 403);
}

async function requireAuth(request: Request, env: Env) {
  return getAuthenticatedUser(request, env);
}

async function requireAdmin(request: Request, env: Env) {
  const user = await requireAuth(request, env);
  if (!user) {
    return { user: null, response: unauthorizedResponse() };
  }
  if (user.role !== "admin") {
    return { user: null, response: forbiddenResponse() };
  }
  return { user, response: null };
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

    if (resource === "auth") {
      if (request.method === "POST" && resourceId === "register") {
        const payload = (await request.json()) as Record<string, unknown>;
        const name = typeof payload.name === "string" ? payload.name.trim() : "";
        const email = typeof payload.email === "string" ? payload.email.trim().toLowerCase() : "";
        const password = typeof payload.password === "string" ? payload.password : "";

        if (!name || !email || !password) {
          return jsonResponse({ error: "name, email and password are required" }, 400);
        }
        if (!isStrongPassword(password)) {
          return jsonResponse({ error: "Password must be at least 8 characters and include an uppercase letter and a number" }, 400);
        }

        const existing = await env.DB.prepare("SELECT id FROM users WHERE lower(email) = lower(?) LIMIT 1")
          .bind(email)
          .first<{ id: string }>();
        if (existing?.id) {
          return jsonResponse({ error: "Email already registered" }, 409);
        }

        const id = crypto.randomUUID();
        const createdAt = new Date().toISOString().split("T")[0];
        const now = new Date().toISOString();
        const passwordHash = await hashPassword(password);

        await env.DB.batch([
          env.DB.prepare(
            "INSERT INTO users (id, name, email, role, phone, avatar, createdAt) VALUES (?, ?, ?, 'customer', NULL, NULL, ?)"
          ).bind(id, name, email, createdAt),
          env.DB.prepare(
            "INSERT INTO auth_credentials (userId, passwordHash, createdAt, updatedAt) VALUES (?, ?, ?, ?)"
          ).bind(id, passwordHash, now, now),
        ]);

        const token = await createSession(env, id, request);
        const user: AuthUser = {
          id,
          name,
          email,
          role: "customer",
          phone: null,
          avatar: null,
          createdAt,
        };

        return jsonResponse({ token, user: toAuthUserResponse(user) }, 201);
      }

      if (request.method === "POST" && resourceId === "login") {
        const payload = (await request.json()) as Record<string, unknown>;
        const email = typeof payload.email === "string" ? payload.email.trim().toLowerCase() : "";
        const password = typeof payload.password === "string" ? payload.password : "";

        if (!email || !password) {
          return jsonResponse({ error: "email and password are required" }, 400);
        }

        const row = await env.DB.prepare(
          `SELECT u.id, u.name, u.email, u.role, u.phone, u.avatar, u.createdAt, ac.passwordHash
           FROM users u
           JOIN auth_credentials ac ON ac.userId = u.id
           WHERE lower(u.email) = lower(?)
           LIMIT 1`
        ).bind(email).first<Record<string, unknown>>();

        if (!row || typeof row.passwordHash !== "string") {
          return jsonResponse({ error: "Invalid email or password" }, 401);
        }

        const isValid = await verifyPassword(password, row.passwordHash);
        if (!isValid) {
          return jsonResponse({ error: "Invalid email or password" }, 401);
        }

        const user: AuthUser = {
          id: String(row.id),
          name: String(row.name),
          email: String(row.email),
          role: row.role === "admin" ? "admin" : "customer",
          phone: row.phone ? String(row.phone) : null,
          avatar: row.avatar ? String(row.avatar) : null,
          createdAt: String(row.createdAt),
        };

        const token = await createSession(env, user.id, request);
        return jsonResponse({ token, user: toAuthUserResponse(user) });
      }

      if (request.method === "GET" && resourceId === "me") {
        const user = await requireAuth(request, env);
        if (!user) {
          return unauthorizedResponse();
        }
        return jsonResponse(toAuthUserResponse(user));
      }

      if (request.method === "POST" && resourceId === "logout") {
        const token = getBearerToken(request);
        if (!token) {
          return unauthorizedResponse();
        }
        const tokenHash = await sha256Hex(token);
        await env.DB.prepare(
          "UPDATE user_sessions SET revokedAt = ? WHERE tokenHash = ? AND revokedAt IS NULL"
        ).bind(new Date().toISOString(), tokenHash).run();
        return jsonResponse({ success: true });
      }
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
      if (request.method === "PUT" && resourceId) {
        const { response } = await requireAdmin(request, env);
        if (response) {
          return response;
        }
        const payload = (await request.json()) as Record<string, unknown>;
        if (typeof payload.status !== "string") {
          return jsonResponse({ error: "status is required" }, 400);
        }
        await env.DB.prepare("UPDATE vehicles SET status = ? WHERE id = ?")
          .bind(payload.status, resourceId)
          .run();
        const updated = await getRowById(env, "vehicles", resourceId);
        return updated ? jsonResponse(mapVehicle(updated as Record<string, unknown>)) : jsonResponse(null, 404);
      }
      if (request.method === "POST") {
        const { response } = await requireAdmin(request, env);
        if (response) {
          return response;
        }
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
        const { response } = await requireAdmin(request, env);
        if (response) {
          return response;
        }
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
        const user = await requireAuth(request, env);
        if (!user) {
          return unauthorizedResponse();
        }

        let rows: unknown[] = [];
        if (user.role === "admin") {
          rows = await listTable(env, "bookings");
        } else {
          const result = await env.DB.prepare("SELECT * FROM bookings WHERE customerId = ? ORDER BY createdAt DESC")
            .bind(user.id)
            .all();
          rows = result.results ?? [];
        }

        return jsonResponse(rows.map((row: Record<string, unknown>) => mapBooking(row as Record<string, unknown>)));
      }
      if (request.method === "PUT" && resourceId) {
        const { response } = await requireAdmin(request, env);
        if (response) {
          return response;
        }
        const payload = (await request.json()) as Record<string, unknown>;
        if (typeof payload.status !== "string") {
          return jsonResponse({ error: "status is required" }, 400);
        }
        await env.DB.prepare("UPDATE bookings SET status = ? WHERE id = ?")
          .bind(payload.status, resourceId)
          .run();
        const updated = await getRowById(env, "bookings", resourceId);
        return updated ? jsonResponse(mapBooking(updated as Record<string, unknown>)) : jsonResponse(null, 404);
      }
      if (request.method === "POST") {
        const user = await requireAuth(request, env);
        if (!user) {
          return unauthorizedResponse();
        }

        const payload = (await request.json()) as Record<string, unknown>;
        const id = crypto.randomUUID();
        const status = typeof payload.status === "string" ? payload.status : "pending";
        const createdAt = typeof payload.createdAt === "string" ? payload.createdAt : new Date().toISOString().split("T")[0];
        const withDriver = toBoolean(payload.withDriver);
        const driverId = withDriver && typeof payload.driverId === "string" ? payload.driverId : null;
        await env.DB.prepare(
          "INSERT INTO bookings (id, customerId, customerName, customerEmail, vehicleId, vehicleName, vehicleImage, branchId, branchName, pickupDate, returnDate, pickupTime, returnTime, totalDays, basePrice, driverFee, insuranceFee, totalAmount, status, withDriver, driverId, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
        ).bind(
          id,
          user.id,
          user.name,
          user.email,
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
          withDriver ? 1 : 0,
          driverId,
          createdAt
        ).run();
        return jsonResponse({
          id,
          ...payload,
          customerId: user.id,
          customerName: user.name,
          customerEmail: user.email,
          withDriver,
          driverId,
          status,
          createdAt,
        }, 201);
      }
    }

    if (resource === "payments") {
      if (request.method === "GET") {
        const { response } = await requireAdmin(request, env);
        if (response) {
          return response;
        }
        return jsonResponse(await listTable(env, "payments"));
      }
      if (request.method === "POST") {
        const user = await requireAuth(request, env);
        if (!user) {
          return unauthorizedResponse();
        }

        const payload = (await request.json()) as Record<string, unknown>;
        if (typeof payload.bookingId !== "string") {
          return jsonResponse({ error: "bookingId is required" }, 400);
        }

        const booking = await env.DB.prepare(
          `SELECT b.id, b.customerId, b.totalAmount, u.name AS customerName
           FROM bookings b
           JOIN users u ON u.id = b.customerId
           WHERE b.id = ?
           LIMIT 1`
        ).bind(payload.bookingId).first<{ id: string; customerId: string; totalAmount: number; customerName: string }>();

        if (!booking) {
          return jsonResponse({ error: "Booking not found" }, 404);
        }

        if (user.role !== "admin" && booking.customerId !== user.id) {
          return forbiddenResponse();
        }

        const id = crypto.randomUUID();
        const status = typeof payload.status === "string" ? payload.status : "completed";
        const createdAt = typeof payload.createdAt === "string" ? payload.createdAt : new Date().toISOString().split("T")[0];
        const transactionId = typeof payload.transactionId === "string" ? payload.transactionId : `TXN-${Date.now()}`;
        const amount = typeof payload.amount === "number" ? payload.amount : booking.totalAmount;
        const method = typeof payload.method === "string" ? payload.method : "Card";

        await env.DB.prepare(
          "INSERT INTO payments (id, bookingId, customerId, customerName, amount, method, status, transactionId, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
        ).bind(
          id,
          booking.id,
          booking.customerId,
          booking.customerName,
          amount,
          method,
          status,
          transactionId,
          createdAt
        ).run();
        return jsonResponse({
          id,
          bookingId: booking.id,
          customerId: booking.customerId,
          customerName: booking.customerName,
          amount,
          method,
          status,
          transactionId,
          createdAt,
        }, 201);
      }
    }

    if (resource === "maintenance-records") {
      if (request.method === "GET") {
        return jsonResponse(await listTable(env, "maintenance_records"));
      }
      if (request.method === "POST") {
        const { response } = await requireAdmin(request, env);
        if (response) {
          return response;
        }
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
        const user = await requireAuth(request, env);
        if (!user) {
          return unauthorizedResponse();
        }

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
      const user = await requireAuth(request, env);
      if (!user) {
        return unauthorizedResponse();
      }

      const result = await env.DB.prepare("SELECT * FROM notifications WHERE userId = ? ORDER BY createdAt DESC")
        .bind(user.id)
        .all();
      const rows = result.results ?? [];
      return jsonResponse(rows.map((row: Record<string, unknown>) => mapNotification(row as Record<string, unknown>)));
    }

    if (resource === "users") {
      if (request.method === "GET") {
        const { response } = await requireAdmin(request, env);
        if (response) {
          return response;
        }

        const email = url.searchParams.get("email");
        if (email) {
          const { results } = await env.DB.prepare("SELECT * FROM users WHERE lower(email) = lower(?) LIMIT 1").bind(email).all();
          return jsonResponse(results && results[0] ? results[0] : null);
        }
        return jsonResponse(await listTable(env, "users"));
      }
      if (request.method === "POST") {
        const { response } = await requireAdmin(request, env);
        if (response) {
          return response;
        }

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
      const db = env.DB;
      const [
        totalVehiclesRow,
        availableVehiclesRow,
        activeRentalsRow,
        vehiclesInMaintenanceRow,
        pendingBookingsRow,
        completedBookingsRow,
        monthlyRevenueRow,
        prevMonthRevenueRow,
        totalCustomersRow,
        avgRatingRow,
      ] = await Promise.all([
        db.prepare("SELECT COUNT(*) AS n FROM vehicles").first<{ n: number }>(),
        db.prepare("SELECT COUNT(*) AS n FROM vehicles WHERE status = 'available'").first<{ n: number }>(),
        db.prepare("SELECT COUNT(*) AS n FROM bookings WHERE status = 'active'").first<{ n: number }>(),
        db.prepare("SELECT COUNT(*) AS n FROM vehicles WHERE status = 'maintenance'").first<{ n: number }>(),
        db.prepare("SELECT COUNT(*) AS n FROM bookings WHERE status = 'pending'").first<{ n: number }>(),
        db.prepare("SELECT COUNT(*) AS n FROM bookings WHERE status = 'completed'").first<{ n: number }>(),
        db.prepare("SELECT COALESCE(SUM(amount), 0) AS n FROM payments WHERE status = 'completed' AND strftime('%Y-%m', createdAt) = strftime('%Y-%m', 'now')").first<{ n: number }>(),
        db.prepare("SELECT COALESCE(SUM(amount), 0) AS n FROM payments WHERE status = 'completed' AND strftime('%Y-%m', createdAt) = strftime('%Y-%m', date('now', '-1 month'))").first<{ n: number }>(),
        db.prepare("SELECT COUNT(*) AS n FROM users WHERE role = 'customer'").first<{ n: number }>(),
        db.prepare("SELECT COALESCE(AVG(rating), 0) AS n FROM vehicles").first<{ n: number }>(),
      ]);

      const monthlyRevenue = monthlyRevenueRow?.n ?? 0;
      const prevMonthRevenue = prevMonthRevenueRow?.n ?? 0;
      const revenueGrowth = prevMonthRevenue > 0
        ? Math.round(((monthlyRevenue - prevMonthRevenue) / prevMonthRevenue) * 100 * 10) / 10
        : 0;

      return jsonResponse({
        totalVehicles: totalVehiclesRow?.n ?? 0,
        availableVehicles: availableVehiclesRow?.n ?? 0,
        activeRentals: activeRentalsRow?.n ?? 0,
        vehiclesInMaintenance: vehiclesInMaintenanceRow?.n ?? 0,
        pendingBookings: pendingBookingsRow?.n ?? 0,
        completedBookings: completedBookingsRow?.n ?? 0,
        monthlyRevenue,
        revenueGrowth,
        totalCustomers: totalCustomersRow?.n ?? 0,
        customerGrowth: 0,
        averageRating: Math.round((avgRatingRow?.n ?? 0) * 10) / 10,
      });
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
