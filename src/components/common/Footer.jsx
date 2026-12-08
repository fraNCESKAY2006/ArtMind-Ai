import React from 'react';

export default function Footer() {
  return (
    <footer className="border-t border-slate-900 bg-slate-950/80 py-6 mt-12 text-center text-xs text-slate-500">
      <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-2">
        <p>© ArtMind AI Portal. Dynamic Museum API & Public Domain Architecture.</p>
        <div className="flex gap-4 text-slate-400">
          <span>Public Domain (CC0) Verified</span>
          <span>•</span>
          <span>In-Browser HTML5 Canvas Extraction</span>
        </div>
      </div>
    </footer>
  );
}