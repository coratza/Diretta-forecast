
import React, { useMemo, useState } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, 
  Tooltip, Legend, ResponsiveContainer, ReferenceLine
} from 'recharts';
import { WorkbookData } from '../../../types';
import { 
  getTrainingCutoff, 
  buildMMMModelData, 
  calibrateParams, 
  computeSeasonality, 
  buildBudgetGrid,
  DEFAULT_PAYOUT,
  getCurrentFingerprint,
  isCurrentLockedSnapshot,
  MMM_LOCKED_SOURCE,
  piecewiseResponse
} from '../../../lib/mmm-utils';
import { formatCurrency } from '../../../lib/utils';
import ChartWrapper from '../../ChartWrapper';

interface Props {
  data: WorkbookData;
}

export default function MMMResponseCurves({ data }: Props) {
  const cutoff = useMemo(() => getTrainingCutoff(data.monthly), [data.monthly]);
  const fp = useMemo(() => getCurrentFingerprint(data), [data]);
  const isLocked = useMemo(() => isCurrentLockedSnapshot(fp, cutoff), [fp, cutoff]);

  const modelData = useMemo(() => buildMMMModelData(data.weekly, cutoff), [data.weekly, cutoff]);
  const params = useMemo(() => calibrateParams(modelData), [modelData]);
  const seasonality = useMemo(() => computeSeasonality(data.monthly, cutoff), [data.monthly, cutoff]);

  const [selectedMonth, setSelectedMonth] = useState("2026-05");

  const forecastMonths = MMM_LOCKED_SOURCE.forecastMonths;

  const curveData = useMemo(() => {
    const maxBudget = 100000;
    const points = [];

    if (isLocked) {
      const anchors = MMM_LOCKED_SOURCE.anchors[selectedMonth];
      for (let b = 0; b <= maxBudget; b += 5000) {
        const sociD = piecewiseResponse(b, anchors.digital);
        const sociC = piecewiseResponse(b, anchors.ctc);
        
        // Marginal CAC using a small step
        const step = 500;
        const sdNext = piecewiseResponse(b + step, anchors.digital);
        const scNext = piecewiseResponse(b + step, anchors.ctc);

        points.push({
          budget: b,
          sociDigital: sociD,
          sociCTC: sociC,
          margineDigital: sociD * DEFAULT_PAYOUT - b,
          margineCTC: sociC * DEFAULT_PAYOUT - b,
          cacDigital: sociD ? b / sociD : null,
          cacCTC: sociC ? b / sociC : null,
          mcacDigital: (sdNext - sociD) > 0 ? step / (sdNext - sociD) : null,
          mcacCTC: (scNext - sociC) > 0 ? step / (scNext - sociC) : null,
        });
      }
      return points;
    }

    const m = new Date(selectedMonth + "-01").getMonth() + 1;
    const s = seasonality[m] || 1;

    for (let b = 0; b <= maxBudget; b += 5000) {
      const sociD = params.digital.alpha * (1 - Math.exp(-params.digital.k * b)) * s;
      const sociC = params.ctc.alpha * (1 - Math.exp(-params.ctc.k * b)) * s;
      
      points.push({
        budget: b,
        sociDigital: sociD,
        sociCTC: sociC,
        margineDigital: sociD * DEFAULT_PAYOUT - b,
        margineCTC: sociC * DEFAULT_PAYOUT - b,
        cacDigital: b / (sociD || 1),
        cacCTC: b / (sociC || 1),
        mcacDigital: (params.digital.alpha * params.digital.k * Math.exp(-params.digital.k * b)) * s ? 1 / ((params.digital.alpha * params.digital.k * Math.exp(-params.digital.k * b)) * s) : null,
        mcacCTC: (params.ctc.alpha * params.ctc.k * Math.exp(-params.ctc.k * b)) * s ? 1 / ((params.ctc.alpha * params.ctc.k * Math.exp(-params.ctc.k * b)) * s) : null,
      });
    }
    return points;
  }, [selectedMonth, params, seasonality, isLocked]);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-display font-bold text-gray-900 tracking-tight">Response Curves</h2>
          <p className="text-sm text-gray-500">Analisi della saturazione e rendimento marginale</p>
        </div>
        <select 
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
          className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm font-bold shadow-sm"
        >
          {forecastMonths.map(m => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <ChartWrapper title="Saturazione Soci" subtitle="Incremento Soci al crescere del budget">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={curveData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis dataKey="budget" fontSize={10} tickFormatter={(v) => `${v/1000}k`} />
              <YAxis fontSize={10} />
              <Tooltip formatter={(val: any) => formatCurrency(val)} />
              <Legend />
              <Line type="monotone" dataKey="sociDigital" name="Digital" stroke="#3b82f6" dot={false} strokeWidth={2} />
              <Line type="monotone" dataKey="sociCTC" name="CTC" stroke="#f59e0b" dot={false} strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </ChartWrapper>

        <ChartWrapper title="Analisi del Margine" subtitle="Profitto netto stimato per canale">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={curveData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis dataKey="budget" fontSize={10} tickFormatter={(v) => `${v/1000}k`} />
              <YAxis fontSize={10} />
              <Tooltip formatter={(val: any) => formatCurrency(val)} />
              <Legend />
              <ReferenceLine y={0} stroke="#94a3b8" />
              <Line type="monotone" dataKey="margineDigital" name="Digital" stroke="#3b82f6" dot={false} strokeWidth={2} />
              <Line type="monotone" dataKey="margineCTC" name="CTC" stroke="#f59e0b" dot={false} strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </ChartWrapper>

        <ChartWrapper title="Efficiency: CAC Evolution" subtitle="Evoluzione del costo d'acquisizione medio">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={curveData.filter(d => d.budget > 0)}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis dataKey="budget" fontSize={10} tickFormatter={(v) => `${v/1000}k`} />
              <YAxis fontSize={10} />
              <Tooltip formatter={(val: any) => formatCurrency(val)} />
              <Legend />
              <ReferenceLine y={DEFAULT_PAYOUT} stroke="#ef4444" strokeDasharray="3 3" label={{ position: 'top', value: 'Payout', fontSize: 10, fill: '#ef4444' }} />
              <Line type="monotone" dataKey="cacDigital" name="CAC Digital" stroke="#3b82f6" dot={false} strokeWidth={2} />
              <Line type="monotone" dataKey="cacCTC" name="CAC CTC" stroke="#f59e0b" dot={false} strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </ChartWrapper>

        <ChartWrapper title="Marginal CAC Analysis" subtitle="Costo per acquisire un Socio addizionale">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={curveData.filter(d => d.budget > 0)}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis dataKey="budget" fontSize={10} tickFormatter={(v) => `${v/1000}k`} />
              <YAxis fontSize={10} domain={[0, 150]} />
              <Tooltip formatter={(val: any) => formatCurrency(val)} />
              <Legend />
              <ReferenceLine y={DEFAULT_PAYOUT} stroke="#ef4444" strokeDasharray="3 3" label={{ position: 'top', value: 'Break-even Point', fontSize: 10, fill: '#ef4444' }} />
              <Line type="monotone" dataKey="mcacDigital" name="Marginal CAC Digital" stroke="#3b82f6" dot={false} strokeWidth={2} strokeDasharray="5 5" />
              <Line type="monotone" dataKey="mcacCTC" name="Marginal CAC CTC" stroke="#f59e0b" dot={false} strokeWidth={2} strokeDasharray="5 5" />
            </LineChart>
          </ResponsiveContainer>
        </ChartWrapper>
      </div>
    </div>
  );
}
