import React, { useState } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import OverviewPanel from './components/OverviewPanel';
import StaffDashboard from './components/StaffDashboard';
import FanAssistant from './components/FanAssistant';

/**
 * Root Application Router Container.
 * Co-locates states to child components to ensure optimal rendering performance.
 */
function App() {
  // Global View Routing
  const [activeTab, setActiveTab] = useState('landing'); // 'landing' | 'staff' | 'fan'

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col font-sans relative overflow-x-hidden">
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
          <StaffDashboard />
        )}

        {activeTab === 'fan' && (
          <FanAssistant />
        )}
      </main>

      {/* FOOTER */}
      <Footer />
    </div>
  );
}

export default App;
