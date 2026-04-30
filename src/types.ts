export interface DailyMaster {
  date: string;
  year: number;
  month: number;
  month_key: string;
  iso_year: number;
  iso_week: number;
  week_start: string;
  weekday: string;
  is_weekend: boolean;
  coverage_media: number;
  coverage_sales_gestionale: number;
  coverage_callcenter: number;
  coverage_finance_month_lookup: number;
  finance_month_is_partial_flag: number;
  media_spend_total: number;
  media_spend_digital: number;
  media_spend_ctc: number;
  media_clicks_total: number;
  media_clicks_digital: number;
  media_clicks_ctc: number;
  media_impressions_total: number;
  media_impressions_digital: number;
  media_impressions_ctc: number;
  media_conversions_total: number;
  media_conversions_digital: number;
  media_conversions_ctc: number;
  media_cpc_total: number;
  media_cpc_digital: number;
  media_cpc_ctc: number;
  media_ctr_total: number;
  media_ctr_digital: number;
  media_ctr_ctc: number;
  media_search_impression_share_total: number;
  sales_soci_total_gestionale: number;
  sales_soci_digital_economic_gestionale: number;
  sales_soci_ctc_gestionale: number;
  sales_soci_digital_direct_gestionale: number;
  sales_soci_cart_rec_gestionale: number;
  call_soci_cart_rec_operativo: number;
  call_soci_ctc_operativo: number;
  call_chiamate_cart_rec: number;
  call_chiamate_ctc: number;
  call_red_cart_rec_calc: number;
  call_red_ctc_calc: number;
  soci_ctc_final_prefer_gestionale: number;
  soci_digital_final_prefer_gestionale: number;
  finance_payout_avg_month_lookup: number;
  finance_cps_month_lookup: number;
  finance_cpl_month_lookup: number;
  [key: string]: any;
}

export interface WeeklyMaster {
  period_start: string;
  period_end: string;
  year: number;
  iso_week: number;
  n_calendar_days: number;
  period_complete_sales_flag: number;
  period_complete_callcenter_flag: number;
  period_partial_finance_flag: number;
  media_spend_total: number;
  media_spend_digital: number;
  media_spend_ctc: number;
  sales_soci_total_gestionale: number;
  soci_ctc_final_prefer_gestionale: number;
  soci_digital_final_prefer_gestionale: number;
  media_clicks_total: number;
  media_impressions_total: number;
  call_chiamate_ctc: number;
  call_chiamate_cart_rec: number;
  call_soci_ctc_operativo: number;
  call_soci_cart_rec_operativo: number;
  [key: string]: any;
}

export interface MonthlyMaster {
  month_key: string;
  year: number;
  month: number;
  period_partial_finance_flag: number;
  finance_fatturato: number;
  finance_investimento: number;
  finance_primo_margine: number;
  finance_soci_total: number;
  finance_leads_total: number;
  media_spend_total: number;
  sales_soci_total_gestionale: number;
  [key: string]: any;
}

export interface MediaSegmentDaily {
  date: string;
  flow: string;
  intent: string;
  media_type: string;
  segment: string;
  spend: number;
  clicks: number;
  impressions: number;
  conversions: number;
  cpc: number;
  ctr: number;
  search_impression_share: number;
}

export interface FinanceSource {
  month_key: string;
  cluster: string;
  canale_media: string;
  campagna: string;
  tipologia: string;
  leads_totali: number;
  soci_totali: number;
  fatturato: number;
  primo_margine: number;
  investimento: number;
  payout_avg: number;
  cpl_calc: number;
  cps_calc: number;
}

export interface WorkbookData {
  daily: DailyMaster[];
  weekly: WeeklyMaster[];
  monthly: MonthlyMaster[];
  segments: MediaSegmentDaily[];
  campaigns: any[]; // long format
  salesDetail: any[];
  callCenter: any[];
  finance: FinanceSource[];
  qaLog: any[];
}
