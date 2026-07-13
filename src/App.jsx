import React, { useState, useEffect, useMemo } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import OverviewPanel from './components/OverviewPanel';
import StaffDashboard from './components/StaffDashboard';
import FanAssistant from './components/FanAssistant';

import { INITIAL_GATES, EVENT_PHASES, simulateTick } from './utils/crowdSimulation';
import { generateOperationalAlerts, answerFanQuestion } from './utils/gemini';
import { simulateAIResponse } from './utils/aiSimulator';
import { generateLocalAlerts } from './utils/alertGenerator';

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

function App() {
  // Global View Routing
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
  const [lastMessageSentTime, setLastMessageSentTime] = useState(0);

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

  // Send message to Fan Assistant (Gemini with Local Fallback)
  const handleSendMessage = async (textToSend) => {
    const now = Date.now();
    if (now - lastMessageSentTime < 1500) {
      return;
    }
    const rawText = textToSend || userInput;
    if (!rawText.trim()) return;
    const text = sanitizeInput(rawText);

    setLastMessageSentTime(now);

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
    <div className="min-h-screen bg-slate-950 flex flex-col font-sans relative overflow-x-hidden scanline">
      {/* BACKGROUND DECORATIVE GLOW */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-rose-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-blue-500/10 blur-[120px] pointer-events-none" />

      {/* HEADER NAVIGATION */}
      <Header activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* MAIN VIEWPORT */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6">
        {activeTab === 'landing' && (
          <OverviewPanel setActiveTab={setActiveTab} />
        )}

        {activeTab === 'staff' && (
          <StaffDashboard
            gates={gates}
            setGates={setGates}
            currentPhase={currentPhase}
            setCurrentPhase={setCurrentPhase}
            isSimulating={isSimulating}
            setIsSimulating={setIsSimulating}
            selectedGateId={selectedGateId}
            setSelectedGateId={setSelectedGateId}
            opsAlerts={opsAlerts}
            isLoadingAlerts={isLoadingAlerts}
            lastAlertUpdate={lastAlertUpdate}
            handleManualAlertRefresh={handleManualAlertRefresh}
            triggerAlertUpdate={triggerAlertUpdate}
            selectedGate={selectedGate}
            chartData={chartData}
            totalOccupancy={totalOccupancy}
            averageFlow={averageFlow}
            criticalCount={criticalCount}
          />
        )}

        {activeTab === 'fan' && (
          <FanAssistant
            chatMessages={chatMessages}
            userInput={userInput}
            setUserInput={setUserInput}
            isSendingMessage={isSendingMessage}
            showKBViewer={showKBViewer}
            setShowKBViewer={setShowKBViewer}
            handleSendMessage={handleSendMessage}
          />
        )}
      </main>

      {/* FOOTER */}
      <Footer />
    </div>
  );
}

export default App;
