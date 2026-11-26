import React from 'react';

// ============================================
// CONCEPT 3: FUTURISTIC AI COMMERCE
// Bold, dynamic, intelligent. Think Tesla UI meets Spotify.
// ============================================

// Home Icon - Futuristic AI
export const HomeIcon = ({ size = 24, color = '#00FF88' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="f-homeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#00FF88"/>
        <stop offset="100%" stopColor="#00D4FF"/>
      </linearGradient>
      <filter id="f-homeGlow">
        <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <path 
      d="M3 9.5L12 3l9 6.5v9.5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9.5z" 
      stroke="url(#f-homeGrad)" 
      strokeWidth="1.5" 
      strokeLinecap="round" 
      strokeLinejoin="round"
      fill="none"
      filter="url(#f-homeGlow)"
    />
    <path 
      d="M9 22V12h6v10" 
      stroke="url(#f-homeGrad)" 
      strokeWidth="1.5" 
      strokeLinecap="round" 
      strokeLinejoin="round"
      fill="none"
      filter="url(#f-homeGlow)"
    />
    <circle cx="12" cy="12" r="1.5" fill="url(#f-homeGrad)" filter="url(#f-homeGlow)"/>
  </svg>
);

// Categories Icon - Futuristic AI
export const CategoriesIcon = ({ size = 24, color = '#00FF88' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="f-catGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#00FF88"/>
        <stop offset="100%" stopColor="#00D4FF"/>
      </linearGradient>
      <filter id="f-catGlow">
        <feGaussianBlur stdDeviation="1" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <rect x="3" y="3" width="7" height="7" rx="2" stroke="url(#f-catGrad)" strokeWidth="1.5" fill="none" filter="url(#f-catGlow)"/>
    <rect x="14" y="3" width="7" height="7" rx="2" stroke="url(#f-catGrad)" strokeWidth="1.5" fill="none" filter="url(#f-catGlow)"/>
    <rect x="3" y="14" width="7" height="7" rx="2" stroke="url(#f-catGrad)" strokeWidth="1.5" fill="none" filter="url(#f-catGlow)"/>
    <rect x="14" y="14" width="7" height="7" rx="2" stroke="url(#f-catGrad)" strokeWidth="1.5" fill="none" filter="url(#f-catGlow)"/>
    <circle cx="6.5" cy="6.5" r="1" fill="url(#f-catGrad)" filter="url(#f-catGlow)"/>
    <circle cx="17.5" cy="6.5" r="1" fill="url(#f-catGrad)" filter="url(#f-catGlow)"/>
    <circle cx="6.5" cy="17.5" r="1" fill="url(#f-catGrad)" filter="url(#f-catGlow)"/>
    <circle cx="17.5" cy="17.5" r="1" fill="url(#f-catGrad)" filter="url(#f-catGlow)"/>
  </svg>
);

// Search Icon - Futuristic AI
export const SearchIcon = ({ size = 24, color = '#00FF88' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="f-searchGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#00FF88"/>
        <stop offset="100%" stopColor="#00D4FF"/>
      </linearGradient>
      <filter id="f-searchGlow">
        <feGaussianBlur stdDeviation="1" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <circle cx="11" cy="11" r="7" stroke="url(#f-searchGrad)" strokeWidth="1.5" fill="none" filter="url(#f-searchGlow)"/>
    <path d="M20 20l-4.35-4.35" stroke="url(#f-searchGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" filter="url(#f-searchGlow)"/>
    <circle cx="11" cy="11" r="3" stroke="url(#f-searchGrad)" strokeWidth="1" fill="none" opacity="0.5"/>
  </svg>
);

// Voice Search Icon - Futuristic AI
export const VoiceSearchIcon = ({ size = 24, color = '#00FF88' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="f-voiceGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#00FF88"/>
        <stop offset="100%" stopColor="#00D4FF"/>
      </linearGradient>
      <filter id="f-voiceGlow">
        <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <rect x="9" y="3" width="6" height="10" rx="3" stroke="url(#f-voiceGrad)" strokeWidth="1.5" fill="none" filter="url(#f-voiceGlow)"/>
    <path d="M12 13v4" stroke="url(#f-voiceGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-voiceGlow)"/>
    <path d="M8 17a4 4 0 0 0 8 0" stroke="url(#f-voiceGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" filter="url(#f-voiceGlow)"/>
    <line x1="6" y1="11" x2="6" y2="13" stroke="url(#f-voiceGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-voiceGlow)"/>
    <line x1="18" y1="11" x2="18" y2="13" stroke="url(#f-voiceGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-voiceGlow)"/>
    <line x1="4" y1="9" x2="4" y2="15" stroke="url(#f-voiceGrad)" strokeWidth="1.5" strokeLinecap="round" opacity="0.4"/>
    <line x1="20" y1="9" x2="20" y2="15" stroke="url(#f-voiceGrad)" strokeWidth="1.5" strokeLinecap="round" opacity="0.4"/>
  </svg>
);

// AI Assistant Icon - Futuristic AI
export const AIAssistantIcon = ({ size = 24, color = '#00FF88' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="f-aiGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#00FF88"/>
        <stop offset="50%" stopColor="#00D4FF"/>
        <stop offset="100%" stopColor="#A855F7"/>
      </linearGradient>
      <filter id="f-aiGlow">
        <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <path d="M12 2L2 7l10 5 10-5-10-5z" stroke="url(#f-aiGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#f-aiGlow)"/>
    <path d="M2 17l10 5 10-5" stroke="url(#f-aiGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#f-aiGlow)"/>
    <path d="M2 12l10 5 10-5" stroke="url(#f-aiGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#f-aiGlow)"/>
    <circle cx="12" cy="12" r="2" fill="url(#f-aiGrad)" filter="url(#f-aiGlow)"/>
  </svg>
);

// Cart Icon - Futuristic AI
export const CartIcon = ({ size = 24, color = '#00FF88', count = 0 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="f-cartGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#00FF88"/>
        <stop offset="100%" stopColor="#00D4FF"/>
      </linearGradient>
      <filter id="f-cartGlow">
        <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" stroke="url(#f-cartGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#f-cartGlow)"/>
    <line x1="3" y1="6" x2="21" y2="6" stroke="url(#f-cartGrad)" strokeWidth="1.5" filter="url(#f-cartGlow)"/>
    <path d="M16 10a4 4 0 0 1-8 0" stroke="url(#f-cartGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-cartGlow)"/>
    {count > 0 && (
      <circle cx="18" cy="6" r="4" fill="#FF3B30" filter="url(#f-cartGlow)"/>
    )}
  </svg>
);

// Offers Icon - Futuristic AI
export const OffersIcon = ({ size = 24, color = '#00FF88' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="f-offerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#00FF88"/>
        <stop offset="100%" stopColor="#00D4FF"/>
      </linearGradient>
      <filter id="f-offerGlow">
        <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" stroke="url(#f-offerGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#f-offerGlow)"/>
    <path d="M12 8v8" stroke="url(#f-offerGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-offerGlow)"/>
    <path d="M8 12h8" stroke="url(#f-offerGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-offerGlow)"/>
  </svg>
);

// Notifications Icon - Futuristic AI
export const NotificationsIcon = ({ size = 24, color = '#00FF88', hasUnread = false }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="f-notifGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#00FF88"/>
        <stop offset="100%" stopColor="#00D4FF"/>
      </linearGradient>
      <filter id="f-notifGlow">
        <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" stroke="url(#f-notifGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#f-notifGlow)"/>
    <path d="M13.73 21a2 2 0 0 1-3.46 0" stroke="url(#f-notifGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" filter="url(#f-notifGlow)"/>
    {hasUnread && (
      <circle cx="18" cy="6" r="4" fill="#FF3B30" filter="url(#f-notifGlow)"/>
    )}
  </svg>
);

// Profile Icon - Futuristic AI
export const ProfileIcon = ({ size = 24, color = '#00FF88' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="f-profileGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#00FF88"/>
        <stop offset="100%" stopColor="#00D4FF"/>
      </linearGradient>
      <filter id="f-profileGlow">
        <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <circle cx="12" cy="8" r="4" stroke="url(#f-profileGrad)" strokeWidth="1.5" fill="none" filter="url(#f-profileGlow)"/>
    <path d="M4 20c0-4.4 3.6-8 8-8s8 3.6 8 8" stroke="url(#f-profileGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#f-profileGlow)"/>
  </svg>
);

// Location Icon - Futuristic AI
export const LocationIcon = ({ size = 24, color = '#00FF88' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="f-locGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#00FF88"/>
        <stop offset="100%" stopColor="#00D4FF"/>
      </linearGradient>
      <filter id="f-locGlow">
        <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" stroke="url(#f-locGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#f-locGlow)"/>
    <circle cx="12" cy="10" r="3" stroke="url(#f-locGrad)" strokeWidth="1.5" fill="none" filter="url(#f-locGlow)"/>
    <circle cx="12" cy="10" r="1.5" fill="url(#f-locGrad)" filter="url(#f-locGlow)"/>
  </svg>
);

// Orders Icon - Futuristic AI
export const OrdersIcon = ({ size = 24, color = '#00FF88' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="f-orderGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#00FF88"/>
        <stop offset="100%" stopColor="#00D4FF"/>
      </linearGradient>
      <filter id="f-orderGlow">
        <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="url(#f-orderGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#f-orderGlow)"/>
    <polyline points="14 2 14 8 20 8" stroke="url(#f-orderGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" filter="url(#f-orderGlow)"/>
    <line x1="16" y1="13" x2="8" y2="13" stroke="url(#f-orderGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-orderGlow)"/>
    <line x1="16" y1="17" x2="8" y2="17" stroke="url(#f-orderGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-orderGlow)"/>
    <polyline points="10 9 9 9 8 9" stroke="url(#f-orderGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-orderGlow)"/>
  </svg>
);

// Tracking Icon - Futuristic AI
export const TrackingIcon = ({ size = 24, color = '#00FF88' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="f-trackGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#00FF88"/>
        <stop offset="100%" stopColor="#00D4FF"/>
      </linearGradient>
      <filter id="f-trackGlow">
        <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <circle cx="12" cy="12" r="9" stroke="url(#f-trackGrad)" strokeWidth="1.5" fill="none" filter="url(#f-trackGlow)"/>
    <path d="M12 7v5l3 3" stroke="url(#f-trackGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" filter="url(#f-trackGlow)"/>
    <circle cx="12" cy="12" r="2" fill="url(#f-trackGrad)" filter="url(#f-trackGlow)"/>
  </svg>
);

// Wishlist Icon - Futuristic AI
export const WishlistIcon = ({ size = 24, color = '#00FF88', isFilled = false }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="f-wishGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#00FF88"/>
        <stop offset="100%" stopColor="#FF3B30"/>
      </linearGradient>
      <filter id="f-wishGlow">
        <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <path 
      d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" 
      stroke="url(#f-wishGrad)" 
      strokeWidth="1.5" 
      strokeLinecap="round" 
      strokeLinejoin="round"
      fill={isFilled ? "url(#f-wishGrad)" : "none"}
      filter="url(#f-wishGlow)"
    />
  </svg>
);

// Wallet Icon - Futuristic AI
export const WalletIcon = ({ size = 24, color = '#00FF88' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="f-walletGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#00FF88"/>
        <stop offset="100%" stopColor="#00D4FF"/>
      </linearGradient>
      <filter id="f-walletGlow">
        <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <path d="M20 12V8H6a2 2 0 0 1-2-2 2 2 0 0 1 2-2h12v4" stroke="url(#f-walletGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#f-walletGlow)"/>
    <path d="M20 12v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8" stroke="url(#f-walletGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#f-walletGlow)"/>
    <circle cx="16" cy="14" r="2" stroke="url(#f-walletGrad)" strokeWidth="1.5" fill="none" filter="url(#f-walletGlow)"/>
  </svg>
);

// Settings Icon - Futuristic AI
export const SettingsIcon = ({ size = 24, color = '#00FF88' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="f-settingsGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#00FF88"/>
        <stop offset="100%" stopColor="#00D4FF"/>
      </linearGradient>
      <filter id="f-settingsGlow">
        <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <circle cx="12" cy="12" r="3" stroke="url(#f-settingsGrad)" strokeWidth="1.5" fill="none" filter="url(#f-settingsGlow)"/>
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" stroke="url(#f-settingsGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#f-settingsGlow)"/>
  </svg>
);

// Dark Mode Icon - Futuristic AI
export const DarkModeIcon = ({ size = 24, color = '#00FF88' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="f-darkGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#00FF88"/>
        <stop offset="100%" stopColor="#A855F7"/>
      </linearGradient>
      <filter id="f-darkGlow">
        <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" stroke="url(#f-darkGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#f-darkGlow)"/>
    <circle cx="12" cy="12" r="3" stroke="url(#f-darkGrad)" strokeWidth="1" fill="none" opacity="0.5"/>
  </svg>
);

// Security Icon - Futuristic AI
export const SecurityIcon = ({ size = 24, color = '#00FF88' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="f-securityGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#00FF88"/>
        <stop offset="100%" stopColor="#00D4FF"/>
      </linearGradient>
      <filter id="f-securityGlow">
        <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="url(#f-securityGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#f-securityGlow)"/>
    <path d="M9 12l2 2 4-4" stroke="url(#f-securityGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" filter="url(#f-securityGlow)"/>
  </svg>
);

// Rewards Icon - Futuristic AI
export const RewardsIcon = ({ size = 24, color = '#00FF88' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="f-rewardGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#00FF88"/>
        <stop offset="100%" stopColor="#FFD600"/>
      </linearGradient>
      <filter id="f-rewardGlow">
        <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" stroke="url(#f-rewardGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#f-rewardGlow)"/>
    <circle cx="12" cy="12" r="2" fill="url(#f-rewardGrad)" filter="url(#f-rewardGlow)"/>
  </svg>
);

// Membership Icon - Futuristic AI
export const MembershipIcon = ({ size = 24, color = '#00FF88' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="f-memberGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFD600"/>
        <stop offset="100%" stopColor="#00FF88"/>
      </linearGradient>
      <filter id="f-memberGlow">
        <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" stroke="url(#f-memberGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#f-memberGlow)"/>
    <circle cx="12" cy="12" r="2" fill="url(#f-memberGrad)" filter="url(#f-memberGlow)"/>
  </svg>
);

// Customer Support Icon - Futuristic AI
export const SupportIcon = ({ size = 24, color = '#00FF88' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="f-supportGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#00FF88"/>
        <stop offset="100%" stopColor="#00D4FF"/>
      </linearGradient>
      <filter id="f-supportGlow">
        <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <path d="M18 10a6 6 0 0 0-12 0v4" stroke="url(#f-supportGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#f-supportGlow)"/>
    <path d="M6 14v4a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-4" stroke="url(#f-supportGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#f-supportGlow)"/>
    <path d="M12 2v2" stroke="url(#f-supportGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-supportGlow)"/>
    <path d="M4 14h16" stroke="url(#f-supportGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-supportGlow)"/>
  </svg>
);

// Delivery Partner Icon - Futuristic AI
export const DeliveryPartnerIcon = ({ size = 24, color = '#00FF88' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="f-deliverGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#00FF88"/>
        <stop offset="100%" stopColor="#00D4FF"/>
      </linearGradient>
      <filter id="f-deliverGlow">
        <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <circle cx="12" cy="8" r="4" stroke="url(#f-deliverGrad)" strokeWidth="1.5" fill="none" filter="url(#f-deliverGlow)"/>
    <path d="M4 20c0-4.4 3.6-8 8-8s8 3.6 8 8" stroke="url(#f-deliverGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#f-deliverGlow)"/>
  </svg>
);

// Coupons Icon - Futuristic AI
export const CouponsIcon = ({ size = 24, color = '#00FF88' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="f-couponGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#00FF88"/>
        <stop offset="100%" stopColor="#00D4FF"/>
      </linearGradient>
      <filter id="f-couponGlow">
        <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <path d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3a2 2 0 0 0 0-4V6z" stroke="url(#f-couponGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#f-couponGlow)"/>
    <line x1="12" y1="6" x2="12" y2="18" stroke="url(#f-couponGrad)" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="4 2" filter="url(#f-couponGlow)"/>
  </svg>
);

// Recently Viewed Icon - Futuristic AI
export const RecentlyViewedIcon = ({ size = 24, color = '#00FF88' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="f-recentGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#00FF88"/>
        <stop offset="100%" stopColor="#00D4FF"/>
      </linearGradient>
      <filter id="f-recentGlow">
        <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <circle cx="12" cy="12" r="9" stroke="url(#f-recentGrad)" strokeWidth="1.5" fill="none" filter="url(#f-recentGlow)"/>
    <polyline points="12 7 12 12 16 14" stroke="url(#f-recentGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" filter="url(#f-recentGlow)"/>
  </svg>
);

// Recommended Icon - Futuristic AI
export const RecommendedIcon = ({ size = 24, color = '#00FF88' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="f-recGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#00FF88"/>
        <stop offset="100%" stopColor="#00D4FF"/>
      </linearGradient>
      <filter id="f-recGlow">
        <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <path d="M12 2L2 7l10 5 10-5-10-5z" stroke="url(#f-recGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#f-recGlow)"/>
    <path d="M2 17l10 5 10-5" stroke="url(#f-recGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#f-recGlow)"/>
    <path d="M2 12l10 5 10-5" stroke="url(#f-recGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#f-recGlow)"/>
    <circle cx="12" cy="12" r="2" fill="url(#f-recGrad)" filter="url(#f-recGlow)"/>
  </svg>
);

// Language Icon - Futuristic AI
export const LanguageIcon = ({ size = 24, color = '#00FF88' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="f-langGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#00FF88"/>
        <stop offset="100%" stopColor="#00D4FF"/>
      </linearGradient>
      <filter id="f-langGlow">
        <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <circle cx="12" cy="12" r="9" stroke="url(#f-langGrad)" strokeWidth="1.5" fill="none" filter="url(#f-langGlow)"/>
    <path d="M12 3c-2 3-3 6-3 9s1 6 3 9" stroke="url(#f-langGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-langGlow)"/>
    <path d="M12 3c2 3 3 6 3 9s-1 6-3 9" stroke="url(#f-langGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-langGlow)"/>
    <line x1="3" y1="12" x2="21" y2="12" stroke="url(#f-langGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-langGlow)"/>
  </svg>
);

// Payment Icon - Futuristic AI
export const PaymentIcon = ({ size = 24, color = '#00FF88' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="f-payGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#00FF88"/>
        <stop offset="100%" stopColor="#00D4FF"/>
      </linearGradient>
      <filter id="f-payGlow">
        <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <rect x="2" y="5" width="20" height="14" rx="3" stroke="url(#f-payGrad)" strokeWidth="1.5" fill="none" filter="url(#f-payGlow)"/>
    <line x1="2" y1="10" x2="22" y2="10" stroke="url(#f-payGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-payGlow)"/>
    <line x1="6" y1="15" x2="10" y2="15" stroke="url(#f-payGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-payGlow)"/>
  </svg>
);

// Credit Card Icon - Futuristic AI
export const CreditCardIcon = ({ size = 24, color = '#00FF88' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="f-cardGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#00FF88"/>
        <stop offset="100%" stopColor="#00D4FF"/>
      </linearGradient>
      <filter id="f-cardGlow">
        <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <rect x="3" y="5" width="18" height="14" rx="3" stroke="url(#f-cardGrad)" strokeWidth="1.5" fill="none" filter="url(#f-cardGlow)"/>
    <line x1="3" y1="10" x2="21" y2="10" stroke="url(#f-cardGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-cardGlow)"/>
    <line x1="7" y1="15" x2="10" y2="15" stroke="url(#f-cardGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-cardGlow)"/>
  </svg>
);

// Cash Icon - Futuristic AI
export const CashIcon = ({ size = 24, color = '#00FF88' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="f-cashGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#00FF88"/>
        <stop offset="100%" stopColor="#00D4FF"/>
      </linearGradient>
      <filter id="f-cashGlow">
        <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <rect x="3" y="6" width="18" height="12" rx="2" stroke="url(#f-cashGrad)" strokeWidth="1.5" fill="none" filter="url(#f-cashGlow)"/>
    <circle cx="12" cy="12" r="3" stroke="url(#f-cashGrad)" strokeWidth="1.5" fill="none" filter="url(#f-cashGlow)"/>
    <path d="M12 10v4" stroke="url(#f-cashGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-cashGlow)"/>
  </svg>
);

// UPI Icon - Futuristic AI
export const UPIIcon = ({ size = 24, color = '#00FF88' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="f-upiGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#00FF88"/>
        <stop offset="100%" stopColor="#00D4FF"/>
      </linearGradient>
      <filter id="f-upiGlow">
        <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <path d="M12 2v20" stroke="url(#f-upiGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-upiGlow)"/>
    <path d="M2 12h20" stroke="url(#f-upiGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-upiGlow)"/>
    <circle cx="12" cy="12" r="4" stroke="url(#f-upiGrad)" strokeWidth="1.5" fill="none" filter="url(#f-upiGlow)"/>
  </svg>
);

// Reviews Icon - Futuristic AI
export const ReviewsIcon = ({ size = 24, color = '#00FF88' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="f-reviewGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#00FF88"/>
        <stop offset="100%" stopColor="#00D4FF"/>
      </linearGradient>
      <filter id="f-reviewGlow">
        <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10z" stroke="url(#f-reviewGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#f-reviewGlow)"/>
    <line x1="9" y1="10" x2="15" y2="10" stroke="url(#f-reviewGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-reviewGlow)"/>
    <line x1="9" y1="14" x2="13" y2="14" stroke="url(#f-reviewGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-reviewGlow)"/>
  </svg>
);

// Ratings Icon - Futuristic AI
export const RatingsIcon = ({ size = 24, color = '#00FF88' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="f-ratingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#00FF88"/>
        <stop offset="100%" stopColor="#FFD600"/>
      </linearGradient>
      <filter id="f-ratingGlow">
        <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" stroke="url(#f-ratingGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#f-ratingGlow)"/>
    <circle cx="12" cy="12" r="2" fill="url(#f-ratingGrad)" filter="url(#f-ratingGlow)"/>
  </svg>
);

// Logout Icon - Futuristic AI
export const LogoutIcon = ({ size = 24, color = '#00FF88' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="f-logoutGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FF3B30"/>
        <stop offset="100%" stopColor="#00FF88"/>
      </linearGradient>
      <filter id="f-logoutGlow">
        <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" stroke="url(#f-logoutGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#f-logoutGlow)"/>
    <polyline points="16 17 21 12 16 7" stroke="url(#f-logoutGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" filter="url(#f-logoutGlow)"/>
    <line x1="21" y1="12" x2="9" y2="12" stroke="url(#f-logoutGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-logoutGlow)"/>
  </svg>
);

// ============================================
// CATEGORY ICONS - Futuristic AI
// ============================================

// Groceries Icon - Futuristic AI
export const GroceriesIcon = ({ size = 24, color = '#00FF88' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="f-grocGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#00FF88"/>
        <stop offset="100%" stopColor="#00D4FF"/>
      </linearGradient>
      <filter id="f-grocGlow">
        <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" stroke="url(#f-grocGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#f-grocGlow)"/>
    <line x1="3" y1="6" x2="21" y2="6" stroke="url(#f-grocGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-grocGlow)"/>
    <path d="M16 10a4 4 0 0 1-8 0" stroke="url(#f-grocGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-grocGlow)"/>
  </svg>
);

// Fresh Fruits Icon - Futuristic AI
export const FreshFruitsIcon = ({ size = 24, color = '#00FF88' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="f-fruitGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FF3B30"/>
        <stop offset="100%" stopColor="#00FF88"/>
      </linearGradient>
      <filter id="f-fruitGlow">
        <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <circle cx="12" cy="13" r="7" stroke="url(#f-fruitGrad)" strokeWidth="1.5" fill="none" filter="url(#f-fruitGlow)"/>
    <path d="M12 6v-2" stroke="url(#f-fruitGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-fruitGlow)"/>
    <path d="M12 6c0-2 1-3 3-3" stroke="url(#f-fruitGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-fruitGlow)"/>
  </svg>
);

// Vegetables Icon - Futuristic AI
export const VegetablesIcon = ({ size = 24, color = '#00FF88' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="f-vegGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#00FF88"/>
        <stop offset="100%" stopColor="#00D4FF"/>
      </linearGradient>
      <filter id="f-vegGlow">
        <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <path d="M12 22c4.97 0 9-4.03 9-9V7c0-4.97-4.03-9-9-9S3 2.03 3 7v6c0 4.97 4.03 9 9 9z" stroke="url(#f-vegGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#f-vegGlow)"/>
    <path d="M12 8v8" stroke="url(#f-vegGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-vegGlow)"/>
    <path d="M8 12h8" stroke="url(#f-vegGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-vegGlow)"/>
  </svg>
);

// Dairy Icon - Futuristic AI
export const DairyIcon = ({ size = 24, color = '#00FF88' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="f-dairyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#74C0FC"/>
        <stop offset="100%" stopColor="#00FF88"/>
      </linearGradient>
      <filter id="f-dairyGlow">
        <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <path d="M8 2h8l4 10v10H4V12l4-10z" stroke="url(#f-dairyGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#f-dairyGlow)"/>
    <line x1="8" y1="2" x2="8" y2="12" stroke="url(#f-dairyGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-dairyGlow)"/>
    <line x1="16" y1="2" x2="16" y2="12" stroke="url(#f-dairyGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-dairyGlow)"/>
    <line x1="4" y1="12" x2="20" y2="12" stroke="url(#f-dairyGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-dairyGlow)"/>
  </svg>
);

// Bakery Icon - Futuristic AI
export const BakeryIcon = ({ size = 24, color = '#00FF88' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="f-bakeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFD600"/>
        <stop offset="100%" stopColor="#00FF88"/>
      </linearGradient>
      <filter id="f-bakeGlow">
        <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <path d="M18.5 4c-1.5 0-3 1-3.5 2.5C14 5 12.5 4 11 4c-3 0-5 2-5 5 0 2 1 3 2 4l1 8h8l1-8c1-1 2-2 2-4 0-3-2-5-5-5z" stroke="url(#f-bakeGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#f-bakeGlow)"/>
    <path d="M8 13h8" stroke="url(#f-bakeGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-bakeGlow)"/>
  </svg>
);

// Meat Icon - Futuristic AI
export const MeatIcon = ({ size = 24, color = '#00FF88' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="f-meatGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FF3B30"/>
        <stop offset="100%" stopColor="#00FF88"/>
      </linearGradient>
      <filter id="f-meatGlow">
        <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <circle cx="12" cy="12" r="9" stroke="url(#f-meatGrad)" strokeWidth="1.5" fill="none" filter="url(#f-meatGlow)"/>
    <path d="M12 6v8" stroke="url(#f-meatGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-meatGlow)"/>
    <path d="M8 10h8" stroke="url(#f-meatGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-meatGlow)"/>
  </svg>
);

// Seafood Icon - Futuristic AI
export const SeafoodIcon = ({ size = 24, color = '#00FF88' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="f-seaGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#3B82F6"/>
        <stop offset="100%" stopColor="#00FF88"/>
      </linearGradient>
      <filter id="f-seaGlow">
        <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <circle cx="12" cy="12" r="9" stroke="url(#f-seaGrad)" strokeWidth="1.5" fill="none" filter="url(#f-seaGlow)"/>
    <path d="M12 6v8" stroke="url(#f-seaGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-seaGlow)"/>
    <path d="M8 10h8" stroke="url(#f-seaGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-seaGlow)"/>
    <path d="M12 14l-2 2" stroke="url(#f-seaGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-seaGlow)"/>
    <path d="M12 14l2 2" stroke="url(#f-seaGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-seaGlow)"/>
  </svg>
);

// Frozen Food Icon - Futuristic AI
export const FrozenFoodIcon = ({ size = 24, color = '#00FF88' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="f-frozenGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#74C0FC"/>
        <stop offset="100%" stopColor="#00FF88"/>
      </linearGradient>
      <filter id="f-frozenGlow">
        <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <rect x="3" y="3" width="18" height="18" rx="3" stroke="url(#f-frozenGrad)" strokeWidth="1.5" fill="none" filter="url(#f-frozenGlow)"/>
    <line x1="12" y1="3" x2="12" y2="21" stroke="url(#f-frozenGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-frozenGlow)"/>
    <line x1="3" y1="12" x2="21" y2="12" stroke="url(#f-frozenGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-frozenGlow)"/>
  </svg>
);

// Beverages Icon - Futuristic AI
export const BeveragesIcon = ({ size = 24, color = '#00FF88' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="f-bevGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#F06595"/>
        <stop offset="100%" stopColor="#00FF88"/>
      </linearGradient>
      <filter id="f-bevGlow">
        <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <path d="M17 8h1a4 4 0 1 0 0-8h-2" stroke="url(#f-bevGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#f-bevGlow)"/>
    <path d="M3 8h14v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V8z" stroke="url(#f-bevGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#f-bevGlow)"/>
    <line x1="6" y1="2" x2="6" y2="4" stroke="url(#f-bevGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-bevGlow)"/>
    <line x1="10" y1="2" x2="10" y2="4" stroke="url(#f-bevGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-bevGlow)"/>
    <line x1="14" y1="2" x2="14" y2="4" stroke="url(#f-bevGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-bevGlow)"/>
  </svg>
);

// Snacks Icon - Futuristic AI
export const SnacksIcon = ({ size = 24, color = '#00FF88' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="f-snackGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FAB005"/>
        <stop offset="100%" stopColor="#00FF88"/>
      </linearGradient>
      <filter id="f-snackGlow">
        <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <path d="M18 8h1a4 4 0 1 0 0-8h-2" stroke="url(#f-snackGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#f-snackGlow)"/>
    <path d="M2 8h16v10a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z" stroke="url(#f-snackGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#f-snackGlow)"/>
    <path d="M6 1v3" stroke="url(#f-snackGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-snackGlow)"/>
    <path d="M10 1v3" stroke="url(#f-snackGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-snackGlow)"/>
    <path d="M14 1v3" stroke="url(#f-snackGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-snackGlow)"/>
  </svg>
);

// Personal Care Icon - Futuristic AI
export const PersonalCareIcon = ({ size = 24, color = '#00FF88' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="f-careGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#51CF66"/>
        <stop offset="100%" stopColor="#00FF88"/>
      </linearGradient>
      <filter id="f-careGlow">
        <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" stroke="url(#f-careGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#f-careGlow)"/>
    <path d="M12 8v8" stroke="url(#f-careGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-careGlow)"/>
    <path d="M8 12h8" stroke="url(#f-careGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-careGlow)"/>
  </svg>
);

// Beauty Icon - Futuristic AI
export const BeautyIcon = ({ size = 24, color = '#00FF88' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="f-beautyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#F06595"/>
        <stop offset="100%" stopColor="#00FF88"/>
      </linearGradient>
      <filter id="f-beautyGlow">
        <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <circle cx="12" cy="12" r="9" stroke="url(#f-beautyGrad)" strokeWidth="1.5" fill="none" filter="url(#f-beautyGlow)"/>
    <path d="M12 6v8" stroke="url(#f-beautyGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-beautyGlow)"/>
    <path d="M8 10h8" stroke="url(#f-beautyGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-beautyGlow)"/>
  </svg>
);

// Medicine Icon - Futuristic AI
export const MedicineIcon = ({ size = 24, color = '#00FF88' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="f-medGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FF3B30"/>
        <stop offset="100%" stopColor="#00FF88"/>
      </linearGradient>
      <filter id="f-medGlow">
        <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <rect x="3" y="3" width="18" height="18" rx="3" stroke="url(#f-medGrad)" strokeWidth="1.5" fill="none" filter="url(#f-medGlow)"/>
    <line x1="12" y1="8" x2="12" y2="16" stroke="url(#f-medGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-medGlow)"/>
    <line x1="8" y1="12" x2="16" y2="12" stroke="url(#f-medGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-medGlow)"/>
  </svg>
);

// Baby Care Icon - Futuristic AI
export const BabyCareIcon = ({ size = 24, color = '#00FF88' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="f-babyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FF8787"/>
        <stop offset="100%" stopColor="#00FF88"/>
      </linearGradient>
      <filter id="f-babyGlow">
        <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <circle cx="12" cy="4" r="2" stroke="url(#f-babyGrad)" strokeWidth="1.5" fill="none" filter="url(#f-babyGlow)"/>
    <path d="M8 12v8" stroke="url(#f-babyGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-babyGlow)"/>
    <path d="M16 12v8" stroke="url(#f-babyGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-babyGlow)"/>
    <path d="M6 16h12" stroke="url(#f-babyGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-babyGlow)"/>
  </svg>
);

// Electronics Icon - Futuristic AI
export const ElectronicsIcon = ({ size = 24, color = '#00FF88' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="f-elecGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#3B82F6"/>
        <stop offset="100%" stopColor="#00FF88"/>
      </linearGradient>
      <filter id="f-elecGlow">
        <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <rect x="4" y="4" width="16" height="12" rx="2" stroke="url(#f-elecGrad)" strokeWidth="1.5" fill="none" filter="url(#f-elecGlow)"/>
    <line x1="8" y1="20" x2="16" y2="20" stroke="url(#f-elecGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-elecGlow)"/>
    <line x1="12" y1="16" x2="12" y2="20" stroke="url(#f-elecGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-elecGlow)"/>
  </svg>
);

// Checkout Icon - Futuristic AI
export const CheckoutIcon = ({ size = 24, color = '#00FF88' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="f-checkoutGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#00FF88"/>
        <stop offset="100%" stopColor="#00D4FF"/>
      </linearGradient>
      <filter id="f-checkoutGlow">
        <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" stroke="url(#f-checkoutGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#f-checkoutGlow)"/>
    <line x1="3" y1="6" x2="21" y2="6" stroke="url(#f-checkoutGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-checkoutGlow)"/>
    <path d="M9 12l2 2 4-4" stroke="url(#f-checkoutGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" filter="url(#f-checkoutGlow)"/>
  </svg>
);

// Maps Icon - Futuristic AI
export const MapsIcon = ({ size = 24, color = '#00FF88' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="f-mapsGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#00FF88"/>
        <stop offset="100%" stopColor="#00D4FF"/>
      </linearGradient>
      <filter id="f-mapsGlow">
        <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6" stroke="url(#f-mapsGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" filter="url(#f-mapsGlow)"/>
    <line x1="8" y1="2" x2="8" y2="18" stroke="url(#f-mapsGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-mapsGlow)"/>
    <line x1="16" y1="6" x2="16" y2="22" stroke="url(#f-mapsGrad)" strokeWidth="1.5" strokeLinecap="round" filter="url(#f-mapsGlow)"/>
  </svg>
);
