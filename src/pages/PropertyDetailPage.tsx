import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Car,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Dumbbell,
  Heart,
  Info,
  MapPin,
  MessageCircle,
  Phone,
  Share2,
  Shield,
  ShieldCheck,
  Star,
  Users,
  Utensils,
  Wifi,
  Wind,
  Zap,
  BookOpen,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatINR, getInitials } from '../utils/format';
import { SmartImage } from '../components/SmartImage';
import { Modal } from '../components/Modal';

const AMENITY_ICONS: Record<string, React.ReactNode> = {
  Wifi: <Wifi size={16} color="var(--brand-600)" />,
  AC: <Wind size={16} color="var(--brand-600)" />,
  Meals: <Utensils size={16} color="var(--brand-600)" />,
  Gym: <Dumbbell size={16} color="var(--brand-600)" />,
  Parking: <Car size={16} color="var(--brand-600)" />,
  Library: <BookOpen size={16} color="var(--brand-600)" />,
  Security: <Shield size={16} color="var(--brand-600)" />,
  CCTV: <Shield size={16} color="var(--brand-600)" />,
  Inverter: <Zap size={16} color="var(--brand-600)" />,
  'Power Backup': <Zap size={16} color="var(--brand-600)" />,
};

export const PropertyDetailPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    t,
    listings,
    user,
    toggleFavorite,
    addReview,
    addEnquiry,
    startConversation,
    notify,
  } = useApp();

  const listing = listings.find((l) => l.id === id);

  const [activeImage, setActiveImage] = useState(0);
  const [showPhone, setShowPhone] = useState(false);
  const [visitOpen, setVisitOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);

  // Visit form state
  const [visitDate, setVisitDate] = useState('2027-01-05');
  const [moveInMonth, setMoveInMonth] = useState('January 2027');
  const [visitMsg, setVisitMsg] = useState('');
  const [guestPhone, setGuestPhone] = useState(user?.phone || '');

  // Review form state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  if (!listing) {
    return (
      <div className="container" style={{ padding: '80px 24px' }}>
        <div className="empty-state">
          <div className="empty-icon">
            <Info size={28} />
          </div>
          <h2 style={{ marginBottom: 8 }}>Stay not found</h2>
          <p className="text-sm text-muted" style={{ marginBottom: 20 }}>
            This property may have been removed or moved.
          </p>
          <Link to="/" className="btn btn-primary btn-sm">
            <ArrowLeft size={15} />
            {t('backToSearch')}
          </Link>
        </div>
      </div>
    );
  }

  const available = Math.max(0, listing.totalCapacity - listing.currentOccupancy);
  const pct = Math.round((listing.currentOccupancy / Math.max(listing.totalCapacity, 1)) * 100);
  const isFull = available === 0;
  const isFav = user?.favorites.includes(listing.id) ?? false;

  const handleShare = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      notify('Listing link copied to clipboard', 'success');
    } catch {
      notify('Share this URL from your browser bar', 'info');
    }
  };

  const handleMessageOwner = () => {
    startConversation({
      participantId: listing.sellerId,
      participantName: listing.ownerName,
      participantRole: `${listing.ownerType} · ${listing.title}`,
      listingId: listing.id,
      listingTitle: listing.title,
      initialText: `Hi ${listing.ownerName.split(' ')[0]}, I'm interested in "${listing.title}". Are beds still available?`,
    });
    navigate('/messages');
  };

  const handleBookVisit = (e: React.FormEvent) => {
    e.preventDefault();
    addEnquiry({
      listingId: listing.id,
      listingTitle: listing.title,
      userId: user?.id || 'guest',
      userName: user?.name || 'Student Guest',
      userPhone: guestPhone || '+91 90000 00000',
      preferredDate: visitDate,
      moveInMonth,
      message: visitMsg || 'Interested in visiting this stay.',
    });
    setVisitOpen(false);
    setVisitMsg('');
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;
    addReview(listing.id, rating, comment);
    setComment('');
    setRating(5);
    setReviewOpen(false);
  };

  const nextImg = () => setActiveImage((prev) => (prev + 1) % listing.images.length);
  const prevImg = () =>
    setActiveImage((prev) => (prev - 1 + listing.images.length) % listing.images.length);

  return (
    <div className="page-shell">
      <div className="container" style={{ paddingTop: 28 }}>
        <div className="row-between wrap" style={{ marginBottom: 20 }}>
          <Link to="/" className="row text-sm font-semibold text-secondary" style={{ gap: 6 }}>
            <ChevronLeft size={18} />
            {t('backToSearch')}
          </Link>
          <div className="row" style={{ gap: 8 }}>
            <button className="btn btn-outline btn-sm" onClick={handleShare}>
              <Share2 size={14} /> Share
            </button>
            <button
              className={`btn btn-sm ${isFav ? 'btn-accent' : 'btn-outline'}`}
              onClick={() => {
                if (!toggleFavorite(listing.id)) navigate('/login');
              }}
            >
              <Heart size={14} fill={isFav ? 'currentColor' : 'none'} />
              {isFav ? t('saved') : t('save')}
            </button>
          </div>
        </div>

        <div className="detail-layout">
          {/* Left Column */}
          <div className="stack-lg">
            {/* Gallery */}
            <div>
              <div className="gallery-main">
                <SmartImage src={listing.images[activeImage]} alt={listing.title} />
                {listing.images.length > 1 && (
                  <>
                    <button className="gallery-nav prev" onClick={prevImg} aria-label="Previous photo">
                      <ChevronLeft size={20} />
                    </button>
                    <button className="gallery-nav next" onClick={nextImg} aria-label="Next photo">
                      <ChevronRight size={20} />
                    </button>
                  </>
                )}
              </div>
              {listing.images.length > 1 && (
                <div className="gallery-thumbs">
                  {listing.images.map((img, i) => (
                    <button
                      key={i}
                      className={`gallery-thumb ${i === activeImage ? 'active' : ''}`}
                      onClick={() => setActiveImage(i)}
                    >
                      <SmartImage src={img} alt={`${listing.title} ${i + 1}`} />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Title & Meta */}
            <div className="stack-sm">
              <div className="row wrap" style={{ gap: 8 }}>
                <span className="badge badge-brand">{listing.propertyType}</span>
                <span className="badge badge-neutral">
                  {listing.genderPreference === 'Any' ? 'Co-ed' : `${listing.genderPreference} only`}
                </span>
                {listing.isVerified ? (
                  <span className="badge badge-success">
                    <ShieldCheck size={13} /> VStay Verified
                  </span>
                ) : (
                  <span className="badge badge-warning">Pending verification</span>
                )}
              </div>
              <h1 style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)', fontWeight: 800 }}>
                {listing.title}
              </h1>
              <div className="row wrap text-sm text-secondary" style={{ gap: 16 }}>
                <span className="row" style={{ gap: 5 }}>
                  <MapPin size={15} color="var(--brand-600)" />
                  {listing.location.address}
                </span>
                <span className="row tabular font-semibold" style={{ gap: 5, color: 'var(--text-primary)' }}>
                  <Star size={15} fill="#df5e3c" color="#df5e3c" />
                  {listing.rating.toFixed(1)} ({listing.reviews.length} reviews)
                </span>
              </div>
            </div>

            {/* Quick Facts */}
            <div className="stat-strip">
              {[
                { icon: Users, label: 'Capacity', value: `${listing.totalCapacity} beds` },
                { icon: Check, label: 'Open now', value: `${available} beds` },
                { icon: Clock, label: 'Built', value: listing.builtYear || '2022' },
                { icon: MapPin, label: 'Nearest college', value: listing.nearCollege.split('(')[0].trim() },
              ].map((s, idx) => (
                <div key={idx} className="stat-tile">
                  <s.icon size={17} color="var(--brand-600)" />
                  <div className="text-xs text-muted" style={{ marginTop: 8 }}>{s.label}</div>
                  <div className="font-bold text-sm tabular" style={{ marginTop: 2 }}>{s.value}</div>
                </div>
              ))}
            </div>

            {/* About */}
            <div className="detail-section stack-sm">
              <h2 style={{ fontSize: '1.2rem' }}>About this stay</h2>
              <p className="text-secondary" style={{ lineHeight: 1.7 }}>{listing.description}</p>
            </div>

            {/* Amenities */}
            <div className="detail-section stack-md">
              <h2 style={{ fontSize: '1.2rem' }}>{t('amenities')}</h2>
              <div className="amenity-grid">
                {listing.amenities.map((amenity) => (
                  <div key={amenity} className="amenity-item">
                    {AMENITY_ICONS[amenity] || <Sparkles size={15} color="var(--brand-600)" />}
                    <span>{amenity}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Nearby Mess */}
            <div className="detail-section stack-md">
              <h2 style={{ fontSize: '1.2rem' }}>{t('nearbyMess')}</h2>
              {listing.nearbyMess.length > 0 ? (
                <div className="stack-sm">
                  {listing.nearbyMess.map((mess, i) => (
                    <div key={i} className="mess-item">
                      <div className="row" style={{ gap: 12 }}>
                        <div className="kpi-icon" style={{ background: 'var(--accent-50)', color: 'var(--accent-600)' }}>
                          <Utensils size={18} />
                        </div>
                        <div>
                          <div className="font-semibold text-sm">{mess.name}</div>
                          <div className="text-xs text-muted">
                            {mess.distance} walk {mess.mealType ? `· ${mess.mealType}` : ''}
                          </div>
                        </div>
                      </div>
                      <span className="rating-pill tabular">
                        <Star size={14} fill="#df5e3c" color="#df5e3c" />
                        {mess.rating.toFixed(1)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted">No mess facilities added within 1km yet.</p>
              )}
            </div>

            {/* House Rules */}
            {listing.rules && listing.rules.length > 0 && (
              <div className="detail-section stack-sm">
                <h2 style={{ fontSize: '1.2rem' }}>{t('houseRules')}</h2>
                <ul className="stack-sm" style={{ listStyle: 'none', marginTop: 4 }}>
                  {listing.rules.map((rule, i) => (
                    <li key={i} className="row text-sm text-secondary" style={{ gap: 8 }}>
                      <Check size={15} color="var(--brand-600)" />
                      {rule}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Reviews */}
            <div className="detail-section stack-md">
              <div className="row-between wrap">
                <div>
                  <h2 style={{ fontSize: '1.2rem' }}>{t('reviews')}</h2>
                  <p className="text-xs text-muted">
                    {listing.reviews.length} verified student impressions
                  </p>
                </div>
                <button className="btn btn-outline btn-sm" onClick={() => setReviewOpen(true)}>
                  {t('writeReview')}
                </button>
              </div>

              {listing.reviews.length > 0 ? (
                <div className="stack-md">
                  {listing.reviews.map((rev) => (
                    <div
                      key={rev.id}
                      style={{
                        padding: 16,
                        background: 'var(--bg-canvas)',
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      <div className="row-between" style={{ marginBottom: 8 }}>
                        <div className="row">
                          <span className="user-avatar">{getInitials(rev.userName)}</span>
                          <div>
                            <div className="font-semibold text-sm">{rev.userName}</div>
                            <div className="row" style={{ gap: 2 }}>
                              {[1, 2, 3, 4, 5].map((n) => (
                                <Star
                                  key={n}
                                  size={12}
                                  fill={n <= rev.rating ? '#df5e3c' : 'none'}
                                  color={n <= rev.rating ? '#df5e3c' : '#c5bdb0'}
                                />
                              ))}
                            </div>
                          </div>
                        </div>
                        <span className="text-xs text-muted tabular">{rev.createdAt}</span>
                      </div>
                      <p className="text-sm text-secondary">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted">No reviews yet. Be the first student to share your experience!</p>
              )}
            </div>
          </div>

          {/* Right Sticky Booking Sidebar */}
          <aside className="booking-card stack-md">
            <div className="row-between" style={{ alignItems: 'flex-end' }}>
              <div>
                <div className="text-xs text-muted">{t('monthlyRent')}</div>
                <div className="tabular" style={{ fontFamily: 'var(--font-display)', fontSize: '2.1rem', fontWeight: 800, lineHeight: 1.1 }}>
                  {formatINR(listing.price)}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className="text-xs text-muted">{t('deposit')}</div>
                <div className="font-bold text-sm tabular">{formatINR(listing.deposit)}</div>
              </div>
            </div>

            <div className="divider" />

            <div className="stack-sm">
              <div className="row-between">
                <span className="text-sm font-semibold">{t('liveAvailability')}</span>
                <span className={`badge ${isFull ? 'badge-danger' : 'badge-success'}`}>
                  {isFull ? 'Full' : `${available} open`}
                </span>
              </div>
              <div className="progress-track" style={{ height: 8 }}>
                <div
                  className={`progress-fill ${isFull ? 'full' : pct >= 80 ? 'high' : ''}`}
                  style={{ width: `${Math.min(100, pct)}%` }}
                />
              </div>
              <div className="row-between text-xs text-muted tabular">
                <span>{listing.currentOccupancy} residents</span>
                <span>{listing.totalCapacity} total beds</span>
              </div>
            </div>

            <div className="stack-sm">
              <button className="btn btn-primary btn-lg btn-block" onClick={() => setVisitOpen(true)}>
                <Calendar size={17} />
                {isFull ? 'Join waitlist / request visit' : t('scheduleVisit')}
              </button>

              <button className="btn btn-outline btn-lg btn-block" onClick={handleMessageOwner}>
                <MessageCircle size={17} />
                {t('contactOwner')}
              </button>

              <a
                href={`https://wa.me/${listing.ownerPhone.replace(/\D/g, '')}?text=${encodeURIComponent(
                  `Hi ${listing.ownerName}, I'm interested in ${listing.title} listed on VStay.`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="btn btn-whatsapp btn-lg btn-block"
              >
                <Phone size={17} />
                Chat on WhatsApp
              </a>
            </div>

            <button
              className="btn btn-ghost btn-sm btn-block"
              onClick={() => setShowPhone((s) => !s)}
            >
              {showPhone ? listing.ownerPhone : 'Reveal owner phone number'}
            </button>

            <div className="divider" />

            <div className="row" style={{ gap: 12 }}>
              <span className="user-avatar lg" style={{ background: 'var(--bg-ink)' }}>
                {getInitials(listing.ownerName)}
              </span>
              <div>
                <div className="font-bold text-sm">{listing.ownerName}</div>
                <div className="text-xs text-muted">{listing.ownerType}</div>
              </div>
            </div>

            {listing.isVerified && (
              <div
                className="row text-xs"
                style={{
                  gap: 8,
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--brand-50)',
                  color: 'var(--brand-700)',
                }}
              >
                <ShieldCheck size={15} />
                <span>
                  Physically inspected {listing.verificationDate ? `on ${listing.verificationDate}` : ''}
                </span>
              </div>
            )}
          </aside>
        </div>
      </div>

      {/* Schedule Visit Modal */}
      <Modal open={visitOpen} onClose={() => setVisitOpen(false)} title="Request a property visit">
        <form onSubmit={handleBookVisit} className="stack-md">
          <p className="text-sm text-secondary">
            Book a walkthrough for <strong>{listing.title}</strong>. The owner will confirm via phone or messages.
          </p>
          <div className="form-grid-2">
            <div className="field">
              <label>Preferred visit date</label>
              <input
                type="date"
                className="input"
                value={visitDate}
                onChange={(e) => setVisitDate(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label>Expected move-in</label>
              <select
                className="select"
                value={moveInMonth}
                onChange={(e) => setMoveInMonth(e.target.value)}
              >
                <option>January 2027</option>
                <option>February 2027</option>
                <option>March 2027</option>
                <option>Next Semester (July 2027)</option>
              </select>
            </div>
          </div>
          <div className="field">
            <label>Your contact phone</label>
            <input
              type="tel"
              className="input"
              placeholder="+91 98765 43210"
              value={guestPhone}
              onChange={(e) => setGuestPhone(e.target.value)}
              required
            />
          </div>
          <div className="field">
            <label>Note for owner (optional)</label>
            <textarea
              className="textarea"
              placeholder="Preferred room sharing, dietary preference, arrival time..."
              value={visitMsg}
              onChange={(e) => setVisitMsg(e.target.value)}
            />
          </div>
          <div className="row" style={{ justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-outline" onClick={() => setVisitOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Send visit request
            </button>
          </div>
        </form>
      </Modal>

      {/* Write Review Modal */}
      <Modal open={reviewOpen} onClose={() => setReviewOpen(false)} title="Share your experience">
        <form onSubmit={handleReviewSubmit} className="stack-md">
          <div className="field">
            <label>Rating</label>
            <div className="row" style={{ gap: 8 }}>
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRating(n)}
                  aria-label={`Rate ${n} stars`}
                  style={{ padding: 4 }}
                >
                  <Star
                    size={26}
                    fill={n <= rating ? '#df5e3c' : 'none'}
                    color={n <= rating ? '#df5e3c' : '#c5bdb0'}
                  />
                </button>
              ))}
            </div>
          </div>
          <div className="field">
            <label>Your review</label>
            <textarea
              className="textarea"
              required
              placeholder="Tell future students about the rooms, WiFi, food, safety, and owner responsiveness..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
          </div>
          <div className="row" style={{ justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-outline" onClick={() => setReviewOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Post review
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
