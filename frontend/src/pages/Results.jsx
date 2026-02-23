/**
 * Results.jsx — IrisAI Clinical Workstation v2
 * 
 * Signature Screen: 50/50 Split View
 * Left: Photorealistic High-Res Eye
 * Right: Technical Blueprint (Konva-based)
 */

import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { usePredictionContext } from '../context/PredictionContext';
import axiosInstance from '../api/axios';
import { ArrowLeft, FileText, Share2, Check, Activity, Info } from 'lucide-react';


// Sub-components (Upgraded)
import EyeViewer from '../components/clinical/EyeViewer';
import BlueprintOverlay from '../components/clinical/BlueprintOverlay';
import MetricsPanel from '../components/clinical/MetricsPanel';
import TeachingPopover from '../components/clinical/TeachingPopover';
import ResultsViz from '../components/ResultsViz';
import RiskBadge from '../components/RiskBadge';

import { CountingNumber } from '../components/CountingNumber';

// ── Motion variants ──────────────────────────────────────────────────────────


// ── Motion variants ──────────────────────────────────────────────────────────
const viewportVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.15,
            delayChildren: 0.2
        }
    },
};

const panelVariants = {
    hidden: { opacity: 0, x: 20 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.8, ease: [0.2, 0.8, 0.2, 1] } },
};

export default function Results() {
    const { prediction } = usePredictionContext();
    const navigate = useNavigate();
    const [activeMarkerId, setActiveMarkerId] = useState(null);
    const [reportLoading, setReportLoading] = useState(false);
    const [viewMode, setViewMode] = useState('standard'); // standard | enhanced | unwrapped

    useEffect(() => {
        if (!prediction) navigate('/upload');
    }, [prediction, navigate]);

    const handleDownload = useCallback(async () => {
        if (!prediction?.prediction_id) return;
        setReportLoading(true);
        try {
            const res = await axiosInstance.get(
                `/api/v1/report/${prediction.prediction_id}`,
                { responseType: 'blob' }
            );
            const url = window.URL.createObjectURL(new Blob([res.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `IrisAI_Report_${prediction.prediction_id.slice(0, 8)}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (err) {
            console.error('Report download failed', err);
        } finally {
            setReportLoading(false);
        }
    }, [prediction]);

    if (!prediction) return null;

    const disease = prediction.top_disease;
    const confidence = (prediction.confidence * 100).toFixed(1);

    return (
        <motion.div
            className="min-h-screen bg-[#020408] flex flex-col overflow-hidden"
            initial="hidden"
            animate="visible"
            variants={viewportVariants}
        >
            {/* ── Header: Clinical Console ────────────────────────────────────── */}
            <header className="h-20 border-b border-white/5 bg-slate-900/40 backdrop-blur-xl px-8 flex items-center justify-between z-50">
                <div className="flex items-center gap-6">
                    <button
                        onClick={() => navigate('/upload')}
                        className="text-slate-400 hover:text-white transition-colors p-2 hover:bg-white/5 rounded-full"
                    >
                        <ArrowLeft size={18} />
                    </button>


                    <div>
                        <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent italic">
                            OcularAI <span className="text-[10px] font-mono text-cyan-500 ml-2 tracking-widest uppercase">Clinical Diagnosis v4.0</span>
                        </h1>
                        <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mt-1">
                            Patient ID: #IR-{prediction.prediction_id?.slice(0, 8) || 'MOCK'} — Global Screening
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div className="hidden lg:flex flex-col items-end mr-4">
                        <span className="text-[10px] font-mono text-slate-500 uppercase">Detection Result</span>
                        <span className="text-sm font-bold text-white uppercase tracking-tight">
                            {disease === 'neuro-iris' ? 'NF1 (Lisch Nodules)' : disease === 'wilson' ? "Wilson's Disease" : 'Healthy Iris'}
                        </span>
                    </div>
                    <RiskBadge level={prediction.risk_level} size="md" />
                    <button
                        onClick={handleDownload}
                        disabled={reportLoading}
                        className="btn-clinical btn-clinical-primary text-xs flex items-center gap-2"
                    >
                        {reportLoading ? 'GENERATING...' : <><FileText size={14} /> EXPORT PDF</>}
                    </button>

                </div>
            </header>

            {/* ── Main Viewport: 50/50 Clinical Split ─────────────────────────── */}
            <main className="flex-1 flex flex-col lg:flex-row overflow-hidden relative">

                {/* LEFT: EyeViewer (Photorealistic Side) */}
                <section className="w-full lg:w-1/2 relative bg-[#010204] border-r border-white/5 group overflow-hidden">
                    <EyeViewer
                        imageSrc={prediction.image_url}
                        activeMarkerId={activeMarkerId}
                        viewMode={viewMode}
                        onMarkerHover={setActiveMarkerId}
                    />

                    {/* View Mode Controls */}
                    <div className="absolute bottom-8 left-8 flex gap-2">
                        {['standard', 'enhanced', 'unwrapped'].map(mode => (
                            <button
                                key={mode}
                                onClick={() => setViewMode(mode)}
                                className={`px-4 py-1.5 rounded-full text-[9px] font-bold uppercase tracking-widest transition-all border ${viewMode === mode
                                    ? 'bg-cyan-500 border-cyan-400 text-slate-950 shadow-[0_0_15px_rgba(6,182,212,0.4)]'
                                    : 'bg-slate-900/60 border-white/10 text-slate-400 hover:border-white/20'
                                    }`}
                            >
                                {mode}
                            </button>
                        ))}
                    </div>
                </section>

                {/* RIGHT: BlueprintOverlay (Technical Side) */}
                <section className="w-full lg:w-1/2 bg-[#020408] relative clinical-bg overflow-hidden">
                    <BlueprintOverlay
                        activeId={activeMarkerId}
                        onMarkerHover={setActiveMarkerId}
                        disease={disease}
                        prediction={prediction}
                    />

                    {/* Floating Diagnostic Data Viz */}
                    <div className="absolute top-8 left-8 pointer-events-none">
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 1 }}
                            className="bg-slate-900/40 backdrop-blur-md p-6 rounded-3xl border border-white/5 pointer-events-auto"
                        >
                            <ResultsViz
                                scores={prediction.all_scores}
                                topDisease={prediction.top_disease}
                                size={200}
                            />
                        </motion.div>
                    </div>
                </section>


                {/* Overlaid Teaching Popover */}
                <AnimatePresence>
                    {activeMarkerId && (
                        <TeachingPopover
                            markerId={activeMarkerId}
                            onClose={() => setActiveMarkerId(null)}
                            prediction={prediction}
                        />
                    )}
                </AnimatePresence>
            </main>

            {/* ── Footer: Data Telemetry Strip ─────────────────────────────── */}
            <footer className="h-24 border-t border-white/5 bg-slate-950/80 backdrop-blur-2xl flex items-center px-8">
                <div className="max-w-[1400px] w-full mx-auto">
                    <MetricsPanel prediction={prediction} />
                </div>
            </footer>

            {/* Cinematic Scan Line */}
            <div className="absolute inset-0 pointer-events-none z-[100] border-l border-cyan-500/10 animate-scan-sweep" />
        </motion.div >
    );
}
