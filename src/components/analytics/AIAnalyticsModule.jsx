// src/components/analytics/AIAnalyticsModule.jsx

import React, { useMemo } from 'react';
import { BarChart3, BookOpen, Layers, Palette } from 'lucide-react';
import { useGallery } from '../../context/GalleryContext.jsx';

export default function AIAnalyticsModule() {
  const { artworks, favorites } = useGallery();

  const mediumStats = useMemo(() => {
    const counts = {};
    artworks.forEach((artwork) => {
      const medium = artwork.colorMedium || "Not specified";
      counts[medium] = (counts[medium] || 0) + 1;
    });

    return Object.entries(counts)
      .map(([medium, count]) => ({
        medium,
        count,
        percentage: Math.round((count / (artworks.length || 1)) * 100)
      }))
      .sort((a, b) => b.count - a.count);
  }, [artworks]);

  const styleStats = useMemo(() => {
    const counts = {};
    artworks.forEach((artwork) => {
      const style = artwork.style || "Not specified";
      counts[style] = (counts[style] || 0) + 1;
    });

    return Object.entries(counts)
      .map(([style, count]) => ({
        style,
        count,
        percentage: Math.round((count / (artworks.length || 1)) * 100)
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [artworks]);

  const paletteHighlights = useMemo(() => {
    const seenColors = new Set();
    return artworks
      .filter((artwork) => {
        const color = artwork.dominantHex?.toLowerCase();
        if (!color || seenColors.has(color)) return false;
        seenColors.add(color);
        return true;
      })
      .slice(0, 5);
  }, [artworks]);

  const collectionStory = useMemo(() => {
    if (!artworks.length) {
      return "Your collection is waiting to take shape. Browse the gallery and save a few works that catch your eye; we'll look for patterns as you go.";
    }

    const medium = mediumStats[0];
    const style = styleStats[0];
    const mediumNote = medium
      ? `${medium.medium} is the most common medium, appearing on ${medium.count} ${medium.count === 1 ? "work" : "works"}.`
      : "";
    const styleNote = style
      ? `${style.style} appears most often in the style notes.`
      : "";

    return `There ${artworks.length === 1 ? "is" : "are"} ${artworks.length} ${artworks.length === 1 ? "work" : "works"} in the gallery. ${mediumNote} ${styleNote} These patterns are a starting point—follow whichever work makes you curious.`;
  }, [artworks.length, mediumStats, styleStats]);

  return (
    <div className="space-y-6">
      <header className="max-w-3xl">
        <p className="text-[10px] uppercase tracking-[0.2em] text-[#C5A059] font-semibold">
          A closer look
        </p>
        <h2 className="text-xl sm:text-2xl font-bold text-[#F5F7FA] mt-1 flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-[#F59E0B]" />
          What connects the works?
        </h2>
        <p className="text-sm text-[#9AA3B2] mt-2">
          Take a look at the materials, styles, and colors that show up across the gallery. There’s no right way to read a collection—start with what catches your eye.
        </p>
      </header>

      <section className="bg-gradient-to-br from-[#211E1A] to-[#181B22] border border-[#55442D] rounded-2xl p-5 sm:p-6">
        <div className="flex items-center gap-2 text-[#E5C27A] text-xs font-semibold uppercase tracking-wider mb-2">
          <BookOpen className="w-4 h-4" />
          A note from the gallery
        </div>
        <p className="text-sm sm:text-base text-[#F5F7FA] leading-relaxed">
          {collectionStory}
        </p>
      </section>

      <section aria-label="Collection at a glance" className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <MetricCard label="Works to explore" value={artworks.length} note="Across the gallery" />
        <MetricCard label="Saved by you" value={favorites.length} note="In My Studio" accent />
        <MetricCard
          label="Most common medium"
          value={mediumStats[0]?.medium || "—"}
          note={mediumStats[0] ? `${mediumStats[0].percentage}% of listed works` : "No details yet"}
        />
        <MetricCard
          label="Style seen most"
          value={styleStats[0]?.style || "—"}
          note={styleStats[0] ? `${styleStats[0].count} ${styleStats[0].count === 1 ? "work" : "works"}` : "No details yet"}
          accent
        />
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <InsightPanel
          icon={<Layers className="w-4 h-4 text-[#F59E0B]" />}
          title="What they’re made with"
          description="The medium listed for each work."
          empty={!mediumStats.length}
          emptyText="Medium details will appear here as they’re added."
        >
          {mediumStats.map(({ medium, count, percentage }) => (
            <DistributionRow
              key={medium}
              label={medium}
              count={count}
              percentage={percentage}
              total={artworks.length}
            />
          ))}
        </InsightPanel>

        <InsightPanel
          icon={<BarChart3 className="w-4 h-4 text-[#A78BFA]" />}
          title="Styles and movements"
          description="A few of the style labels you’ll find here."
          empty={!styleStats.length}
          emptyText="Style notes will appear here as they’re added."
        >
          {styleStats.map(({ style, count, percentage }) => (
            <DistributionRow
              key={style}
              label={style}
              count={count}
              percentage={percentage}
              total={artworks.length}
              color="bg-[#A78BFA]"
            />
          ))}
        </InsightPanel>

        <InsightPanel
          icon={<Palette className="w-4 h-4 text-[#E5C27A]" />}
          title="Colors to follow"
          description="Color notes attached to a few works."
          empty={!paletteHighlights.length}
          emptyText="Color notes will appear here when available."
        >
          {paletteHighlights.map((artwork) => (
            <div
              key={artwork.id || artwork.title}
              className="flex items-center gap-3 p-2 rounded-xl bg-[#0F1115] border border-[#272C36]"
            >
              <span
                className="w-8 h-8 rounded-lg border border-white/20 flex-shrink-0"
                style={{ backgroundColor: artwork.dominantHex }}
                aria-hidden="true"
              />
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-semibold text-[#F5F7FA] truncate">{artwork.title}</span>
                <span className="block text-[10px] text-[#9AA3B2] truncate">{artwork.artist}</span>
              </span>
              <span className="text-[10px] font-mono text-[#A78BFA]">{artwork.dominantHex}</span>
            </div>
          ))}
        </InsightPanel>
      </section>
    </div>
  );
}

function MetricCard({ label, value, note, accent = false }) {
  return (
    <div className="bg-[#181B22] border border-[#272C36] p-4 rounded-xl min-w-0">
      <p className="text-[#9AA3B2] text-[10px] sm:text-xs font-medium uppercase tracking-wide">{label}</p>
      <p className={`text-xl sm:text-2xl font-bold mt-2 truncate ${accent ? "text-[#E5C27A]" : "text-[#F5F7FA]"}`}>
        {value}
      </p>
      <p className="text-[10px] text-[#9AA3B2] mt-1">{note}</p>
    </div>
  );
}

function InsightPanel({ icon, title, description, empty, emptyText, children }) {
  return (
    <section className="bg-[#181B22] border border-[#272C36] rounded-2xl p-5 space-y-4 min-w-0">
      <div>
        <h3 className="font-bold text-sm text-[#F5F7FA] flex items-center gap-2">
          {icon}
          {title}
        </h3>
        <p className="text-[10px] text-[#9AA3B2] mt-1">{description}</p>
      </div>

      {empty ? (
        <p className="text-xs text-[#9AA3B2]">{emptyText}</p>
      ) : (
        <div className="space-y-3">{children}</div>
      )}
    </section>
  );
}

function DistributionRow({ label, count, percentage, total, color = "bg-[#F59E0B]" }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="text-[#F5F7FA] truncate">{label}</span>
        <span className="text-[#9AA3B2] font-mono flex-shrink-0">
          {count}/{total}
        </span>
      </div>
      <div
        className="w-full bg-[#0F1115] h-2 rounded-full overflow-hidden border border-[#272C36]"
        role="progressbar"
        aria-label={`${label}: ${count} of ${total} works`}
        aria-valuemin="0"
        aria-valuemax={total}
        aria-valuenow={count}
      >
        <div className={`${color} h-full rounded-full transition-all duration-500`} style={{ width: `${percentage}%` }} />
      </div>
    </div>
  );
}
