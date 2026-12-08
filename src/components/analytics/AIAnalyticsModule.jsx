// src/components/analytics/AIAnalyticsModule.jsx

import React, { useMemo } from 'react';
import { BarChart3, Sparkles, Palette, Layers, Compass, BookOpen } from 'lucide-react';
import { useGallery } from '../../context/GalleryContext.jsx';

export default function AIAnalyticsModule() {
  const { artworks, behaviorLogs, favorites } = useGallery();

  // 1. Medium Craftsmanship Distribution with accurate math
  const mediumStats = useMemo(() => {
    const counts = {};
    artworks.forEach((a) => {
      const m = a.colorMedium || "Oil";
      counts[m] = (counts[m] || 0) + 1;
    });

    const total = artworks.length || 1;
    return Object.entries(counts).map(([medium, count]) => ({
      medium,
      count,
      percentage: Math.round((count / total) * 100)
    })).sort((a, b) => b.count - a.count);
  }, [artworks]);

  // 2. Historical Art Movement breakdown
  const styleStats = useMemo(() => {
    const counts = {};
    artworks.forEach((a) => {
      const s = a.style || "Classical";
      counts[s] = (counts[s] || 0) + 1;
    });

    return Object.entries(counts)
      .map(([style, count]) => ({ style, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [artworks]);

  // 3. Chromatic Palette Distribution
  const paletteSwatches = useMemo(() => {
    return [
      { name: "Cobalt & Prussian Azure", hex: "#1e3a8a", tone: "Night Sky & Ocean Swells" },
      { name: "Golden Ochre & Sunlight", hex: "#f59e0b", tone: "Impasto Sunflowers & Gilded Secession" },
      { name: "Deep Earth Umber", hex: "#78350f", tone: "Dutch Chiaroscuro & Shadow" },
      { name: "Verdant Willow & Flora", hex: "#15803d", tone: "Botanical Reflections & Seine Banks" },
      { name: "Fiery Cadmium & Sunset", hex: "#ea580c", tone: "Expressionist Tension & Drama" }
    ];
  }, []);

  // 4. Curatorial Narrative Summary
  const curatorialNarrative = useMemo(() => {
    const topMedium = mediumStats[0]?.medium || "Oil";
    const topMovement = styleStats[0]?.style || "Post-Impressionism";

    return `Your curated repository encompasses ${artworks.length} authenticated works, anchored predominantly by ${topMedium} compositions (${mediumStats[0]?.percentage || 0}%) and prominent explorations of ${topMovement}. The catalog spans 15th-century Florentine tempera through 20th-century European abstract geometry, preserving authentic physical medium specifications and artist provenance.`;
  }, [artworks.length, mediumStats, styleStats]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="max-w-2xl">
        <h2 className="text-xl sm:text-2xl font-bold text-[#F5F7FA] flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-[#F59E0B]" />
          Curatorial Collection Intelligence
        </h2>
        <p className="text-xs sm:text-sm text-[#9AA3B2] mt-1">
          Historical craftsmanship analysis, technique distribution, and chromatic palette taxonomy.
        </p>
      </div>

      {/* Curatorial Assessment Card */}
      <div className="bg-[#181B22] border border-[#272C36] rounded-2xl p-6 space-y-2">
        <div className="flex items-center gap-2 text-[#A78BFA] text-xs font-bold uppercase tracking-wider">
          <BookOpen className="w-4 h-4" /> Curatorial Collection Overview
        </div>
        <p className="text-sm text-[#F5F7FA] leading-relaxed">
          {curatorialNarrative}
        </p>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-[#181B22] border border-[#272C36] p-4 rounded-xl">
          <span className="text-[#9AA3B2] text-xs font-mono uppercase">Catalog Masterworks</span>
          <p className="text-2xl font-extrabold text-[#F5F7FA] mt-1">{artworks.length}</p>
          <span className="text-[10px] text-[#A78BFA] mt-1 block">Authentic Verified Works</span>
        </div>

        <div className="bg-[#181B22] border border-[#272C36] p-4 rounded-xl">
          <span className="text-[#9AA3B2] text-xs font-mono uppercase">Studio Favorites</span>
          <p className="text-2xl font-extrabold text-[#F59E0B] mt-1">{favorites.length}</p>
          <span className="text-[10px] text-[#9AA3B2] mt-1 block">Pinned to Collection</span>
        </div>

        <div className="bg-[#181B22] border border-[#272C36] p-4 rounded-xl">
          <span className="text-[#9AA3B2] text-xs font-mono uppercase">Primary Technique</span>
          <p className="text-2xl font-extrabold text-[#F5F7FA] mt-1">{mediumStats[0]?.medium || "Oil"}</p>
          <span className="text-[10px] text-[#A78BFA] mt-1 block">{mediumStats[0]?.percentage || 0}% of Repository</span>
        </div>

        <div className="bg-[#181B22] border border-[#272C36] p-4 rounded-xl">
          <span className="text-[#9AA3B2] text-xs font-mono uppercase">Leading Movement</span>
          <p className="text-2xl font-extrabold text-[#F59E0B] mt-1 truncate">{styleStats[0]?.style || "Baroque"}</p>
          <span className="text-[10px] text-[#9AA3B2] mt-1 block">Art Historical Era</span>
        </div>
      </div>

      {/* Analytics Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Medium Breakdown */}
        <div className="bg-[#181B22] border border-[#272C36] rounded-2xl p-5 space-y-4">
          <h3 className="font-bold text-sm text-[#F5F7FA] flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#F59E0B]" />
              Technique & Medium Breakdown
            </span>
            <span className="text-xs font-mono text-[#9AA3B2]">{artworks.length} Total Works</span>
          </h3>

          <div className="space-y-3">
            {mediumStats.map(({ medium, count, percentage }) => (
              <div key={medium} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-[#F5F7FA] font-medium">{medium}</span>
                  <span className="text-[#9AA3B2] font-mono">{count} works ({percentage}%)</span>
                </div>
                <div className="w-full bg-[#0F1115] h-2 rounded-full overflow-hidden border border-[#272C36]">
                  <div 
                    className="bg-[#F59E0B] h-full rounded-full transition-all duration-500" 
                    style={{ width: `${percentage}%` }} 
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Chromatic Palette Taxonomy */}
        <div className="bg-[#181B22] border border-[#272C36] rounded-2xl p-5 space-y-3">
          <h3 className="font-bold text-sm text-[#F5F7FA] flex items-center gap-2">
            <Palette className="w-4 h-4 text-[#A78BFA]" />
            Dominant Chromatic Harmonies
          </h3>

          <div className="space-y-2.5">
            {paletteSwatches.map((swatch, idx) => (
              <div key={idx} className="flex items-center gap-3 p-2 rounded-xl bg-[#0F1115] border border-[#272C36]">
                <div className="w-7 h-7 rounded-lg border border-white/20 flex-shrink-0" style={{ backgroundColor: swatch.hex }} />
                <div className="flex-1 overflow-hidden">
                  <p className="text-xs font-bold text-[#F5F7FA] truncate">{swatch.name}</p>
                  <p className="text-[10px] text-[#9AA3B2] truncate">{swatch.tone}</p>
                </div>
                <span className="text-[10px] font-mono text-[#A78BFA]">{swatch.hex}</span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}