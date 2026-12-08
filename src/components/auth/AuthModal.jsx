import React, { useState } from 'react';
import { ShieldCheck, X } from 'lucide-react';
import { useGallery } from '../../context/GalleryContext.jsx';

export default function AuthModal({ isOpen, onClose }) {
  const { userProfile, setUserProfile } = useGallery();
  const [name, setName] = useState(userProfile.name);
  const [email, setEmail] = useState(userProfile.email);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setUserProfile({ ...userProfile, name, email });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-2xl">
        <div className="flex justify-between items-center">
          <h3 className="font-bold text-white text-base flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-amber-400" />
            Curator Profile & Demo Account
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div>
            <label className="text-slate-400 block mb-1">Curator Name</label>
            <input 
              type="text" 
              value={name} 
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-white focus:outline-none focus:border-amber-500" 
            />
          </div>

          <div>
            <label className="text-slate-400 block mb-1">Email Address</label>
            <input 
              type="email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-white focus:outline-none focus:border-amber-500" 
            />
          </div>

          <div className="pt-2 flex gap-2">
            <button 
              type="submit" 
              className="flex-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold py-2 rounded-lg transition"
            >
              Save Profile
            </button>
            <button 
              type="button" 
              onClick={onClose}
              className="px-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}