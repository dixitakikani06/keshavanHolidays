export type TripType = 'International' | 'India' | 'Custom';
export interface TripCard { id: number; slug: string; title: string; type: TripType; summary: string; photo: string; photoFocus: number; nights: number | null; price: number | null; isFeatured: boolean }
export interface Trip extends TripCard {
  description: string | null; note: string | null; startCity: string | null; endCity: string | null; isPublished: boolean;
  days: { title: string; text: string }[]; inclusions: { text: string; isIncluded: boolean }[]; photos: { url: string; alt: string }[];
}
export interface Review { id: number; customerName: string; tripName: string; quote: string; photo: string | null }
export interface Service { id: number; title: string; summary: string; details: string | null; icon: string; photo: string | null }
export interface Member { id: number; name: string; role: string; bio: string | null; photo: string | null }
export interface Site { content: Record<string, string>; trips: TripCard[]; services: Service[]; reviews: Review[]; team: Member[] }
export interface EnquiryDraft { destination: string; travelMonth: string; travellers: string }
