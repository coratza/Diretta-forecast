
import React, { useMemo } from 'react';
import { 
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, Legend, ResponsiveContainer, AreaChart, Area 
} from 'recharts';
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
  buildLockedScenarioRows
} from '../../../lib/mmm-utils';
import { formatCurrency, formatNumber, formatPercent } from '../../../lib/utils';
import ChartWrapper from '../../ChartWrapper';

interface Props {
  data: WorkbookData;
}

export default function MMMMonthlyForecast({ data }: Props) {
  const cutoff = useMemo(() => getTrainingCutoff(data.monthly), [data.monthly]);
  const fp = useMemo(() => getCurrentFingerprint(data), [data]);
  const isLocked = useMemo(() => isCurrentLockedSnapshot(fp, cutoff), [fp, cutoff]);

  const modelData = useMemo(() => buildMMMModelData(data.weekly, cutoff), [data.weekly, cutoff]);
  const params = useMemo(() => calibrateParams(modelData), [modelData]);
  const seasonality = useMemo(() => computeSeasonality(data.monthly, cutoff), [data.monthly, cutoff]);

  const forecastMonths = MMM_LOCKED_SOURCE.forecastMonths;

  const chartData = useMemo(() => {
    if (isLocked) {
      const lockedRows = buildLockedScenarioRows(MMM_LOCKED_SOURCE);
      return forecastMonths.map(m => {
        const rA = lockedRows.find(r => r.month_key === m && r.scenario.startsWith("A"));
        const rB = lockedRows.find(r => r.month_key === m && r.scenario.startsWith("B"));
        const rC = lockedRows.find(r => r.month_key === m && r.scenario.startsWith("C"));
        
        return {
          month: m,
          sociA: rA?.soci_totali || 0,
          marginA: rA?.margine || 0,
          budgetA: rA?.budget_totale || 0,
          budgetDigitalA: rA?.budget_digital || 0,
          budgetCTCA: rA?.budget_ctc || 0,
          cacA: rA?.cac_totale || 0,
          mcacA: rA?.marginal_cac_totale || 0,
          sociB: rB?.soci_totali || 0,
          marginB: rB?.margine || 0,
          budgetB: rB?.budget_totale || 0,
          sociC: rC?.soci_totali || 0,
          marginC: rC?.margine || 0,
          budgetC: rC?.budget_totale || 0,
        };
      });
    }

    const types: {type: MMMSceanrioType, suffix: string}[] = [
      { type: "MAX_MARGIN", suffix: "A" },
      { type: "BREAKEVEN", suffix: "B" },
      { type: "MINUS_10K", suffix: "C" }
    ];

    return forecastMonths.map(m => {
      const row: any = { month: m };
      const grid = buildBudgetGrid(m, params, seasonality);
      
      types.forEach(t => {
        const best = optimizeScenario(grid, t.type);
        if (best) {
          row[`soci${t.suffix}`] = best.soci_totali;
          row[`margin${t.suffix}`] = best.margine;
          row[`budget${t.suffix}`] = best.budget_totale;
          if (t.suffix === "A") {
            row.budgetDigitalA = best.budget_digital;
            row.budgetCTCA = best.budget_ctc;
            row.cacA = best.cac_totale;
            row.mcacA = best.marginal_cac_totale;
          }
        } else {
          row[`soci${t.suffix}`] = 0;
          row[`margin${t.suffix}`] = 0;
          row[`budget${t.suffix}`] = 0;
        }
      });
      return row;
    });
  }, [params, seasonality, isLocked]);

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h2 className="text-2xl font-display font-bold text-gray-900 tracking-tight">Monthly Forecast</h2>
        <p className="text-sm text-gray-500">Dettaglio mensile per scenario e allocazione budget</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <ChartWrapper title="Forecast Soci per Scenario" subtitle="Confronto A, B e C">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis dataKey="month" fontSize={10} />
              <YAxis fontSize={10} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="sociA" name="A - Max Margine" stroke="#3b82f6" strokeWidth={2} />
              <Line type="monotone" dataKey="sociB" name="B - Break-even" stroke="#10b981" strokeWidth={2} />
              <Line type="monotone" dataKey="sociC" name="C - -10k/mese" stroke="#f59e0b" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </ChartWrapper>

        <ChartWrapper title="Forecast Margine per Scenario" subtitle="Andamento economico mensile">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis dataKey="month" fontSize={10} />
              <YAxis fontSize={10} />
              <Tooltip formatter={(val: any) => formatCurrency(val)} />
              <Legend />
              <Bar dataKey="marginA" name="A" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              <Bar dataKey="marginB" name="B" fill="#10b981" radius={[4, 4, 0, 0]} />
              <Bar dataKey="marginC" name="C" fill="#f59e0b" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartWrapper>

        <ChartWrapper title="Allocazione Budget Ottimale (Scenario A)" subtitle="Split Digital vs CTC per massimo margine">
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis dataKey="month" fontSize={10} />
              <YAxis fontSize={10} />
              <Tooltip formatter={(val: any) => formatCurrency(val)} />
              <Legend />
              <Area type="monotone" dataKey="budgetDigitalA" name="Digital" stackId="1" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} />
              <Area type="monotone" dataKey="budgetCTCA" name="CTC" stackId="1" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.6} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartWrapper>

        <ChartWrapper title="Evoluzione CAC e Marginal CAC (Scenario A)" subtitle="Efficienza media vs marginale">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis dataKey="month" fontSize={10} />
              <YAxis fontSize={10} />
              <Tooltip formatter={(val: any) => formatCurrency(val)} />
              <Legend />
              <Line type="monotone" dataKey="cacA" name="CAC Medio" stroke="#6366f1" strokeWidth={2} />
              <Line type="monotone" dataKey="mcacA" name="Marginal CAC" stroke="#ec4899" strokeWidth={2} strokeDasharray="5 5" />
            </LineChart>
          </ResponsiveContainer>
        </ChartWrapper>
      </div>
    </div>
  );
}
