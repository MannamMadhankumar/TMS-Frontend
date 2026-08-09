import React, { useState } from 'react';
import { MOCK_EMERGENCY_VEHICLES } from '../data/mockData';
import { EmergencyVehicle, EventLog } from '../types';

interface EmergencyViewProps {
  onAddEventLog: (log: Omit<EventLog, 'id'>) => void;
  onActivateEmergencyCorridor: (intersectionIds: string[]) => void;
}

export const EmergencyView: React.FC<EmergencyViewProps> = ({
  onAddEventLog,
  onActivateEmergencyCorridor,
}) => {
  const [vehicles, setVehicles] = useState<EmergencyVehicle[]>(MOCK_EMERGENCY_VEHICLES);
  const [activePreemptionVehicleId, setActivePreemptionVehicleId] = useState<string | null>('ev-1');

  const handlePreemptRoute = (vehicle: EmergencyVehicle) => {
    setActivePreemptionVehicleId(vehicle.id);
    onActivateEmergencyCorridor(vehicle.routeIntersections);

    setVehicles((prev) =>
      prev.map((v) =>
        v.id === vehicle.id ? { ...v, status: 'EN_ROUTE' } : v
      )
    );

    const nowStr = new Date().toTimeString().split(' ')[0] + '.000';
    onAddEventLog({
      timestamp: nowStr,
      entity: 'EMERGENCY_CORRIDOR_HUB',
      eventType: `PRE-EMPTION ACTIVATED: Green Wave for ${vehicle.code} -> ${vehicle.routeIntersections.join(' & ')}`,
      aiConfidence: '1.000',
      status: 'APPLIED',
      intersectionId: 'INT-504',
    });
  };

  const activeVehicle = vehicles.find((v) => v.id === activePreemptionVehicleId) || vehicles[0];

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="glass-panel p-6 rounded-2xl border border-red-500/40 bg-gradient-to-r from-red-950/60 via-[#131b2e] to-[#0b1326] shadow-2xl">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-3 h-3 rounded-full bg-rose-500 animate-ping"></span>
              <span className="text-xs font-label-caps text-rose-400 font-bold">
                EMERGENCY SIGNAL PRE-EMPTION CONTROL
              </span>
            </div>
            <h2 className="text-2xl md:text-3xl font-extrabold text-white">
              Green Corridor Pre-Emption Hub
            </h2>
            <p className="text-xs text-[#bec8d2] mt-1 max-w-2xl">
              Override standard signal cycles for first responders. Automatically sequence signals along the target corridor to maintain continuous clear transit.
            </p>
          </div>

          <div className="flex items-center gap-2 px-4 py-2 bg-rose-500/20 border border-rose-500/40 rounded-xl text-rose-300 text-xs font-label-caps font-bold">
            <span className="material-symbols-outlined text-sm animate-pulse">warning</span>
            <span>CORRIDOR OVERRIDE READY</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Vehicles List (5 Cols) */}
        <div className="col-span-12 lg:col-span-5 space-y-4">
          <h3 className="text-xs font-label-caps text-[#bec8d2] font-bold tracking-wider">
            ACTIVE DISPATCHED UNITS ({vehicles.length})
          </h3>

          <div className="space-y-3">
            {vehicles.map((v) => {
              const isActive = v.id === activePreemptionVehicleId;
              return (
                <div
                  key={v.id}
                  onClick={() => setActivePreemptionVehicleId(v.id)}
                  className={`glass-panel p-5 rounded-xl border transition-all cursor-pointer shadow-lg ${
                    isActive
                      ? 'border-rose-500 bg-rose-950/30 ring-1 ring-rose-500'
                      : 'border-[#3e4850] hover:border-rose-400/50'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-rose-400">
                        {v.type === 'AMBULANCE'
                          ? 'e911_emergency'
                          : v.type === 'FIRE_ENGINE'
                          ? 'fire_truck'
                          : 'local_police'}
                      </span>
                      <div>
                        <h4 className="text-sm font-bold text-white">{v.code}</h4>
                        <span className="text-[10px] font-label-caps text-[#bec8d2]">
                          Dest: {v.destination}
                        </span>
                      </div>
                    </div>

                    <span
                      className={`text-[10px] font-bold font-data-mono px-2 py-0.5 rounded ${
                        v.priority === 'CRITICAL'
                          ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                          : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                      }`}
                    >
                      {v.priority}
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-xs font-data-mono mt-3 pt-3 border-t border-[#3e4850]/40">
                    <div>
                      <span className="text-[10px] text-[#bec8d2] font-label-caps block">ESTIMATED ETA</span>
                      <span className="text-rose-400 font-bold">{v.eta}</span>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePreemptRoute(v);
                      }}
                      className={`px-3 py-1.5 rounded text-xs font-label-caps font-bold transition-all ${
                        isActive
                          ? 'bg-rose-600 text-white shadow-md'
                          : 'bg-rose-900/50 hover:bg-rose-800 text-rose-200 border border-rose-500/30'
                      }`}
                    >
                      {isActive ? 'Pre-empt Active' : 'Pre-empt Corridor'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Corridor Monitor (7 Cols) */}
        <div className="col-span-12 lg:col-span-7 space-y-4">
          <h3 className="text-xs font-label-caps text-[#bec8d2] font-bold tracking-wider">
            PRE-EMPTION CORRIDOR SEQUENCE — {activeVehicle.code}
          </h3>

          <div className="glass-panel p-6 rounded-xl border border-[#3e4850] space-y-6 shadow-2xl">
            <div className="flex justify-between items-center pb-4 border-b border-[#3e4850]/50">
              <div>
                <span className="text-[10px] font-label-caps text-[#89ceff]">TARGET ROUTE</span>
                <div className="text-lg font-bold text-white font-data-mono">
                  {activeVehicle.routeIntersections.join(' ➔ ')}
                </div>
              </div>

              <div className="text-right">
                <span className="text-[10px] font-label-caps text-[#bec8d2]">STATUS</span>
                <div className="text-sm font-bold text-emerald-400 font-data-mono flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                  <span>GREEN WAVE LOCKED</span>
                </div>
              </div>
            </div>

            {/* Visual Route Corridor Simulation */}
            <div className="space-y-4">
              {activeVehicle.routeIntersections.map((nodeId, index) => (
                <div
                  key={nodeId}
                  className="p-4 bg-[#171f33] border border-[#89ceff]/30 rounded-xl flex items-center justify-between shadow-md"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-8 h-8 rounded-full bg-[#89ceff]/20 border border-[#89ceff] flex items-center justify-center font-bold font-data-mono text-[#89ceff] text-xs">
                      0{index + 1}
                    </div>
                    <div>
                      <h5 className="text-sm font-bold text-white">{nodeId} Node Control</h5>
                      <p className="text-[11px] text-[#bec8d2] font-data-mono">
                        Hold Green Phase Northbound • Cross-traffic held Red
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="w-3 h-3 rounded-full bg-emerald-500 glow-green"></span>
                    <span className="text-xs font-bold font-data-mono text-emerald-400">CLEAR</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 bg-rose-950/20 border border-rose-500/30 rounded-xl text-xs text-rose-200 font-data-mono">
              <span className="font-bold">Automated Safety Protocol:</span> Upon unit arrival, signal timings will return to AI Adaptive cycle within 12 seconds.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
