import React from 'react';
import { ActiveTab } from '../types';

interface SidebarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  onOpenSystemScan: () => void;
  onOpenSettings: () => void;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  onOpenSystemScan,
  onOpenSettings,
  onLogout,
}) => {
  return (
    <aside className="fixed left-0 top-0 h-screen w-64 border-r border-[#3e4850]/50 bg-[#0f172a]/90 backdrop-blur-xl z-[60] flex flex-col py-4">
      {/* Brand Logo */}
      <div className="px-6 mb-8">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-[#89ceff] text-2xl">traffic</span>
          <span className="text-xl font-bold tracking-tight text-[#89ceff]">TRAFFIC.AI</span>
        </div>
        <p className="text-xs font-data-mono text-[#bec8d2]/70 mt-1 uppercase tracking-wider">
          Command Center Alpha
        </p>
      </div>

      {/* Main Navigation */}
      <nav className="flex-1 px-4 space-y-1">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`w-full flex items-center gap-3 p-3 rounded-lg transition-all text-left ${
            activeTab === 'dashboard'
              ? 'text-[#89ceff] font-bold border-r-2 border-[#89ceff] bg-[#2d3449]/40 shadow-sm'
              : 'text-[#bec8d2] hover:bg-[#2d3449]/30 hover:text-white font-medium'
          }`}
        >
          <span className="material-symbols-outlined">dashboard</span>
          <span className="text-xs font-label-caps tracking-wider">Dashboard</span>
        </button>

        <button
          onClick={() => setActiveTab('intersections')}
          className={`w-full flex items-center gap-3 p-3 rounded-lg transition-all text-left ${
            activeTab === 'intersections'
              ? 'text-[#89ceff] font-bold border-r-2 border-[#89ceff] bg-[#2d3449]/40 shadow-sm'
              : 'text-[#bec8d2] hover:bg-[#2d3449]/30 hover:text-white font-medium'
          }`}
        >
          <span className="material-symbols-outlined">traffic</span>
          <span className="text-xs font-label-caps tracking-wider">Intersections</span>
        </button>

        <button
          onClick={() => setActiveTab('emergency')}
          className={`w-full flex items-center gap-3 p-3 rounded-lg transition-all text-left ${
            activeTab === 'emergency'
              ? 'text-[#89ceff] font-bold border-r-2 border-[#89ceff] bg-[#2d3449]/40 shadow-sm'
              : 'text-[#bec8d2] hover:bg-[#2d3449]/30 hover:text-white font-medium'
          }`}
        >
          <span className="material-symbols-outlined">emergency_home</span>
          <span className="text-xs font-label-caps tracking-wider">Emergency</span>
        </button>

        <button
          onClick={() => setActiveTab('reports')}
          className={`w-full flex items-center gap-3 p-3 rounded-lg transition-all text-left ${
            activeTab === 'reports'
              ? 'text-[#89ceff] font-bold border-r-2 border-[#89ceff] bg-[#2d3449]/40 shadow-sm'
              : 'text-[#bec8d2] hover:bg-[#2d3449]/30 hover:text-white font-medium'
          }`}
        >
          <span className="material-symbols-outlined">analytics</span>
          <span className="text-xs font-label-caps tracking-wider">Reports</span>
        </button>
      </nav>

      {/* System Scan Action & Bottom Links */}
      <div className="px-4 py-4 mt-auto border-t border-[#3e4850]/30">
        <button
          onClick={onOpenSystemScan}
          className="w-full bg-[#89ceff] hover:bg-[#38bdf8] text-[#00344d] font-bold py-2.5 px-4 rounded-lg text-xs font-label-caps mb-4 transition-all shadow-lg hover:shadow-[#89ceff]/20 active:scale-95 flex items-center justify-center gap-2"
        >
          <span className="material-symbols-outlined text-sm">radar</span>
          <span>System Scan</span>
        </button>

        <div className="space-y-1">
          <button
            onClick={onOpenSettings}
            className="w-full flex items-center gap-3 p-2.5 rounded-lg text-[#bec8d2] hover:text-[#89ceff] hover:bg-[#2d3449]/20 transition-all text-left"
          >
            <span className="material-symbols-outlined text-sm">settings</span>
            <span className="text-xs font-label-caps">Settings</span>
          </button>

          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 p-2.5 rounded-lg text-[#bec8d2] hover:text-rose-400 hover:bg-[#2d3449]/20 transition-all text-left"
          >
            <span className="material-symbols-outlined text-sm">logout</span>
            <span className="text-xs font-label-caps">Log Out</span>
          </button>
        </div>
      </div>
    </aside>
  );
};
