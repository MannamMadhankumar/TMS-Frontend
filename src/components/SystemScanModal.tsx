import React, { useState, useEffect } from 'react';

interface SystemScanModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SystemScanModal: React.FC<SystemScanModalProps> = ({ isOpen, onClose }) => {
  const [progress, setProgress] = useState<number>(0);
  const [currentStep, setCurrentStep] = useState<string>('Initializing Diagnostic Sweep...');
  const [logs, setLogs] = useState<string[]>([]);
  const [isDone, setIsDone] = useState<boolean>(false);

  useEffect(() => {
    if (!isOpen) {
      setProgress(0);
      setLogs([]);
      setIsDone(false);
      return;
    }

    const steps = [
      { pct: 15, msg: 'Testing 12 Camera Video Streams & RTSP feeds...', log: 'CAM_NORTH_02: 60.0 FPS • Latency 14ms (Optimal)' },
      { pct: 40, msg: 'Verifying Computer Vision Bounding Box Model Inference...', log: 'AI Model Tensor Core: 0.998 Confidence • GPU Load 28%' },
      { pct: 65, msg: 'Pinging Signal Controller Hardware (INT-504, 505, 302, 201)...', log: 'Signal Relay Latency: 2ms • Safety Interlock Clear' },
      { pct: 85, msg: 'Auditing Environmental Air & Noise Sensor Array...', log: 'CO2 Array: 412 PPM • Acoustic Sensor: 72 dB' },
      { pct: 100, msg: 'Diagnostic Complete. All Systems Nominal.', log: 'System Health Index: 99.98% • Zero Critical Anomaly' },
    ];

    let stepIdx = 0;
    const interval = setInterval(() => {
      if (stepIdx < steps.length) {
        const step = steps[stepIdx];
        setProgress(step.pct);
        setCurrentStep(step.msg);
        setLogs((prev) => [...prev, `[${new Date().toLocaleTimeString()}] ${step.log}`]);
        stepIdx++;
      } else {
        setIsDone(true);
        clearInterval(interval);
      }
    }, 800);

    return () => clearInterval(interval);
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
      <div className="glass-panel w-full max-w-xl rounded-2xl border border-[#3e4850] p-6 shadow-2xl relative bg-[#0b1326]/95">
        <div className="flex justify-between items-center pb-4 border-b border-[#3e4850]/60">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#89ceff] animate-spin">radar</span>
            <h3 className="text-base font-bold text-white font-data-mono">
              SYSTEM DIAGNOSTIC SCAN
            </h3>
          </div>
          {isDone && (
            <button
              onClick={onClose}
              className="text-[#bec8d2] hover:text-white p-1"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          )}
        </div>

        <div className="py-6 space-y-4">
          <div className="flex justify-between items-center text-xs font-data-mono">
            <span className="text-[#bec8d2]">{currentStep}</span>
            <span className="text-[#89ceff] font-bold">{progress}%</span>
          </div>

          <div className="w-full bg-[#2d3449] h-2 rounded-full overflow-hidden">
            <div
              className="bg-[#89ceff] h-full transition-all duration-300 shadow-md"
              style={{ width: `${progress}%` }}
            ></div>
          </div>

          <div className="bg-[#171f33] border border-[#3e4850]/60 rounded-xl p-4 h-48 overflow-y-auto font-data-mono text-xs text-[#dae2fd] space-y-2">
            {logs.map((log, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <span className="text-emerald-400">✓</span>
                <span>{log}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-[#3e4850]/60 flex justify-end">
          <button
            onClick={onClose}
            disabled={!isDone}
            className={`px-5 py-2.5 rounded-lg text-xs font-label-caps font-bold transition-all ${
              isDone
                ? 'bg-[#89ceff] hover:bg-[#38bdf8] text-[#00344d] shadow-lg'
                : 'bg-gray-800 text-gray-500 cursor-not-allowed'
            }`}
          >
            {isDone ? 'Close Diagnostic Report' : 'Scanning...'}
          </button>
        </div>
      </div>
    </div>
  );
};
