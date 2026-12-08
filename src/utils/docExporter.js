export function exportArtworkToDoc(artwork) {
  const htmlContent = `
    <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
    <head><title>${artwork.title}</title>
    <style>
      body { font-family: 'Times New Roman', serif; margin: 40px; color: #0f172a; }
      h1 { color: #0284c7; font-size: 26pt; margin-bottom: 2px; }
      .meta { color: #475569; font-size: 11pt; margin-bottom: 24px; font-style: italic; }
      .section { font-size: 13pt; font-weight: bold; color: #b45309; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; margin-top: 18px; }
      p { font-size: 11pt; line-height: 1.6; }
      table { width: 100%; border-collapse: collapse; margin-top: 10px; }
      td { padding: 6px; border: 1px solid #e2e8f0; font-size: 10pt; }
    </style>
    </head>
    <body>
      <h1>${artwork.title}</h1>
      <div class="meta">Artist: ${artwork.artist} | Date: ${artwork.year} | Collection ID: ${artwork.id}</div>
      
      <div class="section">Artwork Specifications</div>
      <table>
        <tr><td><strong>Category</strong></td><td>${artwork.category}</td></tr>
        <tr><td><strong>Color Medium</strong></td><td>${artwork.colorMedium}</td></tr>
        <tr><td><strong>Surface Material</strong></td><td>${artwork.surfaceMaterial}</td></tr>
        <tr><td><strong>Art Movement / Style</strong></td><td>${artwork.style}</td></tr>
      </table>

      <div class="section">Artwork Description</div>
      <p>${artwork.description}</p>

      <div class="section">AI Analytical Interpretation</div>
      <p>${artwork.aiSummary}</p>

      <div class="section">Artist Context & Historical Significance</div>
      <p>${artwork.artistDetails}</p>

      <div class="section">Semantic Descriptors</div>
      <p>${(artwork.aiTags || []).join(', ')}</p>

      <br/><br/>
      <p style="font-size: 9pt; color: #94a3b8;">Exported from ArtMind AI Portal. Verified Authentic Collection Data.</p>
    </body>
    </html>
  `;

  const blob = new Blob(['\ufeff', htmlContent], { type: 'application/msword' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${artwork.title.replace(/[^a-zA-Z0-9]/g, '_')}_ArtMind_Report.doc`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}