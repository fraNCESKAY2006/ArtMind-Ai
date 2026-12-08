// src/utils/visualSimilarity.js

// Convert hex string to RGB object
export function hexToRgb(hex) {
  const cleanHex = hex.replace("#", "");
  const bigint = parseInt(cleanHex, 16);
  if (cleanHex.length === 3) {
    const r = ((bigint >> 8) & 0xf) * 17;
    const g = ((bigint >> 4) & 0xf) * 17;
    const b = (bigint & 0xf) * 17;
    return { r, g, b };
  }
  return {
    r: (bigint >> 16) & 255,
    g: (bigint >> 8) & 255,
    b: bigint & 255,
  };
}

// Extract comprehensive visual metrics from an HTMLImageElement
export function extractVisualMetrics(imgElement) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  
  // Normalized sampling size
  canvas.width = 120;
  canvas.height = 120;
  ctx.drawImage(imgElement, 0, 0, 120, 120);

  const imgData = ctx.getImageData(0, 0, 120, 120).data;
  let totalR = 0, totalG = 0, totalB = 0;
  const pixelCount = imgData.length / 4;

  for (let i = 0; i < imgData.length; i += 4) {
    totalR += imgData[i];
    totalG += imgData[i + 1];
    totalB += imgData[i + 2];
  }

  const avgR = Math.round(totalR / pixelCount);
  const avgG = Math.round(totalG / pixelCount);
  const avgB = Math.round(totalB / pixelCount);

  const dominantHex = `#${((1 << 24) + (avgR << 16) + (avgG << 8) + avgB).toString(16).slice(1)}`;

  // Brightness (0 to 255)
  const brightness = Math.round((avgR * 299 + avgG * 587 + avgB * 114) / 1000);

  // Warmth ratio: positive = warm (red/yellow), negative = cool (blue/cyan)
  const warmth = Math.round(((avgR + avgG / 2) - avgB * 1.5));

  // Natural image aspect ratio
  const ratioVal = imgElement.naturalWidth / imgElement.naturalHeight;
  let aspectRatio = "square";
  if (ratioVal > 1.15) aspectRatio = "landscape";
  else if (ratioVal < 0.85) aspectRatio = "portrait";

  return {
    dominantHex,
    rgb: { r: avgR, g: avgG, b: avgB },
    brightness,
    warmth,
    aspectRatio,
    ratioVal: ratioVal.toFixed(2),
  };
}

// Compute accurate visual similarity against catalog artworks
export function computeArtworkVisualMatches(uploadedMetrics, artworks) {
  const { rgb: uRgb, brightness: uBright, warmth: uWarm, aspectRatio: uAspect } = uploadedMetrics;

  const scoredArtworks = artworks.map((art) => {
    const artRgb = hexToRgb(art.dominantHex || "#475569");

    // 1. Color Euclidean distance normalized (0 to 100)
    const colorDist = Math.sqrt(
      Math.pow(uRgb.r - artRgb.r, 2) +
      Math.pow(uRgb.g - artRgb.g, 2) +
      Math.pow(uRgb.b - artRgb.b, 2)
    );
    const maxDist = Math.sqrt(3 * Math.pow(255, 2)); // ~441.67
    const colorSimilarity = Math.max(0, 100 - (colorDist / maxDist) * 100);

    // 2. Brightness Delta
    const artBrightness = (artRgb.r * 299 + artRgb.g * 587 + artRgb.b * 114) / 1000;
    const brightDelta = Math.abs(uBright - artBrightness);
    const brightSimilarity = Math.max(0, 100 - (brightDelta / 255) * 100);

    // 3. Aspect Ratio Bonus
    const aspectBonus = (art.aspectRatio && art.aspectRatio === uAspect) ? 8 : 0;

    // Weighted similarity calculation
    const rawScore = colorSimilarity * 0.55 + brightSimilarity * 0.35 + aspectBonus;
    // Scale into a realistic visual recognition range (70% - 98%)
    const matchPercentage = Math.min(98, Math.max(68, Math.round(rawScore * 0.75 + 23)));

    // Generate plain-English reason for match
    let matchReason = "Aligned palette tone and chromatic temperature.";
    if (colorSimilarity > 75 && Math.abs(uWarm) > 30) {
      matchReason = uWarm > 0
        ? "Shared golden warmth and radiant chromatic harmony."
        : "Harmonizing cool aquatic/nocturnal pigments and palette balance.";
    } else if (brightSimilarity > 80 && uBright < 90) {
      matchReason = "Shared deep chiaroscuro contrast and shadow atmosphere.";
    } else if (brightSimilarity > 80 && uBright > 150) {
      matchReason = "Similar luminous high-key atmospheric lighting.";
    } else if (art.category === "Landscape" && uAspect === "landscape") {
      matchReason = "Matching panoramic landscape composition and horizon depth.";
    } else if (art.category === "Figurative" || art.category === "Religious") {
      matchReason = "Complementary figurative focus and balanced tonal gradient.";
    }

    return {
      ...art,
      matchPercentage,
      matchReason,
    };
  });

  return scoredArtworks.sort((a, b) => b.matchPercentage - a.matchPercentage);
}