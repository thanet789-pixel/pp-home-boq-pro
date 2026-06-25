import React, { useState } from 'react';
import { RefreshCw, Eye, EyeOff, ZoomIn, ZoomOut, Maximize } from 'lucide-react';

interface WardrobeViewerProps {
  width: number;  // mm
  height: number; // mm
  depth: number;  // mm
  numDrawers: number;
  numDoors: number;
  numShelves: number;
  woodColor: string; // Hex color code
  materialName: string;
}

export default function WardrobeViewer({
  width,
  height,
  depth,
  numDrawers,
  numDoors,
  numShelves,
  woodColor,
  materialName
}: WardrobeViewerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [zoom, setZoom] = useState(1);

  // SVG viewport limits and aspect ratios
  const baseW = 500;
  const baseH = 400;

  // Let's create an isometric-style cabinet drawing in 2.5D!
  // Cabinet outer bounds scaled down to fit standard SVG viewbox (approx 300x300 center)
  const scale = Math.min(280 / width, 280 / height);
  const dw = width * scale * zoom;
  const dh = height * scale * zoom;
  const dd = depth * scale * zoom * 0.4; // depth foreshortening factor

  // Center points
  const cx = baseW / 2 - dw / 2 + dd / 2;
  const cy = baseH / 2 + dh / 2 - dd / 2 - 20;

  // Isometric vertices points
  // Bottom face
  const p1 = { x: cx, y: cy }; // Front-Left-Bottom
  const p2 = { x: cx + dw, y: cy }; // Front-Right-Bottom
  const p3 = { x: cx + dw + dd, y: cy - dd }; // Back-Right-Bottom
  const p4 = { x: cx + dd, y: cy - dd }; // Back-Left-Bottom

  // Top face
  const t1 = { x: p1.x, y: p1.y - dh };
  const t2 = { x: p2.x, y: p2.y - dh };
  const t3 = { x: p3.x, y: p3.y - dh };
  const t4 = { x: p4.x, y: p4.y - dh };

  // Thickness factor in SVG coords (e.g. 16mm wood is very thin, scale it up slightly for visibility)
  const th = 8; 

  // Generate doors lines
  const doorWidth = dw / Math.max(1, numDoors);
  const doors = [];
  for (let i = 0; i < numDoors; i++) {
    doors.push({
      x: p1.x + i * doorWidth,
      y: t1.y + 10,
      w: doorWidth - 2,
      h: dh - 30
    });
  }

  // Generate drawers
  const drawerH = 40;
  const drawers = [];
  const drawerCols = width > 1800 ? 2 : 1;
  const drawersPerCol = Math.ceil(numDrawers / drawerCols);
  const colWidth = dw / drawerCols;

  for (let c = 0; c < drawerCols; c++) {
    for (let d = 0; d < drawersPerCol; d++) {
      if (drawers.length < numDrawers) {
        drawers.push({
          x: p1.x + c * colWidth + 10,
          y: p1.y - 40 - d * (drawerH + 6),
          w: colWidth - 20,
          h: drawerH
        });
      }
    }
  }

  // Generate shelves lines
  const shelves = [];
  const shelfSpacing = (dh - 100) / (numShelves + 1);
  for (let i = 0; i < numShelves; i++) {
    shelves.push(t1.y + 40 + (i + 1) * shelfSpacing);
  }

  return (
    <div className="bg-slate-50 dark:bg-slate-900/60 rounded-lg p-5 border border-slate-200 dark:border-slate-800/80 flex flex-col items-center relative overflow-hidden">
      {/* Control Buttons */}
      <div className="w-full flex items-center justify-between mb-4">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">ภาพจำลอง 3D / 2.5D</h4>
        <div className="flex gap-1.5">
          <button 
            onClick={() => setIsOpen(!isOpen)}
            title="เปิด/ปิด บานประตูตู้"
            className={`p-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 border transition-all ${
              isOpen 
                ? 'bg-accent/20 text-accent border-accent' 
                : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
            }`}
          >
            {isOpen ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            {isOpen ? 'ปิดบานคู่' : 'เปิดบานคู่'}
          </button>
          <button 
            onClick={() => setZoom(z => Math.min(1.3, z + 0.1))}
            className="p-2 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-slate-800"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button 
            onClick={() => setZoom(z => Math.max(0.7, z - 0.1))}
            className="p-2 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-slate-800"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <button 
            onClick={() => { setZoom(1); setIsOpen(false); }}
            className="p-2 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-slate-800"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* SVG Canvas */}
      <svg 
        viewBox={`0 0 ${baseW} ${baseH}`} 
        className="w-full h-72 md:h-80 drop-shadow-xl"
      >
        {/* Draw Back Wall Shadows */}
        <polygon 
          points={`${p4.x},${p4.y} ${p3.x},${p3.y} ${t3.x},${t3.y} ${t4.x},${t4.y}`}
          fill={woodColor}
          fillOpacity={0.15}
        />

        {/* Back Plate backing */}
        <polygon 
          points={`${p4.x + th},${p4.y - th} ${p3.x - th},${p3.y - th} ${t3.x - th},${t3.y + th} ${t4.x + th},${t4.y + th}`}
          fill="#1E293B"
          fillOpacity={0.8}
          stroke={woodColor}
          strokeWidth={1}
        />

        {/* Vertical Partition line */}
        {width > 1800 && (
          <line
            x1={p1.x + dw / 2}
            y1={p1.y - 20}
            x2={p1.x + dw / 2}
            y2={t1.y + 10}
            stroke="#0F172A"
            strokeWidth={4}
            strokeDasharray="2,2"
            opacity={0.6}
          />
        )}

        {/* Draw Inside Shelves */}
        {shelves.map((sy, i) => (
          <g key={i}>
            {/* Front Shelf Edge */}
            <rect 
              x={p1.x + th} 
              y={sy} 
              width={dw - 2 * th} 
              height={4} 
              fill={woodColor} 
              stroke="#000" 
              strokeWidth={0.5} 
            />
            {/* Isometric top projection of shelf */}
            <polygon 
              points={`${p1.x + th},${sy} ${p1.x + th + dd},${sy - dd} ${p2.x - th + dd},${sy - dd} ${p2.x - th},${sy}`}
              fill={woodColor}
              fillOpacity={0.6}
            />
          </g>
        ))}

        {/* Draw Drawers inside */}
        {drawers.map((dr, idx) => (
          <g key={idx}>
            {/* Drawer Front */}
            <rect 
              x={dr.x} 
              y={dr.y} 
              width={dr.w} 
              height={dr.h} 
              fill={woodColor} 
              fillOpacity={0.8}
              stroke="#0F172A" 
              strokeWidth={1.5}
              rx={2} 
            />
            {/* Handle details */}
            <line 
              x1={dr.x + dr.w / 2 - 25} 
              y1={dr.y + dr.h / 2} 
              x2={dr.x + dr.w / 2 + 25} 
              y2={dr.y + dr.h / 2} 
              stroke="#D4AF37" 
              strokeWidth={2.5} 
            />
          </g>
        ))}

        {/* Outer Frame (HMR Box structure) */}
        {/* Left Side Thickness */}
        <polygon 
          points={`${p1.x},${p1.y} ${p1.x + th},${p1.y} ${t1.x + th},${t1.y} ${t1.x},${t1.y}`}
          fill={woodColor}
          stroke="#0F172A"
          strokeWidth={1}
        />
        {/* Left side depth face */}
        <polygon 
          points={`${p1.x},${p1.y} ${p4.x},${p4.y} ${t4.x},${t4.y} ${t1.x},${t1.y}`}
          fill={woodColor}
          fillOpacity={0.7}
          stroke="#0F172A"
          strokeWidth={1}
        />

        {/* Right Side Thickness */}
        <polygon 
          points={`${p2.x - th},${p2.y} ${p2.x},${p2.y} ${t2.x},${t2.y} ${t2.x - th},${t2.y}`}
          fill={woodColor}
          stroke="#0F172A"
          strokeWidth={1}
        />
        {/* Right side depth face */}
        <polygon 
          points={`${p2.x},${p2.y} ${p3.x},${p3.y} ${t3.x},${t3.y} ${t2.x},${t2.y}`}
          fill={woodColor}
          fillOpacity={0.4}
          stroke="#0F172A"
          strokeWidth={1}
        />

        {/* Top Cover Board */}
        <polygon 
          points={`${t1.x},${t1.y} ${t2.x},${t2.y} ${t3.x},${t3.y} ${t4.x},${t4.y}`}
          fill={woodColor}
          stroke="#0F172A"
          strokeWidth={1.5}
        />

        {/* Bottom Base Toe Kick (ฐานตู้) */}
        <rect 
          x={p1.x + th} 
          y={p1.y - 20} 
          width={dw - 2 * th} 
          height={20} 
          fill="#1E293B" 
          stroke="#0F172A"
        />

        {/* Front Doors (Rendered if closed, semi-transparent if open) */}
        {doors.map((door, idx) => {
          const rotationAngle = isOpen ? -65 : 0;
          const originX = door.x + (idx % 2 === 0 ? 0 : door.w); // hinge on left/right alternate
          
          return (
            <rect
              key={idx}
              x={door.x}
              y={door.y}
              width={door.w}
              height={door.h}
              fill={woodColor}
              fillOpacity={isOpen ? 0.15 : 0.9}
              stroke={isOpen ? "rgba(212, 175, 55, 0.4)" : "#0F172A"}
              strokeWidth={isOpen ? 1 : 2}
              strokeDasharray={isOpen ? "3,3" : "0"}
              rx={1}
              style={{
                transformOrigin: `${originX}px ${door.y}px`,
                transform: `rotateY(${rotationAngle}deg)`,
                transition: 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
              }}
            >
              {/* Handle on Closed Door */}
              {!isOpen && (
                <rect 
                  x={idx % 2 === 0 ? door.x + door.w - 15 : door.x + 8} 
                  y={door.y + door.h / 2 - 40} 
                  width={6} 
                  height={80} 
                  fill="#D4AF37" 
                  rx={2} 
                  stroke="#AA8513" 
                  strokeWidth={0.5}
                />
              )}
            </rect>
          );
        })}

        {/* Annotations & Dimensions Lines */}
        {/* Width Annotation (At bottom) */}
        <g className="text-slate-500 dark:text-slate-400 font-semibold font-sans">
          {/* Arrow line */}
          <line x1={p1.x} y1={p1.y + 25} x2={p2.x} y2={p2.y + 25} stroke="#64748B" strokeWidth={1} />
          <line x1={p1.x} y1={p1.y + 20} x2={p1.x} y2={p1.y + 30} stroke="#64748B" strokeWidth={1} />
          <line x1={p2.x} y1={p2.y + 20} x2={p2.x} y2={p2.y + 30} stroke="#64748B" strokeWidth={1} />
          {/* Text */}
          <text 
            x={p1.x + dw / 2} 
            y={p1.y + 40} 
            textAnchor="middle" 
            className="text-[12px] fill-current"
          >
            {width} มม. (W)
          </text>
        </g>

        {/* Height Annotation (At left) */}
        <g className="text-slate-500 dark:text-slate-400 font-semibold font-sans">
          {/* Arrow line */}
          <line x1={p1.x - 20} y1={p1.y} x2={t1.x - 20} y2={t1.y} stroke="#64748B" strokeWidth={1} />
          <line x1={p1.x - 25} y1={p1.y} x2={p1.x - 15} y2={p1.y} stroke="#64748B" strokeWidth={1} />
          <line x1={t1.x - 25} y1={t1.y} x2={t1.x - 15} y2={t1.y} stroke="#64748B" strokeWidth={1} />
          {/* Text */}
          <text 
            x={p1.x - 30} 
            y={t1.y + dh / 2} 
            textAnchor="end" 
            alignmentBaseline="middle"
            className="text-[12px] fill-current"
          >
            {height} มม. (H)
          </text>
        </g>

        {/* Depth Annotation (At bottom-right angle) */}
        <g className="text-slate-500 dark:text-slate-400 font-semibold font-sans">
          {/* Arrow line */}
          <line x1={p2.x + 10} y1={p2.y + 5} x2={p3.x + 10} y2={p3.y + 5} stroke="#64748B" strokeWidth={1} />
          <line x1={p2.x + 5} y1={p2.y} x2={p2.x + 15} y2={p2.y + 10} stroke="#64748B" strokeWidth={1} />
          <line x1={p3.x + 5} y1={p3.y - 10} x2={p3.x + 15} y2={p3.y} stroke="#64748B" strokeWidth={1} />
          {/* Text */}
          <text 
            x={p2.x + dd / 2 + 25} 
            y={p2.y - dd / 2 + 10} 
            textAnchor="start" 
            alignmentBaseline="middle"
            className="text-[12px] fill-current"
          >
            {depth} มม. (D)
          </text>
        </g>
      </svg>

      {/* Info details */}
      <div className="w-full text-center mt-2">
        <p className="text-[11px] text-slate-400 dark:text-slate-500 font-semibold">
          โครงสร้าง: {materialName} | ผิวสัมผัสลายไม้
        </p>
      </div>
    </div>
  );
}
