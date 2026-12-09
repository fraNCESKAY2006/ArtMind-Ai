// src/components/assistant/ChatAssistant.jsx

import React, { useState, useRef, useEffect } from 'react';
import { Bot, X, Send, ArrowUpRight, RefreshCw } from 'lucide-react';
import { useGallery } from '../../context/GalleryContext.jsx';
import { searchAllMuseums, RELIABLE_FALLBACK_IMG } from '../../services/museumApi.js';

const SEARCH_STOP_WORDS = new Set([
  "a", "an", "and", "am", "are", "art", "artwork", "at", "by", "can", "find",
  "for", "from", "help", "i", "im", "in", "is", "it", "looking", "me", "of",
  "on", "or", "painting", "paintings", "particular", "please", "search", "show",
  "some", "specific", "tell", "the", "to", "work", "works", "would", "you"
]);

const HUMAN_TERMS = [
  "human", "humans", "person", "people", "man", "men", "woman", "women",
  "figure", "figures", "portrait", "portraits", "wanderer", "mountaineer",
  "traveler", "traveller", "gypsy", "heroine", "civilian", "soldier", "farmer",
  "sister", "sisters", "couple", "family", "child", "children", "girl", "boy",
  "king", "queen", "father", "mother", "son", "daughter", "guards", "militia",
  "visitor", "visitors", "sleeping"
];

const NATURE_TERMS = [
  "nature", "natural", "earth", "landscape", "outdoors", "outdoor", "wilderness",
  "mountain", "mountains", "river", "sea", "water", "forest", "park", "garden",
  "field", "meadow", "sky", "valley", "flower", "flowers", "ocean", "wave",
  "desert", "shore", "coast", "tree", "cypress", "sunrise", "moonlight",
  "countryside", "rural"
];

function normalizeCuratorText(text = "") {
  return text.toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function getCuratorSearchTerms(text) {
  return normalizeCuratorText(text)
    .split(" ")
    .filter((term) => term.length > 2 && !SEARCH_STOP_WORDS.has(term));
}

function getArtworkWords(artwork) {
  const text = [
    artwork.title,
    artwork.artist,
    artwork.category,
    artwork.style,
    artwork.mediumFull,
    artwork.colorMedium,
    artwork.description,
    artwork.aiSummary,
    ...(artwork.aiTags || [])
  ].filter(Boolean).join(" ");

  return new Set(normalizeCuratorText(text).split(" "));
}

function findLocalMatches(query, artworks) {
  const normalizedQuery = normalizeCuratorText(query);
  const asksForPeopleInNature =
    /\b(human|humans|person|people|man|men|woman|women|figure|figures|portrait|portraits)\b/.test(normalizedQuery) &&
    /\b(nature|natural|earth|landscape|outdoors|outdoor|environment|world)\b/.test(normalizedQuery);

  if (asksForPeopleInNature) {
    const matches = artworks
      .map((artwork) => {
        const words = getArtworkWords(artwork);
        const peopleMatches = HUMAN_TERMS.filter((term) => words.has(term)).length;
        const natureMatches = NATURE_TERMS.filter((term) => words.has(term)).length;
        return {
          artwork,
          score: peopleMatches + natureMatches + (["Nature", "Landscape"].includes(artwork.category) ? 1 : 0),
          isMatch: peopleMatches > 0 && natureMatches > 0
        };
      })
      .filter((match) => match.isMatch)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((match) => match.artwork);

    if (matches.length) return matches;
  }

  const terms = getCuratorSearchTerms(query);
  if (!terms.length) return [];

  return artworks
    .map((artwork) => {
      const words = getArtworkWords(artwork);
      const titleWords = new Set(normalizeCuratorText(artwork.title).split(" "));
      const artistWords = new Set(normalizeCuratorText(artwork.artist).split(" "));
      const tagWords = new Set((artwork.aiTags || []).flatMap((tag) => normalizeCuratorText(tag).split(" ")));
      const score = terms.reduce((total, term) => {
        if (titleWords.has(term) || artistWords.has(term)) return total + 5;
        if (tagWords.has(term)) return total + 3;
        return total + (words.has(term) ? 1 : 0);
      }, 0);

      return { artwork, score };
    })
    .filter((match) => match.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((match) => match.artwork);
}

function isVagueArtworkRequest(query) {
  const normalized = normalizeCuratorText(query);
  const asksForSpecificWork =
    /\b(specific|particular)\b/.test(normalized) &&
    /\b(art|artwork|work|painting|piece)\b/.test(normalized);

  return asksForSpecificWork && getCuratorSearchTerms(query).length === 0;
}

function getTechniqueAnswer(query) {
  const normalized = normalizeCuratorText(query);
  const asksForExplanation = /\b(what is|what are|what does|explain|define|meaning of|how does)\b/.test(normalized);
  if (!asksForExplanation) return "";

  if (normalized.includes("chiaroscuro")) {
    return "Chiaroscuro is the use of strong light and shadow to give a scene depth and drama. You can see it in works by artists such as Rembrandt and Caravaggio.";
  }
  if (normalized.includes("sfumato")) {
    return "Sfumato is a way of softly blending tones so edges seem to dissolve rather than look sharply outlined. Leonardo da Vinci used it to give faces a gentle, lifelike quality.";
  }
  if (normalized.includes("impressionism")) {
    return "Impressionism grew from artists’ interest in fleeting light and everyday moments. Monet and Renoir often used loose, visible brushstrokes to keep that sense of immediacy.";
  }

  return "";
}

export default function ChatAssistant({ isOpen, onClose }) {
  const { artworks, inspectArtwork, addArtworks } = useGallery();
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "Hi, I can help you find a work from a few clues—an artist, subject, color, mood, or time period. You can also ask me about a painting technique."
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

    let replyText = "";
    let fetchedCards = [];

    try {
      const normalizedQuery = normalizeCuratorText(query);
      const searchTerms = getCuratorSearchTerms(query);

      if (isVagueArtworkRequest(query)) {
        replyText = "Of course. What do you remember about it? A subject, artist, colors, time period, or even where you saw it can help me narrow things down.";
      } else if (/^(hi|hello|hey|good morning|good afternoon|good evening)$/.test(normalizedQuery)) {
        replyText = "Hello! Tell me what you remember about the artwork, and we’ll look for it together.";
      } else if (/\b(thanks|thank you)\b/.test(normalizedQuery)) {
        replyText = "You’re welcome. If another clue comes to mind, I’m happy to keep looking.";
      } else {
        replyText = getTechniqueAnswer(query);

        if (!replyText) {
          fetchedCards = findLocalMatches(query, artworks);
          if (fetchedCards.length) {
            const asksAboutPeopleInNature =
              /\b(human|humans|person|people|man|men|woman|women|figure|figures|portrait|portraits)\b/.test(normalizedQuery) &&
              /\b(nature|natural|earth|landscape|outdoors|outdoor|environment|world)\b/.test(normalizedQuery);
            replyText = asksAboutPeopleInNature
              ? "For people shown as part of the natural world, these works are a good place to start. Do any feel close to what you have in mind?"
              : "I found a few works that might fit. Do any of these look familiar, or should we try another clue?";
          } else if (searchTerms.length) {
            let museumResults = [];
            try {
              museumResults = await searchAllMuseums(query);
            } catch (error) {
              console.error("[ArtMind Curator] Museum search failed:", error);
              replyText = "I couldn’t reach the public museum records just now. You can still describe another clue and I’ll check the local collection.";
            }

            if (!replyText && museumResults.length) {
              replyText = "I didn’t find a close match in this gallery, but these works from the Cleveland Museum of Art’s open collection may be worth a look:";
              fetchedCards = museumResults.slice(0, 3);
              addArtworks(museumResults);
            } else if (!replyText) {
              replyText = "I didn’t find a close match just yet. Try adding an artist, subject, color, or approximate time period and I’ll narrow it down.";
            }
          } else {
            replyText = "Tell me one thing you remember—a person or place in the scene, a color, an artist, or roughly when it was made—and I’ll take another look.";
          }
        }
      }
    } finally {
      setLoading(false);
    }

    setMessages(prev => [...prev, { sender: "bot", text: replyText, cards: fetchedCards }]);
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
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Gallery & museum records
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
            <span>Looking for a good match...</span>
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
          placeholder="Try a subject, artist, color, or clue..."
          className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
        />
        <button type="submit" className="p-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 transition">
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}