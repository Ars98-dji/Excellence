
import React from 'react';
import { MENU_ITEMS } from '../constants';

const Menu: React.FC = () => {
  const categories = [
    { id: 'entrees', name: 'Entrées' },
    { id: 'plats', name: 'Plats' },
    { id: 'desserts', name: 'Desserts' },
    { id: 'vins', name: 'La Cave' }
  ];

  return (
    <div className="pt-32 pb-20 animate-fade-in">
      {/* Header */}
      <section className="max-w-[1200px] mx-auto px-6 mb-20 text-center">
        <h1 className="text-6xl md:text-8xl font-black italic tracking-tighter mb-8 dark:text-white">La Carte</h1>
        <p className="text-lg md:text-2xl font-light text-[#181112]/60 dark:text-white/60 max-w-2xl mx-auto">
          Une symphonie de saveurs saisonnières, orchestrée avec passion pour votre plaisir sensoriel.
        </p>
      </section>

      {/* Categories Content */}
      <div className="max-w-[1000px] mx-auto px-6 space-y-32">
        {categories.map((cat) => (
          <section key={cat.id} id={cat.id} className="space-y-12">
            <div className="flex items-center gap-8">
              <h2 className="text-4xl font-black dark:text-white shrink-0">{cat.name}</h2>
              <div className="h-[1px] flex-1 bg-black/5 dark:bg-white/10"></div>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {MENU_ITEMS.filter(item => item.category === cat.id).map((item) => (
                <div key={item.id} className="group p-8 bg-white dark:bg-white/5 rounded-[2rem] hover:shadow-2xl transition-all border border-transparent hover:border-primary/10">
                  <div className="flex flex-col md:flex-row justify-between gap-6">
                    <div className="space-y-2">
                      <div className="flex items-center gap-4">
                        <h3 className="text-xl font-bold dark:text-white group-hover:text-primary transition-colors">{item.name}</h3>
                        {item.isChefChoice && (
                          <span className="text-[10px] font-black uppercase tracking-widest bg-primary/10 text-primary px-3 py-1 rounded-full">Chef's Choice</span>
                        )}
                      </div>
                      <p className="text-[#181112]/60 dark:text-white/60 font-light leading-relaxed max-w-xl">{item.description}</p>
                    </div>
                    <p className="text-2xl font-black text-primary shrink-0">{item.price}€</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>

      {/* Decorative Divider */}
      <div className="max-w-[1200px] mx-auto px-6 my-32">
        <div className="h-[500px] rounded-[3rem] bg-center bg-cover shadow-2xl" style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&q=80&w=1200")' }}></div>
      </div>
    </div>
  );
};

export default Menu;
