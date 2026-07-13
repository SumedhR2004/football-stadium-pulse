import React from 'react';
import { Activity, Languages } from 'lucide-react';

/**
 * Header component managing the application navigation bar.
 * @component
 */
export default function Header({ activeTab, setActiveTab }) {
  return (
    <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50 px-6 py-4 flex flex-col sm:flex-row justify-between items-center gap-4">
      <div 
        role="button"
        tabIndex={0}
        onClick={() => setActiveTab('landing')}
        onKeyDown={(e) => e.key === 'Enter' && setActiveTab('landing')}
        aria-label="Stadium Pulse Logo, Go to Overview"
        className="flex items-center gap-3 cursor-pointer"
      >
        <div className="relative">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-rose-600 to-amber-500 flex items-center justify-center font-bold text-white shadow-lg">
            SP
          </div>
          <div className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-emerald-500 border border-slate-950 rounded-full pulse-ring-slow" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-rose-400 via-amber-200 to-indigo-300 bg-clip-text text-transparent">
            STADIUM PULSE
          </h1>
          <p className="text-xs text-slate-400 font-semibold tracking-wider uppercase">FIFA World Cup 2026 Operations</p>
        </div>
      </div>

      {/* CONTROLS & TAB NAVIGATION */}
      <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto justify-end">
        <div role="tablist" aria-label="System navigation tabs" className="bg-slate-900 border border-slate-800 p-1 rounded-xl flex gap-1 text-sm">
          <button 
            id="tab-overview"
            role="tab"
            aria-selected={activeTab === 'landing'}
            aria-controls="panel-overview"
            aria-label="Overview tab"
            onClick={() => setActiveTab('landing')} 
            className={`px-3 py-1.5 rounded-lg transition-all ${activeTab === 'landing' ? 'bg-slate-800 text-white font-semibold shadow-sm' : 'text-slate-400 hover:text-white'}`}
          >
            Overview
          </button>
          <button 
            id="tab-staff"
            role="tab"
            aria-selected={activeTab === 'staff'}
            aria-controls="panel-staff"
            aria-label="Staff operations view tab"
            onClick={() => setActiveTab('staff')} 
            className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-2 ${activeTab === 'staff' ? 'bg-rose-500/20 text-rose-400 font-semibold border border-rose-500/30' : 'text-slate-400 hover:text-white'}`}
          >
            <Activity className="w-4.5 h-4.5" />
            Staff View
          </button>
          <button 
            id="tab-fan"
            role="tab"
            aria-selected={activeTab === 'fan'}
            aria-controls="panel-fan"
            aria-label="Fan assistant chat tab"
            onClick={() => setActiveTab('fan')} 
            className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-2 ${activeTab === 'fan' ? 'bg-indigo-500/20 text-indigo-400 font-semibold border border-indigo-500/30' : 'text-slate-400 hover:text-white'}`}
          >
            <Languages className="w-4.5 h-4.5" />
            Fan Assistant
          </button>
        </div>
      </div>
    </header>
  );
}
