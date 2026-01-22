
import React from 'react';
import { Link } from 'react-router-dom';

const Footer: React.FC = () => {
  return (
    <footer className="bg-[#181112] text-white pt-24 pb-12 px-8 border-t border-white/5">
      <div className="max-w-[1400px] mx-auto grid grid-cols-1 md:grid-cols-4 gap-16">
        <div className="col-span-1 md:col-span-2 space-y-8">
          <Link to="/" className="flex items-center gap-4 group inline-flex">
            <div className="size-10 bg-primary flex items-center justify-center rounded-xl text-white">
              <span className="material-symbols-outlined font-light text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>restaurant</span>
            </div>
            <div className="flex flex-col">
              <h2 className="text-2xl font-black uppercase tracking-[-0.05em] leading-none">
                L'Excellence
              </h2>
              <span className="text-[9px] font-bold uppercase tracking-[0.4em] text-primary">Gastronomie</span>
            </div>
          </Link>
          
          <p className="text-white/40 max-w-sm font-light text-base leading-relaxed">
            Une expérience culinaire hors du commun au cœur de Paris. L'Excellence célèbre l'art de vivre français à travers des créations audacieuses et des produits d'exception.
          </p>
          
          <div className="flex gap-4">
            {['public', 'photo_camera', 'mail'].map(icon => (
              <a key={icon} href="#" className="size-12 rounded-2xl border border-white/10 flex items-center justify-center hover:bg-white hover:text-[#181112] transition-all duration-300">
                <span className="material-symbols-outlined text-xl">{icon}</span>
              </a>
            ))}
          </div>
        </div>

        <div className="space-y-8">
          <h4 className="text-primary text-[10px] font-black uppercase tracking-[0.4em]">Le Restaurant</h4>
          <nav className="flex flex-col gap-4">
            <Link to="/" className="text-white/50 hover:text-white text-sm transition-colors font-medium">L'Histoire du Chef</Link>
            <Link to="/menu" className="text-white/50 hover:text-white text-sm transition-colors font-medium">La Carte Signature</Link>
            <Link to="/galerie" className="text-white/50 hover:text-white text-sm transition-colors font-medium">Galerie Immersion</Link>
            <Link to="/reserver" className="text-white/50 hover:text-white text-sm transition-colors font-medium">Réservations Privées</Link>
          </nav>
        </div>

        <div className="space-y-8">
          <h4 className="text-primary text-[10px] font-black uppercase tracking-[0.4em]">Venir nous voir</h4>
          <div className="text-white/50 text-sm space-y-4 font-light leading-relaxed">
            <p>12 Avenue Montaigne<br/>75008 Paris, France</p>
            <p className="font-bold text-white">+33 (0)1 45 67 89 00</p>
            <p>contact@lexcellence.fr</p>
          </div>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto mt-24 pt-10 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6 text-[10px] uppercase tracking-[0.3em] text-white/20">
        <p>© 2024 L'Excellence Gastronomie. Designé avec passion.</p>
        <div className="flex gap-10">
          <a href="#" className="hover:text-white transition-colors">Mentions Légales</a>
          <a href="#" className="hover:text-white transition-colors">Confidentialité</a>
          <a href="#" className="hover:text-white transition-colors">Recrutement</a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
