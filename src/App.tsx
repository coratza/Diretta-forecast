import React, { useState } from 'react';
import { Upload, AlertCircle, LayoutDashboard, TrendingUp, Phone, DollarSign, ShieldAlert, BarChart3, Target, MousePointer2, Info, ShoppingCart } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { parseWorkbook } from './lib/excelParser';
import { WorkbookData } from './types';
import { cn } from './lib/utils';

// Pages
import ExecutiveOverview from './components/pages/ExecutiveOverview';
import TrendTemporale from './components/pages/TrendTemporale';
import DigitalVsCTC from './components/pages/DigitalVsCTC';
import BrandVsMarket from './components/pages/BrandVsMarket';
import MediaTypeAnalysis from './components/pages/MediaTypeAnalysis';
import CampaignDeepDive from './components/pages/CampaignDeepDive';
import CallCenterAnalysis from './components/pages/CallCenterAnalysis';
import FinanceAnalysis from './components/pages/FinanceAnalysis';
import DataQualityPage from './components/pages/DataQualityPage';
import SalesProductAnalysis from './components/pages/SalesProductAnalysis';
import MMMReadiness from './components/pages/MMMReadiness';

// MMM Pages
import MMMExecutive from './components/pages/mmm/MMMExecutive';
import MMMMonthlyForecast from './components/pages/mmm/MMMMonthlyForecast';
import MMMSimulator from './components/pages/mmm/MMMSimulator';
import MMMResponseCurves from './components/pages/mmm/MMMResponseCurves';
import MMMValidation from './components/pages/mmm/MMMValidation';
import MMMRefreshStatus from './components/pages/mmm/MMMRefreshStatus';
import { Calculator, LineChart as LineChartIcon, FlaskConical, Activity as ActivityIcon, RefreshCw } from 'lucide-react';

export default function App() {
  const [data, setData] = useState<WorkbookData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('executive');

  // Global filters
  const [filters, setFilters] = useState({
    flow: 'All',
    intent: 'All',
    mediaType: 'All',
  });

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setError(null);
    try {
      const parsedData = await parseWorkbook(file);
      setData(parsedData);
    } catch (err) {
      console.error(err);
      setError('Errore durante il caricamento del file. Assicurati che sia il file Excel corretto.');
    } finally {
      setLoading(false);
    }
  };

  const filteredData = React.useMemo(() => {
    if (!data) return null;
    return {
      ...data,
      weekly: data.weekly.filter(w => {
        // Here you would add logic if the weekly sheet had flow/intent columns
        // For now, these filters apply to the segment and campaign sheets primarily
        return true;
      }),
      segments: data.segments,
      campaigns: data.campaigns,
    };
  }, [data]);

  // Specific filtered subsets for components that need them
  const viewData = React.useMemo(() => {
    if (!filteredData) return null;
    return {
      ...filteredData,
      segments: filteredData.segments.filter(s => {
        const flowMatch = filters.flow === 'All' || s.flow?.toLowerCase().trim() === filters.flow.toLowerCase();
        const intentMatch = filters.intent === 'All' || s.intent?.toLowerCase().trim() === filters.intent.toLowerCase();
        return flowMatch && intentMatch;
      }),
      campaigns: filteredData.campaigns.filter(c => {
        const flowMatch = filters.flow === 'All' || c.flow?.toLowerCase().trim() === filters.flow.toLowerCase();
        const intentMatch = filters.intent === 'All' || c.intent?.toLowerCase().trim() === filters.intent.toLowerCase();
        return flowMatch && intentMatch;
      }),
    };
  }, [filteredData, filters]);

  const tabs = [
    { id: 'executive', label: 'Executive Overview', icon: LayoutDashboard },
    { id: 'trend', label: 'Trend Temporale', icon: TrendingUp },
    { id: 'digital-ctc', label: 'Digital vs CTC', icon: MousePointer2 },
    { id: 'brand-market', label: 'Brand vs Market', icon: Target },
    { id: 'media-type', label: 'Media Type', icon: BarChart3 },
    { id: 'campaign', label: 'Campaign Deep Dive', icon: Target },
    { id: 'callcenter', label: 'Call Center & RED', icon: Phone },
    { id: 'finance', label: 'Finance & Margine', icon: DollarSign },
    { id: 'sales-product', label: 'Sales & Product', icon: ShoppingCart },
    { id: 'mmm-readiness', label: 'MMM Readiness', icon: Info },
    { id: 'mmm-executive', label: 'MMM Executive', icon: LayoutDashboard },
    { id: 'mmm-forecast', label: 'MMM Monthly Forecast', icon: LineChartIcon },
    { id: 'mmm-simulator', label: 'MMM Simulator', icon: Calculator },
    { id: 'mmm-curves', label: 'MMM Response Curves', icon: ActivityIcon },
    { id: 'mmm-validation', label: 'MMM Validation', icon: FlaskConical },
    { id: 'mmm-refresh', label: 'MMM Refresh Status', icon: RefreshCw },
    { id: 'data-quality', label: 'Data Quality', icon: ShieldAlert },
  ];

  if (!data || !filteredData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-xl w-full text-center space-y-8"
        >
          <div className="space-y-4">
            <h1 className="text-4xl font-display font-bold text-gray-900 tracking-tight">
              Diretta Marketing Performance
            </h1>
            <p className="text-lg text-gray-600">
              Analisi rigorosa media + vendite + call center. 
              <br/>Dataset: 2023 - 2026.
            </p>
          </div>

          <div className="relative group">
            <input
              type="file"
              accept=".xlsx,.xls"
              onChange={handleFileUpload}
              className="hidden"
              id="file-upload"
            />
            <label
              htmlFor="file-upload"
              className={cn(
                "flex flex-col items-center justify-center p-12 border-2 border-dashed rounded-2xl transition-all cursor-pointer",
                loading ? "border-brand-primary bg-blue-50" : "border-gray-300 bg-white hover:border-brand-primary hover:bg-blue-50/50"
              )}
            >
              <div className="bg-blue-100 p-4 rounded-full mb-4 group-hover:scale-110 transition-transform">
                {loading ? (
                  <div className="w-8 h-8 border-4 border-brand-primary border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Upload className="w-8 h-8 text-brand-primary" />
                )}
              </div>
              <span className="text-lg font-medium text-gray-900">
                {loading ? 'Elaborazione file...' : 'Trascina o clicca per caricare'}
              </span>
              <span className="text-sm text-gray-500 mt-2">
                Diretta_integrated_dataset_daily_weekly_monthly.xlsx
              </span>
            </label>
          </div>

          {error && (
            <div className="flex items-center gap-3 p-4 bg-red-50 text-red-700 rounded-xl border border-red-100">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <p className="text-sm font-medium">{error}</p>
            </div>
          )}
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-6 sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="bg-brand-primary w-8 h-8 rounded-lg flex items-center justify-center text-white font-display font-bold">
            D
          </div>
          <h1 className="text-lg font-display font-bold tracking-tight text-gray-900">
            Diretta Dashboard
          </h1>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 pr-4 border-r border-gray-200">
            <select 
              className="text-xs font-semibold bg-gray-50 border-gray-200 rounded-lg p-1.5 focus:ring-0"
              value={filters.flow}
              onChange={(e) => setFilters(f => ({ ...f, flow: e.target.value }))}
            >
              <option value="All">All Flows</option>
              <option value="Digital">Digital</option>
              <option value="CTC">CTC</option>
            </select>
            <select 
              className="text-xs font-semibold bg-gray-50 border-gray-200 rounded-lg p-1.5 focus:ring-0"
              value={filters.intent}
              onChange={(e) => setFilters(f => ({ ...f, intent: e.target.value }))}
            >
              <option value="All">All Intents</option>
              <option value="Brand">Brand</option>
              <option value="Market">Market</option>
            </select>
          </div>
          
          <div className="flex items-center gap-2 px-3 py-1.5 bg-yellow-50 text-yellow-800 rounded-lg border border-yellow-100 text-xs font-medium">
            <Info className="w-4 h-4" />
            Analisi limitata a Febbraio 2026 (Dati 100% completi)
          </div>
          <button 
            onClick={() => setData(null)}
            className="text-sm font-medium text-gray-500 hover:text-gray-900"
          >
            Switch File
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <nav className="w-64 bg-white border-r border-gray-200 overflow-y-auto hidden lg:block">
          <div className="p-4 space-y-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-colors",
                  activeTab === tab.id
                    ? "bg-blue-50 text-brand-primary"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                )}
              >
                <tab.icon className={cn("w-4 h-4", activeTab === tab.id ? "text-brand-primary" : "text-gray-400")} />
                {tab.label}
              </button>
            ))}
          </div>
        </nav>

        <main className="flex-1 overflow-y-auto p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'executive' && <ExecutiveOverview data={viewData} />}
              {activeTab === 'trend' && <TrendTemporale data={viewData} />}
              {activeTab === 'digital-ctc' && <DigitalVsCTC data={viewData} />}
              {activeTab === 'brand-market' && <BrandVsMarket data={filteredData} />}
              {activeTab === 'media-type' && <MediaTypeAnalysis data={viewData} />}
              {activeTab === 'campaign' && <CampaignDeepDive data={viewData} />}
              {activeTab === 'callcenter' && <CallCenterAnalysis data={viewData} />}
              {activeTab === 'finance' && <FinanceAnalysis data={viewData} />}
              {activeTab === 'sales-product' && <SalesProductAnalysis data={viewData!} />}
              {activeTab === 'mmm-readiness' && <MMMReadiness data={viewData!} />}
              {activeTab === 'mmm-executive' && <MMMExecutive data={data!} />}
              {activeTab === 'mmm-forecast' && <MMMMonthlyForecast data={data!} />}
              {activeTab === 'mmm-simulator' && <MMMSimulator data={data!} />}
              {activeTab === 'mmm-curves' && <MMMResponseCurves data={data!} />}
              {activeTab === 'mmm-validation' && <MMMValidation data={data!} />}
              {activeTab === 'mmm-refresh' && <MMMRefreshStatus data={data!} />}
              {activeTab === 'data-quality' && <DataQualityPage data={viewData!} />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

