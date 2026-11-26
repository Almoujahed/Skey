import React from 'react';

// ============================================
// CONCEPT 1: LUXURY PREMIUM
// Rich, opulent, tactile. Think Tiffany & Co. meets Apple Wallet.
// ============================================

// Home Icon - Luxury Premium
export const HomeIcon = ({ size = 24, color = '#FFD600' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="homeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFD600"/>
        <stop offset="50%" stopColor="#FFB800"/>
        <stop offset="100%" stopColor="#FF9500"/>
      </linearGradient>
      <filter id="homeShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#FFD600" floodOpacity="0.3"/>
      </filter>
    </defs>
    <path 
      d="M3 9.5L12 3l9 6.5v9.5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9.5z" 
      stroke="url(#homeGrad)" 
      strokeWidth="1.5" 
      strokeLinecap="round" 
      strokeLinejoin="round"
      fill="none"
      filter="url(#homeShadow)"
    />
    <path 
      d="M9 22V12h6v10" 
      stroke="url(#homeGrad)" 
      strokeWidth="1.5" 
      strokeLinecap="round" 
      strokeLinejoin="round"
      fill="none"
    />
    <circle cx="12" cy="12" r="2" fill="url(#homeGrad)" opacity="0.3"/>
  </svg>
);

// Categories Icon - Luxury Premium
export const CategoriesIcon = ({ size = 24, color = '#FFD600' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="catGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFD600"/>
        <stop offset="100%" stopColor="#D4AF37"/>
      </linearGradient>
      <filter id="catShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#FFD600" floodOpacity="0.25"/>
      </filter>
    </defs>
    <rect x="3" y="3" width="7" height="7" rx="2" stroke="url(#catGrad)" strokeWidth="1.5" fill="none" filter="url(#catShadow)"/>
    <rect x="14" y="3" width="7" height="7" rx="2" stroke="url(#catGrad)" strokeWidth="1.5" fill="none" filter="url(#catShadow)"/>
    <rect x="3" y="14" width="7" height="7" rx="2" stroke="url(#catGrad)" strokeWidth="1.5" fill="none" filter="url(#catShadow)"/>
    <rect x="14" y="14" width="7" height="7" rx="2" stroke="url(#catGrad)" strokeWidth="1.5" fill="none" filter="url(#catShadow)"/>
    <circle cx="6.5" cy="6.5" r="1" fill="url(#catGrad)" opacity="0.5"/>
    <circle cx="17.5" cy="6.5" r="1" fill="url(#catGrad)" opacity="0.5"/>
    <circle cx="6.5" cy="17.5" r="1" fill="url(#catGrad)" opacity="0.5"/>
    <circle cx="17.5" cy="17.5" r="1" fill="url(#catGrad)" opacity="0.5"/>
  </svg>
);

// Search Icon - Luxury Premium
export const SearchIcon = ({ size = 24, color = '#FFD600' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="searchGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFD600"/>
        <stop offset="100%" stopColor="#FF9500"/>
      </linearGradient>
      <filter id="searchShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#FFD600" floodOpacity="0.2"/>
      </filter>
    </defs>
    <circle cx="11" cy="11" r="7" stroke="url(#searchGrad)" strokeWidth="1.5" fill="none" filter="url(#searchShadow)"/>
    <path d="M20 20l-4.35-4.35" stroke="url(#searchGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <circle cx="11" cy="11" r="3" stroke="url(#searchGrad)" strokeWidth="1" fill="none" opacity="0.3"/>
  </svg>
);

// Voice Search Icon - Luxury Premium
export const VoiceSearchIcon = ({ size = 24, color = '#FFD600' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="voiceGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFD600"/>
        <stop offset="100%" stopColor="#00A651"/>
      </linearGradient>
      <filter id="voiceShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#FFD600" floodOpacity="0.25"/>
      </filter>
    </defs>
    <rect x="9" y="3" width="6" height="10" rx="3" stroke="url(#voiceGrad)" strokeWidth="1.5" fill="none" filter="url(#voiceShadow)"/>
    <path d="M12 13v4" stroke="url(#voiceGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M8 17a4 4 0 0 0 8 0" stroke="url(#voiceGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <line x1="6" y1="11" x2="6" y2="13" stroke="url(#voiceGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <line x1="18" y1="11" x2="18" y2="13" stroke="url(#voiceGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <line x1="4" y1="9" x2="4" y2="15" stroke="url(#voiceGrad)" strokeWidth="1.5" strokeLinecap="round" opacity="0.4"/>
    <line x1="20" y1="9" x2="20" y2="15" stroke="url(#voiceGrad)" strokeWidth="1.5" strokeLinecap="round" opacity="0.4"/>
  </svg>
);

// AI Assistant Icon - Luxury Premium
export const AIAssistantIcon = ({ size = 24, color = '#FFD600' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="aiGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFD600"/>
        <stop offset="50%" stopColor="#D4AF37"/>
        <stop offset="100%" stopColor="#00A651"/>
      </linearGradient>
      <filter id="aiShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#FFD600" floodOpacity="0.3"/>
      </filter>
    </defs>
    <path d="M12 2L2 7l10 5 10-5-10-5z" stroke="url(#aiGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#aiShadow)"/>
    <path d="M2 17l10 5 10-5" stroke="url(#aiGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <path d="M2 12l10 5 10-5" stroke="url(#aiGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <circle cx="12" cy="12" r="2" fill="url(#aiGrad)" opacity="0.5"/>
    <path d="M12 7v5" stroke="url(#aiGrad)" strokeWidth="1" strokeDasharray="2 2" opacity="0.4"/>
  </svg>
);

// Cart Icon - Luxury Premium
export const CartIcon = ({ size = 24, color = '#FFD600', count = 0 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="cartGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFD600"/>
        <stop offset="100%" stopColor="#FF9500"/>
      </linearGradient>
      <filter id="cartShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#FFD600" floodOpacity="0.3"/>
      </filter>
    </defs>
    <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" stroke="url(#cartGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#cartShadow)"/>
    <line x1="3" y1="6" x2="21" y2="6" stroke="url(#cartGrad)" strokeWidth="1.5"/>
    <path d="M16 10a4 4 0 0 1-8 0" stroke="url(#cartGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    {count > 0 && (
      <circle cx="18" cy="6" r="5" fill="#FF3B30"/>
    )}
  </svg>
);

// Offers Icon - Luxury Premium
export const OffersIcon = ({ size = 24, color = '#FFD600' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="offerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFD600"/>
        <stop offset="100%" stopColor="#D4AF37"/>
      </linearGradient>
      <filter id="offerShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#FFD600" floodOpacity="0.3"/>
      </filter>
    </defs>
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" stroke="url(#offerGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#offerShadow)"/>
    <path d="M12 8v8" stroke="url(#offerGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M8 12h8" stroke="url(#offerGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <circle cx="12" cy="12" r="3" stroke="url(#offerGrad)" strokeWidth="1" fill="none" opacity="0.3"/>
  </svg>
);

// Notifications Icon - Luxury Premium
export const NotificationsIcon = ({ size = 24, color = '#FFD600', hasUnread = false }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="notifGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFD600"/>
        <stop offset="100%" stopColor="#FF9500"/>
      </linearGradient>
      <filter id="notifShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#FFD600" floodOpacity="0.25"/>
      </filter>
    </defs>
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" stroke="url(#notifGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#notifShadow)"/>
    <path d="M13.73 21a2 2 0 0 1-3.46 0" stroke="url(#notifGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M2 8c0-2.2.7-4.3 2-6" stroke="url(#notifGrad)" strokeWidth="1" strokeLinecap="round" opacity="0.3"/>
    <path d="M22 8a10 10 0 0 0-2-6" stroke="url(#notifGrad)" strokeWidth="1" strokeLinecap="round" opacity="0.3"/>
    {hasUnread && (
      <circle cx="18" cy="6" r="4" fill="#FF3B30"/>
    )}
  </svg>
);

// Profile Icon - Luxury Premium
export const ProfileIcon = ({ size = 24, color = '#FFD600' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="profileGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFD600"/>
        <stop offset="100%" stopColor="#D4AF37"/>
      </linearGradient>
      <filter id="profileShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#FFD600" floodOpacity="0.25"/>
      </filter>
    </defs>
    <circle cx="12" cy="8" r="4" stroke="url(#profileGrad)" strokeWidth="1.5" fill="none" filter="url(#profileShadow)"/>
    <path d="M4 20c0-4.4 3.6-8 8-8s8 3.6 8 8" stroke="url(#profileGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <circle cx="12" cy="12" r="9" stroke="url(#profileGrad)" strokeWidth="1" fill="none" opacity="0.2"/>
  </svg>
);

// Location Icon - Luxury Premium
export const LocationIcon = ({ size = 24, color = '#FFD600' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="locGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFD600"/>
        <stop offset="100%" stopColor="#FF3B30"/>
      </linearGradient>
      <filter id="locShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#FFD600" floodOpacity="0.25"/>
      </filter>
    </defs>
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" stroke="url(#locGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#locShadow)"/>
    <circle cx="12" cy="10" r="3" stroke="url(#locGrad)" strokeWidth="1.5" fill="none"/>
    <circle cx="12" cy="10" r="1.5" fill="url(#locGrad)" opacity="0.5"/>
  </svg>
);

// Orders Icon - Luxury Premium
export const OrdersIcon = ({ size = 24, color = '#FFD600' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="orderGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFD600"/>
        <stop offset="100%" stopColor="#00A651"/>
      </linearGradient>
      <filter id="orderShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#FFD600" floodOpacity="0.25"/>
      </filter>
    </defs>
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="url(#orderGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#orderShadow)"/>
    <polyline points="14 2 14 8 20 8" stroke="url(#orderGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <line x1="16" y1="13" x2="8" y2="13" stroke="url(#orderGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <line x1="16" y1="17" x2="8" y2="17" stroke="url(#orderGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <polyline points="10 9 9 9 8 9" stroke="url(#orderGrad)" strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);

// Tracking Icon - Luxury Premium
export const TrackingIcon = ({ size = 24, color = '#FFD600' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="trackGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFD600"/>
        <stop offset="100%" stopColor="#00A651"/>
      </linearGradient>
      <filter id="trackShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#FFD600" floodOpacity="0.25"/>
      </filter>
    </defs>
    <circle cx="12" cy="12" r="9" stroke="url(#trackGrad)" strokeWidth="1.5" fill="none" filter="url(#trackShadow)"/>
    <path d="M12 7v5l3 3" stroke="url(#trackGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <circle cx="12" cy="12" r="2" fill="url(#trackGrad)" opacity="0.5"/>
    <path d="M12 3v2" stroke="url(#trackGrad)" strokeWidth="1" strokeLinecap="round" opacity="0.4"/>
    <path d="M12 19v2" stroke="url(#trackGrad)" strokeWidth="1" strokeLinecap="round" opacity="0.4"/>
    <path d="M3 12h2" stroke="url(#trackGrad)" strokeWidth="1" strokeLinecap="round" opacity="0.4"/>
    <path d="M19 12h2" stroke="url(#trackGrad)" strokeWidth="1" strokeLinecap="round" opacity="0.4"/>
  </svg>
);

// Wishlist Icon - Luxury Premium
export const WishlistIcon = ({ size = 24, color = '#FFD600', isFilled = false }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="wishGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFD600"/>
        <stop offset="100%" stopColor="#FF3B30"/>
      </linearGradient>
      <filter id="wishShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#FF3B30" floodOpacity="0.2"/>
      </filter>
    </defs>
    <path 
      d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" 
      stroke="url(#wishGrad)" 
      strokeWidth="1.5" 
      strokeLinecap="round" 
      strokeLinejoin="round"
      fill={isFilled ? "url(#wishGrad)" : "none"}
      filter="url(#wishShadow)"
    />
    {isFilled && (
      <path d="M12 8v8" stroke="white" strokeWidth="1" strokeLinecap="round" opacity="0.5"/>
    )}
  </svg>
);

// Wallet Icon - Luxury Premium
export const WalletIcon = ({ size = 24, color = '#FFD600' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="walletGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFD600"/>
        <stop offset="100%" stopColor="#D4AF37"/>
      </linearGradient>
      <filter id="walletShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#FFD600" floodOpacity="0.25"/>
      </filter>
    </defs>
    <path d="M20 12V8H6a2 2 0 0 1-2-2 2 2 0 0 1 2-2h12v4" stroke="url(#walletGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#walletShadow)"/>
    <path d="M20 12v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8" stroke="url(#walletGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <circle cx="16" cy="14" r="2" stroke="url(#walletGrad)" strokeWidth="1.5" fill="none"/>
    <path d="M20 10h-4" stroke="url(#walletGrad)" strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);

// Settings Icon - Luxury Premium
export const SettingsIcon = ({ size = 24, color = '#FFD600' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="settingsGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFD600"/>
        <stop offset="100%" stopColor="#8B8B8B"/>
      </linearGradient>
      <filter id="settingsShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#FFD600" floodOpacity="0.2"/>
      </filter>
    </defs>
    <circle cx="12" cy="12" r="3" stroke="url(#settingsGrad)" strokeWidth="1.5" fill="none" filter="url(#settingsShadow)"/>
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" stroke="url(#settingsGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#settingsShadow)"/>
  </svg>
);

// Dark Mode Icon - Luxury Premium
export const DarkModeIcon = ({ size = 24, color = '#FFD600' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="darkGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFD600"/>
        <stop offset="100%" stopColor="#1A1A2E"/>
      </linearGradient>
      <filter id="darkShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#FFD600" floodOpacity="0.25"/>
      </filter>
    </defs>
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" stroke="url(#darkGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#darkShadow)"/>
    <circle cx="12" cy="12" r="3" stroke="url(#darkGrad)" strokeWidth="1" fill="none" opacity="0.3"/>
    <path d="M12 5V3" stroke="url(#darkGrad)" strokeWidth="1" strokeLinecap="round" opacity="0.4"/>
    <path d="M12 21v-2" stroke="url(#darkGrad)" strokeWidth="1" strokeLinecap="round" opacity="0.4"/>
    <path d="M5 12H3" stroke="url(#darkGrad)" strokeWidth="1" strokeLinecap="round" opacity="0.4"/>
    <path d="M21 12h-2" stroke="url(#darkGrad)" strokeWidth="1" strokeLinecap="round" opacity="0.4"/>
  </svg>
);

// Security Icon - Luxury Premium
export const SecurityIcon = ({ size = 24, color = '#FFD600' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="securityGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#00A651"/>
        <stop offset="100%" stopColor="#FFD600"/>
      </linearGradient>
      <filter id="securityShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#00A651" floodOpacity="0.25"/>
      </filter>
    </defs>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="url(#securityGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#securityShadow)"/>
    <path d="M9 12l2 2 4-4" stroke="url(#securityGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <circle cx="12" cy="12" r="5" stroke="url(#securityGrad)" strokeWidth="1" fill="none" opacity="0.2"/>
  </svg>
);

// Rewards Icon - Luxury Premium
export const RewardsIcon = ({ size = 24, color = '#FFD600' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="rewardGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFD600"/>
        <stop offset="50%" stopColor="#D4AF37"/>
        <stop offset="100%" stopColor="#FFD600"/>
      </linearGradient>
      <filter id="rewardShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#FFD600" floodOpacity="0.3"/>
      </filter>
    </defs>
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" stroke="url(#rewardGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#rewardShadow)"/>
    <circle cx="12" cy="12" r="2" fill="url(#rewardGrad)" opacity="0.5"/>
    <path d="M12 7v5" stroke="url(#rewardGrad)" strokeWidth="1" strokeLinecap="round" opacity="0.3"/>
  </svg>
);

// Membership Icon - Luxury Premium
export const MembershipIcon = ({ size = 24, color = '#FFD600' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="memberGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#D4AF37"/>
        <stop offset="100%" stopColor="#FFD600"/>
      </linearGradient>
      <filter id="memberShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#D4AF37" floodOpacity="0.3"/>
      </filter>
    </defs>
    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" stroke="url(#memberGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#memberShadow)"/>
    <circle cx="12" cy="12" r="4" stroke="url(#memberGrad)" strokeWidth="1" fill="none" opacity="0.3"/>
    <path d="M12 8v8" stroke="url(#memberGrad)" strokeWidth="1" strokeLinecap="round" opacity="0.3"/>
  </svg>
);

// Customer Support Icon - Luxury Premium
export const SupportIcon = ({ size = 24, color = '#FFD600' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="supportGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFD600"/>
        <stop offset="100%" stopColor="#00A651"/>
      </linearGradient>
      <filter id="supportShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#FFD600" floodOpacity="0.25"/>
      </filter>
    </defs>
    <path d="M18 10a6 6 0 0 0-12 0v4" stroke="url(#supportGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#supportShadow)"/>
    <path d="M6 14v4a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-4" stroke="url(#supportGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <path d="M12 2v2" stroke="url(#supportGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M4 14h16" stroke="url(#supportGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <circle cx="12" cy="10" r="2" fill="url(#supportGrad)" opacity="0.5"/>
  </svg>
);

// Delivery Partner Icon - Luxury Premium
export const DeliveryPartnerIcon = ({ size = 24, color = '#FFD600' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="deliverGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFD600"/>
        <stop offset="100%" stopColor="#00A651"/>
      </linearGradient>
      <filter id="deliverShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#FFD600" floodOpacity="0.25"/>
      </filter>
    </defs>
    <circle cx="12" cy="8" r="4" stroke="url(#deliverGrad)" strokeWidth="1.5" fill="none" filter="url(#deliverShadow)"/>
    <path d="M4 20c0-4.4 3.6-8 8-8s8 3.6 8 8" stroke="url(#deliverGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <path d="M12 4v8" stroke="url(#deliverGrad)" strokeWidth="1" strokeLinecap="round" opacity="0.3"/>
    <circle cx="12" cy="12" r="8" stroke="url(#deliverGrad)" strokeWidth="1" fill="none" opacity="0.15"/>
  </svg>
);

// Coupons Icon - Luxury Premium
export const CouponsIcon = ({ size = 24, color = '#FFD600' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="couponGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFD600"/>
        <stop offset="100%" stopColor="#D4AF37"/>
      </linearGradient>
      <filter id="couponShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#FFD600" floodOpacity="0.25"/>
      </filter>
    </defs>
    <path d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3a2 2 0 0 0 0-4V6z" stroke="url(#couponGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#couponShadow)"/>
    <line x1="12" y1="6" x2="12" y2="18" stroke="url(#couponGrad)" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="4 2"/>
    <path d="M9 12h.01" stroke="url(#couponGrad)" strokeWidth="2" strokeLinecap="round"/>
    <path d="M15 12h.01" stroke="url(#couponGrad)" strokeWidth="2" strokeLinecap="round"/>
  </svg>
);

// Recently Viewed Icon - Luxury Premium
export const RecentlyViewedIcon = ({ size = 24, color = '#FFD600' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="recentGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFD600"/>
        <stop offset="100%" stopColor="#8B8B8B"/>
      </linearGradient>
      <filter id="recentShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#FFD600" floodOpacity="0.2"/>
      </filter>
    </defs>
    <circle cx="12" cy="12" r="9" stroke="url(#recentGrad)" strokeWidth="1.5" fill="none" filter="url(#recentShadow)"/>
    <polyline points="12 7 12 12 16 14" stroke="url(#recentGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M12 3v2" stroke="url(#recentGrad)" strokeWidth="1" strokeLinecap="round" opacity="0.3"/>
    <path d="M12 19v2" stroke="url(#recentGrad)" strokeWidth="1" strokeLinecap="round" opacity="0.3"/>
    <path d="M3 12h2" stroke="url(#recentGrad)" strokeWidth="1" strokeLinecap="round" opacity="0.3"/>
    <path d="M19 12h2" stroke="url(#recentGrad)" strokeWidth="1" strokeLinecap="round" opacity="0.3"/>
  </svg>
);

// Recommended Icon - Luxury Premium
export const RecommendedIcon = ({ size = 24, color = '#FFD600' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="recGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFD600"/>
        <stop offset="100%" stopColor="#00A651"/>
      </linearGradient>
      <filter id="recShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#FFD600" floodOpacity="0.25"/>
      </filter>
    </defs>
    <path d="M12 2L2 7l10 5 10-5-10-5z" stroke="url(#recGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#recShadow)"/>
    <path d="M2 17l10 5 10-5" stroke="url(#recGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <path d="M2 12l10 5 10-5" stroke="url(#recGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <circle cx="12" cy="12" r="2" fill="url(#recGrad)" opacity="0.5"/>
    <path d="M12 7v5" stroke="url(#recGrad)" strokeWidth="1" strokeDasharray="2 2" opacity="0.3"/>
  </svg>
);

// Language Icon - Luxury Premium
export const LanguageIcon = ({ size = 24, color = '#FFD600' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="langGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFD600"/>
        <stop offset="100%" stopColor="#3B82F6"/>
      </linearGradient>
      <filter id="langShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#FFD600" floodOpacity="0.2"/>
      </filter>
    </defs>
    <circle cx="12" cy="12" r="9" stroke="url(#langGrad)" strokeWidth="1.5" fill="none" filter="url(#langShadow)"/>
    <path d="M12 3c-2 3-3 6-3 9s1 6 3 9" stroke="url(#langGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M12 3c2 3 3 6 3 9s-1 6-3 9" stroke="url(#langGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <line x1="3" y1="12" x2="21" y2="12" stroke="url(#langGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <line x1="5" y1="7" x2="19" y2="7" stroke="url(#langGrad)" strokeWidth="1" strokeLinecap="round" opacity="0.4"/>
    <line x1="5" y1="17" x2="19" y2="17" stroke="url(#langGrad)" strokeWidth="1" strokeLinecap="round" opacity="0.4"/>
  </svg>
);

// Payment Icon - Luxury Premium
export const PaymentIcon = ({ size = 24, color = '#FFD600' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="payGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFD600"/>
        <stop offset="100%" stopColor="#00A651"/>
      </linearGradient>
      <filter id="payShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#FFD600" floodOpacity="0.25"/>
      </filter>
    </defs>
    <rect x="2" y="5" width="20" height="14" rx="3" stroke="url(#payGrad)" strokeWidth="1.5" fill="none" filter="url(#payShadow)"/>
    <line x1="2" y1="10" x2="22" y2="10" stroke="url(#payGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <line x1="6" y1="15" x2="10" y2="15" stroke="url(#payGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <circle cx="16" cy="15" r="2" stroke="url(#payGrad)" strokeWidth="1" fill="none" opacity="0.5"/>
  </svg>
);

// Credit Card Icon - Luxury Premium
export const CreditCardIcon = ({ size = 24, color = '#FFD600' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="cardGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#D4AF37"/>
        <stop offset="100%" stopColor="#FFD600"/>
      </linearGradient>
      <filter id="cardShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#D4AF37" floodOpacity="0.3"/>
      </filter>
    </defs>
    <rect x="3" y="5" width="18" height="14" rx="3" stroke="url(#cardGrad)" strokeWidth="1.5" fill="none" filter="url(#cardShadow)"/>
    <line x1="3" y1="10" x2="21" y2="10" stroke="url(#cardGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <line x1="7" y1="15" x2="10" y2="15" stroke="url(#cardGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <circle cx="16" cy="15" r="1.5" stroke="url(#cardGrad)" strokeWidth="1" fill="none"/>
    <path d="M18 5v-1a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v1" stroke="url(#cardGrad)" strokeWidth="1" strokeLinecap="round" opacity="0.3"/>
  </svg>
);

// Cash Icon - Luxury Premium
export const CashIcon = ({ size = 24, color = '#FFD600' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="cashGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#00A651"/>
        <stop offset="100%" stopColor="#FFD600"/>
      </linearGradient>
      <filter id="cashShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#00A651" floodOpacity="0.25"/>
      </filter>
    </defs>
    <rect x="3" y="6" width="18" height="12" rx="2" stroke="url(#cashGrad)" strokeWidth="1.5" fill="none" filter="url(#cashShadow)"/>
    <circle cx="12" cy="12" r="3" stroke="url(#cashGrad)" strokeWidth="1.5" fill="none"/>
    <path d="M12 10v4" stroke="url(#cashGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M7 9v6" stroke="url(#cashGrad)" strokeWidth="1" strokeLinecap="round" opacity="0.4"/>
    <path d="M17 9v6" stroke="url(#cashGrad)" strokeWidth="1" strokeLinecap="round" opacity="0.4"/>
  </svg>
);

// UPI Icon - Luxury Premium
export const UPIIcon = ({ size = 24, color = '#FFD600' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="upiGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#3B82F6"/>
        <stop offset="100%" stopColor="#FFD600"/>
      </linearGradient>
      <filter id="upiShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#3B82F6" floodOpacity="0.25"/>
      </filter>
    </defs>
    <path d="M12 2v20" stroke="url(#upiGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#upiShadow)"/>
    <path d="M2 12h20" stroke="url(#upiGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <circle cx="12" cy="12" r="4" stroke="url(#upiGrad)" strokeWidth="1.5" fill="none"/>
    <circle cx="12" cy="12" r="2" fill="url(#upiGrad)" opacity="0.5"/>
    <path d="M12 4v4" stroke="url(#upiGrad)" strokeWidth="1" strokeLinecap="round" opacity="0.4"/>
    <path d="M12 16v4" stroke="url(#upiGrad)" strokeWidth="1" strokeLinecap="round" opacity="0.4"/>
  </svg>
);

// Reviews Icon - Luxury Premium
export const ReviewsIcon = ({ size = 24, color = '#FFD600' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="reviewGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFD600"/>
        <stop offset="100%" stopColor="#FF9500"/>
      </linearGradient>
      <filter id="reviewShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#FFD600" floodOpacity="0.25"/>
      </filter>
    </defs>
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10z" stroke="url(#reviewGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#reviewShadow)"/>
    <line x1="9" y1="10" x2="15" y2="10" stroke="url(#reviewGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <line x1="9" y1="14" x2="13" y2="14" stroke="url(#reviewGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <circle cx="12" cy="12" r="8" stroke="url(#reviewGrad)" strokeWidth="1" fill="none" opacity="0.15"/>
  </svg>
);

// Ratings Icon - Luxury Premium
export const RatingsIcon = ({ size = 24, color = '#FFD600' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="ratingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFD600"/>
        <stop offset="100%" stopColor="#D4AF37"/>
      </linearGradient>
      <filter id="ratingShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#FFD600" floodOpacity="0.3"/>
      </filter>
    </defs>
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" stroke="url(#ratingGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#ratingShadow)"/>
    <path d="M12 7v10" stroke="url(#ratingGrad)" strokeWidth="1" strokeLinecap="round" opacity="0.3"/>
    <path d="M7 12h10" stroke="url(#ratingGrad)" strokeWidth="1" strokeLinecap="round" opacity="0.3"/>
  </svg>
);

// Logout Icon - Luxury Premium
export const LogoutIcon = ({ size = 24, color = '#FFD600' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="logoutGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FF3B30"/>
        <stop offset="100%" stopColor="#FFD600"/>
      </linearGradient>
      <filter id="logoutShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#FF3B30" floodOpacity="0.2"/>
      </filter>
    </defs>
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" stroke="url(#logoutGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#logoutShadow)"/>
    <polyline points="16 17 21 12 16 7" stroke="url(#logoutGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <line x1="21" y1="12" x2="9" y2="12" stroke="url(#logoutGrad)" strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);

// ============================================
// CATEGORY ICONS - Luxury Premium
// ============================================

// Groceries Icon - Luxury Premium
export const GroceriesIcon = ({ size = 24, color = '#FFD600' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="grocGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFD600"/>
        <stop offset="100%" stopColor="#00A651"/>
      </linearGradient>
      <filter id="grocShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#FFD600" floodOpacity="0.25"/>
      </filter>
    </defs>
    <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" stroke="url(#grocGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#grocShadow)"/>
    <line x1="3" y1="6" x2="21" y2="6" stroke="url(#grocGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M16 10a4 4 0 0 1-8 0" stroke="url(#grocGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <circle cx="12" cy="12" r="2" fill="url(#grocGrad)" opacity="0.3"/>
  </svg>
);

// Fresh Fruits Icon - Luxury Premium
export const FreshFruitsIcon = ({ size = 24, color = '#FFD600' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="fruitGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FF3B30"/>
        <stop offset="100%" stopColor="#FFD600"/>
      </linearGradient>
      <filter id="fruitShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#FF3B30" floodOpacity="0.25"/>
      </filter>
    </defs>
    <circle cx="12" cy="13" r="7" stroke="url(#fruitGrad)" strokeWidth="1.5" fill="none" filter="url(#fruitShadow)"/>
    <path d="M12 6v-2" stroke="url(#fruitGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M12 6c0-2 1-3 3-3" stroke="url(#fruitGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <circle cx="12" cy="13" r="3" stroke="url(#fruitGrad)" strokeWidth="1" fill="none" opacity="0.3"/>
  </svg>
);

// Vegetables Icon - Luxury Premium
export const VegetablesIcon = ({ size = 24, color = '#FFD600' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="vegGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#00A651"/>
        <stop offset="100%" stopColor="#FFD600"/>
      </linearGradient>
      <filter id="vegShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#00A651" floodOpacity="0.25"/>
      </filter>
    </defs>
    <path d="M12 22c4.97 0 9-4.03 9-9V7c0-4.97-4.03-9-9-9S3 2.03 3 7v6c0 4.97 4.03 9 9 9z" stroke="url(#vegGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#vegShadow)"/>
    <path d="M12 8v8" stroke="url(#vegGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M8 12h8" stroke="url(#vegGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M12 2v2" stroke="url(#vegGrad)" strokeWidth="1" strokeLinecap="round" opacity="0.4"/>
    <path d="M12 20v2" stroke="url(#vegGrad)" strokeWidth="1" strokeLinecap="round" opacity="0.4"/>
  </svg>
);

// Dairy Icon - Luxury Premium
export const DairyIcon = ({ size = 24, color = '#FFD600' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="dairyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#74C0FC"/>
        <stop offset="100%" stopColor="#FFD600"/>
      </linearGradient>
      <filter id="dairyShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#74C0FC" floodOpacity="0.25"/>
      </filter>
    </defs>
    <path d="M8 2h8l4 10v10H4V12l4-10z" stroke="url(#dairyGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#dairyShadow)"/>
    <line x1="8" y1="2" x2="8" y2="12" stroke="url(#dairyGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <line x1="16" y1="2" x2="16" y2="12" stroke="url(#dairyGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <line x1="4" y1="12" x2="20" y2="12" stroke="url(#dairyGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <circle cx="12" cy="8" r="2" fill="url(#dairyGrad)" opacity="0.3"/>
  </svg>
);

// Bakery Icon - Luxury Premium
export const BakeryIcon = ({ size = 24, color = '#FFD600' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="bakeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFD600"/>
        <stop offset="100%" stopColor="#D4AF37"/>
      </linearGradient>
      <filter id="bakeShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#FFD600" floodOpacity="0.25"/>
      </filter>
    </defs>
    <path d="M18.5 4c-1.5 0-3 1-3.5 2.5C14 5 12.5 4 11 4c-3 0-5 2-5 5 0 2 1 3 2 4l1 8h8l1-8c1-1 2-2 2-4 0-3-2-5-5-5z" stroke="url(#bakeGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#bakeShadow)"/>
    <path d="M8 13h8" stroke="url(#bakeGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <circle cx="12" cy="9" r="2" stroke="url(#bakeGrad)" strokeWidth="1" fill="none" opacity="0.3"/>
  </svg>
);

// Meat Icon - Luxury Premium
export const MeatIcon = ({ size = 24, color = '#FFD600' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="meatGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FF3B30"/>
        <stop offset="100%" stopColor="#FFD600"/>
      </linearGradient>
      <filter id="meatShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#FF3B30" floodOpacity="0.25"/>
      </filter>
    </defs>
    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" stroke="url(#meatGrad)" strokeWidth="1.5" fill="none" filter="url(#meatShadow)"/>
    <path d="M12 6v8" stroke="url(#meatGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M8 10h8" stroke="url(#meatGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <circle cx="12" cy="12" r="3" stroke="url(#meatGrad)" strokeWidth="1" fill="none" opacity="0.3"/>
  </svg>
);

// Seafood Icon - Luxury Premium
export const SeafoodIcon = ({ size = 24, color = '#FFD600' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="seaGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#3B82F6"/>
        <stop offset="100%" stopColor="#00A651"/>
      </linearGradient>
      <filter id="seaShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#3B82F6" floodOpacity="0.25"/>
      </filter>
    </defs>
    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" stroke="url(#seaGrad)" strokeWidth="1.5" fill="none" filter="url(#seaShadow)"/>
    <path d="M12 6v8" stroke="url(#seaGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M8 10h8" stroke="url(#seaGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M12 14l-2 2" stroke="url(#seaGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M12 14l2 2" stroke="url(#seaGrad)" strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);

// Frozen Food Icon - Luxury Premium
export const FrozenFoodIcon = ({ size = 24, color = '#FFD600' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="frozenGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#74C0FC"/>
        <stop offset="100%" stopColor="#FFD600"/>
      </linearGradient>
      <filter id="frozenShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#74C0FC" floodOpacity="0.25"/>
      </filter>
    </defs>
    <rect x="3" y="3" width="18" height="18" rx="3" stroke="url(#frozenGrad)" strokeWidth="1.5" fill="none" filter="url(#frozenShadow)"/>
    <line x1="12" y1="3" x2="12" y2="21" stroke="url(#frozenGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <line x1="3" y1="12" x2="21" y2="12" stroke="url(#frozenGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <circle cx="12" cy="12" r="4" stroke="url(#frozenGrad)" strokeWidth="1" fill="none" opacity="0.3"/>
  </svg>
);

// Beverages Icon - Luxury Premium
export const BeveragesIcon = ({ size = 24, color = '#FFD600' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="bevGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#F06595"/>
        <stop offset="100%" stopColor="#FFD600"/>
      </linearGradient>
      <filter id="bevShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#F06595" floodOpacity="0.25"/>
      </filter>
    </defs>
    <path d="M17 8h1a4 4 0 1 0 0-8h-2" stroke="url(#bevGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#bevShadow)"/>
    <path d="M3 8h14v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V8z" stroke="url(#bevGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <line x1="6" y1="2" x2="6" y2="4" stroke="url(#bevGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <line x1="10" y1="2" x2="10" y2="4" stroke="url(#bevGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <line x1="14" y1="2" x2="14" y2="4" stroke="url(#bevGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <circle cx="10" cy="13" r="2" stroke="url(#bevGrad)" strokeWidth="1" fill="none" opacity="0.3"/>
  </svg>
);

// Snacks Icon - Luxury Premium
export const SnacksIcon = ({ size = 24, color = '#FFD600' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="snackGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FAB005"/>
        <stop offset="100%" stopColor="#FFD600"/>
      </linearGradient>
      <filter id="snackShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#FAB005" floodOpacity="0.25"/>
      </filter>
    </defs>
    <path d="M18 8h1a4 4 0 1 0 0-8h-2" stroke="url(#snackGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#snackShadow)"/>
    <path d="M2 8h16v10a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z" stroke="url(#snackGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <path d="M6 1v3" stroke="url(#snackGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M10 1v3" stroke="url(#snackGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M14 1v3" stroke="url(#snackGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <circle cx="10" cy="13" r="2" stroke="url(#snackGrad)" strokeWidth="1" fill="none" opacity="0.3"/>
  </svg>
);

// Personal Care Icon - Luxury Premium
export const PersonalCareIcon = ({ size = 24, color = '#FFD600' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="careGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#51CF66"/>
        <stop offset="100%" stopColor="#FFD600"/>
      </linearGradient>
      <filter id="careShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#51CF66" floodOpacity="0.25"/>
      </filter>
    </defs>
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" stroke="url(#careGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#careShadow)"/>
    <path d="M12 8v8" stroke="url(#careGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M8 12h8" stroke="url(#careGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <circle cx="12" cy="12" r="3" stroke="url(#careGrad)" strokeWidth="1" fill="none" opacity="0.3"/>
  </svg>
);

// Beauty Icon - Luxury Premium
export const BeautyIcon = ({ size = 24, color = '#FFD600' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="beautyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#F06595"/>
        <stop offset="100%" stopColor="#FFD600"/>
      </linearGradient>
      <filter id="beautyShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#F06595" floodOpacity="0.25"/>
      </filter>
    </defs>
    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" stroke="url(#beautyGrad)" strokeWidth="1.5" fill="none" filter="url(#beautyShadow)"/>
    <path d="M12 6v8" stroke="url(#beautyGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M8 10h8" stroke="url(#beautyGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <circle cx="12" cy="14" r="2" stroke="url(#beautyGrad)" strokeWidth="1" fill="none" opacity="0.3"/>
  </svg>
);

// Medicine Icon - Luxury Premium
export const MedicineIcon = ({ size = 24, color = '#FFD600' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="medGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FF3B30"/>
        <stop offset="100%" stopColor="#FFD600"/>
      </linearGradient>
      <filter id="medShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#FF3B30" floodOpacity="0.25"/>
      </filter>
    </defs>
    <rect x="3" y="3" width="18" height="18" rx="3" stroke="url(#medGrad)" strokeWidth="1.5" fill="none" filter="url(#medShadow)"/>
    <line x1="12" y1="8" x2="12" y2="16" stroke="url(#medGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <line x1="8" y1="12" x2="16" y2="12" stroke="url(#medGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <circle cx="12" cy="12" r="4" stroke="url(#medGrad)" strokeWidth="1" fill="none" opacity="0.3"/>
  </svg>
);

// Baby Care Icon - Luxury Premium
export const BabyCareIcon = ({ size = 24, color = '#FFD600' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="babyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FF8787"/>
        <stop offset="100%" stopColor="#FFD600"/>
      </linearGradient>
      <filter id="babyShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#FF8787" floodOpacity="0.25"/>
      </filter>
    </defs>
    <circle cx="12" cy="4" r="2" stroke="url(#babyGrad)" strokeWidth="1.5" fill="none" filter="url(#babyShadow)"/>
    <path d="M8 12v8" stroke="url(#babyGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M16 12v8" stroke="url(#babyGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M6 16h12" stroke="url(#babyGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <circle cx="12" cy="10" r="6" stroke="url(#babyGrad)" strokeWidth="1" fill="none" opacity="0.2"/>
  </svg>
);

// Electronics Icon - Luxury Premium
export const ElectronicsIcon = ({ size = 24, color = '#FFD600' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="elecGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#3B82F6"/>
        <stop offset="100%" stopColor="#FFD600"/>
      </linearGradient>
      <filter id="elecShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#3B82F6" floodOpacity="0.25"/>
      </filter>
    </defs>
    <rect x="4" y="4" width="16" height="12" rx="2" stroke="url(#elecGrad)" strokeWidth="1.5" fill="none" filter="url(#elecShadow)"/>
    <line x1="8" y1="20" x2="16" y2="20" stroke="url(#elecGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <line x1="12" y1="16" x2="12" y2="20" stroke="url(#elecGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <circle cx="12" cy="10" r="2" stroke="url(#elecGrad)" strokeWidth="1" fill="none" opacity="0.3"/>
  </svg>
);

// Checkout Icon - Luxury Premium
export const CheckoutIcon = ({ size = 24, color = '#FFD600' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="checkoutGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#00A651"/>
        <stop offset="100%" stopColor="#FFD600"/>
      </linearGradient>
      <filter id="checkoutShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#00A651" floodOpacity="0.25"/>
      </filter>
    </defs>
    <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" stroke="url(#checkoutGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#checkoutShadow)"/>
    <line x1="3" y1="6" x2="21" y2="6" stroke="url(#checkoutGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M9 12l2 2 4-4" stroke="url(#checkoutGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <circle cx="12" cy="12" r="2" fill="url(#checkoutGrad)" opacity="0.3"/>
  </svg>
);

// Maps Icon - Luxury Premium
export const MapsIcon = ({ size = 24, color = '#FFD600' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="mapsGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFD600"/>
        <stop offset="100%" stopColor="#00A651"/>
      </linearGradient>
      <filter id="mapsShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#FFD600" floodOpacity="0.25"/>
      </filter>
    </defs>
    <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6" stroke="url(#mapsGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#mapsShadow)"/>
    <line x1="8" y1="2" x2="8" y2="18" stroke="url(#mapsGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <line x1="16" y1="6" x2="16" y2="22" stroke="url(#mapsGrad)" strokeWidth="1.5" strokeLinecap="round"/>
    <circle cx="12" cy="12" r="3" stroke="url(#mapsGrad)" strokeWidth="1" fill="none" opacity="0.3"/>
  </svg>
);
