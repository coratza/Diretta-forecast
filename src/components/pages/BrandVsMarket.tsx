import React, { useMemo } from 'react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import { WorkbookData } from '../../types';
import { sum, calculateWeightedIS } from '../../lib/data-utils';
import { formatCurrency, formatNumber, formatPercent } from '../../lib/utils';
import KPICard from '../KPICard';
import ChartWrapper from '../ChartWrapper';
import { Target, Search, MousePointer2, Percent } from 'lucide-react';

interface Props {
  data: WorkbookData;
}

export default function BrandVsMarket({ data }: Props) {
  const segments = data.segments || [];

  const brandRows = useMemo(() => 
    segments.filter(s => s.intent?.toLowerCase().trim() === 'brand'),
    [segments]
  );
  
  const marketRows = useMemo(() => 
    segments.filter(s => s.intent?.toLowerCase().trim() === 'market'),
    [segments]
  );

  const stats = useMemo(() => {
    const brandSpend = sum(brandRows, 'spend');
    const marketSpend = sum(marketRows, 'spend');
    const totalSpend = brandSpend + marketSpend;

    return {
      brand: {
        spend: brandSpend,
        clicks: sum(brandRows, 'clicks'),
        is: calculateWeightedIS(brandRows, 'impressions', 'search_impression_share'),
      },
      market: {
        spend: marketSpend,
        clicks: sum(marketRows, 'clicks'),
        is: calculateWeightedIS(marketRows, 'impressions', 'search_impression_share'),
      },
      quotaBrand: totalSpend > 0 ? brandSpend / totalSpend : 0
    };
  }, [brandRows, marketRows]);

  const weeklyData = useMemo(() => {
    // Group segments by date for trend
    const weekKeys = [...new Set(segments.map(s => s.date))].filter(Boolean).sort();
    return weekKeys.map(weekKey => {
      const weekRows = segments.filter(s => s.date === weekKey);
      const dBrand = weekRows.filter(s => s.intent?.toLowerCase().trim() === 'brand');
      const dMarket = weekRows.filter(s => s.intent?.toLowerCase().trim() === 'market');
      
      return {
        week: weekKey,
        spendBrand: sum(dBrand, 'spend'),
        spendMarket: sum(dMarket, 'spend'),
        isBrand: calculateWeightedIS(dBrand, 'impressions', 'search_impression_share'),
        isMarket: calculateWeightedIS(dMarket, 'impressions', 'search_impression_share'),
      };
    });
  }, [segments]);

  const segmentStats = useMemo(() => {
    const agg: Record<string, { segment: string, spend: number, intent: string }> = {};
    segments.forEach(s => {
      if (!agg[s.segment]) {
        agg[s.segment] = { segment: s.segment, spend: 0, intent: s.intent || '' };
      }
      agg[s.segment].spend += Number(s.spend) || 0;
    });
    return Object.values(agg).filter(s => s.spend > 100).sort((a, b) => b.spend - a.spend);
  }, [segments]);

  return (
    <div className="space-y-8 pb-12 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-display font-bold text-gray-900 tracking-tight">Brand vs Market</h2>
          <p className="text-sm text-gray-500">Analisi dell'intento di ricerca e competitività (Weekly Data)</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <KPICard title="Spend Brand" value={formatCurrency(stats.brand.spend)} icon={Search} />
        <KPICard title="Spend Market" value={formatCurrency(stats.market.spend)} icon={Target} />
        <KPICard title="Quota Budget Brand" value={formatPercent(stats.quotaBrand)} icon={Percent} />
        <KPICard title="Imp. Share Brand" value={formatPercent(stats.brand.is)} icon={Percent} description="Weighted Avg" />
        <KPICard title="Imp. Share Market" value={formatPercent(stats.market.is)} icon={Percent} description="Weighted Avg" />
        <KPICard title="CPC Medio Market" value={formatCurrency(stats.market.spend / (stats.market.clicks || 1))} icon={MousePointer2} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <ChartWrapper title="Trend Spend: Brand vs Market" subtitle="Weekly aggregation">
          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis dataKey="week" fontSize={10} />
              <YAxis fontSize={10} tickFormatter={formatCurrency} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="spendBrand" name="Spend Brand" stroke="#3b82f6" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="spendMarket" name="Spend Market" stroke="#6366f1" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartWrapper>

        <ChartWrapper title="Trend Impression Share (%)" subtitle="Pressione pubblicitaria">
          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis dataKey="week" fontSize={10} />
              <YAxis domain={[0, 1]} fontSize={10} tickFormatter={formatPercent} />
              <Tooltip formatter={formatPercent} />
              <Legend />
              <Line type="monotone" dataKey="isBrand" name="IS Brand" stroke="#3b82f6" strokeWidth={3} dot={false} />
              <Line type="monotone" dataKey="isMarket" name="IS Market" stroke="#6366f1" strokeWidth={3} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartWrapper>

        <ChartWrapper title="Suddivisione Investimento per Segmento" className="lg:col-span-2">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={segmentStats}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis dataKey="segment" fontSize={9} />
              <YAxis fontSize={10} />
              <Tooltip formatter={(val: any) => formatCurrency(val)} />
              <Bar dataKey="spend" name="Spend (€)" fill="#3b82f6" radius={[4, 4, 0, 0]}>
                {segmentStats.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.intent?.toLowerCase().trim() === 'brand' ? '#3b82f6' : '#6366f1'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartWrapper>
      </div>
    </div>
  );
}
