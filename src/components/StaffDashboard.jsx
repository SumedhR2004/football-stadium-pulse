import React, { useState, useEffect, useMemo } from 'react';
import { 
  Pause, 
  Play, 
  ChevronDown, 
  Activity, 
  RefreshCw,
  Users
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip 
} from 'recharts';
import { EVENT_PHASES, simulateTick, INITIAL_GATES } from '../utils/crowdSimulation';
import { generateOperationalAlerts } from '../utils/gemini';
import { generateLocalAlerts } from '../utils/alertGenerator';

/**
 * StaffDashboard component displaying gate monitors, trend charts, and operational AI alerts.
 * @component
 */
export default function StaffDashboard() {
  // Localized state declarations
  const [gates, setGates] = useState(INITIAL_GATES);
  const [currentPhase, setCurrentPhase] = useState(EVENT_PHASES.PRE_MATCH);
  const [isSimulating, setIsSimulating] = useState(true);
  const [selectedGateId, setSelectedGateId] = useState('gate-c');
  const [opsAlerts, setOpsAlerts] = useState('');
  const [isLoadingAlerts, setIsLoadingAlerts] = useState(false);
  const [lastAlertUpdate, setLastAlertUpdate] = useState(new Date());

  // Crowd Simulation Ticker
  useEffect(() => {
    let timer;
    if (isSimulating) {
      timer = setInterval(() => {
        setGates(prev => {
          return simulateTick(prev, currentPhase);
        });
      }, 4000);
    }
    return () => clearInterval(timer);
  }, [isSimulating, currentPhase]);

  // Handle generating operational alerts (Gemini with Local Fallback)
  const triggerAlertUpdate = async (currentGates, phase) => {
    setIsLoadingAlerts(true);
    const key = import.meta.env.VITE_GEMINI_API_KEY || '';
    
    if (key) {
      try {
        const result = await generateOperationalAlerts(key, currentGates, phase);
        setOpsAlerts(result);
      } catch (err) {
        console.error('Gemini Alerts Error, falling back to local core:', err);
        fallbackAlerts(currentGates, phase);
      }
    } else {
      fallbackAlerts(currentGates, phase);
    }
    
    setLastAlertUpdate(new Date());
    setIsLoadingAlerts(false);
  };

  const fallbackAlerts = (currentGates, phase) => {
    const alerts = generateLocalAlerts(currentGates, phase);
    setOpsAlerts(alerts);
  };

  // Sync alerts when gates change significantly or when phase changes
  useEffect(() => {
    triggerAlertUpdate(gates, currentPhase);
  }, [currentPhase, gates]);

  // Trigger manual alert refresh
  const handleManualAlertRefresh = () => {
    triggerAlertUpdate(gates, currentPhase);
  };

  // Get current selected gate details (Memoized)
  const selectedGate = useMemo(() => {
    return gates.find(g => g.id === selectedGateId) || gates[0];
  }, [gates, selectedGateId]);

  // Prepare chart data format (Memoized)
  const chartData = useMemo(() => {
    return selectedGate.history.map((val, idx) => ({
      tick: `T-${10 - idx}`,
      density: val
    }));
  }, [selectedGate.history]);

  // Calculations for KPI numbers (Memoized)
  const totalOccupancy = useMemo(() => {
    return gates.reduce((acc, g) => acc + g.currentCount, 0);
  }, [gates]);

  const averageFlow = useMemo(() => {
    return Math.round(gates.reduce((acc, g) => acc + g.flowRate, 0));
  }, [gates]);

  const criticalCount = useMemo(() => {
    return gates.filter(g => g.status === 'Critical').length;
  }, [gates]);

  return (
    <div id="panel-staff" role="tabpanel" aria-labelledby="tab-staff" className="space-y-6">
      
      {/* STADIUM OPERATIONAL KPIS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-900/50 backdrop-blur-md border border-slate-800 rounded-2xl p-4 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20 text-indigo-400">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-semibold block uppercase tracking-wider">Total Occupancy load</span>
            <span className="text-2xl font-bold text-white font-sans">{totalOccupancy.toLocaleString()}</span>
          </div>
        </div>

        <div className="bg-slate-900/50 backdrop-blur-md border border-slate-800 rounded-2xl p-4 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-rose-500/10 flex items-center justify-center border border-rose-500/20 text-rose-400">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-semibold block uppercase tracking-wider">Total Inflow Rate</span>
            <span className="text-2xl font-bold text-white font-sans">{averageFlow} <span className="text-xs text-slate-400 font-normal">ppl/min</span></span>
          </div>
        </div>

        <div className="bg-slate-900/50 backdrop-blur-md border border-slate-800 rounded-2xl p-4 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center border border-amber-500/20 text-amber-400">
            <span className="text-lg font-bold">!</span>
          </div>
          <div>
            <span className="text-xs text-slate-400 font-semibold block uppercase tracking-wider">Gates at Critical Load</span>
            <span className={`text-2xl font-bold font-sans ${criticalCount > 0 ? 'text-rose-400 animate-pulse' : 'text-slate-300'}`}>
              {criticalCount}
            </span>
          </div>
        </div>
      </div>

      {/* DASHBOARD INNER CONTENT GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* LEFT & CENTER COLS: GATE STATUS GRID */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* HEAD & CONTROLS */}
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <span className="w-2 h-2 bg-emerald-500 rounded-full animate-ping" />
                  Live Gate Density Monitor
                </h3>
                <p className="text-xs text-slate-400">Updates every 4 seconds. Click a gate card to plot historical trends.</p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* SIMULATION TIMER TOGGLE */}
                <button 
                  onClick={() => setIsSimulating(!isSimulating)}
                  aria-label={isSimulating ? 'Stop live crowd sensor updates simulation' : 'Start live crowd sensor updates simulation'}
                  className={`p-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${isSimulating ? 'bg-amber-500/10 border-amber-500/20 text-amber-400 hover:bg-amber-500/20' : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20'}`}
                >
                  {isSimulating ? (
                    <>
                      <Pause className="w-3.5 h-3.5" /> Stop Simulation
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" /> Start Simulation
                    </>
                  )}
                </button>

                {/* PHASE SELECTOR */}
                <div className="relative">
                  <select 
                    value={currentPhase} 
                    onChange={(e) => {
                      setCurrentPhase(e.target.value);
                      setGates(prev => simulateTick(prev, e.target.value));
                    }}
                    aria-label="Select match phase timeline"
                    className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 font-semibold focus:outline-none focus:border-rose-500 appearance-none pr-8 cursor-pointer"
                  >
                    <option value={EVENT_PHASES.PRE_MATCH}>🚪 Pre-Match Inflow</option>
                    <option value={EVENT_PHASES.DURING_MATCH}>⚽ During Match</option>
                    <option value={EVENT_PHASES.HALF_TIME}>🍕 Half-Time Concessions</option>
                    <option value={EVENT_PHASES.POST_MATCH}>🚇 Post-Match Egress</option>
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-3 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* EMERGENCY SIMULATION PANEL */}
            <div className="border-t border-slate-800/60 pt-3 flex flex-wrap gap-2 items-center text-xs">
              <span className="text-slate-400 font-semibold">Incident Simulators:</span>
              <button
                onClick={() => {
                  setGates(prev => prev.map(g => g.id === 'gate-c' ? { ...g, density: 97, status: 'Critical', flowRate: 310, currentCount: 9700 } : g));
                  setTimeout(() => triggerAlertUpdate(gates.map(g => g.id === 'gate-c' ? { ...g, density: 97, status: 'Critical', flowRate: 310, currentCount: 9700 } : g), currentPhase), 100);
                }}
                aria-label="Simulate crowd bottleneck at Gate C"
                className="bg-rose-500/10 border border-rose-500/30 text-rose-400 hover:bg-rose-500/20 px-2.5 py-1 rounded-lg font-medium transition cursor-pointer"
              >
                💥 Bottleneck Gate C (South)
              </button>
              <button
                onClick={() => {
                  setGates(prev => prev.map(g => g.id === 'gate-b' ? { ...g, density: 95, status: 'Critical', flowRate: 280, currentCount: 14250 } : g));
                  setTimeout(() => triggerAlertUpdate(gates.map(g => g.id === 'gate-b' ? { ...g, density: 95, status: 'Critical', flowRate: 280, currentCount: 14250 } : g), currentPhase), 100);
                }}
                aria-label="Simulate crowd bottleneck at Gate B"
                className="bg-rose-500/10 border border-rose-500/30 text-rose-400 hover:bg-rose-500/20 px-2.5 py-1 rounded-lg font-medium transition cursor-pointer"
              >
                💥 Bottleneck Gate B (East)
              </button>
              <button
                onClick={() => {
                  setGates(INITIAL_GATES);
                  setTimeout(() => triggerAlertUpdate(INITIAL_GATES, currentPhase), 100);
                }}
                aria-label="Reset all gate densities to default levels"
                className="bg-slate-800 border border-slate-700 text-slate-300 hover:bg-slate-700 px-2.5 py-1 rounded-lg font-medium transition cursor-pointer"
              >
                🔄 Reset Gates
              </button>
            </div>
          </div>

          {/* SENSOR GRID */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {gates.map((gate) => {
              const isSelected = selectedGateId === gate.id;
              let borderClass = 'border-slate-800';
              let glowClass = 'bg-slate-900/50';

              if (gate.status === 'Critical') {
                borderClass = 'border-rose-500/40';
                glowClass = 'bg-rose-950/10 glow-card-rose';
              } else if (gate.status === 'Heavy') {
                borderClass = 'border-amber-500/40';
                glowClass = 'bg-amber-950/10 glow-card-amber';
              } else {
                borderClass = isSelected ? 'border-indigo-500' : 'border-slate-800';
                glowClass = isSelected ? 'bg-indigo-950/10 border-indigo-500/50' : 'bg-slate-900/50';
              }

              return (
                <div 
                  key={gate.id}
                  onClick={() => setSelectedGateId(gate.id)}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isSelected}
                  aria-label={`View crowd history trend charts for ${gate.name}`}
                  onKeyDown={(e) => e.key === 'Enter' && setSelectedGateId(gate.id)}
                  className={`p-5 rounded-2xl border transition-all duration-300 cursor-pointer hover:translate-y-[-2px] relative flex flex-col justify-between ${glowClass} ${borderClass}`}
                >
                  {isSelected && (
                    <span className="absolute -top-2 left-4 px-2 py-0.5 bg-indigo-600 text-[10px] text-white font-bold rounded-full uppercase tracking-wider">
                      Selected
                    </span>
                  )}

                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h4 className="font-bold text-white text-sm">{gate.name}</h4>
                      <p className="text-[11px] text-slate-400">{gate.zone}</p>
                    </div>
                    
                    <span className={`px-2 py-0.5 text-[10px] font-extrabold rounded-full uppercase ${
                      gate.status === 'Critical' ? 'bg-rose-500/20 text-rose-400 animate-pulse' :
                      gate.status === 'Heavy' ? 'bg-amber-500/20 text-amber-400' :
                      'bg-emerald-500/20 text-emerald-400'
                    }`}>
                      {gate.status}
                    </span>
                  </div>

                  <div className="space-y-3">
                    {/* DENSITY BAR */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-slate-400">Sensor Density</span>
                        <span className={gate.status === 'Critical' ? 'text-rose-400' : gate.status === 'Heavy' ? 'text-amber-400' : 'text-slate-300'}>
                          {gate.density}%
                        </span>
                      </div>
                      <div className="w-full bg-slate-950 rounded-full h-1.5 border border-slate-900/60 overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-500 ${
                            gate.status === 'Critical' ? 'bg-rose-500' :
                            gate.status === 'Heavy' ? 'bg-amber-500' :
                            'bg-emerald-500'
                          }`}
                          style={{ width: `${Math.min(100, gate.density)}%` }}
                        />
                      </div>
                    </div>

                    {/* GATE TELEMETRY INFLOW */}
                    <div className="flex justify-between text-[11px] text-slate-400 border-t border-slate-950 pt-2.5">
                      <span>Flow: {gate.flowRate} ppl/min</span>
                      <span className="capitalize">{gate.direction}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* DENSITY HISTORY LINE CHART CARD */}
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div>
              <h4 className="font-bold text-white text-md">
                Timeline Density Analysis — {selectedGate.name}
              </h4>
              <p className="text-xs text-slate-400">Plots percentage load across past 6 simulation ticks</p>
            </div>
            
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorDensity" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ec4899" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#ec4899" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="tick" stroke="#475569" fontSize={10} tickLine={false} />
                  <YAxis domain={[0, 100]} stroke="#475569" fontSize={10} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }}
                    labelStyle={{ color: '#94a3b8', fontSize: '11px', fontWeight: 'bold' }}
                    itemStyle={{ color: '#f43f5e', fontSize: '11px' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="density" 
                    stroke="#f43f5e" 
                    strokeWidth={2} 
                    fillOpacity={1} 
                    fill="url(#colorDensity)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>

        {/* RIGHT COL: AI OPERATIONS INSTRUCTIONS & ALERT FEED */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* ALERTS MODULE */}
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5 flex flex-col h-full space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-slate-800">
              <div>
                <h3 className="text-md font-bold text-white flex items-center gap-2">
                  <Activity className="w-4.5 h-4.5 text-rose-500" />
                  AI Operations Alerts
                </h3>
                <p className="text-[10px] text-slate-400">Autonomous Steward Instructions</p>
              </div>

              <button 
                onClick={handleManualAlertRefresh} 
                disabled={isLoadingAlerts}
                aria-label="Refresh operational alerts manually"
                className="p-1.5 bg-slate-950 hover:bg-slate-800 text-slate-400 rounded-lg hover:text-white transition disabled:opacity-50 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoadingAlerts ? 'animate-spin' : ''}`} />
              </button>
            </div>

            {/* AI POWERED BADGE */}
            <div className="flex items-center gap-2 p-2 rounded-xl bg-rose-500/5 border border-rose-500/10 text-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500 pulse-ring-slow" />
              <span className="text-slate-300 font-semibold">Gemini 2.0 Flash Core:</span>
              <span className="text-emerald-400 ml-auto font-bold uppercase tracking-wider text-[10px]">
                Active
              </span>
            </div>

            {/* ALERT CONTENT BOX */}
            <div className="flex-1 bg-slate-950/70 border border-slate-900 rounded-xl p-4 overflow-y-auto max-h-[360px] min-h-[220px]">
              {isLoadingAlerts ? (
                <div className="flex flex-col items-center justify-center h-full py-10 space-y-3">
                  <RefreshCw className="w-6 h-6 text-rose-500 animate-spin" />
                  <span className="text-xs text-slate-400">Gemini is rewriting operational procedures...</span>
                </div>
              ) : (
                <div className="text-xs text-slate-300 leading-relaxed whitespace-pre-line space-y-2">
                  {opsAlerts}
                </div>
              )}
            </div>

            <div className="text-[10px] text-slate-500 flex justify-between">
              <span>Refreshed automatically</span>
              <span>Last: {lastAlertUpdate.toLocaleTimeString()}</span>
            </div>
          </div>

          {/* QUICK ACTIONS FOR STAGE DIRECTORS */}
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5 space-y-3">
            <h4 className="font-bold text-white text-xs uppercase tracking-wider">Ops Reference Directory</h4>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between items-center p-2 bg-slate-950/60 rounded-xl">
                <span className="text-slate-400">Transit Terminal</span>
                <span className="text-slate-200 font-semibold">Gate B (East)</span>
              </div>
              <div className="flex justify-between items-center p-2 bg-slate-950/60 rounded-xl">
                <span className="text-slate-400">Rideshare Lots</span>
                <span className="text-slate-200 font-semibold">Gate D (West)</span>
              </div>
              <div className="flex justify-between items-center p-2 bg-slate-950/60 rounded-xl">
                <span className="text-slate-400">ADA/Med Shuttle</span>
                <span className="text-slate-200 font-semibold">Gate F (Accessibility)</span>
              </div>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
