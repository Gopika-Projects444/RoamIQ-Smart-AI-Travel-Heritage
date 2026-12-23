export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  icon: string;
  image_url: string;
}

export interface Place {
  id: number;
  category_id: number | null;
  name: string;
  slug: string;
  location: string;
  district: string;
  description: string;
  highlights: string;
  timings: string;
  entry_fee: string;
  best_time_to_visit: string;
  latitude: number;
  longitude: number;
  image_url: string;
  is_featured: boolean;
  views_count: number;
}

export interface Attraction {
  id: number;
  place_id: number | null;
  name: string;
  location: string;
  description: string;
  distance_from_place: string;
  timings: string;
  image_url: string;
}

export interface Hotel {
  id: number;
  place_id: number | null;
  name: string;
  location: string;
  description: string;
  facilities: string;
  price_per_night: number;
  rating: number;
  contact_phone: string;
  contact_email: string;
  website: string;
  latitude: number;
  longitude: number;
  image_url: string;
}

export interface Restaurant {
  id: number;
  place_id: number | null;
  name: string;
  location: string;
  cuisine_type: string;
  description: string;
  menu_highlights: string;
  price_range: string;
  timings: string;
  contact_phone: string;
  latitude: number;
  longitude: number;
  image_url: string;
}

export interface EventItem {
  id: number;
  place_id: number | null;
  title: string;
  description: string;
  venue: string;
  location: string;
  event_date: string;
  end_date: string;
  timings: string;
  image_url: string;
  is_featured: boolean;
}

export interface TourPackage {
  id: number;
  title: string;
  slug: string;
  duration_days: number;
  price: number;
  description: string;
  itinerary: string;
  inclusions: string;
  exclusions: string;
  places_included: string;
  image_url: string;
  is_featured: boolean;
}

export interface GalleryItem {
  id: number;
  title: string;
  media_type: string;
  media_url: string;
  entity_type: string;
  entity_id: number | null;
}

export interface ReviewItem {
  id: number;
  entity_type: string;
  entity_id: number;
  author_name: string;
  author_email: string;
  rating: number;
  comment: string;
  sentiment: string;
  is_approved: boolean;
  created_at: string;
}

export interface EnquiryItem {
  id: number;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  entity_type: string;
  entity_id: number | null;
  status: string;
  admin_reply: string;
  replied_at: string | null;
  created_at: string;
}

export interface SiteSettings {
  id: number;
  site_name: string;
  tagline: string;
  about_text: string;
  contact_email: string;
  contact_phone: string;
  address: string;
  facebook_url: string;
  instagram_url: string;
}

export interface AIItineraryDay {
  day: number;
  theme: string;
  morning: string;
  afternoon: string;
  evening: string;
  recommended_stay: string;
  recommended_food: string;
  tips: string;
}

export interface AIItineraryResponse {
  title: string;
  summary: string;
  estimated_budget: string;
  days: AIItineraryDay[];
  provider: string;
  share_code?: string | null;
}

export interface AuthUser {
  username: string;
  full_name: string;
  role: string;
}

export interface BookingItem {
  id: number;
  booking_ref: string;
  user_id: number;
  booking_type: string;
  item_id: number | null;
  item_title: string;
  travel_date: string;
  travelers: number;
  total_price: number;
  special_requests: string;
  status: string;
  created_at: string;
}
