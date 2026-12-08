export function extractDominantColorAndTraits(imgElement) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  canvas.width = 100;
  canvas.height = 100;

  ctx.drawImage(imgElement, 0, 0, 100, 100);
  const imgData = ctx.getImageData(0, 0, 100, 100).data;

  let rSum = 0, gSum = 0, bSum = 0;
  const count = imgData.length / 4;

  for (let i = 0; i < imgData.length; i += 4) {
    rSum += imgData[i];
    gSum += imgData[i + 1];
    bSum += imgData[i + 2];
  }

  const avgR = Math.round(rSum / count);
  const avgG = Math.round(gSum / count);
  const avgB = Math.round(bSum / count);
  const hex = `#${((1 << 24) + (avgR << 16) + (avgG << 8) + avgB).toString(16).slice(1)}`;
  const brightness = Math.round((avgR * 299 + avgG * 587 + avgB * 114) / 1000);

  let estimatedStyle = "Impressionism";
  let inferredCategory = "Landscape";

  if (brightness < 70) {
    estimatedStyle = "Baroque / Chiaroscuro";
    inferredCategory = "Religious";
  } else if (avgR > avgG && avgR > avgB && avgR > 130) {
    estimatedStyle = "Post-Impressionism / Expressionism";
    inferredCategory = "Flower";
  } else if (avgB > avgR && avgB > 115) {
    estimatedStyle = "Romanticism / Sublime";
    inferredCategory = "Nature";
  } else if (Math.abs(avgR - avgG) < 20 && Math.abs(avgG - avgB) < 20) {
    estimatedStyle = "Geometric Modernism";
    inferredCategory = "Abstract";
  }

  return { dominantHex: hex, brightness, estimatedStyle, inferredCategory };
}