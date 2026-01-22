
import React from 'react';
import { Link } from 'react-router-dom';

const Home: React.FC = () => {
  return (
    <div className="animate-fade-in">
      {/* Hero Section */}
      <section className="relative h-screen w-full flex items-center justify-center overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center transition-transform duration-1000 scale-105"
          style={{ 
            backgroundImage: 'linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.6)), url("https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&q=80&w=1600")'
          }}
        />
        <div className="relative z-10 max-w-[1000px] text-center px-6 space-y-8">
          <div className="space-y-4 animate-slide-up">
            <h1 className="text-white text-5xl md:text-8xl font-light leading-tight tracking-tight">
              Réservez votre table <br/><span className="font-black italic">en toute simplicité</span>
            </h1>
            <p className="text-white/80 text-lg md:text-2xl font-light max-w-2xl mx-auto">
              Une expérience gastronomique d'exception au cœur de la haute cuisine française, où chaque détail est une œuvre d'art.
            </p>
          </div>
          <div className="flex flex-col md:flex-row items-center justify-center gap-4 animate-slide-up [animation-delay:0.2s]">
            <Link to="/reserver" className="bg-primary text-white text-base font-bold uppercase tracking-widest px-10 py-5 rounded-lg hover:scale-105 transition-all shadow-2xl shadow-primary/40">
              Réserver une table
            </Link>
            <Link to="/menu" className="bg-white/10 backdrop-blur-md border border-white/20 text-white text-base font-bold uppercase tracking-widest px-10 py-5 rounded-lg hover:bg-white/20 transition-all">
              Voir la carte
            </Link>
          </div>
        </div>
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce">
          <span className="material-symbols-outlined text-white text-4xl font-light">keyboard_double_arrow_down</span>
        </div>
      </section>

      {/* Essence Section */}
      <section className="max-w-[1200px] mx-auto px-6 py-32 grid md:grid-cols-2 gap-20 items-center">
        <div className="space-y-10">
          <div className="space-y-4">
            <span className="text-primary font-bold uppercase tracking-[0.3em] text-xs">Notre Essence</span>
            <h2 className="text-4xl md:text-6xl font-light leading-tight dark:text-white">
              L'Art de la Table & <br/><span className="italic font-black text-primary">Maîtrise Culinaire</span>
            </h2>
            <div className="w-20 h-1.5 bg-primary"></div>
          </div>
          <p className="text-[#181112]/70 dark:text-white/70 text-lg leading-relaxed font-light">
            Découvrez la philosophie de notre Chef étoilé Julien Vasseur, où chaque ingrédient saisonnier est sublimé pour créer une harmonie sensorielle inoubliable. Nous croyons en l'excellence du produit brut et le respect infini des terroirs français.
          </p>
          <div className="grid grid-cols-2 gap-8">
            <div className="space-y-4">
               <div className="aspect-[4/5] rounded-2xl bg-center bg-cover shadow-2xl" style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1577219491135-ce391730fbaf?auto=format&fit=crop&q=80&w=400")' }}></div>
               <p className="font-bold dark:text-white">Le Chef Julien Vasseur</p>
               <p className="text-xs uppercase tracking-widest text-[#896168]">Maître de l'émotion</p>
            </div>
            <div className="space-y-4 pt-10">
               <div className="aspect-[4/5] rounded-2xl bg-center bg-cover shadow-2xl" style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&q=80&w=400")' }}></div>
               <p className="font-bold dark:text-white">Notre Philosophie</p>
               <p className="text-xs uppercase tracking-widest text-[#896168]">Respect du cycle naturel</p>
            </div>
          </div>
        </div>
        <div className="relative">
          <div className="aspect-[3/4] rounded-[2.5rem] bg-center bg-cover shadow-2xl" style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&q=80&w=800")' }}></div>
          <div className="absolute -bottom-10 -left-10 bg-white dark:bg-[#2d161a] p-10 rounded-3xl shadow-2xl border border-primary/10">
            <p className="text-6xl font-black text-primary italic leading-none mb-2">3</p>
            <p className="text-xs font-black uppercase tracking-widest dark:text-white">Étoiles Michelin</p>
          </div>
        </div>
      </section>

      {/* Specialties Preview */}
      <section className="bg-white dark:bg-[#1a0c0e] py-32">
        <div className="max-w-[1200px] mx-auto px-6">
           <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
             <div className="space-y-3">
               <span className="text-primary font-bold uppercase tracking-[0.3em] text-xs">Le Menu</span>
               <h2 className="text-4xl md:text-5xl font-light dark:text-white">Nos Spécialités <span className="font-black italic">Signature</span></h2>
             </div>
             <Link to="/menu" className="text-primary font-bold uppercase tracking-widest text-xs flex items-center gap-2 group">
               Voir toute la carte <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform">arrow_forward</span>
             </Link>
           </div>
           <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
             {[
               { name: 'Homard Bleu', price: '85€', img: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&q=80&w=600' },
               { name: 'Filet de Bœuf Rossini', price: '54€', img: 'https://images.unsplash.com/photo-1558030006-450675393462?auto=format&fit=crop&q=80&w=600' },
               { name: 'Soufflé Grand Marnier', price: '32€', img: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&q=80&w=600' }
             ].map((dish, i) => (
               <div key={i} className="group cursor-pointer">
                 <div className="aspect-[4/5] overflow-hidden rounded-2xl shadow-xl mb-6">
                   <div className="w-full h-full bg-center bg-cover transition-transform duration-700 group-hover:scale-110" style={{ backgroundImage: `url(${dish.img})` }}></div>
                 </div>
                 <h3 className="text-xl font-bold dark:text-white mb-2">{dish.name}</h3>
                 <p className="text-primary font-black text-lg">{dish.price}</p>
               </div>
             ))}
           </div>
        </div>
      </section>

      {/* Practical Info */}
      <section className="max-w-[1200px] mx-auto px-6 py-32 grid md:grid-cols-2 gap-20">
         <div className="space-y-12">
            <h2 className="text-3xl font-light uppercase tracking-[0.2em] dark:text-white">Informations <span className="font-black italic">Pratiques</span></h2>
            <div className="space-y-8">
              <div className="flex gap-6 items-start">
                <span className="material-symbols-outlined text-primary p-3 bg-primary/10 rounded-xl">location_on</span>
                <div>
                  <p className="font-bold dark:text-white text-lg">Adresse</p>
                  <p className="text-[#181112]/60 dark:text-white/60 font-light">12 Avenue Montaigne, 75008 Paris, France</p>
                </div>
              </div>
              <div className="flex gap-6 items-start">
                <span className="material-symbols-outlined text-primary p-3 bg-primary/10 rounded-xl">call</span>
                <div>
                  <p className="font-bold dark:text-white text-lg">Réservations</p>
                  <p className="text-[#181112]/60 dark:text-white/60 font-light">+33 (0)1 45 67 89 00</p>
                </div>
              </div>
              <div className="flex gap-6 items-start">
                <span className="material-symbols-outlined text-primary p-3 bg-primary/10 rounded-xl">mail</span>
                <div>
                  <p className="font-bold dark:text-white text-lg">Contact</p>
                  <p className="text-[#181112]/60 dark:text-white/60 font-light">contact@lexcellence-restaurant.fr</p>
                </div>
              </div>
            </div>
         </div>
         <div className="bg-primary/5 dark:bg-white/5 p-12 rounded-[2.5rem] border border-primary/10 space-y-10">
           <h3 className="text-xl font-black uppercase tracking-[0.3em] text-center dark:text-white">Horaires d'ouverture</h3>
           <ul className="space-y-5">
             {[
               { day: 'Lundi', time: 'Fermé', highlight: true },
               { day: 'Mardi - Vendredi', time: '12:00 - 14:30 | 19:30 - 22:30' },
               { day: 'Samedi', time: '19:30 - 23:00' },
               { day: 'Dimanche', time: '12:00 - 15:00' }
             ].map((h, i) => (
               <li key={i} className="flex justify-between border-b border-black/5 dark:border-white/5 pb-3">
                 <span className="font-bold dark:text-white">{h.day}</span>
                 <span className={h.highlight ? 'text-primary font-black' : 'text-[#181112]/60 dark:text-white/60'}>{h.time}</span>
               </li>
             ))}
           </ul>
           <p className="text-[10px] text-center italic text-[#896168] uppercase tracking-widest">
             Tenue correcte exigée. Réservation conseillée 15 jours à l'avance.
           </p>
         </div>
      </section>

      {/* Quote */}
      <section className="py-40 bg-primary/5 dark:bg-white/5">
        <div className="max-w-[900px] mx-auto px-6 text-center space-y-10">
          <span className="material-symbols-outlined text-primary text-6xl">format_quote</span>
          <p className="text-3xl md:text-5xl font-light italic leading-tight dark:text-white">
            "Une expérience sensorielle inoubliable. Le Chef Julien Vasseur réussit le tour de force d'allier tradition séculaire et audace contemporaine."
          </p>
          <div className="space-y-2">
            <p className="font-black tracking-[0.3em] uppercase dark:text-white">Le Guide Rouge</p>
            <p className="text-primary font-black text-sm tracking-tighter">★★★ MICHELIN</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
