export type Role = 'Buyer' | 'Seller' | 'Admin';
export type Gender = 'Male' | 'Female' | 'Any';
export type PropertyType = 'Room' | 'PG' | 'Hostel' | 'Flat';
export type OwnerType = 'Owner' | 'Broker' | 'PG Owner' | 'Hostel Owner';
export type ListingStatus = 'verified' | 'pending' | 'flagged';
export type Language = 'en' | 'hi' | 'mr';

export interface SocialHabits {
  smoker: boolean;
  earlyBird: boolean;
  petFriendly: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  gender: Gender;
  phone: string;
  city?: string;
  college?: string;
  budget?: number;
  favorites: string[];
  zodiacSign?: string;
  hobbies?: string[];
  bio?: string;
  socialHabits?: SocialHabits;
  joinedAt?: string;
}

export interface RoommateProfile extends User {
  preferredArea: string;
  moveIn: string;
  course: string;
}

export interface Mess {
  name: string;
  distance: string;
  rating: number;
  mealType?: 'Pure Veg' | 'Veg & Non-Veg' | 'Home Tiffin';
}

export interface Review {
  id: string;
  userId: string;
  userName: string;
  listingId: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Listing {
  id: string;
  title: string;
  description: string;
  price: number;
  deposit: number;
  type: 'Rent';
  propertyType: PropertyType;
  ownerType: OwnerType;
  ownerName: string;
  ownerPhone: string;
  genderPreference: Gender;
  totalCapacity: number;
  currentOccupancy: number;
  amenities: string[];
  images: string[];
  nearCollege: string;
  location: {
    city: string;
    address: string;
    coordinates: { lat: number; lng: number };
  };
  nearbyMess: Mess[];
  rating: number;
  reviews: Review[];
  createdAt: string;
  sellerId: string;
  isVerified: boolean;
  status: ListingStatus;
  verificationDate?: string;
  builtYear?: string;
  rules?: string[];
}

export interface Enquiry {
  id: string;
  listingId: string;
  listingTitle: string;
  userId: string;
  userName: string;
  userPhone: string;
  preferredDate: string;
  moveInMonth: string;
  message: string;
  status: 'Requested' | 'Scheduled' | 'Completed';
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  text: string;
  timestamp: string;
}

export interface Conversation {
  id: string;
  participantName: string;
  participantRole: string;
  participantId: string;
  listingId?: string;
  listingTitle?: string;
  unreadCount: number;
  messages: ChatMessage[];
}

export interface FilterState {
  gender: Gender;
  propertyType: PropertyType | 'All';
  ownerType: OwnerType | 'All';
  priceMax: number;
  amenities: string[];
  verifiedOnly: boolean;
  availableOnly: boolean;
  sortBy: 'Newest' | 'Price Low' | 'Price High' | 'Highest Rated' | 'Most Available';
}

export interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}
