/**
 * MetricsPanel.jsx — Quantitative Data Strip
 * 
 * Displays key iris metrics with animated counting numbers
 * and clinical progress bars.
 */

import React from 'react';
import { motion } from 'framer-motion';
import { CountingNumber } from '../CountingNumber';

export default function MetricsPanel({ prediction }) {

    const metrics = [
        { label: 'Lisch Nodule Count', value: prediction?.metrics?.lisch_count || 0, unit: 'NODULES', color: 'var(--clinical-red)' },
        { label: 'Melanin Index', value: (prediction?.metrics?.melanin_index || 0) * 100, unit: '%', color: 'var(--clinical-cyan)' },
        { label: 'Crypt Density', value: (prediction?.metrics?.crypt_density || 0) * 100, unit: '%', color: 'var(--clinical-cyan)' },
        { label: 'Texture Variance', value: (prediction?.metrics?.texture_variance || 0) * 100, unit: 'σ', color: '#8B5CF6' },
        { label: 'KF Ring Intensity', value: (prediction?.metrics?.kf_intensity || 0) * 100, unit: 'mU', color: 'var(--clinical-amber)' },
        { label: 'Confidence Score', value: (prediction?.confidence || 0) * 100, unit: '%', color: 'var(--clinical-emerald)' }
    ];

    return (
        <div className="w-full flex items-center justify-between gap-4 py-2">
            {metrics.map((m, i) => (
                <motion.div
                    key={m.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1, duration: 0.5 }}
                    className="flex-1 min-w-[120px] group"
                >
                    <div className="text-[9px] font-mono text-slate-500 uppercase tracking-widest mb-1 group-hover:text-slate-300 transition-colors">
                        {m.label}
                    </div>
                    <div className="flex items-baseline gap-1 mb-2">
                        <span className="text-xl font-bold text-white tracking-tighter tabular-nums">
                            <CountingNumber number={m.value} decimalPlaces={1} />
                        </span>
                        <span className="text-[10px] font-mono font-bold" style={{ color: m.color }}>
                            {m.unit}
                        </span>
                    </div>

                    {/* Tiny Progress Bar */}
                    <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${Math.min(100, m.value)}%` }}
                            transition={{ delay: i * 0.1 + 0.5, duration: 1 }}
                            className="h-full rounded-full"
                            style={{ backgroundColor: m.color, opacity: 0.6 }}
                        />
                    </div>
                </motion.div>
            ))}

            {/* AI Model Version Badge */}
            <div className="hidden lg:flex items-center gap-2 pl-8 border-l border-white/5">
                <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                <div className="flex flex-col">
                    <span className="text-[9px] font-mono text-slate-500">MODEL</span>
                    <span className="text-[10px] font-bold text-white">SWIN-T v4</span>
                </div>
            </div>
        </div>
    );
}
