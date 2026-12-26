import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Building2,
  Calendar,
  Heart,
  LayoutDashboard,
  MessageSquare,
  Minus,
  Plus,
  PlusCircle,
  Settings,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ALL_AMENITIES, HOBBY_OPTIONS, ZODIAC_SIGNS } from '../data/seed';
import { Gender, OwnerType, PropertyType } from '../types';
import { formatINR, getInitials } from '../utils/format';

type Tab = 'overview' | 'create' | 'listings' | 'enquiries' | 'settings';

const SAMPLE_PHOTOS = [
  'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1560185007-cde436f6a4d0?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1000&q=80',
];

export const DashboardPage: React.FC = () => {
  const {
    user,
    listings,
    enquiries,
    totalUnread,
    addListing,
    updateListingOccupancy,
    deleteListing,
    updateEnquiryStatus,
    updateProfile,
  } = useApp();
  const navigate = useNavigate();

  const [tab, setTab] = useState<Tab>('overview');

  // Create listing form
  const [title, setTitle] = useState('');
  const [city, setCity] = useState('Pune');
  const [address, setAddress] = useState('');
  const [nearCollege, setNearCollege] = useState('');
  const [price, setPrice] = useState(9000);
  const [deposit, setDeposit] = useState(18000);
  const [capacity, setCapacity] = useState(12);
  const [propertyType, setPropertyType] = useState<PropertyType>('PG');
  const [ownerType, setOwnerType] = useState<OwnerType>('PG Owner');
  const [genderPreference, setGenderPreference] = useState<Gender>('Any');
  const [description, setDescription] = useState('');
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>(['Wifi', 'Meals', 'Security']);

  // Profile form
  const [pName, setPName] = useState(user?.name || '');
  const [pPhone, setPPhone] = useState(user?.phone || '');
  const [pCity, setPCity] = useState(user?.city || 'Pune');
  const [pCollege, setPCollege] = useState(user?.college || '');
  const [pZodiac, setPZodiac] = useState(user?.zodiacSign || 'Leo');
  const [pHobbies, setPHobbies] = useState<string[]>(user?.hobbies || []);

  if (!user) {
    return (
      <div className="container" style={{ padding: '80px 24px' }}>
        <div className="empty-state">
          <h2 style={{ marginBottom: 8 }}>Sign in to open your dashboard</h2>
          <p className="text-sm text-muted" style={{ marginBottom: 20 }}>
            Track enquiries, post properties, update bed availability, and edit your profile.
          </p>
          <button className="btn btn-primary" onClick={() => navigate('/login')}>
            Sign in
          </button>
        </div>
      </div>
    );
  }

  const handleCreateListing = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !address.trim()) return;
    addListing({
      title: title.trim(),
      description:
        description.trim() ||
        'Clean, student-friendly accommodation near campus with essential amenities and responsive management.',
      price: Number(price),
      deposit: Number(deposit),
      type: 'Rent',
      propertyType,
      ownerType,
      ownerName: user.name,
      ownerPhone: user.phone,
      genderPreference,
      totalCapacity: Number(capacity),
      currentOccupancy: 0,
      amenities: selectedAmenities,
      images: SAMPLE_PHOTOS,
      nearCollege: nearCollege.trim() || `${city} University (1km)`,
      location: {
        city,
        address: address.trim(),
        coordinates: { lat: 18.52, lng: 73.85 },
      },
      nearbyMess: [],
      sellerId: user.id,
      builtYear: '2024',
      rules: ['Respect quiet hours after 11 PM'],
    });
    setTitle('');
    setAddress('');
    setNearCollege('');
    setDescription('');
    setTab('listings');
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name: pName.trim() || user.name,
      phone: pPhone.trim() || user.phone,
      city: pCity,
      college: pCollege,
      zodiacSign: pZodiac,
      hobbies: pHobbies,
    });
  };

  const toggleAmenity = (a: string) => {
    setSelectedAmenities((prev) =>
      prev.includes(a) ? prev.filter((item) => item !== a) : [...prev, a]
    );
  };

  const tabs: { id: Tab; label: string; icon: React.ComponentType<{ size?: number }> }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'create', label: 'List a property', icon: PlusCircle },
    { id: 'listings', label: 'Manage beds', icon: Building2 },
    { id: 'enquiries', label: 'Visit enquiries', icon: Calendar },
    { id: 'settings', label: 'Profile settings', icon: Settings },
  ];

  return (
    <div className="page-shell">
      <div className="container" style={{ paddingTop: 32 }}>
        <div className="dashboard-layout">
          <nav className="dash-nav" aria-label="Dashboard sections">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                className={`dash-tab ${tab === id ? 'active' : ''}`}
                onClick={() => setTab(id)}
              >
                <Icon size={17} />
                <span>{label}</span>
              </button>
            ))}
          </nav>

          <main className="stack-lg">
            {tab === 'overview' && (
              <>
                <div className="dash-banner">
                  <div className="row" style={{ gap: 16, flexWrap: 'wrap', position: 'relative', zIndex: 1 }}>
                    <span
                      className="user-avatar xl"
                      style={{ background: 'rgba(255,255,255,0.2)', border: '2px solid rgba(255,255,255,0.35)' }}
                    >
                      {getInitials(user.name)}
                    </span>
                    <div>
                      <div className="text-xs" style={{ opacity: 0.78, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                        {user.role === 'Buyer' ? 'Student account' : `${user.role} account`}
                      </div>
                      <h1 style={{ color: '#fff', fontSize: '2rem', fontWeight: 800, marginTop: 2 }}>
                        Welcome back, {user.name.split(' ')[0]}
                      </h1>
                      <p className="text-sm" style={{ opacity: 0.85, marginTop: 4 }}>
                        {user.email} · {user.city || 'Pune'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="kpi-grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
                  <div className="kpi-card">
                    <div className="kpi-icon" style={{ background: 'var(--accent-50)', color: 'var(--accent-500)' }}>
                      <Heart size={20} />
                    </div>
                    <div className="kpi-value tabular">{user.favorites.length}</div>
                    <div className="kpi-label">Saved stays</div>
                  </div>
                  <div className="kpi-card">
                    <div className="kpi-icon">
                      <MessageSquare size={20} />
                    </div>
                    <div className="kpi-value tabular">{totalUnread}</div>
                    <div className="kpi-label">Unread messages</div>
                  </div>
                  <div className="kpi-card">
                    <div className="kpi-icon" style={{ background: 'var(--warning-50)', color: 'var(--warning-600)' }}>
                      <Calendar size={20} />
                    </div>
                    <div className="kpi-value tabular">{enquiries.length}</div>
                    <div className="kpi-label">Visit enquiries</div>
                  </div>
                </div>

                <div className="surface-card stack-md">
                  <div className="row-between">
                    <h3 style={{ fontSize: '1.1rem' }}>Quick actions</h3>
                  </div>
                  <div className="row wrap" style={{ gap: 10 }}>
                    <button className="btn btn-primary" onClick={() => setTab('create')}>
                      <PlusCircle size={16} /> Post a property
                    </button>
                    <Link to="/roommates" className="btn btn-outline">
                      Find roommate matches
                    </Link>
                    <Link to="/messages" className="btn btn-outline">
                      Open messages
                    </Link>
                    {user.role === 'Admin' && (
                      <Link to="/admin" className="btn btn-dark">
                        Go to Admin Hub
                      </Link>
                    )}
                  </div>
                </div>
              </>
            )}

            {tab === 'create' && (
              <div className="surface-card">
                <h2 style={{ fontSize: '1.4rem', marginBottom: 4 }}>List a student property</h2>
                <p className="text-sm text-muted" style={{ marginBottom: 22 }}>
                  New listings appear immediately in Manage Beds and go to Admin for verification.
                </p>

                <form onSubmit={handleCreateListing} className="stack-md">
                  <div className="form-grid-2">
                    <div className="field">
                      <label>Property title</label>
                      <input
                        className="input"
                        required
                        placeholder="e.g., Maple Leaf Boys PG"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                      />
                    </div>
                    <div className="field">
                      <label>City</label>
                      <select className="select" value={city} onChange={(e) => setCity(e.target.value)}>
                        <option>Pune</option>
                        <option>Mumbai</option>
                        <option>Bengaluru</option>
                        <option>Delhi</option>
                      </select>
                    </div>
                  </div>

                  <div className="form-grid-2">
                    <div className="field">
                      <label>Full address</label>
                      <input
                        className="input"
                        required
                        placeholder="Area, landmark, pincode"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                      />
                    </div>
                    <div className="field">
                      <label>Nearest college & distance</label>
                      <input
                        className="input"
                        placeholder="e.g., VIT Pune (600m)"
                        value={nearCollege}
                        onChange={(e) => setNearCollege(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="form-grid-2" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
                    <div className="field">
                      <label>Monthly rent (₹)</label>
                      <input
                        type="number"
                        className="input"
                        min={1500}
                        value={price}
                        onChange={(e) => setPrice(Number(e.target.value))}
                      />
                    </div>
                    <div className="field">
                      <label>Deposit (₹)</label>
                      <input
                        type="number"
                        className="input"
                        min={0}
                        value={deposit}
                        onChange={(e) => setDeposit(Number(e.target.value))}
                      />
                    </div>
                    <div className="field">
                      <label>Total beds</label>
                      <input
                        type="number"
                        className="input"
                        min={1}
                        value={capacity}
                        onChange={(e) => setCapacity(Number(e.target.value))}
                      />
                    </div>
                  </div>

                  <div className="form-grid-2" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
                    <div className="field">
                      <label>Property type</label>
                      <select
                        className="select"
                        value={propertyType}
                        onChange={(e) => setPropertyType(e.target.value as PropertyType)}
                      >
                        <option value="PG">PG</option>
                        <option value="Hostel">Hostel</option>
                        <option value="Room">Room</option>
                        <option value="Flat">Flat</option>
                      </select>
                    </div>
                    <div className="field">
                      <label>Listed by</label>
                      <select
                        className="select"
                        value={ownerType}
                        onChange={(e) => setOwnerType(e.target.value as OwnerType)}
                      >
                        <option value="PG Owner">PG Owner</option>
                        <option value="Owner">Direct Owner</option>
                        <option value="Hostel Owner">Hostel Owner</option>
                        <option value="Broker">Broker</option>
                      </select>
                    </div>
                    <div className="field">
                      <label>Gender preference</label>
                      <select
                        className="select"
                        value={genderPreference}
                        onChange={(e) => setGenderPreference(e.target.value as Gender)}
                      >
                        <option value="Any">Co-ed / Any</option>
                        <option value="Male">Male only</option>
                        <option value="Female">Female only</option>
                      </select>
                    </div>
                  </div>

                  <div className="field">
                    <label>Amenities included</label>
                    <div className="chip-grid">
                      {ALL_AMENITIES.map((a) => (
                        <button
                          key={a}
                          type="button"
                          className={`chip outline ${selectedAmenities.includes(a) ? 'active' : ''}`}
                          onClick={() => toggleAmenity(a)}
                        >
                          {a}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="field">
                    <label>Description</label>
                    <textarea
                      className="textarea"
                      placeholder="Describe room setup, meals, study areas, and vibe..."
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                    />
                  </div>

                  <div className="row" style={{ justifyContent: 'flex-end' }}>
                    <button type="submit" className="btn btn-primary btn-lg">
                      Submit listing
                    </button>
                  </div>
                </form>
              </div>
            )}

            {tab === 'listings' && (
              <div className="surface-card" style={{ padding: 0, overflow: 'hidden' }}>
                <div className="row-between" style={{ padding: '20px 24px', borderBottom: '1px solid var(--border-subtle)' }}>
                  <div>
                    <h2 style={{ fontSize: '1.25rem' }}>Live bed management</h2>
                    <p className="text-xs text-muted">Adjust occupancy counts instantly — changes sync everywhere.</p>
                  </div>
                  <button className="btn btn-primary btn-sm" onClick={() => setTab('create')}>
                    <PlusCircle size={14} /> Add stay
                  </button>
                </div>
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Property</th>
                        <th>Rent</th>
                        <th>Status</th>
                        <th>Occupied beds</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {listings.map((l) => (
                        <tr key={l.id}>
                          <td>
                            <Link to={`/property/${l.id}`} className="font-semibold" style={{ color: 'var(--brand-700)' }}>
                              {l.title}
                            </Link>
                            <div className="text-xs text-muted">{l.location.city} · {l.propertyType}</div>
                          </td>
                          <td className="tabular font-semibold">{formatINR(l.price)}</td>
                          <td>
                            <span
                              className={`badge ${
                                l.status === 'verified'
                                  ? 'badge-success'
                                  : l.status === 'pending'
                                  ? 'badge-warning'
                                  : 'badge-danger'
                              }`}
                            >
                              {l.status}
                            </span>
                          </td>
                          <td>
                            <div className="row" style={{ gap: 8 }}>
                              <button
                                className="icon-btn bordered"
                                style={{ width: 28, height: 28 }}
                                onClick={() => updateListingOccupancy(l.id, -1)}
                                aria-label="Decrease occupied"
                              >
                                <Minus size={13} />
                              </button>
                              <span className="tabular font-bold" style={{ minWidth: 52, textAlign: 'center' }}>
                                {l.currentOccupancy} / {l.totalCapacity}
                              </span>
                              <button
                                className="icon-btn bordered"
                                style={{ width: 28, height: 28 }}
                                onClick={() => updateListingOccupancy(l.id, 1)}
                                aria-label="Increase occupied"
                              >
                                <Plus size={13} />
                              </button>
                            </div>
                          </td>
                          <td>
                            <button
                              className="icon-btn"
                              style={{ color: 'var(--danger-600)' }}
                              onClick={() => deleteListing(l.id)}
                              aria-label="Delete listing"
                            >
                              <Trash2 size={16} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === 'enquiries' && (
              <div className="surface-card stack-md">
                <h2 style={{ fontSize: '1.25rem' }}>Visit enquiries</h2>
                {enquiries.length === 0 ? (
                  <p className="text-sm text-muted">No visit requests yet. Open any stay to schedule a visit.</p>
                ) : (
                  <div className="stack-sm">
                    {enquiries.map((e) => (
                      <div
                        key={e.id}
                        style={{
                          padding: 16,
                          borderRadius: 'var(--radius-md)',
                          border: '1px solid var(--border-subtle)',
                          background: 'var(--bg-canvas)',
                        }}
                      >
                        <div className="row-between wrap" style={{ marginBottom: 6 }}>
                          <Link to={`/property/${e.listingId}`} className="font-bold" style={{ color: 'var(--brand-700)' }}>
                            {e.listingTitle}
                          </Link>
                          <select
                            className="select"
                            style={{ width: 'auto', padding: '4px 10px', fontSize: '0.76rem' }}
                            value={e.status}
                            onChange={(ev) => updateEnquiryStatus(e.id, ev.target.value as typeof e.status)}
                          >
                            <option value="Requested">Requested</option>
                            <option value="Scheduled">Scheduled</option>
                            <option value="Completed">Completed</option>
                          </select>
                        </div>
                        <div className="text-xs text-muted tabular">
                          Visit: {e.preferredDate} · Move-in: {e.moveInMonth} · Contact: {e.userPhone}
                        </div>
                        <p className="text-sm text-secondary" style={{ marginTop: 6 }}>{e.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'settings' && (
              <div className="surface-card">
                <h2 style={{ fontSize: '1.35rem', marginBottom: 18 }}>Profile & roommate preferences</h2>
                <form onSubmit={handleSaveProfile} className="stack-md">
                  <div className="form-grid-2">
                    <div className="field">
                      <label>Full name</label>
                      <input className="input" value={pName} onChange={(e) => setPName(e.target.value)} />
                    </div>
                    <div className="field">
                      <label>Phone</label>
                      <input className="input" value={pPhone} onChange={(e) => setPPhone(e.target.value)} />
                    </div>
                  </div>
                  <div className="form-grid-2">
                    <div className="field">
                      <label>City</label>
                      <select className="select" value={pCity} onChange={(e) => setPCity(e.target.value)}>
                        <option>Pune</option>
                        <option>Mumbai</option>
                        <option>Bengaluru</option>
                        <option>Delhi</option>
                      </select>
                    </div>
                    <div className="field">
                      <label>College / University</label>
                      <input className="input" value={pCollege} onChange={(e) => setPCollege(e.target.value)} />
                    </div>
                  </div>
                  <div className="field">
                    <label>Zodiac sign</label>
                    <select className="select" value={pZodiac} onChange={(e) => setPZodiac(e.target.value)}>
                      {ZODIAC_SIGNS.map((z) => (
                        <option key={z}>{z}</option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label>Hobbies</label>
                    <div className="chip-grid">
                      {HOBBY_OPTIONS.map((h) => (
                        <button
                          key={h}
                          type="button"
                          className={`chip outline ${pHobbies.includes(h) ? 'active' : ''}`}
                          onClick={() =>
                            setPHobbies((prev) =>
                              prev.includes(h) ? prev.filter((item) => item !== h) : [...prev, h]
                            )
                          }
                        >
                          {h}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="row" style={{ justifyContent: 'flex-end' }}>
                    <button type="submit" className="btn btn-primary">
                      Save changes
                    </button>
                  </div>
                </form>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};
