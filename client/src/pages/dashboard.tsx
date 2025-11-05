import { useQuery } from "@tanstack/react-query";
import type {
  ServiceMetrics,
  OrderMetrics,
  InventoryMetrics,
  PaymentMetrics,
} from "@shared/schema";
import { MetricsCard } from "@/components/dashboard/metrics-card";
import { ServiceStatus } from "@/components/dashboard/service-status";
import { MetricsCharts } from "@/components/dashboard/metrics-charts";
import {
  Server,
  ShoppingCart,
  Package,
  CreditCard,
  Activity,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function Dashboard() {
  const { data: services } = useQuery<ServiceMetrics[]>({
    queryKey: ["/api/metrics/services"],
    refetchInterval: 5000,
  });

  const { data: orderMetrics } = useQuery<OrderMetrics>({
    queryKey: ["/api/metrics/orders"],
    refetchInterval: 5000,
  });

  const { data: inventoryMetrics } = useQuery<InventoryMetrics>({
    queryKey: ["/api/metrics/inventory"],
    refetchInterval: 5000,
  });

  const { data: paymentMetrics } = useQuery<PaymentMetrics>({
    queryKey: ["/api/metrics/payments"],
    refetchInterval: 5000,
  });

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6 font-dashboard">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">
          Monitoring Dashboard
        </h1>
        <p className="text-muted-foreground">
          Real-time metrics and service health monitoring
        </p>
      </div>

      {/* Service Health Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="w-5 h-5" />
            Service Health
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {services?.map((service) => (
              <ServiceStatus key={service.serviceName} service={service} />
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricsCard
          title="Total Orders"
          value={orderMetrics?.totalOrders || 0}
          icon={<ShoppingCart className="w-5 h-5" />}
          trend={{
            value: orderMetrics?.ordersPerMinute || 0,
            label: "orders/min",
          }}
          data-testid="card-total-orders"
        />
        <MetricsCard
          title="Success Rate"
          value={`${(orderMetrics?.successfulOrders || 0) / Math.max(orderMetrics?.totalOrders || 1, 1) * 100 || 0}%`}
          icon={<Activity className="w-5 h-5" />}
          trend={{
            value:
              ((orderMetrics?.successfulOrders || 0) /
                Math.max(orderMetrics?.totalOrders || 1, 1)) *
              100,
            label: "success",
          }}
        />
        <MetricsCard
          title="Low Stock Items"
          value={inventoryMetrics?.lowStockProducts || 0}
          icon={<Package className="w-5 h-5" />}
          trend={{
            value: inventoryMetrics?.outOfStockProducts || 0,
            label: "out of stock",
          }}
          variant="warning"
        />
        <MetricsCard
          title="Payment Success"
          value={`${paymentMetrics?.successRate?.toFixed(1) || 0}%`}
          icon={<CreditCard className="w-5 h-5" />}
          trend={{
            value: paymentMetrics?.averageLatency || 0,
            label: "ms avg latency",
          }}
        />
      </div>

      {/* Detailed Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Order Metrics</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">
                Total Orders
              </span>
              <span
                className="text-2xl font-bold font-dashboard-mono"
                data-testid="text-order-total"
              >
                {orderMetrics?.totalOrders || 0}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Successful</span>
              <span className="text-2xl font-bold font-dashboard-mono text-green-600">
                {orderMetrics?.successfulOrders || 0}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Failed</span>
              <span className="text-2xl font-bold font-dashboard-mono text-red-600">
                {orderMetrics?.failedOrders || 0}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">
                Avg Order Value
              </span>
              <span className="text-2xl font-bold font-dashboard-mono">
                ${orderMetrics?.averageOrderValue?.toFixed(2) || "0.00"}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Inventory Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">
                Total Products
              </span>
              <span
                className="text-2xl font-bold font-dashboard-mono"
                data-testid="text-inventory-total"
              >
                {inventoryMetrics?.totalProducts || 0}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Low Stock</span>
              <span className="text-2xl font-bold font-dashboard-mono text-yellow-600">
                {inventoryMetrics?.lowStockProducts || 0}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">
                Out of Stock
              </span>
              <span className="text-2xl font-bold font-dashboard-mono text-red-600">
                {inventoryMetrics?.outOfStockProducts || 0}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">
                Stock Value
              </span>
              <span className="text-2xl font-bold font-dashboard-mono">
                ${inventoryMetrics?.totalStockValue?.toFixed(2) || "0.00"}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <MetricsCharts
        orderMetrics={orderMetrics}
        paymentMetrics={paymentMetrics}
      />
    </div>
  );
}
