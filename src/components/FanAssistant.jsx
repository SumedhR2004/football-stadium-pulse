import React, { useState, useEffect, useRef } from 'react';
import { Languages, ArrowRight, Database, Send } from 'lucide-react';
import knowledgeBase from '../data/knowledgeBase.json';
import { answerFanQuestion } from '../utils/gemini';
import { simulateAIResponse } from '../utils/aiSimulator';

// Basic input sanitization to prevent XSS / script injections
const sanitizeInput = (str) => {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;')
    .substring(0, 500); // Safe length limit
};

/**
 * FanAssistant component showing presets, contextual knowledge base items, and live translation chat.
 * @component
 */
export default function FanAssistant() {
  // Localized conversation and caching states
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
  const [lastMessageSentTime, setLastMessageSentTime] = useState(0);
  const [responseCache, setResponseCache] = useState({});

  const chatEndRef = useRef(null);

  // Auto-scroll chat to bottom
  useEffect(() => {
    if (chatEndRef.current && typeof chatEndRef.current.scrollIntoView === 'function') {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages]);

  const PRESETS = [
    { label: 'Gate Directions', q: 'How do I get to Section 120 from Gate A?', lang: 'English' },
    { label: 'Metro Station (ES)', q: '¿Cómo llego a la estación de metro desde la Puerta B?', lang: 'Español' },
    { label: 'Sensory Quiet Room (DE)', q: 'Wo befindet sich der Ruheraum für Menschen mit sensorischer Empfindlichkeit?', lang: 'Deutsch' },
    { label: 'Rideshare Zone (FR)', q: 'Où se trouve la zone de covoiturage pour Uber et Lyft ?', lang: 'Français' },
    { label: 'ADA Accessibility', q: 'What services are available for wheelchair users at Gate F?', lang: 'English' }
  ];

  // Send message to Fan Assistant (Gemini with Local Fallback)
  const handleSendMessage = async (textToSend) => {
    const now = Date.now();
    // Rate limit: reject if spammed within 1.5 seconds
    if (now - lastMessageSentTime < 1500) {
      return;
    }
    const rawText = textToSend || userInput;
    if (!rawText.trim()) return;
    const text = sanitizeInput(rawText);

    setLastMessageSentTime(now);

    // Add user message to layout
    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: text,
      timestamp: new Date()
    };
    
    setChatMessages(prev => [...prev, userMsg]);
    if (!textToSend) setUserInput('');
    setIsSendingMessage(true);

    const cacheKey = text.toLowerCase().trim();

    // Check request cache to prevent redundant API queries
    if (responseCache[cacheKey]) {
      const cached = responseCache[cacheKey];
      await new Promise(resolve => setTimeout(resolve, 350)); // Tiny human-like delay
      setChatMessages(prev => [...prev, {
        id: Date.now() + 1,
        sender: 'assistant',
        text: cached.text,
        timestamp: new Date(),
        language: cached.language
      }]);
      setIsSendingMessage(false);
      return;
    }

    const key = import.meta.env.VITE_GEMINI_API_KEY || '';

    try {
      if (key) {
        // Call actual Gemini API with context
        const responseText = await answerFanQuestion(key, text, chatMessages.slice(-6));
        
        const langMatch = responseText.match(/\[Language:\s*([^\]]+)\]/);
        let detectedLanguage = 'Detected';
        let cleanedResponse = responseText;
        if (langMatch) {
          detectedLanguage = langMatch[1];
          cleanedResponse = responseText.replace(/\[Language:\s*([^\]]+)\]/, '').trim();
        } else {
          const lowerText = text.toLowerCase();
          if (lowerText.includes('como') || lowerText.includes('dónde') || lowerText.includes('puerta')) detectedLanguage = 'Spanish';
          else if (lowerText.includes('wo ') || lowerText.includes('befindet') || lowerText.includes('shuttle')) detectedLanguage = 'German';
          else if (lowerText.includes('où ') || lowerText.includes('se trouve') || lowerText.includes('bagages')) detectedLanguage = 'French';
          else detectedLanguage = 'English';
        }

        const newReply = {
          id: Date.now() + 1,
          sender: 'assistant',
          text: cleanedResponse,
          timestamp: new Date(),
          language: detectedLanguage
        };

        // Cache response
        setResponseCache(prev => ({ ...prev, [cacheKey]: { text: cleanedResponse, language: detectedLanguage } }));
        setChatMessages(prev => [...prev, newReply]);
      } else {
        // Local simulation response based on questions keywords
        await new Promise(resolve => setTimeout(resolve, 800));
        const { reply, lang } = simulateAIResponse(text);

        const newReply = {
          id: Date.now() + 1,
          sender: 'assistant',
          text: reply,
          timestamp: new Date(),
          language: lang
        };

        // Cache response
        setResponseCache(prev => ({ ...prev, [cacheKey]: { text: reply, language: lang } }));
        setChatMessages(prev => [...prev, newReply]);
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

  return (
    <div id="panel-fan" role="tabpanel" aria-labelledby="tab-fan" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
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
                aria-label={`Ask preset question: ${p.q} in ${p.lang}`}
                className="text-left p-2.5 bg-slate-950/60 hover:bg-indigo-500/10 hover:border-indigo-500/30 border border-slate-850 rounded-xl text-xs text-slate-300 transition duration-200 flex justify-between items-start gap-3 cursor-pointer"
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
              aria-label={showKBViewer ? 'Hide stadium knowledge base context viewer' : 'Show stadium knowledge base context viewer'}
              className="text-xs text-indigo-400 font-semibold hover:text-indigo-300 transition cursor-pointer"
            >
              {showKBViewer ? 'Hide Context' : 'Show Context'}
            </button>
          </div>
          
          <p className="text-[11px] text-slate-400">
            This database is fed directly to the Gemini API as context for fan questions.
          </p>

          {showKBViewer && (
            <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
              
              {/* SECTION 1: GATES */}
              <div className="bg-slate-950 border border-slate-850 rounded-xl p-3 space-y-2">
                <div className="flex justify-between items-center text-xs font-bold text-white">
                  <span>🏟️ Gates & Seating Zones</span>
                </div>
                <div className="text-[10px] text-slate-400 space-y-1.5 pt-1 border-t border-slate-900">
                  {knowledgeBase.stadiumInfo.gates.map((g, idx) => (
                    <div key={idx} className="pb-1 border-b border-slate-900 last:border-0">
                      <span className="text-slate-300 font-semibold">{g.gate}:</span> Zone {g.sections} ({g.type})
                    </div>
                  ))}
                </div>
              </div>

              {/* SECTION 2: ACCESSIBILITY */}
              <div className="bg-slate-950 border border-slate-850 rounded-xl p-3 space-y-2">
                <div className="flex justify-between items-center text-xs font-bold text-white">
                  <span>♿ Accessibility Services</span>
                </div>
                <div className="text-[10px] text-slate-400 space-y-1.5 pt-1 border-t border-slate-900">
                  <p><span className="text-slate-300 font-semibold">Step-Free Entry:</span> {knowledgeBase.stadiumInfo.accessibility.wheelchairRamps}</p>
                  <p><span className="text-slate-300 font-semibold">Elevators:</span> {knowledgeBase.stadiumInfo.accessibility.elevators}</p>
                  <p><span className="text-slate-300 font-semibold">Sensory Room:</span> {knowledgeBase.stadiumInfo.accessibility.sensoryQuietRooms}</p>
                </div>
              </div>

              {/* SECTION 3: TRANSPORT */}
              <div className="bg-slate-950 border border-slate-850 rounded-xl p-3 space-y-2">
                <div className="flex justify-between items-center text-xs font-bold text-white">
                  <span>🚇 Transport Stations</span>
                </div>
                <div className="text-[10px] text-slate-400 space-y-1.5 pt-1 border-t border-slate-900">
                  <p><span className="text-slate-300 font-semibold">Subway:</span> {knowledgeBase.stadiumInfo.transportation.subway}</p>
                  <p><span className="text-slate-300 font-semibold">Rideshare:</span> {knowledgeBase.stadiumInfo.transportation.rideshare}</p>
                  <p><span className="text-slate-300 font-semibold">Shuttle:</span> {knowledgeBase.stadiumInfo.transportation.shuttles}</p>
                </div>
              </div>

            </div>
          )}
        </div>

      </div>

      {/* CENTER & RIGHT COLS: CONVERSATIONAL CHAT SCREEN */}
      <div className="lg:col-span-2 flex flex-col h-[650px] bg-slate-900/50 border border-slate-800 rounded-3xl overflow-hidden backdrop-blur-md">
        
        {/* CHAT HEADER */}
        <div className="px-6 py-4 border-b border-slate-800 bg-slate-900/20 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 rounded-full bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                <Languages className="w-5 h-5" />
              </div>
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border border-slate-900 rounded-full animate-ping" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Fan Help Assistant</h3>
              <p className="text-[10px] text-slate-400">Understands multi-language translations automatically</p>
            </div>
          </div>

          <div className="px-2.5 py-1 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-[10px] font-bold text-indigo-400 flex items-center gap-1.5 uppercase tracking-wider">
            <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-pulse" />
            FIFA Guest Guide
          </div>
        </div>

        {/* MESSAGES VIEWPORT */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-950/20">
          {chatMessages.map((msg) => (
            <div 
              key={msg.id}
              className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`p-4 rounded-2xl max-w-[80%] text-xs shadow-md border leading-relaxed ${
                msg.sender === 'user' 
                  ? 'bg-indigo-650 border-indigo-550 text-white rounded-br-none' 
                  : 'bg-slate-900 border-slate-800 text-slate-200 rounded-bl-none'
              }`}>
                {msg.sender === 'assistant' && (
                  <div className="flex justify-between items-center mb-1.5 pb-1 border-b border-slate-800 text-[9px] text-slate-400">
                    <span className="font-bold tracking-widest uppercase">STADIUM GUIDE</span>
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
              aria-label="Ask the stadium fan assistant a question"
              placeholder="Ask where sections are, shuttle timings, quiet rooms..."
              disabled={isSendingMessage}
              className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-200 flex-1 focus:outline-none focus:border-indigo-500 disabled:opacity-50"
            />
            <button 
              type="submit" 
              disabled={!userInput.trim() || isSendingMessage}
              aria-label="Send message to stadium fan assistant"
              className="bg-indigo-600 hover:bg-indigo-500 text-white p-3 rounded-xl transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>

      </div>

    </div>
  );
}
