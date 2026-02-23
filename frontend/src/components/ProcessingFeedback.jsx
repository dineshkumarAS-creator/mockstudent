/**
 * ProcessingFeedback.jsx — Clinical Telemetry Scan
 * 
 * Animated feedback component that simulates high-speed 
 * medical data processing and feature extraction.
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const TASKS = [
    'Initializing Neural Engine...',
    'Calibrating Limbus Geometry...',
    'Deconvolving Stroma Patterns...',
    'Extracting Melanocytic Metrics...',
    'Detecting Copper Deposits...',
    'Finalizing Clinical Report...'
];

export default function ProcessingFeedback() {
    const [taskIndex, setTaskIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setTaskIndex(prev => (prev < TASKS.length - 1 ? prev + 1 : prev));
        }, 1200);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="w-full flex flex-col items-center py-12">
            {/* Pulsing Scan Ring */}
            <div className="relative w-40 h-40 mb-12">
                <motion.div
                    className="absolute inset-0 rounded-full border-2 border-cyan-500/20"
                    animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
                    transition={{ duration: 2, repeat: Infinity }}
                />
                <motion.div
                    className="absolute inset-4 rounded-full border border-cyan-500/40 border-t-cyan-500"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                />
                <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-2xl">🧬</span>
                </div>
            </div>

            {/* Task Telemetry */}
            <div className="space-y-6 w-full max-w-xs text-center">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={TASKS[taskIndex]}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="h-6"
                    >
                        <span className="text-[10px] font-mono font-bold text-cyan-500 uppercase tracking-[0.2em]">
                            {TASKS[taskIndex]}
                        </span>
                    </motion.div>
                </AnimatePresence>

                {/* Progress Bar */}
                <div className="space-y-2">
                    <div className="scan-bar">
                        <div
                            className="scan-bar-fill"
                            style={{ width: `${((taskIndex + 1) / TASKS.length) * 100}%` }}
                        />
                    </div>
                    <div className="flex justify-between text-[8px] font-mono text-slate-500">
                        <span>BYTE_STREAM: ACTIVE</span>
                        <span>{((taskIndex + 1) / TASKS.length * 100).toFixed(0)}%</span>
                    </div>
                </div>

                {/* Terminal Log Simulation */}
                <div className="p-4 rounded-lg bg-black/40 border border-white/5 text-left h-24 overflow-hidden font-mono text-[9px] text-slate-500 leading-relaxed">
                    <div className="animate-pulse">
                        &gt; CLN_ENG_LOAD: 0xFD29A<br />
                        &gt; MASK_CONF: 0.992<br />
                        &gt; FEAT_VEC_DIM: 1280<br />
                        &gt; RUN_INF: EFFECTIVE<br />
                        &gt; DATA_SYNCING...
                    </div>
                </div>
            </div>
        </div>
    );
}
