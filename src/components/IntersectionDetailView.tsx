import React, { useState, useEffect } from 'react';
import { IntersectionData, EventLog, SignalLightState } from '../types';

interface IntersectionDetailViewProps {
  intersections: IntersectionData[];
  selectedIntersectionId: string;
  onSelectIntersection: (id: string) => void;
  eventLogs: EventLog[];
  onAddEventLog: (log: Omit<EventLog, 'id'>) => void;
  onOpenManualOverrideModal: () => void;
}

export const IntersectionDetailView: React.FC<IntersectionDetailViewProps> = ({
  intersections,
  selectedIntersectionId,
  onSelectIntersection,
  eventLogs,
  onAddEventLog,
  onOpenManualOverrideModal,
}) => {
  const currentIntersection =
    intersections.find((i) => i.id === selectedIntersectionId) || intersections[0];

  // Local interactive states
  const [selectedCamIndex, setSelectedCamIndex] = useState<number>(0);
  const [showCVOverlay, setShowCVOverlay] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [isSelectorOpen, setIsSelectorOpen] = useState<boolean>(false);

  // Live signal countdown timer
  const [timeLeft, setTimeLeft] = useState<number>(currentIntersection.secondsRemaining || 39);
  const [signalState, setSignalState] = useState<SignalLightState>(currentIntersection.signalState || 'green');
  const [flowVpm, setFlowVpm] = useState<number>(currentIntersection.currentFlowVpm || 124);

  // Sync state when selected intersection changes
  useEffect(() => {
    setTimeLeft(currentIntersection.secondsRemaining);
    setSignalState(currentIntersection.signalState);
    setFlowVpm(currentIntersection.currentFlowVpm);
    setSelectedCamIndex(0);
  }, [selectedIntersectionId, currentIntersection]);

  // Live clock simulation for signal cycle and flow variations
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          // Cycle signal states automatically in AI mode
          let nextState: SignalLightState = 'green';
          let nextTime = 45;

          if (signalState === 'green') {
            nextState = 'yellow';
            nextTime = 5;
          } else if (signalState === 'yellow') {
            nextState = 'red';
            nextTime = 30;
          } else if (signalState === 'red') {
            nextState = 'green';
            nextTime = 42;
          }

          setSignalState(nextState);

          // Log adaptive cycle adjustment
          const nowStr = new Date().toTimeString().split(' ')[0] + '.' + String(Math.floor(Math.random() * 900) + 100);
          onAddEventLog({
            timestamp: nowStr,
            entity: `SIG_CTRL_${currentIntersection.code.replace('-', '')}`,
            eventType: `Adaptive Cycle Transition -> ${nextState.toUpperCase()} (${nextTime}s)`,
            aiConfidence: (0.85 + Math.random() * 0.14).toFixed(3),
            status: 'APPLIED',
            intersectionId: currentIntersection.id,
          });

          return nextTime;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [signalState, currentIntersection, onAddEventLog]);

  // Subtle live VPM random fluctuation to simulate active sensor telemetry
  useEffect(() => {
    const interval = setInterval(() => {
      setFlowVpm((prev) => {
        const delta = Math.floor(Math.random() * 5) - 2;
        return Math.max(20, prev + delta);
      });
    }, 3500);
    return () => clearInterval(interval);
  }, []);

  const activeCam = currentIntersection.cameras[selectedCamIndex] || currentIntersection.cameras[0];

  // Helper for status light rendering
  const isGreenActive = signalState === 'green';
  const isYellowActive = signalState === 'yellow';
  const isRedActive = signalState === 'red';

  // Filter logs for this intersection or global
  const filteredLogs = eventLogs.filter(
    (l) => l.intersectionId === currentIntersection.id || l.intersectionId === 'GLOBAL'
  ).slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb & Title Header Section */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pt-2">
        <div>
          {/* Breadcrumb with Dropdown Switcher */}
          <div className="relative inline-block mb-2">
            <button
              onClick={() => setIsSelectorOpen(!isSelectorOpen)}
              className="flex items-center gap-2 text-xs font-label-caps text-[#bec8d2] hover:text-[#89ceff] transition-colors group"
            >
              <span>{currentIntersection.region}</span>
              <span className="material-symbols-outlined text-sm">chevron_right</span>
              <span className="text-[#89ceff] font-bold border-b border-dashed border-[#89ceff]/50 group-hover:border-[#89ceff]">
                {currentIntersection.code}: {currentIntersection.name.toUpperCase()}
              </span>
              <span className="material-symbols-outlined text-sm text-[#89ceff]">arrow_drop_down</span>
            </button>

            {/* Dropdown Menu for Intersections */}
            {isSelectorOpen && (
              <div className="absolute top-full left-0 mt-2 w-72 bg-[#171f33] border border-[#3e4850] rounded-xl shadow-2xl z-50 overflow-hidden backdrop-blur-xl py-1">
                <div className="px-3 py-2 text-[10px] font-label-caps text-[#bec8d2]/70 border-b border-[#3e4850]/40">
                  Select Regional Command Node
                </div>
                {intersections.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      onSelectIntersection(item.id);
                      setIsSelectorOpen(false);
                    }}
                    className={`w-full text-left px-4 py-2.5 text-xs flex justify-between items-center transition-all ${
                      item.id === currentIntersection.id
                        ? 'bg-[#89ceff]/15 text-[#89ceff] font-bold border-l-2 border-[#89ceff]'
                        : 'text-[#dae2fd] hover:bg-[#2d3449]/50 hover:text-white'
                    }`}
                  >
                    <div>
                      <div className="font-bold">{item.code}</div>
                      <div className="text-[11px] opacity-75">{item.name}</div>
                    </div>
                    <span
                      className={`w-2 h-2 rounded-full ${
                        item.signalState === 'green'
                          ? 'bg-emerald-400'
                          : item.signalState === 'yellow'
                          ? 'bg-amber-400'
                          : 'bg-rose-500'
                      }`}
                    ></span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <h2 className="text-3xl lg:text-4xl font-extrabold text-[#dae2fd] tracking-tight">
            {currentIntersection.name}
          </h2>

          <div className="flex flex-wrap items-center gap-4 mt-2">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#89ceff] animate-ping"></span>
              <span className="text-xs font-label-caps text-[#89ceff] font-bold">
                LIVE CV STREAMING
              </span>
            </div>
            <span className="text-xs font-label-caps text-[#bec8d2] px-2 border-l border-[#3e4850]/60">
              UPTIME: {currentIntersection.uptimePct}%
            </span>
            <span className="text-xs font-label-caps text-[#bec8d2] px-2 border-l border-[#3e4850]/60">
              LATENCY: {currentIntersection.latencyMs}ms
            </span>
          </div>
        </div>

        {/* Top Right Quick Metrics */}
        <div className="flex gap-4">
          <div className="glass-panel px-6 py-3.5 rounded-xl flex flex-col items-center justify-center min-w-[130px]">
            <span className="text-[11px] font-label-caps text-[#bec8d2]/80">CURRENT FLOW</span>
            <span className="text-2xl font-bold font-data-mono text-[#89ceff]">
              {flowVpm} <span className="text-xs font-normal text-[#bec8d2]">vpm</span>
            </span>
          </div>
          <div className="glass-panel px-6 py-3.5 rounded-xl flex flex-col items-center justify-center min-w-[130px]">
            <span className="text-[11px] font-label-caps text-[#bec8d2]/80">QUEUE LENGTH</span>
            <span className="text-2xl font-bold font-data-mono text-[#ffb86e]">
              {currentIntersection.queueLengthMeters} <span className="text-xs font-normal text-[#bec8d2]">m</span>
            </span>
          </div>
        </div>
      </div>

      {/* Main Bento Grid Layout */}
      <div className="grid grid-cols-12 gap-6">
        {/* Left Column (8 Cols): Video Feed & Lane Statistics */}
        <div className="col-span-12 lg:col-span-8 space-y-6">
          {/* Live Video Feed Container */}
          <div
            className={`relative aspect-video rounded-xl overflow-hidden border border-[#3e4850] bg-[#131b2e] group shadow-2xl transition-all ${
              isFullscreen ? 'fixed inset-4 z-[100] aspect-auto max-h-[92vh]' : ''
            }`}
          >
            {/* Background Stream Image */}
            <div
              className="absolute inset-0 bg-cover bg-center transition-all duration-700"
              style={{ backgroundImage: `url('${activeCam.imageUrl}')` }}
            >
              {/* Dark subtle overlay for high contrast text */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b1326]/80 via-transparent to-[#0b1326]/40"></div>
            </div>

            {/* Computer Vision Overlays */}
            {showCVOverlay && (
              <div className="absolute inset-0 pointer-events-none">
                {/* Scanning line effect */}
                <div className="scan-line absolute w-full top-1/4"></div>

                {/* Bounding Boxes */}
                {/* SUV Box */}
                <div className="cv-box absolute top-[38%] left-[24%] w-28 h-20 rounded border-2 border-[#89ceff] shadow-lg animate-pulse">
                  <span className="absolute -top-6 left-0 bg-[#89ceff] text-[#00344d] text-[10px] px-1.5 py-0.5 font-bold font-data-mono rounded-t">
                    SUV_772 [98%]
                  </span>
                </div>

                {/* Sedan Box */}
                <div className="cv-box absolute top-[58%] left-[54%] w-24 h-16 rounded border-2 border-[#ffb86e] bg-[#ffb86e]/10">
                  <span className="absolute -top-6 left-0 bg-[#ffb86e] text-[#492900] text-[10px] px-1.5 py-0.5 font-bold font-data-mono rounded-t">
                    SEDAN_412 [94%]
                  </span>
                </div>

                {/* Bus / Commercial Vehicle Box */}
                <div className="cv-box absolute top-[32%] left-[62%] w-32 h-24 rounded border-2 border-emerald-400 bg-emerald-400/10">
                  <span className="absolute -top-6 left-0 bg-emerald-400 text-emerald-950 text-[10px] px-1.5 py-0.5 font-bold font-data-mono rounded-t">
                    BUS_901 [99%]
                  </span>
                </div>

                {/* Lane Identifiers with dashed projection lines */}
                <div className="absolute bottom-12 left-[25%] transform -translate-x-1/2 flex flex-col items-center">
                  <div className="w-0.5 h-16 bg-[#89ceff]/50 border-r border-dashed border-[#89ceff]"></div>
                  <span className="bg-[#222a3d]/90 border border-[#89ceff] px-2 py-0.5 text-xs font-data-mono text-[#89ceff] rounded shadow-md mt-1">
                    LANE 01
                  </span>
                </div>

                <div className="absolute bottom-12 left-[50%] transform -translate-x-1/2 flex flex-col items-center">
                  <div className="w-0.5 h-16 bg-[#89ceff]/50 border-r border-dashed border-[#89ceff]"></div>
                  <span className="bg-[#222a3d]/90 border border-[#89ceff] px-2 py-0.5 text-xs font-data-mono text-[#89ceff] rounded shadow-md mt-1">
                    LANE 02
                  </span>
                </div>

                <div className="absolute bottom-12 left-[75%] transform -translate-x-1/2 flex flex-col items-center">
                  <div className="w-0.5 h-16 bg-[#89ceff]/50 border-r border-dashed border-[#89ceff]"></div>
                  <span className="bg-[#222a3d]/90 border border-[#89ceff] px-2 py-0.5 text-xs font-data-mono text-[#89ceff] rounded shadow-md mt-1">
                    LANE 03
                  </span>
                </div>
              </div>
            )}

            {/* Video Feed Controls Overlay (Top Right) */}
            <div className="absolute top-4 right-4 flex gap-2 z-10">
              {/* Camera Angle Switcher */}
              <div className="relative group/cam">
                <button
                  className="p-2 bg-black/60 hover:bg-black/80 backdrop-blur rounded-lg text-white border border-white/20 transition-all flex items-center gap-1 text-xs"
                  title="Switch Camera Feed"
                >
                  <span className="material-symbols-outlined text-sm">videocam</span>
                  <span className="hidden sm:inline font-data-mono text-[11px]">{activeCam.id}</span>
                </button>

                {/* Camera dropdown on hover or click */}
                <div className="absolute right-0 top-full mt-1 hidden group-hover/cam:block w-48 bg-[#171f33] border border-[#3e4850] rounded-lg shadow-xl overflow-hidden py-1">
                  {currentIntersection.cameras.map((cam, idx) => (
                    <button
                      key={cam.id}
                      onClick={() => setSelectedCamIndex(idx)}
                      className={`w-full text-left px-3 py-2 text-xs flex justify-between items-center ${
                        idx === selectedCamIndex
                          ? 'bg-[#89ceff]/20 text-[#89ceff] font-bold'
                          : 'text-[#dae2fd] hover:bg-[#2d3449]'
                      }`}
                    >
                      <span>{cam.id}</span>
                      <span className="text-[10px] opacity-70">{cam.fps} FPS</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Toggle CV Bounding Boxes */}
              <button
                onClick={() => setShowCVOverlay(!showCVOverlay)}
                className={`p-2 backdrop-blur rounded-lg border transition-all ${
                  showCVOverlay
                    ? 'bg-[#89ceff]/30 border-[#89ceff] text-[#89ceff]'
                    : 'bg-black/60 border-white/20 text-gray-400 hover:text-white'
                }`}
                title="Toggle CV Bounding Box Layers"
              >
                <span className="material-symbols-outlined text-sm">
                  {showCVOverlay ? 'visibility' : 'visibility_off'}
                </span>
              </button>

              {/* Fullscreen Toggle */}
              <button
                onClick={() => setIsFullscreen(!isFullscreen)}
                className="p-2 bg-black/60 hover:bg-black/80 backdrop-blur rounded-lg text-white border border-white/20 transition-all"
                title="Toggle Fullscreen Stream"
              >
                <span className="material-symbols-outlined text-sm">
                  {isFullscreen ? 'fullscreen_exit' : 'fullscreen'}
                </span>
              </button>
            </div>

            {/* Bottom Left Camera Meta Overlay */}
            <div className="absolute bottom-4 left-4 glass-panel px-3.5 py-1.5 rounded-lg flex gap-4 z-10 border border-white/10">
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#bec8d2] font-label-caps">FOV:</span>
                <span className="text-xs text-[#89ceff] font-data-mono font-bold">
                  {activeCam.fov}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#bec8d2] font-label-caps">FPS:</span>
                <span className="text-xs text-[#89ceff] font-data-mono font-bold">
                  {activeCam.fps.toFixed(1)}
                </span>
              </div>
            </div>
          </div>

          {/* Real-time Lane Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {currentIntersection.lanes.map((lane) => (
              <div
                key={lane.id}
                className="glass-panel p-4 rounded-xl border-t-2 border-t-[#89ceff] hover:border-t-sky-300 transition-all shadow-md group"
              >
                <span className="text-[11px] font-label-caps text-[#bec8d2] block mb-1 group-hover:text-white">
                  {lane.name}
                </span>
                <div className="flex justify-between items-end">
                  <span className="text-2xl font-bold font-data-mono text-white">
                    {lane.count}
                  </span>
                  <span
                    className={`text-xs font-bold font-data-mono ${
                      lane.isPositive ? 'text-[#89ceff]' : 'text-rose-400'
                    }`}
                  >
                    {lane.change}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column (4 Cols): Control Panel & Metrics */}
        <div className="col-span-12 lg:col-span-4 space-y-6">
          {/* Adaptive Signal Control Panel */}
          <div className="glass-panel rounded-xl overflow-hidden border border-[#3e4850]/80 shadow-2xl">
            <div className="bg-[#222a3d]/80 px-6 py-4 flex justify-between items-center border-b border-[#3e4850]/60">
              <h3 className="text-xs font-label-caps text-[#89ceff] tracking-wider font-bold">
                Adaptive Signal Control
              </h3>
              <span className="px-2.5 py-0.5 bg-[#89ceff]/20 text-[#89ceff] text-[10px] font-bold font-data-mono rounded border border-[#89ceff]/30">
                AI ACTIVE
              </span>
            </div>

            <div className="p-6">
              {/* Traffic Light Visualizer */}
              <div className="flex justify-center gap-10 mb-8">
                {/* Red Light */}
                <div className="flex flex-col items-center gap-2">
                  <div
                    className={`w-12 h-12 rounded-full border-2 transition-all duration-500 flex items-center justify-center ${
                      isRedActive
                        ? 'bg-rose-600 border-rose-400 glow-red'
                        : 'bg-[#171f33] border-[#3e4850] opacity-40'
                    }`}
                  >
                    {isRedActive && <div className="w-3 h-3 rounded-full bg-rose-200 animate-pulse"></div>}
                  </div>
                  <span
                    className={`text-xs font-label-caps ${
                      isRedActive ? 'text-rose-400 font-bold' : 'opacity-50 text-[#bec8d2]'
                    }`}
                  >
                    STOP
                  </span>
                </div>

                {/* Yellow Light */}
                <div className="flex flex-col items-center gap-2">
                  <div
                    className={`w-12 h-12 rounded-full border-2 transition-all duration-500 flex items-center justify-center ${
                      isYellowActive
                        ? 'bg-amber-500 border-amber-300 glow-yellow'
                        : 'bg-[#171f33] border-[#3e4850] opacity-40'
                    }`}
                  >
                    {isYellowActive && <div className="w-3 h-3 rounded-full bg-amber-100 animate-pulse"></div>}
                  </div>
                  <span
                    className={`text-xs font-label-caps ${
                      isYellowActive ? 'text-amber-400 font-bold' : 'opacity-50 text-[#bec8d2]'
                    }`}
                  >
                    WAIT
                  </span>
                </div>

                {/* Green Light */}
                <div className="flex flex-col items-center gap-2">
                  <div
                    className={`w-12 h-12 rounded-full border-2 transition-all duration-500 flex items-center justify-center ${
                      isGreenActive
                        ? 'bg-emerald-500 border-[#89ceff] glow-green'
                        : 'bg-[#171f33] border-[#3e4850] opacity-40'
                    }`}
                  >
                    {isGreenActive && <div className="w-3 h-3 rounded-full bg-emerald-100 animate-pulse"></div>}
                  </div>
                  <span
                    className={`text-xs font-label-caps ${
                      isGreenActive ? 'text-[#89ceff] font-bold' : 'opacity-50 text-[#bec8d2]'
                    }`}
                  >
                    CLEAR
                  </span>
                </div>
              </div>

              {/* Countdown Timer */}
              <div className="text-center mb-6">
                <div className="text-6xl font-bold font-data-mono text-[#89ceff] tracking-tighter tabular-nums drop-shadow-md">
                  {String(timeLeft).padStart(2, '0')}
                </div>
                <span className="text-xs font-label-caps text-[#bec8d2] mt-1 block tracking-widest">
                  SECONDS REMAINING
                </span>
              </div>

              {/* Demand Progress Bars */}
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between items-center text-xs mb-1">
                    <span className="text-[#bec8d2] font-label-caps">PREDICTED DEMAND (NB)</span>
                    <span className="text-[#89ceff] font-data-mono font-bold">
                      HIGH ({(currentIntersection.predictedDemandNb).toFixed(2)})
                    </span>
                  </div>
                  <div className="w-full bg-[#2d3449] h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-[#89ceff] h-full transition-all duration-500"
                      style={{ width: `${currentIntersection.predictedDemandNb * 100}%` }}
                    ></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center text-xs mb-1">
                    <span className="text-[#bec8d2] font-label-caps">CROSS TRAFFIC (EB/WB)</span>
                    <span className="text-[#ffb86e] font-data-mono font-bold">
                      MODERATE ({(currentIntersection.crossTrafficEbWb).toFixed(2)})
                    </span>
                  </div>
                  <div className="w-full bg-[#2d3449] h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-[#ffb86e] h-full transition-all duration-500"
                      style={{ width: `${currentIntersection.crossTrafficEbWb * 100}%` }}
                    ></div>
                  </div>
                </div>
              </div>

              {/* Control Action Buttons */}
              <div className="mt-8 pt-6 border-t border-[#3e4850]/50 flex flex-col gap-3">
                <button
                  onClick={onOpenManualOverrideModal}
                  className="w-full py-3 bg-red-800 hover:bg-red-700 text-rose-100 font-bold rounded-lg text-xs font-label-caps flex items-center justify-center gap-2 transition-all shadow-lg hover:shadow-red-900/50 active:scale-95 border border-red-500/30"
                >
                  <span className="material-symbols-outlined text-sm">warning</span>
                  <span>MANUAL OVERRIDE</span>
                </button>

                <button
                  onClick={() => {
                    setSignalState('green');
                    setTimeLeft(42);
                    onAddEventLog({
                      timestamp: new Date().toTimeString().split(' ')[0] + '.000',
                      entity: 'SIG_CTRL_' + currentIntersection.code.replace('-', ''),
                      eventType: 'Reset to Automated AI Schedule',
                      aiConfidence: '0.999',
                      status: 'APPLIED',
                      intersectionId: currentIntersection.id,
                    });
                  }}
                  className="w-full py-3 border border-[#3e4850] text-[#dae2fd] hover:bg-[#2d3449] font-bold rounded-lg text-xs font-label-caps transition-all"
                >
                  RESET TO SCHEDULE
                </button>
              </div>
            </div>
          </div>

          {/* Ancillary Sensors Panel */}
          <div className="glass-panel p-6 rounded-xl space-y-4 border border-[#3e4850]/60 shadow-xl">
            <h3 className="text-xs font-label-caps text-[#bec8d2] tracking-wider mb-2 font-bold">
              ANCILLARY METRICS
            </h3>

            {/* CO2 Concentration */}
            <div className="flex items-center justify-between p-2 rounded-lg hover:bg-white/5 transition-colors">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[#89ceff]">air</span>
                <div>
                  <p className="text-[11px] text-[#bec8d2] font-label-caps">CO2 CONC.</p>
                  <p className="text-sm font-data-mono font-bold">{currentIntersection.co2Ppm} PPM</p>
                </div>
              </div>
              <span
                className={`text-[10px] font-bold px-2.5 py-0.5 rounded font-data-mono ${
                  currentIntersection.co2Status === 'OPTIMAL'
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                }`}
              >
                {currentIntersection.co2Status}
              </span>
            </div>

            {/* Noise Level */}
            <div className="flex items-center justify-between p-2 rounded-lg hover:bg-white/5 transition-colors">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[#89ceff]">noise_control_off</span>
                <div>
                  <p className="text-[11px] text-[#bec8d2] font-label-caps">NOISE LVL</p>
                  <p className="text-sm font-data-mono font-bold">{currentIntersection.noiseDb} dB</p>
                </div>
              </div>
              <span
                className={`text-[10px] font-bold px-2.5 py-0.5 rounded font-data-mono ${
                  currentIntersection.noiseStatus === 'OPTIMAL'
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                }`}
              >
                {currentIntersection.noiseStatus}
              </span>
            </div>

            {/* Emergency Pre-Empt Status */}
            <div className="flex items-center justify-between p-2 rounded-lg hover:bg-white/5 transition-colors">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[#89ceff]">emergency_share</span>
                <div>
                  <p className="text-[11px] text-[#bec8d2] font-label-caps">EMERGENCY PRE-EMPT</p>
                  <p className="text-sm font-data-mono font-bold">{currentIntersection.emergencyStatus}</p>
                </div>
              </div>
              <span className="text-[10px] font-bold bg-[#2d3449] text-[#bec8d2] px-2.5 py-0.5 rounded font-data-mono border border-[#3e4850]">
                INACTIVE
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* System Event Logs / Event Feed Section */}
      <div className="glass-panel rounded-xl overflow-hidden border border-[#3e4850]/60 shadow-xl mt-8">
        <div className="bg-[#222a3d]/80 px-6 py-3.5 flex justify-between items-center border-b border-[#3e4850]/60">
          <div className="flex items-center gap-3">
            <h3 className="text-xs font-label-caps text-[#bec8d2] font-bold">SYSTEM EVENT LOGS</h3>
            <span className="text-[10px] bg-[#89ceff]/20 text-[#89ceff] px-2 py-0.5 rounded font-data-mono font-bold">
              REALTIME
            </span>
          </div>
          <button
            onClick={() => {
              // trigger filter archive
            }}
            className="text-xs text-[#89ceff] font-label-caps hover:underline flex items-center gap-1"
          >
            <span>VIEW FULL ARCHIVE</span>
            <span className="material-symbols-outlined text-sm">open_in_new</span>
          </button>
        </div>

        <div className="p-4 overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-[11px] font-label-caps text-[#bec8d2]/70 border-b border-[#3e4850]/40">
                <th className="pb-3 px-4">TIMESTAMP</th>
                <th className="pb-3 px-4">ENTITY</th>
                <th className="pb-3 px-4">EVENT TYPE</th>
                <th className="pb-3 px-4">AI CONFIDENCE</th>
                <th className="pb-3 px-4">STATUS</th>
              </tr>
            </thead>
            <tbody className="text-xs font-data-mono divide-y divide-[#3e4850]/20">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-white/5 transition-colors">
                  <td className="py-3 px-4 text-[#bec8d2]">{log.timestamp}</td>
                  <td className="py-3 px-4 text-white font-bold">{log.entity}</td>
                  <td className="py-3 px-4 text-[#dae2fd]">{log.eventType}</td>
                  <td className="py-3 px-4 text-[#89ceff]">{log.aiConfidence}</td>
                  <td className="py-3 px-4">
                    <span className="flex items-center gap-2">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          log.status === 'PROCESSED' || log.status === 'APPLIED'
                            ? 'bg-emerald-400'
                            : log.status === 'WARNING'
                            ? 'bg-amber-400'
                            : 'bg-[#89ceff]'
                        }`}
                      ></span>
                      <span
                        className={`font-bold ${
                          log.status === 'PROCESSED' || log.status === 'APPLIED'
                            ? 'text-emerald-400'
                            : log.status === 'WARNING'
                            ? 'text-amber-400'
                            : 'text-[#89ceff]'
                        }`}
                      >
                        {log.status}
                      </span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
