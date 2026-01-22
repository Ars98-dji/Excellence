
import React, { useState } from 'react';

const Contact: React.FC = () => {
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus('submitting');
    
    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());

    try {
      const response = await fetch('https://formspree.io/f/mbddpeaa', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(data)
      });

      if (response.ok) {
        setStatus('success');
      } else {
        setStatus('error');
      }
    } catch (error) {
      setStatus('error');
    }
  };

  return (
    <div className="pt-32 pb-20 animate-fade-in">
      <div className="max-w-[1200px] mx-auto px-6 space-y-24">
        <div className="text-center space-y-6">
          <h1 className="text-6xl md:text-8xl font-black italic tracking-tighter dark:text-white">Contact & Accès</h1>
          <p className="max-w-2xl mx-auto text-[#896168] text-lg font-light italic">Nous sommes à votre entière disposition pour toute demande particulière.</p>
        </div>

        {/* Map Placeholder */}
        <div className="aspect-[21/9] rounded-[3rem] overflow-hidden border border-black/5 dark:border-white/10 shadow-2xl relative group">
           <div className="absolute inset-0 grayscale transition-all group-hover:grayscale-0 duration-1000 bg-center bg-cover" style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&q=80&w=1200")' }}></div>
           <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors duration-1000"></div>
           <div className="absolute inset-0 flex items-center justify-center">
              <div className="bg-white/90 backdrop-blur-md p-6 rounded-3xl shadow-2xl flex flex-col items-center gap-2 transform -translate-y-4 group-hover:translate-y-0 transition-transform duration-700">
                <span className="material-symbols-outlined text-primary text-4xl animate-bounce" style={{ fontVariationSettings: "'FILL' 1" }}>location_on</span>
                <p className="text-xs font-black uppercase tracking-widest text-[#181112]">12 Avenue Montaigne, Paris</p>
              </div>
           </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20">
          {/* Info Section */}
          <div className="space-y-16">
            <h2 className="text-3xl font-black italic dark:text-white underline decoration-primary decoration-4 underline-offset-8">Nous Trouver</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              <div className="space-y-4">
                <span className="text-primary font-black uppercase tracking-[0.3em] text-[10px] flex items-center gap-2">
                  <span className="material-symbols-outlined text-sm">explore</span> Notre Adresse
                </span>
                <p className="text-xl font-bold dark:text-white">12 Avenue Montaigne<br/>75008 Paris, France</p>
              </div>
              
              <div className="space-y-4">
                <span className="text-primary font-black uppercase tracking-[0.3em] text-[10px] flex items-center gap-2">
                  <span className="material-symbols-outlined text-sm">schedule</span> Heures d'Ouverture
                </span>
                <p className="text-xl font-bold dark:text-white">Mardi au Samedi<br/>19:30 — 23:00</p>
              </div>

              <div className="space-y-4">
                <span className="text-primary font-black uppercase tracking-[0.3em] text-[10px] flex items-center gap-2">
                  <span className="material-symbols-outlined text-sm">call</span> Conciergerie
                </span>
                <p className="text-xl font-bold dark:text-white">+33 (0)1 45 67 89 00</p>
              </div>

              <div className="space-y-4">
                <span className="text-primary font-black uppercase tracking-[0.3em] text-[10px] flex items-center gap-2">
                  <span className="material-symbols-outlined text-sm">mail</span> Écrivez-nous
                </span>
                <p className="text-xl font-bold dark:text-white">contact@lexcellence.fr</p>
              </div>
            </div>

            <div className="p-10 rounded-[3rem] bg-primary text-white space-y-6 shadow-2xl shadow-primary/20">
              <h3 className="text-xl font-black italic">Service de Voiturier</h3>
              <p className="text-white/80 font-light leading-relaxed">
                Un service de voiturier gracieux est à votre disposition dès votre arrivée devant l'établissement pour une expérience sans contrainte.
              </p>
            </div>
          </div>

          {/* Form Section */}
          <div className="bg-white dark:bg-white/5 p-12 rounded-[3rem] shadow-xl border border-black/5 dark:border-white/5 space-y-10">
            <h2 className="text-3xl font-black italic dark:text-white">Formulaire de Contact</h2>
            
            {status === 'success' ? (
              <div className="py-20 text-center space-y-6 animate-fade-in">
                <div className="size-20 bg-green-100 rounded-full flex items-center justify-center mx-auto text-green-600">
                   <span className="material-symbols-outlined text-4xl">check</span>
                </div>
                <h3 className="text-2xl font-bold dark:text-white">Message Envoyé !</h3>
                <p className="text-[#896168] italic">Nous vous répondrons dans les plus brefs délais.</p>
                <button onClick={() => setStatus('idle')} className="text-primary font-black uppercase tracking-widest text-xs">Envoyer un autre message</button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-8">
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-primary">Nom</label>
                    <input name="name" required className="w-full h-14 bg-gray-50 dark:bg-black/20 rounded-2xl border-none focus:ring-2 focus:ring-primary/20 dark:text-white px-6" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-primary">Email</label>
                    <input name="email" type="email" required className="w-full h-14 bg-gray-50 dark:bg-black/20 rounded-2xl border-none focus:ring-2 focus:ring-primary/20 dark:text-white px-6" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-primary">Sujet</label>
                  <input name="subject" required className="w-full h-14 bg-gray-50 dark:bg-black/20 rounded-2xl border-none focus:ring-2 focus:ring-primary/20 dark:text-white px-6" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-primary">Message</label>
                  <textarea name="message" rows={5} required className="w-full bg-gray-50 dark:bg-black/20 rounded-2xl border-none focus:ring-2 focus:ring-primary/20 dark:text-white px-6 py-4 resize-none" />
                </div>
                
                {status === 'error' && <p className="text-red-500 text-xs font-bold">Erreur lors de l'envoi. Veuillez réessayer.</p>}

                <button 
                  type="submit" 
                  disabled={status === 'submitting'}
                  className="w-full h-16 bg-[#181112] dark:bg-primary text-white text-xs font-black uppercase tracking-widest rounded-2xl hover:brightness-125 transition-all flex items-center justify-center gap-3"
                >
                  {status === 'submitting' ? 'Envoi...' : 'Envoyer le Message'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
