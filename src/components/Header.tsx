import React from 'react';
import { SubNavTab } from '../types';
import { ADMIN_AVATAR_URL } from '../data/mockData';

interface HeaderProps {
  subNavTab: SubNavTab;
  setSubNavTab: (tab: SubNavTab) => void;
  onOpenGlobalStats: () => void;
  onTriggerEmergencyOverride: () => void;
  onOpenAICopilot: () => void;
  unreadAlertCount: number;
  onToggleNotifications: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  subNavTab,
  setSubNavTab,
  onOpenGlobalStats,
  onTriggerEmergencyOverride,
  onOpenAICopilot,
  unreadAlertCount,
  onToggleNotifications,
}) => {
  return (
    <header className="fixed top-0 right-0 w-[calc(100%-16rem)] h-16 z-50 bg-[#171f33]/85 border-b border-[#3e4850]/40 backdrop-blur-xl px-6 flex justify-between items-center shadow-md">
      {/* Title & Sub Navigation Tabs */}
      <div className="flex items-center gap-8">
        <h1 className="text-lg md:text-xl font-extrabold text-[#89ceff] tracking-tight flex items-center gap-2">
          <span>Traffic.AI Command</span>
        </h1>

        <div className="hidden md:flex items-center gap-6">
          <button
            onClick={() => setSubNavTab('health')}
            className={`text-xs font-label-caps transition-all pb-1 ${
              subNavTab === 'health'
                ? 'text-[#89ceff] border-b-2 border-[#89ceff] font-bold'
                : 'text-[#bec8d2] hover:text-[#89ceff]'
            }`}
          >
            Network Health
          </button>
          <button
            onClick={() => setSubNavTab('sync')}
            className={`text-xs font-label-caps transition-all pb-1 ${
              subNavTab === 'sync'
                ? 'text-[#89ceff] border-b-2 border-[#89ceff] font-bold'
                : 'text-[#bec8d2] hover:text-[#89ceff]'
            }`}
          >
            Regional Sync
          </button>
          <button
            onClick={() => setSubNavTab('priority_logs')}
            className={`text-xs font-label-caps transition-all pb-1 ${
              subNavTab === 'priority_logs'
                ? 'text-[#89ceff] border-b-2 border-[#89ceff] font-bold'
                : 'text-[#bec8d2] hover:text-[#89ceff]'
            }`}
          >
            Priority Logs
          </button>
        </div>
      </div>

      {/* Action Buttons & Quick Telemetry Controls */}
      <div className="flex items-center gap-3">
        {/* Gemini AI Copilot Button */}
        <button
          onClick={onOpenAICopilot}
          className="flex items-center gap-1.5 text-xs font-label-caps bg-[#89ceff]/10 hover:bg-[#89ceff]/20 text-[#89ceff] border border-[#89ceff]/30 px-3 py-1.5 rounded-md transition-all shadow-sm"
          title="Open AI Command Copilot"
        >
          <span className="material-symbols-outlined text-sm">auto_awesome</span>
          <span className="hidden sm:inline">AI Copilot</span>
        </button>

        {/* Global Stats Button */}
        <button
          onClick={onOpenGlobalStats}
          className="text-xs font-label-caps text-[#89ceff] border border-[#89ceff]/30 px-3.5 py-1.5 rounded-md hover:bg-[#89ceff]/10 transition-all"
        >
          Global Stats
        </button>

        {/* Emergency Override Button */}
        <button
          onClick={onTriggerEmergencyOverride}
          className="bg-red-900/80 hover:bg-red-800 text-rose-200 border border-red-500/50 text-xs font-label-caps px-3.5 py-1.5 rounded-md font-bold transition-all shadow-md hover:shadow-red-900/40 active:scale-95 flex items-center gap-1.5"
        >
          <span className="material-symbols-outlined text-sm text-rose-300">warning</span>
          <span>Emergency Override</span>
        </button>

        {/* Icons & Profile Avatar */}
        <div className="flex items-center gap-3 border-l border-[#3e4850]/50 pl-4 ml-1">
          <button
            onClick={onToggleNotifications}
            className="relative p-1 text-[#bec8d2] hover:text-[#89ceff] transition-all"
            title="Notifications"
          >
            <span className="material-symbols-outlined text-xl">notifications_active</span>
            {unreadAlertCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold animate-pulse">
                {unreadAlertCount}
              </span>
            )}
          </button>

          <button
            className="p-1 text-[#bec8d2] hover:text-[#89ceff] transition-all"
            title="Sensors Telemetry Grid"
          >
            <span className="material-symbols-outlined text-xl">sensors</span>
          </button>

          <button
            className="p-1 text-[#bec8d2] hover:text-[#89ceff] transition-all"
            title="Regional Node Tree"
          >
            <span className="material-symbols-outlined text-xl">account_tree</span>
          </button>

          {/* Profile Picture */}
          <div className="w-8 h-8 rounded-full overflow-hidden border border-[#89ceff]/40 ml-2 shadow-inner ring-2 ring-[#89ceff]/20 cursor-pointer hover:ring-[#89ceff]">
            <img
              src={ADMIN_AVATAR_URL}
              alt="System Administrator Command Operator"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>
    </header>
  );
};
