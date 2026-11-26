// ============================================
// PREMIUM ICON SYSTEM - MASTER INDEX
// Export all 3 design concepts from a single entry point
// ============================================

// Concept 1: Luxury Premium (3D + Glassmorphism + Neumorphism)
export * as LuxuryIcons from './concept-1-luxury/svg/LuxuryIcons';

// Concept 2: Minimal Modern (Clean, Apple-style)
export * as MinimalIcons from './concept-2-minimal/svg/MinimalIcons';

// Concept 3: Futuristic AI Commerce (Neon + Glow effects)
export * as FuturisticIcons from './concept-3-futuristic/svg/FuturisticIcons';

// Individual icon exports for tree-shaking
export {
  HomeIcon as LuxuryHomeIcon,
  CartIcon as LuxuryCartIcon,
  SearchIcon as LuxurySearchIcon,
  // ... add more as needed
} from './concept-1-luxury/svg/LuxuryIcons';

export {
  HomeIcon as MinimalHomeIcon,
  CartIcon as MinimalCartIcon,
  SearchIcon as MinimalSearchIcon,
  // ... add more as needed
} from './concept-2-minimal/svg/MinimalIcons';

export {
  HomeIcon as FuturisticHomeIcon,
  CartIcon as FuturisticCartIcon,
  SearchIcon as FuturisticSearchIcon,
  // ... add more as needed
} from './concept-3-futuristic/svg/FuturisticIcons';

// Default export for convenience
export { default as IconShowcase } from './IconShowcase';
