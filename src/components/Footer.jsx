import React from 'react';

/**
 * Footer component showing copyright and core engine indicators.
 * @component
 */
export default function Footer() {
  return (
    <footer className="border-t border-slate-900 bg-slate-950 py-6 px-6 text-center text-xs text-slate-500 space-y-2">
      <p>© 2026 FIFA World Cup - Operations Support MVP Core.</p>
      <p className="text-[10px]">
        Both Crowd Density alerts and multilingual chat assistant are powered by a shared <span className="text-rose-400 font-semibold">Gemini 2.0 Flash</span> model layout.
      </p>
    </footer>
  );
}
