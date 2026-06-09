import React, { useState, useEffect } from 'react';
import { IntelligenceItem, WeeklyReport } from './types';
import Dashboard from './components/Dashboard';
import IntelligenceCenter from './components/IntelligenceCenter';
import WeeklyReports from './components/WeeklyReports';
import Collector from './components/Collector';
import { 
  Building2, Activity, Database, Globe, Mail, Sparkles, SlidersHorizontal, BookOpen, AlertCircle, RefreshCw
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'center' | 'report' | 'collector'>('dashboard');
  const [items, setItems] = useState<IntelligenceItem[]>([]);
  const [reports, setReports] = useState<WeeklyReport[]>([]);
  const [selectedKeyword, setSelectedKeyword] = useState<string>('');
  
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isGeneratingReport, setIsGeneratingReport] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');

  // 1. Fetch items from backend
  const fetchItems = async () => {
    try {
      const res = await fetch('/api/intelligence');
      if (res.ok) {
        const data = await res.json();
        setItems(data);
      } else {
        setErrorMessage('難以連結本平台之後台智能數據庫。');
      }
    } catch (err) {
      console.error(err);
      setErrorMessage('後端控制伺服器離線，請檢查 container 熱啟動狀態。');
    }
  };

  // 2. Fetch weekly reports
  const fetchReports = async () => {
    try {
      const res = await fetch('/api/weekly-report');
      if (res.ok) {
        const data = await res.json();
        setReports(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Load everything on initial mount
  useEffect(() => {
    const loadAll = async () => {
      setIsLoading(true);
      await Promise.all([fetchItems(), fetchReports()]);
      setIsLoading(false);
    };
    loadAll();
  }, []);

  // 3. Delete an intelligence report
  const handleDeleteItem = async (id: string) => {
    try {
      const res = await fetch(`/api/intelligence/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        // Remove locally
        setItems(prev => prev.filter(item => item.id !== id));
      } else {
        alert('刪除失敗。');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 4. Generate new weekly report using Gemini API!
  const handleGenerateWeeklyReport = async (): Promise<WeeklyReport | null> => {
    setIsGeneratingReport(true);
    try {
      const res = await fetch('/api/weekly-report/generate', {
        method: 'POST'
      });
      if (res.ok) {
        const newRep = await res.json();
        setReports(prev => [newRep, ...prev]);
        return newRep;
      } else {
        const errData = await res.json();
        alert(`AI 週報生成重挫：${errData.error || '金鑰配置有瑕疵'}`);
        return null;
      }
    } catch (err) {
      console.error(err);
      alert('連線失敗。');
      return null;
    } finally {
      setIsGeneratingReport(false);
    }
  };

  // Callback when a child creates/explores a new article
  const handleAddGeneratedItem = (newItem: IntelligenceItem) => {
    setItems(prev => [newItem, ...prev]);
  };

  // Handle clicking a keyword on Dashboard to navigate and filter Intelligence Center
  const handleSelectKeywordFromDashboard = (kw: string) => {
    setSelectedKeyword(kw);
    setActiveTab('center');
  };

  // View state mapping
  const renderActiveView = () => {
    if (isLoading) {
      return (
        <div className="flex flex-col items-center justify-center py-24 space-y-4">
          <div className="w-10 h-10 border-4 border-slate-800 border-t-cyan-500 rounded-full animate-spin"></div>
          <span className="text-xs font-bold text-slate-400">正在安全加載智慧前照燈高層情報數據庫...</span>
        </div>
      );
    }

    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard 
            items={items} 
            onSelectKeyword={handleSelectKeywordFromDashboard}
            onNavigateTab={(tab) => {
              if (tab === 'center') setActiveTab('center');
              if (tab === 'collector') setActiveTab('collector');
              if (tab === 'report') setActiveTab('report');
            }}
            onSelectItem={(selectedIt) => {
              setSelectedKeyword(selectedIt.title);
              setActiveTab('center');
            }}
          />
        );
      case 'center':
        return (
          <IntelligenceCenter 
            items={items} 
            selectedKeyword={selectedKeyword}
            onSelectKeyword={setSelectedKeyword}
            onDeleteItem={handleDeleteItem}
          />
        );
      case 'report':
        return (
          <WeeklyReports 
            reports={reports}
            onGenerateReport={handleGenerateWeeklyReport}
            isGenerating={isGeneratingReport}
          />
        );
      case 'collector':
        return (
          <Collector 
            onAddGeneratedItem={handleAddGeneratedItem}
            onNavigateTab={(tab) => {
              if (tab === 'center') setActiveTab('center');
              if (tab === 'report') setActiveTab('report');
            }}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0F1D] text-slate-100 flex flex-col antialiased">
      
      {/* Top Professional Header Bar */}
      <header className="bg-[#0F172A] text-slate-100 shadow-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* Logo & Platform identities */}
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-cyan-500 to-blue-600 p-2.5 rounded-xl shadow-lg">
              <Building2 className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-black md:text-base tracking-tight font-display text-cyan-50 uppercase">
                  智慧車燈情資平台
                </h1>
                <span className="bg-slate-800 text-slate-400 border border-slate-700 font-bold text-[9px] px-1.5 py-0.5 rounded uppercase tracking-wider">
                  MEMBER REPORT
                </span>
              </div>
              <span className="text-[10px] text-slate-500 font-bold tracking-wider block uppercase">
                AUTOMOTIVE LIGHTING INTELLIGENCE PLATFORM
              </span>
            </div>
          </div>

          {/* Quick Stats Summary */}
          <div className="flex flex-wrap items-center gap-3 md:gap-5 text-[11px] text-slate-300 font-semibold bg-[#111827] p-2.5 rounded-xl border border-slate-800 select-none">
            <div className="flex items-center gap-1.5 border-r border-slate-850 pr-3">
              <Database className="h-3.5 w-3.5 text-cyan-400" />
              <span>智能數據：<b className="text-cyan-300">{items.length}</b> 筆已入庫</span>
            </div>
            <div className="flex items-center gap-1.5 border-r border-slate-850 pr-3">
              <Globe className="h-3.5 w-3.5 text-cyan-400" />
              <span>監測來源：<b className="text-cyan-300">5</b> 大公開大廠平台</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-emerald-400 animate-pulse" />
              <span>自動分析更新：<b className="text-emerald-400">每週日 08:00</b></span>
            </div>
          </div>

        </div>

        {/* Global tab selector rail */}
        <div className="bg-[#090D1A] border-t border-slate-850">
          <div className="max-w-7xl mx-auto px-4 md:px-6 flex items-center justify-start overflow-x-auto gap-1">
            
            {[
              { id: 'dashboard', label: '📊 智慧情資儀表板', desc: '整體宏觀指標與關鍵字地圖' },
              { id: 'center', label: '🔍 項目解讀中心', desc: '10大執行章節、評級與專利白地' },
              { id: 'report', label: '📬 AI 智慧情報週報', desc: '彙編大會、定時HTML及PDF特刊' },
              { id: 'collector', label: '🌐 聯網入庫探索器', desc: 'Google Search 地面探查及手動導入' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id as any);
                  if (tab.id !== 'center') setSelectedKeyword(''); // clear keyboard sync helper if moving away from center
                }}
                className={`py-3.5 px-4 text-xs font-bold transition-all relative border-b-2 whitespace-nowrap ${
                  activeTab === tab.id 
                    ? 'text-cyan-400 border-cyan-500 font-extrabold bg-cyan-950/20' 
                    : 'text-slate-400 border-transparent hover:text-slate-200 hover:bg-slate-800/40'
                }`}
              >
                {tab.label}
              </button>
            ))}

          </div>
        </div>
      </header>

      {/* Main Container section */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 pb-12">
        
        {/* Top active alert bar for error indicators */}
        {errorMessage && (
          <div className="mb-6 p-4 rounded-xl bg-rose-955/30 border border-rose-900/60 text-rose-200 text-xs font-semibold flex items-center justify-between shadow-xs animate-fade-in">
            <span className="flex items-center gap-2">
              <AlertCircle className="h-4.5 w-4.5 text-rose-500 shrink-0" />
              {errorMessage}
            </span>
            <button 
              onClick={() => { setErrorMessage(''); fetchItems(); }}
              className="text-cyan-400 hover:text-cyan-300 text-[10px] font-bold"
            >
              重新重試連線
            </button>
          </div>
        )}

        {/* Dynamic view router */}
        <div className="animate-fade-in" id="active-panel-router">
          {renderActiveView()}
        </div>

      </main>

      {/* Corporate Professional Footer */}
      <footer className="bg-[#0F172A] border-t border-slate-800 py-6 mt-auto">
        <div className="max-w-7xl mx-auto px-4 md:px-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="font-semibold text-slate-400">
            <span>智慧車燈情資平台 &copy; 2026. All rights reserved.</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="font-medium bg-slate-900 border border-slate-800 px-2.5 py-1 rounded-md text-[10px] text-slate-400">
              專注：車用照明結構 / 精密射出微透鏡 / 聯網資安合規 / 專利規避決策
            </span>
            <span className="font-medium text-slate-550">
              User: wcm1450@gmail.com
            </span>
          </div>
        </div>
      </footer>

    </div>
  );
}
