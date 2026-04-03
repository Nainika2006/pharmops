import React from 'react';
import { AppLayout } from '@/components/AppLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { mockAlerts } from '@/data/mockData';
import { AlertTriangle, Package, Clock, Bell, Shield } from 'lucide-react';

const iconMap = {
  low_stock: Package,
  expiry: Clock,
  anomaly: AlertTriangle,
  replenishment: Package,
  system: Bell,
};

const Alerts = () => {
  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Alerts</h1>
          <p className="text-muted-foreground">System notifications and operational alerts</p>
        </div>

        <div className="space-y-3">
          {mockAlerts.map(alert => {
            const Icon = iconMap[alert.type] || Bell;
            return (
              <Card key={alert.id} className={!alert.is_read ? 'border-primary/30' : 'opacity-70'}>
                <CardContent className="p-4 flex items-start gap-3">
                  <Icon className={`h-5 w-5 mt-0.5 shrink-0 ${
                    alert.severity === 'critical' || alert.severity === 'high' ? 'text-destructive' : 'text-muted-foreground'
                  }`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-medium text-foreground">{alert.title}</p>
                      <Badge variant={alert.severity === 'critical' || alert.severity === 'high' ? 'destructive' : 'secondary'}>
                        {alert.severity}
                      </Badge>
                      <Badge variant="outline">{alert.type.replace('_', ' ')}</Badge>
                      {!alert.is_read && <Badge className="bg-primary/20 text-primary border-primary/30">New</Badge>}
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{alert.message}</p>
                    <p className="text-xs text-muted-foreground mt-2">{new Date(alert.created_at).toLocaleString()}</p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </AppLayout>
  );
};

export default Alerts;
