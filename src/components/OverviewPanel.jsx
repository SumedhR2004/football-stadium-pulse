import React from 'react';
import { Languages, ArrowRight, Activity, Database } from 'lucide-react';

/**
 * OverviewPanel component showing the system overview, architecture mapping, and launch guides.
 * @component
 */
export default function OverviewPanel({ setActiveTab }) {
  return (
    <div id="panel-overview" role="tabpanel" aria-labelledby="tab-overview" className="py-10 space-y-12">
      
      {/* HERO SECTION */}
      <div className="text-center space-y-6 max-w-3xl mx-auto">
        <span className="px-3 py-1 bg-gradient-to-r from-rose-500/20 to-amber-500/20 border border-rose-500/30 text-rose-300 text-xs font-semibold uppercase tracking-widest rounded-full">
          GenAI Stadium Operations MVP
        </span>
        <h2 className="text-4xl sm:text-6xl font-extrabold tracking-tight">
          Responsive Stadium Intelligence. <br/>
          <span className="bg-gradient-to-r from-rose-500 via-amber-400 to-indigo-400 bg-clip-text text-transparent">
            Instant Fan Connection.
          </span>
        </h2>
        <p className="text-base sm:text-lg text-slate-400 leading-relaxed">
          Stadium Pulse coordinates crowd flow operations and multilingual guest support under a single, unified Gemini GenAI core. Built specifically for stadium volunteers, operations coordinators, and international fans at the FIFA World Cup 2026.
        </p>
        
        <div className="flex flex-wrap justify-center gap-4 pt-4">
          <button 
            onClick={() => setActiveTab('staff')}
            aria-label="Launch Staff Dashboard Operations View"
            className="bg-rose-600 hover:bg-rose-500 text-white font-medium px-6 py-3 rounded-xl transition flex items-center gap-2 group shadow-lg shadow-rose-950/40 cursor-pointer"
          >
            Launch Staff Dashboard
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
          </button>
          <button 
            onClick={() => setActiveTab('fan')}
            aria-label="Open Fan Concierge Support Chat"
            className="bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 font-medium px-6 py-3 rounded-xl transition flex items-center gap-2 cursor-pointer"
          >
            Open Fan Concierge
            <Languages className="w-4 h-4 text-indigo-400" />
          </button>
        </div>
      </div>

      {/* PROBLEM STATEMENT ALIGNMENT MAP - SECTION 6 COMPLIANCE */}
      <div className="bg-slate-900/40 border border-slate-850 rounded-3xl p-6 sm:p-8 max-w-4xl mx-auto relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
          <Database className="w-96 h-96 text-rose-500" />
        </div>
        
        <div className="relative z-10 space-y-6">
          <div>
            <span className="text-[10px] text-indigo-400 font-bold bg-indigo-500/10 px-2 py-0.5 rounded uppercase tracking-wider">
              Alignment Map
            </span>
            <h3 className="text-xl sm:text-2xl font-bold text-white mt-2">
              World Cup 2026 Challenge Matrix
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Plain-language mapping showing how Stadium Pulse addresses the Hackathon Operational briefs.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 bg-slate-950/60 border border-slate-850 rounded-2xl space-y-1.5">
              <h4 className="font-bold text-rose-400 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5" />
                Crowd Flow & Operations Support
              </h4>
              <p className="text-slate-400 leading-relaxed">
                Connects gate sensor metrics (Gates A to F) and match phases to a real-time AI alert dashboard. Suggests physical volunteer re-routes when density reaches Warning (70%) or Critical (90%) thresholds.
              </p>
            </div>

            <div className="p-4 bg-slate-950/60 border border-slate-850 rounded-2xl space-y-1.5">
              <h4 className="font-bold text-indigo-400 flex items-center gap-1.5">
                <Languages className="w-3.5 h-3.5" />
                Multilingual Guidance & Translation
              </h4>
              <p className="text-slate-400 leading-relaxed">
                Automatically detects input dialects (English, Spanish, German, French) and translates navigation context from our stadium database, preventing visitor language confusion.
              </p>
            </div>

            <div className="p-4 bg-slate-950/60 border border-slate-850 rounded-2xl space-y-1.5">
              <h4 className="font-bold text-amber-400 flex items-center gap-1.5">
                ♿ Accessibility & Transit Integration
              </h4>
              <p className="text-slate-400 leading-relaxed">
                Integrates quiet sensory room coordinates (Section 118), step-free gates (Gate F), elevator banks (Section 104), shuttle schedules, subway line maps, and bag lockers.
              </p>
            </div>

            <div className="p-4 bg-slate-950/60 border border-slate-850 rounded-2xl space-y-1.5">
              <h4 className="font-bold text-emerald-400 flex items-center gap-1.5">
                🛡️ Fault-Tolerant Local Fallback
              </h4>
              <p className="text-slate-400 leading-relaxed">
                Maintains 100% demo uptime. If the Gemini key quota is exceeded, local AI processors automatically compile dispatches and guide conversations with zero errors.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* CORE PLATFORMS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
        
        {/* STAFF OPS */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 space-y-4 hover:border-rose-500/30 transition">
          <div className="flex justify-between items-start">
            <h4 className="font-extrabold text-white text-xl flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-rose-500 rounded-full" />
              Crowd Operations Console
            </h4>
            <span className="text-xs text-rose-400 font-bold bg-rose-500/10 px-2 py-0.5 rounded">Staff-Facing</span>
          </div>
          <p className="text-sm text-slate-400">
            Interface for supervisors. Displays real-time stadium gate sensors, flow rates, and density graphs. Power-driven by AI to write clear operational dispatches for volunteer squads.
          </p>
          <ul className="text-xs text-slate-400 space-y-2 list-disc list-inside">
            <li>Live-updating sensor simulators representing Gates A through F.</li>
            <li>Real-time density alarms that highlight warning regions.</li>
            <li>Autonomous LLM alerts that generate human-sounding redirects.</li>
            <li>Timeline graphs showcasing data progression.</li>
          </ul>
          <button 
            onClick={() => setActiveTab('staff')}
            aria-label="Launch Staff Operations view dashboard"
            className="text-rose-400 hover:text-rose-300 text-sm font-semibold flex items-center gap-1 group pt-2 cursor-pointer"
          >
            Enter Staff Dashboard <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
          </button>
        </div>

        {/* FAN SYSTEM DETAILS */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 space-y-4 hover:border-indigo-500/30 transition">
          <div className="flex justify-between items-start">
            <h4 className="font-extrabold text-white text-xl flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-indigo-500 rounded-full" />
              Multilingual Fan Assistant
            </h4>
            <span className="text-xs text-indigo-400 font-bold bg-indigo-500/10 px-2 py-0.5 rounded">Fan-Facing</span>
          </div>
          <p className="text-sm text-slate-400">
            A conversational guide helping lost fans find accessible seating, transport links, or stadium policies. Recognizes the fan's input language automatically and replies in the exact same language.
          </p>
          <ul className="text-xs text-slate-400 space-y-2 list-disc list-inside">
            <li>Detects and responds in English, Spanish, French, German, or others.</li>
            <li>Renders preset quick-questions to show zero-typing translation.</li>
            <li>Contextual responses driven by a secure, local knowledge base.</li>
            <li>Interactive Knowledge Base viewer transparently exposes context.</li>
          </ul>
          <button 
            onClick={() => setActiveTab('fan')}
            aria-label="Open Fan Assistant conversation view"
            className="text-indigo-400 hover:text-indigo-300 text-sm font-semibold flex items-center gap-1 group pt-2 cursor-pointer"
          >
            Open Fan Concierge <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
          </button>
        </div>

      </div>

    </div>
  );
}
