import React from 'react';
import { ShieldAlert, CheckCircle, AlertTriangle, FileText, Info } from 'lucide-react';
import { WorkbookData } from '../../types';
import { cn } from '../../lib/utils';

interface Props {
  data: WorkbookData;
}

export default function DataQualityPage({ data }: Props) {
  const qaLogs = (data.qaLog || []).map(item => ({
    controllo: item.item,
    valore: item.value,
    note: item.note,
    stato: (item.item?.toLowerCase().includes('warning') || item.item?.toLowerCase().includes('excluded')) 
      ? 'WARNING' 
      : (['date_min', 'date_max', 'rows'].some(k => item.item?.toLowerCase().includes(k)) ? 'INFO' : 'INFO')
  }));

  const redOutliersCount = data.daily.filter(d => Number(d.call_red_ctc_gt_100_flag) === 1).length;

  const coverage = [
    { source: 'Google Ads', period: '2023-01-01 al 2026-04-20', status: 'OK' },
    { source: 'Gestionale Vendite', period: '2023-01-01 al 2026-03-23', status: 'MATCHED' },
    { source: 'Call Center', period: '2023-04-01 al 2026-02-28', status: 'INTEGRATED' },
    { source: 'Finance Mensile', period: '2023-01 al 2026-04', status: 'PARTIAL APR' },
  ];

  return (
    <div className="space-y-8 pb-12 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-display font-bold text-gray-900 tracking-tight">Data Quality & Coverage</h2>
          <p className="text-sm text-gray-500">Monitoraggio integrità e copertura del dataset (Fonte: qa_log)</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
          <div className="flex items-center gap-2 font-bold text-gray-900">
            <CheckCircle className="w-5 h-5 text-green-500" />
            Copertura Temporale Ufficiale
          </div>
          <div className="space-y-3">
            {coverage.map((c, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 border border-gray-100">
                <div className="space-y-0.5">
                  <p className="text-sm font-bold text-gray-900">{c.source}</p>
                  <p className="text-[10px] text-gray-500 uppercase tracking-wider">{c.period}</p>
                </div>
                <div className={cn(
                  "px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider",
                  c.status === 'OK' ? "bg-green-100 text-green-700" : "bg-blue-100 text-blue-700"
                )}>
                  {c.status}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col">
          <div className="p-4 border-b border-gray-50 bg-gray-50/50 flex items-center justify-between">
            <h3 className="font-bold text-gray-900 flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-500" />
              Validazione Automatica dal Workbook
            </h3>
          </div>
          <div className="overflow-y-auto max-h-[500px]">
            <table className="w-full text-left text-sm border-collapse">
              <thead className="sticky top-0 bg-white shadow-sm z-10">
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="px-6 py-4 font-bold text-gray-500 uppercase tracking-wider text-[10px]">Stato</th>
                  <th className="px-6 py-4 font-bold text-gray-500 uppercase tracking-wider text-[10px]">Controllo</th>
                  <th className="px-6 py-4 font-bold text-gray-500 uppercase tracking-wider text-[10px]">Valore</th>
                  <th className="px-6 py-4 font-bold text-gray-500 uppercase tracking-wider text-[10px]">Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {qaLogs.map((log, i) => (
                  <tr key={i} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-3">
                      <span className={cn(
                        "px-2 py-0.5 rounded text-[10px] font-bold uppercase",
                        log.stato === 'WARNING' ? "bg-amber-100 text-amber-700" : "bg-blue-100 text-blue-700"
                      )}>
                        {log.stato}
                      </span>
                    </td>
                    <td className="px-6 py-3 font-medium text-gray-900 text-xs">{log.controllo}</td>
                    <td className="px-6 py-3 text-gray-600 font-mono text-xs">{log.valore}</td>
                    <td className="px-6 py-3 text-gray-500 text-[10px] italic">{log.note || '-'}</td>
                  </tr>
                ))}
                {redOutliersCount > 0 && (
                  <tr className="bg-amber-50/30">
                    <td className="px-6 py-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-amber-100 text-amber-700">WARNING</span>
                    </td>
                    <td className="px-6 py-3 font-medium text-gray-900 text-xs">call_red_ctc_outliers</td>
                    <td className="px-6 py-3 text-gray-600 font-mono text-xs">{redOutliersCount} giorni</td>
                    <td className="px-6 py-3 text-gray-500 text-[10px] italic">RED &gt; 100% individuati e isolati</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
