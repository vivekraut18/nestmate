import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Home, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const Footer: React.FC = () => {
  const { notify, resetDemoData } = useApp();
  const [email, setEmail] = useState('');

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    notify(`Subscribed ${email} to new campus listings!`, 'success');
    setEmail('');
  };

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="stack-md">
            <div className="row">
              <div
                className="brand-mark"
                style={{ width: 34, height: 34, borderRadius: 10 }}
              >
                <Home size={17} />
              </div>
              <span className="brand-name" style={{ color: '#fff' }}>
                VStay
              </span>
            </div>
            <p className="text-sm" style={{ color: 'var(--text-inverse-muted)', maxWidth: 280 }}>
              Verified student housing, real-time bed counts, and smart roommate matching across India’s university hubs.
            </p>
          </div>

          <div>
            <h4>Platform</h4>
            <ul className="footer-links">
              <li><Link to="/">Explore Stays</Link></li>
              <li><Link to="/roommates">Roommate Match</Link></li>
              <li><Link to="/favorites">Saved Wishlist</Link></li>
              <li><Link to="/messages">Messages</Link></li>
            </ul>
          </div>

          <div>
            <h4>Manage</h4>
            <ul className="footer-links">
              <li><Link to="/dashboard">User Dashboard</Link></li>
              <li><Link to="/admin">Admin Moderation</Link></li>
              <li><Link to="/investor-metrics">Investor Metrics</Link></li>
              <li>
                <button
                  onClick={resetDemoData}
                  style={{ color: 'var(--text-inverse-muted)', fontSize: '0.86rem' }}
                >
                  Reset Demo Data
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4>Campus alerts</h4>
            <p className="text-xs" style={{ color: 'var(--text-inverse-muted)', marginBottom: 12 }}>
              Get notified when new verified beds open near your college.
            </p>
            <form onSubmit={handleJoin} className="row" style={{ gap: 8 }}>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@college.edu"
                style={{
                  flex: 1,
                  padding: '10px 14px',
                  borderRadius: '999px',
                  border: '1px solid rgba(255,255,255,0.16)',
                  background: 'rgba(255,255,255,0.08)',
                  color: '#fff',
                  fontSize: '0.85rem',
                  outline: 'none',
                }}
              />
              <button type="submit" className="btn btn-accent btn-sm" style={{ padding: '11px 14px' }}>
                <ArrowRight size={15} />
              </button>
            </form>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} VStay Student Living. Rebuilt with care.</span>
          <span>Pune · Mumbai · Bengaluru · Delhi NCR</span>
        </div>
      </div>
    </footer>
  );
};
