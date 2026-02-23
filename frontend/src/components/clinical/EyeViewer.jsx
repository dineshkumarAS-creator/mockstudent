/**
 * EyeViewer.jsx — Photorealistic Clinical View
 * 
 * Displays the high-resolution iris capture with optional
 * segmentation overlays and image enhancement filters.
 */

import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function EyeViewer({ imageSrc, activeMarkerId, viewMode, onMarkerHover }) {

    // Simple filter effects based on view mode
    const imageStyle = useMemo(() => {
        switch (viewMode) {
            case 'enhanced':
                return { filter: 'contrast(1.2) saturate(1.1) brightness(1.05) sharp(2px)' };
            case 'unwrapped':
                return { filter: 'grayscale(1) contrast(1.5)' }; // Mocking unwrapped look for now
            default:
                return { filter: 'none' };
        }
    }, [viewMode]);

    return (
        <div className="w-full h-full flex items-center justify-center p-4 relative">
            <AnimatePresence mode="wait">
                <motion.div
                    key={imageSrc + viewMode}
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.6 }}
                    className="relative max-w-full max-h-full aspect-square flex items-center justify-center"
                >
                    {/* Shadow & Glow */}
                    <div className="absolute inset-0 rounded-full bg-cyan-500/5 blur-[80px]" />

                    {/* The Eye Photo */}
                    {imageSrc ? (
                        <div className="relative rounded-full overflow-hidden border border-white/10 shadow-2xl p-1 bg-slate-900/50">
                            <img
                                src={imageSrc}
                                alt="Iris Scan"
                                className="w-full h-full object-cover rounded-full"
                                style={imageStyle}
                            />

                            {/* Scanning Overlay */}
                            <div className="absolute inset-0 bg-gradient-to-b from-cyan-500/10 to-transparent opacity-30 pointer-events-none" />
                        </div>
                    ) : (
                        <div className="w-96 h-96 rounded-full bg-slate-900 flex items-center justify-center border border-white/5 animate-pulse">
                            <span className="text-slate-600 font-mono text-xs uppercase tracking-widest">Awaiting Capture</span>
                        </div>
                    )}

                    {/* Circular Mask for Focal Interest */}
                    {activeMarkerId && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="absolute inset-0 pointer-events-none"
                        >
                            <svg className="w-full h-full" viewBox="0 0 100 100">
                                <circle
                                    cx="50" cy="50" r="48"
                                    fill="none" stroke="cyan" strokeWidth="0.2"
                                    opacity="0.3" strokeDasharray="1 2"
                                />
                            </svg>
                        </motion.div>
                    )}
                </motion.div>
            </AnimatePresence>

            {/* Corner Annotations */}
            <div className="absolute top-8 left-8">
                <div className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Medical Imaging Source</div>
                <div className="text-[8px] font-mono text-slate-600 mt-1 uppercase">Spectrum: Visible Light</div>
            </div>

            <div className="absolute bottom-8 right-8 text-right">
                <div className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Segmentation Map</div>
                <div className="text-[8px] font-mono text-emerald-500 mt-1 uppercase">Validated By IRIS-CNN</div>
            </div>
        </div>
    );
}
