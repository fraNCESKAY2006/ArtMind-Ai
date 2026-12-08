export function parseNaturalLanguageQuery(text = "") {
  const q = text.toLowerCase();
  const filters = {
    category: null,
    medium: null,
    material: null
  };

  if (q.includes("abstract")) filters.category = "Abstract";
  else if (q.includes("landscape")) filters.category = "Landscape";
  else if (q.includes("flower") || q.includes("flora")) filters.category = "Flower";
  else if (q.includes("nature") || q.includes("animal")) filters.category = "Nature";
  else if (q.includes("figurative") || q.includes("portrait")) filters.category = "Figurative";
  else if (q.includes("religious") || q.includes("sacred")) filters.category = "Religious";

  if (q.includes("watercolor")) filters.medium = "Watercolor";
  else if (q.includes("oil")) filters.medium = "Oil";
  else if (q.includes("tempera")) filters.medium = "Tempera";
  else if (q.includes("ink") || q.includes("print")) filters.medium = "Woodblock Print / Ink";
  else if (q.includes("acrylic")) filters.medium = "Acrylic";

  if (q.includes("canvas")) filters.material = "Canvas";
  else if (q.includes("paper")) filters.material = "Paper";
  else if (q.includes("wood") || q.includes("panel")) filters.material = "Wood Panel";
  else if (q.includes("plaster") || q.includes("fresco")) filters.material = "Plaster / Fresco";

  return filters;
}