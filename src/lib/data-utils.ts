import { WorkbookData, DailyMaster, WeeklyMaster } from '../types';

export const sum = (arr: any[], key: string) => {
  return arr.reduce((acc, curr) => {
    let val = curr[key];
    
    // Fallback for key variations just in case
    if (val === undefined) {
      const normalizedTarget = key.toLowerCase().replace(/[\s\W_]/g, '');
      const actualKey = Object.keys(curr).find(k => k.toLowerCase().replace(/[\s\W_]/g, '') === normalizedTarget);
      if (actualKey) val = curr[actualKey];
    }

    if (val === null || val === undefined) return acc;

    // If it's a string (which shouldn't happen often now), try to convert it safely
    if (typeof val === 'string') {
      const num = Number(val.replace(',', '.')); // Minimal cleaning for safety
      val = isNaN(num) ? 0 : num;
    }
    
    return acc + (Number(val) || 0);
  }, 0);
};

export const calculateWeightedIS = (arr: any[], impKey: string, isKey: string) => {
  const validRows = arr.filter(row => {
    const isVal = Number(row[isKey]);
    const impVal = Number(row[impKey]);
    return isVal > 0 && isVal <= 1 && impVal > 0 && !isNaN(isVal) && !isNaN(impVal);
  });
  
  if (validRows.length === 0) return 0;
  
  const totalImpressions = validRows.reduce((acc, curr) => acc + (Number(curr[impKey]) || 0), 0);
  const totalPotentialImpressions = validRows.reduce((acc, curr) => {
    const isVal = Number(curr[isKey]);
    const impVal = Number(curr[impKey]);
    return acc + (impVal / isVal);
  }, 0);
  
  return totalPotentialImpressions > 0 ? totalImpressions / totalPotentialImpressions : 0;
};

// Filtering helpers
export const filterMediaSalesMatch = (weekly: WeeklyMaster[]) => 
  weekly.filter(w => w.period_complete_sales_flag === 1);

export const filterFullIntegrated = (weekly: WeeklyMaster[]) => 
  weekly.filter(w => w.period_complete_sales_flag === 1 && w.period_complete_callcenter_flag === 1);

export const filterFinanceClean = (monthly: any[]) => 
  monthly.filter(m => Number(m.period_partial_finance_flag) === 0);

export const calculateKPIs = (data: WorkbookData, mode: 'all' | 'matched' | 'integrated' = 'all') => {
  let weekly = data.weekly;
  if (mode === 'matched') weekly = filterMediaSalesMatch(data.weekly);
  if (mode === 'integrated') weekly = filterFullIntegrated(data.weekly);

  // Identify clean months from monthly_master
  const cleanMonthly = filterFinanceClean(data.monthly);
  const cleanMonthKeys = cleanMonthly.map(m => m.month_key);

  // Filter granular finance data by clean months
  const financeClean = data.finance.filter(f => cleanMonthKeys.includes(f.month_key));

  // Pure Media
  const spendTotalAll = sum(data.weekly, 'media_spend_total');
  const spendDigitalAll = sum(data.weekly, 'media_spend_digital');
  const spendCTCAll = sum(data.weekly, 'media_spend_ctc');
  const clicksTotalAll = sum(data.weekly, 'media_clicks_total');
  const impressionsTotalAll = sum(data.weekly, 'media_impressions_total');

  // Matched Media & Sales
  const weeklyMatched = filterMediaSalesMatch(data.weekly);
  const spendTotalMatched = sum(weeklyMatched, 'media_spend_total');
  const sociTotalMatched = sum(weeklyMatched, 'sales_soci_total_gestionale');
  const sociDigitalMatched = sum(weeklyMatched, 'soci_digital_final_prefer_gestionale');
  const sociCTCMatched = sum(weeklyMatched, 'soci_ctc_final_prefer_gestionale');

  // Finance Metrics from granular source (Filtered by clean months)
  const fatturato = sum(financeClean, 'fatturato');
  const investimentoFinance = sum(financeClean, 'investimento');
  const sociFinance = sum(financeClean, 'soci_totali');
  const leadsFinance = sum(financeClean, 'leads_totali');
  const primoMargineReported = sum(financeClean, 'primo_margine');
  const primoMargineCalculated = fatturato - investimentoFinance;

  return {
    media: {
      spend: spendTotalAll,
      spendDigital: spendDigitalAll,
      spendCTC: spendCTCAll,
      clicks: clicksTotalAll,
      impressions: impressionsTotalAll,
      cpc: clicksTotalAll > 0 ? spendTotalAll / clicksTotalAll : 0,
      ctr: impressionsTotalAll > 0 ? clicksTotalAll / impressionsTotalAll : 0,
    },
    performance: {
      cacTotal: sociTotalMatched > 0 ? spendTotalMatched / sociTotalMatched : 0,
      cacDigital: sociDigitalMatched > 0 ? (sum(weeklyMatched, 'media_spend_digital') / sociDigitalMatched) : 0,
      cacCTC: sociCTCMatched > 0 ? (sum(weeklyMatched, 'media_spend_ctc') / sociCTCMatched) : 0,
      sociTotal: sociTotalMatched,
      sociDigital: sociDigitalMatched,
      sociCTC: sociCTCMatched,
    },
    finance: {
      fatturato,
      investimento: investimentoFinance,
      margineReported: primoMargineReported,
      margineCalculated: primoMargineCalculated,
      deltaMargine: primoMargineReported - primoMargineCalculated,
      payoutAvg: sociFinance > 0 ? fatturato / sociFinance : 0,
      cps: sociFinance > 0 ? investimentoFinance / sociFinance : 0,
      cpl: leadsFinance > 0 ? investimentoFinance / leadsFinance : 0,
      roi: investimentoFinance > 0 ? primoMargineCalculated / investimentoFinance : 0,
      soci: sociFinance,
      leads: leadsFinance,
    },
    callcenter: {
      callsTotal: sum(filterFullIntegrated(data.weekly), 'call_chiamate_ctc') + sum(filterFullIntegrated(data.weekly), 'call_chiamate_cart_rec'),
      callsCTC: sum(filterFullIntegrated(data.weekly), 'call_chiamate_ctc'),
      callsCartRec: sum(filterFullIntegrated(data.weekly), 'call_chiamate_cart_rec'),
      redCTC_Raw: sum(filterFullIntegrated(data.weekly), 'call_chiamate_ctc') > 0 ? sum(filterFullIntegrated(data.weekly), 'call_soci_ctc_operativo') / sum(filterFullIntegrated(data.weekly), 'call_chiamate_ctc') : 0,
      redCTC_Clean: sum(data.daily.filter(d => Number(d.call_red_ctc_gt_100_flag) === 0 && d.coverage_callcenter === 1), 'call_chiamate_ctc') > 0 
        ? sum(data.daily.filter(d => Number(d.call_red_ctc_gt_100_flag) === 0 && d.coverage_callcenter === 1), 'call_soci_ctc_operativo') / sum(data.daily.filter(d => Number(d.call_red_ctc_gt_100_flag) === 0 && d.coverage_callcenter === 1), 'call_chiamate_ctc') 
        : 0,
      redCartRec: sum(filterFullIntegrated(data.weekly), 'call_chiamate_cart_rec') > 0 ? sum(filterFullIntegrated(data.weekly), 'call_soci_cart_rec_operativo') / sum(filterFullIntegrated(data.weekly), 'call_chiamate_cart_rec') : 0,
    }
  };
};
