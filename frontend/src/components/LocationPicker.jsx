import { useState, useEffect } from 'react';
import { useI18n } from '../i18n';

const ETHIOPIAN_CITIES = [
  { id: 'addis-ababa', nameAr: 'أديس أبابا', nameEn: 'Addis Ababa', lat: 9.145, lng: 40.4897 },
  { id: 'dire-dawa', nameAr: 'ديري داوا', nameEn: 'Dire Dawa', lat: 9.6, lng: 41.8667 },
  { id: 'mekelle', nameAr: 'ميكيلي', nameEn: 'Mekelle', lat: 13.4967, lng: 39.4692 },
  { id: 'adama', nameAr: 'أداما', nameEn: 'Adama', lat: 8.55, lng: 39.2667 },
  { id: 'awassa', nameAr: 'أواسا', nameEn: 'Awassa', lat: 7.05, lng: 38.4667 },
  { id: 'bahir-dar', nameAr: 'بحر دار', nameEn: 'Bahir Dar', lat: 11.6, lng: 37.3833 },
  { id: 'gondar', nameAr: 'جوندار', nameEn: 'Gondar', lat: 12.6, lng: 37.4667 },
  { id: 'dessie', nameAr: 'ديسي', nameEn: 'Dessie', lat: 11.1333, lng: 39.6333 },
  { id: 'jimma', nameAr: 'جيما', nameEn: 'Jimma', lat: 7.6667, lng: 36.8333 },
  { id: 'harar', nameAr: 'هرر', nameEn: 'Harar', lat: 9.3167, lng: 42.1167 },
  { id: 'jijiga', nameAr: 'جيجيغا', nameEn: 'Jijiga', lat: 9.35, lng: 42.8 },
  { id: 'shashamane', nameAr: 'شاشاماني', nameEn: 'Shashamane', lat: 7.2, lng: 38.6 },
  { id: 'bishoftu', nameAr: 'بيشوفتو', nameEn: 'Bishoftu', lat: 8.75, lng: 38.9833 },
  { id: 'arba-minch', nameAr: 'أربا مينتش', nameEn: 'Arba Minch', lat: 6.0333, lng: 37.55 },
  { id: 'hosaena', nameAr: 'هوساينا', nameEn: 'Hosaena', lat: 7.0667, lng: 37.75 },
];

const SUB_CITIES = {
  'addis-ababa': [
    { id: 'addis-ketema', nameAr: 'أديس كيتيما', nameEn: 'Addis Ketema' },
    { id: 'akaky-kaliti', nameAr: 'أكاكي كاليتي', nameEn: 'Akaky Kaliti' },
    { id: 'arada', nameAr: 'أرادا', nameEn: 'Arada' },
    { id: 'bole', nameAr: 'بولي', nameEn: 'Bole' },
    { id: 'gullele', nameAr: 'غوليلي', nameEn: 'Gullele' },
    { id: 'kirkos', nameAr: 'كيركوس', nameEn: 'Kirkos' },
    { id: 'kolfee-keranio', nameAr: 'كولفي كيرانيو', nameEn: 'Kolfee Keranio' },
    { id: 'lideta', nameAr: 'ليديتا', nameEn: 'Lideta' },
    { id: 'nifas-silk', nameAr: 'نيفاس سيلك', nameEn: 'Nifas Silk' },
    { id: 'yeka', nameAr: 'يكا', nameEn: 'Yeka' },
  ],
};

export function useLocation() {
  const { locale, t } = useI18n();
  const [selectedCity, setSelectedCity] = useState(() => {
    return localStorage.getItem('blinkit-city') || 'addis-ababa';
  });
  const [selectedSubCity, setSelectedSubCity] = useState(() => {
    return localStorage.getItem('blinkit-sub-city') || '';
  });
  const [detecting, setDetecting] = useState(false);
  const [error, setError] = useState(null);

  const cities = ETHIOPIAN_CITIES.map(c => ({
    ...c,
    name: locale === 'ar' ? c.nameAr : c.nameEn,
  }));

  const subCities = SUB_CITIES[selectedCity]?.map(s => ({
    ...s,
    name: locale === 'ar' ? s.nameAr : s.nameEn,
  })) || [];

  const currentCity = cities.find(c => c.id === selectedCity);

  const detectLocation = () => {
    setDetecting(true);
    setError(null);

    if (!navigator.geolocation) {
      setError(t('location.notAvailable'));
      setDetecting(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        // Find nearest city
        let nearest = cities[0];
        let minDist = Infinity;

        for (const city of cities) {
          const dist = Math.sqrt(
            Math.pow(latitude - city.lat, 2) + 
            Math.pow(longitude - city.lng, 2)
          );
          if (dist < minDist) {
            minDist = dist;
            nearest = city;
          }
        }

        setSelectedCity(nearest.id);
        localStorage.setItem('blinkit-city', nearest.id);
        setDetecting(false);
      },
      (err) => {
        if (err.code === 1) {
          setError(t('location.permissionDenied'));
        } else {
          setError(t('location.notAvailable'));
        }
        setDetecting(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const selectCity = (cityId) => {
    setSelectedCity(cityId);
    setSelectedSubCity('');
    localStorage.setItem('blinkit-city', cityId);
    localStorage.removeItem('blinkit-sub-city');
  };

  const selectSubCity = (subCityId) => {
    setSelectedSubCity(subCityId);
    localStorage.setItem('blinkit-sub-city', subCityId);
  };

  return {
    cities,
    subCities,
    selectedCity,
    selectedSubCity,
    currentCity,
    detecting,
    error,
    detectLocation,
    selectCity,
    selectSubCity,
  };
}

export default function LocationPicker({ onClose }) {
  const { locale, t } = useI18n();
  const { cities, subCities, selectedCity, selectedSubCity, currentCity, detecting, detectLocation, selectCity, selectSubCity } = useLocation();
  const [showSubCities, setShowSubCities] = useState(false);

  return (
    <div className="location-picker-overlay" onClick={onClose}>
      <div className="location-picker" onClick={e => e.stopPropagation()}>
        <div className="location-picker-header">
          <h3>{t('location.selectCity')}</h3>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        <button 
          className="detect-location-btn"
          onClick={detectLocation}
          disabled={detecting}
        >
          <span>📍</span>
          {detecting ? t('location.detecting') : t('location.detect')}
        </button>

        {currentCity && (
          <div className="current-city">
            <span>{t('location.currentLocation')}:</span>
            <strong>{currentCity.name}</strong>
          </div>
        )}

        <div className="cities-list">
          {cities.map(city => (
            <button
              key={city.id}
              className={`city-item ${selectedCity === city.id ? 'active' : ''}`}
              onClick={() => {
                selectCity(city.id);
                setShowSubCities(true);
              }}
            >
              <span className="city-name">{city.name}</span>
              <span className="city-check">{selectedCity === city.id ? '✓' : ''}</span>
            </button>
          ))}
        </div>

        {showSubCities && subCities.length > 0 && (
          <div className="sub-cities-section">
            <h4>{locale === 'ar' ? 'المنطقة الفرعية' : 'Sub-City'}</h4>
            <div className="sub-cities-list">
              {subCities.map(sub => (
                <button
                  key={sub.id}
                  className={`sub-city-item ${selectedSubCity === sub.id ? 'active' : ''}`}
                  onClick={() => selectSubCity(sub.id)}
                >
                  {sub.name}
                </button>
              ))}
            </div>
          </div>
        )}

        <button className="confirm-btn" onClick={onClose}>
          {t('common.confirm')}
        </button>
      </div>
    </div>
  );
}
