import React, { useState } from 'react';
import { OptimizationResult } from '../types/boq';
import { Layers, HelpCircle, FileText, CheckCircle2 } from 'lucide-react';

interface SheetLayoutCanvasProps {
  optimizationSheets: OptimizationResult[];
}

export default function SheetLayoutCanvas({ optimizationSheets }: SheetLayoutCanvasProps) {
  const [selectedSheetIndex, setSelectedSheetIndex] = useState(0);

  if (optimizationSheets.length === 0) {
    return (
      <div className="bg-white dark:bg-card-dark rounded-xl p-8 border border-slate-200 dark:border-slate-800 text-center">
        <HelpCircle className="h-12 w-12 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
        <h3 className="font-bold text-slate-700 dark:text-slate-300">ไม่มีข้อมูลการทำ Optimization</h3>
        <p className="text-xs text-slate-400 mt-1">กรุณากำหนดขนาดตู้เสื้อผ้าและคำนวณ BOQ ก่อนเรียกดู Cutting List</p>
      </div>
    );
  }

  const sheet = optimizationSheets[selectedSheetIndex] || optimizationSheets[0];
  const sheetWidth = sheet.width;
  const sheetHeight = sheet.height;

  // SVG dimensions for scaling (let's show it horizontally or vertically)
  // Let's render the 1220 x 2440 sheet vertically.
  // We can scale it down: e.g. Width = 300, Height = 600.
  const canvasW = 300;
  const canvasH = 600;
  const scale = canvasW / sheetWidth;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Sidebar: Sheets Selector & Metrics */}
      <div className="space-y-4">
        <div className="bg-white dark:bg-card-dark rounded-xl p-4 border border-slate-200 dark:border-slate-800/80 shadow-sm">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-3 flex items-center gap-2">
            <Layers className="h-3.5 w-3.5" /> รายการวัตถุดิบ (Raw Sheets)
          </h3>
          <div className="space-y-2">
            {optimizationSheets.map((item, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedSheetIndex(idx)}
                className={`w-full text-left p-3 rounded-lg border text-xs font-medium transition-all ${
                  selectedSheetIndex === idx
                    ? 'bg-accent/15 border-accent text-accent'
                    : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center justify-between font-bold mb-1">
                  <span>แผ่นที่ {item.sheetId} ({item.materialName})</span>
                  <span className="bg-success/20 text-success px-1.5 py-0.5 rounded text-[10px]">
                    {item.yieldPercentage}% Yield
                  </span>
                </div>
                <div className="flex justify-between text-slate-400 font-semibold">
                  <span>ขนาด: {item.width} x {item.height} มม.</span>
                  <span>เศษเสีย: {item.wasteAreaSqm} ตร.ม.</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Optimisation Specs */}
        <div className="bg-white dark:bg-card-dark rounded-xl p-4 border border-slate-200 dark:border-slate-800/80 shadow-sm space-y-3">
          <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300">สรุปภาพรวม Cutting List</h4>
          <div className="grid grid-cols-2 gap-2 text-center">
            <div className="bg-slate-50 dark:bg-slate-900 p-2.5 rounded-lg border border-slate-200/60 dark:border-slate-800">
              <div className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase">จำนวนแผ่นไม้ที่ใช้</div>
              <div className="text-xl font-bold text-slate-800 dark:text-white mt-0.5">{optimizationSheets.length} แผ่น</div>
            </div>
            <div className="bg-slate-50 dark:bg-slate-900 p-2.5 rounded-lg border border-slate-200/60 dark:border-slate-800">
              <div className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase">พื้นที่ไม้ทั้งหมด</div>
              <div className="text-xl font-bold text-slate-800 dark:text-white mt-0.5">
                {(optimizationSheets.length * 2.97).toFixed(2)} ตร.ม.
              </div>
            </div>
            <div className="bg-slate-50 dark:bg-slate-900 p-2.5 rounded-lg border border-slate-200/60 dark:border-slate-800">
              <div className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase">พื้นที่ชิ้นงานสุทธิ</div>
              <div className="text-xl font-bold text-slate-800 dark:text-white mt-0.5">
                {optimizationSheets.reduce((sum, s) => sum + (s.width * s.height / 1000000 - s.wasteAreaSqm), 0).toFixed(2)} ตร.ม.
              </div>
            </div>
            <div className="bg-slate-50 dark:bg-slate-900 p-2.5 rounded-lg border border-slate-200/60 dark:border-slate-800">
              <div className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase">เฉลี่ยเศษเหลือ %</div>
              <div className="text-xl font-bold text-accent mt-0.5 font-sans">
                {(100 - (optimizationSheets.reduce((sum, s) => sum + s.yieldPercentage, 0) / optimizationSheets.length)).toFixed(1)}%
              </div>
            </div>
          </div>
          <div className="bg-accent/10 border border-accent/20 rounded-lg p-3 text-[11px] text-slate-600 dark:text-slate-400 flex items-start gap-2">
            <CheckCircle2 className="h-4 w-4 text-accent flex-shrink-0 mt-0.5" />
            <div>
              <strong className="text-accent-dark dark:text-accent font-bold">เทคนิคตัด CNC เพิ่มประสิทธิภาพ</strong>
              <p className="mt-0.5">ระบบคำนวณเรียงความสูงบอร์ดก่อน (Shelf-First) บังคับลายแนวเสี้ยนตั้งเพื่อให้ชิ้นงานสวยเนียนและมีรอยต่อเศษไม้ที่น้อยที่สุด</p>
            </div>
          </div>
        </div>
      </div>

      {/* Visual Canvas Layout */}
      <div className="lg:col-span-2 bg-white dark:bg-card-dark rounded-xl p-6 border border-slate-200 dark:border-slate-800/80 shadow-sm flex flex-col items-center">
        <div className="w-full flex items-center justify-between mb-4 pb-2 border-b border-slate-100 dark:border-slate-800/80">
          <div>
            <h3 className="font-bold text-slate-800 dark:text-white">แผนผังตัดบอร์ดแผ่นไม้ (Cutting Pattern Map)</h3>
            <span className="text-[11px] text-slate-400 dark:text-slate-500 font-semibold block">
              แผ่นไม้หลัก HMR แผ่นที่ {sheet.sheetId} ขนาด {sheetWidth}x{sheetHeight} มม. (มาตราส่วน 1:10)
            </span>
          </div>
          <button className="flex items-center gap-1 bg-slate-50 hover:bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-1.5 rounded-lg text-slate-600 dark:text-slate-400 text-xs font-semibold">
            <FileText className="h-3.5 w-3.5" /> พิมพ์ฉลาก Barcode
          </button>
        </div>

        {/* The Graphic Sheet container */}
        <div className="relative border border-slate-300 dark:border-slate-700 p-4 rounded-xl bg-slate-100 dark:bg-slate-950 flex items-center justify-center">
          <svg
            width={canvasW}
            height={canvasH}
            className="bg-slate-200 dark:bg-slate-900 shadow-luxury"
            viewBox={`0 0 ${sheetWidth} ${sheetHeight}`}
          >
            {/* Sheet Background Grid */}
            <pattern id="grid" width="100" height="100" patternUnits="userSpaceOnUse">
              <path d="M 100 0 L 0 0 0 100" fill="none" stroke="rgba(212,175,55,0.04)" strokeWidth="1" />
            </pattern>
            <rect width={sheetWidth} height={sheetHeight} fill="url(#grid)" />

            {/* Placed Panels */}
            {sheet.placedPanels.map((panel) => (
              <g key={panel.id}>
                {/* Panel board */}
                <rect
                  x={panel.x}
                  y={panel.y}
                  width={panel.w}
                  height={panel.h}
                  fill="#D4AF37"
                  fillOpacity={0.2}
                  stroke="#D4AF37"
                  strokeWidth={5} // Large stroke for scale Visibility
                  rx={4}
                />
                
                {/* Inner Border decoration */}
                <rect
                  x={panel.x + 8}
                  y={panel.y + 8}
                  width={panel.w - 16}
                  height={panel.h - 16}
                  fill="none"
                  stroke="#AA8513"
                  strokeWidth={1}
                  strokeDasharray="5,5"
                  opacity={0.5}
                />

                {/* Panel Label */}
                {panel.w > 200 && panel.h > 100 && (
                  <foreignObject
                    x={panel.x + 10}
                    y={panel.y + 10}
                    width={panel.w - 20}
                    height={panel.h - 20}
                  >
                    <div className="w-full h-full flex flex-col items-center justify-center text-center select-none overflow-hidden p-2 text-slate-800 dark:text-slate-300 font-bold leading-tight">
                      <span className="text-[26px] block truncate">{panel.name}</span>
                      <span className="text-[20px] font-mono text-slate-500 dark:text-slate-400 mt-1 block">
                        {panel.w} x {panel.h} มม.
                      </span>
                      {panel.rotated && (
                        <span className="text-[14px] bg-slate-900/10 dark:bg-white/10 px-1.5 py-0.5 rounded text-accent mt-1 uppercase font-bold tracking-wider">
                          หมุนแนวไม้
                        </span>
                      )}
                    </div>
                  </foreignObject>
                )}
              </g>
            ))}

            {/* Overall Dimensions Overlay inside the SVG */}
            <text x="30" y="50" fill="rgba(255,255,255,0.2)" className="text-[48px] font-extrabold font-mono select-none">
              {sheetWidth} mm
            </text>
            <text x="50" y={sheetHeight - 50} fill="rgba(255,255,255,0.2)" className="text-[48px] font-extrabold font-mono select-none">
              {sheetHeight} mm
            </text>
          </svg>
        </div>

        {/* Legend */}
        <div className="w-full flex items-center justify-center gap-6 mt-4 text-xs font-semibold text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-1.5">
            <div className="h-4 w-4 bg-accent/25 border border-accent rounded" />
            <span>ชิ้นงานตัดโครงตู้</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="h-4 w-4 bg-slate-200 dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded" />
            <span>เศษเนื้อไม้ที่ไม่ได้ใช้ (Waste)</span>
          </div>
        </div>
      </div>
    </div>
  );
}
