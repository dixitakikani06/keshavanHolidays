export type TripType = 'International' | 'India' | 'Custom';
export type Status = 'New' | 'Contacted' | 'Quoted' | 'Booked' | 'Closed';
export const statuses: Status[] = ['New', 'Contacted', 'Quoted', 'Booked', 'Closed'];
export const typeNames: Record<TripType, string> = { International: 'International', India: 'India (domestic)', Custom: 'Custom trip' };
export interface Item { id: number; isPublished: boolean }
export interface Trip extends Item {
  slug: string; title: string; type: TripType; summary: string; description: string | null; note: string | null; photo: string; photoFocus: number;
  nights: number | null; startCity: string | null; endCity: string | null; price: number | null; isFeatured: boolean;
  days: { title: string; text: string }[]; inclusions: { text: string; isIncluded: boolean }[]; photos: { url: string; alt: string }[];
}
export interface Review extends Item { customerName: string; tripName: string; quote: string; photo: string | null }
export interface Service extends Item { title: string; summary: string; details: string | null; icon: string; photo: string | null }
export interface Member extends Item { name: string; role: string; bio: string | null; photo: string | null }
export interface Media { id: number; url: string; originalName: string; width: number; height: number; bytes: number }
export interface ContentField { key: string; page: string; label: string; kind: 'Line' | 'Paragraph' | 'Photo' | 'Link'; value: string }
export interface Enquiry { id: number; name: string; phone: string; email: string | null; destination: string | null; travelMonth: string | null; travellers: string | null; message: string | null; source: string; status: Status; staffNotes: string | null; createdAt: string }
export interface Dashboard { enquiries: Record<Status, number>; last30Days: number; publishedTrips: number; hiddenTrips: number; reviews: number; teamMembers: number; recent: Enquiry[]; topDestinations: { name: string; count: number }[] }
export interface Me { id: number; username: string; displayName: string; mustChangePassword: boolean }
export interface User { id: number; username: string; displayName: string; isActive: boolean; mustChangePassword: boolean; lastLoginAt: string | null }
