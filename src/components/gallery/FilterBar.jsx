// src/components/gallery/FilterBar.jsx

import React from 'react';
import { SlidersHorizontal } from 'lucide-react';

export default function FilterBar({ sortBy, setSortBy, totalCount }) {
  return (
    <div className="bg-[#14161A] border border-[#242831] px-4 py-3 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-xs">
      <div className="flex items-center gap-2 text-[#8F96A3]">
        <SlidersHorizontal className="w-3.5 h-3.5 text-[#C5A059]" />
        <span>Curated Gallery: <strong className="text-[#F4F5F7]">{totalCount}</strong> works on display</span>
      </div>

      <div className="flex items-center gap-2 w-full sm:w-auto">
        <label className="text-[#8F96A3] font-medium whitespace-nowrap">Sort Artworks:</label>
        <select 
          value={sortBy} 
          onChange={(e) => setSortBy(e.target.value)}
          className="bg-[#0B0C0E] border border-[#242831] rounded-lg px-3 py-1.5 text-[#F4F5F7] focus:outline-none focus:border-[#C5A059] w-full sm:w-auto font-sans"
        >
          <option value="title">Artwork Title (A-Z)</option>
          <option value="artist">Artist Name</option>
          <option value="year">Creation Year</option>
        </select>
      </div>
    </div>
  );
}