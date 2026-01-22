
export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: 'entrees' | 'plats' | 'desserts' | 'vins';
  isChefChoice?: boolean;
  image?: string;
}

export interface GalleryItem {
  id: string;
  url: string;
  title: string;
  category: 'interior' | 'dishes' | 'ambiance' | 'wine';
  size?: 'normal' | 'tall' | 'wide';
}

export interface BookingData {
  guests: string;
  date: string;
  time: string;
  name: string;
  phone: string;
  email: string;
  requests: string;
}
