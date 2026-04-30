import React from 'react';
import { ResponsiveContainer } from 'recharts';
import { cn } from '../lib/utils';

interface ChartWrapperProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
  height?: number;
}

export default function ChartWrapper({ title, subtitle, children, className, height = 350 }: ChartWrapperProps) {
  return (
    <div className={cn("bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6", className)}>
      <div className="space-y-1">
        <h3 className="text-sm font-bold text-gray-900 tracking-tight">{title}</h3>
        {subtitle && <p className="text-xs text-gray-500">{subtitle}</p>}
      </div>
      <div style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          {children as any}
        </ResponsiveContainer>
      </div>
    </div>
  );
}
