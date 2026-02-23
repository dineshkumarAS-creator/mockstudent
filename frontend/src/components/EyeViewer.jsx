/**
 * EyeViewer.jsx
 *
 * Left panel of the split-screen Results view.
 * Shows the original uploaded iris photo with:
 *   - Cinematic sharpen-reveal animation (blur → sharp via CSS filter)
 *   - Segmentation overlay ring drawn on canvas
 *   - Highlight flash when a marker on the right panel is hovered
 *   - Toggle: Original | AI-Enhanced | Polar (placeholder)
 */

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const VIEW_MODES = ['Original', 'Enhanced', 'Segmented'];

export default function EyeViewer({ imageSrc, segmentation, activeMarker, disease }) {
    const [viewMode, setViewMode] = useState('Original');
    const [imageLoaded, setImageLoaded] = useState(false);
    const canvasRef = useRef(null);
    const imgRef = useRef(null);

    // Draw segmentation ring on canvas overlay when image loads
    useEffect(() => {
        if (!imageLoaded || !canvasRef.current || !imgRef.current) return;
        const canvas = canvasRef.current;
        const img = imgRef.current;
        const ctx = canvas.getContext('2d');

        canvas.width = img.offsetWidth;
        canvas.height = img.offsetHeight;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (!segmentation) return;

        const cx = canvas.width * 0.5;
        const cy = canvas.height * 0.5;
        const rx = canvas.width * 0.38;
        const ry = canvas.height * 0.38;

        // Outer dashed ring
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx + 14, ry + 14, 0, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(6,182,212,0.25)';
        ctx.lineWidth = 1;
        ctx.setLineDash([6, 5]);
        ctx.stroke();
        ctx.setLineDash([]);

        // Main iris boundary ring
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(6,182,212,0.6)';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Pupil ring
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx * 0.28, ry * 0.28, 0, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(6,182,212,0.4)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Cardinal tick marks
        const ticks = [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2];
        ticks.forEach(angle => {
            const cos = Math.cos(angle);
            const sin = Math.sin(angle);
            ctx.beginPath();
            ctx.moveTo(cx + (rx - 6) * cos, cy + (ry - 6) * sin);
            ctx.lineTo(cx + (rx + 10) * cos, cy + (ry + 10) * sin);
            ctx.strokeStyle = 'rgba(6,182,212,0.5)';
            ctx.lineWidth = 1.5;
            ctx.stroke();
        });

        // Crosshair center
        ctx.beginPath();
        ctx.moveTo(cx - 12, cy); ctx.lineTo(cx + 12, cy);
        ctx.moveTo(cx, cy - 12); ctx.lineTo(cx, cy + 12);
        ctx.strokeStyle = 'rgba(6,182,212,0.35)';
        ctx.lineWidth = 1;
        ctx.stroke();
    }, [imageLoaded, segmentation, viewMode]);

    // Highlight flash when a marker is active
    const ringColor = activeMarker ? 'rgba(239,68,68,0.6)' : 'rgba(6,182,212,0.6)';

    return (
        <div className="flex flex-col h-full gap-4">
            {/* View mode tabs */}
            <div className="flex items-center gap-1 p-1 rounded-xl bg-black/30 border border-white/5 w-fit">
                {VIEW_MODES.map(mode => (
                    <button
                        key={mode}
                        onClick={() => setViewMode(mode)}
                        className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all duration-200 ${viewMode === mode
                                ? 'bg-[var(--teal-500)] text-white shadow-md'
                                : 'text-slate-500 hover:text-slate-300'
                            }`}
                    >
                        {mode}
                    </button>
                ))}
            </div>

            {/* Image container */}
            <div className="relative flex-1 min-h-0 rounded-2xl overflow-hidden bg-black border border-white/5">
                {/* Loading shimmer */}
                {!imageLoaded && (
                    <div className="absolute inset-0 bg-[var(--iris-surface)] animate-pulse" />
                )}

                {/* The iris photo */}
                <motion.img
                    ref={imgRef}
                    src={imageSrc || '/demo-iris.jpg'}
                    alt="Uploaded iris photograph"
                    className="w-full h-full object-cover"
                    style={{
                        filter: viewMode === 'Enhanced'
                            ? 'contrast(1.25) saturate(1.15) brightness(1.05)'
                            : viewMode === 'Segmented'
                                ? 'brightness(0.7) saturate(0.5)'
                                : 'none',
                    }}
                    initial={{ filter: 'blur(12px)', opacity: 0 }}
                    animate={{ filter: 'blur(0px)', opacity: 1 }}
                    transition={{ duration: 1.2, ease: 'easeOut' }}
                    onLoad={() => setImageLoaded(true)}
                />

                {/* Canvas overlay for segmentation ring */}
                <canvas
                    ref={canvasRef}
                    className="absolute inset-0 w-full h-full pointer-events-none"
                    style={{ mixBlendMode: 'screen' }}
                />

                {/* Active marker highlight flash */}
                <AnimatePresence>
                    {activeMarker && (
                        <motion.div
                            key="highlight"
                            className="absolute inset-0 pointer-events-none rounded-2xl"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.3 }}
                            style={{
                                background: 'radial-gradient(ellipse 50% 50% at 50% 50%, rgba(239,68,68,0.12) 0%, transparent 70%)',
                                boxShadow: 'inset 0 0 40px rgba(239,68,68,0.15)',
                            }}
                        />
                    )}
                </AnimatePresence>

                {/* Scanning line animation */}
                <div
                    className="absolute left-0 right-0 h-px pointer-events-none animate-scan-sweep"
                    style={{
                        background: 'linear-gradient(90deg, transparent, rgba(6,182,212,0.4), transparent)',
                        top: '0%',
                    }}
                />

                {/* Corner brackets — radiology workstation aesthetic */}
                {['top-2 left-2', 'top-2 right-2', 'bottom-2 left-2', 'bottom-2 right-2'].map((pos, i) => (
                    <div
                        key={i}
                        className={`absolute ${pos} w-5 h-5 pointer-events-none`}
                        style={{
                            borderTop: i < 2 ? '2px solid rgba(6,182,212,0.5)' : 'none',
                            borderBottom: i >= 2 ? '2px solid rgba(6,182,212,0.5)' : 'none',
                            borderLeft: i % 2 === 0 ? '2px solid rgba(6,182,212,0.5)' : 'none',
                            borderRight: i % 2 === 1 ? '2px solid rgba(6,182,212,0.5)' : 'none',
                        }}
                    />
                ))}

                {/* Labels */}
                <div className="absolute top-3 left-1/2 -translate-x-1/2 pointer-events-none">
                    <div className="text-label text-[var(--teal-400)] opacity-60">12h</div>
                </div>
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 pointer-events-none">
                    <div className="text-label text-[var(--teal-400)] opacity-60">6h</div>
                </div>
                <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
                    <div className="text-label text-[var(--teal-400)] opacity-60">9h</div>
                </div>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                    <div className="text-label text-[var(--teal-400)] opacity-60">3h</div>
                </div>
            </div>

            {/* Bottom metadata strip */}
            <div className="flex items-center justify-between px-1">
                <span className="text-label text-slate-600">IRIS PHOTOGRAPH</span>
                <span className="text-label text-slate-600">
                    {disease?.toUpperCase() || 'PENDING'} · CLINICAL SCREEN
                </span>
            </div>
        </div>
    );
}
