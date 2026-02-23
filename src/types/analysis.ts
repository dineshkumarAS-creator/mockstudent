/**
 * OcularAI v2.5.0-FLASHLITE - Analysis Types
 * Production-ready iris analysis result schema.
 *
 * TODO: When teammate finishes training -> replace entire analyzeIris() with PyTorch model
 * TODO: Later add Ollama vision, GPT-4o, Claude 3.5 etc. (swap provider in irisAnalyzer.ts)
 */

export type RiskLevel = 'Low' | 'Moderate' | 'High';

export interface TeachingContent {
  title: string;
  content: string;
  clinical_significance: string;
}

export interface HeatmapPoint {
  x: number;
  y: number;
  intensity: number;
  label: string;
}

export interface SectorPoint {
  angle: number;
  intensity: number;
}

export interface CalloutFinding {
  x: number;
  y: number;
  text: string;
  subtext?: string;
  teaching: TeachingContent;
}

export interface DiseasePrediction {
  name: string;
  confidence: number;
  risk: RiskLevel;
  description: string;
}

export interface EducationalAnalysis {
  region: string;
  characteristics: string;
  pathophysiology: string;
  correlation: string;
}

export interface IrisMetrics {
  lischNoduleCount?: number;
  lischSuperiorCount?: number;
  lischInferiorCount?: number;
  pigmentMelaninIndex?: number;
  cryptDensityCount?: number;
  textureVariance?: number;
  kfRingScore?: number;
  pigmentDispersion?: number;
  overallRisk?: RiskLevel;
  overallConfidence?: number;
}

export interface AnalysisResult {
  heatmap: HeatmapPoint[];
  sectors: SectorPoint[];
  callouts: CalloutFinding[];
  diseases: DiseasePrediction[];
  educational: EducationalAnalysis;
  metrics?: IrisMetrics;
}

export interface AnalyzeIrisResult extends AnalysisResult {
  usedMock?: boolean;
}
