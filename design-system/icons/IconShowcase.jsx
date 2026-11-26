import React, { useState } from 'react';
import * as LuxuryIcons from './concept-1-luxury/svg/LuxuryIcons';
import * as MinimalIcons from './concept-2-minimal/svg/MinimalIcons';
import * as FuturisticIcons from './concept-3-futuristic/svg/FuturisticIcons';

// ============================================
// ICON SHOWCASE - PREMIUM ICON SYSTEM
// Interactive preview of all 3 design concepts
// ============================================

const IconShowcase = () => {
  const [activeConcept, setActiveConcept] = useState('luxury');
  const [iconSize, setIconSize] = useState(48);
  const [darkMode, setDarkMode] = useState(false);

  const concepts = {
    luxury: {
      name: 'Luxury Premium',
      description: '3D + Glassmorphism + Soft Neumorphism',
      color: '#FFD600',
      icons: LuxuryIcons,
    },
    minimal: {
      name: 'Minimal Modern',
      description: 'Clean, airy, sophisticated - Apple Design Awards style',
      color: '#1A1A2E',
      icons: MinimalIcons,
    },
    futuristic: {
      name: 'Futuristic AI Commerce',
      description: 'Bold, dynamic, intelligent - Tesla UI meets Spotify',
      color: '#00FF88',
      icons: FuturisticIcons,
    },
  };

  const currentConcept = concepts[activeConcept];
  const iconList = Object.entries(currentConcept.icons).filter(([name]) => 
    name.endsWith('Icon') && name !== 'default'
  );

  const containerStyle = {
    padding: '40px',
    background: darkMode ? '#0A0A0F' : '#FAFBFC',
    minHeight: '100vh',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    transition: 'background 0.3s ease',
  };

  const headerStyle = {
    textAlign: 'center',
    marginBottom: '40px',
  };

  const titleStyle = {
    fontSize: '36px',
    fontWeight: '700',
    color: darkMode ? '#FFFFFF' : '#1A1A2E',
    marginBottom: '8px',
  };

  const subtitleStyle = {
    fontSize: '16px',
    color: darkMode ? '#6B7280' : '#6B7280',
    marginBottom: '24px',
  };

  const controlsStyle = {
    display: 'flex',
    justifyContent: 'center',
    gap: '16px',
    marginBottom: '40px',
    flexWrap: 'wrap',
  };

  const buttonStyle = (isActive) => ({
    padding: '12px 24px',
    borderRadius: '12px',
    border: 'none',
    background: isActive ? currentConcept.color : darkMode ? '#1A1A2E' : '#FFFFFF',
    color: isActive ? '#FFFFFF' : darkMode ? '#FFFFFF' : '#1A1A2E',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    boxShadow: isActive 
      ? `0 4px 12px ${currentConcept.color}40` 
      : '0 2px 8px rgba(0,0,0,0.1)',
  });

  const sizeControlStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '12px 24px',
    borderRadius: '12px',
    background: darkMode ? '#1A1A2E' : '#FFFFFF',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  };

  const gridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
    gap: '20px',
    maxWidth: '1200px',
    margin: '0 auto',
  };

  const iconCardStyle = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '24px 16px',
    borderRadius: '16px',
    background: darkMode ? '#1A1A2E' : '#FFFFFF',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
    transition: 'all 0.2s ease',
    cursor: 'pointer',
  };

  const iconNameStyle = {
    marginTop: '12px',
    fontSize: '12px',
    fontWeight: '500',
    color: darkMode ? '#9CA3AF' : '#6B7280',
    textAlign: 'center',
    wordBreak: 'break-word',
  };

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <h1 style={titleStyle}>Premium Icon System</h1>
        <p style={subtitleStyle}>
          {currentConcept.description}
        </p>
      </div>

      <div style={controlsStyle}>
        {Object.entries(concepts).map(([key, concept]) => (
          <button
            key={key}
            style={buttonStyle(activeConcept === key)}
            onClick={() => setActiveConcept(key)}
          >
            {concept.name}
          </button>
        ))}
        
        <div style={sizeControlStyle}>
          <span style={{ fontSize: '14px', fontWeight: '500', color: darkMode ? '#FFFFFF' : '#1A1A2E' }}>
            Size:
          </span>
          <input
            type="range"
            min="16"
            max="96"
            value={iconSize}
            onChange={(e) => setIconSize(Number(e.target.value))}
            style={{ width: '100px' }}
          />
          <span style={{ fontSize: '14px', fontWeight: '600', color: currentConcept.color }}>
            {iconSize}px
          </span>
        </div>

        <button
          style={buttonStyle(false)}
          onClick={() => setDarkMode(!darkMode)}
        >
          {darkMode ? '☀️ Light' : '🌙 Dark'}
        </button>
      </div>

      <div style={gridStyle}>
        {iconList.map(([name, IconComponent]) => (
          <div
            key={name}
            style={iconCardStyle}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-4px)';
              e.currentTarget.style.boxShadow = `0 8px 24px ${currentConcept.color}20`;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.08)';
            }}
          >
            <IconComponent size={iconSize} />
            <span style={iconNameStyle}>{name.replace('Icon', '')}</span>
          </div>
        ))}
      </div>

      <div style={{ textAlign: 'center', marginTop: '40px', padding: '20px' }}>
        <p style={{ fontSize: '14px', color: darkMode ? '#6B7280' : '#9CA3AF' }}>
          {iconList.length} icons in {currentConcept.name} concept
        </p>
      </div>
    </div>
  );
};

export default IconShowcase;
