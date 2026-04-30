import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { WorkbookData } from '../../types';
import { formatCurrency, formatPercent } from '../../lib/utils';
import ChartWrapper from '../ChartWrapper';

interface Props {
  data: WorkbookData;
}

export default function TrendTemporale({ data }: Props) {
  // Weekly master is usually the best for trends
  const trendData = (data.weekly || []).map(w => {
    const isMatched = Number(w.period_complete_sales_flag || 0) === 1;
    const soci = Number(w.sales_soci_total_gestionale) || 0;
    const spend = Number(w.media_spend_total) || 0;
    return {
      ...w,
      cac_matched: (isMatched && soci > 0) ? spend / soci : null,
      soci_matched: isMatched ? soci : null,
      isMatched
    };
  });

  return (
    <div className="space-y-8 pb-12 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-display font-bold text-gray-900 tracking-tight">Trend Temporale</h2>
          <p className="text-sm text-gray-500">Analisi settimanale delle performance (Periodi Matched Media + Sales)</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <ChartWrapper title="Trend CAC Matched" subtitle="Calcolato solo su settimane con copertura completa vendite">
          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis dataKey="period_start" fontSize={10} />
              <YAxis fontSize={10} tickFormatter={formatCurrency} />
              <Tooltip formatter={(val: any) => formatCurrency(val)} />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="cac_matched" 
                name="CAC Matched" 
                stroke="#ef4444" 
                strokeWidth={3} 
                dot={{ r: 4 }} 
                activeDot={{ r: 6 }}
                connectNulls={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartWrapper>

        <ChartWrapper title="Volume Soci Matched" subtitle="Settimane complete gestionale">
          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis dataKey="period_start" fontSize={10} />
              <YAxis fontSize={10} />
              <Tooltip />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="soci_matched" 
                name="Soci Matched" 
                stroke="#10b981" 
                strokeWidth={3} 
                dot={{ r: 4 }}
                connectNulls={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartWrapper>

        <ChartWrapper title="Efficienza Piattaforma: CPC vs CTR" subtitle="Dati Media Pura (All Available)">
          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={data.weekly}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis dataKey="period_start" fontSize={10} />
              <YAxis yAxisId="left" fontSize={10} tickFormatter={formatCurrency} />
              <YAxis yAxisId="right" orientation="right" fontSize={10} tickFormatter={formatPercent} />
              <Tooltip />
              <Legend />
              <Line yAxisId="left" type="monotone" dataKey="media_cpc_total" name="CPC (€)" stroke="#3b82f6" strokeWidth={2} dot={false} />
              <Line yAxisId="right" type="monotone" dataKey="media_ctr_total" name="CTR (%)" stroke="#ec4899" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartWrapper>

        <ChartWrapper title="Spend per Canale Media" subtitle="Dati Media Pura">
          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={data.weekly}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis dataKey="period_start" fontSize={10} />
              <YAxis fontSize={10} />
              <Tooltip formatter={(val: any) => formatCurrency(val)} />
              <Legend />
              <Line type="monotone" dataKey="media_spend_digital" name="Digital Spend" stroke="#3b82f6" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="media_spend_ctc" name="CTC Spend" stroke="#6366f1" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartWrapper>
      </div>

      <div className="p-4 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-500 italic">
        Nota: I trend mostrano "null" (interruzioni di linea) dove la copertura del gestionale non è del 100%, 
        prevenendo spike fittizi di CAC o drop di soci dovuti a dati incompleti.
      </div>
    </div>
  );
}
