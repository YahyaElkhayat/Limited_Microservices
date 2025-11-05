import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

// Service URLs
const USER_SERVICE = "http://localhost:3001";
const ORDER_SERVICE = "http://localhost:3002";
const INVENTORY_SERVICE = "http://localhost:3003";
const PAYMENT_SERVICE = "http://localhost:3004";

export async function registerRoutes(app: Express): Promise<Server> {
  // Proxy requests to microservices with improved error handling
  const proxyRequest = async (
    serviceUrl: string,
    path: string,
    method: string,
    body?: any
  ) => {
    try {
      const url = `${serviceUrl}${path}`;
      const options: RequestInit = {
        method,
        headers: { "Content-Type": "application/json" },
      };

      if (body && (method === "POST" || method === "PUT" || method === "PATCH")) {
        options.body = JSON.stringify(body);
      }

      const response = await fetch(url, options);
      
      // Handle non-JSON responses gracefully
      const contentType = response.headers.get("content-type");
      let data;
      if (contentType && contentType.includes("application/json")) {
        data = await response.json();
      } else {
        const text = await response.text();
        data = { message: text };
      }

      return { data, status: response.status, ok: response.ok };
    } catch (error: any) {
      return {
        data: { error: error.message || "Service communication failed" },
        status: 503,
        ok: false,
      };
    }
  };

  // Auth routes (User Service)
  app.post("/api/auth/signup", async (req, res) => {
    const { data, status } = await proxyRequest(
      USER_SERVICE,
      "/signup",
      "POST",
      req.body
    );
    res.status(status).json(data);
  });

  app.post("/api/auth/login", async (req, res) => {
    const { data, status } = await proxyRequest(
      USER_SERVICE,
      "/login",
      "POST",
      req.body
    );
    res.status(status).json(data);
  });

  // Products routes (Inventory Service)
  app.get("/api/products", async (req, res) => {
    const { data, status } = await proxyRequest(
      INVENTORY_SERVICE,
      "/products",
      "GET"
    );
    res.status(status).json(data);
  });

  // Orders routes (Order Service)
  app.post("/api/orders", async (req, res) => {
    const { data, status } = await proxyRequest(
      ORDER_SERVICE,
      "/create",
      "POST",
      req.body
    );
    res.status(status).json(data);
  });

  app.get("/api/orders/:orderId", async (req, res) => {
    const { data, status } = await proxyRequest(
      ORDER_SERVICE,
      `/${req.params.orderId}`,
      "GET"
    );
    res.status(status).json(data);
  });

  // Metrics routes
  app.get("/api/metrics/services", async (req, res) => {
    try {
      const services = await storage.getServiceMetrics();

      // Update service metrics with health checks
      const healthChecks = await Promise.allSettled([
        fetch(`${USER_SERVICE}/health`),
        fetch(`${ORDER_SERVICE}/health`),
        fetch(`${INVENTORY_SERVICE}/health`),
        fetch(`${PAYMENT_SERVICE}/health`),
      ]);

      const serviceNames = [
        "User Service",
        "Order Service",
        "Inventory Service",
        "Payment Service",
      ];

      healthChecks.forEach((result, index) => {
        const serviceName = serviceNames[index];
        if (result.status === "fulfilled" && result.value.ok) {
          storage.updateServiceMetrics(serviceName, {
            status: "healthy",
            requestCount: (services[index]?.requestCount || 0) + 1,
            timestamp: Date.now(),
          });
        } else {
          storage.updateServiceMetrics(serviceName, {
            status: "down",
            errorCount: (services[index]?.errorCount || 0) + 1,
            timestamp: Date.now(),
          });
        }
      });

      const updatedServices = await storage.getServiceMetrics();
      res.json(updatedServices);
    } catch (error) {
      res.status(500).json({ error: "Service unavailable" });
    }
  });

  app.get("/api/metrics/orders", async (req, res) => {
    try {
      const metrics = await storage.getOrderMetrics();
      res.json(metrics);
    } catch (error) {
      res.status(500).json({ error: "Service unavailable" });
    }
  });

  app.get("/api/metrics/inventory", async (req, res) => {
    try {
      const metrics = await storage.getInventoryMetrics();
      res.json(metrics);
    } catch (error) {
      res.status(500).json({ error: "Service unavailable" });
    }
  });

  app.get("/api/metrics/payments", async (req, res) => {
    try {
      const metrics = await storage.getPaymentMetrics();
      res.json(metrics);
    } catch (error) {
      res.status(500).json({ error: "Service unavailable" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
