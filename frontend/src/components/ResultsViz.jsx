import { useRef, useEffect, useState } from 'react';

/**
 * ResultsViz — Animated donut chart + confidence visualization.
 * 
 * Features:
 *   - Animated donut chart with confidence-based color grading
 *   - Smooth spring-like animation on mount
 *   - Hover to highlight individual segments
 *   - Responsive SVG rendering
 *   - Accessibility: ARIA labels on all segments
 * 
 * Props:
 *   scores: { normal: 0.7, "neuro-iris": 0.2, wilson: 0.1 }
 *   topDisease: string
 *   size: number (SVG viewport size, default 280)
 */

const DISEASE_COLORS = {
    'normal': { color: '#34D399', bg: 'rgba(52, 211, 153, 0.1)', label: 'Normal' },
    'neuro-iris': { color: '#F59E0B', bg: 'rgba(245, 158, 11, 0.1)', label: 'Neuro-Iris (NF-1)' },
    'wilson': { color: '#F87171', bg: 'rgba(248, 113, 113, 0.1)', label: 'Wilson Disease' },
};

export default function ResultsViz({ scores, topDisease, size = 280 }) {
    const [animatedScores, setAnimatedScores] = useState({});
    const [hoveredSegment, setHoveredSegment] = useState(null);
    const animationRef = useRef(null);

    // Animate scores on mount
    useEffect(() => {
        if (!scores) return;

        const startTime = performance.now();
        const duration = 1200; // ms

        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            // Ease out cubic for smooth deceleration
            const eased = 1 - Math.pow(1 - progress, 3);

            const animated = {};
            Object.entries(scores).forEach(([key, value]) => {
                animated[key] = value * eased;
            });
            setAnimatedScores(animated);

            if (progress < 1) {
                animationRef.current = requestAnimationFrame(animate);
            }
        };

        animationRef.current = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(animationRef.current);
    }, [scores]);

    if (!scores) return null;

    const cx = size / 2;
    const cy = size / 2;
    const outerR = size / 2 - 20;
    const innerR = outerR * 0.65;
    const strokeWidth = outerR - innerR;
    const midR = (outerR + innerR) / 2;
    const circumference = 2 * Math.PI * midR;

    // Sort scores descending
    const sortedEntries = Object.entries(animatedScores).sort(([, a], [, b]) => b - a);
    let accumulatedAngle = 0;

    return (
        <div className="flex flex-col items-center gap-6">
            {/* Donut Chart */}
            <div className="relative" style={{ width: size, height: size }}>
                <svg
                    viewBox={`0 0 ${size} ${size}`}
                    className="w-full h-full"
                    role="img"
                    aria-label="Disease probability distribution chart"
                >
                    {/* Background ring */}
                    <circle
                        cx={cx} cy={cy} r={midR}
                        fill="none"
                        stroke="rgba(255,255,255,0.03)"
                        strokeWidth={strokeWidth}
                    />

                    {/* Segments */}
                    {sortedEntries.map(([disease, score]) => {
                        const dashLength = circumference * score;
                        const dashOffset = circumference * accumulatedAngle;
                        const info = DISEASE_COLORS[disease] || DISEASE_COLORS['normal'];
                        const isHovered = hoveredSegment === disease;
                        const isTop = disease === topDisease;

                        accumulatedAngle += score;

                        return (
                            <circle
                                key={disease}
                                cx={cx} cy={cy} r={midR}
                                fill="none"
                                stroke={info.color}
                                strokeWidth={isHovered ? strokeWidth + 8 : strokeWidth}
                                strokeLinecap="round"
                                strokeDasharray={`${dashLength} ${circumference - dashLength}`}
                                strokeDashoffset={-dashOffset}
                                transform={`rotate(-90 ${cx} ${cy})`}
                                opacity={hoveredSegment && !isHovered ? 0.3 : 1}
                                className="transition-all duration-300 cursor-pointer"
                                onMouseEnter={() => setHoveredSegment(disease)}
                                onMouseLeave={() => setHoveredSegment(null)}
                                role="graphics-symbol"
                                aria-label={`${info.label}: ${(score * 100).toFixed(1)}%`}
                            />
                        );
                    })}

                    {/* Inner glow */}
                    <circle
                        cx={cx} cy={cy} r={innerR - 2}
                        fill="none"
                        stroke="rgba(59, 130, 246, 0.05)"
                        strokeWidth="4"
                    />
                </svg>

                {/* Center text */}
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-xs text-slate-500 font-black uppercase tracking-widest mb-1">
                        {hoveredSegment
                            ? DISEASE_COLORS[hoveredSegment]?.label
                            : 'Top Finding'
                        }
                    </span>
                    <span className="text-3xl font-black text-white tabular-nums">
                        {((hoveredSegment ? scores[hoveredSegment] : scores[topDisease]) * 100).toFixed(1)}
                        <span className="text-lg text-slate-500">%</span>
                    </span>
                </div>
            </div>

            {/* Legend */}
            <div className="flex flex-wrap justify-center gap-4">
                {Object.entries(scores)
                    .sort(([, a], [, b]) => b - a)
                    .map(([disease, score]) => {
                        const info = DISEASE_COLORS[disease] || DISEASE_COLORS['normal'];
                        const isTop = disease === topDisease;
                        return (
                            <button
                                key={disease}
                                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all duration-200 border ${hoveredSegment === disease
                                        ? 'border-white/20 bg-white/5 scale-105'
                                        : 'border-transparent bg-transparent hover:bg-white/[0.03]'
                                    }`}
                                onMouseEnter={() => setHoveredSegment(disease)}
                                onMouseLeave={() => setHoveredSegment(null)}
                            >
                                <span
                                    className={`w-2.5 h-2.5 rounded-full ${isTop ? 'animate-pulse' : ''}`}
                                    style={{ backgroundColor: info.color }}
                                />
                                <span className={`text-xs font-bold ${isTop ? 'text-white' : 'text-slate-500'}`}>
                                    {info.label}
                                </span>
                                <span className="text-xs font-mono text-slate-600">
                                    {(score * 100).toFixed(1)}%
                                </span>
                            </button>
                        );
                    })}
            </div>
        </div>
    );
}
