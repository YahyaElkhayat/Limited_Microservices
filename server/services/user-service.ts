import express from "express";
import { storage } from "../storage";
import { insertUserSchema } from "@shared/schema";
import { register, Counter, Histogram } from "prom-client";

const app = express();
app.use(express.json());

// Metrics
const userRequests = new Counter({
  name: "user_service_requests_total",
  help: "Total requests to user service",
  labelNames: ["method", "endpoint", "status"],
});

const userLatency = new Histogram({
  name: "user_service_latency_seconds",
  help: "User service latency in seconds",
  labelNames: ["endpoint"],
});

// Signup endpoint
app.post("/signup", async (req, res) => {
  const end = userLatency.startTimer({ endpoint: "/signup" });
  try {
    const validatedData = insertUserSchema.parse(req.body);

    const existingUser = await storage.getUserByUsername(
      validatedData.username
    );
    if (existingUser) {
      userRequests.inc({ method: "POST", endpoint: "/signup", status: "400" });
      end();
      return res.status(400).json({ error: "Username already exists" });
    }

    const existingEmail = await storage.getUserByEmail(validatedData.email);
    if (existingEmail) {
      userRequests.inc({ method: "POST", endpoint: "/signup", status: "400" });
      end();
      return res.status(400).json({ error: "Email already exists" });
    }

    const user = await storage.createUser(validatedData);
    userRequests.inc({ method: "POST", endpoint: "/signup", status: "201" });
    end();
    res.status(201).json({ id: user.id, username: user.username, email: user.email });
  } catch (error) {
    userRequests.inc({ method: "POST", endpoint: "/signup", status: "500" });
    end();
    res.status(500).json({ error: "Internal server error" });
  }
});

// Login endpoint
app.post("/login", async (req, res) => {
  const end = userLatency.startTimer({ endpoint: "/login" });
  try {
    const { username, password } = req.body;

    const user = await storage.getUserByUsername(username);
    if (!user || user.password !== password) {
      userRequests.inc({ method: "POST", endpoint: "/login", status: "401" });
      end();
      return res.status(401).json({ error: "Invalid credentials" });
    }

    userRequests.inc({ method: "POST", endpoint: "/login", status: "200" });
    end();
    res.json({ id: user.id, username: user.username, email: user.email });
  } catch (error) {
    userRequests.inc({ method: "POST", endpoint: "/login", status: "500" });
    end();
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get user profile
app.get("/profile/:id", async (req, res) => {
  const end = userLatency.startTimer({ endpoint: "/profile" });
  try {
    const user = await storage.getUser(req.params.id);
    if (!user) {
      userRequests.inc({ method: "GET", endpoint: "/profile", status: "404" });
      end();
      return res.status(404).json({ error: "User not found" });
    }

    userRequests.inc({ method: "GET", endpoint: "/profile", status: "200" });
    end();
    res.json({ id: user.id, username: user.username, email: user.email });
  } catch (error) {
    userRequests.inc({ method: "GET", endpoint: "/profile", status: "500" });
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
  res.json({ status: "healthy", service: "user-service" });
});

export const startUserService = (port: number) => {
  return app.listen(port, () => {
    console.log(`🔐 User Service running on port ${port}`);
  });
};
