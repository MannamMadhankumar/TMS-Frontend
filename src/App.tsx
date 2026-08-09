/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { ActiveTab, SubNavTab, IntersectionData, EventLog, SignalLightState } from './types';
import { INITIAL_INTERSECTIONS, INITIAL_EVENT_LOGS } from './data/mockData';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { IntersectionDetailView } from './components/IntersectionDetailView';
import { DashboardView } from './components/DashboardView';
import { EmergencyView } from './components/EmergencyView';
import { ReportsView } from './components/ReportsView';
import { SystemScanModal } from './components/SystemScanModal';
import { ManualOverrideModal } from './components/ManualOverrideModal';
import { AIAssistantDrawer } from './components/AIAssistantDrawer';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('intersections');
  const [subNavTab, setSubNavTab] = useState<SubNavTab>('sync');
  const [intersections, setIntersections] = useState<IntersectionData[]>(INITIAL_INTERSECTIONS);
  const [selectedIntersectionId, setSelectedIntersectionId] = useState<string>('INT-504');
  const [eventLogs, setEventLogs] = useState<EventLog[]>(INITIAL_EVENT_LOGS);
  const [aiSensitivity, setAiSensitivity] = useState(
  'High Precision (0.95 Threshold)'
);

const [refreshRate, setRefreshRate] = useState(
  '60 FPS Ultra-HD'
);
  // Modals & Drawers State
  const [isSystemScanOpen, setIsSystemScanOpen] = useState<boolean>(false);
  const [isManualOverrideOpen, setIsManualOverrideOpen] = useState<boolean>(false);
  const [isAICopilotOpen, setIsAICopilotOpen] = useState<boolean>(false);
  const [isGlobalStatsOpen, setIsGlobalStatsOpen] = useState<boolean>(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState<boolean>(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);

  const currentIntersection =
    intersections.find((i) => i.id === selectedIntersectionId) || intersections[0];

  const handleAddEventLog = (log: Omit<EventLog, 'id'>) => {
    const newLog: EventLog = {
      ...log,
      id: `log-${Date.now()}`,
    };
    setEventLogs((prev) => [newLog, ...prev]);
  };

  const handleApplySignalOverride = (newState: SignalLightState, duration: number) => {
    setIntersections((prev) =>
      prev.map((item) =>
        item.id === selectedIntersectionId
          ? {
              ...item,
              signalState: newState,
              secondsRemaining: duration,
              isManualOverride: true,
            }
          : item
      )
    );
  };

 const handleTriggerEmergencyOverride = () => {
  const emergencyIntersectionIds = ['INT-504', 'INT-505'];

  setIntersections((prev) =>
    prev.map((item) =>
      emergencyIntersectionIds.includes(item.id)
        ? {
            ...item,
            signalState: 'green',
            secondsRemaining: 120,
            emergencyStatus: 'ACTIVE_PREEMPT',
          }
        : item
    )
  );

  const nowStr = new Date().toTimeString().split(' ')[0] + '.000';

  handleAddEventLog({
    timestamp: nowStr,
    entity: 'EMERGENCY_CORRIDOR',
    eventType:
      'EMERGENCY PRE-EMPTION ACTIVATED: INT-504 & INT-505 Green Wave',
    aiConfidence: '1.000',
    status: 'ALERT',
    intersectionId: 'INT-504',
  });

  alert(
    'Emergency corridor activated: INT-504 and INT-505 set to Green Clearance Wave for 120s.'
  );
};
  const handleEmergencyCorridor = (intersectionIds: string[]) => {
  setIntersections((prev) =>
    prev.map((item) =>
      intersectionIds.includes(item.id)
        ? {
            ...item,
            signalState: 'green',
            secondsRemaining: 120,
            emergencyStatus: 'ACTIVE_PREEMPT',
          }
        : item
    )
  );
};

  return (
    <div className="min-h-screen bg-[#0b1326] text-[#dae2fd] font-[#Inter] selection:bg-[#89ceff]/30 selection:text-[#89ceff]">
      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenSystemScan={() => setIsSystemScanOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onLogout={() => {
          if (confirm('Are you sure you want to log out of Command Center Alpha?')) {
            alert('Session logged out successfully.');
          }
        }}
      />

      {/* Top Header App Bar */}
      <Header
        subNavTab={subNavTab}
        setSubNavTab={setSubNavTab}
        onOpenGlobalStats={() => setIsGlobalStatsOpen(!isGlobalStatsOpen)}
        onTriggerEmergencyOverride={handleTriggerEmergencyOverride}
        onOpenAICopilot={() => setIsAICopilotOpen(true)}
        unreadAlertCount={3}
        onToggleNotifications={() => setIsNotificationsOpen(!isNotificationsOpen)}
      />

      {/* Main Content Area */}
      <main className="ml-64 pt-20 p-6 min-h-screen pb-16">
        {activeTab === 'intersections' && (
          <IntersectionDetailView
            intersections={intersections}
            selectedIntersectionId={selectedIntersectionId}
            onSelectIntersection={setSelectedIntersectionId}
            eventLogs={eventLogs}
            onAddEventLog={handleAddEventLog}
            onOpenManualOverrideModal={() => setIsManualOverrideOpen(true)}
          />
        )}

        {activeTab === 'dashboard' && (
          <DashboardView
            intersections={intersections}
            onSelectIntersection={(id) => {
              setSelectedIntersectionId(id);
              setActiveTab('intersections');
            }}
            onOpenSystemScan={() => setIsSystemScanOpen(true)}
          />
        )}

        {activeTab === 'emergency' && (
        <EmergencyView
  onAddEventLog={handleAddEventLog}
  onActivateEmergencyCorridor={handleEmergencyCorridor}
/>
        )}

        {activeTab === 'reports' && <ReportsView />}
      </main>

      {/* Modals & Slideouts */}
      <SystemScanModal
        isOpen={isSystemScanOpen}
        onClose={() => setIsSystemScanOpen(false)}
      />

      <ManualOverrideModal
        isOpen={isManualOverrideOpen}
        onClose={() => setIsManualOverrideOpen(false)}
        intersectionName={currentIntersection.name}
        intersectionId={currentIntersection.id}
        currentSignalState={currentIntersection.signalState}
        onApplyOverride={handleApplySignalOverride}
        onAddEventLog={handleAddEventLog}
      />

      <AIAssistantDrawer
        isOpen={isAICopilotOpen}
        onClose={() => setIsAICopilotOpen(false)}
        currentIntersection={currentIntersection}
      />

      {/* Global Stats Slideout Modal */}
      {isGlobalStatsOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="glass-panel w-full max-w-lg rounded-2xl border border-[#3e4850] p-6 shadow-2xl bg-[#0b1326]/95">
            <div className="flex justify-between items-center pb-4 border-b border-[#3e4850]">
              <h3 className="text-sm font-bold text-white font-data-mono">REGIONAL GLOBAL STATS AUDIT</h3>
              <button onClick={() => setIsGlobalStatsOpen(false)} className="text-[#bec8d2] hover:text-white">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="py-4 space-y-3 font-data-mono text-xs">
              <div className="flex justify-between p-3 bg-[#171f33] rounded-lg">
                <span className="text-[#bec8d2]">Active Intersections:</span>
                <span className="text-[#89ceff] font-bold">{intersections.length} Nodes</span>
              </div>
              <div className="flex justify-between p-3 bg-[#171f33] rounded-lg">
                <span className="text-[#bec8d2]">Total Managed Vehicles Today:</span>
                <span className="text-white font-bold">142,890 Vehicles</span>
              </div>
              <div className="flex justify-between p-3 bg-[#171f33] rounded-lg">
                <span className="text-[#bec8d2]">Average Delay Reduction:</span>
                <span className="text-emerald-400 font-bold">-38.4%</span>
              </div>
              <div className="flex justify-between p-3 bg-[#171f33] rounded-lg">
                <span className="text-[#bec8d2]">CO2 Reduction Volume:</span>
                <span className="text-emerald-400 font-bold">1.2 Tons / Day</span>
              </div>
            </div>
            <div className="pt-4 border-t border-[#3e4850] flex justify-end">
              <button
                onClick={() => setIsGlobalStatsOpen(false)}
                className="px-4 py-2 bg-[#89ceff] text-[#00344d] font-bold text-xs rounded-lg font-label-caps"
              >
                Close Audit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Notifications Drawer */}
      {isNotificationsOpen && (
        <div className="fixed top-16 right-6 w-80 bg-[#171f33] border border-[#3e4850] rounded-2xl shadow-2xl z-[90] p-4 font-data-mono text-xs">
          <div className="flex justify-between items-center pb-2 border-b border-[#3e4850]">
            <span className="font-bold text-[#89ceff]">SYSTEM NOTIFICATIONS (3)</span>
            <button onClick={() => setIsNotificationsOpen(false)} className="text-[#bec8d2]">
              <span className="material-symbols-outlined text-sm">close</span>
            </button>
          </div>
          <div className="space-y-2 mt-3">
            <div className="p-2.5 bg-[#0b1326] border border-[#3e4850] rounded-lg">
              <span className="text-amber-400 font-bold block">INT-302 Queue Warning</span>
              <span className="text-[10px] text-[#bec8d2]">31.5m queue length on exit ramp</span>
            </div>
            <div className="p-2.5 bg-[#0b1326] border border-[#3e4850] rounded-lg">
              <span className="text-emerald-400 font-bold block">INT-504 CV Sync Success</span>
              <span className="text-[10px] text-[#bec8d2]">Camera 02 streaming 60.0 FPS</span>
            </div>
            <div className="p-2.5 bg-[#0b1326] border border-[#3e4850] rounded-lg">
              <span className="text-[#89ceff] font-bold block">Air Quality Check Passed</span>
              <span className="text-[10px] text-[#bec8d2]">All regional sensors optimal</span>
            </div>
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {isSettingsOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="glass-panel w-full max-w-md rounded-2xl border border-[#3e4850] p-6 shadow-2xl bg-[#0b1326]/95">
            <div className="flex justify-between items-center pb-4 border-b border-[#3e4850]">
              <h3 className="text-sm font-bold text-white font-data-mono">COMMAND SETTINGS</h3>
              <button onClick={() => setIsSettingsOpen(false)} className="text-[#bec8d2] hover:text-white">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="py-4 space-y-4 font-data-mono text-xs">
              <div>
                <label className="text-[#bec8d2] block mb-1">AI Inference Model Sensitivity</label>
               <select
  value={aiSensitivity}
  onChange={(e) => setAiSensitivity(e.target.value)}
  className="w-full bg-[#171f33] border border-[#3e4850] rounded p-2 text-white"
>
                  <option>High Precision (0.95 Threshold)</option>
                  <option>Balanced (0.85 Threshold)</option>
                  <option>High Recall (0.75 Threshold)</option>
                </select>
              </div>

              <div>
                <label className="text-[#bec8d2] block mb-1">Video Stream Refresh Rate</label>
                <select
  value={refreshRate}
  onChange={(e) => setRefreshRate(e.target.value)}
  className="w-full bg-[#171f33] border border-[#3e4850] rounded p-2 text-white"
>
                  <option>60 FPS Ultra-HD</option>
                  <option>30 FPS Standard</option>
                  <option>15 FPS Low-Bandwidth</option>
                </select>
              </div>
            </div>
            <div className="pt-4 border-t border-[#3e4850] flex justify-end">
              <button
                onClick={() => setIsSettingsOpen(false)}
                className="px-4 py-2 bg-[#89ceff] text-[#00344d] font-bold text-xs rounded-lg font-label-caps"
              >
                Save Preferences
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
