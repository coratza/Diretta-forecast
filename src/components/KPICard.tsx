import React from 'react';
import { LucideIcon } from 'lucide-react';
import { cn } from '../lib/utils';

interface KPICardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  description?: string;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  trendColor?: string;
  className?: string;
}

export default function KPICard({ title, value, subtitle, description, icon: Icon, trend, trendColor, className }: KPICardProps) {
  return (
    <div className={cn("bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4", className)}>
      <div className="flex items-center justify-between">
        <div className="p-2.5 bg-blue-50 rounded-xl">
          <Icon className="w-5 h-5 text-brand-primary" />
        </div>
        {trend && (
          <div className={cn(
            "flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full",
            trendColor ? trendColor : (trend.isPositive ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700")
          )}>
            <span>{trend.isPositive ? '+' : '-'}{Math.abs(trend.value)}%</span>
          </div>
        )}
      </div>
      <div className="space-y-1">
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <p className="text-2xl font-display font-bold text-gray-900">{value}</p>
        {subtitle && <p className="text-xs text-gray-400">{subtitle}</p>}
        {description && <p className="text-[10px] text-gray-400 italic">{description}</p>}
      </div>
    </div>
  );
}
