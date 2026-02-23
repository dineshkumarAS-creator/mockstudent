/**
 * BlueprintOverlay.jsx — Clinical Technical Schematic
 * 
 * Uses Konva.js to render a futuristic anatomical eye blueprint
 * with glowing pathology markers and leader lines.
 */

import React, { useMemo } from 'react';
import { Stage, Layer, Circle, Line, Text, Group, Arc } from 'react-konva';
import { motion } from 'framer-motion-3d'; // Note: regular Framer Motion for HTML, we use Konva for Canvas

export default function BlueprintOverlay({ activeId, onMarkerHover, disease, prediction }) {
    const stageWidth = 800;
    const stageHeight = 800;
    const cx = stageWidth / 2;
    const cy = stageHeight / 2;

    // Simulated findings from prediction if not present
    const markers = useMemo(() => {
        if (prediction?.findings) return prediction.findings;

        // Mock findings if backend doesn't provide them yet
        if (disease === 'neuro-iris') {
            return [
                { id: 'm1', label: 'Lisch Nodule (Inferior)', x: 0.42, y: 0.78, severity: 'high' },
                { id: 'm2', label: 'Pigment Dispersion', x: 0.65, y: 0.45, severity: 'medium' }
            ];
        } else if (disease === 'wilson') {
            return [
                { id: 'm1', label: 'KF Ring (Superior)', x: 0.5, y: 0.22, severity: 'high' },
                { id: 'm2', label: 'Descemet Deposition', x: 0.3, y: 0.3, severity: 'medium' }
            ];
        }
        return [];
    }, [disease, prediction]);

    return (
        <div className="w-full h-full flex items-center justify-center p-8">
            <div className="relative w-full aspect-square max-w-[650px] border border-cyan-500/10 rounded-full bg-[#03060C] shadow-[0_0_100px_rgba(6,182,212,0.05)]">

                {/* Konva Stage */}
                <Stage
                    width={650}
                    height={650}
                    className="absolute inset-0"
                    scaleX={650 / 800}
                    scaleY={650 / 800}
                >
                    <Layer>
                        {/* ── Technical Grid ────────────────────────────────── */}
                        <Circle x={cx} y={cy} radius={380} stroke="#1E293B" strokeWidth={1} dash={[10, 20]} />
                        <Circle x={cx} y={cy} radius={280} stroke="#334155" strokeWidth={1} />

                        {/* ── Anatomical Rings ──────────────────────────────── */}
                        {/* Limbus */}
                        <Circle
                            x={cx} y={cy} radius={220}
                            stroke="#06B6D4" strokeWidth={0.5}
                            opacity={0.3}
                        />
                        {/* Iris Outer */}
                        <Circle
                            x={cx} y={cy} radius={190}
                            stroke="#06B6D4" strokeWidth={1.5}
                            opacity={0.15}
                            shadowColor="#06B6D4" shadowBlur={10}
                        />
                        {/* Collarette */}
                        <Circle
                            x={cx} y={cy} radius={110}
                            stroke="#06B6D4" strokeWidth={0.5}
                            dash={[5, 10]} opacity={0.2}
                        />
                        {/* Pupil */}
                        <Circle
                            x={cx} y={cy} radius={65}
                            fill="#000" stroke="#06B6D4" strokeWidth={2}
                            opacity={0.8}
                        />

                        {/* ── Radial Texture ────────────────────────────────── */}
                        {Array.from({ length: 36 }).map((_, i) => (
                            <Line
                                key={i}
                                points={[
                                    cx + 65 * Math.cos(i * 10 * Math.PI / 180),
                                    cy + 65 * Math.sin(i * 10 * Math.PI / 180),
                                    cx + 190 * Math.cos(i * 10 * Math.PI / 180),
                                    cy + 190 * Math.sin(i * 10 * Math.PI / 180)
                                ]}
                                stroke="#06B6D4"
                                strokeWidth={0.5}
                                opacity={0.05}
                            />
                        ))}

                        {/* ── Diagnostic Markers ─────────────────────────────── */}
                        {markers.map((m, i) => {
                            const mx = m.x * stageWidth;
                            const my = m.y * stageHeight;
                            const isActive = activeId === m.id;
                            const color = m.severity === 'high' ? '#EF4444' : '#F59E0B';

                            // Leader Line Path
                            const labelX = mx > cx ? mx + 80 : mx - 80;
                            const labelY = my < cy ? my - 40 : my + 40;

                            return (
                                <Group
                                    key={m.id}
                                    onMouseEnter={() => onMarkerHover(m.id)}
                                    onMouseLeave={() => onMarkerHover(null)}
                                >
                                    {/* Pulse Ring */}
                                    <Circle
                                        x={mx} y={my} radius={isActive ? 18 : 12}
                                        stroke={color} strokeWidth={1} opacity={0.4}
                                    />

                                    {/* Core Dot */}
                                    <Circle
                                        x={mx} y={my} radius={isActive ? 6 : 4}
                                        fill={color} shadowBlur={isActive ? 20 : 0} shadowColor={color}
                                    />

                                    {/* Leader Line */}
                                    <Line
                                        points={[mx, my, labelX, labelY, labelX + (mx > cx ? 40 : -40), labelY]}
                                        stroke={color} strokeWidth={1} opacity={isActive ? 0.8 : 0.4}
                                    />

                                    {/* Annotation Text */}
                                    <Text
                                        x={mx > cx ? labelX + 5 : labelX - 115}
                                        y={labelY - 15}
                                        text={m.label.toUpperCase()}
                                        fontSize={9}
                                        fontFamily="'JetBrains Mono', monospace"
                                        fill={color}
                                        letterSpacing={1}
                                        opacity={isActive ? 1 : 0.6}
                                    />
                                </Group>
                            );
                        })}
                    </Layer>
                </Stage>

                {/* Legend Overlay (HTML) */}
                <div className="absolute top-8 right-8 text-right">
                    <div className="text-[10px] font-mono text-cyan-500 uppercase tracking-widest mb-1">Anatomy Schematics</div>
                    <div className="text-[8px] font-mono text-slate-600 uppercase">Layer: Frontal Stroma</div>
                </div>

                <div className="absolute bottom-8 left-8">
                    <div className="flex items-center gap-2 mb-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                        <span className="text-[10px] font-mono text-slate-500 uppercase">Live Analysis Linkage</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
