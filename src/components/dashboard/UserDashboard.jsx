// src/components/dashboard/UserDashboard.jsx

import React, { useMemo } from 'react';
import { Heart, Sparkles, Eye, Check, Tag, Layers, Bookmark } from 'lucide-react';
import { useGallery } from '../../context/GalleryContext.jsx';
import { FALLBACK_ART_IMAGE } from '../../data/catalog.js';

const AVAILABLE_CATEGORIES = ["Abstract", "Landscape", "Flower", "Nature", "Figurative", "Religious"];

export default function UserDashboard() {
  const { 
    artworks, 
    favorites, 
    toggleFavorite, 
    recentlyViewed, 
    userProfile, 
    setUserProfile, 
    inspectArtwork 
  } = useGallery();

  const favoriteArtworks = useMemo(
    () => artworks.filter(a => favorites.includes(a.id)),
    [artworks, favorites]
  );

  const recentArtworks = useMemo(
    () => recentlyViewed.map(id => artworks.find(a => a.id === id)).filter(Boolean),
    [artworks, recentlyViewed]
  );

  const toggleFavoriteCategory = (cat) => {
    const active = userProfile.preferredCategories || [];
    const updated = active.includes(cat)
      ? active.filter(c => c !== cat)
      : [...active, cat];

    setUserProfile({
      ...userProfile,
      preferredCategories: updated
    });
  };

  const recommendationsWithTriggers = useMemo(() => {
    const activeCats = userProfile.preferredCategories || [];
    const results = [];
    const seenIds = new Set(favorites);

    artworks.forEach((art) => {
      if (!seenIds.has(art.id) && activeCats.includes(art.category)) {
        results.push({ artwork: art, trigger: `Favorite Category: ${art.category}` });
        seenIds.add(art.id);
      }
    });

    favoriteArtworks.forEach((fav) => {
      artworks.forEach((art) => {
        if (!seenIds.has(art.id) && (art.artist === fav.artist || art.style === fav.style)) {
          results.push({ artwork: art, trigger: `Saved Favorite: ${fav.title}` });
          seenIds.add(art.id);
        }
      });
    });

    return results.slice(0, 6);
  }, [artworks, userProfile.preferredCategories, favorites, favoriteArtworks]);

  return (
    <div className="space-y-8">
      {/* Studio Header */}
      <div className="bg-[#181B22] border border-[#272C36] rounded-2xl p-6 md:p-8 space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-[#272C36] pb-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#F59E0B] to-[#A78BFA] flex items-center justify-center text-xl font-bold text-[#0F1115] shadow-lg">
              {userProfile.name.charAt(0)}
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#F5F7FA]">{userProfile.name}</h2>
              <p className="text-xs text-[#9AA3B2] font-mono">{userProfile.email} • Curator Member</p>
            </div>
          </div>

          <div className="flex gap-4 text-xs font-mono bg-[#0F1115] p-3 rounded-xl border border-[#272C36]">
            <div>
              <span className="text-[#9AA3B2] block">SAVED</span>
              <span className="text-base font-bold text-[#F59E0B]">{favorites.length}</span>
            </div>
            <div className="w-px bg-[#272C36]" />
            <div>
              <span className="text-[#9AA3B2] block">CATEGORIES</span>
              <span className="text-base font-bold text-[#A78BFA]">{userProfile.preferredCategories?.length || 0}</span>
            </div>
          </div>
        </div>

        {/* Favorite Categories Pills */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="text-xs uppercase font-mono tracking-wider text-[#F59E0B] flex items-center gap-1.5 font-semibold">
              <Tag className="w-3.5 h-3.5" /> Favorite Categories (Toggle on/off to customize suggestions)
            </label>
            <span className="text-[11px] text-[#9AA3B2]">Persisted in Studio</span>
          </div>

          <div className="flex flex-wrap gap-2">
            {AVAILABLE_CATEGORIES.map((cat) => {
              const isSelected = (userProfile.preferredCategories || []).includes(cat);
              return (
                <button
                  key={cat}
                  onClick={() => toggleFavoriteCategory(cat)}
                  className={`text-xs px-3.5 py-1.5 rounded-xl font-semibold transition-all flex items-center gap-1.5 ${
                    isSelected
                      ? "bg-[#F59E0B] text-[#0F1115] shadow-md ring-2 ring-[#F59E0B]/50"
                      : "bg-[#0F1115] text-[#9AA3B2] hover:text-[#F5F7FA] border border-[#272C36]"
                  }`}
                >
                  {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recommended For You */}
      <div className="space-y-4">
        <h3 className="text-base font-bold text-[#F5F7FA] flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#A78BFA]" />
          Recommended For You
        </h3>

        {recommendationsWithTriggers.length === 0 ? (
          <div className="p-8 text-center bg-[#181B22] rounded-xl border border-[#272C36]">
            <p className="text-xs text-[#9AA3B2]">
              Select Favorite Categories above to generate recommendations.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {recommendationsWithTriggers.map(({ artwork, trigger }, idx) => (
              <div 
                key={idx}
                onClick={() => inspectArtwork(artwork)}
                className="bg-[#181B22] border border-[#272C36] hover:border-[#F59E0B]/50 rounded-2xl overflow-hidden cursor-pointer transition p-3.5 space-y-2.5 flex flex-col justify-between group"
              >
                <div>
                  <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-[#0F1115] mb-2">
                    <img 
                      src={artwork.imageUrl} 
                      alt={artwork.title} 
                      onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = FALLBACK_ART_IMAGE; }}
                      className="w-full h-full object-cover group-hover:scale-105 transition" 
                    />
                    <span className="absolute top-2 left-2 text-[10px] font-bold px-2 py-0.5 rounded bg-[#0F1115]/90 text-[#F5F7FA]">
                      {artwork.category}
                    </span>
                  </div>

                  <h4 className="font-bold text-xs text-[#F5F7FA] truncate group-hover:text-[#F59E0B] transition">
                    {artwork.title}
                  </h4>
                  <p className="text-[11px] text-[#9AA3B2] truncate">{artwork.artist}</p>
                  <p className="text-[10px] text-[#9AA3B2]/70 font-mono truncate">
                    {artwork.mediumFull || artwork.colorMedium}
                  </p>
                </div>

                <div className="pt-2 border-t border-[#272C36] flex items-center gap-1.5 text-[10px] text-[#A78BFA] font-medium">
                  <Bookmark className="w-3 h-3 text-[#A78BFA] flex-shrink-0" />
                  <span className="truncate">{trigger}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Saved Artworks */}
      <div className="space-y-4 pt-4 border-t border-[#272C36]">
        <h3 className="text-base font-bold text-[#F5F7FA] flex items-center gap-2">
          <Heart className="w-4 h-4 text-[#F59E0B] fill-current" />
          Saved Studio Collection ({favoriteArtworks.length})
        </h3>

        {favoriteArtworks.length === 0 ? (
          <div className="p-8 text-center bg-[#181B22] rounded-xl border border-[#272C36]">
            <p className="text-xs text-[#9AA3B2]">No saved paintings yet. Click the heart on any artwork to save it.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {favoriteArtworks.map(art => (
              <div 
                key={art.id}
                onClick={() => inspectArtwork(art)}
                className="bg-[#181B22] border border-[#272C36] rounded-xl overflow-hidden cursor-pointer hover:border-[#F59E0B]/50 transition group"
              >
                <div className="relative aspect-[4/3]">
                  <img 
                    src={art.imageUrl} 
                    alt={art.title} 
                    onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = FALLBACK_ART_IMAGE; }}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300" 
                  />
                  <button 
                    onClick={(e) => toggleFavorite(art.id, e)}
                    className="absolute top-2 right-2 p-1.5 rounded-full bg-[#F59E0B] text-[#0F1115]"
                  >
                    <Heart className="w-3 h-3 fill-current" />
                  </button>
                </div>
                <div className="p-3">
                  <h4 className="font-bold text-xs text-[#F5F7FA] truncate">{art.title}</h4>
                  <p className="text-[11px] text-[#9AA3B2] truncate">{art.artist}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}