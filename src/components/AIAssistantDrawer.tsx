import React, { useState } from 'react';
import { IntersectionData } from '../types';

interface AIAssistantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentIntersection: IntersectionData;
}

export const AIAssistantDrawer: React.FC<AIAssistantDrawerProps> = ({
  isOpen,
  onClose,
  currentIntersection,
}) => {
  const [prompt, setPrompt] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [aiResponse, setAiResponse] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleQuery = async (customPrompt?: string) => {
    const textToQuery = customPrompt || prompt;
    if (!textToQuery && !customPrompt) return;

   setLoading(true);
setAiResponse(null);
setPrompt('');

    try {
      const res = await fetch('/api/gemini/traffic-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          intersectionName: currentIntersection.name,
          currentFlow: currentIntersection.currentFlowVpm,
          queueLength: currentIntersection.queueLengthMeters,
          co2Ppm: currentIntersection.co2Ppm,
          prompt: textToQuery,
        }),
      });

     const data = await res.json();

if (!res.ok) {
  setAiResponse(
    data.fallback ||
      data.error ||
      'Unable to generate AI traffic analysis.'
  );
  return;
}

if (data.success && data.analysis) {
  setAiResponse(data.analysis);
} else if (data.fallback) {
  setAiResponse(data.fallback);
} else {
  setAiResponse(
     'The AI service returned no analysis. No traffic-control recommendation was generated.'
  );
}
    } catch (err) {
      console.error(err);
      setAiResponse(
        'Unable to reach the Traffic.AI backend. No traffic-control recommendation was generated.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-y-0 right-0 w-full max-w-md bg-[#0f172a]/95 border-l border-[#3e4850] backdrop-blur-2xl z-[110] shadow-2xl p-6 flex flex-col justify-between">
      <div>
        {/* Header */}
        <div className="flex justify-between items-center pb-4 border-b border-[#3e4850]/60">
          <div className="flex items-center gap-2 text-[#89ceff]">
            <span className="material-symbols-outlined">auto_awesome</span>
            <h3 className="text-sm font-bold font-data-mono">AI TRAFFIC COMMAND COPILOT</h3>
          </div>
          <button onClick={onClose} className="text-[#bec8d2] hover:text-white p-1">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Current Intersection Context Badge */}
        <div className="my-4 p-3 bg-[#171f33] border border-[#89ceff]/30 rounded-xl text-xs font-data-mono">
          <span className="text-[#89ceff] font-bold block mb-0.5">ACTIVE TELEMETRY CONTEXT</span>
          <span className="text-white">{currentIntersection.name}</span>
          <div className="text-[10px] text-[#bec8d2] mt-1 flex gap-3">
            <span>Flow: {currentIntersection.currentFlowVpm} vpm</span>
            <span>Queue: {currentIntersection.queueLengthMeters}m</span>
            <span>CO2: {currentIntersection.co2Ppm} ppm</span>
          </div>
        </div>

        {/* Preset Prompt Suggestions */}
        <div className="space-y-2 mb-4">
          <span className="text-[10px] font-label-caps text-[#bec8d2]">QUICK AI ACTION PROMPTS</span>
          <div className="grid grid-cols-1 gap-2">
            <button
              onClick={() => handleQuery(`Audit signal timing for ${currentIntersection.name} and suggest optimal green wave duration.`)}
              className="p-2.5 bg-[#171f33] hover:bg-[#2d3449] border border-[#3e4850] rounded-lg text-left text-xs font-data-mono text-[#dae2fd] hover:text-[#89ceff] transition-all"
            >
              ⚡ Audit signal cycle & green wave
            </button>

            <button
              onClick={() => handleQuery(`Analyze CO2 emission reduction strategies for ${currentIntersection.name} with current CO2 at ${currentIntersection.co2Ppm} ppm.`)}
              className="p-2.5 bg-[#171f33] hover:bg-[#2d3449] border border-[#3e4850] rounded-lg text-left text-xs font-data-mono text-[#dae2fd] hover:text-[#89ceff] transition-all"
            >
              🌱 Emission mitigation strategy
            </button>

            <button
              onClick={() => handleQuery(`Provide emergency green corridor clearing protocol for ${currentIntersection.name}.`)}
              className="p-2.5 bg-[#171f33] hover:bg-[#2d3449] border border-[#3e4850] rounded-lg text-left text-xs font-data-mono text-[#dae2fd] hover:text-[#89ceff] transition-all"
            >
              🚨 Emergency vehicle green corridor strategy
            </button>
          </div>
        </div>

        {/* AI Output Box */}
        <div className="bg-[#0b1326] border border-[#3e4850]/60 rounded-xl p-4 min-h-[180px] max-h-[300px] overflow-y-auto font-data-mono text-xs leading-relaxed text-[#dae2fd]">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-32 gap-3 text-[#89ceff]">
              <span className="material-symbols-outlined text-3xl animate-spin">auto_awesome</span>
              <span>Gemini AI Analyzing Intersection Telemetry...</span>
            </div>
          ) : aiResponse ? (
            <div className="whitespace-pre-line text-[#dae2fd]">{aiResponse}</div>
          ) : (
            <div className="text-[#bec8d2]/60 text-center py-8">
              Select a quick prompt or type a custom question below to consult Gemini AI.
            </div>
          )}
        </div>
      </div>

      {/* Input Field */}
      <div className="pt-4 border-t border-[#3e4850]/60">
        <div className="flex gap-2">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleQuery()}
            placeholder="Ask AI Command Copilot..."
            className="flex-1 bg-[#171f33] border border-[#3e4850] rounded-lg px-3 py-2 text-xs font-data-mono text-white focus:border-[#89ceff] focus:outline-none"
          />
          <button
            onClick={() => handleQuery()}
            disabled={loading}
            className="px-4 py-2 bg-[#89ceff] hover:bg-[#38bdf8] text-[#00344d] font-bold rounded-lg text-xs font-label-caps"
          >
            Ask
          </button>
        </div>
      </div>
    </div>
  );
};
