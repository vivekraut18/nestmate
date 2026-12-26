import React from 'react';
import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import { FilterState, Gender, OwnerType, PropertyType } from '../types';
import { useApp } from '../context/AppContext';
import { formatINR } from '../utils/format';

export const DEFAULT_FILTERS: FilterState = {
  gender: 'Any',
  propertyType: 'All',
  ownerType: 'All',
  priceMax: 30000,
  amenities: [],
  verifiedOnly: false,
  availableOnly: false,
  sortBy: 'Newest',
};

const QUICK_AMENITIES = ['Wifi', 'AC', 'Meals', 'Laundry', 'Gym', 'Library', 'Parking', 'Security'];

interface FilterPanelProps {
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  className?: string;
}

export const FilterPanel: React.FC<FilterPanelProps> = ({ filters, setFilters, className }) => {
  const { t } = useApp();

  const toggleAmenity = (amenity: string) => {
    setFilters((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  return (
    <div className={`filter-panel ${className || ''}`}>
      <div className="filter-header">
        <div className="row" style={{ gap: 8 }}>
          <SlidersHorizontal size={17} color="var(--brand-600)" />
          <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>{t('filter')}</h3>
        </div>
        <button
          className="row text-xs font-semibold text-muted"
          style={{ gap: 4 }}
          onClick={() => setFilters(DEFAULT_FILTERS)}
        >
          <RotateCcw size={12} />
          {t('resetFilters')}
        </button>
      </div>

      {/* Gender */}
      <div className="filter-group">
        <div className="filter-label">{t('gender')}</div>
        <div className="chip-grid">
          {(['Any', 'Male', 'Female'] as Gender[]).map((g) => (
            <button
              key={g}
              className={`chip ${filters.gender === g ? 'active' : ''}`}
              onClick={() => setFilters((prev) => ({ ...prev, gender: g }))}
            >
              {g === 'Any' ? 'All / Co-ed' : g}
            </button>
          ))}
        </div>
      </div>

      {/* Property Type */}
      <div className="filter-group">
        <div className="filter-label">{t('propertyType')}</div>
        <div className="chip-grid">
          {(['All', 'PG', 'Hostel', 'Room', 'Flat'] as (PropertyType | 'All')[]).map((pt) => (
            <button
              key={pt}
              className={`chip outline ${filters.propertyType === pt ? 'active' : ''}`}
              onClick={() => setFilters((prev) => ({ ...prev, propertyType: pt }))}
            >
              {pt}
            </button>
          ))}
        </div>
      </div>

      {/* Owner Type */}
      <div className="filter-group">
        <div className="filter-label">{t('ownerType')}</div>
        <select
          className="select"
          value={filters.ownerType}
          onChange={(e) =>
            setFilters((prev) => ({ ...prev, ownerType: e.target.value as OwnerType | 'All' }))
          }
        >
          <option value="All">All listers</option>
          <option value="Owner">Direct Owner (No Broker)</option>
          <option value="PG Owner">PG Owner</option>
          <option value="Hostel Owner">Hostel Owner</option>
          <option value="Broker">Broker</option>
        </select>
      </div>

      {/* Price */}
      <div className="filter-group">
        <div className="filter-label">
          <span>{t('priceMax')}</span>
          <span className="tabular" style={{ color: 'var(--brand-600)', textTransform: 'none', letterSpacing: 0 }}>
            {formatINR(filters.priceMax)}
          </span>
        </div>
        <input
          type="range"
          min={4000}
          max={30000}
          step={500}
          value={filters.priceMax}
          onChange={(e) => setFilters((prev) => ({ ...prev, priceMax: Number(e.target.value) }))}
          className="range-slider"
        />
        <div className="row-between text-xs text-muted tabular" style={{ marginTop: 6 }}>
          <span>₹4k</span>
          <span>₹30k</span>
        </div>
      </div>

      {/* Amenities */}
      <div className="filter-group">
        <div className="filter-label">{t('amenities')}</div>
        <div className="chip-grid">
          {QUICK_AMENITIES.map((amenity) => (
            <button
              key={amenity}
              className={`chip outline ${filters.amenities.includes(amenity) ? 'active' : ''}`}
              onClick={() => toggleAmenity(amenity)}
              style={{ padding: '5px 10px', fontSize: '0.75rem' }}
            >
              {amenity}
            </button>
          ))}
        </div>
      </div>

      <div className="divider" style={{ marginBottom: 12 }} />

      {/* Toggles */}
      <div
        className="toggle-row"
        onClick={() => setFilters((prev) => ({ ...prev, verifiedOnly: !prev.verifiedOnly }))}
      >
        <span className="text-sm font-semibold">{t('verifiedOnly')}</span>
        <div className={`toggle-switch ${filters.verifiedOnly ? 'on' : ''}`} />
      </div>
      <div
        className="toggle-row"
        onClick={() => setFilters((prev) => ({ ...prev, availableOnly: !prev.availableOnly }))}
      >
        <span className="text-sm font-semibold">{t('availableOnly')}</span>
        <div className={`toggle-switch ${filters.availableOnly ? 'on' : ''}`} />
      </div>
    </div>
  );
};
