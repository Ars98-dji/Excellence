
import { MenuItem, GalleryItem } from './types';

export const MENU_ITEMS: MenuItem[] = [
  {
    id: 'e1',
    name: 'Foie Gras de Canard',
    description: 'Poaché au vin épicé, compotée de figues, brioche toastée et fleur de sel.',
    price: 38,
    category: 'entrees',
    isChefChoice: true,
  },
  {
    id: 'e2',
    name: 'Carpaccio de Saint-Jacques',
    description: 'Fines lamelles de noix de Saint-Jacques, vinaigrette d\'agrumes et zeste de citron vert.',
    price: 32,
    category: 'entrees',
  },
  {
    id: 'e3',
    name: 'Velouté d\'Asperges Blanches',
    description: 'Crème onctueuse, copeaux de truffe noire et œuf de caille poché.',
    price: 28,
    category: 'entrees',
  },
  {
    id: 'p1',
    name: 'Filet de Bœuf Rossini',
    description: 'Bœuf de race, foie gras poêlé, sauce Madère et écrasé de pommes de terre à la truffe.',
    price: 54,
    category: 'plats',
    isChefChoice: true,
  },
  {
    id: 'p2',
    name: 'Loup de Mer de Ligne',
    description: 'Bar cuit à basse température, fenouil braisé, réduction de safran.',
    price: 46,
    category: 'plats',
  },
  {
    id: 'p3',
    name: 'Risotto aux Morilles',
    description: 'Riz Acquerello aux morilles fraîches, Parmesan affiné et pousses de petits pois.',
    price: 38,
    category: 'plats',
  },
  {
    id: 'd1',
    name: 'Soufflé au Grand Marnier',
    description: 'Soufflé aérien à l\'orange, glace vanille artisanale.',
    price: 18,
    category: 'desserts',
  },
  {
    id: 'd2',
    name: 'Déclinaison de Chocolat Valrhona',
    description: 'Mousse, ganache et praliné noisette en textures.',
    price: 22,
    category: 'desserts',
  },
  {
    id: 'v1',
    name: 'Château Margaux, 2015',
    description: 'Un cru légendaire du Médoc.',
    price: 450,
    category: 'vins',
  },
  {
    id: 'v2',
    name: 'Dom Pérignon, Vintage 2012',
    description: 'Finesse et complexité.',
    price: 280,
    category: 'vins',
  }
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'g1',
    url: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&q=80&w=800',
    title: 'Salle Principale',
    category: 'interior',
    size: 'tall',
  },
  {
    id: 'g2',
    url: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&q=80&w=800',
    title: 'Signature Dish',
    category: 'dishes',
    size: 'normal',
  },
  {
    id: 'g3',
    url: 'https://images.unsplash.com/photo-1550966841-3ee32c253896?auto=format&fit=crop&q=80&w=1200',
    title: 'La Table du Chef',
    category: 'interior',
    size: 'wide',
  },
  {
    id: 'g4',
    url: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&q=80&w=800',
    title: 'Homard Bleu',
    category: 'dishes',
    size: 'normal',
  },
  {
    id: 'g5',
    url: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&q=80&w=800',
    title: 'La Cave',
    category: 'wine',
    size: 'tall',
  },
  {
    id: 'g6',
    url: 'https://images.unsplash.com/photo-1470337458703-46ad1756a187?auto=format&fit=crop&q=80&w=800',
    title: 'Mixologie',
    category: 'ambiance',
    size: 'normal',
  },
  {
    id: 'g7',
    url: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&q=80&w=800',
    title: 'Ambiance Soirée',
    category: 'ambiance',
    size: 'normal',
  }
];
