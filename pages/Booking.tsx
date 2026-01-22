
import React, { useState } from 'react';
import { BookingData } from '../types';

const Booking: React.FC = () => {
  const [formData, setFormData] = useState<BookingData>({
    guests: '2',
    date: '',
    time: '20:00',
    name: '',
    phone: '',
    email: '',
    requests: ''
  });

  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('submitting');

    try {
      const response = await fetch('https://formspree.io/f/mbddpeaa', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          ...formData,
          _subject: `Nouvelle Réservation - ${formData.name}`,
        })
      });

      if (response.ok) {
        setStatus('success');
      } else {
        setStatus('error');
      }
    } catch (error) {
      console.error("Submission error:", error);
      setStatus('error');
    }
  };

  if (status === 'success') {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20 px-6 animate-fade-in">
        <div className="bg-white dark:bg-[#2d161a] p-16 rounded-[3rem] shadow-2xl text-center max-w-xl border border-primary/10 space-y-8">
           <div className="inline-flex items-center justify-center size-20 rounded-full bg-green-100 dark:bg-green-900/30 text-green-600 mb-4">
             <span className="material-symbols-outlined text-5xl">check_circle</span>
           </div>
           <h2 className="text-4xl font-black dark:text-white">Réservation Confirmée !</h2>
           <p className="text-lg text-[#181112]/60 dark:text-white/60 font-light leading-relaxed">
             Merci <span className="text-primary font-bold">{formData.name}</span>. Votre demande pour <span className="text-primary font-bold">{formData.guests} personnes</span> le <span className="text-primary font-bold">{formData.date}</span> a bien été transmise à notre maître d'hôtel.
           </p>
           <button onClick={() => setStatus('idle')} className="bg-primary text-white px-8 py-4 rounded-xl font-bold uppercase tracking-widest text-xs hover:scale-105 transition-transform">
             Nouvelle réservation
           </button>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-20 animate-fade-in">
      <div className="max-w-[1100px] mx-auto px-6">
        <div className="flex flex-col gap-4 mb-16 text-center">
          <h1 className="text-5xl md:text-7xl font-black italic tracking-tighter dark:text-white">Réserver une Table</h1>
          <p className="text-[#896168] text-lg font-light italic">L'excellence culinaire commence par un accueil sur mesure.</p>
        </div>

        {status === 'error' && (
          <div className="mb-8 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 text-sm font-medium rounded-r-xl">
            Une erreur est survenue lors de l'envoi. Veuillez réessayer ou nous contacter par téléphone.
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Left Column: Selection */}
          <div className="lg:col-span-7 space-y-10">
            {/* Step 1: Guests */}
            <section className="bg-white dark:bg-[#2d161a] p-10 rounded-[2.5rem] shadow-sm border border-black/5 dark:border-white/5 space-y-8">
              <div className="flex items-center gap-4">
                <span className="flex items-center justify-center size-10 rounded-full bg-primary text-white font-bold shadow-lg shadow-primary/20">1</span>
                <h2 className="text-2xl font-bold dark:text-white">Nombre de convives</h2>
              </div>
              <div className="grid grid-cols-4 gap-2 bg-gray-50 dark:bg-black/20 p-1.5 rounded-2xl">
                {['2', '4', '6', '8+'].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setFormData({...formData, guests: val})}
                    className={`py-4 rounded-xl text-sm font-bold transition-all ${
                      formData.guests === val 
                        ? 'bg-white dark:bg-primary shadow-xl text-[#181112] dark:text-white' 
                        : 'text-[#896168] hover:bg-black/5 dark:hover:bg-white/5'
                    }`}
                  >
                    {val} Pers.
                  </button>
                ))}
              </div>
            </section>

            {/* Step 2: Date */}
            <section className="bg-white dark:bg-[#2d161a] p-10 rounded-[2.5rem] shadow-sm border border-black/5 dark:border-white/5 space-y-8">
              <div className="flex items-center gap-4">
                <span className="flex items-center justify-center size-10 rounded-full bg-primary text-white font-bold shadow-lg shadow-primary/20">2</span>
                <h2 className="text-2xl font-bold dark:text-white">Choisir une date</h2>
              </div>
              <input 
                type="date" 
                required
                value={formData.date}
                onChange={(e) => setFormData({...formData, date: e.target.value})}
                className="w-full h-16 rounded-2xl border-none bg-gray-50 dark:bg-black/20 px-6 text-lg focus:ring-2 focus:ring-primary/20 dark:text-white"
              />
            </section>

            {/* Step 3: Time */}
            <section className="bg-white dark:bg-[#2d161a] p-10 rounded-[2.5rem] shadow-sm border border-black/5 dark:border-white/5 space-y-8">
              <div className="flex items-center gap-4">
                <span className="flex items-center justify-center size-10 rounded-full bg-primary text-white font-bold shadow-lg shadow-primary/20">3</span>
                <h2 className="text-2xl font-bold dark:text-white">Heure de service</h2>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {['12:30', '13:00', '19:30', '20:00', '20:30', '21:00'].map((time) => (
                  <button
                    key={time}
                    type="button"
                    onClick={() => setFormData({...formData, time})}
                    className={`py-4 rounded-xl text-sm font-bold border transition-all ${
                      formData.time === time 
                        ? 'bg-primary border-primary text-white shadow-xl' 
                        : 'border-black/5 dark:border-white/5 dark:text-white hover:border-primary/40'
                    }`}
                  >
                    {time}
                  </button>
                ))}
              </div>
            </section>
          </div>

          {/* Right Column: Personal Info & Summary */}
          <div className="lg:col-span-5">
            <div className="bg-white dark:bg-[#2d161a] p-10 rounded-[2.5rem] shadow-2xl border border-primary/10 sticky top-32 space-y-10">
              <div className="flex items-center gap-4">
                <span className="flex items-center justify-center size-10 rounded-full bg-primary text-white font-bold shadow-lg shadow-primary/20">4</span>
                <h2 className="text-2xl font-bold dark:text-white">Vos Coordonnées</h2>
              </div>
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-[#896168]">Nom Complet</label>
                  <input 
                    required
                    name="name"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder="Jean Dupont"
                    className="w-full h-14 bg-gray-50 dark:bg-black/20 rounded-xl border-none focus:ring-2 focus:ring-primary/20 dark:text-white px-6"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-[#896168]">Téléphone</label>
                    <input 
                      required
                      name="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      placeholder="+33..."
                      className="w-full h-14 bg-gray-50 dark:bg-black/20 rounded-xl border-none focus:ring-2 focus:ring-primary/20 dark:text-white px-6"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-[#896168]">E-mail</label>
                    <input 
                      required
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      placeholder="jean@gmail.com"
                      className="w-full h-14 bg-gray-50 dark:bg-black/20 rounded-xl border-none focus:ring-2 focus:ring-primary/20 dark:text-white px-6"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-[#896168]">Demandes Spéciales</label>
                  <textarea 
                    name="requests"
                    rows={3}
                    value={formData.requests}
                    onChange={(e) => setFormData({...formData, requests: e.target.value})}
                    placeholder="Allergies, anniversaire, table en terrasse..."
                    className="w-full bg-gray-50 dark:bg-black/20 rounded-xl border-none focus:ring-2 focus:ring-primary/20 dark:text-white px-6 py-4 resize-none"
                  />
                </div>

                <div className="p-6 rounded-2xl bg-primary/5 border-l-4 border-gold-accent space-y-4">
                  <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gold-accent">Votre Sélection</h3>
                  <div className="space-y-2 text-sm font-bold dark:text-white">
                    <div className="flex justify-between opacity-60 font-medium"><span>Table :</span> <span>{formData.guests} Pers.</span></div>
                    <div className="flex justify-between opacity-60 font-medium"><span>Date :</span> <span>{formData.date || 'Non définie'}</span></div>
                    <div className="flex justify-between opacity-60 font-medium"><span>Heure :</span> <span>{formData.time}</span></div>
                  </div>
                </div>

                <button 
                  type="submit" 
                  disabled={status === 'submitting'}
                  className="w-full h-16 bg-primary text-white text-lg font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-primary/30 hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-3"
                >
                  {status === 'submitting' ? (
                    <>
                      <div className="size-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      <span>Envoi en cours...</span>
                    </>
                  ) : (
                    'Confirmer la réservation'
                  )}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Booking;
