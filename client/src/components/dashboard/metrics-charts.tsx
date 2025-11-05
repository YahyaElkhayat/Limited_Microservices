import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import type { OrderMetrics, PaymentMetrics } from "@shared/schema";

interface MetricsChartsProps {
  orderMetrics?: OrderMetrics;
  paymentMetrics?: PaymentMetrics;
}

export function MetricsCharts({
  orderMetrics,
  paymentMetrics,
}: MetricsChartsProps) {
  const orderData = [
    { name: "Successful", value: orderMetrics?.successfulOrders || 0 },
    { name: "Failed", value: orderMetrics?.failedOrders || 0 },
  ];

  const paymentData = [
    { name: "Success", value: paymentMetrics?.successfulPayments || 0 },
    { name: "Failed", value: paymentMetrics?.failedPayments || 0 },
  ];

  const COLORS = {
    success: "hsl(var(--chart-4))",
    failed: "hsl(var(--chart-5))",
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Order Status Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={orderData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) =>
                  `${name}: ${(percent * 100).toFixed(0)}%`
                }
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                <Cell fill={COLORS.success} />
                <Cell fill={COLORS.failed} />
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Payment Success Rate</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={paymentData}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="hsl(var(--chart-1))" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
