import React from 'react';

// ============================================
// CONCEPT 2: MINIMAL MODERN
// Clean, airy, sophisticated. Think Apple Design Awards winner.
// ============================================

// Home Icon - Minimal Modern
export const HomeIcon = ({ size = 24, color = '#1A1A2E' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path 
      d="M3 9.5L12 3l9 6.5v9.5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9.5z" 
      stroke={color} 
      strokeWidth="1.5" 
      strokeLinecap="round" 
      strokeLinejoin="round"
      fill="none"
    />
    <path 
      d="M9 22V12h6v10" 
      stroke={color} 
      strokeWidth="1.5" 
      strokeLinecap="round" 
      strokeLinejoin="round"
      fill="none"
    />
  </svg>
);

// Categories Icon - Minimal Modern
export const CategoriesIcon = ({ size = 24, color = '#1A1A2E' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="3" y="3" width="7" height="7" rx="1.5" stroke={color} strokeWidth="1.5" fill="none"/>
    <rect x="14" y="3" width="7" height="7" rx="1.5" stroke={color} strokeWidth="1.5" fill="none"/>
    <rect x="3" y="14" width="7" height="7" rx="1.5" stroke={color} strokeWidth="1.5" fill="none"/>
    <rect x="14" y="14" width="7" height="7" rx="1.5" stroke={color} strokeWidth="1.5" fill="none"/>
  </svg>
);

// Search Icon - Minimal Modern
export const SearchIcon = ({ size = 24, color = '#1A1A2E' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="11" cy="11" r="7" stroke={color} strokeWidth="1.5" fill="none"/>
    <path d="M20 20l-4.35-4.35" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

// Voice Search Icon - Minimal Modern
export const VoiceSearchIcon = ({ size = 24, color = '#1A1A2E' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="9" y="3" width="6" height="10" rx="3" stroke={color} strokeWidth="1.5" fill="none"/>
    <path d="M12 13v4" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M8 17a4 4 0 0 0 8 0" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

// AI Assistant Icon - Minimal Modern
export const AIAssistantIcon = ({ size = 24, color = '#1A1A2E' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 2L2 7l10 5 10-5-10-5z" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <path d="M2 17l10 5 10-5" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <path d="M2 12l10 5 10-5" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
  </svg>
);

// Cart Icon - Minimal Modern
export const CartIcon = ({ size = 24, color = '#1A1A2E', count = 0 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <line x1="3" y1="6" x2="21" y2="6" stroke={color} strokeWidth="1.5"/>
    <path d="M16 10a4 4 0 0 1-8 0" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);

// Offers Icon - Minimal Modern
export const OffersIcon = ({ size = 24, color = '#1A1A2E' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <path d="M12 8v8" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M8 12h8" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);

// Notifications Icon - Minimal Modern
export const NotificationsIcon = ({ size = 24, color = '#1A1A2E', hasUnread = false }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <path d="M13.73 21a2 2 0 0 1-3.46 0" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

// Profile Icon - Minimal Modern
export const ProfileIcon = ({ size = 24, color = '#1A1A2E' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="12" cy="8" r="4" stroke={color} strokeWidth="1.5" fill="none"/>
    <path d="M4 20c0-4.4 3.6-8 8-8s8 3.6 8 8" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
  </svg>
);

// Location Icon - Minimal Modern
export const LocationIcon = ({ size = 24, color = '#1A1A2E' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <circle cx="12" cy="10" r="3" stroke={color} strokeWidth="1.5" fill="none"/>
  </svg>
);

// Orders Icon - Minimal Modern
export const OrdersIcon = ({ size = 24, color = '#1A1A2E' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <polyline points="14 2 14 8 20 8" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <line x1="16" y1="13" x2="8" y2="13" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
    <line x1="16" y1="17" x2="8" y2="17" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
    <polyline points="10 9 9 9 8 9" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);

// Tracking Icon - Minimal Modern
export const TrackingIcon = ({ size = 24, color = '#1A1A2E' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="12" cy="12" r="9" stroke={color} strokeWidth="1.5" fill="none"/>
    <path d="M12 7v5l3 3" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

// Wishlist Icon - Minimal Modern
export const WishlistIcon = ({ size = 24, color = '#1A1A2E', isFilled = false }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path 
      d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" 
      stroke={color} 
      strokeWidth="1.5" 
      strokeLinecap="round" 
      strokeLinejoin="round"
      fill={isFilled ? color : "none"}
    />
  </svg>
);

// Wallet Icon - Minimal Modern
export const WalletIcon = ({ size = 24, color = '#1A1A2E' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M20 12V8H6a2 2 0 0 1-2-2 2 2 0 0 1 2-2h12v4" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <path d="M20 12v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <circle cx="16" cy="14" r="2" stroke={color} strokeWidth="1.5" fill="none"/>
  </svg>
);

// Settings Icon - Minimal Modern
export const SettingsIcon = ({ size = 24, color = '#1A1A2E' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="12" cy="12" r="3" stroke={color} strokeWidth="1.5" fill="none"/>
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
  </svg>
);

// Dark Mode Icon - Minimal Modern
export const DarkModeIcon = ({ size = 24, color = '#1A1A2E' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
  </svg>
);

// Security Icon - Minimal Modern
export const SecurityIcon = ({ size = 24, color = '#1A1A2E' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <path d="M9 12l2 2 4-4" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

// Rewards Icon - Minimal Modern
export const RewardsIcon = ({ size = 24, color = '#1A1A2E' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
  </svg>
);

// Membership Icon - Minimal Modern
export const MembershipIcon = ({ size = 24, color = '#1A1A2E' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
  </svg>
);

// Customer Support Icon - Minimal Modern
export const SupportIcon = ({ size = 24, color = '#1A1A2E' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M18 10a6 6 0 0 0-12 0v4" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <path d="M6 14v4a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-4" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <path d="M12 2v2" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M4 14h16" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);

// Delivery Partner Icon - Minimal Modern
export const DeliveryPartnerIcon = ({ size = 24, color = '#1A1A2E' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="12" cy="8" r="4" stroke={color} strokeWidth="1.5" fill="none"/>
    <path d="M4 20c0-4.4 3.6-8 8-8s8 3.6 8 8" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
  </svg>
);

// Coupons Icon - Minimal Modern
export const CouponsIcon = ({ size = 24, color = '#1A1A2E' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3a2 2 0 0 0 0-4V6z" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <line x1="12" y1="6" x2="12" y2="18" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeDasharray="4 2"/>
  </svg>
);

// Recently Viewed Icon - Minimal Modern
export const RecentlyViewedIcon = ({ size = 24, color = '#1A1A2E' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="12" cy="12" r="9" stroke={color} strokeWidth="1.5" fill="none"/>
    <polyline points="12 7 12 12 16 14" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

// Recommended Icon - Minimal Modern
export const RecommendedIcon = ({ size = 24, color = '#1A1A2E' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 2L2 7l10 5 10-5-10-5z" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <path d="M2 17l10 5 10-5" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <path d="M2 12l10 5 10-5" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
  </svg>
);

// Language Icon - Minimal Modern
export const LanguageIcon = ({ size = 24, color = '#1A1A2E' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="12" cy="12" r="9" stroke={color} strokeWidth="1.5" fill="none"/>
    <path d="M12 3c-2 3-3 6-3 9s1 6 3 9" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M12 3c2 3 3 6 3 9s-1 6-3 9" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
    <line x1="3" y1="12" x2="21" y2="12" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);

// Payment Icon - Minimal Modern
export const PaymentIcon = ({ size = 24, color = '#1A1A2E' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="2" y="5" width="20" height="14" rx="3" stroke={color} strokeWidth="1.5" fill="none"/>
    <line x1="2" y1="10" x2="22" y2="10" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
    <line x1="6" y1="15" x2="10" y2="15" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);

// Credit Card Icon - Minimal Modern
export const CreditCardIcon = ({ size = 24, color = '#1A1A2E' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="3" y="5" width="18" height="14" rx="3" stroke={color} strokeWidth="1.5" fill="none"/>
    <line x1="3" y1="10" x2="21" y2="10" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
    <line x1="7" y1="15" x2="10" y2="15" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);

// Cash Icon - Minimal Modern
export const CashIcon = ({ size = 24, color = '#1A1A2E' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="3" y="6" width="18" height="12" rx="2" stroke={color} strokeWidth="1.5" fill="none"/>
    <circle cx="12" cy="12" r="3" stroke={color} strokeWidth="1.5" fill="none"/>
    <path d="M12 10v4" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);

// UPI Icon - Minimal Modern
export const UPIIcon = ({ size = 24, color = '#1A1A2E' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 2v20" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M2 12h20" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
    <circle cx="12" cy="12" r="4" stroke={color} strokeWidth="1.5" fill="none"/>
  </svg>
);

// Reviews Icon - Minimal Modern
export const ReviewsIcon = ({ size = 24, color = '#1A1A2E' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10z" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <line x1="9" y1="10" x2="15" y2="10" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
    <line x1="9" y1="14" x2="13" y2="14" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);

// Ratings Icon - Minimal Modern
export const RatingsIcon = ({ size = 24, color = '#1A1A2E' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
  </svg>
);

// Logout Icon - Minimal Modern
export const LogoutIcon = ({ size = 24, color = '#1A1A2E' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <polyline points="16 17 21 12 16 7" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <line x1="21" y1="12" x2="9" y2="12" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);

// ============================================
// CATEGORY ICONS - Minimal Modern
// ============================================

// Groceries Icon - Minimal Modern
export const GroceriesIcon = ({ size = 24, color = '#1A1A2E' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <line x1="3" y1="6" x2="21" y2="6" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M16 10a4 4 0 0 1-8 0" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);

// Fresh Fruits Icon - Minimal Modern
export const FreshFruitsIcon = ({ size = 24, color = '#1A1A2E' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="12" cy="13" r="7" stroke={color} strokeWidth="1.5" fill="none"/>
    <path d="M12 6v-2" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M12 6c0-2 1-3 3-3" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);

// Vegetables Icon - Minimal Modern
export const VegetablesIcon = ({ size = 24, color = '#1A1A2E' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 22c4.97 0 9-4.03 9-9V7c0-4.97-4.03-9-9-9S3 2.03 3 7v6c0 4.97 4.03 9 9 9z" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <path d="M12 8v8" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M8 12h8" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);

// Dairy Icon - Minimal Modern
export const DairyIcon = ({ size = 24, color = '#1A1A2E' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M8 2h8l4 10v10H4V12l4-10z" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <line x1="8" y1="2" x2="8" y2="12" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
    <line x1="16" y1="2" x2="16" y2="12" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
    <line x1="4" y1="12" x2="20" y2="12" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);

// Bakery Icon - Minimal Modern
export const BakeryIcon = ({ size = 24, color = '#1A1A2E' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M18.5 4c-1.5 0-3 1-3.5 2.5C14 5 12.5 4 11 4c-3 0-5 2-5 5 0 2 1 3 2 4l1 8h8l1-8c1-1 2-2 2-4 0-3-2-5-5-5z" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <path d="M8 13h8" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);

// Meat Icon - Minimal Modern
export const MeatIcon = ({ size = 24, color = '#1A1A2E' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="12" cy="12" r="9" stroke={color} strokeWidth="1.5" fill="none"/>
    <path d="M12 6v8" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M8 10h8" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);

// Seafood Icon - Minimal Modern
export const SeafoodIcon = ({ size = 24, color = '#1A1A2E' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="12" cy="12" r="9" stroke={color} strokeWidth="1.5" fill="none"/>
    <path d="M12 6v8" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M8 10h8" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M12 14l-2 2" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M12 14l2 2" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);

// Frozen Food Icon - Minimal Modern
export const FrozenFoodIcon = ({ size = 24, color = '#1A1A2E' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="3" y="3" width="18" height="18" rx="3" stroke={color} strokeWidth="1.5" fill="none"/>
    <line x1="12" y1="3" x2="12" y2="21" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
    <line x1="3" y1="12" x2="21" y2="12" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);

// Beverages Icon - Minimal Modern
export const BeveragesIcon = ({ size = 24, color = '#1A1A2E' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M17 8h1a4 4 0 1 0 0-8h-2" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <path d="M3 8h14v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V8z" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <line x1="6" y1="2" x2="6" y2="4" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
    <line x1="10" y1="2" x2="10" y2="4" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
    <line x1="14" y1="2" x2="14" y2="4" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);

// Snacks Icon - Minimal Modern
export const SnacksIcon = ({ size = 24, color = '#1A1A2E' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M18 8h1a4 4 0 1 0 0-8h-2" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <path d="M2 8h16v10a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <path d="M6 1v3" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M10 1v3" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M14 1v3" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);

// Personal Care Icon - Minimal Modern
export const PersonalCareIcon = ({ size = 24, color = '#1A1A2E' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <path d="M12 8v8" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M8 12h8" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);

// Beauty Icon - Minimal Modern
export const BeautyIcon = ({ size = 24, color = '#1A1A2E' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="12" cy="12" r="9" stroke={color} strokeWidth="1.5" fill="none"/>
    <path d="M12 6v8" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M8 10h8" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);

// Medicine Icon - Minimal Modern
export const MedicineIcon = ({ size = 24, color = '#1A1A2E' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="3" y="3" width="18" height="18" rx="3" stroke={color} strokeWidth="1.5" fill="none"/>
    <line x1="12" y1="8" x2="12" y2="16" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
    <line x1="8" y1="12" x2="16" y2="12" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);

// Baby Care Icon - Minimal Modern
export const BabyCareIcon = ({ size = 24, color = '#1A1A2E' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="12" cy="4" r="2" stroke={color} strokeWidth="1.5" fill="none"/>
    <path d="M8 12v8" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M16 12v8" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M6 16h12" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);

// Electronics Icon - Minimal Modern
export const ElectronicsIcon = ({ size = 24, color = '#1A1A2E' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="4" y="4" width="16" height="12" rx="2" stroke={color} strokeWidth="1.5" fill="none"/>
    <line x1="8" y1="20" x2="16" y2="20" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
    <line x1="12" y1="16" x2="12" y2="20" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);

// Checkout Icon - Minimal Modern
export const CheckoutIcon = ({ size = 24, color = '#1A1A2E' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <line x1="3" y1="6" x2="21" y2="6" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M9 12l2 2 4-4" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

// Maps Icon - Minimal Modern
export const MapsIcon = ({ size = 24, color = '#1A1A2E' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <line x1="8" y1="2" x2="8" y2="18" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
    <line x1="16" y1="6" x2="16" y2="22" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);
