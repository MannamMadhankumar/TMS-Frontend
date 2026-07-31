import React, { useState } from 'react';
import { SignalLightState, EventLog } from '../types';

interface ManualOverrideModalProps {
  isOpen: boolean;
  onClose: () => void;
  intersectionName: string;
  intersectionId: string;
  currentSignalState: SignalLightState;
  onApplyOverride: (state: SignalLightState, duration: number) => void;
  onAddEventLog: (log: Omit<EventLog, 'id'>) => void;
}

export const ManualOverrideModal: React.FC<ManualOverrideModalProps> = ({
  isOpen,
  onClose,
  intersectionName,
  intersectionId,
  currentSignalState,
  onApplyOverride,
  onAddEventLog,
}) => {
  const [selectedState, setSelectedState] = useState<SignalLightState>(currentSignalState);
  const [durationSec, setDurationSec] = useState<number>(60);

  if (!isOpen) return null;

  const handleConfirm = () => {
    onApplyOverride(selectedState, durationSec);

    const nowStr = new Date().toTimeString().split(' ')[0] + '.000';
    onAddEventLog({
      timestamp: nowStr,
      entity: `SIG_CTRL_${intersectionId.replace('-', '')}`,
      eventType: `MANUAL OVERRIDE: Forced ${selectedState.toUpperCase()} phase for ${durationSec}s`,
      aiConfidence: 'MANUAL',
      status: 'APPLIED',
      intersectionId,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
      <div className="glass-panel w-full max-w-md rounded-2xl border border-red-500/50 p-6 shadow-2xl bg-[#0b1326]/95">
        <div className="flex justify-between items-center pb-4 border-b border-[#3e4850]">
          <div className="flex items-center gap-2 text-rose-400">
            <span className="material-symbols-outlined">warning</span>
            <h3 className="text-base font-bold font-data-mono">MANUAL OVERRIDE CONTROL</h3>
          </div>
          <button onClick={onClose} className="text-[#bec8d2] hover:text-white">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="py-5 space-y-4">
          <div>
            <span className="text-[10px] font-label-caps text-[#bec8d2]">TARGET INTERSECTION</span>
            <div className="text-sm font-bold text-white font-data-mono">{intersectionName}</div>
          </div>

          <div>
            <label className="text-xs font-label-caps text-[#bec8d2] block mb-2">
              SELECT FORCED SIGNAL STATE
            </label>
            <div className="grid grid-cols-3 gap-3">
              <button
                onClick={() => setSelectedState('red')}
                className={`py-3 rounded-lg font-bold text-xs font-label-caps border transition-all flex flex-col items-center gap-1 ${
                  selectedState === 'red'
                    ? 'bg-rose-600 border-rose-400 text-white shadow-lg shadow-rose-900/50'
                    : 'bg-[#171f33] border-[#3e4850] text-[#bec8d2] hover:text-white'
                }`}
              >
                <span className="w-3 h-3 rounded-full bg-rose-500"></span>
                <span>STOP (RED)</span>
              </button>

              <button
                onClick={() => setSelectedState('yellow')}
                className={`py-3 rounded-lg font-bold text-xs font-label-caps border transition-all flex flex-col items-center gap-1 ${
                  selectedState === 'yellow'
                    ? 'bg-amber-600 border-amber-400 text-white shadow-lg shadow-amber-900/50'
                    : 'bg-[#171f33] border-[#3e4850] text-[#bec8d2] hover:text-white'
                }`}
              >
                <span className="w-3 h-3 rounded-full bg-amber-400"></span>
                <span>WAIT (YELLOW)</span>
              </button>

              <button
                onClick={() => setSelectedState('green')}
                className={`py-3 rounded-lg font-bold text-xs font-label-caps border transition-all flex flex-col items-center gap-1 ${
                  selectedState === 'green'
                    ? 'bg-emerald-600 border-emerald-400 text-white shadow-lg shadow-emerald-900/50'
                    : 'bg-[#171f33] border-[#3e4850] text-[#bec8d2] hover:text-white'
                }`}
              >
                <span className="w-3 h-3 rounded-full bg-emerald-400"></span>
                <span>CLEAR (GREEN)</span>
              </button>
            </div>
          </div>

          <div>
            <label className="text-xs font-label-caps text-[#bec8d2] block mb-1">
              HOLD DURATION: {durationSec} SECONDS
            </label>
            <input
              type="range"
              min={15}
              max={300}
              step={15}
              value={durationSec}
              onChange={(e) => setDurationSec(Number(e.target.value))}
              className="w-full accent-[#89ceff] cursor-pointer"
            />
            <div className="flex justify-between text-[10px] font-data-mono text-[#bec8d2]/70 mt-1">
              <span>15s</span>
              <span>60s</span>
              <span>180s</span>
              <span>300s</span>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-[#3e4850] flex gap-3">
          <button
            onClick={onClose}
            className="w-1/2 py-2.5 border border-[#3e4850] text-[#bec8d2] hover:bg-[#2d3449] rounded-lg text-xs font-label-caps font-bold"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            className="w-1/2 py-2.5 bg-red-700 hover:bg-red-600 text-white rounded-lg text-xs font-label-caps font-bold shadow-lg"
          >
            Execute Override
          </button>
        </div>
      </div>
    </div>
  );
};
