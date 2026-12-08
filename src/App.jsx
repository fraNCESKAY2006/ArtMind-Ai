// src/App.jsx

import React, { useState, useMemo } from 'react';
import Header from './components/common/Header.jsx';
import Footer from './components/common/Footer.jsx';
import SearchHero from './components/gallery/SearchHero.jsx';
import FilterBar from './components/gallery/FilterBar.jsx';
import GalleryGrid from './components/gallery/GalleryGrid.jsx';
import ArtworkDetailsModal from './components/gallery/ArtworkDetailsModal.jsx';
import VisualRecognition from './components/recognition/VisualRecognition.jsx';
import UserDashboard from './components/dashboard/UserDashboard.jsx';
import AIAnalyticsModule from './components/analytics/AIAnalyticsModule.jsx';
import ChatAssistant from './components/assistant/ChatAssistant.jsx';
import AuthModal from './components/auth/AuthModal.jsx';
import { useGallery } from './context/GalleryContext.jsx';
import { sanitizeSearchQuery } from './services/museumApi.js';

export default function App() {
  const { artworks } = useGallery();
  
  const [activeTab, setActiveTab] = useState("gallery");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("title");

  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);

  // Filters without category restriction
  const filteredArtworks = useMemo(() => {
    const rawQ = searchQuery.trim().toLowerCase();
    const cleanQ = sanitizeSearchQuery(rawQ);

    return artworks
      .filter((art) => {
        if (!rawQ) return true;

        const titleMatch = art.title.toLowerCase().includes(cleanQ) || art.title.toLowerCase().includes(rawQ);
        const artistMatch = art.artist.toLowerCase().includes(cleanQ) || art.artist.toLowerCase().includes(rawQ);
        const mediumMatch = art.mediumFull?.toLowerCase().includes(cleanQ) || art.colorMedium?.toLowerCase().includes(cleanQ);
        const tagMatch = art.aiTags?.some(t => t.toLowerCase().includes(cleanQ) || t.toLowerCase().includes(rawQ));

        return titleMatch || artistMatch || mediumMatch || tagMatch;
      })
      .sort((a, b) => {
        if (sortBy === "title") return a.title.localeCompare(b.title);
        if (sortBy === "artist") return a.artist.localeCompare(b.artist);
        if (sortBy === "year") return parseInt(b.year || 0) - parseInt(a.year || 0);
        return 0;
      });
  }, [artworks, searchQuery, sortBy]);

  return (
    <div className="min-h-screen bg-[#0B0C0E] text-[#F4F5F7] flex flex-col font-sans selection:bg-[#C5A059] selection:text-[#0B0C0E]">
      <Header 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        onOpenAuth={() => setIsAuthOpen(true)}
        onToggleChat={() => setIsChatOpen(!isChatOpen)}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === "gallery" && (
          <div className="space-y-6">
            <SearchHero 
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
            />

            <FilterBar 
              sortBy={sortBy}
              setSortBy={setSortBy}
              totalCount={filteredArtworks.length}
            />

            <GalleryGrid 
              artworks={filteredArtworks}
              onResetFilters={() => setSearchQuery("")}
            />
          </div>
        )}

        {activeTab === "recognition" && <VisualRecognition />}
        {activeTab === "dashboard" && <UserDashboard />}
        {activeTab === "analytics" && <AIAnalyticsModule />}
      </main>

      <ArtworkDetailsModal />

      <ChatAssistant 
        isOpen={isChatOpen} 
        onClose={() => setIsChatOpen(false)} 
      />

      <AuthModal 
        isOpen={isAuthOpen} 
        onClose={() => setIsAuthOpen(false)} 
      />

      <Footer />
    </div>
  );
}