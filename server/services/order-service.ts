import express from "express";
import { storage } from "../storage";
import { register, Counter, Histogram, Summary } from "prom-client";

const app = express();
app.use(express.json());

// Service URLs
const INVENTORY_SERVICE = `http://localhost:3003`;
const PAYMENT_SERVICE = `http://localhost:3004`;

// Metrics
const orderRequests = new Counter({
  name: "order_service_requests_total",
  help: "Total requests to order service",
  labelNames: ["method", "endpoint", "status"],
});

const orderLatency = new Histogram({
  name: "order_service_latency_seconds",
  help: "Order service latency in seconds",
  labelNames: ["endpoint"],
});

const orderValue = new Summary({
  name: "order_value_dollars",
  help: "Order value in dollars",
  percentiles: [0.5, 0.9, 0.99],
});

const ordersCreated = new Counter({
  name: "orders_created_total",
  help: "Total orders created",
  labelNames: ["status"],
});

// Create order
app.post("/create", async (req, res) => {
  const end = orderLatency.startTimer({ endpoint: "/create" });
  try {
    const { items, total, paymentMethod, shippingAddress } = req.body;

    // Validate all items have sufficient stock
    for (const item of items) {
      const checkResponse = await fetch(
        `${INVENTORY_SERVICE}/check`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            productId: item.productId,
            quantity: item.quantity,
          }),
        }
      );

      if (!checkResponse.ok) {
        orderRequests.inc({
          method: "POST",
          endpoint: "/create",
          status: "503",
        });
        end();
        return res.status(503).json({
          error: "Inventory service unavailable",
        });
      }

      const checkResult = await checkResponse.json();
      if (!checkResult.available) {
        orderRequests.inc({
          method: "POST",
          endpoint: "/create",
          status: "400",
        });
        end();
        return res.status(400).json({
          error: "Insufficient stock",
          productId: item.productId,
          available: checkResult.currentStock,
        });
      }
    }

    // Create order
    const order = await storage.createOrder({
      userId: "guest",
      total,
      status: "pending",
    });

    // Create order items
    for (const item of items) {
      await storage.createOrderItem({
        orderId: order.id,
        productId: item.productId,
        quantity: item.quantity,
        price: item.price,
      });
    }

    // Reserve inventory for all items
    let allReserved = true;
    for (const item of items) {
      const reserveResponse = await fetch(`${INVENTORY_SERVICE}/reserve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: item.productId,
          quantity: item.quantity,
        }),
      });

      if (!reserveResponse.ok) {
        allReserved = false;
        break;
      }

      const reserveResult = await reserveResponse.json();
      if (!reserveResult.success) {
        allReserved = false;
        break;
      }
    }

    if (!allReserved) {
      await storage.updateOrderStatus(order.id, "failed");
      ordersCreated.inc({ status: "failed" });
      orderRequests.inc({
        method: "POST",
        endpoint: "/create",
        status: "500",
      });
      end();
      return res.status(500).json({
        error: "Failed to reserve inventory",
      });
    }

    // Process payment
    const paymentResponse = await fetch(
      `${PAYMENT_SERVICE}/process`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: order.id,
          amount: total,
          method: paymentMethod || "credit_card",
        }),
      }
    );

    const paymentResult = await paymentResponse.json();

    if (paymentResult.success) {
      await storage.updateOrderStatus(order.id, "completed");
      ordersCreated.inc({ status: "completed" });
      orderValue.observe(parseFloat(total));

      orderRequests.inc({
        method: "POST",
        endpoint: "/create",
        status: "201",
      });
      end();
      res.status(201).json({
        success: true,
        orderId: order.id,
        status: "completed",
      });
    } else {
      await storage.updateOrderStatus(order.id, "failed");
      ordersCreated.inc({ status: "failed" });

      orderRequests.inc({
        method: "POST",
        endpoint: "/create",
        status: "402",
      });
      end();
      res.status(402).json({
        success: false,
        orderId: order.id,
        status: "failed",
        error: "Payment failed",
      });
    }
  } catch (error) {
    ordersCreated.inc({ status: "failed" });
    orderRequests.inc({
      method: "POST",
      endpoint: "/create",
      status: "500",
    });
    end();
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get order
app.get("/:orderId", async (req, res) => {
  const end = orderLatency.startTimer({ endpoint: "/get" });
  try {
    const order = await storage.getOrder(req.params.orderId);

    if (!order) {
      orderRequests.inc({ method: "GET", endpoint: "/get", status: "404" });
      end();
      return res.status(404).json({ error: "Order not found" });
    }

    const items = await storage.getOrderItems(order.id);

    orderRequests.inc({ method: "GET", endpoint: "/get", status: "200" });
    end();
    res.json({ ...order, items });
  } catch (error) {
    orderRequests.inc({ method: "GET", endpoint: "/get", status: "500" });
    end();
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get all orders
app.get("/", async (req, res) => {
  const end = orderLatency.startTimer({ endpoint: "/list" });
  try {
    const orders = await storage.getOrders();
    orderRequests.inc({ method: "GET", endpoint: "/list", status: "200" });
    end();
    res.json(orders);
  } catch (error) {
    orderRequests.inc({ method: "GET", endpoint: "/list", status: "500" });
    end();
    res.status(500).json({ error: "Internal server error" });
  }
});

// Metrics endpoint
app.get("/metrics", async (req, res) => {
  res.set("Content-Type", register.contentType);
  res.send(await register.metrics());
});

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "healthy", service: "order-service" });
});

export const startOrderService = (port: number) => {
  return app.listen(port, () => {
    console.log(`🛒 Order Service running on port ${port}`);
  });
};
