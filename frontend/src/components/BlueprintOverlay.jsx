/**
 * BlueprintOverlay.jsx
 *
 * Right panel of the split-screen Results view.
 *
 * Renders a SCALABLE SVG schematic of the iris with:
 *   - Anatomical wireframe (stroma layers, collarette, pupil, limbus)
 *   - Glowing pathology markers that "draw on" with staggered Framer Motion
 *   - Leader lines from marker dots to annotation labels
 *   - Click/hover → open TeachingPopover
 *   - Background blueprint grid (handled by CSS on .blueprint-panel)
 *   - Rotating crosshair rings for the sci-fi diagnostic aesthetic
 */

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import TeachingPopover from './TeachingPopover';

const SVG_W = 500;
const SVG_H = 500;
const CX = SVG_W / 2;   // 250
const CY = SVG_H / 2;   // 250

// Iris anatomy radii (in SVG units)
const R_LIMBUS = 215;  // outer cornea boundary
const R_IRIS_OUTER = 190;  // iris outer edge
const R_COLLARETTE = 110;  // collarette circle
const R_PUPIL = 65;   // pupil

export default function BlueprintOverlay({ markers = [], primaryColor = '#06B6D4', disease }) {
    const [activeMarker, setActiveMarker] = useState(null);
    const [popoverAnchor, setPopoverAnchor] = useState(null);

    const handleMarkerClick = useCallback((marker, e) => {
        if (activeMarker?.id === marker.id) {
            setActiveMarker(null);
            setPopoverAnchor(null);
        } else {
            setActiveMarker(marker);
            // anchor relative to the SVG container
            const rect = e.currentTarget.closest('svg').getBoundingClientRect();
            const pct = {
                x: ((marker.x / 100) * rect.width / rect.width) * 100,
                y: ((marker.y / 100) * rect.height / rect.height) * 100,
            };
            setPopoverAnchor(pct);
        }
    }, [activeMarker]);

    const teal = '#06B6D4';

    return (
        <div className="relative h-full flex flex-col">
            {/* Header strip */}
            <div className="flex items-center justify-between mb-3 px-1">
                <div className="text-label text-[var(--teal-400)]">ANATOMICAL SCHEMATIC</div>
                <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-[var(--crimson-400)] animate-pulse" />
                    <span className="text-label text-slate-500">
                        {markers.length} FINDING{markers.length !== 1 ? 'S' : ''}
                    </span>
                </div>
            </div>

            {/* SVG Blueprint */}
            <div className="relative flex-1 min-h-0">
                <svg
                    viewBox={`0 0 ${SVG_W} ${SVG_H}`}
                    className="w-full h-full"
                    style={{ maxHeight: '420px' }}
                >
                    {/* ── Background grid dots ───────────────────────────── */}
                    <defs>
                        <pattern id="bp-grid" width="20" height="20" patternUnits="userSpaceOnUse">
                            <circle cx="10" cy="10" r="0.8" fill="rgba(32,72,140,0.3)" />
                        </pattern>
                        {/* Radial fade mask */}
                        <radialGradient id="fade-mask" cx="50%" cy="50%" r="50%">
                            <stop offset="60%" stopColor="white" stopOpacity="1" />
                            <stop offset="100%" stopColor="white" stopOpacity="0" />
                        </radialGradient>
                        <mask id="circle-mask">
                            <rect width={SVG_W} height={SVG_H} fill="url(#fade-mask)" />
                        </mask>
                        {/* Crimson glow filter */}
                        <filter id="marker-glow">
                            <feGaussianBlur stdDeviation="3" result="blur" />
                            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
                        </filter>
                    </defs>

                    <rect width={SVG_W} height={SVG_H} fill="url(#bp-grid)" mask="url(#circle-mask)" />

                    {/* ── Anatomical rings ───────────────────────────────── */}

                    {/* Limbus boundary */}
                    <motion.circle
                        cx={CX} cy={CY} r={R_LIMBUS}
                        fill="none"
                        stroke="rgba(6,182,212,0.15)"
                        strokeWidth="1"
                        strokeDasharray="4 4"
                        initial={{ pathLength: 0, opacity: 0 }}
                        animate={{ pathLength: 1, opacity: 1 }}
                        transition={{ duration: 1.8, ease: 'easeOut' }}
                    />

                    {/* Iris outer */}
                    <motion.circle
                        cx={CX} cy={CY} r={R_IRIS_OUTER}
                        fill="none"
                        stroke={`${teal}40`}
                        strokeWidth="1.5"
                        initial={{ pathLength: 0, opacity: 0 }}
                        animate={{ pathLength: 1, opacity: 1 }}
                        transition={{ duration: 1.5, ease: 'easeOut', delay: 0.2 }}
                    />

                    {/* Iris stroma fill */}
                    <circle
                        cx={CX} cy={CY} r={R_IRIS_OUTER}
                        fill="rgba(6,182,212,0.02)"
                    />

                    {/* Collarette */}
                    <motion.circle
                        cx={CX} cy={CY} r={R_COLLARETTE}
                        fill="none"
                        stroke={`${teal}30`}
                        strokeWidth="1"
                        strokeDasharray="8 5"
                        initial={{ pathLength: 0, opacity: 0 }}
                        animate={{ pathLength: 1, opacity: 1 }}
                        transition={{ duration: 1.2, ease: 'easeOut', delay: 0.4 }}
                    />

                    {/* Pupil fill */}
                    <circle cx={CX} cy={CY} r={R_PUPIL} fill="rgba(0,0,0,0.7)" />
                    <motion.circle
                        cx={CX} cy={CY} r={R_PUPIL}
                        fill="none"
                        stroke={`${teal}60`}
                        strokeWidth="2"
                        initial={{ pathLength: 0, opacity: 0 }}
                        animate={{ pathLength: 1, opacity: 1 }}
                        transition={{ duration: 1.0, ease: 'easeOut', delay: 0.6 }}
                    />

                    {/* Pupil highlight reflection */}
                    <ellipse cx={CX - 16} cy={CY - 18} rx={10} ry={7}
                        fill="rgba(255,255,255,0.06)" />

                    {/* Rotating diagnostic ring */}
                    <motion.circle
                        cx={CX} cy={CY} r={R_IRIS_OUTER + 22}
                        fill="none"
                        stroke={`${teal}15`}
                        strokeWidth="1"
                        strokeDasharray="3 17"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
                        style={{ transformOrigin: `${CX}px ${CY}px` }}
                    />

                    {/* Counter-rotating inner ring */}
                    <motion.circle
                        cx={CX} cy={CY} r={R_PUPIL - 12}
                        fill="none"
                        stroke={`${teal}20`}
                        strokeWidth="1"
                        strokeDasharray="2 8"
                        animate={{ rotate: -360 }}
                        transition={{ duration: 16, repeat: Infinity, ease: 'linear' }}
                        style={{ transformOrigin: `${CX}px ${CY}px` }}
                    />

                    {/* Cardinal crosshairs */}
                    {[[CX, CY - R_LIMBUS - 8, CX, CY - R_IRIS_OUTER + 5],
                    [CX, CY + R_IRIS_OUTER - 5, CX, CY + R_LIMBUS + 8],
                    [CX - R_LIMBUS - 8, CY, CX - R_IRIS_OUTER + 5, CY],
                    [CX + R_IRIS_OUTER - 5, CY, CX + R_LIMBUS + 8, CY]].map(([x1, y1, x2, y2], i) => (
                        <line key={i} x1={x1} y1={y1} x2={x2} y2={y2}
                            stroke={`${teal}40`} strokeWidth="1" />
                    ))}

                    {/* Iris stroma radial texture lines */}
                    {Array.from({ length: 36 }, (_, i) => {
                        const angle = (i * 10 * Math.PI) / 180;
                        const cos = Math.cos(angle);
                        const sin = Math.sin(angle);
                        return (
                            <line key={i}
                                x1={CX + R_PUPIL * cos} y1={CY + R_PUPIL * sin}
                                x2={CX + R_IRIS_OUTER * cos} y2={CY + R_IRIS_OUTER * sin}
                                stroke={`${teal}08`}
                                strokeWidth="0.8"
                            />
                        );
                    })}

                    {/* Anatomy labels */}
                    {[
                        { r: R_LIMBUS + 14, label: 'LIMBUS', angle: -55 },
                        { r: R_IRIS_OUTER - 30, label: 'STROMA', angle: 30 },
                        { r: R_COLLARETTE - 20, label: 'COLLARETTE', angle: -120 },
                        { r: R_PUPIL - 20, label: 'PUPIL', angle: 90 },
                    ].map(({ r, label, angle }) => {
                        const rad = (angle * Math.PI) / 180;
                        return (
                            <text key={label}
                                x={CX + r * Math.cos(rad)}
                                y={CY + r * Math.sin(rad)}
                                textAnchor="middle"
                                dominantBaseline="middle"
                                fontSize="7"
                                fontFamily="'JetBrains Mono', monospace"
                                fontWeight="600"
                                letterSpacing="1.5"
                                fill={`${teal}50`}
                            >
                                {label}
                            </text>
                        );
                    })}

                    {/* ── Pathology Markers ──────────────────────────────── */}
                    {markers.map((marker, i) => {
                        const mx = (marker.x / 100) * SVG_W;
                        const my = (marker.y / 100) * SVG_H;

                        // Leader line end-point (toward the label position)
                        const ldx = mx > CX ? mx + 32 : mx - 32;
                        const ldy = my < CY ? my - 22 : my + 22;

                        const isActive = activeMarker?.id === marker.id;
                        const mColor = marker.severity === 'high' ? '#EF4444' :
                            marker.severity === 'medium' ? '#F59E0B' : '#10B981';

                        return (
                            <motion.g
                                key={marker.id}
                                initial={{ opacity: 0, scale: 0 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 0.8 + i * 0.25, duration: 0.5, type: 'spring', stiffness: 300 }}
                                style={{ cursor: 'pointer' }}
                                onClick={(e) => handleMarkerClick(marker, e)}
                                onMouseEnter={() => setActiveMarker(marker)}
                                onMouseLeave={() => !isActive && setActiveMarker(null)}
                                filter="url(#marker-glow)"
                            >
                                {/* Outer ping ring */}
                                <motion.circle
                                    cx={mx} cy={my} r={14}
                                    fill="none"
                                    stroke={mColor}
                                    strokeWidth="1"
                                    opacity={0.3}
                                    animate={{ r: [14, 22], opacity: [0.3, 0] }}
                                    transition={{ duration: 2, repeat: Infinity, ease: 'easeOut', delay: i * 0.3 }}
                                />

                                {/* Leader line */}
                                <motion.line
                                    x1={mx} y1={my} x2={ldx} y2={ldy}
                                    stroke={mColor}
                                    strokeWidth="1"
                                    strokeOpacity={0.6}
                                    initial={{ pathLength: 0 }}
                                    animate={{ pathLength: 1 }}
                                    transition={{ delay: 1.0 + i * 0.25, duration: 0.4 }}
                                />

                                {/* Label box */}
                                <motion.g
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: 1.2 + i * 0.25 }}
                                >
                                    <rect
                                        x={mx > CX ? ldx + 4 : ldx - 84}
                                        y={ldy - 10}
                                        width={80} height={18}
                                        rx={4}
                                        fill={`${mColor}15`}
                                        stroke={`${mColor}30`}
                                        strokeWidth={0.5}
                                    />
                                    <text
                                        x={mx > CX ? ldx + 44 : ldx - 44}
                                        y={ldy + 4}
                                        textAnchor="middle"
                                        dominantBaseline="middle"
                                        fontSize="6"
                                        fontFamily="'JetBrains Mono', monospace"
                                        fontWeight="700"
                                        letterSpacing="0.8"
                                        fill={mColor}
                                    >
                                        {marker.label.substring(0, 18).toUpperCase()}
                                    </text>
                                </motion.g>

                                {/* Marker dot */}
                                <circle
                                    cx={mx} cy={my} r={4}
                                    fill={mColor}
                                    opacity={0.9}
                                />

                                {/* Inner core */}
                                <circle
                                    cx={mx} cy={my} r={2}
                                    fill="white"
                                    opacity={0.8}
                                />

                                {/* Active ring */}
                                {isActive && (
                                    <motion.circle
                                        cx={mx} cy={my} r={9}
                                        fill="none"
                                        stroke={mColor}
                                        strokeWidth="2"
                                        initial={{ scale: 0.5, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 0.8 }}
                                    />
                                )}
                            </motion.g>
                        );
                    })}

                    {/* ── Metric value annotations on the SVG ───────────── */}
                    {/* Top-right corner — coordinate display */}
                    <text x={SVG_W - 10} y={14} textAnchor="end"
                        fontSize="7" fontFamily="'JetBrains Mono', monospace"
                        fill={`${teal}35`} letterSpacing="1">
                        IRIS-SCHEMATIC v2.0
                    </text>

                    {/* Bottom-left corner — coord */}
                    <text x={10} y={SVG_H - 8} textAnchor="start"
                        fontSize="6" fontFamily="'JetBrains Mono', monospace"
                        fill={`${teal}30`}>
                        {disease ? disease.toUpperCase() : 'ANALYSIS'} · AI OVERLAY
                    </text>
                </svg>

                {/* Popover */}
                <AnimatePresence>
                    {activeMarker && (
                        <div
                            className="absolute pointer-events-none"
                            style={{ inset: 0 }}
                        >
                            <div className="pointer-events-auto" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}>
                                <TeachingPopover
                                    marker={activeMarker}
                                    onClose={() => setActiveMarker(null)}
                                    anchor={popoverAnchor ?? { x: activeMarker.x, y: activeMarker.y }}
                                />
                            </div>
                        </div>
                    )}
                </AnimatePresence>
            </div>

            {/* Footer hint */}
            <div className="mt-3 flex items-center gap-2 text-label text-slate-700 px-1">
                <span>○</span>
                <span>TAP ANY MARKER TO OPEN EDUCATIONAL GUIDE</span>
            </div>
        </div>
    );
}
