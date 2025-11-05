import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, TrendingDown } from "lucide-react";

interface MetricsCardProps {
  title: string;
  value: number | string;
  icon: React.ReactNode;
  trend?: {
    value: number;
    label: string;
    direction?: "up" | "down";
  };
  variant?: "default" | "warning" | "danger";
  "data-testid"?: string;
}

export function MetricsCard({
  title,
  value,
  icon,
  trend,
  variant = "default",
  "data-testid": testId,
}: MetricsCardProps) {
  const trendColor =
    trend?.direction === "down"
      ? "text-red-500"
      : trend?.direction === "up"
        ? "text-green-500"
        : "text-muted-foreground";

  return (
    <Card data-testid={testId}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <div className="text-muted-foreground">{icon}</div>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold font-dashboard-mono mb-1">
          {value}
        </div>
        {trend && (
          <div className={`text-xs flex items-center gap-1 ${trendColor}`}>
            {trend.direction === "up" && <TrendingUp className="w-3 h-3" />}
            {trend.direction === "down" && <TrendingDown className="w-3 h-3" />}
            <span>
              {typeof trend.value === "number" ? trend.value.toFixed(1) : trend.value} {trend.label}
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
