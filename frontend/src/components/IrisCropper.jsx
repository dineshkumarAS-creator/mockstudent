/**
 * IrisCropper — Clinical Region Alignment Tool
 * 
 * Interactive canvas tool for precise iris and pupil boundary alignment.
 */

import React, { useRef, useState, useCallback, useEffect } from 'react';
import { motion } from 'framer-motion';

const CANVAS_SIZE = 512;

export default function IrisCropper({ imageSrc, onCropComplete, onCancel }) {
    const canvasRef = useRef(null);
    const imageRef = useRef(null);
    const [loaded, setLoaded] = useState(false);
    const [ellipse, setEllipse] = useState({ cx: 256, cy: 256, r: 100 });
    const [isDragging, setIsDragging] = useState(false);

    useEffect(() => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
            imageRef.current = img;
            setLoaded(true);
        };
        img.src = imageSrc;
    }, [imageSrc]);

    useEffect(() => {
        if (!loaded || !canvasRef.current || !imageRef.current) return;
        const ctx = canvasRef.current.getContext('2d');
        const img = imageRef.current;

        ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

        // Draw Image
        ctx.save();
        ctx.globalAlpha = 0.6;
        ctx.drawImage(img, 0, 0, CANVAS_SIZE, CANVAS_SIZE);
        ctx.restore();

        // Draw Darkened Overlay
        ctx.save();
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

        // Cut out the iris circle
        ctx.globalCompositeOperation = 'destination-out';
        ctx.beginPath();
        ctx.arc(ellipse.cx, ellipse.cy, ellipse.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Draw Clinical UI Guides
        ctx.strokeStyle = '#06B6D4';
        ctx.lineWidth = 2;
        ctx.setLineDash([10, 5]);
        ctx.beginPath();
        ctx.arc(ellipse.cx, ellipse.cy, ellipse.r, 0, Math.PI * 2);
        ctx.stroke();

        // Draw Crosshair
        ctx.setLineDash([]);
        ctx.strokeStyle = 'rgba(6, 182, 212, 0.4)';
        ctx.beginPath();
        ctx.moveTo(ellipse.cx - 20, ellipse.cy);
        ctx.lineTo(ellipse.cx + 20, ellipse.cy);
        ctx.moveTo(ellipse.cx, ellipse.cy - 20);
        ctx.lineTo(ellipse.cx, ellipse.cy + 20);
        ctx.stroke();

        // Drag Handle
        ctx.fillStyle = '#06B6D4';
        ctx.beginPath();
        ctx.arc(ellipse.cx + ellipse.r, ellipse.cy, 6, 0, Math.PI * 2);
        ctx.fill();

    }, [loaded, ellipse]);

    const handleInteraction = (e) => {
        if (!canvasRef.current) return;
        const rect = canvasRef.current.getBoundingClientRect();
        const clientX = e.clientX || (e.touches && e.touches[0].clientX);
        const clientY = e.clientY || (e.touches && e.touches[0].clientY);

        const x = (clientX - rect.left) * (CANVAS_SIZE / rect.width);
        const y = (clientY - rect.top) * (CANVAS_SIZE / rect.height);

        if (isDragging) {
            setEllipse(prev => ({ ...prev, cx: x, cy: y }));
        }
    };

    const handleConfirm = () => {
        if (!imageRef.current) return;
        const cropCanvas = document.createElement('canvas');
        cropCanvas.width = ellipse.r * 2;
        cropCanvas.height = ellipse.r * 2;
        const ctx = cropCanvas.getContext('2d');

        ctx.beginPath();
        ctx.arc(ellipse.r, ellipse.r, ellipse.r, 0, Math.PI * 2);
        ctx.clip();

        const img = imageRef.current;
        const scale = img.naturalWidth / CANVAS_SIZE;
        ctx.drawImage(
            img,
            (ellipse.cx - ellipse.r) * scale,
            (ellipse.cy - ellipse.r) * scale,
            (ellipse.r * 2) * scale,
            (ellipse.r * 2) * scale,
            0, 0, ellipse.r * 2, ellipse.r * 2
        );

        cropCanvas.toBlob(onCropComplete, 'image/png');
    };

    return (
        <div className="bg-slate-900/60 p-8 rounded-3xl border border-white/5 space-y-6">
            <div className="flex justify-between items-center mb-4">
                <div>
                    <h2 className="text-xl font-bold text-white">Iris Alignment</h2>
                    <p className="text-xs text-slate-500 font-mono tracking-tight uppercase">Manual ROI Calibration</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => setEllipse(p => ({ ...p, r: Math.max(40, p.r - 10) }))}
                        className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
                    >
                        -
                    </button>
                    <button
                        onClick={() => setEllipse(p => ({ ...p, r: Math.min(200, p.r + 10) }))}
                        className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
                    >
                        +
                    </button>
                </div>
            </div>

            <div className="relative aspect-square max-w-[512px] mx-auto rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
                <canvas
                    ref={canvasRef}
                    width={512}
                    height={512}
                    className="w-full h-full cursor-move"
                    onMouseDown={() => setIsDragging(true)}
                    onMouseMove={handleInteraction}
                    onMouseUp={() => setIsDragging(false)}
                    onTouchStart={() => setIsDragging(true)}
                    onTouchMove={handleInteraction}
                    onTouchEnd={() => setIsDragging(false)}
                />
            </div>

            <div className="flex gap-4">
                <button
                    onClick={onCancel}
                    className="flex-1 btn-clinical btn-clinical-secondary"
                >
                    Cancel
                </button>
                <button
                    onClick={handleConfirm}
                    className="flex-1 btn-clinical btn-clinical-primary"
                >
                    Analyze Selected Region
                </button>
            </div>
        </div>
    );
}
