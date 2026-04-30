import React, { useMemo } from 'react';
import { ShoppingCart, LayoutGrid, Layers, GitBranch } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { WorkbookData } from '../../types';
import { sum } from '../../lib/data-utils';
import { formatNumber } from '../../lib/utils';
import ChartWrapper from '../ChartWrapper';

interface Props {
  data: WorkbookData;
}

const COLORS = ['#3b82f6', '#10b981', '#6366f1', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6'];

export default function SalesProductAnalysis({ data }: Props) {
  // Matched period for sales analysis
  const salesData = (data.daily || []).filter(s => s.coverage_sales_gestionale === 1);

  const productData = [
    { name: 'Acquisti', value: sum(salesData, 'sales_soci_product_acquisti') },
    { name: 'Legal', value: sum(salesData, 'sales_soci_product_legal') },
    { name: 'Superior', value: sum(salesData, 'sales_soci_product_superior') },
    { name: 'Non Classificato', value: sum(salesData, 'sales_soci_product_non_classificato') },
  ].sort((a, b) => b.value - a.value);

  const channelData = [
    { name: 'SEA', value: sum(salesData, 'sales_soci_channel_sea') },
    { name: 'PMC', value: sum(salesData, 'sales_soci_channel_pmc') },
    { name: 'Organico', value: sum(salesData, 'sales_soci_channel_organico') },
    { name: 'GOMX', value: sum(salesData, 'sales_soci_channel_gomx') },
    { name: 'Bing', value: sum(salesData, 'sales_soci_channel_bing') },
    { name: 'Discovery', value: sum(salesData, 'sales_soci_channel_discovery') },
    { name: 'YouTube', value: sum(salesData, 'sales_soci_channel_yout') },
    { name: 'WIN', value: sum(salesData, 'sales_soci_channel_win') },
    { name: 'ACRDP', value: sum(salesData, 'sales_soci_channel_acrdp') },
    { name: 'CRITP', value: sum(salesData, 'sales_soci_channel_critp') },
    { name: 'Non Classificato', value: sum(salesData, 'sales_soci_channel_non_classificato') },
  ].sort((a, b) => b.value - a.value).filter(d => d.value > 0);

  const pmcSubflow = useMemo(() => {
    const detail = data.salesDetail || [];
    const rows = detail.filter(d => (d.channel_mapped || '').toLowerCase() === 'pmc');
    
    return [
      { name: 'PMC - Cart Rec', value: rows.filter(r => (r.pmc_subflow || '').includes('Cart Rec')).reduce((s, r) => s + (Number(r.soci) || 0), 0) },
      { name: 'PMC - CTC', value: rows.filter(r => (r.pmc_subflow || '').includes('CTC')).reduce((s, r) => s + (Number(r.soci) || 0), 0) },
      { name: 'PMC - Non classificato', value: rows.filter(r => (r.pmc_subflow || '').includes('Non classificato')).reduce((s, r) => s + (Number(r.soci) || 0), 0) },
    ].sort((a, b) => b.value - a.value);
  }, [data.salesDetail]);

  return (
    <div className="space-y-8 pb-12">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-display font-bold text-gray-900 tracking-tight">Sales Mapping & Product</h2>
          <p className="text-sm text-gray-500">Analisi granulare del gestionale vendite (Periodo Matched)</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <ChartWrapper title="Scomposizione Per Prodotto" subtitle="Volume Soci per tipologia di acquisto">
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={productData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E5E7EB" />
              <XAxis type="number" fontSize={10} />
              <YAxis dataKey="name" type="category" fontSize={10} width={100} />
              <Tooltip formatter={(val: any) => formatNumber(val)} />
              <Bar dataKey="value" name="Soci" fill="#3b82f6" radius={[0, 4, 4, 0]}>
                {productData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartWrapper>

        <ChartWrapper title="Canali Gestionale (Mapped)" subtitle="Origine della vendita raccordata">
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={channelData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E5E7EB" />
              <XAxis type="number" fontSize={10} />
              <YAxis dataKey="name" type="category" fontSize={10} width={100} />
              <Tooltip formatter={(val: any) => formatNumber(val)} />
              <Bar dataKey="value" name="Soci" fill="#10b981" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartWrapper>

        <ChartWrapper title="Sub-Flow PMC Details" subtitle="Dettaglio flussi Cart Recovery vs CTC">
          <div className="flex items-center gap-8">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={pmcSubflow}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="name" fontSize={10} />
                <YAxis fontSize={10} />
                <Tooltip formatter={(val: any) => formatNumber(val)} />
                <Bar dataKey="value" name="Soci" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartWrapper>

        <div className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm flex flex-col justify-center">
          <div className="flex items-center gap-3 mb-6">
            <Layers className="w-6 h-6 text-brand-primary" />
            <h3 className="text-lg font-bold">Logica di Raccordo</h3>
          </div>
          <ul className="space-y-4 text-sm text-gray-600">
            <li className="flex gap-3">
              <span className="font-bold text-brand-primary">01.</span>
              <span><strong>Cart Recovery:</strong> Viene mappato sotto PMC nel gestionale, ma economicamente attribuito al Digital.</span>
            </li>
            <li className="flex gap-3">
              <span className="font-bold text-brand-primary">02.</span>
              <span><strong>SEA:</strong> Include traffico diretto da Google Ads Search non brand.</span>
            </li>
            <li className="flex gap-3">
              <span className="font-bold text-brand-primary">03.</span>
              <span><strong>STND:</strong> Rappresenta vendite non chiaramente assegnabili a sorgenti tracciate.</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
