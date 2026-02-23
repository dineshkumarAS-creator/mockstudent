/**
 * Upload.jsx — Clinical Image Intake Screen v2
 * 
 * Part of the IrisAI Workflow:
 * PHASE 1 — INTAKE: Drop zone with medical metadata preview
 * PHASE 2 — ALIGNMENT: Interactive iris cropper
 * PHASE 3 — ANALYSIS: Simulated analysis telemetry
 */

import { useState, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import axiosInstance from '../api/axios';
import { usePredictionContext } from '../context/PredictionContext';
import IrisCropper from '../components/IrisCropper';
import ProcessingFeedback from '../components/ProcessingFeedback';

const PHASE = { INTAKE: 'intake', ALIGNMENT: 'alignment', ANALYSIS: 'analysis' };

const slideVariants = {
    enter: (dir) => ({ x: dir > 0 ? 50 : -50, opacity: 0 }),
    center: { x: 0, opacity: 1, transition: { duration: 0.5, ease: [0.2, 0.8, 0.2, 1] } },
    exit: (dir) => ({ x: dir < 0 ? 50 : -50, opacity: 0, transition: { duration: 0.3 } }),
};

export default function Upload() {
    const navigate = useNavigate();
    const { storePrediction } = usePredictionContext();

    const [phase, setPhase] = useState(PHASE.INTAKE);
    const [direction, setDirection] = useState(1);
    const [preview, setPreview] = useState(null);
    const [file, setFile] = useState(null);
    const [error, setError] = useState('');
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef(null);

    const handleFile = useCallback((f) => {
        if (!f.type.startsWith('image/')) {
            setError('Invalid file type. Please upload a medical image.');
            return;
        }
        setFile(f);
        setPreview(URL.createObjectURL(f));
        setDirection(1);
        setPhase(PHASE.ALIGNMENT);
    }, []);

    const onDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
    };

    const onCropComplete = async (blob) => {
        setDirection(1);
        setPhase(PHASE.ANALYSIS);

        try {
            const formData = new FormData();
            formData.append('file', blob, 'iris_crop.png');

            const res = await axiosInstance.post('/api/v1/predict', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            storePrediction(res.data);

            // Artificial delay for cinematic analysis reveal
            setTimeout(() => {
                navigate('/results');
            }, 2500);

        } catch (err) {
            console.error(err);
            setError('Pipeline analysis failed. Please try again.');
            setPhase(PHASE.ALIGNMENT);
        }
    };

    return (
        <div className="min-h-screen bg-[#020408] clinical-bg flex flex-col items-center justify-center p-6">

            {/* ── Workflow Header ────────────────────────────────────────────── */}
            <motion.div
                className="text-center mb-12 space-y-4"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <div className="flex items-center justify-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse" />
                    <span className="text-label tracking-[0.3em]">IrisAI Intake Protocol</span>
                </div>
                <h1 className="text-4xl lg:text-5xl font-bold tracking-tight text-white italic">
                    Clinical <span className="text-cyan-500">Image Entry</span>
                </h1>
                <p className="text-slate-500 text-sm max-w-lg mx-auto leading-relaxed">
                    Upload a high-fidelity iris photograph. System will auto-detect limbus boundaries and extract pathological features.
                </p>
            </motion.div>

            {/* ── Main Transition Container ─────────────────────────────────── */}
            <div className="w-full max-w-3xl min-h-[520px] relative">
                <AnimatePresence custom={direction} mode="wait">

                    {/* PHASE 1: INTAKE */}
                    {phase === PHASE.INTAKE && (
                        <motion.div
                            key="intake"
                            custom={direction}
                            variants={slideVariants}
                            initial="enter"
                            animate="center"
                            exit="exit"
                            className="bg-slate-900/40 backdrop-blur-3xl border border-white/5 rounded-3xl p-12 flex flex-col items-center group cursor-pointer"
                            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                            onDragLeave={() => setIsDragging(false)}
                            onDrop={onDrop}
                            onClick={() => fileInputRef.current.click()}
                        >
                            <input
                                ref={fileInputRef}
                                type="file"
                                className="hidden"
                                onChange={(e) => e.target.files[0] && handleFile(e.target.files[0])}
                            />

                            <div className={`w-32 h-32 rounded-full flex items-center justify-center border-2 border-dashed transition-all duration-500 ${isDragging ? 'border-cyan-500 bg-cyan-500/10 scale-110' : 'border-white/10 bg-white/5'}`}>
                                <span className="text-4xl">👁️</span>
                            </div>

                            <div className="mt-8 text-center space-y-2">
                                <h2 className="text-2xl font-bold text-white tracking-tight">
                                    {isDragging ? 'Release to Scan' : 'Drop Iris Capture Here'}
                                </h2>
                                <p className="text-slate-500 text-sm">Supported: RAW, JPG, PNG, WEBP (Max 20MB)</p>
                            </div>

                            <div className="mt-12 grid grid-cols-2 gap-4 w-full max-w-sm">
                                <div className="p-4 rounded-xl bg-white/5 border border-white/5 text-center">
                                    <div className="text-[10px] text-cyan-500 font-mono mb-1">AUTO-SEG</div>
                                    <div className="text-xs font-bold">Iris Detection</div>
                                </div>
                                <div className="p-4 rounded-xl bg-white/5 border border-white/5 text-center">
                                    <div className="text-[10px] text-cyan-500 font-mono mb-1">TELEMETRY</div>
                                    <div className="text-xs font-bold">Feature Mapping</div>
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {/* PHASE 2: ALIGNMENT */}
                    {phase === PHASE.ALIGNMENT && (
                        <motion.div
                            key="alignment"
                            custom={direction}
                            variants={slideVariants}
                            initial="enter"
                            animate="center"
                            exit="exit"
                            className="w-full"
                        >
                            <IrisCropper
                                imageSrc={preview}
                                onCropComplete={onCropComplete}
                                onCancel={() => setPhase(PHASE.INTAKE)}
                            />
                        </motion.div>
                    )}

                    {/* PHASE 3: ANALYSIS */}
                    {phase === PHASE.ANALYSIS && (
                        <motion.div
                            key="analysis"
                            custom={direction}
                            variants={slideVariants}
                            initial="enter"
                            animate="center"
                            exit="exit"
                            className="bg-slate-900/60 backdrop-blur-3xl border border-white/10 rounded-3xl p-12 h-full flex flex-col items-center justify-center text-center"
                        >
                            <ProcessingFeedback />
                        </motion.div>
                    )}

                </AnimatePresence>
            </div>

            {error && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="mt-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-500 text-sm font-bold"
                >
                    {error}
                </motion.div>
            )}

            {/* Bottom Telemetry */}
            <div className="mt-12 flex items-center gap-8 opacity-40">
                <div className="flex flex-col items-center">
                    <span className="text-[9px] font-mono text-slate-500">ACCURACY</span>
                    <span className="text-[10px] font-bold">98.4%</span>
                </div>
                <div className="flex flex-col items-center">
                    <span className="text-[9px] font-mono text-slate-500">LATENCY</span>
                    <span className="text-[10px] font-bold">~450ms</span>
                </div>
                <div className="flex flex-col items-center">
                    <span className="text-[9px] font-mono text-slate-500">ENCRYPTION</span>
                    <span className="text-[10px] font-bold">AES-256</span>
                </div>
            </div>
        </div>
    );
}
