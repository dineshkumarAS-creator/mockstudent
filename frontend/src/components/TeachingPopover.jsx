/**
 * TeachingPopover.jsx
 *
 * Educational popover that appears when a blueprint marker is clicked/hovered.
 * Explains the clinical significance of each finding in plain language.
 */

import { useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function TeachingPopover({ marker, onClose, anchor }) {
    const ref = useRef(null);

    // Click-outside to close
    useEffect(() => {
        const handler = (e) => {
            if (ref.current && !ref.current.contains(e.target)) onClose();
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, [onClose]);

    if (!marker) return null;

    const severityColor = {
        high: 'var(--crimson-400)',
        medium: 'var(--amber-400)',
        low: 'var(--emerald-400)',
    }[marker.severity] || 'var(--teal-400)';

    return (
        <AnimatePresence>
            <motion.div
                ref={ref}
                key={marker.id}
                className="absolute z-50 w-72 blueprint-panel p-5 shadow-2xl"
                style={{
                    top: (anchor?.y ?? 50) + '%',
                    left: (anchor?.x ?? 50) + '%',
                    transform: 'translate(-50%, -110%)',
                    border: `1px solid ${severityColor}40`,
                    boxShadow: `0 0 30px ${severityColor}20, 0 20px 60px rgba(0,0,0,0.7)`,
                }}
                initial={{ opacity: 0, scale: 0.88, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.88, y: 10 }}
                transition={{ type: 'spring', stiffness: 400, damping: 28 }}
            >
                {/* Close */}
                <button
                    onClick={onClose}
                    className="absolute top-3 right-3 w-6 h-6 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-500 hover:text-slate-300 transition-all text-xs"
                >
                    ✕
                </button>

                {/* Header */}
                <div className="flex items-start gap-3 mb-4">
                    <div
                        className="w-3 h-3 rounded-full flex-shrink-0 mt-1"
                        style={{ backgroundColor: severityColor, boxShadow: `0 0 8px ${severityColor}` }}
                    />
                    <div>
                        <div className="text-label mb-1" style={{ color: severityColor }}>
                            {marker.region} · {marker.severity?.toUpperCase()} CONFIDENCE
                        </div>
                        <h4 className="text-white font-bold text-sm leading-tight">{marker.label}</h4>
                    </div>
                </div>

                {/* Measured value */}
                <div
                    className="rounded-xl p-3 mb-4 border"
                    style={{ background: `${severityColor}0D`, borderColor: `${severityColor}20` }}
                >
                    <div className="flex items-baseline gap-2">
                        <span
                            className="text-mono text-2xl font-bold"
                            style={{ color: severityColor }}
                        >
                            {marker.value}
                        </span>
                        <span className="text-label text-slate-500">{marker.unit}</span>
                    </div>
                    <div className="text-label text-slate-600 mt-1">MEASURED VALUE</div>
                </div>

                {/* Teaching content */}
                <div className="space-y-3">
                    <div>
                        <div className="text-label text-[var(--teal-400)] mb-1">WHAT IS THIS?</div>
                        <p className="text-slate-300 text-xs leading-relaxed">{marker.what}</p>
                    </div>
                    <div>
                        <div className="text-label text-[var(--teal-400)] mb-1">CLINICAL SIGNIFICANCE</div>
                        <p className="text-slate-300 text-xs leading-relaxed">{marker.significance}</p>
                    </div>
                    {marker.action && (
                        <div
                            className="rounded-lg p-2.5 border text-xs leading-relaxed"
                            style={{
                                background: 'rgba(239,68,68,0.06)',
                                borderColor: 'rgba(239,68,68,0.15)',
                                color: '#FCA5A5',
                            }}
                        >
                            <span className="font-bold">Recommended: </span>{marker.action}
                        </div>
                    )}
                </div>

                {/* Pointer arrow */}
                <div
                    className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 rotate-45"
                    style={{
                        background: 'var(--iris-navy)',
                        border: `1px solid ${severityColor}40`,
                        borderTop: 'none',
                        borderLeft: 'none',
                    }}
                />
            </motion.div>
        </AnimatePresence>
    );
}
