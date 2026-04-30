import React from 'react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';
import { WorkbookData } from '../../types';
import { calculateKPIs } from '../../lib/data-utils';
import { formatCurrency, formatNumber, formatPercent } from '../../lib/utils';
import KPICard from '../KPICard';
import ChartWrapper from '../ChartWrapper';
import { MousePointer2, Phone, Target, Percent } from 'lucide-react';

interface Props {
  data: WorkbookData;
}

export default function DigitalVsCTC({ data }: Props) {
  const kpis = calculateKPIs(data, 'matched');
  
  const pieData = [
    { name: 'Digital', value: kpis.media.spendDigital },
    { name: 'CTC', value: kpis.media.spendCTC },
  ];

  const COLORS = ['#3b82f6', '#6366f1'];

  // Trend data with matched logic
  const trendData = data.weekly.map(w => {
    const isMatched = Number(w.period_complete_sales_flag || 0) === 1;
    const sociDigital = Number(w.soci_digital_final_prefer_gestionale) || 0;
    const sociCTC = Number(w.soci_ctc_final_prefer_gestionale) || 0;
    const spendDigital = Number(w.media_spend_digital) || 0;
    const spendCTC = Number(w.media_spend_ctc) || 0;

    return {
      ...w,
      cac_digital_matched: (isMatched && sociDigital >= 5) ? spendDigital / sociDigital : null,
      cac_ctc_matched: (isMatched && sociCTC >= 5) ? spendCTC / sociCTC : null,
      soci_digital_matched: isMatched ? sociDigital : null,
      soci_ctc_matched: isMatched ? sociCTC : null,
    };
  });

  return (
    <div className="space-y-8 pb-12 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-display font-bold text-gray-900 tracking-tight">Digital vs CTC</h2>
          <p className="text-sm text-gray-500">Confronto flussi: Traffico diretto vs Chiamate (Matched Period)</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard title="Spend Digital" value={formatCurrency(kpis.media.spendDigital)} icon={MousePointer2} />
        <KPICard title="Spend CTC" value={formatCurrency(kpis.media.spendCTC)} icon={Phone} />
        <KPICard title="Soci Digital" value={formatNumber(kpis.performance.sociDigital)} icon={Target} />
        <KPICard title="Soci CTC" value={formatNumber(kpis.performance.sociCTC)} icon={Phone} />
        <KPICard title="CAC Digital" value={formatCurrency(kpis.performance.cacDigital)} icon={Percent} />
        <KPICard title="CAC CTC" value={formatCurrency(kpis.performance.cacCTC)} icon={Percent} />
        <KPICard title="Quota Budget CTC" value={formatPercent(kpis.media.spendCTC / kpis.media.spend)} icon={Target} />
        <KPICard title="Quota Soci CTC" value={formatPercent(kpis.performance.sociCTC / kpis.performance.sociTotal)} icon={Target} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <ChartWrapper title="Allocazione Budget Totale" subtitle="Split canali prioritari">
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieData}
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value: number) => formatCurrency(value)} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartWrapper>

        <ChartWrapper title="CAC comparison: Digital vs CTC" subtitle="Trend settimane matched">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis dataKey="period_start" fontSize={10} />
              <YAxis fontSize={10} />
              <Tooltip formatter={(val: any) => formatCurrency(val)} />
              <Legend />
              <Line type="monotone" dataKey="cac_digital_matched" name="CAC Digital" stroke="#3b82f6" strokeWidth={3} dot={false} connectNulls={false} />
              <Line type="monotone" dataKey="cac_ctc_matched" name="CAC CTC" stroke="#6366f1" strokeWidth={3} dot={false} connectNulls={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartWrapper>

        <ChartWrapper title="Soci Digital vs CTC (Trend Matched)" subtitle="Volume di vendita per flusso">
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis dataKey="period_start" fontSize={10} />
              <YAxis fontSize={10} />
              <Tooltip />
              <Legend />
              <Area type="monotone" dataKey="soci_digital_matched" name="Soci Digital" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.1} connectNulls={false} />
              <Area type="monotone" dataKey="soci_ctc_matched" name="Soci CTC" stroke="#6366f1" fill="#6366f1" fillOpacity={0.1} connectNulls={false} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartWrapper>

        <ChartWrapper title="Rapporto Efficiency (%)" subtitle="CTR Digital vs CTC">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data.weekly}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis dataKey="period_start" fontSize={10} />
              <YAxis fontSize={10} tickFormatter={formatPercent} />
              <Tooltip formatter={formatPercent} />
              <Legend />
              <Line type="monotone" dataKey="media_ctr_digital" name="CTR Digital" stroke="#10b981" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="media_ctr_ctc" name="CTR CTC" stroke="#f59e0b" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartWrapper>
      </div>
    </div>
  );
}
