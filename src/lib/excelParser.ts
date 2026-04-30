import * as XLSX from 'xlsx';
import { WorkbookData } from '../types';

export const parseWorkbook = async (file: File): Promise<WorkbookData> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array', cellDates: true });
        
        const normalizeKey = (key: string) => {
          return key.toLowerCase().trim().replace(/[\s\W_]+/g, '_').replace(/^_+|_+$/g, '');
        };

        const cleanValue = (val: any) => {
          if (val === null || val === undefined) return 0;
          if (typeof val === 'string') {
            const trimmed = val.trim();
            if (trimmed === '' || trimmed === '-') return 0;
            
            // Aggressive cleaning: remove all spaces, then check format
            const cleanStr = trimmed.replace(/\s/g, '');
            
            // Handle Italian number format: e.g. "1.234,56" or "1234,56"
            if (/^-?[\d\.]+,[\d]+$/.test(cleanStr)) {
              return Number(cleanStr.replace(/\./g, '').replace(',', '.'));
            }
            // Handle Italian thousands without decimals: e.g. "1.234" (only if it has a dot and no comma)
            if (/^-?\d+(\.\d{3})+$/.test(cleanStr)) {
               return Number(cleanStr.replace(/\./g, ''));
            }
            // Handle simple Italian decimals: e.g. "123,45"
            if (/^-?\d+,[\d]+$/.test(cleanStr)) {
              return Number(cleanStr.replace(',', '.'));
            }
            // Handle percentages: e.g. "50,5%"
            if (cleanStr.endsWith('%')) {
               const num = Number(cleanStr.replace('%', '').replace(/\./g, '').replace(',', '.'));
               return isNaN(num) ? val : num / 100;
            }
            
            // Standard number attempt
            const num = Number(cleanStr);
            if (!isNaN(num)) return num;
            
            return trimmed;
          }
          if (val instanceof Date) {
            return val.toISOString().split('T')[0];
          }
          return val;
        };

        const getSheetData = (sheetNameKeywords: string[]) => {
          const sheetName = workbook.SheetNames.find(name => {
            const lowName = name.toLowerCase().replace(/[\s\W_]/g, '');
            return sheetNameKeywords.some(kw => lowName.includes(kw.toLowerCase().replace(/[\s\W_]/g, '')));
          });
          
          if (!sheetName) return [];
          const sheet = workbook.Sheets[sheetName];
          const rows = XLSX.utils.sheet_to_json(sheet, { defval: 0 }) as any[];
          return rows.map(row => {
            const cleanRow: any = {};
            for (const key in row) {
              const cleanKey = normalizeKey(key);
              cleanRow[cleanKey] = cleanValue(row[key]);
            }
            return cleanRow;
          });
        };

        const getDateValue = (row: any) => {
          return row.date || row.period_start || row.month_key || row.day || row.periodstart || row.monthkey || row.data;
        };

        const isBeforeMarch2026 = (val: any) => {
          if (!val) return false;
          const str = String(val);
          if (str.length >= 7) {
            const yearMonth = str.substring(0, 7);
            return yearMonth < '2026-03';
          }
          return false;
        };

        const workbookData: WorkbookData = {
          daily: getSheetData(['daily_master', 'dailymaster']).filter(d => isBeforeMarch2026(getDateValue(d))) as any[],
          weekly: getSheetData(['weekly_master', 'weeklymaster']).filter(w => isBeforeMarch2026(getDateValue(w))) as any[],
          monthly: getSheetData(['monthly_master', 'monthlymaster']).filter(m => isBeforeMarch2026(getDateValue(m))) as any[],
          segments: getSheetData(['media_segment', 'mediasegment']).filter(s => isBeforeMarch2026(getDateValue(s))) as any[],
          campaigns: getSheetData(['media_campaign', 'mediacampaign']).filter(c => isBeforeMarch2026(getDateValue(c))) as any[],
          salesDetail: getSheetData(['sales_clean', 'salesclean', 'salesdetail']).filter(s => isBeforeMarch2026(getDateValue(s))) as any[],
          callCenter: getSheetData(['callcenter_clean', 'callcenterclean']).filter(c => isBeforeMarch2026(getDateValue(c))) as any[],
          finance: getSheetData(['finance_monthly', 'financemonthly']).filter(f => isBeforeMarch2026(getDateValue(f))) as any[],
          qaLog: getSheetData(['qa_log', 'qalog']) as any[],
        };

        resolve(workbookData);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
};
