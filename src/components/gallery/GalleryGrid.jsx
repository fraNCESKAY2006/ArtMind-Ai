import React from 'react';
import { Palette } from 'lucide-react';
import ArtworkCard from './ArtworkCard.jsx';
import { useGallery } from '../../context/GalleryContext.jsx';

export default function GalleryGrid({ artworks, onResetFilters }) {
  const { favorites, toggleFavorite, inspectArtwork } = useGallery();

  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center text-xs text-slate-400 px-1">
        <span>Displaying <strong className="text-white">{artworks.length}</strong> authenticated works</span>
        <span>Click any artwork for AI analytical summary & research export</span>
      </div>

      {artworks.length === 0 ? (
        <div className="p-12 text-center bg-slate-900/40 rounded-2xl border border-slate-800 space-y-3">
          <Palette className="w-12 h-12 text-slate-600 mx-auto" />
          <p className="text-base text-slate-300 font-semibold">No paintings matched your current criteria.</p>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Try resetting your filters, or use the search bar to query external museum databases.
          </p>
          <button 
            onClick={onResetFilters}
            className="mt-2 text-xs text-amber-400 hover:underline"
          >
            Reset all filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {artworks.map(art => (
            <ArtworkCard 
              key={art.id} 
              artwork={art} 
              isFavorite={favorites.includes(art.id)} 
              onToggleFavorite={toggleFavorite} 
              onInspect={inspectArtwork} 
            />
          ))}
        </div>
      )}
    </div>
  );
}