import { useEffect } from 'react';
import type { TripType } from './types';

export const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const months = 'January February March April May June July August September October November December'.split(' ');
export const groupSizes = ['1', '2', '3 to 4', '5 to 8', '9 or more'];
export const typeNames: Record<TripType, string> = { International: 'International', India: 'India', Custom: 'Trip ideas' };
export const types = Object.keys(typeNames) as TripType[];
export const tel = (n: string) => 'tel:' + n.replace(/[^\d+]/g, '');
export const whatsapp = (n: string, text = '') => `https://wa.me/${n.replace(/\D/g, '')}${text && '?text=' + encodeURIComponent(text)}`;
export const rupees = (n: number) => '₹' + n.toLocaleString('en-IN');
export const paragraphs = (s: string) => s.split(/\n\s*\n/).filter(p => p.trim());

export function useTitle(title: string, description?: string) {
  useEffect(() => {
    document.title = title;
    if (description) document.querySelector('meta[name=description]')?.setAttribute('content', description);
  }, [title, description]);
}
