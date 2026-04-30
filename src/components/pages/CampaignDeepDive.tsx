import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import { WorkbookData } from '../../types';
import { calculateWeightedIS, sum } from '../../lib/data-utils';
import { formatCurrency, formatNumber, formatPercent, cn } from '../../lib/utils';
import ChartWrapper from '../ChartWrapper';

interface Props {
  data: WorkbookData;
}

export default function CampaignDeepDive({ data }: Props) {
  const campaigns = data.campaigns || [];
  
  const campaignAggr = useMemo(() => {
    const map = new Map();
    campaigns.forEach(c => {
      const name = c.campaign;
      if (!map.has(name)) {
        map.set(name, { 
          name, 
          spend: 0, 
          clicks: 0, 
          impressions: 0, 
          conversions: 0,
          intent: c.intent,
          flow: c.flow,
          rows: []
        });
      }
      const item = map.get(name);
      item.spend += (Number(c.spend) || 0);
      item.clicks += (Number(c.clicks) || 0);
      item.impressions += (Number(c.impressions) || 0);
      item.conversions += (Number(c.google_ads_conversions) || 0);
      item.rows.push(c);
    });

    return Array.from(map.values())
      .map(item => ({
        ...item,
        cpc: item.clicks > 0 ? item.spend / item.clicks : 0,
        ctr: item.impressions > 0 ? item.clicks / item.impressions : 0,
        weightedIS: calculateWeightedIS(item.rows, 'impressions', 'search_impression_share_row')
      }))
      .sort((a, b) => b.spend - a.spend);
  }, [campaigns]);

  const top10Spend = campaignAggr.slice(0, 10);
  
  const matchTypeAggr = useMemo(() => {
    const map = new Map();
    campaigns.forEach(c => {
      const type = c.match_type || 'Altro';
      if (!map.has(type)) {
        map.set(type, { name: type, rows: [], spend: 0 });
      }
      const item = map.get(type);
      item.spend += (Number(c.spend) || 0);
      item.rows.push(c);
    });

    return Array.from(map.values()).map(item => ({
      name: item.name,
      spend: item.spend,
      weightedIS: calculateWeightedIS(item.rows, 'impressions', 'search_impression_share_row')
    })).sort((a, b) => b.spend - a.spend);
  }, [campaigns]);

  return (
    <div className="space-y-8 pb-12 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-display font-bold text-gray-900 tracking-tight">Campaign Deep Dive</h2>
          <p className="text-sm text-gray-500 italic">Google Ads campaigns analysis (Diagnostiche Search)</p>
        </div>
      </div>

      <div className="p-4 bg-amber-50 border border-amber-100 rounded-xl flex items-center gap-3 text-amber-900 text-xs font-semibold">
        Le conversioni di questa pagina sono diagnostiche (Google Ads). Non corrispondono alle vendite finali gestionali.
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <ChartWrapper title="Top 10 Campagne per Investimento" subtitle="Granularità: Daily Source">
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={top10Spend} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E5E7EB" />
              <XAxis type="number" fontSize={10} tickFormatter={formatCurrency} />
              <YAxis dataKey="name" type="category" width={150} fontSize={9} />
              <Tooltip formatter={(value: number) => formatCurrency(value)} />
              <Bar dataKey="spend" name="Spend (€)" fill="#3b82f6" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartWrapper>

        <ChartWrapper title="Impression Share Ponderata per Match Type" subtitle="Filtro Search Only applicato nel calcolo">
          <ResponsiveContainer width="100%" height={400}>
             <BarChart data={matchTypeAggr} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E5E7EB" />
              <XAxis type="number" domain={[0, 1]} fontSize={10} tickFormatter={formatPercent} />
              <YAxis dataKey="name" type="category" fontSize={10} />
              <Tooltip formatter={(value: number) => formatPercent(value)} />
              <Bar dataKey="weightedIS" name="Weighted IS (%)" fill="#6366f1" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartWrapper>

        <div className="lg:col-span-2 overflow-x-auto bg-white rounded-2xl border border-gray-100 shadow-sm">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-6 py-4 font-bold text-gray-900 uppercase text-[10px]">Campagna</th>
                <th className="px-4 py-4 font-bold text-gray-900 uppercase text-[10px]">Flow</th>
                <th className="px-4 py-4 font-bold text-gray-900 uppercase text-[10px] text-right">Spend</th>
                <th className="px-4 py-4 font-bold text-gray-900 uppercase text-[10px] text-right">Click</th>
                <th className="px-4 py-4 font-bold text-gray-900 uppercase text-[10px] text-right">CPC</th>
                <th className="px-4 py-4 font-bold text-gray-900 uppercase text-[10px] text-right">CTR</th>
                <th className="px-4 py-4 font-bold text-gray-900 uppercase text-[10px] text-right">IS weighted</th>
                <th className="px-4 py-4 font-bold text-gray-900 uppercase text-[10px] text-right">Conv. Diag.</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {campaignAggr.slice(0, 30).map((c, i) => (
                <tr key={i} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-3 font-medium text-gray-900 max-w-sm truncate text-xs">{c.name}</td>
                  <td className="px-4 py-3 text-xs">
                    <span className={cn(
                      "px-2 py-0.5 rounded-full text-[10px] font-bold uppercase",
                      c.flow === 'Digital' ? "bg-blue-100 text-blue-700" : "bg-indigo-100 text-indigo-700"
                    )}>
                      {c.flow}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs">{formatCurrency(c.spend)}</td>
                  <td className="px-4 py-3 text-right font-mono text-xs">{formatNumber(c.clicks)}</td>
                  <td className="px-4 py-3 text-right font-mono text-xs">{formatCurrency(c.cpc)}</td>
                  <td className="px-4 py-3 text-right font-mono text-xs">{formatPercent(c.ctr)}</td>
                  <td className="px-4 py-3 text-right font-mono text-xs">{formatPercent(c.weightedIS)}</td>
                  <td className="px-4 py-3 text-right font-mono text-xs">{formatNumber(c.conversions)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
