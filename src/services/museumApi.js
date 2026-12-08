// src/services/museumApi.js

export const FALLBACK_ART_IMAGE = "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=1000&auto=format&fit=crop&q=80";
export const RELIABLE_FALLBACK_IMG = FALLBACK_ART_IMAGE;

/**
 * Sanitizes search queries and corrects minor typos
 */
export function sanitizeSearchQuery(rawQuery = "") {
  if (!rawQuery) return "";
  let q = rawQuery.toLowerCase()
    .replace(/paintaing/g, "painting")
    .replace(/watercoler|watercolur/g, "watercolor")
    .replace(/(show me|find me|paintings of|artworks with|artworks by|an artwork with|search for)/g, "")
    .trim();

  if (q.includes("goat head")) q = "goat";
  return q;
}

/**
 * Searches the live Cleveland Museum of Art (CMA) Open Access Collection.
 * Returns authentic paintings that are NOT part of the local website catalog.
 */
export async function searchMuseumArtworks(rawQuery = "oil painting") {
  const clean = sanitizeSearchQuery(rawQuery);
  const target = clean || "oil painting";

  console.log(`[CMA Museum API] Querying Cleveland Museum of Art for: "${target}"...`);

  // Direct open-access endpoint with CC0 & verified image filters
  const endpoint = `https://openaccess-api.clevelandart.org/api/artworks/?q=${encodeURIComponent(target)}&has_image=1&cc0=1&limit=24`;

  try {
    const response = await fetch(endpoint);
    if (!response.ok) {
      throw new Error(`CMA Museum API returned status ${response.status}`);
    }

    const json = await response.json();
    if (!json.data || json.data.length === 0) {
      console.warn(`[CMA Museum API] No public records found for: "${target}".`);
      return [];
    }

    // Filter and map only works with valid, unblocked web images
    const liveCMAWorks = json.data
      .filter((item) => item.images && item.images.web && item.images.web.url)
      .map((item) => {
        // Real artist from creators array
        let artistName = "Artist Unknown";
        if (item.creators && item.creators.length > 0) {
          artistName = item.creators[0].name || item.creators[0].description || "Historic Master";
        }

        const realDate = item.creation_date || "Historical";
        const realMedium = item.technique || "Oil on canvas";
        const realImageUrl = item.images.web.url;
        const officialMuseumUrl = item.url || `https://www.clevelandart.org/art/${item.accession_number}`;

        return {
          id: `cma-${item.id}`,
          museumId: item.id,
          accessionNumber: item.accession_number,
          title: item.title || "Untitled Museum Work",
          artist: artistName.trim(),
          artistDetails: item.culture ? `${item.culture.join(", ")} • Cleveland Museum of Art Collection` : "Cleveland Museum of Art Collection",
          year: realDate,
          category: inferCategoryFromText(`${item.department || ""} ${item.type || ""} ${item.title} ${target}`),
          style: item.department || "European Painting & Sculpture",
          surfaceMaterial: inferSurfaceMaterial(realMedium),
          colorMedium: inferColorMedium(realMedium),
          mediumFull: realMedium,
          source: "Cleveland Museum of Art",
          museumUrl: officialMuseumUrl,
          imageUrl: realImageUrl,
          dominantHex: "#242831",
          aiTags: [target, item.department, item.type].filter(Boolean),
          description: `Archival piece cataloged as "${item.title}". Medium: ${realMedium}. Department: ${item.department || "Fine Art"}.`,
          aiSummary: `Authentic archival work by ${artistName} (${realDate}), preserved in the Cleveland Museum of Art Open Access Collection.`
        };
      });

    console.log(`[CMA Museum API] Successfully fetched ${liveCMAWorks.length} live paintings from Cleveland Museum of Art.`);
    return liveCMAWorks;
  } catch (err) {
    console.error("[CMA Museum API] Network error:", err);
    return [];
  }
}

export const searchAllMuseums = searchMuseumArtworks;

function inferCategoryFromText(text = "") {
  const t = text.toLowerCase();
  if (t.includes("abstract") || t.includes("modern")) return "Abstract";
  if (t.includes("land") || t.includes("mountain") || t.includes("river") || t.includes("view")) return "Landscape";
  if (t.includes("flower") || t.includes("flora") || t.includes("botanical")) return "Flower";
  if (t.includes("nature") || t.includes("animal") || t.includes("sea") || t.includes("tree")) return "Nature";
  if (t.includes("portrait") || t.includes("figure") || t.includes("woman") || t.includes("man")) return "Figurative";
  if (t.includes("saint") || t.includes("christ") || t.includes("religious") || t.includes("madonna")) return "Religious";
  return "Figurative";
}

function inferSurfaceMaterial(medium = "") {
  const m = medium.toLowerCase();
  if (m.includes("wood") || m.includes("panel")) return "Wood Panel";
  if (m.includes("paper") || m.includes("etching") || m.includes("print")) return "Paper";
  if (m.includes("fresco") || m.includes("plaster")) return "Plaster";
  return "Canvas";
}

function inferColorMedium(medium = "") {
  const m = medium.toLowerCase();
  if (m.includes("watercolor") || m.includes("aquarelle")) return "Watercolor";
  if (m.includes("tempera")) return "Tempera";
  if (m.includes("ink") || m.includes("print")) return "Ink / Print";
  return "Oil";
}