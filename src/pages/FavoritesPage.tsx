import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Compass, Heart } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ListingCard } from '../components/ListingCard';

export const FavoritesPage: React.FC = () => {
  const { user, listings } = useApp();
  const navigate = useNavigate();

  const savedListings = user ? listings.filter((l) => user.favorites.includes(l.id)) : [];

  return (
    <div className="page-shell">
      <div className="container">
        <div className="page-header">
          <div className="row" style={{ gap: 14 }}>
            <div className="kpi-icon" style={{ background: 'var(--accent-50)', color: 'var(--accent-500)', width: 52, height: 52, borderRadius: 16 }}>
              <Heart size={24} fill="currentColor" />
            </div>
            <div>
              <h1 className="page-title">Saved Stays</h1>
              <p className="page-subtitle">
                {user
                  ? `${savedListings.length} shortlisted ${savedListings.length === 1 ? 'property' : 'properties'} in your wishlist.`
                  : 'Sign in to keep track of your favorite stays across devices.'}
              </p>
            </div>
          </div>
          {savedListings.length > 0 && (
            <Link to="/" className="btn btn-outline btn-sm">
              <Compass size={15} /> Explore more
            </Link>
          )}
        </div>

        {!user ? (
          <div className="empty-state">
            <div className="empty-icon">
              <Heart size={26} />
            </div>
            <h3 style={{ marginBottom: 6 }}>Sign in to view your wishlist</h3>
            <p className="text-sm text-muted" style={{ marginBottom: 20 }}>
              Save PGs, hostels, and flats to compare rent, distance, and open beds.
            </p>
            <button className="btn btn-primary" onClick={() => navigate('/login')}>
              Sign in now
            </button>
          </div>
        ) : savedListings.length > 0 ? (
          <div className="listings-grid three-col">
            {savedListings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-icon">
              <Heart size={26} />
            </div>
            <h3 style={{ marginBottom: 6 }}>Your wishlist is empty</h3>
            <p className="text-sm text-muted" style={{ marginBottom: 20 }}>
              Tap the heart icon on any listing to save it here.
            </p>
            <Link to="/" className="btn btn-primary">
              Browse verified stays
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};
