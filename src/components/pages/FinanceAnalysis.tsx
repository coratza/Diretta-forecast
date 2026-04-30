import React from 'react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { WorkbookData } from '../../types';
import { calculateKPIs, filterFinanceClean } from '../../lib/data-utils';
import { formatCurrency, formatNumber, formatPercent } from '../../lib/utils';
import KPICard from '../KPICard';
import ChartWrapper from '../ChartWrapper';
import { DollarSign, CreditCard, TrendingUp, Target, AlertTriangle } from 'lucide-react';

interface Props {
  data: WorkbookData;
}

export default function FinanceAnalysis({ data }: Props) {
  const kpis = calculateKPIs(data);
  
  const cleanMonthlyData = React.useMemo(() => {
    const cleanMonthKeys = data.monthly
      .filter(m => Number(m.period_partial_finance_flag) === 0)
      .map(m => m.month_key);

    const cleanGranular = data.finance.filter(f => cleanMonthKeys.includes(f.month_key));
    
    // Aggregate by month_key
    const aggregated = cleanGranular.reduce((acc, curr) => {
      const key = curr.month_key;
      if (!acc[key]) {
        acc[key] = { 
          month_key: key, 
          fatturato: 0, 
          investimento: 0, 
          primo_margine: 0,
          soci: 0,
          leads: 0,
        };
      }
      acc[key].fatturato += (Number(curr.fatturato) || 0);
      acc[key].investimento += (Number(curr.investimento) || 0);
      acc[key].primo_margine += (Number(curr.primo_margine) || 0);
      acc[key].soci += (Number(curr.soci_totali) || 0);
      acc[key].leads += (Number(curr.leads_totali) || 0);
      return acc;
    }, {} as Record<string, any>);

    return Object.values(aggregated).map(m => ({
      ...m,
      payout_medio_lordo: m.soci > 0 ? m.fatturato / m.soci : 0,
      finance_cps: m.soci > 0 ? m.investimento / m.soci : 0,
      finance_cpl: m.leads > 0 ? m.investimento / m.leads : 0,
    })).sort((a, b) => a.month_key.localeCompare(b.month_key));
  }, [data]);

  return (
    <div className="space-y-8 pb-12 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-display font-bold text-gray-900 tracking-tight">Finance & Margine</h2>
          <p className="text-sm text-gray-500">Analisi economica mensile e riconciliazione margini</p>
        </div>
        <div className="px-4 py-2 bg-rose-50 border border-rose-100 rounded-xl text-rose-800 text-xs font-semibold flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" />
          I dati escludono periodi parziali e successivi a Febbraio 2026
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard title="Fatturato Totale" value={formatCurrency(kpis.finance.fatturato)} icon={DollarSign} />
        <KPICard title="Investimento Finance" value={formatCurrency(kpis.finance.investimento)} icon={CreditCard} />
        <KPICard title="Margine Calcolato" value={formatCurrency(kpis.finance.margineCalculated)} icon={TrendingUp} description="Fatturato - Investimento" />
        <KPICard title="ROI / Margin Rate" value={formatPercent(kpis.finance.roi)} icon={Target} description="Margine Calc / Investimento" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <ChartWrapper title="Fatturato vs Investimento Mensile" subtitle="Dati finance consolidati">
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={cleanMonthlyData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis dataKey="month_key" fontSize={10} />
              <YAxis fontSize={10} />
              <Tooltip formatter={(val: any) => formatCurrency(Number(val))} />
              <Legend />
              <Bar dataKey="fatturato" name="Fatturato" fill="#10b981" radius={[4, 4, 0, 0]} />
              <Bar dataKey="investimento" name="Investimento" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartWrapper>

        <ChartWrapper title="Audit Margini: Riportato vs Calcolato" subtitle="Analisi del Delta riconciliazione">
          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={cleanMonthlyData.map(m => ({ 
              ...m, 
              margine_calcolato: m.fatturato - m.investimento 
            }))}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis dataKey="month_key" fontSize={10} />
              <YAxis fontSize={10} />
              <Tooltip formatter={(val: any) => formatCurrency(Number(val))} />
              <Legend />
              <Line type="monotone" dataKey="primo_margine" name="Margine Riportato" stroke="#6366f1" strokeWidth={2} />
              <Line type="monotone" dataKey="margine_calcolato" name="Margine Calcolato" stroke="#f59e0b" strokeDasharray="5 5" />
            </LineChart>
          </ResponsiveContainer>
        </ChartWrapper>

        <div className="lg:col-span-2">
           <ChartWrapper title="KPI Unitari per Socio" subtitle="Analisi CPS, CPL e Payout medio">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={cleanMonthlyData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="month_key" fontSize={10} />
                <YAxis fontSize={10} />
                <Tooltip formatter={(val: any) => formatCurrency(Number(val))} />
                <Legend />
                <Bar dataKey="payout_medio_lordo" name="Payout Medio" fill="#3b82f6" />
                <Bar dataKey="finance_cps" name="CPS" fill="#ef4444" />
                <Bar dataKey="finance_cpl" name="CPL" fill="#f59e0b" />
              </BarChart>
            </ResponsiveContainer>
          </ChartWrapper>
        </div>
      </div>

      <div className="bg-amber-50 p-6 rounded-2xl border border-amber-100 flex items-start gap-4">
        <AlertTriangle className="w-6 h-6 text-amber-600 flex-shrink-0 mt-1" />
        <div className="text-sm text-amber-800">
          <p className="font-bold mb-2">Nota: Il campo finance_primo_margine non coincide perfettamente con fatturato - investimento.</p>
          <p>
            Delta cumulato riscontrato: <strong>{formatCurrency(kpis.finance.deltaMargine)}</strong>. 
            Vengono mostrate entrambe le metriche per fini di audit. Il payout medio è calcolato come Fatturato / Soci totali finance.
          </p>
        </div>
      </div>
    </div>
  );
}
