import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  Conversation,
  Enquiry,
  Language,
  Listing,
  Review,
  Role,
  ToastItem,
  User,
} from '../types';
import {
  INITIAL_CONVERSATIONS,
  INITIAL_ENQUIRIES,
  INITIAL_LISTINGS,
  MOCK_USER,
} from '../data/seed';
import { TRANSLATIONS } from '../data/translations';
import { nowTimeLabel, todayISO } from '../utils/format';

const STORAGE_KEY = 'vstay_app_state_v2';

interface PersistedState {
  lang: Language;
  user: User | null;
  listings: Listing[];
  conversations: Conversation[];
  enquiries: Enquiry[];
}

function loadPersisted(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      return {
        lang: parsed.lang || 'en',
        user: parsed.user !== undefined ? parsed.user : MOCK_USER,
        listings: parsed.listings?.length ? parsed.listings : INITIAL_LISTINGS,
        conversations: parsed.conversations?.length ? parsed.conversations : INITIAL_CONVERSATIONS,
        enquiries: parsed.enquiries?.length ? parsed.enquiries : INITIAL_ENQUIRIES,
      };
    }
  } catch {
    // Fallback to seed data if storage is unavailable
  }
  return {
    lang: 'en',
    user: MOCK_USER,
    listings: INITIAL_LISTINGS,
    conversations: INITIAL_CONVERSATIONS,
    enquiries: INITIAL_ENQUIRIES,
  };
}

interface AppContextValue {
  lang: Language;
  setLang: (l: Language) => void;
  t: (key: string) => string;

  user: User | null;
  loginAsRole: (role: Role, overrides?: Partial<User>) => void;
  logout: () => void;
  updateProfile: (patch: Partial<User>) => void;
  toggleFavorite: (listingId: string) => boolean;

  listings: Listing[];
  addListing: (listing: Omit<Listing, 'id' | 'createdAt' | 'rating' | 'reviews' | 'isVerified' | 'status'>) => Listing;
  updateListingOccupancy: (id: string, delta: number) => void;
  setListingStatus: (id: string, status: Listing['status']) => void;
  deleteListing: (id: string) => void;
  addReview: (listingId: string, rating: number, comment: string) => void;

  enquiries: Enquiry[];
  addEnquiry: (payload: Omit<Enquiry, 'id' | 'createdAt' | 'status'>) => void;
  updateEnquiryStatus: (id: string, status: Enquiry['status']) => void;

  conversations: Conversation[];
  totalUnread: number;
  startConversation: (opts: {
    participantId: string;
    participantName: string;
    participantRole: string;
    listingId?: string;
    listingTitle?: string;
    initialText?: string;
  }) => string;
  sendMessage: (conversationId: string, text: string) => void;
  markConversationRead: (conversationId: string) => void;

  toasts: ToastItem[];
  notify: (message: string, type?: ToastItem['type']) => void;
  dismissToast: (id: string) => void;

  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initial = useMemo(() => loadPersisted(), []);

  const [lang, setLang] = useState<Language>(initial.lang);
  const [user, setUser] = useState<User | null>(initial.user);
  const [listings, setListings] = useState<Listing[]>(initial.listings);
  const [conversations, setConversations] = useState<Conversation[]>(initial.conversations);
  const [enquiries, setEnquiries] = useState<Enquiry[]>(initial.enquiries);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    try {
      const state: PersistedState = { lang, user, listings, conversations, enquiries };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues
    }
  }, [lang, user, listings, conversations, enquiries]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const notify = useCallback((message: string, type: ToastItem['type'] = 'success') => {
    const id = `t_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3400);
  }, []);

  const t = useCallback((key: string) => TRANSLATIONS[lang]?.[key] || TRANSLATIONS.en[key] || key, [lang]);

  const loginAsRole = useCallback(
    (role: Role, overrides?: Partial<User>) => {
      const roleDefaults: Record<Role, Partial<User>> = {
        Buyer: { name: MOCK_USER.name, email: MOCK_USER.email },
        Seller: { name: 'Rajesh Kulkarni', email: 'rajesh@owners.vstay.in', phone: '+91 98220 44512' },
        Admin: { name: 'Priya Menon', email: 'admin@vstay.in', phone: '+91 98000 11223' },
      };
      setUser({
        ...MOCK_USER,
        ...roleDefaults[role],
        ...overrides,
        role,
      });
      notify(`Signed in as ${role}`, 'success');
    },
    [notify]
  );

  const logout = useCallback(() => {
    setUser(null);
    notify('You have been signed out', 'info');
  }, [notify]);

  const updateProfile = useCallback(
    (patch: Partial<User>) => {
      setUser((prev) => (prev ? { ...prev, ...patch } : prev));
      notify('Profile updated', 'success');
    },
    [notify]
  );

  const toggleFavorite = useCallback(
    (listingId: string) => {
      if (!user) {
        notify('Please sign in to save stays', 'info');
        return false;
      }
      const exists = user.favorites.includes(listingId);
      const favorites = exists
        ? user.favorites.filter((id) => id !== listingId)
        : [...user.favorites, listingId];
      setUser({ ...user, favorites });
      notify(exists ? 'Removed from saved stays' : 'Added to saved stays', exists ? 'info' : 'success');
      return true;
    },
    [user, notify]
  );

  const addListing = useCallback(
    (payload: Omit<Listing, 'id' | 'createdAt' | 'rating' | 'reviews' | 'isVerified' | 'status'>) => {
      const newListing: Listing = {
        ...payload,
        id: `l_${Date.now()}`,
        createdAt: new Date().toISOString(),
        rating: 4.5,
        reviews: [],
        isVerified: false,
        status: 'pending',
      };
      setListings((prev) => [newListing, ...prev]);
      notify('Property submitted for verification!', 'success');
      return newListing;
    },
    [notify]
  );

  const updateListingOccupancy = useCallback((id: string, delta: number) => {
    setListings((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const next = Math.max(0, Math.min(item.totalCapacity, item.currentOccupancy + delta));
        return { ...item, currentOccupancy: next };
      })
    );
  }, []);

  const setListingStatus = useCallback(
    (id: string, status: Listing['status']) => {
      setListings((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                status,
                isVerified: status === 'verified',
                verificationDate: status === 'verified' ? todayISO() : item.verificationDate,
              }
            : item
        )
      );
      const label = status === 'verified' ? 'Listing verified & published' : status === 'flagged' ? 'Listing flagged' : 'Listing moved to pending';
      notify(label, status === 'flagged' ? 'error' : 'success');
    },
    [notify]
  );

  const deleteListing = useCallback(
    (id: string) => {
      setListings((prev) => prev.filter((item) => item.id !== id));
      notify('Listing removed', 'info');
    },
    [notify]
  );

  const addReview = useCallback(
    (listingId: string, rating: number, comment: string) => {
      const review: Review = {
        id: `rev_${Date.now()}`,
        userId: user?.id || 'guest',
        userName: user?.name || 'Student Guest',
        listingId,
        rating,
        comment: comment.trim(),
        createdAt: todayISO(),
      };
      setListings((prev) =>
        prev.map((item) => {
          if (item.id !== listingId) return item;
          const reviews = [review, ...item.reviews];
          const avg = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
          return {
            ...item,
            reviews,
            rating: Math.round(avg * 10) / 10,
          };
        })
      );
      notify('Thanks! Your review has been posted.', 'success');
    },
    [user, notify]
  );

  const addEnquiry = useCallback(
    (payload: Omit<Enquiry, 'id' | 'createdAt' | 'status'>) => {
      const next: Enquiry = {
        ...payload,
        id: `enq_${Date.now()}`,
        createdAt: todayISO(),
        status: 'Requested',
      };
      setEnquiries((prev) => [next, ...prev]);
      notify('Visit request sent to owner!', 'success');
    },
    [notify]
  );

  const updateEnquiryStatus = useCallback(
    (id: string, status: Enquiry['status']) => {
      setEnquiries((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
      notify(`Enquiry marked as ${status}`, 'info');
    },
    [notify]
  );

  const totalUnread = useMemo(
    () => conversations.reduce((sum, c) => sum + c.unreadCount, 0),
    [conversations]
  );

  const startConversation = useCallback(
    ({
      participantId,
      participantName,
      participantRole,
      listingId,
      listingTitle,
      initialText,
    }: {
      participantId: string;
      participantName: string;
      participantRole: string;
      listingId?: string;
      listingTitle?: string;
      initialText?: string;
    }) => {
      const existing = conversations.find((c) => c.participantId === participantId);
      if (existing) {
        if (initialText) {
          setConversations((prev) =>
            prev.map((c) =>
              c.id === existing.id
                ? {
                    ...c,
                    unreadCount: 0,
                    messages: [
                      ...c.messages,
                      {
                        id: `m_${Date.now()}`,
                        senderId: user?.id || 'u1',
                        text: initialText,
                        timestamp: nowTimeLabel(),
                      },
                    ],
                  }
                : c
            )
          );
        }
        return existing.id;
      }

      const id = `c_${Date.now()}`;
      const newConv: Conversation = {
        id,
        participantId,
        participantName,
        participantRole,
        listingId,
        listingTitle,
        unreadCount: 0,
        messages: initialText
          ? [
              {
                id: `m_${Date.now()}`,
                senderId: user?.id || 'u1',
                text: initialText,
                timestamp: nowTimeLabel(),
              },
            ]
          : [],
      };
      setConversations((prev) => [newConv, ...prev]);
      return id;
    },
    [conversations, user]
  );

  const sendMessage = useCallback(
    (conversationId: string, text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      setConversations((prev) =>
        prev.map((c) =>
          c.id === conversationId
            ? {
                ...c,
                unreadCount: 0,
                messages: [
                  ...c.messages,
                  {
                    id: `m_${Date.now()}`,
                    senderId: user?.id || 'u1',
                    text: trimmed,
                    timestamp: nowTimeLabel(),
                  },
                ],
              }
            : c
        )
      );
    },
    [user]
  );

  const markConversationRead = useCallback((conversationId: string) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === conversationId && c.unreadCount > 0 ? { ...c, unreadCount: 0 } : c))
    );
  }, []);

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setLang('en');
    setUser(MOCK_USER);
    setListings(INITIAL_LISTINGS);
    setConversations(INITIAL_CONVERSATIONS);
    setEnquiries(INITIAL_ENQUIRIES);
    notify('Demo data restored', 'info');
  }, [notify]);

  const value: AppContextValue = {
    lang,
    setLang,
    t,
    user,
    loginAsRole,
    logout,
    updateProfile,
    toggleFavorite,
    listings,
    addListing,
    updateListingOccupancy,
    setListingStatus,
    deleteListing,
    addReview,
    enquiries,
    addEnquiry,
    updateEnquiryStatus,
    conversations,
    totalUnread,
    startConversation,
    sendMessage,
    markConversationRead,
    toasts,
    notify,
    dismissToast,
    resetDemoData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
