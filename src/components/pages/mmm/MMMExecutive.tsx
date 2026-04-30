
import React, { useMemo } from 'react';
import { Target, TrendingUp, DollarSign, Users, Percent, ArrowRight } from 'lucide-react';
import { WorkbookData } from '../../../types';
import { 
  getTrainingCutoff, 
  buildMMMModelData, 
  calibrateParams, 
  computeSeasonality, 
  buildBudgetGrid,
  optimizeScenario,
  SimulationResult,
  MMMSceanrioType,
  getCurrentFingerprint,
  isCurrentLockedSnapshot,
  MMM_LOCKED_SOURCE,
  buildLockedScenarioRows,
  buildLockedCumulativeRows
} from '../../../lib/mmm-utils';
import { formatCurrency, formatNumber, formatPercent } from '../../../lib/utils';
import KPICard from '../../KPICard';

interface Props {
  data: WorkbookData;
}

export default function MMMExecutive({ data }: Props) {
  const cutoff = useMemo(() => getTrainingCutoff(data.monthly), [data.monthly]);
  const fp = useMemo(() => getCurrentFingerprint(data), [data]);
  const isLocked = useMemo(() => isCurrentLockedSnapshot(fp, cutoff), [fp, cutoff]);

  const modelData = useMemo(() => buildMMMModelData(data.weekly, cutoff), [data.weekly, cutoff]);
  const params = useMemo(() => calibrateParams(modelData), [modelData]);
  const seasonality = useMemo(() => computeSeasonality(data.monthly, cutoff), [data.monthly, cutoff]);

  const forecastMonths = MMM_LOCKED_SOURCE.forecastMonths;

  const scenarios = useMemo(() => {
    if (isLocked) {
      const scenarioRows = buildLockedScenarioRows(MMM_LOCKED_SOURCE);
      return buildLockedCumulativeRows(scenarioRows);
    }

    const types: {type: MMMSceanrioType, label: string}[] = [
      { type: "MAX_MARGIN", label: "A - Massimo Margine" },
      { type: "BREAKEVEN", label: "B - Break-even" },
      { type: "MINUS_10K", label: "C - -10k/mese" }
    ];

    return types.map(t => {
      const results: (SimulationResult | null)[] = forecastMonths.map(m => {
        const grid = buildBudgetGrid(m, params, seasonality);
        return optimizeScenario(grid, t.type);
      });

      const validResults = results.filter((r): r is SimulationResult => r !== null);
      const totalBudget = validResults.reduce((s, r) => s + r.budget_totale, 0);
      const totalSoci = validResults.reduce((s, r) => s + r.soci_totali, 0);
      const totalBudgetDigital = validResults.reduce((s, r) => s + r.budget_digital, 0);
      const totalBudgetCTC = validResults.reduce((s, r) => s + r.budget_ctc, 0);

      return {
        scenario: t.label,
        budget_totale: totalBudget,
        soci_totali: totalSoci,
        margine_totale: validResults.reduce((s, r) => s + r.margine, 0),
        cac_totale: totalSoci ? totalBudget / totalSoci : null,
        quota_digital: totalBudget ? totalBudgetDigital / totalBudget : null,
        quota_ctc: totalBudget ? totalBudgetCTC / totalBudget : null
      };
    });
  }, [params, seasonality, isLocked]);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-display font-bold text-gray-900 tracking-tight">MMM Executive Summary</h2>
          <p className="text-sm text-gray-500">Sintesi scenari previsionali Mar-Dic 2026 (Aggregati)</p>
        </div>
        {isLocked && (
          <div className="flex items-center gap-2 px-3 py-1 bg-blue-50 text-blue-700 rounded-lg text-xs font-bold border border-blue-100">
            <Target className="w-4 h-4" />
            LOCKED APPROVED SCENARIOS
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {scenarios.map((s: any, idx) => (
          <div key={idx} className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
            <div className="p-6 border-b border-gray-100 bg-gray-50/50">
              <h3 className="text-lg font-bold text-gray-900">{s.scenario}</h3>
              <p className="text-xs text-gray-500 mt-1">Obiettivo ottimizzazione Mar-Dic</p>
            </div>
            <div className="p-6 space-y-6 flex-1">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Budget Totale</p>
                  <p className="text-lg font-bold text-gray-900">{formatCurrency(s.budget_totale)}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Totale Soci</p>
                  <p className="text-lg font-bold text-gray-900">{formatNumber(s.soci_totali)}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Margine Totale</p>
                  <p className={`text-lg font-bold ${s.margine_totale >= 0 ? 'text-green-600' : 'text-rose-600'}`}>
                    {formatCurrency(s.margine_totale)}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">CAC Medio</p>
                  <p className="text-lg font-bold text-gray-900">{formatCurrency(s.cac_totale || 0)}</p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-500 font-medium">Digital vs CTC Mix</span>
                  <span className="text-gray-900 font-bold">{formatPercent(s.quota_digital)} / {formatPercent(s.quota_ctc)}</span>
                </div>
                <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden flex">
                  <div className="h-full bg-blue-500" style={{ width: `${(s.quota_digital || 0) * 100}%` }} />
                  <div className="h-full bg-amber-500" style={{ width: `${(s.quota_ctc || 0) * 100}%` }} />
                </div>
              </div>
            </div>
            <div className="p-4 bg-gray-50 border-t border-gray-100 mt-auto">
              <button className="w-full py-2 bg-white border border-gray-200 rounded-lg text-xs font-bold text-gray-600 hover:bg-gray-50 transition-colors flex items-center justify-center gap-2">
                Esamina Dettaglio Mensile
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-amber-50 border border-amber-100 rounded-2xl p-6 flex gap-4">
        <div className="p-3 bg-amber-100 rounded-xl h-fit">
          <TrendingUp className="w-6 h-6 text-amber-600" />
        </div>
        <div className="space-y-1">
          <h4 className="text-amber-900 font-bold">Nota Modellistica</h4>
          <p className="text-sm text-amber-700 leading-relaxed">
            Questi scenari sono generati applicando curve di satuarazione negative esponenziali differenziate per flusso (Digital vs CTC). 
            Il payout utilizzato per il calcolo del margine è fissato a <strong>{formatCurrency(55)}</strong>. 
            Il training include dati consolidati fino a <strong>{cutoff}</strong>.
          </p>
        </div>
      </div>
    </div>
  );
}
