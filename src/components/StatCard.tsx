import { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  trend?: number;
  trendLabel?: string;
  className?: string;
}

export default function StatCard({ title, value, icon, trend, trendLabel, className }: StatCardProps) {
  const isPositive = trend && trend > 0;
  const isNegative = trend && trend < 0;

  return (
    <div className={cn("stat-card", className)}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted-foreground mb-1">{title}</p>
          <p className="text-2xl font-bold text-foreground">{value}</p>
        </div>
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
          {icon}
        </div>
      </div>
      
      {trend !== undefined && (
        <div className="flex items-center gap-1 mt-3">
          {isPositive && <TrendingUp className="w-4 h-4 text-accent" />}
          {isNegative && <TrendingDown className="w-4 h-4 text-destructive" />}
          <span className={cn(
            "text-sm font-medium",
            isPositive && "text-accent",
            isNegative && "text-destructive"
          )}>
            {isPositive && '+'}
            {trend}%
          </span>
          {trendLabel && (
            <span className="text-sm text-muted-foreground">{trendLabel}</span>
          )}
        </div>
      )}
    </div>
  );
}
