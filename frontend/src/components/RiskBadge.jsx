/**
 * RiskBadge.jsx
 *
 * Animated, clinical-grade risk indicator.
 * Leverages v2 design tokens for semantic coloring.
 */

import { motion } from 'framer-motion';

const LEVEL_CONFIG = {
    High: {
        label: 'DANGER / HIGH RISK',
        color: 'var(--clinical-red)',
        bg: 'rgba(239, 68, 68, 0.1)',
        border: 'var(--clinical-red-glow)',
        pulse: true,
    },
    Medium: {
        label: 'WARNING / ELEVATED',
        color: 'var(--clinical-amber)',
        bg: 'rgba(245, 158, 11, 0.1)',
        border: 'rgba(245, 158, 11, 0.2)',
        pulse: false,
    },
    Low: {
        label: 'NORMAL / STABLE',
        color: 'var(--clinical-emerald)',
        bg: 'rgba(16, 185, 129, 0.1)',
        border: 'rgba(16, 185, 129, 0.2)',
        pulse: false,
    },
};

const SIZE = {
    sm: { px: '0.4rem 0.8rem', text: '8px', dot: 4 },
    md: { px: '0.5rem 1.2rem', text: '9px', dot: 6 },
    lg: { px: '0.75rem 1.5rem', text: '11px', dot: 8 },
};

export default function RiskBadge({ level = 'Low', size = 'md' }) {
    const cfg = LEVEL_CONFIG[level] ?? LEVEL_CONFIG.Low;
    const sz = SIZE[size] ?? SIZE.md;

    return (
        <motion.div
            className="flex items-center rounded-full font-bold select-none border backdrop-blur-md"
            style={{
                padding: sz.px,
                fontSize: sz.text,
                color: cfg.color,
                background: cfg.bg,
                borderColor: cfg.border,
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                fontFamily: 'var(--font-mono)',
                boxShadow: `0 4px 12px ${cfg.bg}`,
            }}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
        >
            <div className="relative mr-3" style={{ width: sz.dot, height: sz.dot }}>
                <div
                    className="absolute inset-0 rounded-full"
                    style={{ backgroundColor: cfg.color }}
                />
                {cfg.pulse && (
                    <motion.div
                        className="absolute inset-0 rounded-full"
                        style={{ backgroundColor: cfg.color }}
                        animate={{ scale: [1, 2.5], opacity: [0.6, 0] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                    />
                )}
            </div>
            {cfg.label}
        </motion.div>
    );
}
