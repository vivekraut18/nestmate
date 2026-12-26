import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  Check,
  Heart,
  MapPin,
  ShieldCheck,
  Star,
  Users,
} from 'lucide-react';
import { Listing } from '../types';
import { useApp } from '../context/AppContext';
import { formatINR } from '../utils/format';
import { SmartImage } from './SmartImage';

interface ListingCardProps {
  listing: Listing;
  viewMode?: 'grid' | 'list';
}

export const ListingCard: React.FC<ListingCardProps> = ({ listing, viewMode = 'grid' }) => {
  const navigate = useNavigate();
  const { t, user, toggleFavorite } = useApp();

  const available = listing.totalCapacity - listing.currentOccupancy;
  const pct = Math.round((listing.currentOccupancy / Math.max(listing.totalCapacity, 1)) * 100);
  const isFull = available <= 0;
  const isFav = user?.favorites.includes(listing.id) ?? false;

  const genderClass =
    listing.genderPreference === 'Male'
      ? 'badge-male'
      : listing.genderPreference === 'Female'
      ? 'badge-female'
      : 'badge-any';

  const handleSave = (e: React.MouseEvent) => {
    e.stopPropagation();
    const ok = toggleFavorite(listing.id);
    if (!ok) navigate('/login');
  };

  return (
    <article
      className={`listing-card ${viewMode === 'list' ? 'list-view' : ''}`}
      onClick={() => navigate(`/property/${listing.id}`)}
    >
      <div className="card-media">
        <SmartImage src={listing.images[0]} alt={listing.title} />

        <div className="card-media-top">
          <div className="card-tags">
            <span className={`badge ${genderClass}`}>
              {listing.genderPreference === 'Any' ? 'Co-ed' : listing.genderPreference}
            </span>
            <span className="badge glass-pill">{listing.propertyType}</span>
          </div>
          <button
            className={`fav-btn ${isFav ? 'active' : ''}`}
            onClick={handleSave}
            aria-label={isFav ? 'Remove from saved' : 'Save listing'}
          >
            <Heart size={16} fill={isFav ? 'currentColor' : 'none'} />
          </button>
        </div>

        {listing.isVerified && (
          <div className="verified-wrap" onClick={(e) => e.stopPropagation()}>
            <div className="verified-badge">
              <ShieldCheck size={13} />
              <span>{t('verified')}</span>
            </div>
            <div className="verified-popover">
              <div className="font-bold" style={{ marginBottom: 6 }}>
                3-Step VStay Verified
              </div>
              <div className="stack-sm" style={{ gap: 4, color: '#d6d1c8' }}>
                <span className="row" style={{ gap: 6 }}><Check size={12} color="#4ade80" /> Owner identity check</span>
                <span className="row" style={{ gap: 6 }}><Check size={12} color="#4ade80" /> On-site room inspection</span>
                <span className="row" style={{ gap: 6 }}><Check size={12} color="#4ade80" /> Ownership documents</span>
              </div>
            </div>
          </div>
        )}

        {isFull && (
          <div className="full-overlay">
            <span className="full-stamp">{t('full')}</span>
          </div>
        )}
      </div>

      <div className="card-body">
        <div>
          <div className="card-title-row">
            <h3 className="card-title">{listing.title}</h3>
            <span className="rating-pill tabular">
              <Star size={14} fill="#df5e3c" color="#df5e3c" />
              {listing.rating.toFixed(1)}
            </span>
          </div>
          <div className="card-location" style={{ marginTop: 4 }}>
            <MapPin size={13} />
            <span>
              {listing.location.city} · {listing.nearCollege}
            </span>
          </div>
        </div>

        {viewMode === 'list' && (
          <p className="text-sm text-secondary" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            {listing.description}
          </p>
        )}

        <div className="occupancy-box">
          <div className="occupancy-meta tabular">
            <span className="row text-secondary" style={{ gap: 5 }}>
              <Users size={13} />
              {listing.currentOccupancy}/{listing.totalCapacity} {t('occupied')}
            </span>
            {isFull ? (
              <span className="badge badge-danger" style={{ padding: '2px 8px' }}>Waitlist only</span>
            ) : (
              <span style={{ color: 'var(--brand-600)', fontWeight: 600 }}>
                {available} {available === 1 ? t('bed') : t('beds')} {t('available')}
              </span>
            )}
          </div>
          <div className="progress-track">
            <div
              className={`progress-fill ${isFull ? 'full' : pct >= 80 ? 'high' : ''}`}
              style={{ width: `${Math.min(100, pct)}%` }}
            />
          </div>
        </div>

        <div className="amenity-row">
          {listing.amenities.slice(0, 4).map((amenity) => (
            <span key={amenity} className="amenity-tag">
              {amenity}
            </span>
          ))}
          {listing.amenities.length > 4 && (
            <span className="amenity-tag">+{listing.amenities.length - 4}</span>
          )}
        </div>

        <div className="card-footer">
          <div className="tabular">
            <span className="price-amount">{formatINR(listing.price)}</span>
            <span className="price-unit"> {t('perMonth')}</span>
          </div>
          <span className="row text-sm font-semibold" style={{ color: 'var(--brand-600)', gap: 4 }}>
            {t('viewDetails')}
            <ArrowUpRight size={15} />
          </span>
        </div>
      </div>
    </article>
  );
};
