import React, { useState, useEffect, useRef } from 'react';
import { 
  Activity, 
  Users, 
  AlertTriangle, 
  Compass, 
  Bus, 
  Languages, 
  RefreshCw, 
  Play, 
  Pause, 
  Send, 
  Accessibility, 
  HelpCircle,
  Key,
  Settings,
  Database,
  ArrowRight,
  TrendingUp,
  MapPin,
  ChevronDown,
  Info
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip 
} from 'recharts';

import { INITIAL_GATES, EVENT_PHASES, simulateTick, getStatus } from './utils/crowdSimulation';
import { generateOperationalAlerts, answerFanQuestion } from './utils/gemini';
import knowledgeBase from './data/knowledgeBase.json';

function App() {
  // Global States
  const [activeTab, setActiveTab] = useState('landing'); // 'landing' | 'staff' | 'fan'
  
  // Staff View Dashboard States
  const [gates, setGates] = useState(INITIAL_GATES);
  const [currentPhase, setCurrentPhase] = useState(EVENT_PHASES.PRE_MATCH);
  const [isSimulating, setIsSimulating] = useState(true);
  const [selectedGateId, setSelectedGateId] = useState('gate-c');
  const [opsAlerts, setOpsAlerts] = useState('');
  const [isLoadingAlerts, setIsLoadingAlerts] = useState(false);
  const [lastAlertUpdate, setLastAlertUpdate] = useState(new Date());

  // Fan Assistant States
  const [chatMessages, setChatMessages] = useState([
    {
      id: 1,
      sender: 'assistant',
      text: 'Welcome to Stadium 26! 🏆 I am your Multilingual Assistant. You can ask me in English, Spanish, German, French, or any other language about navigation, accessibility facilities, and transportation.',
      timestamp: new Date(),
      language: 'English'
    }
  ]);
  const [userInput, setUserInput] = useState('');
  const [isSendingMessage, setIsSendingMessage] = useState(false);
  const [showKBViewer, setShowKBViewer] = useState(true);
  const [kbSection, setKbSection] = useState('all'); // 'all' | 'gates' | 'accessibility' | 'transport' | 'faqs'

  const chatEndRef = useRef(null);

  // Auto-scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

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
    const criticalGates = currentGates.filter(g => g.status === 'Critical');
    const heavyGates = currentGates.filter(g => g.status === 'Heavy');
    
    let alerts = ``;
    
    if (criticalGates.length > 0) {
      criticalGates.forEach(g => {
        let redirectGate = g.id === 'gate-c' ? 'Gate B or Gate F' : 'Gate A or Gate D';
        alerts += `🚨 ACTION REQUIRED — ${g.name.toUpperCase()}:\nDensity is at ${g.density}% with an inflow of ${g.flowRate} people/min. Crowd levels exceed capacity thresholds. Re-route incoming queue flow toward ${redirectGate} immediately. Dispatch steward unit to assist.\n\n`;
      });
    }
    if (heavyGates.length > 0) {
      heavyGates.forEach(g => {
        alerts += `⚠️ WARNING — ${g.name.toUpperCase()}:\nApproaching congestion point at ${g.density}% capacity. Activate reserve ticketing corridors and assign pacing stewards to prevent bottlenecks.\n\n`;
      });
    }
    
    if (criticalGates.length === 0 && heavyGates.length === 0) {
      alerts += `✅ OPERATIONAL MONITOR STATUS:\nAll stadium zones are functioning within normal parameters. Gate densities are stable below 70% limit. Maintain standard stewarding patrols.\n\n`;
    }
    
    // Phase specific tips
    if (phase === EVENT_PHASES.POST_MATCH) {
      alerts += `📣 EGRESS COORDINATION DISPATCH:\nMajor egress flow directed towards Gate B subway link. Guide departing fans to Subway Gate B or Shuttle Lot A. Assist transit shuttles with ADA boarding at Gate F.`;
    } else if (phase === EVENT_PHASES.HALF_TIME) {
      alerts += `🍔 FOOD CONCOURSE ADVISORY:\nHigh concourse congestion detected near Gate D dining. Direct fans to upper deck food kiosks to relieve concourse pressure.`;
    }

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

  // Preset Questions for Multilingual Demo
  const PRESETS = [
    { label: 'Gate Directions', q: 'How do I get to Section 120 from Gate A?', lang: 'English' },
    { label: 'Metro Station (ES)', q: '¿Cómo llego a la estación de metro desde la Puerta B?', lang: 'Español' },
    { label: 'Sensory Quiet Room (DE)', q: 'Wo befindet sich der Ruheraum für Menschen mit sensorischer Empfindlichkeit?', lang: 'Deutsch' },
    { label: 'Rideshare Zone (FR)', q: 'Où se trouve la zone de covoiturage pour Uber et Lyft ?', lang: 'Français' },
    { label: 'ADA Accessibility', q: 'What services are available for wheelchair users at Gate F?', lang: 'English' }
  ];

  // Local high-fidelity AI responder rules engine
  const simulateAIResponse = (text) => {
    const textLower = text.toLowerCase();
    let lang = 'English';
    
    // 1. Language Detection
    if (textLower.includes('puerta') || textLower.includes('dónde') || textLower.includes('donde') || textLower.includes('gracias') || textLower.includes('metro') || textLower.includes('baño') || textLower.includes('estacionamiento')) {
      lang = 'Spanish';
    } else if (textLower.includes('wo ') || textLower.includes('bahnhof') || textLower.includes('ruheraum') || textLower.includes('danke') || textLower.includes('u-bahn') || textLower.includes('eingang')) {
      lang = 'German';
    } else if (textLower.includes('oui ') || textLower.includes('bagages') || textLower.includes('merci') || textLower.includes('covoiturage') || textLower.includes('entrée') || textLower.includes('se trouve')) {
      lang = 'French';
    }

    // 2. Knowledge Base Query Mapping
    let reply = '';
    if (lang === 'Spanish') {
      if (textLower.includes('puerta b') || textLower.includes('metro') || textLower.includes('estación') || textLower.includes('estacion')) {
        reply = `¡Hola! Para llegar a la estación de metro Metropolis (Línea 1 - Red Line), salga por la Puerta B (East Concourse Gate). La estación se encuentra a solo 5 minutos a pie. La tarifa es gratuita presentando su entrada del partido de la Copa del Mundo.`;
      } else if (textLower.includes('ruheraum') || textLower.includes('silencio') || textLower.includes('sensorial') || textLower.includes('calma')) {
        reply = `La sala sensorial de tranquilidad (Sensory Quiet Room) está ubicada detrás de la Sección 118 en el corredor inferior. Cuenta con aislamiento acústico, luces bajas y mantas de peso para los aficionados que necesiten un descanso del ruido.`;
      } else if (textLower.includes('silla') || textLower.includes('discapacitado') || textLower.includes('accesible') || textLower.includes('ruedas')) {
        reply = `La Puerta F (Gate F) es la entrada de accesibilidad dedicada con acceso sin escalones optimizado para sillas de ruedas. Cuenta con servicio de préstamo de sillas de ruedas y personal de asistencia de ADA en el mostrador principal.`;
      } else if (textLower.includes('bolsa') || textLower.includes('mochila') || textLower.includes('maleta')) {
        reply = `Solo se permiten bolsas transparentes de menos de 12x6x12 pulgadas (30x15x30 cm). Las mochilas y bolsos grandes están prohibidos. Hay casilleros de almacenamiento gratuitos disponibles cerca de la Puerta C.`;
      } else if (textLower.includes('comida') || textLower.includes('comer') || textLower.includes('vegano') || textLower.includes('vegetariano') || textLower.includes('alergia')) {
        reply = `Encontrará opciones vegetarianas, veganas y sin gluten en 'Concourse D Dining' (Puerta D). Los vendedores de comida Halal certificada están en la Sección 120, y la comida Kosher en la Sección 142.`;
      } else {
        reply = `¡Hola! Con gusto le ayudo a navegar el Estadio 26. Basado en nuestra base de datos, puedo darle indicaciones sobre las puertas (Puerta A a F), accesibilidad (rampas en Puerta F, ascensores en Sección 104) y transporte (metro en Puerta B, Uber en Lote 7). ¿Qué desea buscar?`;
      }
    } else if (lang === 'German') {
      if (textLower.includes('metro') || textLower.includes('bahnhof') || textLower.includes('u-bahn') || textLower.includes('zug')) {
        reply = `Hallo! Die Metropolis U-Bahn-Station (Rote Linie 1) ist nur 5 Gehminuten von Tor B (East Concourse Gate) entfernt. Nach dem Spiel fahren die Züge alle 3 Minuten. Die Fahrt ist mit Ihrem WM-Ticket kostenlos.`;
      } else if (textLower.includes('ruheraum') || textLower.includes('sensorisch') || textLower.includes('stille') || textLower.includes('leise')) {
        reply = `Der reizarme Ruheraum (Sensory Quiet Room) befindet sich hinter Abschnitt 118 auf dem unteren Concourse. Er ist schallisoliert, gedimmt beleuchtet und bietet gewichtete Decken für sensorische Pausen.`;
      } else if (textLower.includes('rollstuhl') || textLower.includes('barrierefrei') || textLower.includes('behinderung')) {
        reply = `Tor F (Gate F) ist unser barrierefreier Spezialeingang mit stufenlosem Zugang für Rollstuhlfahrer. Dort gibt es einen ADA-Concierge-Service und einen kostenlosen Rollstuhlverleih.`;
      } else if (textLower.includes('tasche') || textLower.includes('rucksack') || textLower.includes('gepäck')) {
        reply = `Es sind nur durchsichtige Taschen unter 30x15x30 cm erlaubt. Rucksäcke sind verboten. Kostenlose Aufbewahrungsschließfächer finden Sie in der Nähe von Tor C.`;
      } else {
        reply = `Hallo! Ich helfe Ihnen gerne bei der Orientierung im Stadion 26. Ich kann Ihnen Auskunft über die Tore A-F, Barrierefreiheit (Aufzüge bei Abschnitte 104/124) und Transport (Shuttles an Tor A, Taxis an Lot 7) geben. Wie kann ich helfen?`;
      }
    } else if (lang === 'French') {
      if (textLower.includes('metro') || textLower.includes('gare') || textLower.includes('station') || textLower.includes('train')) {
        reply = `Bonjour ! La station de métro Metropolis (Ligne 1 - Ligne Rouge) se trouve à 5 minutes à pied de la Porte B (East Concourse). Les rames circulent toutes les 3 minutes après le match, et l'accès est gratuit avec votre billet de match.`;
      } else if (textLower.includes('quiet') || textLower.includes('sensorial') || textLower.includes('silence') || textLower.includes('calme')) {
        reply = `La salle sensorielle (Sensory Quiet Room) est située derrière la Section 118. Elle est insonorisée, dotée d'une lumière tamisée et de couvertures lestées pour les personnes sensibles au bruit.`;
      } else if (textLower.includes('fauteuil') || textLower.includes('roulant') || textLower.includes('accessible') || textLower.includes('handicap')) {
        reply = `La Porte F (Gate F) propose un accès de plain-pied sans marche optimisé pour les fauteuils roulants. Un comptoir d'assistance ADA et un service de prêt de fauteuils y sont disponibles.`;
      } else if (textLower.includes('sac') || textLower.includes('sac à dos') || textLower.includes('bagage')) {
        reply = `Seuls les sacs transparents de moins de 30x15x30 cm sont autorisés. Les sacs à dos sont interdits. Des consignes à bagages gratuites sont installées près de la Porte C.`;
      } else {
        reply = `Bonjour ! Je suis ravi de vous guider au Stade 26. Je peux vous renseigner sur les Portes A à F, l'accessibilité (ascenseurs aux Sections 104, 124, 148) et les transports (navettes Porte A, Uber au parking Lot 7). Quelle est votre question ?`;
      }
    } else {
      // English
      if (textLower.includes('gate a') || textLower.includes('section 120') || textLower.includes('how do i get')) {
        reply = `To navigate to Section 120 from Gate A (North Plaza), walk clockwise along the lower concourse. Pass Section 112, and Section 120 will be on your left, next to the East Concourse dietary vendors. It is about a 3-minute walk.`;
      } else if (textLower.includes('metro') || textLower.includes('subway') || textLower.includes('train') || textLower.includes('transit')) {
        reply = `The Metropolis Subway Station (Red Line 1) is a 5-minute walk from Gate B. Trains arrive every 3 minutes after the match. Transit is free when you show your official FIFA World Cup match ticket.`;
      } else if (textLower.includes('quiet') || textLower.includes('sensory') || textLower.includes('calm') || textLower.includes('noise')) {
        reply = `Our Sensory Quiet Room is located behind Section 118 on the lower concourse. It is fully soundproofed with dim lighting and sensory equipment to assist guests who need a break from high crowd noise.`;
      } else if (textLower.includes('wheelchair') || textLower.includes('accessible') || textLower.includes('ada') || textLower.includes('elevator') || textLower.includes('ramp')) {
        reply = `Gate F is our designated step-free entry for wheelchair users. Elevators are located at Sections 104 (East), 124 (South), and 148 (West). Wheelchair loans are available at the ADA desk at Gate F.`;
      } else if (textLower.includes('bag') || textLower.includes('backpack') || textLower.includes('purse') || textLower.includes('lockers')) {
        reply = `Only clear plastic, vinyl, or PVC bags smaller than 12x6x12 inches are permitted inside the stadium. Backpacks are prohibited. Free bag storage lockers are located outside Gate C.`;
      } else if (textLower.includes('food') || textLower.includes('eat') || textLower.includes('vegan') || textLower.includes('halal') || textLower.includes('kosher') || textLower.includes('dietary')) {
        reply = `Dietary options (gluten-free, vegan) are concentrated at Concourse D Dining (Gate D). Halal-certified vendors operate at Section 120 (East Concourse) and Kosher vendors at Section 142 (South Concourse).`;
      } else if (textLower.includes('lost') || textLower.includes('found') || textLower.includes('item')) {
        reply = `Lost and Found is situated at the main Guest Services desk near Gate B (Section 114). You can report items or inquire about lost property with any stadium steward.`;
      } else {
        reply = `Welcome to Stadium 26 support. I can guide you on gate details (Gates A to F), accessibility (sensory room at Section 118, ramps at Gate F), transport (subway near Gate B, rideshare lot 7 near Gate D), and stadium policies. What can I help you find?`;
      }
    }
    return { reply, lang };
  };

  // Send message to Fan Assistant (Gemini with Local Fallback)
  const handleSendMessage = async (textToSend) => {
    const text = textToSend || userInput;
    if (!text.trim()) return;

    // Add user message
    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: text,
      timestamp: new Date()
    };
    
    setChatMessages(prev => [...prev, userMsg]);
    if (!textToSend) setUserInput('');
    setIsSendingMessage(true);

    const key = import.meta.env.VITE_GEMINI_API_KEY || '';

    try {
      if (key) {
        // Call actual Gemini API with context
        const responseText = await answerFanQuestion(key, text, chatMessages.slice(-6));
        
        // Parse language badge if returned by Gemini custom prompt instruction
        const langMatch = responseText.match(/\[Language:\s*([^\]]+)\]/);
        let detectedLanguage = 'Detected';
        let cleanedResponse = responseText;
        if (langMatch) {
          detectedLanguage = langMatch[1];
          cleanedResponse = responseText.replace(/\[Language:\s*([^\]]+)\]/, '').trim();
        } else {
          // Fallback simple heuristics to show language detection in UI
          const lowerText = text.toLowerCase();
          if (lowerText.includes('como') || lowerText.includes('dónde') || lowerText.includes('puerta')) detectedLanguage = 'Spanish';
          else if (lowerText.includes('wo ') || lowerText.includes('befindet') || lowerText.includes('shuttle')) detectedLanguage = 'German';
          else if (lowerText.includes('où ') || lowerText.includes('se trouve') || lowerText.includes('bagages')) detectedLanguage = 'French';
          else detectedLanguage = 'English';
        }

        setChatMessages(prev => [...prev, {
          id: Date.now() + 1,
          sender: 'assistant',
          text: cleanedResponse,
          timestamp: new Date(),
          language: detectedLanguage
        }]);
      } else {
        // Local simulation response based on questions keywords
        await new Promise(resolve => setTimeout(resolve, 800));
        const { reply, lang } = simulateAIResponse(text);

        setChatMessages(prev => [...prev, {
          id: Date.now() + 1,
          sender: 'assistant',
          text: reply,
          timestamp: new Date(),
          language: lang
        }]);
      }
    } catch (err) {
      console.error('Gemini Chat Error, falling back to local core:', err);
      const { reply, lang } = simulateAIResponse(text);
      setChatMessages(prev => [...prev, {
        id: Date.now() + 1,
        sender: 'assistant',
        text: reply,
        timestamp: new Date(),
        language: lang
      }]);
    } finally {
      setIsSendingMessage(false);
    }
  };

  // Get current selected gate details
  const selectedGate = gates.find(g => g.id === selectedGateId) || gates[0];

  // Prepare chart data format
  const chartData = selectedGate.history.map((val, idx) => ({
    tick: `T-${10 - idx}`,
    density: val
  }));

  // Calculations for KPI numbers
  const totalOccupancy = gates.reduce((acc, g) => acc + g.currentCount, 0);
  const averageFlow = Math.round(gates.reduce((acc, g) => acc + g.flowRate, 0));
  const criticalCount = gates.filter(g => g.status === 'Critical').count || gates.filter(g => g.status === 'Critical').length;

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col font-sans relative overflow-x-hidden scanline">
      {/* BACKGROUND DECORATIVE GLOW */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-rose-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-blue-500/10 blur-[120px] pointer-events-none" />

      {/* GLOBAL APPLICATION HEADER */}
      <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50 px-6 py-4 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('landing')}>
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

        {/* CONTROLS & API KEY BAR */}
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto justify-end">
          {/* TAB BUTTONS */}
          <div className="bg-slate-900 border border-slate-800 p-1 rounded-xl flex gap-1 text-sm">
            <button 
              onClick={() => setActiveTab('landing')} 
              className={`px-3 py-1.5 rounded-lg transition-all ${activeTab === 'landing' ? 'bg-slate-800 text-white font-semibold shadow-sm' : 'text-slate-400 hover:text-white'}`}
            >
              Overview
            </button>
            <button 
              onClick={() => setActiveTab('staff')} 
              className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-2 ${activeTab === 'staff' ? 'bg-rose-500/20 text-rose-400 font-semibold border border-rose-500/30' : 'text-slate-400 hover:text-white'}`}
            >
              <Activity className="w-4.5 h-4.5" />
              Staff View
            </button>
            <button 
              onClick={() => setActiveTab('fan')} 
              className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-2 ${activeTab === 'fan' ? 'bg-indigo-500/20 text-indigo-400 font-semibold border border-indigo-500/30' : 'text-slate-400 hover:text-white'}`}
            >
              <Languages className="w-4.5 h-4.5" />
              Fan Assistant
            </button>
          </div>
        </div>
      </header>

      {/* MAIN VIEWPORT */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6">
        
        {/* ======================================= */}
        {/* VIEW 1: LANDING & SYSTEM OVERVIEW       */}
        {/* ======================================= */}
        {activeTab === 'landing' && (
          <div className="py-10 space-y-12">
            
            {/* HERO HERO SECTION */}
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
                  className="bg-rose-600 hover:bg-rose-500 text-white font-medium px-6 py-3 rounded-xl transition flex items-center gap-2 group shadow-lg shadow-rose-950/40"
                >
                  Launch Staff Dashboard
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
                </button>
                <button 
                  onClick={() => setActiveTab('fan')}
                  className="bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 font-medium px-6 py-3 rounded-xl transition flex items-center gap-2"
                >
                  Open Fan Concierge
                  <Languages className="w-4 h-4 text-indigo-400" />
                </button>
              </div>
            </div>

            {/* UNIFIED CORE GRAPHIC */}
            <div className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-6 sm:p-8 max-w-4xl mx-auto relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-5">
                <Database className="w-96 h-96 text-rose-500" />
              </div>
              <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                <div className="md:col-span-1 space-y-3">
                  <div className="w-12 h-12 bg-indigo-500/10 border border-indigo-500/30 rounded-2xl flex items-center justify-center">
                    <Activity className="w-6 h-6 text-indigo-400" />
                  </div>
                  <h3 className="text-lg font-bold text-white">1. Crowd Flow Monitor</h3>
                  <p className="text-sm text-slate-400">
                    Real-time gate ingress sensor loops. Simulates tick metrics and analyzes capacity risk zones.
                  </p>
                </div>
                
                <div className="md:col-span-1 border-t md:border-t-0 md:border-x border-slate-800 py-6 md:py-0 px-0 md:px-8 space-y-4 text-center">
                  <div className="inline-block px-3 py-1 bg-rose-500/10 border border-rose-500/30 rounded-full text-xs text-rose-400 font-bold tracking-wide">
                    SHARED GENAI CORE
                  </div>
                  <div className="text-2xl font-black text-rose-500 tracking-wider animate-pulse">
                    GEMINI 2.0 FLASH
                  </div>
                  <p className="text-xs text-slate-500">
                    One model parses numerical gate sensor data into human dispatches AND performs contextual multi-lingual translation.
                  </p>
                </div>
                
                <div className="md:col-span-1 space-y-3 md:pl-4">
                  <div className="w-12 h-12 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-center justify-center">
                    <Languages className="w-6 h-6 text-amber-400" />
                  </div>
                  <h3 className="text-lg font-bold text-white">2. Fan Concierge</h3>
                  <p className="text-sm text-slate-400">
                    Contextual chat agent. Accesses local transport/accessibility guides to reply instantly in any language.
                  </p>
                </div>
              </div>
            </div>

            {/* KEY FEATURES GRID */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
              
              {/* STAFF SYSTEM DETAILS */}
              <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 space-y-4 hover:border-rose-500/30 transition">
                <div className="flex justify-between items-start">
                  <h4 className="font-extrabold text-white text-xl flex items-center gap-2">
                    <span className="w-2.5 h-2.5 bg-rose-500 rounded-full pulse-ring-slow" />
                    Crowd Operations Console
                  </h4>
                  <span className="text-xs text-rose-400 font-bold bg-rose-500/10 px-2 py-0.5 rounded">Staff-Facing</span>
                </div>
                <p className="text-sm text-slate-400">
                  Built to mimic an Air Traffic Control room interface. Displays real-time stadium gate sensors, flow rates, and density graphs. Power-driven by AI to write clear operational dispatches for volunteer squads.
                </p>
                <ul className="text-xs text-slate-400 space-y-2 list-disc list-inside">
                  <li>Live-updating sensor simulators representing Gates A through F.</li>
                  <li>Real-time density alarms that highlight warning regions.</li>
                  <li>Autonomous LLM alerts that generate human-sounding redirects.</li>
                  <li>Timeline graphs showcasing data progression.</li>
                </ul>
                <button 
                  onClick={() => setActiveTab('staff')}
                  className="text-rose-400 hover:text-rose-300 text-sm font-semibold flex items-center gap-1 group pt-2"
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
                  className="text-indigo-400 hover:text-indigo-300 text-sm font-semibold flex items-center gap-1 group pt-2"
                >
                  Open Fan Concierge <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
                </button>
              </div>

            </div>

          </div>
        )}

        {/* ======================================= */}
        {/* VIEW 2: STAFF OPERATIONS DASHBOARD     */}
        {/* ======================================= */}
        {activeTab === 'staff' && (
          <div className="space-y-6">
            
            {/* STADIUM OPERATIONAL KPIS */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-slate-900/50 backdrop-blur-md border border-slate-800 rounded-2xl p-4 flex items-center gap-4">
                <div className="p-3 rounded-xl bg-blue-500/10 text-blue-400">
                  <Users className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-2xl font-extrabold text-white">
                    {totalOccupancy.toLocaleString()}
                  </div>
                  <div className="text-xs text-slate-400 font-semibold uppercase">Total Occupancy Inflow</div>
                </div>
              </div>

              <div className="bg-slate-900/50 backdrop-blur-md border border-slate-800 rounded-2xl p-4 flex items-center gap-4">
                <div className="p-3 rounded-xl bg-amber-500/10 text-amber-400">
                  <Activity className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-2xl font-extrabold text-white">
                    {averageFlow} <span className="text-xs font-normal text-slate-400">/ min</span>
                  </div>
                  <div className="text-xs text-slate-400 font-semibold uppercase">Aggregate Flow Velocity</div>
                </div>
              </div>

              <div className="bg-slate-900/50 backdrop-blur-md border border-slate-800 rounded-2xl p-4 flex items-center gap-4">
                <div className="p-3 rounded-xl bg-rose-500/10 text-rose-400">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-2xl font-extrabold text-rose-400">
                    {criticalCount}
                  </div>
                  <div className="text-xs text-slate-400 font-semibold uppercase">Gates at Capacity Danger</div>
                </div>
              </div>
            </div>

            {/* DASHBOARD GRID: SENSORS + CONTROLLERS / ALERTS */}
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
                        className={`p-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition ${isSimulating ? 'bg-amber-500/10 border-amber-500/20 text-amber-400 hover:bg-amber-500/20' : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20'}`}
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
                      className="bg-rose-500/10 border border-rose-500/30 text-rose-400 hover:bg-rose-500/20 px-2.5 py-1 rounded-lg font-medium transition"
                    >
                      💥 Bottleneck Gate C (South)
                    </button>
                    <button
                      onClick={() => {
                        setGates(prev => prev.map(g => g.id === 'gate-b' ? { ...g, density: 95, status: 'Critical', flowRate: 280, currentCount: 14250 } : g));
                        setTimeout(() => triggerAlertUpdate(gates.map(g => g.id === 'gate-b' ? { ...g, density: 95, status: 'Critical', flowRate: 280, currentCount: 14250 } : g), currentPhase), 100);
                      }}
                      className="bg-rose-500/10 border border-rose-500/30 text-rose-400 hover:bg-rose-500/20 px-2.5 py-1 rounded-lg font-medium transition"
                    >
                      💥 Bottleneck Gate B (East)
                    </button>
                    <button
                      onClick={() => {
                        setGates(INITIAL_GATES);
                        setTimeout(() => triggerAlertUpdate(INITIAL_GATES, currentPhase), 100);
                      }}
                      className="bg-slate-800 border border-slate-700 text-slate-300 hover:bg-slate-700 px-2.5 py-1 rounded-lg font-medium transition"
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
                    let textClass = 'text-slate-400';
                    let glowClass = 'bg-slate-900/50';

                    if (gate.status === 'Critical') {
                      borderClass = 'border-rose-500/40';
                      textClass = 'text-rose-400';
                      glowClass = 'bg-rose-950/10 glow-card-rose';
                    } else if (gate.status === 'Heavy') {
                      borderClass = 'border-amber-500/40';
                      textClass = 'text-amber-400';
                      glowClass = 'bg-amber-950/10 glow-card-amber';
                    } else {
                      borderClass = isSelected ? 'border-indigo-500' : 'border-slate-800';
                      glowClass = isSelected ? 'bg-indigo-950/10 border-indigo-500/50' : 'bg-slate-900/50';
                    }

                    return (
                      <div 
                        key={gate.id}
                        onClick={() => setSelectedGateId(gate.id)}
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
                            <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden">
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

                          {/* SUB INFO */}
                          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800/40 text-[11px] text-slate-400">
                            <div>
                              <span className="block font-semibold">Flow Velocity</span>
                              <span className="text-slate-200 font-bold">{gate.flowRate} people/min</span>
                            </div>
                            <div>
                              <span className="block font-semibold">Directional Flux</span>
                              <span className="text-slate-200 font-bold flex items-center gap-1">
                                {gate.direction === 'Entering' && '⬇️ Inflow'}
                                {gate.direction === 'Exiting' && '⬆️ Outflow'}
                                {gate.direction === 'Mixed' && '🔄 Mixed'}
                                {gate.direction === 'Stationary' && '⏹️ Stable'}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* GRAPH SECTION FOR HISTORICAL DENSITY */}
                <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5 space-y-4">
                  <div>
                    <h3 className="text-md font-bold text-white flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-indigo-400" />
                      Ingress Timeline Trend: {selectedGate.name}
                    </h3>
                    <p className="text-xs text-slate-400">Displays density percentage over the past 10 ticks.</p>
                  </div>
                  <div className="h-44 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                        <defs>
                          <linearGradient id="colorDensity" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={selectedGate.status === 'Critical' ? '#f43f5e' : '#6366f1'} stopOpacity={0.4}/>
                            <stop offset="95%" stopColor={selectedGate.status === 'Critical' ? '#f43f5e' : '#6366f1'} stopOpacity={0.0}/>
                          </linearGradient>
                        </defs>
                        <XAxis dataKey="tick" stroke="#475569" fontSize={10} tickLine={false} />
                        <YAxis stroke="#475569" fontSize={10} tickLine={false} domain={[0, 100]} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }} 
                          labelStyle={{ color: '#94a3b8', fontSize: '10px' }}
                          itemStyle={{ color: '#fff', fontSize: '12px' }}
                        />
                        <Area 
                          type="monotone" 
                          dataKey="density" 
                          stroke={selectedGate.status === 'Critical' ? '#f43f5e' : '#6366f1'} 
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
                      className="p-1.5 bg-slate-950 hover:bg-slate-800 text-slate-400 rounded-lg hover:text-white transition disabled:opacity-50"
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
        )}

        {/* ======================================= */}
        {/* VIEW 3: MULTILINGUAL FAN ASSISTANT     */}
        {/* ======================================= */}
        {activeTab === 'fan' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* LEFT COL: HELPFUL RESOURCES & KNOWLEDGE BASE */}
            <div className="lg:col-span-1 space-y-6">
              
              {/* ACCESSIBILITY & PRESETS PANEL */}
              <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5 space-y-4">
                <div>
                  <h3 className="text-md font-bold text-white flex items-center gap-2">
                    <Languages className="w-4 h-4 text-indigo-400" />
                    Multilingual Presets
                  </h3>
                  <p className="text-xs text-slate-400">Click a preset below to query Gemini in various languages.</p>
                </div>

                <div className="flex flex-col gap-2">
                  {PRESETS.map((p, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSendMessage(p.q)}
                      disabled={isSendingMessage}
                      className="text-left p-2.5 bg-slate-950/60 hover:bg-indigo-500/10 hover:border-indigo-500/30 border border-slate-850 rounded-xl text-xs text-slate-300 transition duration-200 flex justify-between items-start gap-3"
                    >
                      <div className="space-y-1">
                        <span className="font-bold text-indigo-400 text-[10px] uppercase block">{p.lang} ({p.label})</span>
                        <span>"{p.q}"</span>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-3" />
                    </button>
                  ))}
                </div>
              </div>

              {/* ACCORDION KNOWLEDGE BASE VIEW */}
              <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5 space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-md font-bold text-white flex items-center gap-2">
                    <Database className="w-4 h-4 text-emerald-400" />
                    Knowledge Base Explorer
                  </h3>
                  <button 
                    onClick={() => setShowKBViewer(!showKBViewer)}
                    className="text-xs text-indigo-400 font-semibold hover:text-indigo-300 transition"
                  >
                    {showKBViewer ? 'Hide Context' : 'Show Context'}
                  </button>
                </div>
                
                <p className="text-[11px] text-slate-400">
                  This database is fed directly to the Gemini API as context for fan questions.
                </p>

                {showKBViewer && (
                  <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                    {/* ACCORDION ITEMS */}
                    
                    {/* SECTION 1: GATES */}
                    <div className="bg-slate-950 border border-slate-850 rounded-xl p-3 space-y-2">
                      <div className="flex justify-between items-center text-xs font-bold text-white">
                        <span>🏟️ Gates & Seating Zones</span>
                      </div>
                      <div className="text-[10px] text-slate-400 space-y-1.5 pt-1 border-t border-slate-900">
                        {knowledgeBase.stadiumInfo.gates.map((g, idx) => (
                          <div key={idx} className="pb-1 border-b border-slate-900 last:border-0">
                            <span className="font-semibold text-slate-200">{g.id} ({g.name}):</span> {g.bestFor}. Access from {g.accessFrom}.
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* SECTION 2: ACCESSIBILITY */}
                    <div className="bg-slate-950 border border-slate-850 rounded-xl p-3 space-y-2">
                      <div className="text-xs font-bold text-white">
                        <span>♿ Accessibility Services</span>
                      </div>
                      <div className="text-[10px] text-slate-400 space-y-2 pt-1 border-t border-slate-900">
                        <div><span className="font-semibold text-slate-200">Ramps:</span> {knowledgeBase.stadiumInfo.accessibility.wheelchairRamps}</div>
                        <div><span className="font-semibold text-slate-200">Quiet Rooms:</span> {knowledgeBase.stadiumInfo.accessibility.sensoryQuietRooms}</div>
                        <div><span className="font-semibold text-slate-200">First Aid:</span> {knowledgeBase.stadiumInfo.accessibility.medicalPoints}</div>
                      </div>
                    </div>

                    {/* SECTION 3: TRANSPORTATION */}
                    <div className="bg-slate-950 border border-slate-850 rounded-xl p-3 space-y-2">
                      <div className="text-xs font-bold text-white">
                        <span>🚇 Transportation & Parking</span>
                      </div>
                      <div className="text-[10px] text-slate-400 space-y-2 pt-1 border-t border-slate-900">
                        <div><span className="font-semibold text-slate-200">Subway:</span> {knowledgeBase.stadiumInfo.transportation.subway}</div>
                        <div><span className="font-semibold text-slate-200">Rideshare:</span> {knowledgeBase.stadiumInfo.transportation.rideshare}</div>
                        <div><span className="font-semibold text-slate-200">Shuttles:</span> {knowledgeBase.stadiumInfo.transportation.shuttles}</div>
                      </div>
                    </div>

                  </div>
                )}
              </div>

            </div>

            {/* RIGHT COLS: INTERACTIVE CHAT WINDOW */}
            <div className="lg:col-span-2">
              <div className="bg-slate-900/50 border border-slate-800 rounded-2xl flex flex-col h-[650px] relative overflow-hidden">
                
                {/* CHAT HEADER */}
                <div className="bg-slate-950/80 px-6 py-4 border-b border-slate-800 flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-indigo-500/10 flex items-center justify-center">
                      <Languages className="w-5 h-5 text-indigo-400" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white">Stadium Fan Assistant</h3>
                      <p className="text-[10px] text-slate-400">Gemini-Powered Multi-lingual Concierge</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[10px] text-slate-400 font-semibold uppercase">Instant translation active</span>
                  </div>
                </div>

                {/* SYSTEM NOTICE */}
                <div className="bg-slate-950/30 px-6 py-2 border-b border-slate-800/60 text-[10px] text-indigo-300/80 flex items-center gap-2">
                  <Info className="w-3.5 h-3.5 shrink-0" />
                  <span>The AI automatically translates responses based on your query language. Try Spanish, German or French.</span>
                </div>

                {/* MESSAGE HISTORY CONTAINER */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                  {chatMessages.map((msg) => (
                    <div 
                      key={msg.id} 
                      className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`max-w-[85%] rounded-2xl p-4 text-sm ${
                        msg.sender === 'user' 
                          ? 'bg-gradient-to-br from-rose-600 to-rose-700 text-white rounded-br-none shadow-md' 
                          : 'bg-slate-950/80 border border-slate-850 text-slate-200 rounded-bl-none'
                      }`}>
                        {/* SENDER META */}
                        {msg.sender === 'assistant' && (
                          <div className="flex justify-between items-center mb-1 text-[10px]">
                            <span className="text-slate-400 font-bold uppercase tracking-wider">Assistant</span>
                            {msg.language && (
                              <span className="bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded-full font-bold">
                                🌎 {msg.language}
                              </span>
                            )}
                          </div>
                        )}

                        <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>

                        <span className="block text-right text-[9px] text-slate-500 mt-2">
                          {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  ))}

                  {/* LOADING PLACEHOLDER */}
                  {isSendingMessage && (
                    <div className="flex justify-start">
                      <div className="bg-slate-950/80 border border-slate-850 text-slate-400 rounded-2xl rounded-bl-none p-4 max-w-[80%] flex items-center gap-3">
                        <div className="flex space-x-1">
                          <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                          <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                          <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                        </div>
                        <span className="text-xs">Analyzing knowledge context & translating...</span>
                      </div>
                    </div>
                  )}

                  <div ref={chatEndRef} />
                </div>

                {/* CHAT INPUT AREA */}
                <div className="p-4 bg-slate-950/90 border-t border-slate-800">
                  <form 
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleSendMessage();
                    }}
                    className="flex gap-2"
                  >
                    <input 
                      type="text" 
                      value={userInput}
                      onChange={(e) => setUserInput(e.target.value)}
                      placeholder="Ask where sections are, shuttle timings, quiet rooms..."
                      disabled={isSendingMessage}
                      className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-200 flex-1 focus:outline-none focus:border-indigo-500 disabled:opacity-50"
                    />
                    <button 
                      type="submit" 
                      disabled={!userInput.trim() || isSendingMessage}
                      className="bg-indigo-600 hover:bg-indigo-500 text-white p-3 rounded-xl transition disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                </div>

              </div>
            </div>

          </div>
        )}

      </main>

      {/* STADIUM FOOTER */}
      <footer className="border-t border-slate-900 bg-slate-950 py-6 px-6 text-center text-xs text-slate-500 space-y-2">
        <p>© 2026 FIFA World Cup - Operations Support MVP Core.</p>
        <p className="text-[10px]">
          Both Crowd Density alerts and multilingual chat assistant are powered by a shared <span className="text-rose-400 font-semibold">Gemini 2.0 Flash</span> model layout.
        </p>
      </footer>
    </div>
  );
}

export default App;
