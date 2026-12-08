// src/components/common/Header.jsx

import React from 'react';
import { Sparkles, Compass, Camera, User, BarChart3, Bot } from 'lucide-react';
import { useGallery } from '../../context/GalleryContext.jsx';

export default function Header({ activeTab, setActiveTab, onOpenAuth, onToggleChat }) {
  const { favorites, userProfile, setSelectedArtwork } = useGallery();

  const handleNav = (tab) => {
    setSelectedArtwork(null);
    setActiveTab(tab);
  };

  return (
    <header className="sticky top-0 z-40 backdrop-blur-md bg-[#0F1115]/90 border-b border-[#272C36]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        
        {/* Brand */}
        <div 
          onClick={() => handleNav("gallery")}
          className="flex items-center gap-3 cursor-pointer group select-none"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#F59E0B] to-[#A78BFA] flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
            <Sparkles className="w-4 h-4 text-[#0F1115]" />
          </div>
          <div>
            <span className="font-extrabold text-base tracking-tight text-[#F5F7FA]">
              ArtMind <span className="text-[#F59E0B]">Portal</span>
            </span>
            <span className="text-[10px] block text-[#9AA3B2] font-mono tracking-widest uppercase">
              Curated Museum Intelligence
            </span>
          </div>
        </div>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1 bg-[#181B22] p-1.5 rounded-xl border border-[#272C36] text-xs font-medium">
          {[
            { id: 'gallery', label: 'Master Gallery', icon: Compass },
            { id: 'recognition', label: 'Visual Recognition', icon: Camera },
            { id: 'dashboard', label: 'My Studio', icon: User, badge: favorites.length },
            { id: 'analytics', label: 'Curatorial Analytics', icon: BarChart3 }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => handleNav(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg transition-all ${
                  isActive
                    ? "bg-[#F59E0B] text-[#0F1115] font-bold shadow-md"
                    : "text-[#9AA3B2] hover:text-[#F5F7FA] hover:bg-[#272C36]/50"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
                {tab.badge > 0 && (
                  <span className="ml-1 px-1.5 py-0.2 bg-[#A78BFA] text-[#0F1115] text-[10px] rounded-full font-bold">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2.5">
          <button 
            onClick={onToggleChat}
            className="p-2.5 rounded-xl bg-[#181B22] hover:bg-[#272C36] text-[#A78BFA] border border-[#272C36] transition flex items-center gap-2 text-xs font-semibold"
            title="Ask AI Curator"
          >
            <Bot className="w-4 h-4" />
            <span className="hidden sm:inline">AI Curator</span>
          </button>

          <button
            onClick={onOpenAuth}
            className="flex items-center gap-2 bg-[#181B22] hover:bg-[#272C36] border border-[#272C36] px-3 py-1.5 rounded-xl text-xs font-medium text-[#F5F7FA] transition"
          >
            <div className="w-6 h-6 rounded-full bg-[#F59E0B] flex items-center justify-center text-[10px] font-bold text-[#0F1115]">
              {userProfile.name.charAt(0)}
            </div>
            <span className="hidden sm:inline font-mono">{userProfile.name.split(' ')[0]}</span>
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      <div className="flex md:hidden border-t border-[#272C36] px-2 py-1.5 justify-around bg-[#0F1115] text-xs">
        {['gallery', 'recognition', 'dashboard', 'analytics'].map(tab => (
          <button 
            key={tab}
            onClick={() => handleNav(tab)} 
            className={`p-2 rounded-lg capitalize ${activeTab === tab ? 'text-[#F59E0B] font-bold' : 'text-[#9AA3B2]'}`}
          >
            {tab === 'dashboard' ? `Studio (${favorites.length})` : tab}
          </button>
        ))}
      </div>
    </header>
  );
}