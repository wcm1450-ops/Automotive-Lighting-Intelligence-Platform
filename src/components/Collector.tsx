import React, { useState } from 'react';
import { IntelligenceItem } from '../types';
import { 
  Globe, Sparkles, Send, Copy, AlertCircle, FileText, ChevronRight, CheckCircle, Flame, ShieldAlert, BadgeInfo, Info, ArrowRight
} from 'lucide-react';

interface CollectorProps {
  onAddGeneratedItem: (item: IntelligenceItem) => void;
  onNavigateTab: (tab: 'center' | 'report') => void;
}

export default function Collector({ onAddGeneratedItem, onNavigateTab }: CollectorProps) {
  // Option A State (AI Search collect)
  const [keyword, setKeyword] = useState<string>('');
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [searchSuccess, setSearchSuccess] = useState<IntelligenceItem | null>(null);

  // Option B State (Manual content analysis)
  const [manualTitle, setManualTitle] = useState<string>('');
  const [manualSource, setManualSource] = useState<string>('LEDinside');
  const [manualContent, setManualContent] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [manualSuccess, setManualSuccess] = useState<IntelligenceItem | null>(null);

  const [activeTab, setActiveTab] = useState<'search' | 'manual'>('search');

  // Hot suggested topics to click and automatically auto-fill and fetch
  const suggestTopics = [
    "車用 Micro LED 智慧前夜迎賓發光格柵 富采",
    "自動駕駛高精細 ADB 智慧頭燈道路投影法規",
    "車燈控制 LCM 韌體 OTA 晶片硬體安全保護 歐盟 UN R155",
    "Digital LED 貫穿式動態交互尾燈 麗清 大億 供應鏈",
    "小糸製作所 Koito 像素級矽基 LED 智慧照明專利"
  ];

  // Option A Ingest Handler
  const handleSearchGather = async (topicToUse?: string) => {
    const termToUse = topicToUse || keyword;
    if (!termToUse.trim()) {
      alert("請輸入搜尋標題或技術詞彙！");
      return;
    }

    setIsSearching(true);
    setSearchSuccess(null);

    try {
      const res = await fetch('/api/intelligence/collect-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ keyword: termToUse.trim() })
      });

      if (res.ok) {
        const newItem: IntelligenceItem = await res.json();
        setSearchSuccess(newItem);
        onAddGeneratedItem(newItem);
        setKeyword('');
      } else {
        const errorData = await res.json();
        alert(`探索分析失敗：${errorData.error || '可能是 API 金鑰配置不正確。'}`);
      }
    } catch (err) {
      console.error(err);
      alert("與伺服器連線超時，請檢查您的連接。");
    } finally {
      setIsSearching(false);
    }
  };

  // Option B Manual Ingest Handler
  const handleManualAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualTitle.trim() || !manualContent.trim()) {
      alert("標題和文章段落是必填之防呆區劃項目。");
      return;
    }

    setIsAnalyzing(true);
    setManualSuccess(null);

    try {
      const res = await fetch('/api/intelligence/analyze-manual', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: manualTitle.trim(),
          source: manualSource,
          content: manualContent.trim()
        })
      });

      if (res.ok) {
        const newItem: IntelligenceItem = await res.json();
        setManualSuccess(newItem);
        onAddGeneratedItem(newItem);
        // Reset states
        setManualTitle('');
        setManualContent('');
      } else {
        const errorData = await res.json();
        alert(`AI 剖析失敗：${errorData.error || '請確認 API 金鑰與後台安全設定。'}`);
      }
    } catch (err) {
      console.error(err);
      alert("伺服器端連結故障。");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div id="collector-container" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      
      {/* LEFT FORM WORKSPACE (span 7) */}
      <div id="collector-workspace" className="lg:col-span-7 bg-[#0F172A] rounded-2xl border border-slate-800 shadow-xl overflow-hidden">
        
        {/* Tab switchers header */}
        <div className="bg-[#1E293B] p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex bg-[#0F172A] p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setActiveTab('search')}
              className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                activeTab === 'search' 
                  ? 'bg-[#1E293B] text-cyan-400 shadow-md border border-slate-850' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              🌐 AI 雲端聯網探索
            </button>
            <button
              onClick={() => setActiveTab('manual')}
              className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                activeTab === 'manual' 
                  ? 'bg-[#1E293B] text-cyan-400 shadow-md border border-slate-850' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              ✏️ 業界手動白皮書導入
            </button>
          </div>
          <span className="text-[10px] bg-cyan-950/40 border border-cyan-800/80 text-cyan-400 px-2.5 py-1 rounded-md font-bold text-center">
            Gemini Flash
          </span>
        </div>

        {/* Option A View: Google search grounding live ingestion */}
        {activeTab === 'search' && (
          <div className="p-6 space-y-6">
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5 font-display">
                <Globe className="h-4 w-4 text-cyan-400 animate-pulse" />
                即時雲端探索與智慧平台入庫 (Google Grounded)
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                輸入任意與車燈、專利或產業動態相關技術詞彙。Gemini 將啟用 Google Search 真實接地工具取得實時事件或學術技術突破，自動分類並生成 10 大項目執行報告寫入系統。
              </p>
            </div>

            <div className="space-y-3">
              <div className="relative">
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="輸入技術或事件關鍵字（例如：DLP百萬像素 奧迪、車燈防護 ISO21434 威脅）..."
                  className="w-full bg-[#1E293B] border border-slate-800 rounded-xl py-3 pl-4 pr-28 text-xs focus:outline-none focus:border-cyan-500 text-white placeholder-slate-500 shadow-inner"
                />
                <button
                  onClick={() => handleSearchGather()}
                  disabled={isSearching || !keyword.trim()}
                  className="absolute right-2 top-2 bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-slate-950 font-black text-xs py-1.5 px-3 rounded-lg transition-all flex items-center gap-1 cursor-pointer shadow-md shadow-cyan-500/10"
                >
                  {isSearching ? '連線中..' : '啟動 AI 探查'}
                </button>
              </div>

              {/* suggested clicks */}
              <div className="space-y-2">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">當前高熱度推薦主題：</span>
                <div className="flex flex-col gap-1.5">
                  {suggestTopics.map((topic, i) => (
                    <div 
                      key={i}
                      onClick={() => {
                        if (!isSearching) {
                          setKeyword(topic);
                          handleSearchGather(topic);
                        }
                      }}
                      className="bg-[#1E293B] hover:bg-[#25334D] border border-slate-850 hover:border-cyan-800 p-2.5 rounded-xl cursor-pointer text-xs text-slate-300 flex items-center justify-between transition-all group"
                    >
                      <span className="truncate pr-4 font-semibold group-hover:text-cyan-400">👉 {topic}</span>
                      <ChevronRight className="h-4.5 w-4.5 text-slate-500 group-hover:text-cyan-400 group-hover:translate-x-0.5 transition-all shrink-0" />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Ingestion load feedback screen */}
            {isSearching && (
              <div className="p-8 bg-[#161F32] rounded-xl border border-slate-800 flex flex-col items-center justify-center text-center space-y-4 animate-pulse">
                <div className="relative w-12 h-12">
                  <div className="absolute top-0 left-0 w-full h-full border-4 border-slate-800 rounded-full"></div>
                  <div className="absolute top-0 left-0 w-full h-full border-4 border-cyan-500 rounded-full animate-spin border-t-transparent"></div>
                  <Globe className="h-6 w-6 text-cyan-400 absolute top-3 left-3 animate-bounce" />
                </div>
                <div className="space-y-1">
                  <span className="text-xs font-bold text-cyan-400 block">AI 正在探尋全球車燈大公報及最新技術專利...</span>
                  <span className="text-[10px] text-slate-400 block max-w-sm leading-relaxed">
                    我們正在擷取真實網路資料、對齊與篩選文章段落、並運用資深產業分析師及專利規避架構拆解成 10 大執行報告模組。
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Option B View: Manual input and instant parsing */}
        {activeTab === 'manual' && (
          <form onSubmit={handleManualAnalyze} className="p-6 space-y-4">
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5 font-display">
                <FileText className="h-4 w-4 text-emerald-450" />
                業界專家文牘手動導入與 AI 項目打分
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                若您擁有特定的商業外電、專利草稿、廠商會議紀錄或台廠產能稼動財報，可在此導入，讓 AI 全面量化打分並產出 SWOT 決策評估。
              </p>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-[10px] font-bold text-slate-500 block mb-1">導入報告或外電標題</label>
                <input
                  type="text"
                  required
                  value={manualTitle}
                  onChange={(e) => setManualTitle(e.target.value)}
                  placeholder="例如：Stanley自適應矩陣燈規避設計與防霧塗層專利申請..."
                  className="w-full bg-[#1E293B] border border-slate-800 rounded-xl py-2 px-3 text-xs focus:outline-none focus:border-cyan-500 text-white placeholder-slate-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 block mb-1">主導定位來源類型</label>
                  <select
                    value={manualSource}
                    onChange={(e) => setManualSource(e.target.value)}
                    className="w-full bg-[#1E293B] border border-slate-800 rounded-lg py-2 px-2 text-xs focus:outline-none text-slate-300 font-semibold"
                  >
                    <option value="ARTC">ARTC (車測與智慧中心)</option>
                    <option value="LEDinside">LEDinside (新光電封裝市場)</option>
                    <option value="xAurient">xAurient (車載資訊威脅安全)</option>
                    <option value="智慧財產局">智慧財產局 (最新專利公報)</option>
                    <option value="櫃買中心">櫃買中心 (台廠商機與價值鏈)</option>
                  </select>
                </div>
                <div id="file-upload-hint-box" className="p-2 border border-dashed border-slate-800 rounded-lg bg-[#1E293B]/40 flex items-center justify-center">
                  <span className="text-[10px] text-slate-400 leading-tight text-center block font-semibold">支援長度可達 8,000 字<br />不限多語系分析</span>
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 block mb-1">外電正文 / 會議記實 / 專利描述內容 (貼上內容)</label>
                <textarea
                  required
                  rows={8}
                  value={manualContent}
                  onChange={(e) => setManualContent(e.target.value)}
                  placeholder="請將您想解析的篇幅、技術文本內容複製貼上於此。AI 產業特助將逐字閱讀並進行高附加價值的商業解構與決策提煉..."
                  className="w-full bg-[#1E293B] border border-slate-800 rounded-xl p-3 text-xs focus:outline-none focus:border-cyan-500 text-white placeholder-slate-600 leading-relaxed font-sans"
                ></textarea>
              </div>

              <button
                type="submit"
                disabled={isAnalyzing || !manualTitle.trim() || !manualContent.trim()}
                className="w-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-black py-2.5 rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer shadow-lg shadow-cyan-500/10"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-slate-950" />
                    正在進行多維度矩陣解算與 10 大執行模組建構...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 text-slate-950" />
                    立即啟動 AI 文本深度解構
                  </>
                )}
              </button>
            </div>
          </form>
        )}

      </div>

      {/* RIGHT DISPLAY CARD: Displays Success Result Overview (span 5) */}
      <div id="collector-output" className="lg:col-span-12 xl:col-span-5 space-y-4">
        
        {/* API key reminder warning if missing */}
        <div className="border border-slate-800 bg-[#0F172A] p-4 rounded-2xl text-white shadow-xl space-y-2">
          <div className="flex items-start gap-2">
            <Info className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
            <div>
              <span className="text-xs font-bold block text-white font-display">自動解讀機制說明</span>
              <p className="text-[10px] text-slate-400 leading-relaxed text-justify">
                本系統完全採用 <b>Google Gemini Mini 結構化格式</b> 作為底層情資分析核心。結合 Google Search 近實時 Grounding 技術，可將原本瑣碎的長外電、多語專利，全自動剖析為具專利風險預警跟機會打分的決策資產。
              </p>
            </div>
          </div>
        </div>

        {/* Success item container */}
        {(searchSuccess || manualSuccess) ? (
          <div className="bg-[#0F172A] p-5 rounded-2xl border border-emerald-900/60 shadow-xl space-y-4 animate-fade-in">
            <div className="flex items-center gap-2 text-emerald-400 bg-emerald-950/20 p-2.5 rounded-xl border border-emerald-900/40">
              <CheckCircle className="h-5 w-5 shrink-0 text-emerald-450 animate-pulse" />
              <span className="text-xs font-bold">最新情資已成功寫入平台數據庫！</span>
            </div>

            {/* Mini preview card */}
            {(() => {
              const itemToShow = searchSuccess || manualSuccess;
              if (!itemToShow) return null;
              return (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] bg-slate-900 text-cyan-400 px-2 py-0.5 rounded font-black border border-slate-800">
                      {itemToShow.sourceName}
                    </span>
                    <span className="text-xs text-emerald-400 font-bold">
                      綜評：{itemToShow.totalScore.toFixed(1)} 分
                    </span>
                  </div>

                  <h4 className="text-xs font-bold text-white leading-snug">
                    {itemToShow.title}
                  </h4>

                  <p className="text-[11px] text-slate-300 leading-relaxed line-clamp-3 text-justify bg-[#1E293B] p-2.5 rounded-lg border border-slate-800">
                    {itemToShow.summary}
                  </p>

                  <div className="grid grid-cols-5 gap-1.5 pt-1 text-center">
                    <div className="bg-[#1E293B] p-1 rounded-md border border-slate-800/40">
                      <span className="text-[8px] text-slate-500 block font-bold">市場</span>
                      <span className="text-xs font-bold text-white">{itemToShow.scores.marketImpact}</span>
                    </div>
                    <div className="bg-[#1E293B] p-1 rounded-md border border-slate-800/40">
                      <span className="text-[8px] text-slate-500 block font-bold">創新</span>
                      <span className="text-xs font-bold text-white">{itemToShow.scores.techInnovation}</span>
                    </div>
                    <div className="bg-[#1E293B] p-1 rounded-md border border-slate-800/40">
                      <span className="text-[8px] text-slate-500 block font-bold">威脅</span>
                      <span className="text-xs font-bold text-white">{itemToShow.scores.competitiveThreat}</span>
                    </div>
                    <div className="bg-[#1E293B] p-1 rounded-md border border-slate-800/40">
                      <span className="text-[8px] text-slate-500 block font-bold">投資</span>
                      <span className="text-xs font-bold text-white">{itemToShow.scores.investmentValue}</span>
                    </div>
                    <div className="bg-[#1E293B] p-1 rounded-md border border-slate-800/40">
                      <span className="text-[8px] text-slate-500 block font-bold">法規</span>
                      <span className="text-xs font-bold text-white">{itemToShow.scores.regulationImpact}</span>
                    </div>
                  </div>

                  <div className="pt-2 flex items-center gap-2">
                    <button
                      onClick={() => onNavigateTab('center')}
                      className="flex-1 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs py-2 px-3 rounded-xl flex items-center justify-center gap-1 transition-all cursor-pointer shadow-md"
                    >
                      進入情報中心詳閱 10 大報告
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })()}
          </div>
        ) : (
          <div className="p-8 bg-[#0F172A] rounded-2xl border border-slate-800 text-center text-slate-500 min-h-[300px] flex flex-col justify-center items-center shadow-inner">
            <Info className="h-8 w-8 text-slate-600 mb-2 animate-bounce" />
            <p className="text-xs font-semibold text-slate-400">尚未進行任何探查或導入動作。</p>
            <p className="text-[10px] text-slate-500 leading-relaxed max-w-xs mt-1 text-center">
              可試著點擊左側「熱門推薦主題」發起連線探索，即可體驗即時聯網情資擷取、剖析與歸檔。
            </p>
          </div>
        )}

      </div>

    </div>
  );
}

// Simple loader helper
function Loader2(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`animate-spin ${props.className}`}
    >
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  );
}
