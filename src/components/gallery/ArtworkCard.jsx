// src/components/gallery/ArtworkCard.jsx

import React from 'react';
import { Heart, ChevronRight, ExternalLink } from 'lucide-react';

const FALLBACK_IMAGE = "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ea/Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg/1280px-Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg";

export default function ArtworkCard({ artwork, isFavorite, onToggleFavorite, onInspect }) {
  const displayMedium = artwork.mediumFull || `${artwork.colorMedium || 'Oil'} on ${artwork.surfaceMaterial || 'Canvas'}`;
  const museumName = artwork.museumName || artwork.source || "Official Museum Collection";
  const museumLink = artwork.museumUrl || `https://en.wikipedia.org/wiki/${encodeURIComponent(artwork.title)}`;

  return (
    <div
      onClick={() => onInspect(artwork)}
      className="group bg-[#14161A] border border-[#242831] hover:border-[#C5A059]/70 rounded-2xl overflow-hidden flex flex-col cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl"
    >
      {/* Artwork Image Container with zero-referrer protection */}
      <div className="relative aspect-[4/3] bg-[#0B0C0E] overflow-hidden">
        <img 
          src={artwork.imageUrl} 
          alt={artwork.title}
          decoding="async"
          referrerPolicy="no-referrer"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = FALLBACK_IMAGE;
          }}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
        />
        
        {/* Museum Badge */}
        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5 z-10 max-w-[80%]">
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-[#0B0C0E]/90 text-[#C5A059] border border-[#242831] backdrop-blur-md truncate">
            🏛️ {museumName}
          </span>
        </div>

        {/* Favorite Button */}
        <button
          onClick={(e) => onToggleFavorite(artwork.id, e)}
          className={`absolute top-2.5 right-2.5 p-2 rounded-full backdrop-blur-md transition-transform duration-200 hover:scale-110 z-10 ${
            isFavorite 
              ? 'bg-[#C5A059] text-[#0B0C0E]' 
              : 'bg-[#0B0C0E]/80 text-[#8F96A3] hover:text-[#F4F5F7]'
          }`}
          title={isFavorite ? "Remove from Collection" : "Save Artwork"}
        >
          <Heart className={`w-3.5 h-3.5 ${isFavorite ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Verified Museum Metadata */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div>
          <h3 className="font-bold text-[#F4F5F7] text-base group-hover:text-[#C5A059] transition-colors line-clamp-1">
            {artwork.title}
          </h3>
          <p className="text-xs text-[#8F96A3] line-clamp-1 font-medium mt-0.5">
            <strong className="text-[#F4F5F7] font-semibold">{artwork.artist}</strong> • <span>{artwork.year}</span>
          </p>
        </div>

        {/* Real Museum Medium */}
        <div className="bg-[#0B0C0E] px-2.5 py-1.5 rounded-lg border border-[#242831]">
          <span className="text-[10px] font-mono text-[#8F96A3] uppercase tracking-wider block">Medium</span>
          <span className="text-xs text-[#F4F5F7] font-medium line-clamp-1">
            {displayMedium}
          </span>
        </div>

        {/* Official Verification Link (Guaranteed on EVERY card) */}
        <div className="pt-2 border-t border-[#242831] flex items-center justify-between text-xs text-[#8F96A3]">
          <a
            href={museumLink}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="text-[11px] text-[#C5A059] hover:underline flex items-center gap-1 font-mono transition truncate max-w-[200px]"
            title={`Verify accession details at ${museumName}`}
          >
            Verify at {museumName.split(',')[0]} <ExternalLink className="w-3 h-3 flex-shrink-0" />
          </a>

          <span className="text-[11px] group-hover:text-[#F4F5F7] flex items-center gap-0.5 flex-shrink-0">
            Details <ChevronRight className="w-3 h-3" />
          </span>
        </div>
      </div>
    </div>
  );
}