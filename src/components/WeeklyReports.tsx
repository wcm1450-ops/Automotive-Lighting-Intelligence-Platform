import React, { useState, useEffect, useRef } from 'react';
import { WeeklyReport, EmailLog } from '../types';
import { 
  Sparkles, Mail, Printer, CheckCircle, Clock, Send, AlertTriangle, ListOrdered, ChevronDown, Check, Loader2, ArrowRight
} from 'lucide-react';

interface WeeklyReportsProps {
  reports: WeeklyReport[];
  onGenerateReport: () => Promise<WeeklyReport | null>;
  isGenerating: boolean;
}

export default function WeeklyReports({ reports, onGenerateReport, isGenerating }: WeeklyReportsProps) {
  const [selectedReport, setSelectedReport] = useState<WeeklyReport | null>(null);
  const [emailLogs, setEmailLogs] = useState<EmailLog[]>([]);
  const [recipientInput, setRecipientInput] = useState<string>('wcm1450@gmail.com');
  const [isSending, setIsSending] = useState<boolean>(false);
  const [sendSuccessMessage, setSendSuccessMessage] = useState<string>('');

  // Target printable reference
  const printAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reports.length > 0 && !selectedReport) {
      setSelectedReport(reports[0]);
    }
  }, [reports, selectedReport]);

  const fetchEmailLogs = async () => {
    try {
      const res = await fetch('/api/email/logs');
      if (res.ok) {
        const data = await res.json();
        setEmailLogs(data);
      }
    } catch (err) {
      console.error("Error fetching email logs:", err);
    }
  };

  useEffect(() => {
    fetchEmailLogs();
  }, [reports]);

  // Handle generating weekly report action
  const handleGenerateClick = async () => {
    if (confirm("確認要運用 Gemini 深度提煉彙整現存所有車燈產業最新情資，產生一期全新週報嗎？此處會調用 AI 與最新文章對齊。")) {
      const newRep = await onGenerateReport();
      if (newRep) {
        setSelectedReport(newRep);
      }
    }
  };

  // Handle manual simulated send trigger
  const handleSendEmail = async () => {
    if (!selectedReport) return;
    if (!recipientInput.trim()) {
      alert("請輸入收件者電子信箱！");
      return;
    }

    setIsSending(true);
    setSendSuccessMessage('');

    try {
      const res = await fetch('/api/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reportId: selectedReport.id,
          recipient: recipientInput.trim()
        })
      });

      if (res.ok) {
        const result = await res.json();
        setSendSuccessMessage(result.message);
        fetchEmailLogs(); // Refresh logs
      } else {
        const errData = await res.json();
        alert(`發送失敗：${errData.error || '未知錯誤'}`);
      }
    } catch (err) {
      console.error(err);
      alert("與伺服器連線中斷，請確認環境網路。");
    } finally {
      setIsSending(false);
    }
  };

  // Native HTML Print/Export PDF
  const handlePrintPdf = () => {
    const printContent = printAreaRef.current?.innerHTML;
    const originalContent = document.body.innerHTML;

    if (!printContent) return;

    // Create iframe to isolate clean print template
    const printWindow = window.open('', '', 'width=900,height=900');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>${selectedReport?.title || '車燈產業智慧情報週報'}</title>
            <style>
              body { font-family: 'Helvetica Neue', Arial, sans-serif; padding: 40px; color: #1e293b; background: white; line-height: 1.6; }
              h1 { font-size: 24px; color: #1e3a8a; border-bottom: 2px solid #3b82f6; padding-bottom: 10px; margin-bottom: 20px; }
              h2 { font-size: 16px; color: #1e293b; padding-left: 8px; border-left: 4px solid #4f46e5; margin-top: 25px; margin-bottom: 10px; }
              ul { padding-left: 20px; }
              li { margin-bottom: 8px; font-size: 13px; text-align: justify; }
              p { font-size: 13px; text-align: justify; }
              .meta { font-size: 12px; color: #64748b; margin-bottom: 30px; }
              .section-box { background: #f8fafc; padding: 15px; border-radius: 8px; margin-bottom: 15px; border: 1px solid #e2e8f0; }
              @media print {
                body { padding: 0; }
                .no-print { display: none; }
              }
            </style>
          </head>
          <body>
            ${printContent}
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 500);
    }
  };

  return (
    <div id="weekly-reports-container" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      
      {/* LEFT: Weekly Reports Directory Index & Email broadcaster controller (span 4) */}
      <div id="reports-index-sidebar" className="lg:col-span-12 xl:col-span-4 space-y-4">
        
        {/* Weekly Report Compiler Card */}
        <div id="compile-report-card" className="bg-[#0F172A] p-5 rounded-2xl border border-slate-800 shadow-xl space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-white flex items-center gap-2 font-display">
              <Sparkles className="h-4 w-4 text-cyan-400" />
              AI 週報智能編譯器
            </span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            整合現有已儲存之各類別情資，由 Gemini 自主提煉成符合宏觀車電產業之結構化高層週報。
          </p>
          <button
            onClick={handleGenerateClick}
            disabled={isGenerating}
            className="w-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-black py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer shadow-lg shadow-cyan-500/10"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-slate-950" />
                正在進行全情資提煉與排版編撰...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 text-slate-950" />
                立即編譯新一期智慧週報
              </>
            )}
          </button>
        </div>

        {/* Directory Card */}
        <div id="weeks-directory-card" className="bg-[#0F172A] p-5 rounded-2xl border border-slate-800 shadow-xl">
          <span className="text-xs font-bold text-slate-500 block mb-3 uppercase tracking-wider">
            歷史刊期目錄 ({reports.length} 期)
          </span>
          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {reports.map((rep) => {
              const isSelected = selectedReport?.id === rep.id;
              return (
                <div
                  key={rep.id}
                  onClick={() => setSelectedReport(rep)}
                  className={`p-3 rounded-xl border cursor-pointer transition-all ${
                    isSelected 
                      ? 'bg-[#1E293B] border-cyan-800 text-cyan-400 font-bold border-2 shadow-md'
                      : 'bg-[#1E293B]/40 border-slate-850 hover:bg-[#1E293B]/80 text-slate-305'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] mb-1">
                    <span className="text-slate-500 font-medium">發行日期: {rep.publishDate}</span>
                    {isSelected && <span className="text-[10px] bg-cyan-950/40 text-cyan-400 px-1.5 rounded font-black border border-cyan-900/60">當前選取</span>}
                  </div>
                  <h3 className="text-xs line-clamp-1">{rep.title}</h3>
                </div>
              );
            })}
          </div>
        </div>

        {/* Mock Automatic Email broadcaster Card */}
        <div id="email-sender-card" className="bg-[#0F172A] p-5 rounded-2xl border border-slate-800 shadow-xl space-y-4">
          <div>
            <span className="text-sm font-bold text-white flex items-center gap-2 font-display">
              <Mail className="h-4 w-4 text-cyan-400" />
              自動寄信與排程系統 (HTML+PDF)
            </span>
            <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
              每週日 08:00 自動執行 HTML 快遞與 PDF 附件。寄送失敗自動重送 3 次，提供雙重容錯與 365 天記錄追蹤。
            </p>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-505 block">已訂閱之會員收件人 (多個收件者可用半形逗號分隔)</label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={recipientInput}
                onChange={(e) => setRecipientInput(e.target.value)}
                placeholder="輸入信箱，e.g. wcm1450@gmail.com"
                className="flex-1 bg-[#1E293B] border border-slate-800 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-cyan-500 text-white placeholder-slate-600"
              />
              <button
                onClick={handleSendEmail}
                disabled={isSending || !selectedReport}
                className="bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-slate-950 p-2.5 rounded-xl transition-all cursor-pointer shadow-md shadow-cyan-500/10"
                title="立即手動排程測試發送"
              >
                {isSending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {sendSuccessMessage && (
            <div className="p-3 bg-emerald-950/20 rounded-xl border border-emerald-900/60 flex items-start gap-2">
              <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
              <div className="text-[11px] text-emerald-305 leading-normal">
                {sendSuccessMessage}
              </div>
            </div>
          )}

          {/* Simulated task logs */}
          <div className="pt-2 border-t border-slate-800">
            <span className="text-[11px] font-bold text-slate-500 block mb-2">365天歷史發送任務清單 ({emailLogs.length})</span>
            <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
              {emailLogs.map((log) => (
                <div key={log.id} className="p-2.5 bg-[#1E293B]/70 rounded-xl border border-slate-850 flex items-center justify-between text-[10px]">
                  <div>
                    <span className="text-white font-bold block truncate max-w-[150px]">{log.recipient}</span>
                    <span className="text-slate-550 block">{log.sentAt}</span>
                  </div>
                  <div className="text-right">
                    <span className="px-1.5 py-0.5 rounded font-black bg-emerald-950/40 text-emerald-400 border border-emerald-900/60 text-[9px] inline-block mb-1">
                      {log.status}
                    </span>
                    <span className="text-slate-550 block text-[9px]">嘗試次數: {log.retryCount}/3</span>
                  </div>
                </div>
              ))}
              {emailLogs.length === 0 && (
                <p className="text-[10px] text-slate-500 text-center py-4">無歷史寄件紀錄。請點上方的按鈕發起寄信測試。</p>
              )}
            </div>
          </div>
        </div>

      </div>

      {/* RIGHT: Selected Weekly Report Template Display (span 8) */}
      <div id="weekly-report-newsletter-template" className="lg:col-span-12 xl:col-span-8">
        {selectedReport ? (
          <div className="bg-[#0F172A] rounded-2xl border border-slate-800 shadow-xl overflow-hidden">
            
            {/* Toolbar */}
            <div className="p-4 bg-[#1E293B] border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs bg-[#0F172A] text-slate-300 px-2.5 py-1 rounded font-bold border border-slate-850 flex items-center gap-1">
                  <Clock className="h-3 w-3 text-cyan-400" />
                  發行日期：{selectedReport.publishDate}
                </span>
                <span className="text-xs bg-cyan-950/40 text-cyan-400 border border-cyan-900/40 px-2.5 py-1 rounded font-bold">
                  PDF 導出就緒
                </span>
              </div>
              <button
                onClick={handlePrintPdf}
                className="bg-[#0D121F] border border-slate-800 hover:bg-slate-800 text-slate-305 text-xs font-bold px-3 py-1.5 rounded-xl flex items-center gap-1.5 shadow-md transition-all cursor-pointer"
              >
                <Printer className="h-4 w-4 text-cyan-400" />
                列印 / 導出 PDF 特刊
              </button>
            </div>

            {/* Newsletter printable layout */}
            <div ref={printAreaRef} className="p-8 space-y-6 printable-newsletter bg-[#0D121F] text-white">
              
              {/* Title brand */}
              <div className="text-center pb-6 border-b border-dashed border-slate-800">
                <span className="text-xs font-bold text-cyan-400 tracking-widest block uppercase mb-1">AUTOMOTIVE LIGHTING WEEKLY EXECUTIVE REVIEW</span>
                <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight leading-none font-display">
                  {selectedReport.title}
                </h1>
                <p className="text-[11px] text-slate-450 font-semibold mt-2 max-w-2xl mx-auto">
                  本週車用照明、半導體封裝、ADAS 車燈專利地圖、車機資安與台系供應鏈市場脈動智慧彙整。由 Gemini 智慧引擎自動提煉。
                </p>
              </div>

              {/* Weekly Highlights - 5 Priorities */}
              <div className="space-y-4">
                <h2 className="text-xs font-black text-cyan-400 uppercase tracking-widest bg-[#1E293B] p-2.5 rounded-lg flex items-center gap-1.5 pl-3 border border-slate-800">
                  <span className="text-cyan-400 font-black">■</span> 一、 本週五大重點摘要 (Weekly Highlights)
                </h2>
                <div className="grid grid-cols-1 gap-2.5 pl-1">
                  {selectedReport.highlights.map((hlt, i) => (
                    <div key={i} className="flex items-start gap-4 p-3 bg-[#161F32]/80 rounded-xl border border-slate-800/60">
                      <div className="w-5 h-5 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-850 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5 shadow-sm">
                        {i + 1}
                      </div>
                      <p className="text-xs text-slate-305 leading-relaxed text-justify font-semibold">
                        {hlt}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Core analytics blocks: Global trends, tech development */}
              <div className="space-y-5 pt-2">
                
                <div className="space-y-2">
                  <h2 className="text-xs font-black text-cyan-400 uppercase tracking-widest bg-[#1E293B] p-2.5 rounded-lg flex items-center gap-1.5 pl-3 border border-slate-800">
                    <span className="text-cyan-400 font-black">■</span> 二、 全球車用照明趨勢動能 (Global Trends)
                  </h2>
                  <p className="text-xs text-slate-300 leading-relaxed text-justify pl-1">
                    {selectedReport.globalTrends}
                  </p>
                </div>

                <div className="space-y-2">
                  <h2 className="text-xs font-black text-cyan-400 uppercase tracking-widest bg-[#1E293B] p-2.5 rounded-lg flex items-center gap-1.5 pl-3 border border-slate-800">
                    <span className="text-cyan-400 font-black">■</span> 三、 次世代技術突破整理 (Tech Breakthroughs)
                  </h2>
                  <p className="text-xs text-slate-300 leading-relaxed text-justify pl-1">
                    {selectedReport.techDevelopment}
                  </p>
                </div>

                <div className="space-y-2">
                  <h2 className="text-xs font-black text-cyan-400 uppercase tracking-widest bg-[#1E293B] p-2.5 rounded-lg flex items-center gap-1.5 pl-3 border border-slate-800">
                    <span className="text-cyan-400 font-black">■</span> 四、 專利局核心公報與白地分析 (Patent Bulletins)
                  </h2>
                  <p className="text-xs text-slate-300 leading-relaxed text-justify pl-1">
                    {selectedReport.patentObservation}
                  </p>
                </div>

                <div className="space-y-2">
                  <h2 className="text-xs font-black text-cyan-400 uppercase tracking-widest bg-[#1E293B] p-2.5 rounded-lg flex items-center gap-1.5 pl-3 border border-slate-800">
                    <span className="text-cyan-400 font-black">■</span> 五、 國際競爭對手動態威脅評估 (Competitor Threat Analysis)
                  </h2>
                  <p className="text-xs text-slate-300 leading-relaxed text-justify pl-1">
                    {selectedReport.competitorDynamics}
                  </p>
                </div>

                <div className="space-y-2">
                  <h2 className="text-xs font-black text-cyan-400 uppercase tracking-widest bg-[#1E293B] p-2.5 rounded-lg flex items-center gap-1.5 pl-3 border border-slate-800">
                    <span className="text-cyan-400 font-black">■</span> 六、 商業投資與上中下游供應鏈觀察 (Supply Chain Observatory)
                  </h2>
                  <p className="text-xs text-slate-305 leading-relaxed text-justify pl-1">
                    {selectedReport.investmentSupplyChain}
                  </p>
                </div>

                {/* AI Predictive Future Spotlights */}
                <div className="space-y-2.5 bg-[#1E293B] p-4 rounded-xl border border-dashed border-cyan-800 mt-4 shadow-inner">
                  <h2 className="text-xs font-black text-cyan-400 uppercase tracking-widest flex items-center gap-1.5">
                    🔮 七、 下週關注重點 (AI Forward-Looking Analysis)
                  </h2>
                  <p className="text-xs text-cyan-100 font-semibold leading-relaxed text-justify">
                    {selectedReport.nextWeekFocus}
                  </p>
                </div>

              </div>

            </div>
          </div>
        ) : (
          <div className="bg-[#0F172A] rounded-2xl border border-slate-800 p-12 text-center text-slate-500 min-h-[500px] flex flex-col justify-center items-center">
            <Printer className="h-10 w-10 text-slate-600 mb-2 animate-pulse" />
            <p className="text-sm font-semibold text-slate-400">週報目錄加載中，請確認左邊有已發布或編製的週報。</p>
          </div>
        )}
      </div>

    </div>
  );
}
