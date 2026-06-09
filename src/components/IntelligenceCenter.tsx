import React, { useState, useMemo } from 'react';
import { IntelligenceItem, IntelSource, FocusLevel } from '../types';
import { 
  Search, SlidersHorizontal, Trash2, Globe, Clock, ChevronRight, X, ArrowUpDown, ExternalLink, HelpCircle
} from 'lucide-react';

interface IntelligenceCenterProps {
  items: IntelligenceItem[];
  selectedKeyword: string;
  onSelectKeyword: (kw: string) => void;
  onDeleteItem: (id: string) => void;
}

export default function IntelligenceCenter({ items, selectedKeyword, onSelectKeyword, onDeleteItem }: IntelligenceCenterProps) {
  const [searchTerm, setSearchTerm] = useState<string>(selectedKeyword || '');
  const [sourceFilter, setSourceFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'date' | 'score'>('date');
  
  // Highlighted item detail drawer
  const [selectedItem, setSelectedItem] = useState<IntelligenceItem | null>(
    items.length > 0 ? items[0] : null
  );

  // Sync state if selectedKeyword prop changes
  React.useEffect(() => {
    if (selectedKeyword) {
      setSearchTerm(selectedKeyword);
    }
  }, [selectedKeyword]);

  // Handle clearing the filter keyword
  const handleClearFilters = () => {
    setSearchTerm('');
    setSourceFilter('ALL');
    setCategoryFilter('ALL');
    onSelectKeyword('');
  };

  // Filter items matching constraints
  const filteredItems = useMemo(() => {
    return items.filter(item => {
      const matchSearch = searchTerm.trim() === '' || 
        item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.summary.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.keywords.some(kw => kw.toLowerCase().includes(searchTerm.toLowerCase()));
      
      const matchSource = sourceFilter === 'ALL' || item.source === sourceFilter;
      const matchCategory = categoryFilter === 'ALL' || item.category === categoryFilter;

      return matchSearch && matchSource && matchCategory;
    }).sort((a, b) => {
      if (sortBy === 'date') {
        return new Date(b.publishDate).getTime() - new Date(a.publishDate).getTime();
      } else {
        return b.totalScore - a.totalScore;
      }
    });
  }, [items, searchTerm, sourceFilter, categoryFilter, sortBy]);

  // Auto-select first item of search if current selected isn't in search results anymore
  React.useEffect(() => {
    if (selectedItem && !filteredItems.some(i => i.id === selectedItem.id)) {
      setSelectedItem(filteredItems[0] || null);
    } else if (!selectedItem && filteredItems.length > 0) {
      setSelectedItem(filteredItems[0]);
    }
  }, [filteredItems, selectedItem]);

  return (
    <div id="intel-center-container" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      
      {/* LEFT CONTENT: Filters and Report List (span 5) */}
      <div id="intel-list-section" className="lg:col-span-5 space-y-4">
        
        {/* Filter Card */}
        <div id="filter-box-card" className="bg-[#0F172A] p-5 rounded-2xl border border-slate-800 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-bold text-white flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-cyan-400" />
              情資篩選利器
            </span>
            {(searchTerm || sourceFilter !== 'ALL' || categoryFilter !== 'ALL') && (
              <button 
                onClick={handleClearFilters}
                className="text-xs text-rose-400 hover:text-rose-350 font-semibold"
              >
                重置所有篩選
              </button>
            )}
          </div>

          <div className="space-y-3">
            {/* Search Input */}
            <div className="relative">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="搜尋關鍵字（例如：ADB、資安、專利）..."
                className="w-full bg-[#1E293B] border border-slate-700 rounded-xl py-2.5 pl-10 pr-4 text-xs focus:outline-hidden focus:border-cyan-500 text-slate-100"
              />
              <Search className="h-4 w-4 text-slate-500 absolute left-3.5 top-3.5" />
            </div>

            {/* Source select and Category filter */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] font-bold text-slate-550 block mb-1">情報來源平台</label>
                <select
                  value={sourceFilter}
                  onChange={(e) => setSourceFilter(e.target.value)}
                  className="w-full bg-[#1E293B] border border-slate-700 rounded-lg py-2 px-2 text-xs focus:outline-hidden text-slate-250 font-bold"
                >
                  <option value="ALL" className="bg-[#1E293B]">全部平台來源</option>
                  <option value="ARTC" className="bg-[#1E293B]">ARTC (車測中心)</option>
                  <option value="LEDinside" className="bg-[#1E293B]">LEDinside (封裝光學)</option>
                  <option value="xAurient" className="bg-[#1E293B]">xAurient (資安威脅)</option>
                  <option value="智慧財產局" className="bg-[#1E293B]">智慧財產局 (專利)</option>
                  <option value="櫃買中心" className="bg-[#1E293B]">櫃買中心 (供應鏈)</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-550 block mb-1">等級關注度</label>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="w-full bg-[#1E293B] border border-slate-700 rounded-lg py-2 px-2 text-xs focus:outline-hidden text-slate-250 font-bold"
                >
                  <option value="ALL" className="bg-[#1E293B]">全部關注等級</option>
                  <option value="高度關注" className="bg-[#1E293B]">🚨 高度關注</option>
                  <option value="中度關注" className="bg-[#1E293B]">⚡ 中度關注</option>
                  <option value="一般觀察" className="bg-[#1E293B]">🔍 一般觀察</option>
                </select>
              </div>
            </div>

            {/* Sorter */}
            <div className="flex items-center justify-between pt-1 text-xs">
              <span className="text-slate-500 font-medium">篩選結果: <span className="text-white font-bold">{filteredItems.length}</span> 筆</span>
              <button 
                onClick={() => setSortBy(sortBy === 'date' ? 'score' : 'date')}
                className="text-cyan-400 hover:text-cyan-300 flex items-center gap-1 font-semibold"
              >
                <ArrowUpDown className="h-3 w-3" />
                {sortBy === 'date' ? '按發布時間排序' : '按情報評分排序'}
              </button>
            </div>
          </div>
        </div>

        {/* Intelligence Cards Scrollable List */}
        <div id="intel-scroll-y-list" className="space-y-3 max-h-[620px] overflow-y-auto pr-1">
          {filteredItems.map((item) => {
            const isSelected = selectedItem?.id === item.id;
            return (
              <div 
                key={item.id}
                onClick={() => setSelectedItem(item)}
                className={`p-4 rounded-x2 border transition-all duration-200 cursor-pointer ${
                  isSelected 
                    ? 'bg-gradient-to-r from-blue-955/40 to-cyan-955/40 text-white border-cyan-500/50 shadow-md scale-[1.01]' 
                    : 'bg-[#0F172A] border-[#1e293b] hover:bg-[#111c33]/40 text-slate-300 shadow-xs'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                    isSelected ? 'bg-cyan-950 text-cyan-400 border border-cyan-800' : 'bg-slate-800 text-slate-400 border border-slate-700'
                  }`}>
                    {item.source}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] px-2 py-0.5 font-bold rounded ${
                      item.category === '高度關注' 
                        ? 'bg-rose-950 text-rose-400 border border-rose-900/60' 
                        : item.category === '中度關注'
                        ? 'bg-amber-950 text-amber-405 border border-amber-900/60'
                        : 'bg-emerald-950 text-emerald-400 border border-emerald-900/60'
                    }`}>
                      {item.category}
                    </span>
                    <span className={`text-[11px] font-bold ${isSelected ? 'text-cyan-400' : 'text-emerald-400'}`}>
                      {item.totalScore.toFixed(1)} 分
                    </span>
                  </div>
                </div>

                <h3 className="text-xs font-bold leading-snug line-clamp-2 mb-2">
                  {item.title}
                </h3>

                <p className={`text-xs line-clamp-2 leading-relaxed mb-3 ${isSelected ? 'text-slate-205' : 'text-slate-400'}`}>
                  {item.summary}
                </p>

                <div className="flex items-center justify-between">
                  <div className="flex flex-wrap gap-1 max-w-xs overflow-hidden">
                    {item.keywords?.slice(0, 3).map(kw => (
                      <span 
                        key={kw} 
                        className={`text-[9px] px-1.5 py-0.5 rounded font-medium border ${
                          isSelected ? 'bg-[#090F1E] text-cyan-400 border-cyan-900/80' : 'bg-[#1E293B] text-slate-400 border-slate-750'
                        }`}
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-medium whitespace-nowrap">
                    <Clock className="h-3 w-3" />
                    {item.publishDate}
                  </div>
                </div>
              </div>
            );
          })}

          {filteredItems.length === 0 && (
            <div className="bg-[#0F172A] p-10 rounded-2xl text-center border border-slate-800 text-slate-500 space-y-2">
              <HelpCircle className="h-8 w-8 mx-auto text-slate-600 animate-pulse" />
              <p className="text-xs font-semibold text-slate-300">找不到任何匹配的情資報告。</p>
              <p className="text-[11px]">可以試試清除上方搜尋欄位或點選其他分類進行篩選。</p>
            </div>
          )}
        </div>
      </div>

      {/* RIGHT CONTENT: Deep AI report detailed display (span 7) */}
      <div id="intel-detail-analysis-section" className="lg:col-span-7">
        {selectedItem ? (
          <div id="deep-item-analysis-card" className="bg-[#0F172A] rounded-2xl border border-slate-800 shadow-xl overflow-hidden min-h-[640px]">
            
            {/* Header section with source and score */}
            <div className="bg-[#1E293B] p-6 border-b border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                <div className="flex items-center gap-2">
                  <span className="bg-cyan-950 text-cyan-400 border border-cyan-800/60 text-xs font-black px-3 py-1 rounded-md">
                    {selectedItem.sourceName}
                  </span>
                  <span className="text-xs text-slate-400 font-semibold flex items-center gap-1">
                    <Clock className="h-3 w-3 text-cyan-400" />
                    發布日期：{selectedItem.publishDate}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-400">情報重要度:</span>
                  <div className="bg-[#0F172A] border border-emerald-800/60 text-emerald-400 font-black px-3 py-1 rounded-xl text-sm font-display shadow-2xs">
                    {selectedItem.totalScore.toFixed(1)} / 10
                  </div>
                  <button 
                    onClick={() => {
                      if (confirm("您確認要永久移除這筆 AI 車燈情報明細嗎？")) {
                        onDeleteItem(selectedItem.id);
                        setSelectedItem(null);
                      }
                    }}
                    title="移除此情資"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-450 hover:bg-slate-800 fill-rose-500 transition-all ml-1"
                  >
                    <Trash2 className="h-4.5 w-4.5 animate-pulse" />
                  </button>
                </div>
              </div>

              <h2 className="text-base font-bold text-white leading-snug">
                {selectedItem.title}
              </h2>

              {selectedItem.keywords && (
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {selectedItem.keywords.map(kw => (
                    <span 
                      key={kw}
                      className="bg-[#0F172A] border border-slate-800 text-slate-400 text-[10px] px-2 py-0.5 rounded font-semibold cursor-pointer hover:border-cyan-500 hover:text-cyan-400"
                    >
                      # {kw}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Main scrollable detail workspace */}
            <div className="p-6 space-y-6 max-h-[600px] overflow-y-auto">
              
              {/* Summary paragraph */}
              <div className="bg-[#1E293B] p-4 rounded-xl border border-slate-800">
                <span className="text-[11px] uppercase tracking-wider text-slate-500 font-black block mb-1">情報概述</span>
                <p className="text-xs text-cyan-100 leading-relaxed font-semibold">
                  {selectedItem.summary}
                </p>
              </div>

              {/* Advanced Ratings matrix (1-10 scores) */}
              <div id="radar-like-score-matrix" className="space-y-3">
                <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wide border-b pb-1.5 border-slate-800 flex items-center gap-2">
                  📊 情資決策評分矩陣
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3 pt-1">
                  
                  {[
                    { label: '市場影響力 (Market Impact)', val: selectedItem.scores.marketImpact, desc: '對全球主導市場及乘用車銷量推動強弱' },
                    { label: '技術創新度 (Tech Innovation)', val: selectedItem.scores.techInnovation, desc: '晶片製程、量子效率封裝及光路設計進步性' },
                    { label: '競爭威脅度 (Competitive Threat)', val: selectedItem.scores.competitiveThreat, desc: '國際專利狙擊或競品同質價格戰威脅等級' },
                    { label: '投資價值 (Investment Value)', val: selectedItem.scores.investmentValue, desc: '引導台廠商機及供應鏈產能稼動獲利潛值' },
                    { label: '法規影響度 (Regulation Impact)', val: selectedItem.scores.regulationImpact, desc: '對防眩光法規、車用聯網資安 ISO 合規迫切度' }
                  ].map((sc, index) => (
                    <div key={index} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-slate-450">{sc.label}</span>
                        <span className="text-white font-bold">{sc.val} <span className="text-slate-500 font-normal">/ 10</span></span>
                      </div>
                      <div className="h-2 w-full bg-[#0F172A] rounded-full overflow-hidden relative border border-slate-800">
                        <div 
                          className="h-full rounded-full transition-all duration-300"
                          style={{ 
                            width: `${sc.val * 10}%`,
                            backgroundColor: sc.val >= 8 ? '#10b981' : sc.val >= 6 ? '#22d3ee' : '#f59e0b'
                          }}
                        ></div>
                      </div>
                      <span className="text-[9px] text-slate-500 leading-none block">{sc.desc}</span>
                    </div>
                  ))}

                </div>
              </div>

              {/* Full Content */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-slate-200 uppercase tracking-wide border-b pb-1.5 border-slate-800 block">
                  📄 完整情報正文
                </span>
                <p className="text-xs text-slate-350 leading-relaxed whitespace-pre-line text-justify">
                  {selectedItem.fullContent}
                </p>
                {selectedItem.rawUrl && (
                  <a 
                    href={selectedItem.rawUrl}
                    target="_blank" 
                    referrerPolicy="no-referrer"
                    className="inline-flex items-center gap-1 text-xs text-cyan-400 hover:text-cyan-300 font-bold pt-1"
                  >
                    <ExternalLink className="h-3 w-3" /> 查看原始搜尋定位連結
                  </a>
                )}
              </div>

              {/* AI AUTO DETAILED ANALYSIS (10 Modules) */}
              <div id="ai-structured-modules" className="space-y-4">
                <h3 className="text-xs font-bold text-cyan-400 uppercase tracking-wider bg-cyan-950/20 p-2.5 rounded-lg border border-cyan-800/40 block text-center font-display">
                  ✨ AI 智慧剖析與管理階層決策報告
                </h3>

                <div className="grid grid-cols-1 gap-4">
                  
                  {/* Module 1 */}
                  <div className="p-4 rounded-xl border border-slate-800 bg-[#1E293B] shadow-md space-y-1.5">
                    <span className="text-[10px] font-black text-cyan-305 uppercase flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span> 1. 情報核心提煉 (Executive Summary)
                    </span>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {selectedItem.analysis.summary}
                    </p>
                  </div>

                  {/* Module 2 */}
                  <div className="p-4 rounded-xl border border-slate-800 bg-[#1E293B] shadow-md space-y-1.5">
                    <span className="text-[10px] font-black text-cyan-305 uppercase flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span> 2. 全球發展趨勢深析 (Global Trends)
                    </span>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {selectedItem.analysis.globalTrends}
                    </p>
                  </div>

                  {/* Module 3 */}
                  <div className="p-4 rounded-xl border border-slate-800 bg-[#1E293B] shadow-md space-y-1.5">
                    <span className="text-[10px] font-black text-cyan-305 uppercase flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span> 3. 市場脈動與需求 (Market Pulse)
                    </span>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {selectedItem.analysis.marketPulse}
                    </p>
                  </div>

                  {/* Module 4 */}
                  <div className="p-4 rounded-xl border border-slate-800 bg-[#1E293B] shadow-md space-y-1.5">
                    <span className="text-[10px] font-black text-cyan-305 uppercase flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span> 4. 技術與工藝發展方向 (Tech Direction)
                    </span>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {selectedItem.analysis.techDirection}
                    </p>
                  </div>

                  {/* Module 5 */}
                  <div className="p-4 rounded-xl border border-slate-800 bg-[#1E293B] shadow-md space-y-1.5">
                    <span className="text-[10px] font-black text-cyan-305 uppercase flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span> 5. 競爭者動態監測 (Competitor Dynamics)
                    </span>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {selectedItem.analysis.competitorDynamics}
                    </p>
                  </div>

                  {/* Module 6 */}
                  <div className="p-4 rounded-xl border border-slate-800 bg-[#1E293B] shadow-md space-y-1.5">
                    <span className="text-[10px] font-black text-cyan-305 uppercase flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span> 6. 專利白地與地雷規避 (Patent Insights)
                    </span>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {selectedItem.analysis.patentObservation}
                    </p>
                  </div>

                  {/* Module 7 */}
                  <div className="p-4 rounded-xl border border-slate-800 bg-[#1E293B] shadow-md space-y-1.5">
                    <span className="text-[10px] font-black text-cyan-305 uppercase flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span> 7. 投資與上中下游供應鏈觀察 (Supply Chain Integration)
                    </span>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {selectedItem.analysis.investmentSupplyChain}
                    </p>
                  </div>

                  {/* Module 8 */}
                  <div className="p-4 rounded-xl border border-rose-955 bg-rose-950/20 shadow-xs space-y-1.5">
                    <span className="text-[10px] font-black text-rose-400 uppercase flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span> 8. AI 預判系統風險評估 (AI Risk Assessment)
                    </span>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {selectedItem.analysis.aiRisk}
                    </p>
                  </div>

                  {/* Module 9 */}
                  <div className="p-4 rounded-xl border border-emerald-950 bg-emerald-950/20 shadow-xs space-y-1.5">
                    <span className="text-[10px] font-black text-emerald-450 uppercase flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-555"></span> 9. AI 精準商業機會評估 (AI Opportunity)
                    </span>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {selectedItem.analysis.aiOpportunity}
                    </p>
                  </div>

                  {/* Module 10 - HIGHLIGHT EXEC DECSION */}
                  <div className="p-5 rounded-2xl border bg-cyan-955/15 border-cyan-800/80 shadow-md space-y-2">
                    <span className="text-xs font-black text-cyan-400 uppercase flex items-center gap-2">
                      💡 10. 管理階層核心決策建議 (Management Statement)
                    </span>
                    <p className="text-xs text-cyan-205 font-medium leading-relaxed bg-[#0F172A] p-3.5 rounded-xl border border-cyan-900/60 shadow-xs">
                      {selectedItem.analysis.executiveAdvice}
                    </p>
                  </div>

                </div>
              </div>

            </div>
          </div>
        ) : (
          <div className="bg-[#0f172a] rounded-2xl border border-slate-800 shadow-sm p-12 text-center text-slate-500 select-none flex flex-col justify-center items-center min-h-[500px]">
            <X className="h-10 w-10 text-slate-600 mb-2 animate-pulse" />
            <p className="text-sm font-semibold text-slate-400 font-bold">請點選左側情資項目以加載 AI 分析視圖。</p>
          </div>
        )}
      </div>

    </div>
  );
}
