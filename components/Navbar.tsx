
import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';

const Navbar: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Le Chef', path: '/' },
    { name: 'Menu', path: '/menu' },
    { name: 'Galerie', path: '/galerie' },
    { name: 'Contact', path: '/contact' },
  ];

  const isHome = location.pathname === '/';

  return (
    <header className={`fixed top-0 w-full z-50 transition-all duration-500 ${
      isScrolled ? 'bg-white/95 dark:bg-[#1a0c0e]/95 backdrop-blur-xl border-b border-black/5 dark:border-white/5 py-4' : 'bg-transparent py-7'
    }`}>
      <div className="max-w-[1400px] mx-auto px-8 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-4 group">
          <div className={`size-10 flex items-center justify-center rounded-xl transition-all duration-300 ${
            isScrolled ? 'bg-primary text-white rotate-0' : 'bg-white/10 text-white backdrop-blur-md group-hover:rotate-12'
          }`}>
            <span className="material-symbols-outlined font-light text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>restaurant</span>
          </div>
          <div className="flex flex-col">
            <h1 className={`text-xl font-black uppercase tracking-[-0.05em] leading-none ${!isScrolled && isHome ? 'text-white' : 'text-[#181112] dark:text-white'}`}>
              L'Excellence
            </h1>
            <span className={`text-[8px] font-bold uppercase tracking-[0.4em] ${!isScrolled && isHome ? 'text-white/50' : 'text-primary'}`}>Gastronomie</span>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-12">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`text-xs font-bold uppercase tracking-widest hover:text-primary transition-all relative group ${
                !isScrolled && isHome ? 'text-white/80' : 'text-[#181112]/70 dark:text-white/70'
              } ${location.pathname === link.path ? 'text-primary !opacity-100' : ''}`}
            >
              {link.name}
              <span className={`absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all group-hover:w-full ${location.pathname === link.path ? 'w-full' : ''}`}></span>
            </Link>
          ))}
          
          <div className="w-[1px] h-6 bg-current opacity-10 mx-4"></div>

          <Link
            to="/reserver"
            className="bg-primary text-white text-xs font-black uppercase tracking-widest px-8 py-3.5 rounded-full hover:shadow-2xl hover:shadow-primary/40 hover:-translate-y-0.5 active:translate-y-0 transition-all"
          >
            Réserver
          </Link>
          
          <button 
            onClick={() => document.documentElement.classList.toggle('dark')}
            className={`size-10 rounded-full flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/5 transition-all ${!isScrolled && isHome ? 'text-white' : 'text-[#181112] dark:text-white'}`}
          >
            <span className="material-symbols-outlined text-[20px]">dark_mode</span>
          </button>
        </nav>

        <div className="lg:hidden flex items-center gap-4">
           <Link to="/reserver" className="bg-primary text-white text-[10px] font-black uppercase tracking-widest px-5 py-2.5 rounded-full">Réserver</Link>
           <button onClick={() => document.documentElement.classList.toggle('dark')} className={!isScrolled && isHome ? 'text-white' : 'text-black dark:text-white'}>
             <span className="material-symbols-outlined">menu</span>
           </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
