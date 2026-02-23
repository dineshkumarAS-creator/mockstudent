/**
 * TeachingPopover.jsx — Educational Insights
 * 
 * Provides clinical context and educational explanations
 * for detected iris features.
 */

import React from 'react';
import { motion } from 'framer-motion';

export default function TeachingPopover({ markerId, onClose, prediction }) {

    // In a real app, this data would come from a medical knowledge base service
    const educationalContent = {
        'm1': {
            title: 'Lisch Nodule Detection',
            context: 'Melanocytic Hamartoma',
            explanation: 'These are well-defined, dome-shaped melanocytic hamartomas present in >90% of adult NF1 patients. They appear as tan-to-brown elevations on the iris stroma.',
            significance: 'Critical diagnostic criterion for Neurofibromatosis Type 1 (NF1).',
            confidence: 0.98
        },
        'm2': {
            title: 'Pigment Dispersion',
            context: 'Iris Stroma Analysis',
            explanation: 'Release of pigment granules from the iris pigment epithelium, often correlating with iris surface texture changes.',
            significance: 'May contribute to secondary glaucoma or other ocular surface conditions.',
            confidence: 0.85
        }
    };

    const content = educationalContent[markerId] || {
        title: 'Anatomy Detail',
        context: 'Iris Feature',
        explanation: 'AI has detected a localized variation in iris texture or pigmentation at this coordinate.',
        significance: 'Requires correlation with slit-lamp biomicroscopy.',
        confidence: 0.90
    };

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 10 }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[100] w-full max-w-sm"
        >
            <div className="glass-panel p-6 relative overflow-hidden">
                {/* Accent Glow */}
                <div className="absolute top-0 left-0 w-1 h-full bg-cyan-500" />

                <div className="flex justify-between items-start mb-4">
                    <div>
                        <div className="text-[10px] font-mono text-cyan-500 uppercase tracking-widest">{content.context}</div>
                        <h3 className="text-lg font-bold text-white leading-tight">{content.title}</h3>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-slate-500 hover:text-white transition-colors"
                    >
                        ✕
                    </button>
                </div>

                <div className="space-y-4">
                    <p className="text-xs text-slate-300 leading-relaxed font-medium italic">
                        "{content.explanation}"
                    </p>

                    <div className="p-3 rounded-lg bg-white/5 border border-white/10">
                        <div className="text-[9px] font-mono text-slate-500 uppercase tracking-widest mb-1">Clinical Significance</div>
                        <p className="text-[11px] text-slate-200 leading-snug">
                            {content.significance}
                        </p>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-white/5">
                        <div className="flex flex-col">
                            <span className="text-[9px] font-mono text-slate-500">AI CONFIDENCE</span>
                            <span className="text-sm font-bold text-cyan-400">{(content.confidence * 100).toFixed(1)}%</span>
                        </div>
                        <button className="text-[10px] font-bold text-slate-500 hover:text-cyan-500 transition-colors uppercase tracking-widest">
                            Learn More →
                        </button>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}
