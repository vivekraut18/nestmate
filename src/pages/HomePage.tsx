import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BedDouble,
  LayoutGrid,
  List,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { POPULAR_SEARCHES } from '../data/seed';
import { FilterState } from '../types';
import { ListingCard } from '../components/ListingCard';
import { DEFAULT_FILTERS, FilterPanel } from '../components/FilterPanel';
import { Modal } from '../components/Modal';

export const HomePage: React.FC = () => {
  const { t, listings } = useApp();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const stats = useMemo(() => {
    const visible = listings.filter((l) => l.status !== 'flagged');
    const totalBeds = visible.reduce((sum, l) => sum + l.totalCapacity, 0);
    const openBeds = visible.reduce((sum, l) => sum + Math.max(0, l.totalCapacity - l.currentOccupancy), 0);
    const verifiedCount = visible.filter((l) => l.isVerified).length;
    return { count: visible.length, totalBeds, openBeds, verifiedCount };
  }, [listings]);

  const filtered = useMemo(() => {
    let result = listings.filter((l) => l.status !== 'flagged');
    const q = searchQuery.trim().toLowerCase();

    if (q) {
      result = result.filter(
        (l) =>
          l.title.toLowerCase().includes(q) ||
          l.location.city.toLowerCase().includes(q) ||
          l.location.address.toLowerCase().includes(q) ||
          l.nearCollege.toLowerCase().includes(q)
      );
    }

    if (filters.gender !== 'Any') {
      result = result.filter((l) => l.genderPreference === filters.gender || l.genderPreference === 'Any');
    }

    if (filters.propertyType !== 'All') {
      result = result.filter((l) => l.propertyType === filters.propertyType);
    }

    if (filters.ownerType !== 'All') {
      result = result.filter((l) => l.ownerType === filters.ownerType);
    }

    result = result.filter((l) => l.price <= filters.priceMax);

    if (filters.amenities.length > 0) {
      result = result.filter((l) => filters.amenities.every((a) => l.amenities.includes(a)));
    }

    if (filters.verifiedOnly) {
      result = result.filter((l) => l.isVerified);
    }

    if (filters.availableOnly) {
      result = result.filter((l) => l.totalCapacity - l.currentOccupancy > 0);
    }

    switch (filters.sortBy) {
      case 'Price Low':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'Price High':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'Highest Rated':
        result.sort((a, b) => b.rating - a.rating);
        break;
      case 'Most Available':
        result.sort(
          (a, b) => b.totalCapacity - b.currentOccupancy - (a.totalCapacity - a.currentOccupancy)
        );
        break;
      default:
        result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    return result;
  }, [listings, searchQuery, filters]);

  const activeFilterCount =
    (filters.gender !== 'Any' ? 1 : 0) +
    (filters.propertyType !== 'All' ? 1 : 0) +
    (filters.ownerType !== 'All' ? 1 : 0) +
    (filters.priceMax < 30000 ? 1 : 0) +
    filters.amenities.length +
    (filters.verifiedOnly ? 1 : 0) +
    (filters.availableOnly ? 1 : 0);

  return (
    <div className="page-shell">
      {/* Editorial Hero */}
      <section className="hero">
        <div className="container hero-grid">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
          >
            <div className="hero-eyebrow">
              <span className="hero-eyebrow-dot" />
              {t('heroEyebrow')}
            </div>

            <h1 className="hero-title">
              {t('heroTitle')} <em>{t('heroTitleAccent')}</em>
            </h1>

            <p className="hero-sub">{t('heroSub')}</p>

            <form
              className="search-bar"
              onSubmit={(e) => {
                e.preventDefault();
                document.getElementById('listings-anchor')?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              <Search size={19} color="var(--text-muted)" />
              <input
                type="text"
                placeholder={t('searchPlaceholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search stays"
              />
              {searchQuery && (
                <button
                  type="button"
                  className="icon-btn"
                  style={{ width: 28, height: 28 }}
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                >
                  <X size={14} />
                </button>
              )}
              <button type="submit" className="btn btn-primary">
                {t('searchBtn')}
              </button>
            </form>

            <div className="hero-chips">
              <span className="hero-chips-label">{t('popularLabel')}</span>
              {POPULAR_SEARCHES.map((chip) => (
                <button
                  key={chip}
                  className={`chip outline ${searchQuery.toLowerCase() === chip.toLowerCase() ? 'active' : ''}`}
                  style={{ padding: '5px 12px', fontSize: '0.77rem' }}
                  onClick={() => setSearchQuery(searchQuery.toLowerCase() === chip.toLowerCase() ? '' : chip)}
                >
                  {chip}
                </button>
              ))}
            </div>
          </motion.div>

          <motion.div
            className="hero-visual"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <div className="hero-stat-card">
              <ShieldCheck size={20} color="var(--brand-600)" />
              <div className="hero-stat-val tabular" style={{ marginTop: 10 }}>
                {stats.verifiedCount}/{stats.count}
              </div>
              <div className="hero-stat-label">Verified stays live</div>
            </div>

            <div className="hero-stat-card">
              <BedDouble size={20} color="var(--accent-500)" />
              <div className="hero-stat-val tabular" style={{ marginTop: 10 }}>
                {stats.openBeds}
              </div>
              <div className="hero-stat-label">Open beds right now</div>
            </div>

            <div className="hero-stat-card dark">
              <div>
                <div className="row" style={{ gap: 6, color: '#f5b09a', fontSize: '0.75rem', fontWeight: 600 }}>
                  <Sparkles size={14} />
                  AI Matchmaker
                </div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.18rem', fontWeight: 700, marginTop: 4 }}>
                  Find a compatible roommate before you sign.
                </div>
                <div className="hero-stat-label">85% of matches book within 3 days</div>
              </div>
              <button className="btn btn-accent btn-sm" onClick={() => navigate('/roommates')}>
                Match <ArrowRight size={14} />
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Main Discovery */}
      <section className="container discovery-section" id="listings-anchor">
        <div className="discovery-layout">
          <aside className="desktop-only">
            <FilterPanel filters={filters} setFilters={setFilters} className="desktop-only" />
          </aside>

          <main>
            <div className="results-toolbar">
              <div>
                <h2 className="results-title tabular">
                  {filtered.length} {t('propertiesFound')}
                </h2>
                {searchQuery && (
                  <p className="text-xs text-muted" style={{ marginTop: 2 }}>
                    Showing results for “{searchQuery}”
                  </p>
                )}
              </div>

              <div className="toolbar-controls">
                <button
                  className="btn btn-outline btn-sm mobile-filter-btn"
                  onClick={() => setMobileFilterOpen(true)}
                >
                  <SlidersHorizontal size={14} />
                  {t('filter')}
                  {activeFilterCount > 0 && <span className="nav-badge">{activeFilterCount}</span>}
                </button>

                <select
                  className="select"
                  style={{ width: 'auto', padding: '8px 12px', fontSize: '0.82rem', borderRadius: 999 }}
                  value={filters.sortBy}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      sortBy: e.target.value as FilterState['sortBy'],
                    }))
                  }
                  aria-label="Sort listings"
                >
                  <option value="Newest">Newest</option>
                  <option value="Price Low">Price: Low to High</option>
                  <option value="Price High">Price: High to Low</option>
                  <option value="Highest Rated">Highest Rated</option>
                  <option value="Most Available">Most Open Beds</option>
                </select>

                <div className="view-toggle" role="group" aria-label="View layout">
                  <button
                    className={viewMode === 'grid' ? 'active' : ''}
                    onClick={() => setViewMode('grid')}
                    aria-label="Grid view"
                  >
                    <LayoutGrid size={16} />
                  </button>
                  <button
                    className={viewMode === 'list' ? 'active' : ''}
                    onClick={() => setViewMode('list')}
                    aria-label="List view"
                  >
                    <List size={16} />
                  </button>
                </div>
              </div>
            </div>

            {filtered.length > 0 ? (
              <div className={`listings-grid ${viewMode === 'list' ? 'list-view' : ''}`}>
                {filtered.map((listing, idx) => (
                  <motion.div
                    key={listing.id}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.28, delay: Math.min(idx * 0.04, 0.24) }}
                  >
                    <ListingCard listing={listing} viewMode={viewMode} />
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <div className="empty-icon">
                  <Search size={26} />
                </div>
                <h3 style={{ fontSize: '1.15rem', marginBottom: 6 }}>{t('noMatchesTitle')}</h3>
                <p className="text-sm text-muted" style={{ marginBottom: 20 }}>
                  {t('noMatchesSub')}
                </p>
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    setSearchQuery('');
                    setFilters(DEFAULT_FILTERS);
                  }}
                >
                  Clear search & filters
                </button>
              </div>
            )}
          </main>
        </div>
      </section>

      {/* Mobile Filter Modal */}
      <Modal
        open={mobileFilterOpen}
        onClose={() => setMobileFilterOpen(false)}
        title={t('filter')}
      >
        <div style={{ margin: '-12px -8px 0' }}>
          <FilterPanel filters={filters} setFilters={setFilters} />
        </div>
        <button
          className="btn btn-primary btn-block"
          style={{ marginTop: 16 }}
          onClick={() => setMobileFilterOpen(false)}
        >
          Show {filtered.length} stays
        </button>
      </Modal>
    </div>
  );
};
