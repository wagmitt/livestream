'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import StreamTradingStats from '@/components/StreamTradingStats';

type StreamInfoCardProps = {
  statusLabel: string;
  scheduledStart: string;
  createdAt: string;
};

export default function StreamInfoCard({
  statusLabel,
  scheduledStart,
  createdAt,
}: StreamInfoCardProps) {
  return (
    <Card className="border-border-alpha-strong bg-background-secondary">
      <CardContent className="pt-6">
        <h2 className="text-xl font-semibold mb-4 text-text-primary">Stream Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <div className="text-sm text-text-secondary mb-2">Status:</div>
            <Badge className="bg-background-primary text-text-primary border-border-alpha-strong">
              {statusLabel}
            </Badge>
          </div>
          <div>
            <div className="text-sm text-text-secondary mb-2">Scheduled Start:</div>
            <div className="text-text-primary">{scheduledStart}</div>
          </div>
          <div>
            <div className="text-sm text-text-secondary mb-2">Created:</div>
            <div className="text-text-primary">{createdAt}</div>
          </div>
        </div>
        <StreamTradingStats />
      </CardContent>
    </Card>
  );
}
