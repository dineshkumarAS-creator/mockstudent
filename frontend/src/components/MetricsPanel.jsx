/**
 * MetricsPanel.jsx
 *
 * Right sub-panel inside the blueprint view — vertical list of
 * quantitative iris metrics with animated counting bars.
 *
 * Each metric shows:
 *   - Label (e.g. "Texture Variance")
 *   - Animated numeric value counting up
 *   - Colour-coded status indicator
 *   - Thin scan bar that fills from 0 to measured %
 */

import { motion } from 'framer-motion';
import { CountingNumber } from './CountingNumber';

export default function MetricsPanel({ metrics, activeMarker, onMetricHover }) {
    if (!metrics?.length) return null;

    return (
        <div className="space-y-3">
            {metrics.map((m, i) => {
                const isActive = activeMarker?.id === m.id;
                const barPct = Math.round(m.barPct ?? (m.value / m.maxValue) * 100);
                const barColor =
                    m.severity === 'high' ? '#EF4444' :
                        m.severity === 'medium' ? '#F59E0B' : '#10B981';

                return (
                    <motion.div
                        key={m.id}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 + 0.3, duration: 0.5, ease: 'easeOut' }}
                        className={`blueprint-panel p-4 cursor-pointer transition-all duration-200 ${isActive ? 'border-[var(--crimson-400)]/50' : ''
                            }`}
                        style={isActive ? {
                            borderColor: 'rgba(239,68,68,0.35)',
                            boxShadow: '0 0 20px rgba(239,68,68,0.1)',
                        } : {}}
                        onMouseEnter={() => onMetricHover?.(m)}
                        onMouseLeave={() => onMetricHover?.(null)}
                    >
                        <div className="flex items-center justify-between mb-2">
                            {/* Label */}
                            <div className="flex items-center gap-2">
                                <div
                                    className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                                    style={{ backgroundColor: barColor, boxShadow: `0 0 6px ${barColor}` }}
                                />
                                <span className="text-label text-slate-400">{m.label}</span>
                            </div>
                            {/* Value */}
                            <div className="flex items-baseline gap-1">
                                <span
                                    className="text-mono font-bold text-base"
                                    style={{ color: isActive ? barColor : 'var(--teal-300)' }}
                                >
                                    <CountingNumber
                                        number={m.value}
                                        decimalPlaces={m.decimals ?? 0}
                                        duration={1400}
                                        delay={i * 100}
                                    />
                                </span>
                                {m.unit && (
                                    <span className="text-label text-slate-600">{m.unit}</span>
                                )}
                            </div>
                        </div>

                        {/* Scan bar */}
                        <div className="scan-bar">
                            <motion.div
                                className="scan-bar-fill"
                                initial={{ width: '0%' }}
                                animate={{ width: `${Math.min(barPct, 100)}%` }}
                                transition={{ delay: i * 0.1 + 0.5, duration: 1.0, ease: 'easeOut' }}
                                style={{ background: `linear-gradient(90deg, ${barColor}80, ${barColor})` }}
                            />
                        </div>

                        {/* Status label */}
                        <div className="flex justify-between mt-1.5">
                            <span className="text-label" style={{ color: barColor, opacity: 0.8 }}>
                                {m.statusLabel ?? m.severity?.toUpperCase()}
                            </span>
                            <span className="text-label text-slate-700">
                                NORMAL: {m.normalRange}
                            </span>
                        </div>
                    </motion.div>
                );
            })}
        </div>
    );
}
