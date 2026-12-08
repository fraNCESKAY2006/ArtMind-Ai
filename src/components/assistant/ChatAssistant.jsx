// src/components/assistant/ChatAssistant.jsx

import React, { useState, useRef, useEffect } from 'react';
import { Bot, X, Send, ArrowUpRight, RefreshCw } from 'lucide-react';
import { useGallery } from '../../context/GalleryContext.jsx';
import { searchAllMuseums, RELIABLE_FALLBACK_IMG } from '../../services/museumApi.js';

export default function ChatAssistant({ isOpen, onClose }) {
  const { artworks, inspectArtwork, addArtworks } = useGallery();
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "Greetings! I am the ArtMind AI Curator. Ask me about art techniques (like chiaroscuro or sfumato), or ask to find specific motifs and artists (e.g. 'paintings of flowers', 'artwork with a goat head', or 'works by Rembrandt')."
    }
  ]);
  const [inputVal, setInputVal] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!inputVal.trim() || loading) return;

    const query = inputVal.trim();
    setInputVal("");
    setMessages(prev => [...prev, { sender: "user", text: query }]);
    setLoading(true);

    const q = query.toLowerCase();
    const isSearchIntent = q.includes("show") || q.includes("find") || q.includes("paintings") || 
                           q.includes("artworks") || q.includes("goat") || q.includes("rembrandt") || 
                           q.includes("monet") || q.includes("oil") || q.includes("watercolor");

    let replyText = "";
    let fetchedCards = [];

    if (isSearchIntent) {
      // Query both Art Institute of Chicago and The Met APIs
      const results = await searchAllMuseums(query);
      if (results.length > 0) {
        replyText = `Retrieved ${results.length} authentic public museum records matching "${query}" from AIC & The Met:`;
        fetchedCards = results.slice(0, 3);
        addArtworks(results);
      } else {
        replyText = `Filtering local collections for "${query}":`;
        fetchedCards = artworks.slice(0, 2);
      }
    } else if (q.includes("chiaroscuro") || q.includes("sfumato")) {
      replyText = "Chiaroscuro creates volume through stark contrasts of light and dark (mastered by Caravaggio & Rembrandt). Sfumato softens transitions with imperceptible glazes without sharp outlines (exemplified by Leonardo da Vinci).";
    } else if (q.includes("impressionism")) {
      replyText = "Impressionism captures fleeting atmospheric light using vibrant, unblended brushwork and outdoor open compositions (pioneered by Monet, Renoir, and Degas).";
    } else {
      replyText = "ArtMind indexes Abstract, Landscape, Flower, Nature, Figurative, and Religious genres. Would you like me to find specific paintings, mediums, or artists for you?";
    }

    setMessages(prev => [...prev, { sender: "bot", text: replyText, cards: fetchedCards }]);
    setLoading(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 w-full sm:w-96 max-h-[580px] h-[85vh] bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
      {/* Header */}
      <div className="p-3.5 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-amber-500 to-indigo-600 flex items-center justify-center text-white">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-white">ArtMind AI Curator</h4>
            <span className="text-[10px] text-emerald-400 flex items-center gap-1 font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> AIC & Met Connected
            </span>
          </div>
        </div>
        <button onClick={onClose} className="text-slate-400 hover:text-white p-1">
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 p-3 overflow-y-auto space-y-3 text-xs">
        {messages.map((m, idx) => (
          <div key={idx} className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}>
            <div 
              className={`p-3 rounded-2xl max-w-[85%] leading-relaxed ${
                m.sender === 'user' 
                  ? 'bg-amber-500 text-slate-950 font-medium rounded-tr-none' 
                  : 'bg-slate-800/90 text-slate-200 border border-slate-700/60 rounded-tl-none'
              }`}
            >
              {m.text}
            </div>

            {/* Museum Artwork Cards in Chat */}
            {m.cards && m.cards.length > 0 && (
              <div className="mt-2 space-y-1.5 w-full">
                {m.cards.map(card => (
                  <div 
                    key={card.id}
                    onClick={() => inspectArtwork(card)}
                    className="flex items-center gap-2.5 p-2 rounded-xl bg-slate-950/80 border border-slate-800 hover:border-amber-400 cursor-pointer transition group"
                  >
                    <img 
                      src={card.imageUrl} 
                      alt={card.title} 
                      onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = RELIABLE_FALLBACK_IMG; }}
                      className="w-11 h-11 object-cover rounded-lg flex-shrink-0" 
                    />
                    <div className="overflow-hidden flex-1">
                      <p className="font-bold text-white truncate text-[11px] group-hover:text-amber-400 transition">
                        {card.title}
                      </p>
                      <p className="text-[10px] text-slate-400 truncate">{card.artist}</p>
                      <p className="text-[9px] text-amber-300/80 truncate font-mono">
                        {card.mediumFull || card.colorMedium}
                      </p>
                    </div>
                    <ArrowUpRight className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div className="flex items-center gap-2 text-xs text-slate-400 italic">
            <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-400" />
            <span>Consulting AIC & The Met archives...</span>
          </div>
        )}
        <div ref={scrollRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className="p-2.5 bg-slate-950 border-t border-slate-800 flex gap-2">
        <input 
          type="text" 
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          placeholder="Ask: 'Paintings with a goat head' or 'Rembrandt'..."
          className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
        />
        <button type="submit" className="p-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 transition">
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}