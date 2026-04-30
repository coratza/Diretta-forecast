
import React, { useState, useMemo } from 'react';
import { Settings2, Play, Users, DollarSign, Target, Calculator } from 'lucide-react';
import { WorkbookData } from '../../../types';
import { 
  getTrainingCutoff, 
  buildMMMModelData, 
  calibrateParams, 
  computeSeasonality, 
  simulateMonth,
  buildBudgetGrid,
  DEFAULT_PAYOUT,
  SimulationResult,
  getCurrentFingerprint,
  isCurrentLockedSnapshot,
  MMM_LOCKED_SOURCE,
  piecewiseResponse
} from '../../../lib/mmm-utils';
import { formatCurrency, formatNumber, formatPercent } from '../../../lib/utils';
import ChartWrapper from '../../ChartWrapper';
import KPICard from '../../KPICard';

interface Props {
  data: WorkbookData;
}

export default function MMMSimulator({ data }: Props) {
  const cutoff = useMemo(() => getTrainingCutoff(data.monthly), [data.monthly]);
  const fp = useMemo(() => getCurrentFingerprint(data), [data]);
  const isLocked = useMemo(() => isCurrentLockedSnapshot(fp, cutoff), [fp, cutoff]);

  const modelData = useMemo(() => buildMMMModelData(data.weekly, cutoff), [data.weekly, cutoff]);
  const params = useMemo(() => calibrateParams(modelData), [modelData]);
  const seasonality = useMemo(() => computeSeasonality(data.monthly, cutoff), [data.monthly, cutoff]);

  const [selectedMonth, setSelectedMonth] = useState("2026-05");
  const [payout, setPayout] = useState(DEFAULT_PAYOUT);
  const [mode, setMode] = useState<"BUDGET" | "SOCI" | "MARGIN">("BUDGET");
  
  const [budgetDigital, setBudgetDigital] = useState(20000);
  const [budgetCTC, setBudgetCTC] = useState(15000);
  const [targetSoci, setTargetSoci] = useState(600);
  const [targetMargin, setTargetMargin] = useState(5000);

  const forecastMonths = MMM_LOCKED_SOURCE.forecastMonths;

  const result: SimulationResult | null = useMemo(() => {
    if (isLocked) {
      const anchors = MMM_LOCKED_SOURCE.anchors[selectedMonth];
      
      const simulateLocked = (bd: number, bc: number) => {
        const sd = piecewiseResponse(bd, anchors.digital);
        const sc = piecewiseResponse(bc, anchors.ctc);
        const st = sd + sc;
        const bt = bd + bc;
        const f = st * payout;
        const m = f - bt;
        
        // MCAC calculation for locked mode: use a small step
        const step = 100;
        const sdPlus = piecewiseResponse(bd + step, anchors.digital);
        const scPlus = piecewiseResponse(bc + step, anchors.ctc);
        
        const mcacD = (sdPlus - sd) > 0 ? step / (sdPlus - sd) : 1000;
        const mcacC = (scPlus - sc) > 0 ? step / (scPlus - sc) : 1000;
        const mcacT = Math.min(mcacD, mcacC);

        return {
          month_key: selectedMonth,
          budget_digital: bd,
          budget_ctc: bc,
          budget_totale: bt,
          quota_digital: bt ? bd / bt : null,
          quota_ctc: bt ? bc / bt : null,
          soci_digital: sd,
          soci_ctc: sc,
          soci_totali: st,
          payout,
          fatturato: f,
          margine: m,
          cac_digital: sd ? bd / sd : null,
          cac_ctc: sc ? bc / sc : null,
          cac_totale: st ? bt / st : null,
          marginal_cac_digital: mcacD,
          marginal_cac_ctc: mcacC,
          marginal_cac_totale: mcacT,
          marginal_roi: (payout / mcacT) - 1,
          saturation_digital: mcacD <= 45 ? "bassa" : mcacD <= 60 ? "media" : "alta",
          saturation_ctc: mcacC <= 45 ? "bassa" : mcacC <= 60 ? "media" : mcacC <= 80 ? "medio-alta" : mcacC <= 95 ? "alta" : "molto alta"
        } as SimulationResult;
      };

      if (mode === "BUDGET") {
        return simulateLocked(budgetDigital, budgetCTC);
      } else if (mode === "SOCI") {
        // Simple grid search for target soci
        let best: SimulationResult | null = null;
        let minDiff = Infinity;
        for (let bd = 0; bd <= 80000; bd += 500) {
          for (let bc = 0; bc <= 40000; bc += 500) {
            const res = simulateLocked(bd, bc);
            const diff = Math.abs(res.soci_totali - targetSoci);
            if (diff < minDiff) { minDiff = diff; best = res; }
          }
        }
        return best;
      } else {
        // Simple grid search for target margin
        let best: SimulationResult | null = null;
        let minDiff = Infinity;
        for (let bd = 0; bd <= 80000; bd += 500) {
          for (let bc = 0; bc <= 40000; bc += 500) {
            const res = simulateLocked(bd, bc);
            const diff = Math.abs(res.margine - targetMargin);
            if (diff < minDiff) { minDiff = diff; best = res; }
          }
        }
        return best;
      }
    }

    if (mode === "BUDGET") {
      return simulateMonth(selectedMonth, budgetDigital, budgetCTC, params, seasonality, payout);
    } else {
      const grid = buildBudgetGrid(selectedMonth, params, seasonality, payout);
      if (mode === "SOCI") {
        let best: SimulationResult | null = null;
        grid.forEach(row => {
          const d = Math.abs(row.soci_totali - targetSoci);
          if (!best || d < Math.abs(best.soci_totali - targetSoci)) best = row;
        });
        return best;
      } else {
        let best: SimulationResult | null = null;
        grid.forEach(row => {
          const d = Math.abs(row.margine - targetMargin);
          if (!best || d < Math.abs(best.margine - targetMargin)) best = row;
        });
        return best;
      }
    }
  }, [selectedMonth, budgetDigital, budgetCTC, targetSoci, targetMargin, mode, params, seasonality, payout, isLocked]);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-display font-bold text-gray-900 tracking-tight">MMM Scenario Simulator</h2>
          <p className="text-sm text-gray-500">Esplora diverse combinazioni di investimento e obiettivi</p>
        </div>
        {isLocked && (
          <div className="flex items-center gap-2 px-3 py-1 bg-amber-50 text-amber-700 rounded-lg text-[10px] font-bold border border-amber-100">
            <Calculator className="w-3.5 h-3.5" />
            SIMULAZIONE INTERPOLATA SUGLI ANCHOR APPROVATI
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Controls */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-6">
            <div className="flex items-center gap-2 text-gray-900 mb-2">
              <Settings2 className="w-5 h-5 text-blue-600" />
              <h3 className="font-bold">Input Simulatore</h3>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-400 uppercase">Mese Simulazione</label>
                <select 
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm"
                >
                  {forecastMonths.map(m => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-400 uppercase">Payout (€ / Socio)</label>
                <input 
                  type="number"
                  value={payout}
                  onChange={(e) => setPayout(Number(e.target.value))}
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm"
                />
              </div>

              <div className="pt-2">
                <label className="text-xs font-bold text-gray-400 uppercase block mb-3">Modalità</label>
                <div className="grid grid-cols-3 gap-2">
                  {(["BUDGET", "SOCI", "MARGIN"] as const).map(m => (
                    <button
                      key={m}
                      onClick={() => setMode(m)}
                      className={`py-2 text-[10px] font-bold rounded-lg border transition-all ${
                        mode === m 
                        ? 'bg-blue-600 border-blue-600 text-white shadow-sm' 
                        : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-50'
                      }`}
                    >
                      {m === "BUDGET" ? "Budget" : m === "SOCI" ? "Target Soci" : "Target Margine"}
                    </button>
                  ))}
                </div>
              </div>

              {mode === "BUDGET" && (
                <div className="space-y-4 pt-4 border-t border-gray-100">
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-gray-600">Budget Digital</span>
                      <span className="font-bold text-blue-600">{formatCurrency(budgetDigital)}</span>
                    </div>
                    <input 
                      type="range" min="0" max="70000" step="1000"
                      value={budgetDigital}
                      onChange={(e) => setBudgetDigital(Number(e.target.value))}
                      className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                    />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-gray-600">Budget CTC</span>
                      <span className="font-bold text-amber-600">{formatCurrency(budgetCTC)}</span>
                    </div>
                    <input 
                      type="range" min="0" max="70000" step="1000"
                      value={budgetCTC}
                      onChange={(e) => setBudgetCTC(Number(e.target.value))}
                      className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-amber-600"
                    />
                  </div>
                </div>
              )}

              {mode === "SOCI" && (
                <div className="space-y-2 pt-4 border-t border-gray-100">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-gray-600">Target Soci</span>
                    <span className="font-bold text-green-600">{formatNumber(targetSoci)}</span>
                  </div>
                  <input 
                    type="range" min="100" max="1500" step="50"
                    value={targetSoci}
                    onChange={(e) => setTargetSoci(Number(e.target.value))}
                    className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-green-600"
                  />
                </div>
              )}

              {mode === "MARGIN" && (
                <div className="space-y-2 pt-4 border-t border-gray-100">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-gray-600">Target Margine (€)</span>
                    <span className={`font-bold ${targetMargin >= 0 ? 'text-green-600' : 'text-rose-600'}`}>
                      {formatCurrency(targetMargin)}
                    </span>
                  </div>
                  <input 
                    type="range" min="-30000" max="30000" step="1000"
                    value={targetMargin}
                    onChange={(e) => setTargetMargin(Number(e.target.value))}
                    className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="lg:col-span-2 space-y-8">
          {result ? (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <KPICard title="Soci Totali" value={formatNumber(result.soci_totali)} icon={Users} subtitle="Dato previsionale" />
                <KPICard 
                  title="Margine Stimato" 
                  value={formatCurrency(result.margine)} 
                  icon={DollarSign} 
                  trendColor={result.margine >= 0 ? 'text-green-500' : 'text-rose-500'} 
                />
                <KPICard title="CAC Totale" value={formatCurrency(result.cac_totale || 0)} icon={Target} />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-2xl border border-gray-200">
                  <h4 className="text-sm font-bold text-gray-900 mb-6 flex items-center gap-2">
                    <Calculator className="w-4 h-4 text-blue-500" />
                    Allocazione Budget Suggerita
                  </h4>
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-gray-500">Digital</span>
                        <span className="font-bold">{formatCurrency(result.budget_digital)} ({formatPercent(result.quota_digital || 0)})</span>
                      </div>
                      <div className="w-full h-1.5 bg-blue-100 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-600" style={{ width: `${(result.quota_digital || 0) * 100}%` }} />
                      </div>
                      <div className="flex justify-between text-[10px] text-gray-400">
                        <span>Soci: {formatNumber(result.soci_digital)}</span>
                        <span>CAC: {formatCurrency(result.cac_digital || 0)}</span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-gray-500">CTC (Click-to-Call)</span>
                        <span className="font-bold">{formatCurrency(result.budget_ctc)} ({formatPercent(result.quota_ctc || 0)})</span>
                      </div>
                      <div className="w-full h-1.5 bg-amber-100 rounded-full overflow-hidden">
                        <div className="h-full bg-amber-600" style={{ width: `${(result.quota_ctc || 0) * 100}%` }} />
                      </div>
                      <div className="flex justify-between text-[10px] text-gray-400">
                        <span>Soci: {formatNumber(result.soci_ctc)}</span>
                        <span>CAC: {formatCurrency(result.cac_ctc || 0)}</span>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-gray-100 flex justify-between items-center">
                      <span className="text-xs font-bold text-gray-900">Budget Totale</span>
                      <span className="text-lg font-display font-black text-blue-600">{formatCurrency(result.budget_totale)}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-gray-200">
                  <h4 className="text-sm font-bold text-gray-900 mb-6 flex items-center gap-2">
                    <Play className="w-4 h-4 text-emerald-500" />
                    Analisi Marginale & Saturazione
                  </h4>
                  <div className="space-y-4">
                    <div className="p-4 bg-gray-50 rounded-xl space-y-4">
                      <div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Marginal CAC</p>
                        <p className="text-base font-bold text-gray-900">{formatCurrency(result.marginal_cac_totale || 0)}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Marginal ROI (vs Payout)</p>
                        <p className={`text-base font-bold ${(result.marginal_roi || 0) > 0 ? 'text-green-600' : 'text-rose-600'}`}>
                          {formatPercent(result.marginal_roi || 0)}
                        </p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-3 bg-blue-50 rounded-lg">
                        <p className="text-[9px] font-bold text-blue-400 uppercase">Saturazione Digital</p>
                        <p className="text-sm font-bold text-blue-900 capitalize">{result.saturation_digital}</p>
                      </div>
                      <div className="p-3 bg-amber-50 rounded-lg">
                        <p className="text-[9px] font-bold text-amber-400 uppercase">Saturazione CTC</p>
                        <p className="text-sm font-bold text-amber-900 capitalize">{result.saturation_ctc}</p>
                      </div>
                    </div>

                    <div className={`p-3 rounded-lg text-xs font-medium ${
                      (result.marginal_cac_totale || 0) > payout 
                      ? 'bg-rose-50 text-rose-700' 
                      : 'bg-green-50 text-green-700'
                    }`}>
                      {(result.marginal_cac_totale || 0) > payout 
                        ? "⚠️ L'operazione non è profittevole marginalmente. Considera di ridurre il budget."
                        : "✅ L'operazione è profittevole marginalmente."}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200 p-12">
              <p className="text-gray-400 font-medium">Nessun risultato disponibile per i parametri selezionati</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
