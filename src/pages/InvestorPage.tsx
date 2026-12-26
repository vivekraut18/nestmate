import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Award, BedDouble, IndianRupee, TrendingUp, Users, Zap } from 'lucide-react';
import { useApp } from '../context/AppContext';

const MONTHLY_DATA = [
  { label: 'Jan', val: 42, rev: '₹18.4L' },
  { label: 'Feb', val: 58, rev: '₹22.1L' },
  { label: 'Mar', val: 49, rev: '₹20.2L' },
  { label: 'Apr', val: 72, rev: '₹28.9L' },
  { label: 'May', val: 64, rev: '₹26.0L' },
  { label: 'Jun', val: 85, rev: '₹35.2L' },
  { label: 'Jul', val: 92, rev: '₹40.8L' },
  { label: 'Aug', val: 88, rev: '₹38.5L' },
  { label: 'Sep', val: 76, rev: '₹32.1L' },
  { label: 'Oct', val: 95, rev: '₹42.7L' },
  { label: 'Nov', val: 84, rev: '₹37.4L' },
  { label: 'Dec', val: 100, rev: '₹45.2L' },
];

const WEEKLY_DATA = [
  { label: 'Mon', val: 58, rev: '₹1.2L' },
  { label: 'Tue', val: 72, rev: '₹1.6L' },
  { label: 'Wed', val: 65, rev: '₹1.4L' },
  { label: 'Thu', val: 84, rev: '₹1.9L' },
  { label: 'Fri', val: 95, rev: '₹2.3L' },
  { label: 'Sat', val: 100, rev: '₹2.6L' },
  { label: 'Sun', val: 78, rev: '₹1.8L' },
];

export const InvestorPage: React.FC = () => {
  const { listings, enquiries } = useApp();
  const [period, setPeriod] = useState<'monthly' | 'weekly'>('monthly');

  const liveStats = useMemo(() => {
    const verified = listings.filter((l) => l.isVerified).length;
    const totalBeds = listings.reduce((s, l) => s + l.totalCapacity, 0);
    const occupied = listings.reduce((s, l) => s + l.currentOccupancy, 0);
    const occRate = Math.round((occupied / Math.max(totalBeds, 1)) * 100);
    const byCity: Record<string, number> = {};
    listings.forEach((l) => {
      byCity[l.location.city] = (byCity[l.location.city] || 0) + 1;
    });
    return { verified, totalBeds, occupied, occRate, byCity };
  }, [listings]);

  const series = period === 'monthly' ? MONTHLY_DATA : WEEKLY_DATA;

  return (
    <div className="page-shell">
      <div className="container">
        <div className="page-header">
          <div>
            <div className="badge badge-brand" style={{ marginBottom: 10 }}>
              <TrendingUp size={13} /> Executive Snapshot
            </div>
            <h1 className="page-title">Investor Overview</h1>
            <p className="page-subtitle">
              Growth metrics, occupancy velocity, and live inventory health across VStay.
            </p>
          </div>
        </div>

        <div className="kpi-grid" style={{ marginBottom: 24 }}>
          {[
            { label: 'Monthly Active Students', val: '12,450', delta: '+18.4%', icon: Users },
            { label: 'Live Occupancy Rate', val: `${liveStats.occRate}%`, delta: '+6.2%', icon: BedDouble },
            { label: 'Verified Properties', val: `${liveStats.verified} / ${listings.length}`, delta: 'Live', icon: Award },
            { label: 'Projected Run Rate', val: '₹45.2L', delta: '+14.1%', icon: IndianRupee },
          ].map((k, idx) => (
            <motion.div
              key={k.label}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.06 }}
              className="kpi-card"
            >
              <div className="row-between">
                <div className="kpi-icon">
                  <k.icon size={20} />
                </div>
                <span className="badge badge-success tabular">{k.delta}</span>
              </div>
              <div className="kpi-value tabular">{k.val}</div>
              <div className="kpi-label">{k.label}</div>
            </motion.div>
          ))}
        </div>

        <div className="chart-grid">
          <div className="surface-card">
            <div className="row-between wrap" style={{ marginBottom: 12 }}>
              <div>
                <h3 style={{ fontSize: '1.12rem' }}>Booking Revenue</h3>
                <p className="text-xs text-muted">Hover bars to inspect period volume</p>
              </div>
              <div className="view-toggle">
                <button
                  className={period === 'weekly' ? 'active' : ''}
                  onClick={() => setPeriod('weekly')}
                  style={{ fontSize: '0.78rem', fontWeight: 600, padding: '6px 12px' }}
                >
                  Weekly
                </button>
                <button
                  className={period === 'monthly' ? 'active' : ''}
                  onClick={() => setPeriod('monthly')}
                  style={{ fontSize: '0.78rem', fontWeight: 600, padding: '6px 12px' }}
                >
                  Monthly
                </button>
              </div>
            </div>

            <div className="bar-chart">
              {series.map((d) => (
                <div key={d.label} className="bar-col">
                  <div className="bar-rect" style={{ height: `${d.val}%` }}>
                    <span className="bar-tooltip tabular">{d.rev}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="bar-labels">
              {series.map((d) => (
                <span key={d.label}>{d.label}</span>
              ))}
            </div>
          </div>

          <div className="surface-card stack-lg">
            <div>
              <h3 style={{ fontSize: '1.12rem', marginBottom: 14 }}>Inventory by city</h3>
              <div className="stack-md">
                {Object.entries(liveStats.byCity).map(([city, count]) => (
                  <div key={city}>
                    <div className="row-between text-sm" style={{ marginBottom: 6 }}>
                      <span className="font-medium">{city}</span>
                      <span className="tabular font-bold">
                        {count} {count === 1 ? 'stay' : 'stays'}
                      </span>
                    </div>
                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{ width: `${(count / Math.max(listings.length, 1)) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div
              style={{
                padding: 18,
                borderRadius: 'var(--radius-md)',
                background: 'var(--bg-ink)',
                color: '#fff',
              }}
            >
              <div className="row" style={{ gap: 8, color: '#f5b09a', fontSize: '0.8rem', fontWeight: 700 }}>
                <Zap size={15} /> AI Match Conversion
              </div>
              <p className="text-sm" style={{ color: 'rgba(255,255,255,0.82)', marginTop: 8, lineHeight: 1.5 }}>
                85% of roommate matches convert to a scheduled visit within 72 hours. Active pipeline: {enquiries.length} live visit requests.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
