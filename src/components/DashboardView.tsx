import React from 'react';
import { IntersectionData } from '../types';

interface DashboardViewProps {
  intersections: IntersectionData[];
  onSelectIntersection: (id: string) => void;
  onOpenSystemScan: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  intersections,
  onSelectIntersection,
  onOpenSystemScan,
}) => {
  const totalFlow = intersections.reduce((sum, i) => sum + i.currentFlowVpm, 0);
  const avgUptime = (
    intersections.reduce((sum, i) => sum + i.uptimePct, 0) / intersections.length
  ).toFixed(2);
  const avgLatency = Math.round(
    intersections.reduce((sum, i) => sum + i.latencyMs, 0) / intersections.length
  );

  return (
    <div className="space-y-6">
      {/* Top Welcome Banner */}
      <div className="glass-panel p-6 rounded-2xl border border-[#3e4850] relative overflow-hidden bg-gradient-to-r from-[#171f33] via-[#131b2e] to-[#0b1326]">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-gradient-to-l from-[#89ceff]/10 to-transparent pointer-events-none"></div>

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
              <span className="text-xs font-label-caps text-emerald-400 font-bold">
                COMMAND CENTER ALPHA — ONLINE
              </span>
            </div>
            <h2 className="text-2xl md:text-3xl font-extrabold text-[#dae2fd]">
              Regional Traffic Network Overview
            </h2>
            <p className="text-xs text-[#bec8d2] mt-1 max-w-xl">
              Real-time monitoring of 4 regional intersection nodes with computer vision stream analysis and adaptive signal coordination.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onOpenSystemScan}
              className="px-4 py-2 bg-[#89ceff] hover:bg-[#38bdf8] text-[#00344d] font-bold text-xs font-label-caps rounded-lg transition-all shadow-md active:scale-95 flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-sm">radar</span>
              <span>Full Diagnostic Scan</span>
            </button>
          </div>
        </div>
      </div>

      {/* Top Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel p-5 rounded-xl border-t-2 border-t-[#89ceff] shadow-md">
          <div className="flex justify-between items-start">
            <span className="text-xs font-label-caps text-[#bec8d2]">TOTAL NETWORK FLOW</span>
            <span className="material-symbols-outlined text-[#89ceff] text-xl">traffic</span>
          </div>
          <div className="text-3xl font-bold font-data-mono text-white mt-2">
            {totalFlow} <span className="text-xs font-normal text-[#bec8d2]">vpm</span>
          </div>
          <span className="text-[11px] font-data-mono text-[#89ceff] mt-1 inline-block">
            +14% vs baseline
          </span>
        </div>

        <div className="glass-panel p-5 rounded-xl border-t-2 border-t-emerald-400 shadow-md">
          <div className="flex justify-between items-start">
            <span className="text-xs font-label-caps text-[#bec8d2]">AVG SYSTEM UPTIME</span>
            <span className="material-symbols-outlined text-emerald-400 text-xl">verified</span>
          </div>
          <div className="text-3xl font-bold font-data-mono text-white mt-2">
            {avgUptime}%
          </div>
          <span className="text-[11px] font-data-mono text-emerald-400 mt-1 inline-block">
            Target &gt; 99.90%
          </span>
        </div>

        <div className="glass-panel p-5 rounded-xl border-t-2 border-t-sky-400 shadow-md">
          <div className="flex justify-between items-start">
            <span className="text-xs font-label-caps text-[#bec8d2]">EDGE LATENCY</span>
            <span className="material-symbols-outlined text-sky-400 text-xl">bolt</span>
          </div>
          <div className="text-3xl font-bold font-data-mono text-white mt-2">
            {avgLatency} <span className="text-xs font-normal text-[#bec8d2]">ms</span>
          </div>
          <span className="text-[11px] font-data-mono text-sky-400 mt-1 inline-block">
            Ultra-Low CV Inference
          </span>
        </div>

        <div className="glass-panel p-5 rounded-xl border-t-2 border-t-[#ffb86e] shadow-md">
          <div className="flex justify-between items-start">
            <span className="text-xs font-label-caps text-[#bec8d2]">AI EFFICIENCY GAIN</span>
            <span className="material-symbols-outlined text-[#ffb86e] text-xl">auto_awesome</span>
          </div>
          <div className="text-3xl font-bold font-data-mono text-[#ffb86e] mt-2">
            +38.4%
          </div>
          <span className="text-[11px] font-data-mono text-[#ffb86e] mt-1 inline-block">
            Wait Time Optimization
          </span>
        </div>
      </div>

      {/* Nodes Map & Grid List */}
      <div className="grid grid-cols-12 gap-6">
        {/* Nodes Grid (8 Cols) */}
        <div className="col-span-12 lg:col-span-8 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-label-caps text-[#bec8d2] font-bold tracking-wider">
              MANAGED INTERSECTION NODES ({intersections.length})
            </h3>
            <span className="text-xs text-[#89ceff] font-data-mono">Click node for live camera detail</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {intersections.map((node) => (
              <div
                key={node.id}
                onClick={() => onSelectIntersection(node.id)}
                className="glass-panel p-5 rounded-xl border border-[#3e4850] hover:border-[#89ceff] transition-all cursor-pointer group shadow-lg hover:shadow-[#89ceff]/10 relative overflow-hidden"
              >
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <span className="text-[10px] font-label-caps text-[#89ceff] font-bold">
                      {node.code} • {node.region}
                    </span>
                    <h4 className="text-base font-bold text-white group-hover:text-[#89ceff] transition-colors mt-0.5">
                      {node.name}
                    </h4>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold font-data-mono uppercase ${
                      node.signalState === 'green'
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : node.signalState === 'yellow'
                        ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                        : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                    }`}
                  >
                    {node.signalState.toUpperCase()} ({node.secondsRemaining}s)
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs font-data-mono pt-3 border-t border-[#3e4850]/40">
                  <div>
                    <span className="text-[10px] text-[#bec8d2] font-label-caps block">CURRENT FLOW</span>
                    <span className="text-white font-bold text-sm">{node.currentFlowVpm} vpm</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#bec8d2] font-label-caps block">QUEUE LENGTH</span>
                    <span className="text-[#ffb86e] font-bold text-sm">{node.queueLengthMeters} m</span>
                  </div>
                </div>

                <div className="mt-3 pt-2 flex justify-between items-center text-[10px] font-label-caps text-[#bec8d2]">
                  <span>CAMERAS: {node.cameras.length} ONLINE</span>
                  <span className="text-[#89ceff] group-hover:underline flex items-center gap-1">
                    <span>Inspect</span>
                    <span className="material-symbols-outlined text-xs">arrow_forward</span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Live Network Status Sidebar (4 Cols) */}
        <div className="col-span-12 lg:col-span-4 space-y-6">
          <div className="glass-panel p-6 rounded-xl border border-[#3e4850]">
            <h3 className="text-xs font-label-caps text-[#bec8d2] font-bold mb-4 tracking-wider">
              SYSTEM ALERT TICKER
            </h3>

            <div className="space-y-3 font-data-mono text-xs">
              <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-lg">
                <div className="flex items-center gap-2 text-amber-400 font-bold mb-1">
                  <span className="material-symbols-outlined text-sm">warning</span>
                  <span>INT-302 High Queue Alert</span>
                </div>
                <p className="text-[#bec8d2] text-[11px]">
                  Queue length on Expressway Exit 12 reached 31.5m. Adaptive cycle extended green phase by +10s.
                </p>
              </div>

              <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-lg">
                <div className="flex items-center gap-2 text-emerald-400 font-bold mb-1">
                  <span className="material-symbols-outlined text-sm">check_circle</span>
                  <span>INT-504 Platoon Cleared</span>
                </div>
                <p className="text-[#bec8d2] text-[11px]">
                  Northbound traffic flow normalized at 124 vpm. AI confidence index 0.998.
                </p>
              </div>

              <div className="p-3 bg-[#89ceff]/10 border border-[#89ceff]/30 rounded-lg">
                <div className="flex items-center gap-2 text-[#89ceff] font-bold mb-1">
                  <span className="material-symbols-outlined text-sm">info</span>
                  <span>Air Quality Array Optimal</span>
                </div>
                <p className="text-[#bec8d2] text-[11px]">
                  Regional CO2 average holds at 440 PPM across all active sensors.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
