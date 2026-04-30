import React from 'react';
import { LayoutDashboard, Users, CreditCard, TrendingUp, DollarSign, Percent, Phone, ShoppingCart, Target, MousePointer2, Info } from 'lucide-react';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ScatterChart, Scatter, ZAxis, BarChart, Bar } from 'recharts';
import { WorkbookData } from '../../types';
import { calculateKPIs, filterMediaSalesMatch } from '../../lib/data-utils';
import { formatCurrency, formatNumber, formatPercent } from '../../lib/utils';
import KPICard from '../KPICard';
import ChartWrapper from '../ChartWrapper';

interface Props {
  data: WorkbookData;
}

export default function ExecutiveOverview({ data }: Props) {
  const kpis = calculateKPIs(data);
  const matchedWeeks = filterMediaSalesMatch(data.weekly);

  return (
    <div className="space-y-8 pb-12">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-display font-bold text-gray-900 tracking-tight">Executive Overview</h2>
          <p className="text-sm text-gray-500">Analisi integrata delle performance marketing ed economiche</p>
        </div>
        <div className="px-4 py-2 bg-blue-50 border border-blue-100 rounded-xl text-blue-800 text-xs font-semibold flex items-center gap-2">
          <Info className="w-4 h-4" />
          I KPI di efficienza (CAC) usano solo il periodo Media + Sales Matched
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Pure Source KPIs */}
        <KPICard title="Media Spend" value={formatCurrency(kpis.media.spend)} subtitle="Google Ads (All Available)" icon={CreditCard} />
        <KPICard title="Soci Gestionali" value={formatNumber(kpis.performance.sociTotal)} subtitle="Managed Period (Matched)" icon={Users} />
        <KPICard title="Fatturato" value={formatCurrency(kpis.finance.fatturato)} subtitle="Finance (Clean Months)" icon={DollarSign} />
        <KPICard title="Click Totali" value={formatNumber(kpis.media.clicks)} subtitle="Volume Traffico" icon={TrendingUp} />

        {/* Calculated Efficiency */}
        <KPICard title="CAC Totale" value={formatCurrency(kpis.performance.cacTotal)} subtitle="Spend / Soci (Matched)" icon={Target} />
        <KPICard title="CAC Digital" value={formatCurrency(kpis.performance.cacDigital)} subtitle="Escluso CTC" icon={MousePointer2} />
        <KPICard title="CAC CTC" value={formatCurrency(kpis.performance.cacCTC)} subtitle="Solo flussi telefonici" icon={Phone} />
        <KPICard title="ROI / Margine Rate" value={formatPercent(kpis.finance.roi)} subtitle="Margine Calc / Investimento" icon={Percent} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <ChartWrapper title="Trend Spend vs Soci (Periodo Matched)" className="lg:col-span-2">
          <AreaChart data={matchedWeeks}>
            <defs>
              <linearGradient id="colorSpend" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
            <XAxis dataKey="period_start" fontSize={10} />
            <YAxis yAxisId="left" fontSize={10} />
            <YAxis yAxisId="right" orientation="right" fontSize={10} />
            <Tooltip 
              contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
              formatter={(val: any) => formatNumber(val)}
            />
            <Legend verticalAlign="top" height={36} iconType="circle" />
            <Area 
              yAxisId="left" 
              type="monotone" 
              dataKey="media_spend_total" 
              name="Spend (€)" 
              stroke="#3b82f6" 
              fillOpacity={1} 
              fill="url(#colorSpend)" 
              strokeWidth={3} 
            />
            <Line 
              yAxisId="right" 
              type="monotone" 
              dataKey="sales_soci_total_gestionale" 
              name="Soci" 
              stroke="#10b981" 
              strokeWidth={3} 
              dot={{ r: 4, fill: '#10b981', strokeWidth: 2, stroke: '#fff' }} 
            />
          </AreaChart>
        </ChartWrapper>

        <ChartWrapper title="Riconciliazione Margine (Monthly)">
          <div className="space-y-4">
            <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
              <p className="text-xs text-gray-500 uppercase font-bold mb-1">Margine Riportato</p>
              <p className="text-xl font-bold text-gray-900">{formatCurrency(kpis.finance.margineReported)}</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
              <p className="text-xs text-gray-500 uppercase font-bold mb-1">Margine Calcolato (Fatt - Inv)</p>
              <p className="text-xl font-bold text-gray-900">{formatCurrency(kpis.finance.margineCalculated)}</p>
            </div>
            <div className="p-4 bg-amber-50 rounded-xl border border-amber-100">
              <p className="text-xs text-amber-600 uppercase font-bold mb-1">Delta Riconciliazione</p>
              <p className="text-xl font-bold text-amber-700">{formatCurrency(kpis.finance.deltaMargine)}</p>
            </div>
          </div>
        </ChartWrapper>

        <ChartWrapper title="Scatter: Efficienza Weekly (Matched)" className="lg:col-span-3">
          <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis type="number" dataKey="media_spend_total" name="Spend" unit="€" fontSize={10} axisLine={false} />
            <YAxis type="number" dataKey="sales_soci_total_gestionale" name="Soci" fontSize={10} axisLine={false} />
            <ZAxis type="number" dataKey="cac" range={[40, 200]} name="CAC" />
            <Tooltip 
              cursor={{ strokeDasharray: '3 3' }}
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const d = payload[0].payload;
                  return (
                    <div className="bg-white p-3 border border-gray-100 rounded-xl shadow-xl">
                      <p className="text-xs font-bold text-gray-500 mb-2">{d.period_start}</p>
                      <div className="space-y-1">
                        <p className="text-sm font-bold">Spend: {formatCurrency(d.media_spend_total)}</p>
                        <p className="text-sm font-bold">Soci: {formatNumber(d.sales_soci_total_gestionale)}</p>
                        <p className="text-sm font-medium text-brand-primary">CAC: {formatCurrency(d.cac)}</p>
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Scatter 
              name="Settimane" 
              data={matchedWeeks.map(w => ({ 
                ...w,
                cac: w.sales_soci_total_gestionale > 0 ? w.media_spend_total / w.sales_soci_total_gestionale : 0,
              }))} 
              fill="#3b82f6" 
              fillOpacity={0.6}
              stroke="#2563eb"
              strokeWidth={2}
            />
          </ScatterChart>
        </ChartWrapper>
      </div>
    </div>
  );
}
