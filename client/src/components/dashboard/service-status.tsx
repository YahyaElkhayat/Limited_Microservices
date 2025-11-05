import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle2, AlertCircle, XCircle } from "lucide-react";
import type { ServiceMetrics } from "@shared/schema";

interface ServiceStatusProps {
  service: ServiceMetrics;
}

export function ServiceStatus({ service }: ServiceStatusProps) {
  const statusConfig = {
    healthy: {
      icon: <CheckCircle2 className="w-4 h-4" />,
      color: "bg-green-500/10 text-green-500 border-green-500/20",
      label: "Healthy",
    },
    degraded: {
      icon: <AlertCircle className="w-4 h-4" />,
      color: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
      label: "Degraded",
    },
    down: {
      icon: <XCircle className="w-4 h-4" />,
      color: "bg-red-500/10 text-red-500 border-red-500/20",
      label: "Down",
    },
  };

  const config = statusConfig[service.status];

  return (
    <Card data-testid={`service-status-${service.serviceName}`}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-3">
          <h4 className="font-semibold text-sm">{service.serviceName}</h4>
          <Badge className={config.color} variant="outline">
            {config.icon}
            <span className="ml-1">{config.label}</span>
          </Badge>
        </div>
        <div className="space-y-1 text-xs text-muted-foreground">
          <div className="flex justify-between">
            <span>Requests</span>
            <span className="font-dashboard-mono">{service.requestCount}</span>
          </div>
          <div className="flex justify-between">
            <span>Errors</span>
            <span className="font-dashboard-mono">{service.errorCount}</span>
          </div>
          <div className="flex justify-between">
            <span>Avg Response</span>
            <span className="font-dashboard-mono">
              {service.avgResponseTime.toFixed(0)}ms
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
