/**
 * OcularAI v2.5.0-FLASHLITE — Iris Analyzer Service
 * Adapter-pattern analysis engine. Swap provider in 2 lines.
 *
 * TODO: When teammate finishes training → replace entire analyzeIris() with PyTorch model
 * TODO: Later add Ollama vision, GPT-4o, Claude 3.5 etc.
 */

import { GoogleGenAI, createPartFromText, createPartFromBase64, createUserContent } from '@google/genai';
import type { AnalysisResult, AnalyzeIrisResult } from '@/src/types/analysis';

// --- Config ---

const USE_MOCK = import.meta.env.VITE_USE_MOCK_ANALYZER !== 'false';
const GEMINI_API_KEY = process.env.GEMINI_API_KEY ?? '';
const MAX_RETRIES = 3;
const BASE_DELAY_MS = 2000;

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function isQuotaError(err: unknown): boolean {
  const msg = String(err);
  return msg.includes('429') || msg.includes('quota') || msg.includes('Quota exceeded');
}

// --- Rich Mock Data (professional, educational, 50/50 Results-ready) ---

function generateRichMockAnalysis(): AnalysisResult {
  const scenarios = [
    {
      name: 'nf1',
      diseases: [
        { name: "Neurofibromatosis Type 1", confidence: 94, risk: 'High' as const, description: "Multiple well-defined, dome-shaped melanocytic hamartomas (Lisch nodules) detected across superior and inferior quadrants, consistent with NF1 diagnosis. Bilateral presentation characteristic." },
        { name: "Wilson's Disease", confidence: 3, risk: 'Low' as const, description: "No Kayser-Fleischer ring or copper deposition patterns detected at the corneal limbus." }
      ],
      heatmap: [
        { x: 38, y: 32, intensity: 0.92, label: "Lisch Nodule (Superior)" },
        { x: 62, y: 28, intensity: 0.89, label: "Lisch Nodule (Superior)" },
        { x: 45, y: 55, intensity: 0.85, label: "Lisch Nodule (Inferior)" },
        { x: 70, y: 62, intensity: 0.82, label: "Lisch Nodule (Inferior)" },
        { x: 30, y: 58, intensity: 0.78, label: "Lisch Nodule (Inferior)" },
        { x: 55, y: 42, intensity: 0.75, label: "Stromal Nodule" },
      ],
      callouts: [
        { x: 38, y: 32, text: "Lisch Nodule", subtext: "Superior quadrant · Density: 4.2/mm²", teaching: { title: "Lisch Nodules (Iris Hamartomas)", content: "Melanocytic hamartomas appear as clear, yellow-to-brown, dome-shaped elevations projecting from the surface of the iris stroma. They are benign but diagnostically significant. What are Lisch nodules? They arise from abnormal melanocyte proliferation due to NF1 gene mutation.", clinical_significance: "Present in >90% of adults with NF1. One of the 7 diagnostic criteria for Neurofibromatosis Type 1. Why significant in NF1? Bilateral occurrence is characteristic and confirms diagnosis for genetic counseling." } },
        { x: 62, y: 28, text: "Stromal Nodule", subtext: "Size: ~2.1mm", teaching: { title: "Melanocyte Proliferation in Iris Stroma", content: "NF1-associated hamartomas arise from abnormal proliferation of melanocytes within the iris stroma due to loss of neurofibromin's tumor suppressor function on the RAS signaling pathway.", clinical_significance: "While visually striking, Lisch nodules themselves do not affect vision. Their significance lies entirely in confirming the NF1 diagnosis for genetic counseling." } },
        { x: 45, y: 55, text: "Inferior Cluster", subtext: "Lisch count: 6", teaching: { title: "Quadrant Distribution in NF1", content: "Lisch nodules are often distributed in superior and inferior quadrants. Inferior clusters may be more numerous in some patients.", clinical_significance: "Systematic quadrant documentation aids in longitudinal monitoring and research." } },
      ],
      sectors: Array.from({ length: 36 }, (_, i) => ({ angle: i * 10, intensity: 25 + Math.random() * 55 })),
      educational: { region: "Iris Stroma — Superior & Inferior Quadrants", characteristics: "12 Lisch nodules identified: 6 superior, 6 inferior. Multiple bilateral, raised, tan-to-brown dome-shaped nodules (0.5–2mm) on iris surface.", pathophysiology: "Loss of function mutation in NF1 gene encoding neurofibromin (RAS-GAP) leads to unchecked melanocyte proliferation in iris stroma forming hamartomas.", correlation: "One of 6 major diagnostic criteria for NF1. Asymptomatic but pathognomonic. Associated with café-au-lait spots, cutaneous neurofibromas, and increased risk of optic glioma." },
      metrics: { lischNoduleCount: 12, lischSuperiorCount: 6, lischInferiorCount: 6, pigmentMelaninIndex: 0.67, cryptDensityCount: 8, textureVariance: 42, kfRingScore: 0, pigmentDispersion: 0.22, overallRisk: 'High', overallConfidence: 94 },
    },
    {
      name: 'wilson',
      diseases: [
        { name: "Wilson's Disease", confidence: 91, risk: 'High' as const, description: "Classic Kayser-Fleischer ring observed at the peripheral corneal limbus with characteristic golden-brown copper deposition in Descemet's membrane. Ring score elevated." },
        { name: "Neurofibromatosis Type 1", confidence: 4, risk: 'Low' as const, description: "No Lisch nodules or melanocytic hamartomas detected on the iris stroma." }
      ],
      heatmap: [
        { x: 50, y: 8, intensity: 0.96, label: "K-F Ring (Superior)" },
        { x: 50, y: 92, intensity: 0.96, label: "K-F Ring (Inferior)" },
        { x: 8, y: 50, intensity: 0.88, label: "K-F Ring (Nasal)" },
        { x: 92, y: 50, intensity: 0.88, label: "K-F Ring (Temporal)" },
      ],
      callouts: [
        { x: 50, y: 8, text: "K-F Ring", subtext: "Copper Index: 0.91 · Ring Score: 0.94", teaching: { title: "Kayser-Fleischer Ring", content: "A dark ring that encircles the iris due to copper deposition in Descemet's membrane as a result of ATP7B gene mutation causing impaired copper excretion. What is the K-F ring? It is pathognomonic for Wilson's disease when accompanied by neurological symptoms.", clinical_significance: "Pathognomonic for Wilson's disease. Present in ~98% of neurological WD cases. Slit-lamp examination essential for early detection." } },
        { x: 8, y: 50, text: "Limbal Deposition", subtext: "Pigment dispersion: 0.89", teaching: { title: "Peripheral Corneal Copper Deposition", content: "The deposition follows the arc of the limbus and is best visualized by slit-lamp examination. Begins superiorly and inferiorly, eventually forming a complete ring.", clinical_significance: "The ring may be subtle in early disease and requires expert ophthalmologic assessment." } },
      ],
      sectors: Array.from({ length: 36 }, (_, i) => (i < 4 || i > 32 || (i > 16 && i < 20) ? { angle: i * 10, intensity: 88 + Math.random() * 12 } : { angle: i * 10, intensity: 8 + Math.random() * 15 })),
      educational: { region: "Peripheral Cornea / Descemet's Membrane at Limbus", characteristics: "Golden-brown to greenish pigment ring at peripheral cornea, 1–3mm wide, most intense superiorly and inferiorly. Pigment dispersion index elevated.", pathophysiology: "Systemic copper overload from ATP7B gene mutation leads to lysosomal dysfunction and copper accumulation in hepatocytes, then overflow into circulation and deposition in ocular tissues.", correlation: "Strongly associated with hepatic cirrhosis, neuropsychiatric symptoms, and hemolytic anemia. Mandatory screening for first-degree relatives." },
      metrics: { lischNoduleCount: 0, lischSuperiorCount: 0, lischInferiorCount: 0, pigmentMelaninIndex: 0.82, cryptDensityCount: 4, textureVariance: 28, kfRingScore: 0.94, pigmentDispersion: 0.89, overallRisk: 'High', overallConfidence: 91 },
    },
    {
      name: 'normal',
      diseases: [
        { name: "Neurofibromatosis Type 1", confidence: 6, risk: 'Low' as const, description: "No Lisch nodules or melanocytic hamartomas detected. Iris stroma appears normal with no evidence of NF1-associated changes." },
        { name: "Wilson's Disease", confidence: 5, risk: 'Low' as const, description: "No Kayser-Fleischer ring detected. Corneal limbus appears clear without copper deposition." }
      ],
      heatmap: [
        { x: 50, y: 50, intensity: 0.18, label: "Normal Pupillary Zone" },
        { x: 35, y: 40, intensity: 0.14, label: "Stromal Crypt" },
        { x: 65, y: 60, intensity: 0.12, label: "Collarette Region" },
      ],
      callouts: [
        { x: 50, y: 25, text: "Iris Collarette", subtext: "Integrity: Normal · Crypt density: 12", teaching: { title: "Iris Collarette (Minor Arterial Circle)", content: "The collarette is a thickened ridge of iris tissue located approximately one-third of the way from the pupil margin. It represents the junction between the pupillary and ciliary zones.", clinical_significance: "A well-defined, intact collarette indicates healthy iris vasculature. Disruption may indicate iridocyclitis or trauma." } },
        { x: 30, y: 50, text: "Stromal Crypts", subtext: "Texture variance: 18", teaching: { title: "Iris Stromal Crypts", content: "Crypts are depressions or openings in the iris stroma, most visible in light-colored irides. They reflect the complex trabecular architecture of the iris stroma.", clinical_significance: "Regular crypt patterns indicate normal iris architecture. Obliteration of crypts can occur in inflammatory conditions." } },
      ],
      sectors: Array.from({ length: 36 }, (_, i) => ({ angle: i * 10, intensity: 5 + Math.random() * 22 })),
      educational: { region: "Iris Stroma / Pupillary and Ciliary Zones", characteristics: "Normal iris morphology with well-defined collarette, regular stromal pattern (texture variance within normal range), and clear peripheral limbus.", pathophysiology: "No pathological process identified. Normal iris exhibits regular melanocyte distribution, intact sphincter and dilator muscles, and clear corneal limbus.", correlation: "Healthy iris findings. Routine ophthalmologic follow-up recommended as per age and risk factors." },
      metrics: { lischNoduleCount: 0, lischSuperiorCount: 0, lischInferiorCount: 0, pigmentMelaninIndex: 0.41, cryptDensityCount: 12, textureVariance: 18, kfRingScore: 0, pigmentDispersion: 0.08, overallRisk: 'Low', overallConfidence: 96 },
    },
  ];

  const scenario = scenarios[Math.floor(Math.random() * scenarios.length)];
  return { ...scenario, sectors: scenario.sectors };
}

// --- Mock Provider (instant, no API) ---

async function analyzeWithMock(): Promise<AnalyzeIrisResult> {
  await sleep(400); // Slight delay for realistic UX
  return { ...generateRichMockAnalysis(), usedMock: true };
}

// --- Gemini Provider (with exponential backoff & fallback) ---

async function analyzeWithGemini(base64Image: string): Promise<AnalyzeIrisResult> {
  const base64Data = base64Image.includes(',') ? base64Image.split(',')[1] : base64Image;
  const mimeType = base64Image.startsWith('data:image/png') ? 'image/png' : 'image/jpeg';

  const prompt = `You are the AI engine powering the Student Learning Page for an ophthalmology education platform.
Analyze this iris image for ophthalmology education.

Task:
1. Perform Advanced Iris Analysis: Apply deep segmentation to detect abnormal regions.
2. Simulate sector detection to highlight localized pathological areas.
3. Detect possible signs of: Neurofibromatosis Type 1 (Lisch nodules) or Wilson's Disease (Kayser-Fleischer ring).
4. Calculate confidence percentage for each disease.

Return ONLY a valid JSON object (no markdown, no code fences, no preamble) with this exact structure:
{
  "heatmap": [{"x": number, "y": number, "intensity": number, "label": string}],
  "sectors": [{"angle": number, "intensity": number}],
  "callouts": [{"x": number, "y": number, "text": string, "subtext": string, "teaching": {"title": string, "content": string, "clinical_significance": string}}],
  "diseases": [
    {"name": "Neurofibromatosis Type 1", "confidence": number, "risk": "Low", "description": string},
    {"name": "Wilson's Disease", "confidence": number, "risk": "Low", "description": string}
  ],
  "educational": {"region": string, "characteristics": string, "pathophysiology": string, "correlation": string}
}
Provide realistic educational data based on the image. Fill all fields. No patient identity info.`;

  let lastError: unknown = null;

  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    try {
      const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
      const contents = createUserContent([
        createPartFromText(prompt),
        createPartFromBase64(base64Data, mimeType),
      ]);

      const response = await ai.models.generateContent({
        model: 'gemini-2.0-flash',
        contents,
        config: { temperature: 0.3, maxOutputTokens: 4096, responseMimeType: 'application/json' },
      });

      const jsonText = (response.text || '').replace(/```json/g, '').replace(/```/g, '').trim();
      if (!jsonText) throw new Error('No response from AI');

      const data = JSON.parse(jsonText) as AnalysisResult;
      return { ...data, usedMock: false };
    } catch (err) {
      lastError = err;
      if (isQuotaError(err) && attempt < MAX_RETRIES - 1) {
        const delay = BASE_DELAY_MS * Math.pow(2, attempt);
        await sleep(delay);
      } else {
        break;
      }
    }
  }

  // Fallback to mock on quota or other failure
  if (isQuotaError(lastError)) {
    return { ...generateRichMockAnalysis(), usedMock: true };
  }
  throw lastError;
}

// --- Public API (Adapter entry point) ---

/**
 * Analyze an iris image. Uses mock by default; set VITE_USE_MOCK_ANALYZER=false for Gemini.
 * On 429 quota error, automatically falls back to mock and returns usedMock: true.
 */
export async function analyzeIris(base64Image: string): Promise<AnalyzeIrisResult> {
  if (USE_MOCK) {
    return analyzeWithMock();
  }

  if (!GEMINI_API_KEY) {
    return analyzeWithMock(); // No key → mock
  }

  try {
    return await analyzeWithGemini(base64Image);
  } catch (err) {
    // Any persistent failure → fallback to mock
    return { ...generateRichMockAnalysis(), usedMock: true };
  }
}
