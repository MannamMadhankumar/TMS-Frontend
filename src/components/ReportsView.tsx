import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
} from 'recharts';
import { HOURLY_TRAFFIC_DATA, AI_EFFICIENCY_DATA } from '../data/mockData';

export const ReportsView: React.FC = () => {
   const handleExportAnalytics = () => {
    const data = HOURLY_TRAFFIC_DATA as Record<string, unknown>[];

    if (data.length === 0) {
      return;
    }

    const headers = Object.keys(data[0]);

    const csvRows = [
      headers.join(','),
      ...data.map((row) =>
        headers
          .map((header) => `"${String(row[header] ?? '').replace(/"/g, '""')}"`)
          .join(',')
      ),
    ];

    const csv = csvRows.join('\n');

    const blob = new Blob([csv], {
      type: 'text/csv;charset=utf-8;',
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = 'traffic-analytics-report.csv';

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };
  return (
  
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="glass-panel p-6 rounded-2xl border border-[#3e4850] bg-gradient-to-r from-[#171f33] via-[#131b2e] to-[#0b1326] shadow-2xl flex justify-between items-center">
        <div>
          <span className="text-xs font-label-caps text-[#89ceff] font-bold block mb-1">
            ANALYTICS & REGULATORY REPORTS
          </span>
          <h2 className="text-2xl md:text-3xl font-extrabold text-white">
            Traffic Intelligence & Emissions Analytics
          </h2>
          <p className="text-xs text-[#bec8d2] mt-1">
            Performance comparison of AI Adaptive Signal Optimization vs legacy fixed-time controllers.
          </p>
        </div>

        <button
        onClick={handleExportAnalytics}
          className="px-4 py-2.5 bg-[#89ceff] hover:bg-[#38bdf8] text-[#00344d] font-bold text-xs font-label-caps rounded-lg transition-all shadow-md active:scale-95 flex items-center gap-2"
        >
          <span className="material-symbols-outlined text-sm">download</span>
          <span>Export CSV</span>
        </button>
      </div>

      {/* Recharts Traffic Flow & Delay Chart */}
      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-12 lg:col-span-8 glass-panel p-6 rounded-xl border border-[#3e4850] shadow-xl">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-sm font-bold text-white">24-Hour Traffic Flow (vpm) vs Average Delay (s)</h3>
              <p className="text-xs text-[#bec8d2]">Hourly throughput monitoring across primary regional nodes</p>
            </div>
            <span className="text-xs font-data-mono text-[#89ceff]">Live Regional Telemetry</span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={HOURLY_TRAFFIC_DATA}>
                <defs>
                  <linearGradient id="flowGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#89ceff" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#89ceff" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="delayGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ffb86e" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#ffb86e" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#3e4850" opacity={0.3} />
                <XAxis dataKey="time" stroke="#bec8d2" fontSize={11} />
                <YAxis stroke="#bec8d2" fontSize={11} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#171f33', borderColor: '#3e4850', borderRadius: '8px', color: '#fff' }}
                />
                <Area
                  type="monotone"
                  dataKey="flowVpm"
                  stroke="#89ceff"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#flowGradient)"
                  name="Vehicles/Min"
                />
                <Area
                  type="monotone"
                  dataKey="delaySec"
                  stroke="#ffb86e"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#delayGradient)"
                  name="Delay (sec)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* CO2 Emissions Bar Chart */}
        <div className="col-span-12 lg:col-span-4 glass-panel p-6 rounded-xl border border-[#3e4850] shadow-xl">
          <h3 className="text-sm font-bold text-white mb-1">CO2 Concentration (PPM)</h3>
          <p className="text-xs text-[#bec8d2] mb-6">Air quality monitoring along major arterial corridors</p>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={HOURLY_TRAFFIC_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="#3e4850" opacity={0.3} />
                <XAxis dataKey="time" stroke="#bec8d2" fontSize={11} />
                <YAxis stroke="#bec8d2" fontSize={11} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#171f33', borderColor: '#3e4850', borderRadius: '8px', color: '#fff' }}
                />
                <Bar dataKey="co2Ppm" fill="#38bdf8" radius={[4, 4, 0, 0]} name="CO2 PPM" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* AI vs Traditional Efficiency Comparison Table */}
      <div className="glass-panel rounded-xl overflow-hidden border border-[#3e4850] shadow-xl">
        <div className="bg-[#222a3d]/80 px-6 py-4 border-b border-[#3e4850]">
          <h3 className="text-xs font-label-caps text-[#89ceff] font-bold">
            AI ADAPTIVE SIGNAL PERFORMANCE AUDIT
          </h3>
        </div>

        <div className="p-4 overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-[11px] font-label-caps text-[#bec8d2]/70 border-b border-[#3e4850]">
                <th className="pb-3 px-4">PERFORMANCE METRIC</th>
                <th className="pb-3 px-4">TRADITIONAL TIMER</th>
                <th className="pb-3 px-4">AI ADAPTIVE CONTROL</th>
                <th className="pb-3 px-4">NET IMPROVEMENT</th>
              </tr>
            </thead>
            <tbody className="text-xs font-data-mono divide-y divide-[#3e4850]/30">
              {AI_EFFICIENCY_DATA.map((row, idx) => (
                <tr key={idx} className="hover:bg-white/5 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-white">{row.metric}</td>
                  <td className="py-3.5 px-4 text-[#bec8d2]">{row.traditional}</td>
                  <td className="py-3.5 px-4 text-[#89ceff] font-bold">{row.aiAdaptive}</td>
                  <td className="py-3.5 px-4 text-emerald-400 font-bold">{row.improvement}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
