
import React, { useState } from 'react';
import { GALLERY_ITEMS } from '../constants';

const Gallery: React.FC = () => {
  const [filter, setFilter] = useState('all');

  const filteredItems = filter === 'all' 
    ? GALLERY_ITEMS 
    : GALLERY_ITEMS.filter(item => item.category === filter);

  return (
    <div className="pt-32 pb-20 animate-fade-in">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-10">
          <div className="space-y-4">
            <span className="text-primary font-bold uppercase tracking-[0.3em] text-xs">Immersion</span>
            <h1 className="text-6xl font-black italic tracking-tighter dark:text-white">Galerie</h1>
            <p className="text-[#896168] text-lg font-light max-w-xl">Une immersion visuelle au cœur de notre passion gastronomique, entre design épuré et créations culinaires d'exception.</p>
          </div>
          
          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
            {[
              { id: 'all', name: 'Tout' },
              { id: 'interior', name: 'L\'Intérieur' },
              { id: 'dishes', name: 'Les Plats' },
              { id: 'ambiance', name: 'L\'Ambiance' },
              { id: 'wine', name: 'Vins & Caves' }
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setFilter(cat.id)}
                className={`h-12 px-8 rounded-full text-sm font-bold transition-all shrink-0 ${
                  filter === cat.id ? 'bg-primary text-white shadow-xl' : 'bg-white dark:bg-white/5 dark:text-white border border-black/5 dark:border-white/5 hover:border-primary'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        <div className="masonry-grid">
          {filteredItems.map((item) => (
            <div 
              key={item.id} 
              className={`group relative overflow-hidden rounded-3xl bg-gray-200 dark:bg-white/5 shadow-2xl cursor-zoom-in ${
                item.size === 'tall' ? 'masonry-item-tall' : item.size === 'wide' ? 'masonry-item-wide' : ''
              }`}
            >
              <div 
                className="absolute inset-0 bg-center bg-cover transition-transform duration-1000 group-hover:scale-110"
                style={{ backgroundImage: `url(${item.url})` }}
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-8">
                 <p className="text-white text-2xl font-black italic">{item.title}</p>
                 <p className="text-white/60 text-xs uppercase tracking-widest font-bold">{item.category}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Gallery;
