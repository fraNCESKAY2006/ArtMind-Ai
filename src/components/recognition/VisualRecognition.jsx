// src/components/recognition/VisualRecognition.jsx

import React, { useState, useRef } from 'react';
import { Camera, Palette, RefreshCw, HelpCircle, CheckCircle, Sparkles, Sun, Maximize } from 'lucide-react';
import { extractVisualMetrics, computeArtworkVisualMatches } from '../../utils/visualSimilarity.js';
import { useGallery } from '../../context/GalleryContext.jsx';
import { FALLBACK_ART_IMAGE } from '../../data/catalog.js';

export default function VisualRecognition() {
  const { artworks, inspectArtwork } = useGallery();
  const [analyzing, setAnalyzing] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [matches, setMatches] = useState([]);
  const fileInputRef = useRef(null);

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const src = event.target.result;
      setPreviewUrl(src);
      runVisualAnalysis(src);
    };
    reader.readAsDataURL(file);
  };

  const runVisualAnalysis = (imageSrc) => {
    setAnalyzing(true);
    setMetrics(null);
    setMatches([]);

    const img = new Image();
    img.crossOrigin = "Anonymous";
    img.src = imageSrc;

    img.onload = () => {
      const visualData = extractVisualMetrics(img);
      const visualMatches = computeArtworkVisualMatches(visualData, artworks);

      setTimeout(() => {
        setMetrics(visualData);
        setMatches(visualMatches.slice(0, 4));
        setAnalyzing(false);
      }, 500);
    };

    img.onerror = () => {
      setAnalyzing(false);
      alert("Failed to render and sample image pixels.");
    };
  };

  return (
    <div className="space-y-6">
      <div className="bg-[#181B22] border border-[#272C36] rounded-2xl p-6 sm:p-8">
        <div className="max-w-2xl space-y-2">
          <h2 className="text-xl sm:text-2xl font-bold text-[#F5F7FA] flex items-center gap-2">
            <Camera className="w-5 h-5 text-[#F59E0B]" />
            AI Visual Recognition & Palette Matching
          </h2>
          <p className="text-xs sm:text-sm text-[#9AA3B2] leading-relaxed">
            Upload an artwork image. The HTML5 Canvas engine measures dominant color distribution,
            brightness, and aspect ratio to identify tonally matching paintings.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          {/* Upload Zone */}
          <div 
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-[#272C36] hover:border-[#F59E0B] rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer bg-[#0F1115] transition group min-h-[260px]"
          >
            <input 
              type="file" 
              ref={fileInputRef} 
              accept="image/*" 
              onChange={handleFileUpload} 
              className="hidden" 
            />
            {previewUrl ? (
              <div className="space-y-3">
                <img 
                  src={previewUrl} 
                  alt="Uploaded preview" 
                  className="max-h-48 rounded-lg shadow-xl mx-auto object-contain border border-[#272C36]"
                />
                <p className="text-xs text-[#F59E0B] group-hover:underline font-medium">
                  Click to test another artwork file
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-full bg-[#181B22] text-[#F59E0B] flex items-center justify-center mx-auto group-hover:scale-110 transition border border-[#272C36]">
                  <Palette className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#F5F7FA]">Drop or select an image file</p>
                  <p className="text-xs text-[#9AA3B2] mt-1">Samples PNG, JPG, or WebP</p>
                </div>
              </div>
            )}
          </div>

          {/* Extracted Metrics */}
          <div className="bg-[#0F1115] border border-[#272C36] rounded-2xl p-6 min-h-[260px] flex flex-col justify-center">
            {analyzing ? (
              <div className="text-center space-y-3 py-8">
                <RefreshCw className="w-8 h-8 text-[#F59E0B] animate-spin mx-auto" />
                <p className="text-sm font-medium text-[#F5F7FA]">Sampling color buffers & computing similarity...</p>
              </div>
            ) : metrics ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-[#272C36] pb-3">
                  <span className="text-xs uppercase font-mono tracking-wider text-[#9AA3B2]">Visual Signature</span>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#A78BFA]/20 text-[#A78BFA] font-medium flex items-center gap-1">
                    <CheckCircle className="w-3 h-3" /> Extracted
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 bg-[#181B22] rounded-xl border border-[#272C36]">
                    <span className="text-[#9AA3B2] block mb-1">Dominant Pigment</span>
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 rounded-md border border-white/20" style={{ backgroundColor: metrics.dominantHex }} />
                      <span className="font-mono text-[#F5F7FA] font-semibold">{metrics.dominantHex}</span>
                    </div>
                  </div>

                  <div className="p-3 bg-[#181B22] rounded-xl border border-[#272C36]">
                    <span className="text-[#9AA3B2] flex items-center gap-1 mb-1">
                      <Sun className="w-3 h-3 text-[#F59E0B]" /> Luminosity
                    </span>
                    <span className="font-semibold text-[#F5F7FA]">{metrics.brightness} / 255</span>
                  </div>

                  <div className="p-3 bg-[#181B22] rounded-xl border border-[#272C36]">
                    <span className="text-[#9AA3B2] block mb-1">Temperature</span>
                    <span className="font-semibold text-[#F5F7FA]">
                      {metrics.warmth > 20 ? "Warm Tones" : metrics.warmth < -20 ? "Cool Tones" : "Neutral Balance"}
                    </span>
                  </div>

                  <div className="p-3 bg-[#181B22] rounded-xl border border-[#272C36]">
                    <span className="text-[#9AA3B2] flex items-center gap-1 mb-1">
                      <Maximize className="w-3 h-3 text-[#A78BFA]" /> Orientation
                    </span>
                    <span className="font-semibold text-[#F5F7FA] capitalize">{metrics.aspectRatio}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center text-[#9AA3B2] py-10 space-y-2">
                <HelpCircle className="w-8 h-8 mx-auto text-[#9AA3B2]/50" />
                <p className="text-xs">Upload an artwork to extract palette and match paintings.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Visually Similar Artworks (Without Match Reasons or Ratings) */}
      {matches.length > 0 && (
        <div className="space-y-4 pt-2">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-[#F5F7FA] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#A78BFA]" />
              Visually Similar Artworks
            </h3>
            <span className="text-xs font-mono text-[#A78BFA]">
              Top Match: {matches[0]?.matchPercentage}% Similarity
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {matches.map((art) => (
              <div 
                key={art.id}
                onClick={() => inspectArtwork(art)}
                className="bg-[#181B22] border border-[#272C36] hover:border-[#F59E0B]/60 rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 hover:-translate-y-1 p-3 flex flex-col justify-between space-y-3 group"
              >
                <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-[#0F1115]">
                  <img 
                    src={art.imageUrl} 
                    alt={art.title}
                    onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = FALLBACK_ART_IMAGE; }}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300" 
                  />
                  <div className="absolute top-2 right-2 bg-[#0F1115]/90 backdrop-blur-md px-2 py-0.5 rounded-md text-[11px] font-bold text-[#A78BFA] border border-[#A78BFA]/30">
                    {art.matchPercentage}% Similarity
                  </div>
                </div>

                <div className="space-y-1">
                  <h4 className="font-bold text-xs text-[#F5F7FA] truncate group-hover:text-[#F59E0B] transition">
                    {art.title}
                  </h4>
                  <p className="text-[11px] text-[#9AA3B2] truncate">{art.artist}</p>
                  <p className="text-[10px] text-[#9AA3B2]/70 font-mono truncate">
                    {art.mediumFull || art.colorMedium}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}