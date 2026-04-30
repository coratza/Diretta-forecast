
import React, { useMemo } from 'react';
import { Calendar, RefreshCw, CheckCircle2, AlertCircle, Info, Database } from 'lucide-react';
import { WorkbookData } from '../../../types';
import { 
  getTrainingCutoff, 
  num,
  getCurrentFingerprint,
  isCurrentLockedSnapshot
} from '../../../lib/mmm-utils';

interface Props {
  data: WorkbookData;
}

export default function MMMRefreshStatus({ data }: Props) {
  const cutoff = useMemo(() => getTrainingCutoff(data.monthly), [data.monthly]);
  const fp = useMemo(() => getCurrentFingerprint(data), [data]);
  const isLocked = useMemo(() => isCurrentLockedSnapshot(fp, cutoff), [fp, cutoff]);

  const stats = useMemo(() => {
    const trainingMonths = data.monthly.filter(m => m.month_key <= cutoff && Number(m.period_partial_finance_flag || 0) === 0);
    const partialMonths = data.monthly.filter(m => Number(m.period_partial_finance_flag || 0) === 1);
    const futureMonths = data.monthly.filter(m => m.month_key > cutoff && Number(m.period_partial_finance_flag || 0) === 0);
    
    return {
      trainingCount: trainingMonths.length,
      partialCount: partialMonths.length,
      futureCount: futureMonths.length,
      lastFinanceMonth: trainingMonths.length > 0 ? trainingMonths[trainingMonths.length - 1].month_key : 'n.d.',
      hasMarch: data.monthly.some(m => m.month_key === '2026-03'),
      hasApril: data.monthly.some(m => m.month_key === '2026-04'),
    };
  }, [data.monthly, cutoff]);

  const timeline = useMemo(() => {
    const allMonths = [...data.monthly].sort((a, b) => a.month_key.localeCompare(b.month_key));
    return allMonths.map(m => {
      let status = "training";
      if (m.month_key > cutoff) {
        status = Number(m.period_partial_finance_flag || 0) === 1 ? "partial" : "forecast";
      }
      return { month: m.month_key, status };
    });
  }, [data.monthly, cutoff]);

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h2 className="text-2xl font-display font-bold text-gray-900 tracking-tight">MMM Refresh & Data Status</h2>
        <p className="text-sm text-gray-500">Monitoraggio del ciclo di vita del modello e copertura dati</p>
      </div>

      <div className="bg-blue-600 rounded-2xl p-6 text-white shadow-lg overflow-hidden relative">
        <div className="relative z-10 space-y-4">
          <div className="flex items-center gap-3">
            <RefreshCw className={`w-6 h-6 ${isLocked ? '' : 'animate-spin'}`} />
            <div>
              <h3 className="text-xl font-bold">MMM Engine Mode: {isLocked ? "LOCKED APPROVED" : "DYNAMIC"}</h3>
              <p className="text-blue-100 text-sm opacity-90">
                {isLocked 
                  ? "I risultati MMM sono frozen sui valori approvati per questo snapshot; il ricalcolo dinamico si attiverà solo con nuovi mesi completi."
                  : "Il modello sta ricalcolando i parametri alfa e k in tempo reale basandosi sull'ultimo fingerprint dati."
                }
              </p>
            </div>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-blue-500/50">
            <div>
              <p className="text-[10px] font-bold text-blue-200 uppercase mb-1">Media Max Date</p>
              <p className="font-bold">{fp.mediaMaxDate || 'n.d.'}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-blue-200 uppercase mb-1">Sales Max Date</p>
              <p className="font-bold">{fp.salesMaxDate || 'n.d.'}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-blue-200 uppercase mb-1">Call Max Date</p>
              <p className="font-bold">{fp.callMaxDate || 'n.d.'}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-blue-200 uppercase mb-1">Finance Max Month</p>
              <p className="font-bold">{fp.financeMaxMonth || 'n.d.'}</p>
            </div>
          </div>
        </div>
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <RefreshCw className="w-32 h-32" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-gray-200">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-blue-50 rounded-lg">
              <Calendar className="w-5 h-5 text-blue-600" />
            </div>
            <h3 className="font-bold">Ciclo di Training</h3>
          </div>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500">Cutoff Corrente</span>
              <span className="text-sm font-bold text-gray-900">{cutoff}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500">Mesi in Training</span>
              <span className="text-sm font-bold text-gray-900">{stats.trainingCount}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500">Ultimo Finance</span>
              <span className="text-sm font-bold text-blue-600">{stats.lastFinanceMonth}</span>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-200">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-emerald-50 rounded-lg">
              <Database className="w-5 h-5 text-emerald-600" />
            </div>
            <h3 className="font-bold">Integrità Dataset</h3>
          </div>
          <div className="space-y-4">
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-500">Marzo 2026 (Holdout)</span>
              {stats.hasMarch ? (
                <span className="flex items-center gap-1 text-emerald-600 font-bold">
                  <CheckCircle2 className="w-4 h-4" /> Presente
                </span>
              ) : (
                <span className="flex items-center gap-1 text-rose-500 font-bold">
                  <AlertCircle className="w-4 h-4" /> Mancante
                </span>
              )}
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-500">Aprile 2026 (Nowcast)</span>
              {stats.hasApril ? (
                <span className="flex items-center gap-1 text-emerald-600 font-bold">
                  <CheckCircle2 className="w-4 h-4" /> Presente
                </span>
              ) : (
                <span className="flex items-center gap-1 text-rose-500 font-bold">
                  <AlertCircle className="w-4 h-4" /> Mancante
                </span>
              )}
            </div>
            <div className="pt-2 border-t border-gray-50">
              <p className="text-[10px] text-gray-400 italic leading-tight">
                Il modello si aggiornerà automaticamente non appena verranno rilevati nuovi mesi con il flag 'period_partial_finance_flag' = 0.
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-200">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-amber-50 rounded-lg">
              <RefreshCw className="w-5 h-5 text-amber-600" />
            </div>
            <h3 className="font-bold">Schedulazione Refresh</h3>
          </div>
          <div className="space-y-3">
            <div className="p-3 bg-gray-50 rounded-lg flex items-center justify-between">
              <span className="text-xs font-medium text-gray-600">Auto-update</span>
              <span className="text-xs font-bold text-gray-900 bg-white px-2 py-0.5 rounded border border-gray-200">ATTIVO</span>
            </div>
            <p className="text-xs text-gray-500 leading-relaxed">
              Il ricalcolo dei parametri $\alpha$ e $k$ avviene on-the-fly al caricamento dei dati, garantendo che le curve di risposta siano sempre basate sulle ultime 16 settimane consolidate.
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
        <div className="p-6 border-b border-gray-100 flex items-center gap-2">
          <Info className="w-4 h-4 text-gray-400" />
          <h3 className="font-bold text-gray-900">Training Timeline</h3>
        </div>
        <div className="p-6">
          <div className="flex flex-wrap gap-2">
            {timeline.map(t => (
              <div 
                key={t.month}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                  t.status === 'training' 
                  ? 'bg-blue-50 text-blue-700 border-blue-100'
                  : t.status === 'partial'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                  : 'bg-gray-50 text-gray-400 border-gray-100'
                }`}
              >
                {t.month}
                <div className="text-[8px] opacity-60 uppercase mt-0.5">{t.status}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
