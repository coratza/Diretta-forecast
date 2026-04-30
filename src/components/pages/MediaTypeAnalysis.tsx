import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { WorkbookData } from '../../types';
import { sum } from '../../lib/data-utils';
import { formatCurrency, formatNumber, formatPercent } from '../../lib/utils';
import ChartWrapper from '../ChartWrapper';

interface Props {
  data: WorkbookData;
}

export default function MediaTypeAnalysis({ data }: Props) {
  const segments = data.segments || [];
  
  const mediaData = useMemo(() => {
    const types = [...new Set(segments.map(s => s.media_type))].filter(Boolean);
    return types.map(type => {
      const rows = segments.filter(s => s.media_type === type);
      const spend = sum(rows, 'spend');
      const clicks = sum(rows, 'clicks');
      const impressions = sum(rows, 'impressions');
      const conversions = sum(rows, 'conversions');
      
      return {
        name: type,
        spend,
        clicks,
        impressions,
        conversions,
        cpc: clicks > 0 ? spend / clicks : 0,
        ctr: impressions > 0 ? clicks / impressions : 0,
      };
    }).sort((a, b) => b.spend - a.spend);
  }, [segments]);

  const COLORS = ['#3b82f6', '#6366f1', '#10b981', '#f59e0b', '#ec4899'];

  return (
    <div className="space-y-8 pb-12 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-display font-bold text-gray-900 tracking-tight">Media Type Analysis</h2>
          <p className="text-sm text-gray-500">Analisi performance per tipologia di inventory (Google Ads)</p>
        </div>
      </div>

      <div className="p-4 bg-amber-50 border border-amber-100 rounded-xl flex items-center gap-3 text-amber-900 text-xs font-semibold">
        Note: Le conversioni di questa pagina sono diagnostiche (Platform conversions).
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <ChartWrapper title="Allocazione Spend per Inventory" subtitle="Distribuzione budget per media type">
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={mediaData}
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="spend"
              >
                {mediaData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value: number) => formatCurrency(value)} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartWrapper>

        <ChartWrapper title="Rapporto CTR per Media Type" subtitle="Efficienza dell'annuncio">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={mediaData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E5E7EB" />
              <XAxis type="number" tickFormatter={formatPercent} fontSize={10} />
              <YAxis dataKey="name" type="category" width={100} fontSize={10} />
              <Tooltip formatter={(val: any) => formatPercent(val)} />
              <Bar dataKey="ctr" name="CTR (%)" fill="#ec4899" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartWrapper>

        <ChartWrapper title="CPC Medio per Media Type" subtitle="Costo unitario del click">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={mediaData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E5E7EB" />
              <XAxis type="number" tickFormatter={formatCurrency} fontSize={10} />
              <YAxis dataKey="name" type="category" width={100} fontSize={10} />
              <Tooltip formatter={(val: any) => formatCurrency(val)} />
              <Bar dataKey="cpc" name="CPC (€)" fill="#f59e0b" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartWrapper>

        <ChartWrapper title="Conversioni Diagnostiche" subtitle="Google Ads Conversions by Media Type">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={mediaData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis dataKey="name" fontSize={10} />
              <YAxis fontSize={10} />
              <Tooltip formatter={(val: any) => formatNumber(val)} />
              <Bar dataKey="conversions" name="Conv. Diagnostiche" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartWrapper>
      </div>
    </div>
  );
}
