// src/components/gallery/SearchHero.jsx

import React, { useState } from 'react';
import { Search, Sparkles, X, RefreshCw, CheckCircle, Building2 } from 'lucide-react';
import { searchMuseumArtworks } from '../../services/museumApi.js';
import { useGallery } from '../../context/GalleryContext.jsx';

export default function SearchHero({ searchQuery, setSearchQuery, onSearchResults }) {
  const { addArtworks, logAction } = useGallery();
  const [isSearchingExternal, setIsSearchingExternal] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  const handleSearch = async (queryText) => {
    const q = (queryText !== undefined ? queryText : searchQuery).trim();
    if (!q) return;

    logAction("search", { query: q });
    setIsSearchingExternal(true);
    setStatusMessage(`Searching Cleveland Museum of Art collection for "${q}"...`);

    try {
      const liveMuseumWorks = await searchMuseumArtworks(q);

      if (liveMuseumWorks.length > 0) {
        addArtworks(liveMuseumWorks);
        if (onSearchResults) onSearchResults(liveMuseumWorks);
        setStatusMessage(`Retrieved ${liveMuseumWorks.length} authentic external museum paintings for "${q}"!`);
      } else {
        setStatusMessage(`Cleveland Museum of Art returned 0 open-access records for "${q}". Try "oil painting" or "watercolor".`);
      }
    } catch {
      setStatusMessage("Museum API request error. Please check your connection.");
    } finally {
      setIsSearchingExternal(false);
      setTimeout(() => setStatusMessage(""), 6000);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleSearch(searchQuery);
  };

  return (
    <div className="relative rounded-2xl overflow-hidden bg-[#14161A] border border-[#242831] p-6 sm:p-8 shadow-2xl">
      <div className="relative z-10 max-w-3xl space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C5A059]/10 border border-[#C5A059]/30 text-[#C5A059] text-xs font-semibold">
          <Building2 className="w-3.5 h-3.5" />
          Live Cleveland Museum of Art (CMA) Open Access Connected
        </div>
        
        <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#F4F5F7] leading-tight">
          Discover Artworks from the <span className="text-[#C5A059]">Museum Collection</span>
        </h1>
        
        <p className="text-xs sm:text-sm text-[#8F96A3] leading-relaxed">
          Queries external museum archives to bring in works that are not stored locally on this website. 
          Each result includes authentic artist names, creation dates, and original high-resolution photography.
        </p>

        {/* Clean Search Input - Category selector removed */}
        <form onSubmit={handleSubmit} className="pt-2 flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8F96A3]" />
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search museum by medium, artist, or motif (e.g. 'oil painting', 'Rembrandt', 'goat', 'watercolor')..."
              className="w-full bg-[#0B0C0E] border border-[#242831] rounded-xl pl-10 pr-10 py-3 text-sm text-[#F4F5F7] placeholder-[#8F96A3]/60 focus:outline-none focus:border-[#C5A059] transition"
            />
            {searchQuery && (
              <button 
                type="button" 
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8F96A3] hover:text-[#F4F5F7]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          
          <button
            type="submit"
            disabled={isSearchingExternal}
            className="flex items-center justify-center gap-2 bg-[#C5A059] hover:bg-[#b08d48] text-[#0B0C0E] font-bold px-6 py-3 rounded-xl transition duration-200 shadow-lg disabled:opacity-50 text-sm whitespace-nowrap cursor-pointer"
          >
            {isSearchingExternal ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Searching Museum...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Search Museum</span>
              </>
            )}
          </button>
        </form>

        {/* Quick Museum Query Chips */}
        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
          <span className="text-[#8F96A3]">Quick Museum Queries:</span>
          {["oil painting", "watercolor", "Rembrandt", "Claude Monet", "goat"].map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => {
                setSearchQuery(term);
                handleSearch(term);
              }}
              className="px-2.5 py-1 rounded-lg bg-[#0B0C0E] border border-[#242831] text-[#F4F5F7] hover:border-[#C5A059] hover:text-[#C5A059] transition font-mono text-[11px]"
            >
              "{term}"
            </button>
          ))}
        </div>

        {/* Status Message */}
        {statusMessage && (
          <div className="mt-3 text-xs flex items-center gap-2 text-[#C5A059] bg-[#0B0C0E] border border-[#C5A059]/30 p-2.5 rounded-xl">
            <CheckCircle className="w-4 h-4 flex-shrink-0" />
            <span>{statusMessage}</span>
          </div>
        )}
      </div>
    </div>
  );
}