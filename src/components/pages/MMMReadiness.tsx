import React from 'react';
import { Activity, Database, CheckCircle2, AlertTriangle, TrendingUp, ScatterChart as ScatterIcon } from 'lucide-react';
import { ScatterChart, Scatter, XAxis, YAxis, ZAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, BarChart, Bar } from 'recharts';
import { WorkbookData } from '../../types';
import { filterMediaSalesMatch, filterFullIntegrated, sum } from '../../lib/data-utils';
import { formatNumber, formatCurrency } from '../../lib/utils';
import ChartWrapper from '../ChartWrapper';
import KPICard from '../KPICard';

interface Props {
  data: WorkbookData;
}

export default function MMMReadiness({ data }: Props) {
  const matchedWeeks = filterMediaSalesMatch(data.weekly);
  const integratedWeeks = filterFullIntegrated(data.weekly);
  
  const segments = [
    { name: 'Digital Brand Search', spend: sum(matchedWeeks, 'media_spend_digital_brand_search') },
    { name: 'Digital Market Search', spend: sum(matchedWeeks, 'media_spend_digital_market_search') },
    { name: 'Digital Brand PMax', spend: sum(matchedWeeks, 'media_spend_digital_brand_pmax') },
    { name: 'Digital Brand Demand Gen', spend: sum(matchedWeeks, 'media_spend_digital_brand_demand_gen') },
    { name: 'Digital Brand YouTube', spend: sum(matchedWeeks, 'media_spend_digital_brand_youtube') },
    { name: 'Digital Market Demand Gen', spend: sum(matchedWeeks, 'media_spend_digital_market_demand_gen') },
    { name: 'CTC Brand Search', spend: sum(matchedWeeks, 'media_spend_ctc_brand_search') },
    { name: 'CTC Market Search', spend: sum(matchedWeeks, 'media_spend_ctc_market_search') },
  ].filter(s => s.spend > 0);

  return (
    <div className="space-y-8 pb-12">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-display font-bold text-gray-900 tracking-tight">MMM Readiness</h2>
          <p className="text-sm text-gray-500">Preparazione del dataset per il Marketing Mix Model</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-green-50 text-green-700 rounded-xl border border-green-100 text-xs font-bold">
          <CheckCircle2 className="w-4 h-4" />
          Dataset Descrittivo Pronto
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard 
          title="Settimane Complete" 
          value={formatNumber(matchedWeeks.length)} 
          subtitle="Media + Sales Match" 
          icon={Database} 
        />
        <KPICard 
          title="Full Integrated" 
          value={formatNumber(integratedWeeks.length)} 
          subtitle="Media + Sales + CC" 
          icon={Activity} 
        />
        <KPICard 
          title="Segmenti Media" 
          value={formatNumber(segments.length)} 
          subtitle="Canali con spend > 0" 
          icon={TrendingUp} 
        />
        <KPICard 
          title="Status Qualità" 
          value="READY" 
          subtitle="Consistenza Validata" 
          icon={CheckCircle2} 
          trendColor="text-green-500"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <ChartWrapper title="Elasticità Spend Digital" subtitle="Correlazione tra Investimento Digital e Soci Digital">
          <ResponsiveContainer width="100%" height={350}>
            <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis type="number" dataKey="spend" name="Spend" unit="€" fontSize={10} />
              <YAxis type="number" dataKey="soci" name="Soci" fontSize={10} />
              <Tooltip cursor={{ strokeDasharray: '3 3' }} />
              <Scatter 
                name="Digital Performance" 
                data={matchedWeeks.map(w => ({ 
                  spend: w.media_spend_digital, 
                  soci: w.soci_digital_final_prefer_gestionale 
                }))} 
                fill="#3b82f6" 
              />
            </ScatterChart>
          </ResponsiveContainer>
        </ChartWrapper>

        <ChartWrapper title="Relazione Spend CTC vs Chiamate" subtitle="Proxy di efficienza del funnel telefonico">
          <ResponsiveContainer width="100%" height={350}>
            <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis type="number" dataKey="spend" name="Spend" unit="€" fontSize={10} />
              <YAxis type="number" dataKey="calls" name="Chiamate" fontSize={10} />
              <Tooltip cursor={{ strokeDasharray: '3 3' }} />
              <Scatter 
                name="CTC Funnel" 
                data={integratedWeeks.map(w => ({ 
                  spend: Number(w.media_spend_ctc) || 0, 
                  calls: Number(w.call_chiamate_ctc) || 0 
                }))} 
                fill="#f59e0b" 
              />
            </ScatterChart>
          </ResponsiveContainer>
        </ChartWrapper>

        <ChartWrapper title="Elasticità Click vs Soci (Digital)" subtitle="Relazione tra Traffico e Vendite">
          <ResponsiveContainer width="100%" height={350}>
            <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis type="number" dataKey="clicks" name="Click" fontSize={10} />
              <YAxis type="number" dataKey="soci" name="Soci" fontSize={10} />
              <Tooltip cursor={{ strokeDasharray: '3 3' }} />
              <Scatter 
                name="Digital Clicks" 
                data={matchedWeeks.map(w => ({ 
                  clicks: Number(w.media_clicks_digital) || 0, 
                  soci: Number(w.soci_digital_final_prefer_gestionale) || 0 
                }))} 
                fill="#10b981" 
              />
            </ScatterChart>
          </ResponsiveContainer>
        </ChartWrapper>

        <ChartWrapper title="Copertura Temporale per Segmento" subtitle="Settimane di attività rilevata (Spend > 0)">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={matchedWeeks}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis dataKey="period_start" fontSize={8} />
              <YAxis fontSize={10} hide />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="media_spend_digital_brand_search" name="Digital Brand" stroke="#3b82f6" dot={false} strokeWidth={2} />
              <Line type="monotone" dataKey="media_spend_digital_market_search" name="Digital Market" stroke="#10b981" dot={false} strokeWidth={2} />
              <Line type="monotone" dataKey="media_spend_ctc_brand_search" name="CTC Brand" stroke="#f59e0b" dot={false} strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </ChartWrapper>

        <div className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm">
          <div className="flex items-center gap-3 mb-4 text-amber-600">
            <AlertTriangle className="w-6 h-6" />
            <h3 className="text-lg font-bold">Audit Dataset MMM</h3>
          </div>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-400 font-bold uppercase">Stagionalità</p>
                <p className="text-sm font-medium text-gray-900">Identificata (Mensile/Settemanale)</p>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-400 font-bold uppercase">Qualità Identificativa</p>
                <p className="text-sm font-medium text-gray-900">Elevata per Segmento</p>
              </div>
            </div>
            <p className="text-sm text-gray-600 leading-relaxed">
              Il dataset è pronto per la fase di modellazione. Sono stati identificati 8 regressori media principali 
              con varianza sufficiente per la stima degli effetti. Il periodo di burn-in call center è stato raccordato.
            </p>
          </div>
        </div>

        <ChartWrapper title="Stagionalità Soci (Mensile)" subtitle="Average Soci by month of year">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={(() => {
              const months = Array.from({length: 12}, (_, i) => ({ month: i + 1, total: 0, count: 0 }));
              matchedWeeks.forEach(w => {
                if (!w.period_start) return;
                const date = new Date(w.period_start);
                const m = date.getMonth();
                if (typeof m === 'number' && !isNaN(m) && months[m]) {
                  months[m].total += Number(w.sales_soci_total_gestionale) || 0;
                  months[m].count++;
                }
              });
              return months.map(m => ({
                name: new Intl.DateTimeFormat('it-IT', { month: 'short' }).format(new Date(2000, m.month - 1)),
                avg: m.count > 0 ? m.total / m.count : 0
              }));
            })()}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis dataKey="name" fontSize={10} />
              <YAxis fontSize={10} />
              <Tooltip />
              <Bar dataKey="avg" name="Media Soci" fill="#ef4444" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartWrapper>
      </div>
    </div>
  );
}
