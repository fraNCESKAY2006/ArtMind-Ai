// src/components/gallery/ArtworkDetailsModal.jsx

import React, { useMemo } from 'react';
import { X, Heart, Download, Eye, Sparkles } from 'lucide-react';
import { useGallery } from '../../context/GalleryContext.jsx';
import { exportArtworkToDoc } from '../../utils/docExporter.js';
import { FALLBACK_ART_IMAGE } from '../../data/catalog.js';

export default function ArtworkDetailsModal() {
  const { selectedArtwork, setSelectedArtwork, artworks, favorites, toggleFavorite, inspectArtwork } = useGallery();

  // RULE OF HOOKS: All hooks must execute unconditionally before any return statements
  const isFavorite = selectedArtwork ? favorites.includes(selectedArtwork.id) : false;

  const similarArtworks = useMemo(() => {
    if (!selectedArtwork) return [];
    return artworks
      .filter(a => a.id !== selectedArtwork.id && (a.category === selectedArtwork.category || a.colorMedium === selectedArtwork.colorMedium))
      .slice(0, 3);
  }, [artworks, selectedArtwork]);

  // Conditional early return comes AFTER all hooks are called
  if (!selectedArtwork) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F1115]/85 backdrop-blur-md overflow-y-auto">
      <div className="relative bg-[#181B22] border border-[#272C36] rounded-3xl max-w-4xl w-full overflow-hidden shadow-2xl my-8">
        
        {/* Close Button */}
        <button 
          onClick={() => setSelectedArtwork(null)}
          className="absolute top-4 right-4 z-20 p-2.5 rounded-full bg-[#0F1115]/80 hover:bg-[#272C36] text-[#9AA3B2] hover:text-[#F5F7FA] transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Visual Showcase */}
          <div className="relative bg-[#0F1115] flex items-center justify-center min-h-[340px] md:min-h-full p-4 border-b md:border-b-0 md:border-r border-[#272C36]">
            <img 
              src={selectedArtwork.imageUrl} 
              alt={selectedArtwork.title}
              referrerPolicy="no-referrer"
              onError={(e) => { 
                e.currentTarget.onerror = null; 
                e.currentTarget.src = FALLBACK_ART_IMAGE; 
              }}
              className="max-h-[500px] w-auto max-w-full object-contain rounded-xl shadow-2xl" 
            />
            <div className="absolute bottom-4 left-4 flex items-center gap-2 px-3 py-1 rounded-lg bg-[#181B22]/90 border border-[#272C36] text-xs">
              <div className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: selectedArtwork.dominantHex }} />
              <span className="font-mono text-[#F5F7FA]">{selectedArtwork.dominantHex}</span>
            </div>
          </div>

          {/* Metadata & Analysis */}
          <div className="p-6 md:p-8 space-y-5 max-h-[80vh] overflow-y-auto">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono text-[#F59E0B] mb-1">
                <span>{selectedArtwork.category}</span>
                <span>•</span>
                <span>{selectedArtwork.year}</span>
              </div>
              <h2 className="text-2xl font-bold text-[#F5F7FA] tracking-tight">{selectedArtwork.title}</h2>
              <p className="text-sm font-medium text-[#9AA3B2] mt-1">{selectedArtwork.artist}</p>
            </div>

            {/* Quick Actions */}
            <div className="flex flex-wrap gap-2 pt-1">
              <button 
                onClick={(e) => toggleFavorite(selectedArtwork.id, e)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                  isFavorite ? 'bg-[#F59E0B] text-[#0F1115]' : 'bg-[#0F1115] text-[#F5F7FA] hover:bg-[#272C36] border border-[#272C36]'
                }`}
              >
                <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
                {isFavorite ? 'Saved Artwork' : 'Save Artwork'}
              </button>

              <button 
                onClick={() => exportArtworkToDoc(selectedArtwork)}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-[#0F1115] hover:bg-[#272C36] text-[#F5F7FA] border border-[#272C36] transition"
              >
                <Download className="w-4 h-4 text-[#F59E0B]" />
                Export .DOC
              </button>

              <button 
                onClick={() => window.print()}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-[#0F1115] hover:bg-[#272C36] text-[#F5F7FA] border border-[#272C36] transition"
              >
                <Eye className="w-4 h-4 text-[#A78BFA]" />
                Print View
              </button>
            </div>

            {/* Attributes Grid */}
            <div className="grid grid-cols-2 gap-2 text-xs bg-[#0F1115] p-3.5 rounded-xl border border-[#272C36]">
              <div>
                <span className="text-[#9AA3B2] block">Surface Material</span>
                <span className="font-semibold text-[#F5F7FA]">{selectedArtwork.surfaceMaterial}</span>
              </div>
              <div>
                <span className="text-[#9AA3B2] block">Color Medium</span>
                <span className="font-semibold text-[#F5F7FA]">{selectedArtwork.mediumFull || selectedArtwork.colorMedium}</span>
              </div>
              <div className="mt-2">
                <span className="text-[#9AA3B2] block">Art Movement</span>
                <span className="font-semibold text-[#F5F7FA]">{selectedArtwork.style}</span>
              </div>
              <div className="mt-2">
                <span className="text-[#9AA3B2] block">Genre Category</span>
                <span className="font-semibold text-[#F5F7FA]">{selectedArtwork.category}</span>
              </div>
            </div>

            {/* AI Summary */}
            <div className="bg-[#A78BFA]/10 border border-[#A78BFA]/20 p-4 rounded-xl space-y-1.5">
              <span className="text-xs font-bold text-[#A78BFA] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> AI Artwork Summary
              </span>
              <p className="text-xs text-[#F5F7FA] leading-relaxed">
                {selectedArtwork.aiSummary}
              </p>
            </div>

            {/* Context & Description */}
            <div className="space-y-2 text-xs text-[#9AA3B2]">
              <h4 className="font-bold uppercase text-[11px] tracking-wider text-[#F5F7FA]">Artwork Context</h4>
              <p className="leading-relaxed">{selectedArtwork.description}</p>
              <h4 className="font-bold uppercase text-[11px] tracking-wider text-[#F5F7FA] pt-2">About the Artist</h4>
              <p className="leading-relaxed">{selectedArtwork.artistDetails}</p>
            </div>

            {/* Similar Artworks */}
            {similarArtworks.length > 0 && (
              <div className="space-y-2 pt-3 border-t border-[#272C36]">
                <span className="text-xs font-bold text-[#F5F7FA] block">Related Collection Works</span>
                <div className="grid grid-cols-3 gap-2">
                  {similarArtworks.map(sim => (
                    <div 
                      key={sim.id}
                      onClick={() => inspectArtwork(sim)}
                      className="cursor-pointer group/sim"
                    >
                      <img 
                        src={sim.imageUrl} 
                        alt={sim.title}
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = FALLBACK_ART_IMAGE;
                        }}
                        className="h-16 w-full object-cover rounded-lg border border-[#272C36] group-hover/sim:border-[#F59E0B] transition" 
                      />
                      <p className="text-[10px] text-[#9AA3B2] truncate mt-1">{sim.title}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}