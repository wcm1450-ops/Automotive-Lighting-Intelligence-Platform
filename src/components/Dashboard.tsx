import React, { useState, useMemo } from 'react';
import { IntelligenceItem } from '../types';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, AreaChart, Area
} from 'recharts';
import { 
  ShieldAlert, Activity, FileText, Globe, Key, TrendingUp, Sparkles, AlertCircle, ChevronRight, Award
} from 'lucide-react';

interface DashboardProps {
  items: IntelligenceItem[];
  onSelectKeyword: (kw: string) => void;
  onNavigateTab: (tab: 'center' | 'collector' | 'report') => void;
  onSelectItem: (item: IntelligenceItem) => void;
}

export default function Dashboard({ items, onSelectKeyword, onNavigateTab, onSelectItem }: DashboardProps) {
  const [trendRange, setTrendRange] = useState<'month' | 'quarter' | 'year'>('quarter');

  // Stats calculations
  const stats = useMemo(() => {
    const total = items.length;
    const highAttention = items.filter(i => i.category === '高度關注').length;
    const patents = items.filter(i => i.source === '智慧財產局').length;
    const avgScore = total > 0 ? (items.reduce((acc, curr) => acc + curr.totalScore, 0) / total).toFixed(1) : "0.0";
    
    return { total, highAttention, patents, avgScore };
  }, [items]);

  // Source distribution
  const sourcePieData = useMemo(() => {
    const counts: Record<string, number> = {
      'ARTC': 0,
      'LEDinside': 0,
      'xAurient': 0,
      '智慧財產局': 0,
      '櫃買中心': 0
    };
    items.forEach(i => {
      if (counts[i.source] !== undefined) {
        counts[i.source]++;
      }
    });

    return Object.keys(counts).map(key => ({
      name: key === '智慧財產局' ? '智慧財產局 (專利)' :
            key === '櫃買中心' ? '櫃買中心 (供應鏈)' :
            key === 'xAurient' ? 'xAurient (資安)' :
            key === 'ARTC' ? 'ARTC (車測中心)' : 'LEDinside (光學市場)',
      value: counts[key]
    }));
  }, [items]);

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];

  // Top 20 Hot Keywords
  const hotKeywords = useMemo(() => {
    const baseKeywords = [
      "ADB", "Matrix LED", "Micro LED", "OLED", "EV Lighting", "Smart Headlamp",
      "CAN bus", "OTA更新", "車外HMI", "3D尾燈", "格柵燈", "ISO 21434", "TIR透鏡"
    ];
    
    // Extract actual parsed keywords
    const counts: Record<string, number> = {};
    baseKeywords.forEach(k => { counts[k] = 3; }); // base index weight

    items.forEach(item => {
      item.keywords?.forEach(kw => {
        counts[kw] = (counts[kw] || 0) + 1;
      });
    });

    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 20)
      .map(entry => ({ name: entry[0], score: entry[1] }));
  }, [items]);

  // Trend Data generator
  const trendData = useMemo(() => {
    if (trendRange === 'month') {
      return [
        { name: 'W1', '技術研發': 2, '專利公開': 3, '供應鏈異動': 1 },
        { name: 'W2', '技術研發': 3, '專利公開': 1, '供應鏈異動': 2 },
        { name: 'W3', '技術研發': stats.total > 4 ? 4 : 2, '專利公開': stats.patents, '供應鏈異動': 3 },
        { name: 'W4', '技術研發': stats.total, '專利公開': stats.patents + 1, '供應鏈異動': stats.total - 1 },
      ];
    } else if (trendRange === 'quarter') {
      return [
        { name: '一月', '技術研發': 10, '專利公開': 6, '供應鏈異動': 8 },
        { name: '二月', '技術研發': 14, '專利公開': 9, '供應鏈異動': 11 },
        { name: '三月', '技術研發': 18, '專利公開': 12, '供應鏈異動': 14 },
        { name: '四月', '技術研發': 22, '專利公開': 15, '供應鏈異動': 19 },
        { name: '五月', '技術研發': 26, '專利公開': 19, '供應鏈異動': 23 },
        { name: '六月', '技術研發': 20 + stats.total, '專利公開': 15 + stats.patents, '供應鏈異動': 18 + stats.total },
      ];
    } else {
      return [
        { name: '2023', '技術研發': 55, '專利公開': 42, '供應鏈異動': 39 },
        { name: '2024', '技術研發': 82, '專利公開': 68, '供應鏈異動': 72 },
        { name: '2025', '技術研發': 114, '專利公開': 91, '供應鏈異動': 105 },
        { name: '2026 (F)', '技術研發': 140 + stats.total * 5, '專利公開': 110 + stats.patents * 5, '供應鏈異動': 125 + stats.total * 5 },
      ];
    }
  }, [trendRange, stats]);

  // Global Area Hotspots Info
  const [activeRegion, setActiveRegion] = useState<string>('歐洲');
  const regionDetails: Record<string, { title: string, level: string, density: number, policy: string, keywords: string[], summary: string }> = {
    '北美': {
      title: '北美市場 (休旅與電動皮卡主導)',
      level: '高度活躍',
      density: 85,
      policy: '美國 NHTSA 加速批准自適應 ADB 通過實施，帶動大面積矩陣式防眩頭燈需求。',
      keywords: ['ADB頭燈', 'LED格柵大前臉', '美規車側黃光標準'],
      summary: '由於福特 F-150 Lightning、特斯拉 CyberTruck 等寬體電動休旅大盛，高密度線性發光飾條與自適應反射鏡陣列（Matrix）在北美市場正迎來首波爆發潮。'
    },
    '歐洲': {
      title: '歐洲市場 (豪車技術與資安全球標竿)',
      level: '極高度關注',
      density: 95,
      policy: 'UN R155 / R156 網路安全法規強制執行，要求車燈點燈模組與域控制系統具備內置密鑰硬體加密。',
      keywords: ['DLP百萬像素頭燈', 'ISO 21434', '自適應雷射大燈'],
      summary: '奔馳、奧迪、寶馬引領數位化投影尾燈 (Digital OLED Tail) 商業應用。此區對主動式防眩安全規章極為苛刻，是檢驗台廠車用軟硬體合規實力的首要戰場。'
    },
    '中國': {
      title: '中國市場 (電車極致改款與價格優化戰區)',
      level: '極高度活躍',
      density: 92,
      policy: '新能源智能車 (EV/PHEV) 滲透率過半政策，推動外觀配飾「格柵發光光幕」及迎賓地毯投影普及化。',
      keywords: ['貫穿式3D尾燈', '發光前格柵', '超短混光厚壁光導'],
      summary: '比亞迪、吉利、極氪將尾燈交互大畫布化，改款週期縮至 1.5 年對台廠客製化點燈控制板 (LDC) 的交期與變更速度提出了極高挑戰，價格競爭激烈。'
    },
    '日本': {
      title: '日本市場 (豐田日產專利防線堡壘)',
      level: '高度防禦',
      density: 78,
      policy: '小糸 (Koito) 與斯坦雷 (Stanley) 於非對稱精密透鏡有密集的發明專利池交互覆蓋安全防禦。',
      keywords: ['精密多腔TIR透鏡', 'QD-Micro LED', '液態晶體變焦技術'],
      summary: '豐田供應鏈在光學玻璃與 PC/PMMA 改性耐高熱塑料聚合物材料有全球獨家專利權。台廠在此多採專利繞道與專利局規避佈局，以切入二線供應商。'
    },
    '韓國': {
      title: '韓國市場 (現代與SL Corp高度整合鏈)',
      level: '穩健前行',
      density: 72,
      policy: '現代汽車集團大幅擴大海外發光保險桿技術，整合 HTRAC 新型主動迎賓燈控制。',
      keywords: ['微型LED背光鏡', '區域多段微控', 'HSM安全金鑰晶片'],
      summary: 'SL Corporation 是該區龍頭。近期專注研發輕量化陶瓷散熱基底晶圓技術，台商目前正以高精密打件產能優勢，尋求韓國 Tier 1 的代工委託。'
    },
    '東南亞': {
      title: '東南亞市場 (機車與平價電動車崛起新興點)',
      level: '一般觀察',
      density: 50,
      policy: '各國逐步將行車 LED 日行燈列為標準安全配備，補助綠色節能零組件在地裝配。',
      keywords: ['高流明LED霧燈', '耐久射出塑模燈殼', '低成本驅動IC'],
      summary: '泰國、印尼電動化組裝基地快速擴大，吸引大億等台系裝配巨頭評估設廠，中短期以傳統鹵素向高亮 LED 轉換的升級零部件商機為主。'
    }
  };

  const highPriorityAlerts = useMemo(() => {
    return items.filter(it => it.category === '高度關注').slice(0, 3);
  }, [items]);

  return (
    <div id="dashboard-root" className="space-y-6">
      {/* Metrics Row */}
      <div id="metrics-grid" className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div id="metric-total" className="bg-[#1E293B] p-5 rounded-2xl shadow-md border border-slate-800 flex items-center justify-between transition-all hover:border-slate-700">
          <div>
            <span className="text-xs font-semibold text-slate-450 block mb-1">今日監測情報數</span>
            <span className="text-3xl font-bold text-white block font-display tracking-tight">{stats.total} <span className="text-xs text-slate-500 font-normal">筆</span></span>
          </div>
          <div className="bg-blue-950/40 text-blue-400 p-3 rounded-xl border border-blue-900/40">
            <Activity className="h-6 w-6" />
          </div>
        </div>

        <div id="metric-patents" className="bg-[#1E293B] p-5 rounded-2xl shadow-md border border-slate-800 flex items-center justify-between transition-all hover:border-slate-700">
          <div>
            <span className="text-xs font-semibold text-slate-450 block mb-1">關鍵專利登錄數</span>
            <span className="text-3xl font-bold text-white block font-display tracking-tight">{stats.patents} <span className="text-xs text-slate-500 font-normal">件</span></span>
          </div>
          <div className="bg-purple-950/40 text-purple-400 p-3 rounded-xl border border-purple-900/40">
            <FileText className="h-6 w-6" />
          </div>
        </div>

        <div id="metric-high" className="bg-[#1E293B] p-5 rounded-2xl shadow-md border border-slate-800 flex items-center justify-between transition-all hover:border-slate-700">
          <div>
            <span className="text-xs font-semibold text-slate-450 block mb-1">高度關注情資</span>
            <span className="text-3xl font-bold text-rose-400 block font-display tracking-tight">{stats.highAttention} <span className="text-xs text-rose-500/75 font-normal">筆</span></span>
          </div>
          <div className="bg-rose-955/40 text-rose-450 p-3 rounded-xl border border-rose-900/40">
            <ShieldAlert className="h-6 w-6" />
          </div>
        </div>

        <div id="metric-avg" className="bg-[#1E293B] p-5 rounded-2xl shadow-md border border-slate-800 flex items-center justify-between transition-all hover:border-slate-700">
          <div>
            <span className="text-xs font-semibold text-slate-455 block mb-1">情報平均重要度</span>
            <span className="text-3xl font-bold text-emerald-400 block font-display tracking-tight">{stats.avgScore} <span className="text-xs text-emerald-500/75 font-normal">/ 10</span></span>
          </div>
          <div className="bg-emerald-950/40 text-emerald-400 p-3 rounded-xl border border-emerald-900/40">
            <Award className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Main Layout Grid */}
      <div id="main-dashboard-grid" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Trend Charts & Keywords (span 2) */}
        <div id="dashboard-left-span" className="lg:col-span-2 space-y-6">
          
          {/* Trend Chart Card */}
          <div id="trend-chart-card" className="bg-[#0F172A] p-6 rounded-2xl border border-slate-800 shadow-lg animate-fade-in">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-md font-semibold text-white flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-cyan-400" />
                  大數據技術與產業鏈情資趨勢
                </h3>
                <p className="text-xs text-slate-500 mt-1">追蹤各類別情報與專利發表密度變化</p>
              </div>
              <div className="flex bg-[#1E293B] border border-slate-800 p-1 rounded-xl">
                {(['month', 'quarter', 'year'] as const).map((r) => (
                  <button
                    key={r}
                    onClick={() => setTrendRange(r)}
                    className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all border ${
                      trendRange === r 
                        ? 'bg-cyan-950/40 text-cyan-400 border-cyan-800/60 shadow-xs' 
                        : 'text-slate-400 border-transparent hover:text-slate-200'
                    }`}
                  >
                    {r === 'month' ? '月度' : r === 'quarter' ? '季度' : '年度'}
                  </button>
                ))}
              </div>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorTech" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.15}/>
                      <stop offset="95%" stopColor="#22d3ee" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorPatent" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#a855f7" stopOpacity={0.15}/>
                      <stop offset="95%" stopColor="#a855f7" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorChain" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.15}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} stroke="#334155" />
                  <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} stroke="#334155" />
                  <Tooltip contentStyle={{ borderRadius: '12px', borderColor: '#334155', backgroundColor: '#0f172a', color: '#f1f5f9', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.5)' }} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', paddingTop: '10px', color: '#94a3b8' }} />
                  <Area type="monotone" dataKey="技術研發" stroke="#22d3ee" strokeWidth={2} fillOpacity={1} fill="url(#colorTech)" />
                  <Area type="monotone" dataKey="專利公開" stroke="#a855f7" strokeWidth={2} fillOpacity={1} fill="url(#colorPatent)" />
                  <Area type="monotone" dataKey="供應鏈異動" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorChain)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Interactive Global Map Area */}
          <div id="global-map-card" className="bg-[#0F172A] p-6 rounded-2xl border border-slate-800 shadow-lg animate-fade-in">
            <div className="mb-4">
              <h3 className="text-md font-semibold text-white flex items-center gap-2">
                <Globe className="h-5 w-5 text-cyan-400" />
                全球車燈合規與市場熱度圖佈局
              </h3>
              <p className="text-xs text-slate-500 mt-1">點選下方主要汽車產業區域以加載最新海外關鍵法規制約與市場定位報告</p>
            </div>

            {/* Region selector buttons */}
            <div className="grid grid-cols-3 md:grid-cols-6 gap-2 mb-4">
              {Object.keys(regionDetails).map((r) => (
                <button
                  key={r}
                  onClick={() => setActiveRegion(r)}
                  className={`py-2 px-1 text-xs font-bold rounded-xl text-center border transition-all ${
                    activeRegion === r
                      ? 'border-cyan-500 bg-cyan-950/20 text-cyan-400 font-extrabold'
                      : 'border-slate-800 text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'
                  }`}
                >
                  {r}
                  <span className={`block text-[9px] mt-0.5 ${
                    regionDetails[r].level.includes('極') ? 'text-rose-450' : 'text-slate-500'
                  }`}>{regionDetails[r].level}</span>
                </button>
              ))}
            </div>

            {/* Display active region block */}
            <div className="bg-[#1E293B] rounded-xl p-5 border border-slate-800 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="col-span-2">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-white font-bold text-sm block">{regionDetails[activeRegion].title}</span>
                  <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-[#0F172A] text-cyan-400 border border-slate-800">熱度指數: {regionDetails[activeRegion].density}%</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{regionDetails[activeRegion].summary}</p>
                <div className="mt-4">
                  <span className="text-[11px] font-bold text-slate-500 block mb-1">主導法規/核心驅動力：</span>
                  <span className="text-xs text-cyan-400 font-medium block bg-[#0F172A] p-2.5 rounded-lg border border-slate-800">{regionDetails[activeRegion].policy}</span>
                </div>
              </div>
              <div className="bg-[#111827] p-4 rounded-lg border border-slate-800 flex flex-col justify-between">
                <div>
                  <span className="text-[11px] font-bold text-slate-500 block mb-2">區域市場高頻關鍵字</span>
                  <div className="flex flex-wrap gap-1.5">
                    {regionDetails[activeRegion].keywords.map((kw, i) => (
                      <span 
                        key={i} 
                        onClick={() => onSelectKeyword(kw)}
                        className="bg-slate-800 hover:bg-cyan-950/40 cursor-pointer text-slate-300 text-[10px] px-2 py-1 rounded-md font-semibold transition-all border border-slate-700 hover:border-cyan-800 hover:text-cyan-400"
                      >
                        #{kw}
                      </span>
                    ))}
                  </div>
                </div>
                <button 
                  onClick={() => onNavigateTab('center')} 
                  className="mt-4 text-xs font-semibold text-cyan-400 hover:text-cyan-300 flex items-center justify-end gap-1"
                >
                  進入項目解讀中心 <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Source Breakdown & High-Priority Alerts */}
        <div id="dashboard-right-span" className="space-y-6">
          
          {/* Pie Chart Card */}
          <div id="source-breakdown-card" className="bg-[#0F172A] p-6 rounded-2xl border border-slate-800 shadow-lg animate-fade-in">
            <div>
              <h3 className="text-md font-semibold text-white flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-amber-500" />
                情報來源分類與結構分佈
              </h3>
              <p className="text-xs text-slate-500 mt-1">現有情報庫資料來源權重</p>
            </div>

            <div className="h-44 w-full relative mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={sourcePieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={70}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {sourcePieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [`${value} 筆`, '情資數量']} />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
                <span className="text-2xl font-bold text-white block font-display leading-none">{stats.total}</span>
                <span className="text-[10px] text-slate-550 font-semibold block uppercase">總情報量</span>
              </div>
            </div>

            {/* Pie Legend List */}
            <div className="space-y-2.5 mt-2">
              {sourcePieData.map((d, i) => (
                <div key={i} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }}></div>
                    <span className="text-slate-350 font-medium">{d.name}</span>
                  </div>
                  <span className="text-slate-100 font-bold">{d.value} <span className="text-[10px] text-slate-500 font-normal">筆</span></span>
                </div>
              ))}
            </div>
          </div>

          {/* Top 20 Hot Keywords Board */}
          <div id="keywords-board-card" className="bg-[#0F172A] p-6 rounded-2xl border border-slate-800 shadow-lg animate-fade-in">
            <div>
              <h3 className="text-md font-semibold text-white flex items-center gap-2">
                🔥 產業熱門點擊詞 Top 20
              </h3>
              <p className="text-xs text-slate-500 mt-1">根據平台爬網成果及關鍵報告聚合提取</p>
            </div>

            <div className="flex flex-wrap gap-1.5 mt-4 max-h-52 overflow-y-auto pr-1">
              {hotKeywords.map((tag, idx) => (
                <span
                  key={tag.name}
                  onClick={() => onSelectKeyword(tag.name)}
                  className="bg-slate-800/80 hover:bg-cyan-950/30 hover:text-cyan-400 cursor-pointer text-slate-300 text-xs px-2.5 py-1.5 rounded-xl transition-all border border-slate-705 flex items-center gap-1 font-semibold"
                >
                  <span className="text-cyan-400 font-black">#</span>
                  {tag.name}
                  <span className="text-[9px] bg-slate-900 text-slate-400 rounded-md px-1 ml-0.5 border border-slate-800">{tag.score}</span>
                </span>
              ))}
            </div>
          </div>

          {/* High Priority Alerts Panel */}
          <div id="priority-alerts-card" className="bg-[#0F172A] p-6 rounded-2xl border border-slate-800 shadow-lg animate-fade-in">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 text-rose-500" />
                  管理階層「高度關注」示警
                </h3>
              </div>
              <button 
                onClick={() => onNavigateTab('center')}
                className="text-[11px] font-bold text-rose-450 hover:text-rose-350"
              >
                全部
              </button>
            </div>

            <div className="space-y-3">
              {highPriorityAlerts.map((item) => (
                <div 
                  key={item.id} 
                  onClick={() => onSelectItem(item)}
                  className="p-3 rounded-xl bg-rose-955/20 border border-rose-900/40 hover:bg-rose-950/40 cursor-pointer transition-all duration-200"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] px-2 py-0.5 font-bold rounded bg-rose-950 text-rose-400 border border-rose-800">{item.source}</span>
                    <span className="text-[10px] text-slate-500 font-medium">{item.publishDate}</span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-200 hover:text-cyan-400 line-clamp-2 leading-snug">{item.title}</h4>
                </div>
              ))}
              {highPriorityAlerts.length === 0 && (
                <p className="text-xs text-slate-500 text-center py-4 animate-pulse">目前無高度關注情報警示。</p>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
