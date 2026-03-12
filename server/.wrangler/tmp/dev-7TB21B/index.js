var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// .wrangler/tmp/bundle-kB9W2J/strip-cf-connecting-ip-header.js
function stripCfConnectingIPHeader(input, init) {
  const request = new Request(input, init);
  request.headers.delete("CF-Connecting-IP");
  return request;
}
__name(stripCfConnectingIPHeader, "stripCfConnectingIPHeader");
globalThis.fetch = new Proxy(globalThis.fetch, {
  apply(target, thisArg, argArray) {
    return Reflect.apply(target, thisArg, [
      stripCfConnectingIPHeader.apply(null, argArray)
    ]);
  }
});

// src/index.ts
var corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};
function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      ...corsHeaders
    }
  });
}
__name(jsonResponse, "jsonResponse");
function parseJsonArray(value) {
  if (typeof value !== "string" || value.length === 0) {
    return [];
  }
  try {
    return JSON.parse(value);
  } catch {
    return [];
  }
}
__name(parseJsonArray, "parseJsonArray");
function toBoolean(value) {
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
__name(toBoolean, "toBoolean");
function mapVehicle(row) {
  return {
    ...row,
    features: parseJsonArray(row.features)
  };
}
__name(mapVehicle, "mapVehicle");
function mapDamageReport(row) {
  return {
    ...row,
    images: parseJsonArray(row.images)
  };
}
__name(mapDamageReport, "mapDamageReport");
function mapBooking(row) {
  return {
    ...row,
    withDriver: toBoolean(row.withDriver)
  };
}
__name(mapBooking, "mapBooking");
function mapNotification(row) {
  return {
    ...row,
    read: toBoolean(row.read)
  };
}
__name(mapNotification, "mapNotification");
async function listTable(env, table) {
  const { results } = await env.DB.prepare(`SELECT * FROM ${table}`).all();
  return results ?? [];
}
__name(listTable, "listTable");
async function getRowById(env, table, id) {
  const { results } = await env.DB.prepare(`SELECT * FROM ${table} WHERE id = ? LIMIT 1`).bind(id).all();
  if (!results || results.length === 0) {
    return null;
  }
  return results[0];
}
__name(getRowById, "getRowById");
var src_default = {
  async fetch(request, env) {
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
        return vehicle ? jsonResponse(mapVehicle(vehicle)) : jsonResponse(null, 404);
      }
      if (request.method === "GET") {
        const rows = await listTable(env, "vehicles");
        return jsonResponse(rows.map((row) => mapVehicle(row)));
      }
      if (request.method === "PUT" && resourceId) {
        const payload = await request.json();
        if (typeof payload.status !== "string") {
          return jsonResponse({ error: "status is required" }, 400);
        }
        await env.DB.prepare("UPDATE vehicles SET status = ? WHERE id = ?").bind(payload.status, resourceId).run();
        const updated = await getRowById(env, "vehicles", resourceId);
        return updated ? jsonResponse(mapVehicle(updated)) : jsonResponse(null, 404);
      }
      if (request.method === "POST") {
        const payload = await request.json();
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
        const payload = await request.json();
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
        return jsonResponse(rows.map((row) => mapBooking(row)));
      }
      if (request.method === "PUT" && resourceId) {
        const payload = await request.json();
        if (typeof payload.status !== "string") {
          return jsonResponse({ error: "status is required" }, 400);
        }
        await env.DB.prepare("UPDATE bookings SET status = ? WHERE id = ?").bind(payload.status, resourceId).run();
        const updated = await getRowById(env, "bookings", resourceId);
        return updated ? jsonResponse(mapBooking(updated)) : jsonResponse(null, 404);
      }
      if (request.method === "POST") {
        const payload = await request.json();
        const id = crypto.randomUUID();
        const status = typeof payload.status === "string" ? payload.status : "pending";
        const createdAt = typeof payload.createdAt === "string" ? payload.createdAt : (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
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
        const payload = await request.json();
        const id = crypto.randomUUID();
        const status = typeof payload.status === "string" ? payload.status : "completed";
        const createdAt = typeof payload.createdAt === "string" ? payload.createdAt : (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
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
        const payload = await request.json();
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
        return jsonResponse(rows.map((row) => mapDamageReport(row)));
      }
      if (request.method === "POST") {
        const payload = await request.json();
        const id = crypto.randomUUID();
        const images = Array.isArray(payload.images) ? JSON.stringify(payload.images) : "[]";
        const status = typeof payload.status === "string" ? payload.status : "reported";
        const reportedAt = typeof payload.reportedAt === "string" ? payload.reportedAt : (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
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
      return jsonResponse(rows.map((row) => mapNotification(row)));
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
        const payload = await request.json();
        const id = crypto.randomUUID();
        const createdAt = typeof payload.createdAt === "string" ? payload.createdAt : (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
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
        avgRatingRow
      ] = await Promise.all([
        db.prepare("SELECT COUNT(*) AS n FROM vehicles").first(),
        db.prepare("SELECT COUNT(*) AS n FROM vehicles WHERE status = 'available'").first(),
        db.prepare("SELECT COUNT(*) AS n FROM bookings WHERE status = 'active'").first(),
        db.prepare("SELECT COUNT(*) AS n FROM vehicles WHERE status = 'maintenance'").first(),
        db.prepare("SELECT COUNT(*) AS n FROM bookings WHERE status = 'pending'").first(),
        db.prepare("SELECT COUNT(*) AS n FROM bookings WHERE status = 'completed'").first(),
        db.prepare("SELECT COALESCE(SUM(amount), 0) AS n FROM payments WHERE status = 'paid' AND strftime('%Y-%m', createdAt) = strftime('%Y-%m', 'now')").first(),
        db.prepare("SELECT COALESCE(SUM(amount), 0) AS n FROM payments WHERE status = 'paid' AND strftime('%Y-%m', createdAt) = strftime('%Y-%m', date('now', '-1 month'))").first(),
        db.prepare("SELECT COUNT(*) AS n FROM users WHERE role = 'customer'").first(),
        db.prepare("SELECT COALESCE(AVG(rating), 0) AS n FROM vehicles").first()
      ]);
      const monthlyRevenue = monthlyRevenueRow?.n ?? 0;
      const prevMonthRevenue = prevMonthRevenueRow?.n ?? 0;
      const revenueGrowth = prevMonthRevenue > 0 ? Math.round((monthlyRevenue - prevMonthRevenue) / prevMonthRevenue * 100 * 10) / 10 : 0;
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
        averageRating: Math.round((avgRatingRow?.n ?? 0) * 10) / 10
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
  }
};

// node_modules/wrangler/templates/middleware/middleware-ensure-req-body-drained.ts
var drainBody = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default = drainBody;

// node_modules/wrangler/templates/middleware/middleware-miniflare3-json-error.ts
function reduceError(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError(e.cause)
  };
}
__name(reduceError, "reduceError");
var jsonError = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } catch (e) {
    const error = reduceError(e);
    return Response.json(error, {
      status: 500,
      headers: { "MF-Experimental-Error-Stack": "true" }
    });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default = jsonError;

// .wrangler/tmp/bundle-kB9W2J/middleware-insertion-facade.js
var __INTERNAL_WRANGLER_MIDDLEWARE__ = [
  middleware_ensure_req_body_drained_default,
  middleware_miniflare3_json_error_default
];
var middleware_insertion_facade_default = src_default;

// node_modules/wrangler/templates/middleware/common.ts
var __facade_middleware__ = [];
function __facade_register__(...args) {
  __facade_middleware__.push(...args.flat());
}
__name(__facade_register__, "__facade_register__");
function __facade_invokeChain__(request, env, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env, ctx, middlewareCtx);
}
__name(__facade_invokeChain__, "__facade_invokeChain__");
function __facade_invoke__(request, env, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__(request, env, ctx, dispatch, [
    ...__facade_middleware__,
    finalMiddleware
  ]);
}
__name(__facade_invoke__, "__facade_invoke__");

// .wrangler/tmp/bundle-kB9W2J/middleware-loader.entry.ts
var __Facade_ScheduledController__ = class {
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof __Facade_ScheduledController__)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
__name(__Facade_ScheduledController__, "__Facade_ScheduledController__");
function wrapExportedHandler(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name(function(request, env, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env, ctx) {
      const dispatcher = /* @__PURE__ */ __name(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__(request, env, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler, "wrapExportedHandler");
function wrapWorkerEntrypoint(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  return class extends klass {
    #fetchDispatcher = (request, env, ctx) => {
      this.env = env;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    };
    #dispatcher = (type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    };
    fetch(request) {
      return __facade_invoke__(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY;
if (typeof middleware_insertion_facade_default === "object") {
  WRAPPED_ENTRY = wrapExportedHandler(middleware_insertion_facade_default);
} else if (typeof middleware_insertion_facade_default === "function") {
  WRAPPED_ENTRY = wrapWorkerEntrypoint(middleware_insertion_facade_default);
}
var middleware_loader_entry_default = WRAPPED_ENTRY;
export {
  __INTERNAL_WRANGLER_MIDDLEWARE__,
  middleware_loader_entry_default as default
};
//# sourceMappingURL=index.js.map
