import express from "express";
import { storage } from "../storage";
import { insertPaymentSchema } from "@shared/schema";
import { register, Counter, Histogram } from "prom-client";

const app = express();
app.use(express.json());

// Metrics
const paymentRequests = new Counter({
  name: "payment_service_requests_total",
  help: "Total requests to payment service",
  labelNames: ["method", "endpoint", "status"],
});

const paymentLatency = new Histogram({
  name: "payment_service_latency_seconds",
  help: "Payment service latency in seconds",
  labelNames: ["endpoint"],
  buckets: [0.05, 0.1, 0.2, 0.5, 1, 2, 5],
});

const paymentSuccess = new Counter({
  name: "payment_success_total",
  help: "Total successful payments",
});

const paymentFailure = new Counter({
  name: "payment_failure_total",
  help: "Total failed payments",
});

// Simulate payment latency
const simulateLatency = () =>
  new Promise((resolve) =>
    setTimeout(resolve, Math.random() * 200 + 50)
  );

// Process payment
app.post("/process", async (req, res) => {
  const end = paymentLatency.startTimer({ endpoint: "/process" });
  try {
    // Simulate payment processing time
    await simulateLatency();

    const validatedData = insertPaymentSchema.parse(req.body);

    // Simulate 90% success rate
    const success = Math.random() > 0.1;

    const payment = await storage.createPayment({
      ...validatedData,
      status: success ? "completed" : "failed",
    });

    if (success) {
      paymentSuccess.inc();
      paymentRequests.inc({
        method: "POST",
        endpoint: "/process",
        status: "200",
      });
      end();
      res.json({
        success: true,
        paymentId: payment.id,
        status: "completed",
      });
    } else {
      paymentFailure.inc();
      paymentRequests.inc({
        method: "POST",
        endpoint: "/process",
        status: "402",
      });
      end();
      res.status(402).json({
        success: false,
        paymentId: payment.id,
        status: "failed",
        error: "Payment declined",
      });
    }
  } catch (error) {
    paymentFailure.inc();
    paymentRequests.inc({
      method: "POST",
      endpoint: "/process",
      status: "500",
    });
    end();
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get payment status
app.get("/status/:orderId", async (req, res) => {
  const end = paymentLatency.startTimer({ endpoint: "/status" });
  try {
    const payment = await storage.getPaymentByOrderId(req.params.orderId);

    if (!payment) {
      paymentRequests.inc({
        method: "GET",
        endpoint: "/status",
        status: "404",
      });
      end();
      return res.status(404).json({ error: "Payment not found" });
    }

    paymentRequests.inc({
      method: "GET",
      endpoint: "/status",
      status: "200",
    });
    end();
    res.json(payment);
  } catch (error) {
    paymentRequests.inc({
      method: "GET",
      endpoint: "/status",
      status: "500",
    });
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
  res.json({ status: "healthy", service: "payment-service" });
});

export const startPaymentService = (port: number) => {
  return app.listen(port, () => {
    console.log(`💳 Payment Service running on port ${port}`);
  });
};
