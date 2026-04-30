import React from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, AreaChart, Area, ResponsiveContainer } from 'recharts';
import { WorkbookData } from '../../types';
import { calculateKPIs, filterFullIntegrated } from '../../lib/data-utils';
import { formatNumber, formatPercent, cn } from '../../lib/utils';
import KPICard from '../KPICard';
import ChartWrapper from '../ChartWrapper';
import { Phone, Activity, Target, CheckCircle2 } from 'lucide-react';

interface Props {
  data: WorkbookData;
}

export default function CallCenterAnalysis({ data }: Props) {
  const kpis = calculateKPIs(data, 'integrated');
  const integratedDaily = data.daily.filter(d => 
    d.coverage_sales_gestionale === 1 && 
    d.coverage_callcenter === 1 && 
    d.coverage_media === 1
  );

  const outliers = data.daily.filter(d => Number(d.call_red_ctc_gt_100_flag) === 1);

  return (
    <div className="space-y-8 pb-12 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-display font-bold text-gray-900 tracking-tight">Call Center & RED Analysis</h2>
          <p className="text-sm text-gray-500">Performance operativa e riconciliazione (Periodo Full Integrated)</p>
        </div>
        <div className="px-4 py-2 bg-indigo-50 border border-indigo-100 rounded-xl text-indigo-800 text-xs font-semibold">
          Analisi su periodo: Aprile 2023 - Febbraio 2026
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard title="Chiamate CTC" value={formatNumber(kpis.callcenter.callsCTC)} icon={Phone} />
        <KPICard title="Chiamate Cart Recovery" value={formatNumber(kpis.callcenter.callsCartRec)} icon={Activity} />
        <KPICard title="RED CTC (Cleaned)" value={formatPercent(kpis.callcenter.redCTC_Clean)} icon={Target} description="Esclusi outlier >100%" />
        <KPICard title="RED Cart Recovery" value={formatPercent(kpis.callcenter.redCartRec)} icon={Activity} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <ChartWrapper title="Volume Chiamate Giornaliere (Integrated)" subtitle="Distribuzione flussi CTC vs Cart Rec">
          <ResponsiveContainer width="100%" height={350}>
            <AreaChart data={integratedDaily}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis dataKey="date" fontSize={10} />
              <YAxis fontSize={10} />
              <Tooltip />
              <Legend />
              <Area type="monotone" dataKey="call_chiamate_ctc" name="CTC" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.1} />
              <Area type="monotone" dataKey="call_chiamate_cart_rec" name="Cart Recovery" stroke="#10b981" fill="#10b981" fillOpacity={0.1} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartWrapper>

        <ChartWrapper title="Trend RED CTC Operativo (%)" subtitle="Asse Y limitata per leggibilità (0-40%)">
          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={integratedDaily.filter(d => Number(d.call_red_ctc_gt_100_flag) === 0)}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis dataKey="date" fontSize={10} />
              <YAxis domain={[0, 0.4]} tickFormatter={formatPercent} fontSize={10} />
              <Tooltip formatter={formatPercent} />
              <Legend />
              <Line type="monotone" dataKey="call_red_ctc_calc" name="RED CTC" stroke="#6366f1" dot={false} strokeWidth={2} />
              <Line type="monotone" dataKey="call_red_cart_rec_calc" name="RED Cart Rec" stroke="#10b981" dot={false} strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </ChartWrapper>
      </div>

      <ChartWrapper title="Anomalie RED CTC (>100%)" subtitle={outliers.length > 0 ? "Giorni con dati potenzialmente errati esclusi dai trend" : "Nessuna anomalia rilevata dopo la pulizia dei dati"}>
        {outliers.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-red-50 text-red-900 border-b border-red-100">
                  <th className="px-4 py-2">Data</th>
                  <th className="px-4 py-2 text-right">Chiamate</th>
                  <th className="px-4 py-2 text-right">Soci CC</th>
                  <th className="px-4 py-2 text-right font-bold">RED (%)</th>
                </tr>
              </thead>
              <tbody>
                {outliers.map((o, i) => (
                  <tr key={i} className="border-b border-gray-100">
                    <td className="px-4 py-2">{o.date}</td>
                    <td className="px-4 py-2 text-right">{o.call_chiamate_ctc}</td>
                    <td className="px-4 py-2 text-right">{o.call_soci_ctc_operativo}</td>
                    <td className="px-4 py-2 text-right font-bold text-red-600">{formatPercent(Number(o.call_red_ctc_calc))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-8 text-gray-400 gap-2">
            <CheckCircle2 className="w-8 h-8 text-green-500" />
            <p className="font-medium">Nessuna anomalia riscontrata nel periodo analizzato.</p>
          </div>
        )}
      </ChartWrapper>
    </div>
  );
}

