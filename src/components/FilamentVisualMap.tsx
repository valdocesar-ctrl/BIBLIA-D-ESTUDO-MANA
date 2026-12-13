import React, { useState } from 'react';
import { FilamentVisual, VisualPoint } from '../types';
import { MapPin } from 'lucide-react';

interface Props {
  visual: FilamentVisual;
}

export const FilamentVisualMap: React.FC<Props> = ({ visual }) => {
  const [selectedPoint, setSelectedPoint] = useState<VisualPoint | null>(
    visual.points && visual.points.length > 0 ? visual.points[0] : null
  );

  return (
    <div className="flex flex-col gap-3">
      {/* Visual Canvas Container */}
      <div className="relative w-full h-72 sm:h-80 bg-[#F3EFE8] dark:bg-stone-900 rounded-xl overflow-hidden border border-stone-200 dark:border-stone-800 flex items-center justify-center select-none">
        {visual.svgType === 'jerusalem' && (
          <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">
            <rect width="100" height="100" fill="currentColor" className="text-[#EFEAE0] dark:text-[#1C1A18]" />

            {/* Hill Contours */}
            <path d="M 5 20 Q 25 10 50 25 T 95 35" fill="none" stroke="#A8A29E" strokeWidth="0.6" strokeDasharray="1.5,1.5" />
            <path d="M 10 55 Q 40 45 70 65 T 95 75" fill="none" stroke="#A8A29E" strokeWidth="0.6" strokeDasharray="1.5,1.5" />
            <path d="M 5 80 Q 30 70 60 85 T 95 90" fill="none" stroke="#A8A29E" strokeWidth="0.6" strokeDasharray="1.5,1.5" />

            {/* Valleys */}
            <path d="M 75 10 Q 78 50 82 90" fill="none" stroke="#78716C" strokeOpacity="0.45" strokeWidth="2.5" />
            <text x="83" y="16" fill="#78716C" fontSize="2.7" fontStyle="italic">Vale de Cedrom</text>
            <path d="M 20 85 Q 40 92 65 88" fill="none" stroke="#78716C" strokeOpacity="0.45" strokeWidth="2" />
            <text x="22" y="93" fill="#78716C" fontSize="2.7" fontStyle="italic">Vale de Hinom</text>

            {/* Ancient Jerusalem Walls */}
            <polygon points="30,30 68,26 72,70 42,76 28,60" fill="#D6D3D1" fillOpacity="0.35" stroke="#57534E" strokeWidth="1.1" />

            {/* Temple Mount Enclosure */}
            <rect x="52" y="28" width="18" height="26" fill="#A8A29E" fillOpacity="0.25" stroke="#57534E" strokeWidth="0.9" rx="1" />
            <rect x="58" y="36" width="6" height="10" fill="#E7E5E4" stroke="#57534E" strokeWidth="0.7" />

            {/* Antonia Fortress */}
            <rect x="52" y="25" width="5" height="4" fill="#A8A29E" stroke="#57534E" strokeWidth="0.6" />

            {/* Mount of Olives Ridge */}
            <ellipse cx="88" cy="40" rx="6" ry="22" fill="#A8A29E" fillOpacity="0.2" stroke="#78716C" strokeWidth="0.6" strokeDasharray="1,1" />
            <text x="86" y="32" fill="#57534E" fontSize="2.5" textAnchor="middle" fontWeight="bold">Monte das Oliveiras</text>

            {/* Compass Rose */}
            <g transform="translate(12, 12)">
              <circle cx="0" cy="0" r="4.5" fill="none" stroke="#78716C" strokeWidth="0.5" />
              <line x1="0" y1="-4" x2="0" y2="4" stroke="#57534E" strokeWidth="0.7" />
              <line x1="-4" y1="0" x2="4" y2="0" stroke="#78716C" strokeWidth="0.5" />
              <text x="0" y="-5.5" fill="#57534E" fontSize="2.5" textAnchor="middle" fontWeight="bold">N</text>
            </g>
          </svg>
        )}

        {visual.svgType === 'tabernacle' && (
          <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">
            <rect width="100" height="100" fill="currentColor" className="text-[#EFEAE0] dark:text-[#1C1A18]" />

            <rect x="10" y="20" width="80" height="60" fill="#A8A29E" fillOpacity="0.12" stroke="#78716C" strokeWidth="1" strokeDasharray="2,1" rx="2" />
            <text x="50" y="16" fill="#78716C" fontSize="2.8" textAnchor="middle">Pátio Externo do Tabernáculo</text>

            <rect x="16" y="36" width="34" height="28" fill="#A8A29E" fillOpacity="0.28" stroke="#57534E" strokeWidth="1" rx="1" />
            <line x1="28" y1="36" x2="28" y2="64" stroke="#57534E" strokeWidth="1" strokeDasharray="1,1" />

            <rect x="19" y="47" width="6" height="6" fill="#78716C" stroke="#44403C" strokeWidth="0.7" />
            <text x="22" y="44" fill="#57534E" fontSize="2.3" textAnchor="middle">Santo dos Santos</text>
            <text x="39" y="44" fill="#57534E" fontSize="2.3" textAnchor="middle">Lugar Santo</text>

            <rect x="30" y="48" width="4" height="4" fill="#A8A29E" stroke="#57534E" strokeWidth="0.6" />
            <circle cx="33" cy="41" r="1.8" fill="#A8A29E" stroke="#57534E" strokeWidth="0.5" />
            <rect x="31" y="55" width="4" height="3" fill="#A8A29E" stroke="#57534E" strokeWidth="0.6" />

            <circle cx="64" cy="50" r="3.2" fill="#D6D3D1" stroke="#57534E" strokeWidth="0.8" />
            <text x="64" y="58" fill="#57534E" fontSize="2.3" textAnchor="middle">Lavatório</text>

            <rect x="76" y="43" width="10" height="14" fill="#A8A29E" fillOpacity="0.35" stroke="#57534E" strokeWidth="0.9" />
            <text x="81" y="62" fill="#57534E" fontSize="2.3" textAnchor="middle">Altar</text>

            <line x1="90" y1="42" x2="90" y2="58" stroke="#44403C" strokeWidth="2" />
            <text x="94" y="51" fill="#78716C" fontSize="2.4" writingMode="vertical-rl">Entrada</text>
          </svg>
        )}

        {visual.svgType === 'pauls_journey' && (
          <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">
            <rect width="100" height="100" fill="currentColor" className="text-[#EFEAE0] dark:text-[#1C1A18]" />
            <path d="M 10 10 L 25 15 L 20 40 L 15 50 L 22 55 L 20 70 L 35 65 L 45 40 L 55 25 L 70 28 L 85 45 L 90 70 L 95 95" fill="none" stroke="#78716C" strokeWidth="1.5" />
            <text x="35" y="62" fill="#A8A29E" fontSize="4.2" fontStyle="italic">Mar Mediterrâneo</text>
            <text x="70" y="38" fill="#57534E" fontSize="2.8">Ásia Menor</text>
            <text x="40" y="35" fill="#57534E" fontSize="2.8">Grécia / Macedônia</text>
            <text x="18" y="24" fill="#57534E" fontSize="2.8">Itália</text>

            <path d="M 88 62 L 62 48 L 52 26 L 46 46 L 42 52 L 18 32" fill="none" stroke="#44403C" strokeWidth="1.2" strokeDasharray="2.5,1.8" />
          </svg>
        )}

        {/* Interactive Overlay Markers */}
        {visual.points &&
          visual.points.map((pt) => {
            const isSelected = selectedPoint?.id === pt.id;
            return (
              <button
                key={pt.id}
                onClick={() => setSelectedPoint(pt)}
                style={{ left: `${pt.x}%`, top: `${pt.y}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 group z-10 transition-transform duration-150 focus:outline-none cursor-pointer"
                title={pt.label}
              >
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs shadow-md transition-transform ${
                    isSelected
                      ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900 scale-115 ring-2 ring-stone-400'
                      : 'bg-white/95 dark:bg-stone-800/95 text-stone-700 dark:text-stone-200 border border-stone-300 dark:border-stone-600 hover:scale-105'
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5" />
                </div>
                <div className="absolute top-8 left-1/2 -translate-x-1/2 whitespace-nowrap bg-stone-900 text-stone-100 px-2 py-0.5 rounded text-[11px] pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity shadow-sm">
                  {pt.label}
                </div>
              </button>
            );
          })}

        <div className="absolute bottom-2 right-2 bg-white/85 dark:bg-stone-900/85 backdrop-blur-xs text-stone-600 dark:text-stone-400 text-[10px] px-2 py-1 rounded border border-stone-200 dark:border-stone-800">
          Selecione um ponto para detalhes
        </div>
      </div>

      {/* Selected Point Detail Card */}
      {selectedPoint && (
        <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-3.5">
          <h4 className="font-serif font-bold text-stone-900 dark:text-stone-100 text-sm mb-1">
            {selectedPoint.label}
          </h4>
          <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
            {selectedPoint.detail}
          </p>
        </div>
      )}
    </div>
  );
};
