// src/context/GalleryContext.jsx

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage.js';
import { MUSEUM_DATABASE } from '../services/localMuseumDb.js';

const GalleryContext = createContext(null);

export function GalleryProvider({ children }) {
  // Always initialize directly from your localMuseumDb.js file
  const [artworks, setArtworks] = useState(MUSEUM_DATABASE);
  const [favorites, setFavorites] = useLocalStorage("artmind_favorites", ["art-1", "art-3"]);
  const [recentlyViewed, setRecentlyViewed] = useLocalStorage("artmind_recent", ["art-1", "art-2"]);
  const [behaviorLogs, setBehaviorLogs] = useLocalStorage("artmind_logs", [
    { type: "view", category: "Landscape", title: "The Starry Night", timestamp: Date.now() - 3600000 }
  ]);
  const [userProfile, setUserProfile] = useLocalStorage("artmind_user", {
    isLoggedIn: true,
    name: "Eleanor Vance",
    email: "eleanor.vance@curators.art",
    preferredCategories: ["Landscape", "Abstract", "Flower", "Figurative"]
  });

  const [selectedArtwork, setSelectedArtwork] = useState(null);

  // ALWAYS SYNC: When you edit localMuseumDb.js, this forces React to update instantly!
  useEffect(() => {
    setArtworks(MUSEUM_DATABASE);
  }, []);

  const logAction = (type, meta = {}) => {
    setBehaviorLogs(prev => [{ type, ...meta, timestamp: Date.now() }, ...prev.slice(0, 99)]);
  };

  const inspectArtwork = (artwork) => {
    setSelectedArtwork(artwork);
    setRecentlyViewed(prev => [artwork.id, ...prev.filter(id => id !== artwork.id)].slice(0, 15));
    logAction("view", { category: artwork.category, artworkId: artwork.id, title: artwork.title });
  };

  const toggleFavorite = (id, e) => {
    if (e) e.stopPropagation();
    const exists = favorites.includes(id);
    setFavorites(prev => exists ? prev.filter(x => x !== id) : [...prev, id]);
    logAction(exists ? "unfavorite" : "favorite", { artworkId: id });
  };

  const addArtworks = (newItems) => {
    setArtworks(prev => {
      const existingKeys = new Set(
        prev.map(a => `${a.title.toLowerCase().trim()}_${a.artist.toLowerCase().trim()}`)
      );

      const freshItems = newItems.filter(item => {
        const key = `${item.title.toLowerCase().trim()}_${item.artist.toLowerCase().trim()}`;
        if (existingKeys.has(key)) return false;
        existingKeys.add(key);
        return true;
      });

      return [...freshItems, ...prev];
    });
  };

  return (
    <GalleryContext.Provider value={{
      artworks,
      addArtworks,
      favorites,
      toggleFavorite,
      recentlyViewed,
      inspectArtwork,
      selectedArtwork,
      setSelectedArtwork,
      behaviorLogs,
      logAction,
      userProfile,
      setUserProfile
    }}>
      {children}
    </GalleryContext.Provider>
  );
}

export function useGallery() {
  const context = useContext(GalleryContext);
  if (!context) throw new Error("useGallery must be used within a GalleryProvider");
  return context;
}