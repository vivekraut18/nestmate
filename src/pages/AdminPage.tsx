import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  Home,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ListingStatus } from '../types';
import { formatINR } from '../utils/format';
import { SmartImage } from '../components/SmartImage';

export const AdminPage: React.FC = () => {
  const { listings, enquiries, setListingStatus, deleteListing } = useApp();
  const [filter, setFilter] = useState<ListingStatus | 'all'>('all');

  const verifiedCount = listings.filter((l) => l.status === 'verified').length;
  const pendingCount = listings.filter((l) => l.status === 'pending').length;
  const flaggedCount = listings.filter((l) => l.status === 'flagged').length;

  const visible = listings.filter((l) => filter === 'all' || l.status === filter);

  return (
    <div className="page-shell">
      <div className="container">
        <div className="page-header">
          <div>
            <div className="badge badge-warning" style={{ marginBottom: 10 }}>
              <ShieldCheck size={13} /> Moderation Console
            </div>
            <h1 className="page-title">Admin Hub</h1>
            <p className="page-subtitle">
              Verify pending listings, flag suspicious entries, and monitor visit enquiries live.
            </p>
          </div>
        </div>

        <div className="kpi-grid" style={{ marginBottom: 28 }}>
          <div className="kpi-card">
            <div className="kpi-icon"><Home size={20} /></div>
            <div className="kpi-value tabular">{listings.length}</div>
            <div className="kpi-label">Total listings</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-icon" style={{ background: 'var(--success-50)', color: 'var(--success-600)' }}>
              <CheckCircle2 size={20} />
            </div>
            <div className="kpi-value tabular">{verifiedCount}</div>
            <div className="kpi-label">Verified stays</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-icon" style={{ background: 'var(--warning-50)', color: 'var(--warning-600)' }}>
              <AlertTriangle size={20} />
            </div>
            <div className="kpi-value tabular">{pendingCount}</div>
            <div className="kpi-label">Awaiting review</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-icon" style={{ background: 'var(--danger-50)', color: 'var(--danger-600)' }}>
              <Ban size={20} />
            </div>
            <div className="kpi-value tabular">{flaggedCount}</div>
            <div className="kpi-label">Flagged ({enquiries.length} enquiries)</div>
          </div>
        </div>

        <div className="surface-card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="row-between wrap" style={{ padding: '18px 24px', borderBottom: '1px solid var(--border-subtle)' }}>
            <h3 style={{ fontSize: '1.1rem' }}>Property moderation queue</h3>
            <div className="row wrap" style={{ gap: 6 }}>
              {(['all', 'pending', 'verified', 'flagged'] as const).map((s) => (
                <button
                  key={s}
                  className={`chip outline ${filter === s ? 'active' : ''}`}
                  style={{ textTransform: 'capitalize', padding: '5px 12px', fontSize: '0.78rem' }}
                  onClick={() => setFilter(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Listing</th>
                  <th>Owner</th>
                  <th>Rent</th>
                  <th>Occupancy</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {visible.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: 36, color: 'var(--text-muted)' }}>
                      No listings in this status.
                    </td>
                  </tr>
                ) : (
                  visible.map((l) => (
                    <tr key={l.id}>
                      <td>
                        <div className="row" style={{ gap: 12 }}>
                          <div style={{ width: 48, height: 38, borderRadius: 8, overflow: 'hidden', flexShrink: 0 }}>
                            <SmartImage src={l.images[0]} alt={l.title} />
                          </div>
                          <div>
                            <Link to={`/property/${l.id}`} className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                              {l.title}
                            </Link>
                            <div className="text-xs text-muted">{l.location.city} · {l.propertyType}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="text-sm">{l.ownerName}</div>
                        <div className="text-xs text-muted">{l.ownerType}</div>
                      </td>
                      <td className="tabular font-semibold">{formatINR(l.price)}</td>
                      <td className="tabular text-sm">
                        {l.currentOccupancy}/{l.totalCapacity}
                      </td>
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
                        <div className="row" style={{ gap: 6 }}>
                          {l.status !== 'verified' && (
                            <button
                              className="btn btn-success-soft btn-sm"
                              onClick={() => setListingStatus(l.id, 'verified')}
                              title="Verify & approve"
                            >
                              <CheckCircle2 size={14} /> Verify
                            </button>
                          )}
                          {l.status !== 'flagged' && (
                            <button
                              className="icon-btn bordered"
                              style={{ width: 32, height: 32, color: 'var(--warning-600)' }}
                              onClick={() => setListingStatus(l.id, 'flagged')}
                              title="Flag listing"
                            >
                              <Ban size={14} />
                            </button>
                          )}
                          <button
                            className="icon-btn bordered"
                            style={{ width: 32, height: 32, color: 'var(--danger-600)' }}
                            onClick={() => deleteListing(l.id)}
                            title="Delete listing"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
