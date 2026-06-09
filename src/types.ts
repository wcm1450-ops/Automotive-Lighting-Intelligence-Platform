export interface IntelligenceScores {
  marketImpact: number; // 1~10
  techInnovation: number; // 1~10
  competitiveThreat: number; // 1~10
  investmentValue: number; // 1~10
  regulationImpact: number; // 1~10
}

export interface IntelligenceAnalysis {
  summary: string;
  globalTrends: string;
  marketPulse: string;
  techDirection: string;
  competitorDynamics: string;
  patentObservation: string;
  investmentSupplyChain: string;
  aiRisk: string;
  aiOpportunity: string;
  executiveAdvice: string; // 管理階層決策建議
}

export type IntelSource = 'ARTC' | 'LEDinside' | 'xAurient' | '智慧財產局' | '櫃買中心';
export type FocusLevel = '高度關注' | '中度關注' | '一般觀察';

export interface IntelligenceItem {
  id: string;
  title: string;
  source: IntelSource;
  sourceName: string;
  category: FocusLevel;
  publishDate: string;
  summary: string;
  fullContent: string;
  scores: IntelligenceScores;
  totalScore: number; // Average of scores
  analysis: IntelligenceAnalysis;
  rawUrl?: string;
  keywords: string[];
}

export interface WeeklyReport {
  id: string;
  title: string;
  publishDate: string;
  highlights: string[]; // 5大重點
  globalTrends: string;
  techDevelopment: string;
  patentObservation: string;
  competitorDynamics: string;
  investmentSupplyChain: string;
  nextWeekFocus: string; // AI預測未來7天可能重要事件
}

export interface EmailLog {
  id: string;
  recipient: string;
  sentAt: string;
  status: '成功' | '重試中' | '失敗';
  retryCount: number;
  reportTitle: string;
}
