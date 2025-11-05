import express from "express";
import { storage } from "../storage";
import { register, Counter, Gauge, Histogram } from "prom-client";

const app = express();
app.use(express.json());

// Metrics
const inventoryRequests = new Counter({
  name: "inventory_service_requests_total",
  help: "Total requests to inventory service",
  labelNames: ["method", "endpoint", "status"],
});

const inventoryLatency = new Histogram({
  name: "inventory_service_latency_seconds",
  help: "Inventory service latency in seconds",
  labelNames: ["endpoint"],
});

const stockLevel = new Gauge({
  name: "inventory_stock_level",
  help: "Current stock level per product",
  labelNames: ["product_id", "product_name"],
});

// Check stock availability
app.post("/check", async (req, res) => {
  const end = inventoryLatency.startTimer({ endpoint: "/check" });
  try {
    const { productId, quantity } = req.body;

    const product = await storage.getProduct(productId);
    if (!product) {
      inventoryRequests.inc({
        method: "POST",
        endpoint: "/check",
        status: "404",
      });
      end();
      return res.status(404).json({ error: "Product not found" });
    }

    const available = product.stock >= quantity;
    inventoryRequests.inc({
      method: "POST",
      endpoint: "/check",
      status: "200",
    });
    end();
    res.json({ available, currentStock: product.stock });
  } catch (error) {
    inventoryRequests.inc({
      method: "POST",
      endpoint: "/check",
      status: "500",
    });
    end();
    res.status(500).json({ error: "Internal server error" });
  }
});

// Reserve stock
app.post("/reserve", async (req, res) => {
  const end = inventoryLatency.startTimer({ endpoint: "/reserve" });
  try {
    const { productId, quantity } = req.body;

    const product = await storage.getProduct(productId);
    if (!product) {
      inventoryRequests.inc({
        method: "POST",
        endpoint: "/reserve",
        status: "404",
      });
      end();
      return res.status(404).json({ error: "Product not found" });
    }

    if (product.stock < quantity) {
      inventoryRequests.inc({
        method: "POST",
        endpoint: "/reserve",
        status: "400",
      });
      end();
      return res
        .status(400)
        .json({ error: "Insufficient stock", available: product.stock });
    }

    const updatedProduct = await storage.updateProductStock(
      productId,
      product.stock - quantity
    );

    // Update metrics
    if (updatedProduct) {
      stockLevel.set(
        { product_id: productId, product_name: product.name },
        updatedProduct.stock
      );
    }

    inventoryRequests.inc({
      method: "POST",
      endpoint: "/reserve",
      status: "200",
    });
    end();
    res.json({
      success: true,
      remainingStock: updatedProduct?.stock,
    });
  } catch (error) {
    inventoryRequests.inc({
      method: "POST",
      endpoint: "/reserve",
      status: "500",
    });
    end();
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get all products
app.get("/products", async (req, res) => {
  const end = inventoryLatency.startTimer({ endpoint: "/products" });
  try {
    const products = await storage.getProducts();

    // Update stock metrics
    products.forEach((product) => {
      stockLevel.set(
        { product_id: product.id, product_name: product.name },
        product.stock
      );
    });

    inventoryRequests.inc({
      method: "GET",
      endpoint: "/products",
      status: "200",
    });
    end();
    res.json(products);
  } catch (error) {
    inventoryRequests.inc({
      method: "GET",
      endpoint: "/products",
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
  res.json({ status: "healthy", service: "inventory-service" });
});

export const startInventoryService = (port: number) => {
  return app.listen(port, () => {
    console.log(`📦 Inventory Service running on port ${port}`);
  });
};
