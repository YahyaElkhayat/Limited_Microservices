import {
  type User,
  type InsertUser,
  type Product,
  type InsertProduct,
  type Order,
  type InsertOrder,
  type OrderItem,
  type InsertOrderItem,
  type Payment,
  type InsertPayment,
  type ServiceMetrics,
  type OrderMetrics,
  type InventoryMetrics,
  type PaymentMetrics,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Product operations
  getProducts(): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProductStock(id: string, stock: number): Promise<Product | undefined>;

  // Order operations
  getOrders(): Promise<Order[]>;
  getOrder(id: string): Promise<Order | undefined>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrderStatus(id: string, status: string): Promise<Order | undefined>;

  // Order Item operations
  getOrderItems(orderId: string): Promise<OrderItem[]>;
  createOrderItem(item: InsertOrderItem): Promise<OrderItem>;

  // Payment operations
  getPayment(id: string): Promise<Payment | undefined>;
  getPaymentByOrderId(orderId: string): Promise<Payment | undefined>;
  createPayment(payment: InsertPayment): Promise<Payment>;
  updatePaymentStatus(
    id: string,
    status: string
  ): Promise<Payment | undefined>;

  // Metrics operations
  getServiceMetrics(): Promise<ServiceMetrics[]>;
  updateServiceMetrics(serviceName: string, metrics: Partial<ServiceMetrics>): Promise<void>;
  getOrderMetrics(): Promise<OrderMetrics>;
  getInventoryMetrics(): Promise<InventoryMetrics>;
  getPaymentMetrics(): Promise<PaymentMetrics>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private products: Map<string, Product>;
  private orders: Map<string, Order>;
  private orderItems: Map<string, OrderItem>;
  private payments: Map<string, Payment>;
  private serviceMetrics: Map<string, ServiceMetrics>;

  constructor() {
    this.users = new Map();
    this.products = new Map();
    this.orders = new Map();
    this.orderItems = new Map();
    this.payments = new Map();
    this.serviceMetrics = new Map();
    this.seedData();
  }

  private seedData() {
    // Seed initial products
    const productImages = [
      "/attached_assets/generated_images/Limited_edition_sneakers_product_a21de050.png",
      "/attached_assets/generated_images/Mechanical_keyboard_product_shot_2dde96a0.png",
      "/attached_assets/generated_images/Luxury_smartwatch_product_photo_275f5e7f.png",
      "/attached_assets/generated_images/Designer_sunglasses_product_image_a3487fa5.png",
    ];

    const products: InsertProduct[] = [
      {
        name: "Ultra Boost Limited",
        description: "Premium high-top sneakers with electric blue accents",
        price: "299.99",
        stock: 12,
        imageUrl: productImages[0],
        edition: "Edition 1/100",
        category: "Footwear",
      },
      {
        name: "MechPro X1",
        description: "RGB mechanical keyboard with aluminum frame",
        price: "189.99",
        stock: 8,
        imageUrl: productImages[1],
        edition: "Edition 1/50",
        category: "Tech",
      },
      {
        name: "Titan Watch Pro",
        description: "Luxury smartwatch with titanium case",
        price: "599.99",
        stock: 3,
        imageUrl: productImages[2],
        edition: "Edition 1/25",
        category: "Wearables",
      },
      {
        name: "Aurora Shades",
        description: "Designer sunglasses with gradient lenses",
        price: "249.99",
        stock: 15,
        imageUrl: productImages[3],
        edition: "Edition 1/75",
        category: "Accessories",
      },
    ];

    products.forEach((p) => this.createProduct(p));

    // Initialize service metrics
    const services = [
      "API Gateway",
      "User Service",
      "Order Service",
      "Inventory Service",
      "Payment Service",
    ];

    services.forEach((serviceName) => {
      this.serviceMetrics.set(serviceName, {
        serviceName,
        status: "healthy",
        uptime: 99.9,
        requestCount: 0,
        errorCount: 0,
        avgResponseTime: 0,
        timestamp: Date.now(),
      });
    });
  }

  // User operations
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find((u) => u.username === username);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find((u) => u.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // Product operations
  async getProducts(): Promise<Product[]> {
    return Array.from(this.products.values());
  }

  async getProduct(id: string): Promise<Product | undefined> {
    return this.products.get(id);
  }

  async createProduct(insertProduct: InsertProduct): Promise<Product> {
    const id = randomUUID();
    const product: Product = { ...insertProduct, id };
    this.products.set(id, product);
    return product;
  }

  async updateProductStock(
    id: string,
    stock: number
  ): Promise<Product | undefined> {
    const product = this.products.get(id);
    if (product) {
      product.stock = stock;
      this.products.set(id, product);
    }
    return product;
  }

  // Order operations
  async getOrders(): Promise<Order[]> {
    return Array.from(this.orders.values());
  }

  async getOrder(id: string): Promise<Order | undefined> {
    return this.orders.get(id);
  }

  async createOrder(insertOrder: InsertOrder): Promise<Order> {
    const id = randomUUID();
    const order: Order = {
      ...insertOrder,
      id,
      createdAt: new Date(),
    };
    this.orders.set(id, order);
    return order;
  }

  async updateOrderStatus(
    id: string,
    status: string
  ): Promise<Order | undefined> {
    const order = this.orders.get(id);
    if (order) {
      order.status = status;
      this.orders.set(id, order);
    }
    return order;
  }

  // Order Item operations
  async getOrderItems(orderId: string): Promise<OrderItem[]> {
    return Array.from(this.orderItems.values()).filter(
      (item) => item.orderId === orderId
    );
  }

  async createOrderItem(insertItem: InsertOrderItem): Promise<OrderItem> {
    const id = randomUUID();
    const item: OrderItem = { ...insertItem, id };
    this.orderItems.set(id, item);
    return item;
  }

  // Payment operations
  async getPayment(id: string): Promise<Payment | undefined> {
    return this.payments.get(id);
  }

  async getPaymentByOrderId(orderId: string): Promise<Payment | undefined> {
    return Array.from(this.payments.values()).find(
      (p) => p.orderId === orderId
    );
  }

  async createPayment(insertPayment: InsertPayment): Promise<Payment> {
    const id = randomUUID();
    const payment: Payment = {
      ...insertPayment,
      id,
      createdAt: new Date(),
    };
    this.payments.set(id, payment);
    return payment;
  }

  async updatePaymentStatus(
    id: string,
    status: string
  ): Promise<Payment | undefined> {
    const payment = this.payments.get(id);
    if (payment) {
      payment.status = status;
      this.payments.set(id, payment);
    }
    return payment;
  }

  // Metrics operations
  async getServiceMetrics(): Promise<ServiceMetrics[]> {
    return Array.from(this.serviceMetrics.values());
  }

  async updateServiceMetrics(
    serviceName: string,
    metrics: Partial<ServiceMetrics>
  ): Promise<void> {
    const existing = this.serviceMetrics.get(serviceName);
    if (existing) {
      this.serviceMetrics.set(serviceName, { ...existing, ...metrics });
    }
  }

  async getOrderMetrics(): Promise<OrderMetrics> {
    const orders = Array.from(this.orders.values());
    const successfulOrders = orders.filter((o) => o.status === "completed").length;
    const failedOrders = orders.filter((o) => o.status === "failed").length;
    const totalOrders = orders.length;
    const averageOrderValue =
      totalOrders > 0
        ? orders.reduce((sum, o) => sum + parseFloat(o.total), 0) / totalOrders
        : 0;

    return {
      totalOrders,
      successfulOrders,
      failedOrders,
      averageOrderValue,
      ordersPerMinute: 0,
    };
  }

  async getInventoryMetrics(): Promise<InventoryMetrics> {
    const products = Array.from(this.products.values());
    const lowStockProducts = products.filter((p) => p.stock > 0 && p.stock <= 5).length;
    const outOfStockProducts = products.filter((p) => p.stock === 0).length;
    const totalStockValue = products.reduce(
      (sum, p) => sum + parseFloat(p.price) * p.stock,
      0
    );

    return {
      totalProducts: products.length,
      lowStockProducts,
      outOfStockProducts,
      totalStockValue,
    };
  }

  async getPaymentMetrics(): Promise<PaymentMetrics> {
    const payments = Array.from(this.payments.values());
    const successfulPayments = payments.filter((p) => p.status === "completed").length;
    const failedPayments = payments.filter((p) => p.status === "failed").length;
    const totalPayments = payments.length;
    const successRate =
      totalPayments > 0 ? (successfulPayments / totalPayments) * 100 : 0;
    const totalRevenue = payments
      .filter((p) => p.status === "completed")
      .reduce((sum, p) => sum + parseFloat(p.amount), 0);

    return {
      totalPayments,
      successfulPayments,
      failedPayments,
      successRate,
      averageLatency: Math.random() * 100 + 50,
      totalRevenue,
    };
  }
}

export const storage = new MemStorage();
