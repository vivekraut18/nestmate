import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  MapPin,
  MessageSquare,
  PawPrint,
  Sparkles,
  Sun,
  Moon,
  CigaretteOff,
  GraduationCap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { HOBBY_OPTIONS, MOCK_USER, ROOMMATE_PROFILES, ZODIAC_SIGNS } from '../data/seed';
import { calculateCompatibility } from '../utils/compatibility';
import { formatINR, getInitials } from '../utils/format';

export const RoommatesPage: React.FC = () => {
  const { t, user, updateProfile, startConversation } = useApp();
  const navigate = useNavigate();

  const activeProfile = user || MOCK_USER;
  const [cityFilter, setCityFilter] = useState('All');
  const [zodiac, setZodiac] = useState(activeProfile.zodiacSign || 'Leo');
  const [hobbies, setHobbies] = useState<string[]>(activeProfile.hobbies || ['Coding', 'Hiking']);
  const [habits, setHabits] = useState(
    activeProfile.socialHabits || { smoker: false, earlyBird: true, petFriendly: true }
  );

  const virtualUser = useMemo(
    () => ({ ...activeProfile, zodiacSign: zodiac, hobbies, socialHabits: habits }),
    [activeProfile, zodiac, hobbies, habits]
  );

  const rankedMatches = useMemo(() => {
    return ROOMMATE_PROFILES.filter((p) => cityFilter === 'All' || p.city === cityFilter)
      .map((profile) => ({
        profile,
        score: calculateCompatibility(virtualUser, profile),
      }))
      .sort((a, b) => b.score.total - a.score.total);
  }, [virtualUser, cityFilter]);

  const toggleHobby = (h: string) => {
    setHobbies((prev) => (prev.includes(h) ? prev.filter((item) => item !== h) : [...prev, h]));
  };

  const savePreferences = () => {
    if (user) {
      updateProfile({ zodiacSign: zodiac, hobbies, socialHabits: habits });
    }
  };

  const scoreTone = (total: number) => {
    if (total >= 80) return { bg: 'var(--brand-50)', color: 'var(--brand-700)', border: 'var(--brand-500)' };
    if (total >= 60) return { bg: 'var(--accent-50)', color: 'var(--accent-600)', border: 'var(--accent-500)' };
    return { bg: 'var(--bg-subtle)', color: 'var(--text-secondary)', border: 'var(--border-strong)' };
  };

  return (
    <div className="page-shell">
      <div className="container">
        <div className="page-header">
          <div>
            <div className="badge badge-accent" style={{ marginBottom: 10 }}>
              <Sparkles size={13} /> Smart Compatibility
            </div>
            <h1 className="page-title">{t('roommatesTitle')}</h1>
            <p className="page-subtitle">{t('roommatesSub')}</p>
          </div>
          <div className="row wrap" style={{ gap: 6 }}>
            {['All', 'Pune', 'Mumbai', 'Bengaluru', 'Delhi'].map((c) => (
              <button
                key={c}
                className={`chip outline ${cityFilter === c ? 'active' : ''}`}
                onClick={() => setCityFilter(c)}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="roommates-layout">
          {/* Interactive Preferences Card */}
          <aside className="surface-card stack-md" style={{ position: 'sticky', top: 'calc(var(--nav-height) + 20px)' }}>
            <div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Your lifestyle profile</h3>
              <p className="text-xs text-muted" style={{ marginTop: 2 }}>
                Match percentages recalculate live as you edit.
              </p>
            </div>

            <div className="field">
              <label>Zodiac sign</label>
              <select className="select" value={zodiac} onChange={(e) => setZodiac(e.target.value)}>
                {ZODIAC_SIGNS.map((z) => (
                  <option key={z} value={z}>{z}</option>
                ))}
              </select>
            </div>

            <div className="stack-sm">
              <div className="filter-label" style={{ marginBottom: 2 }}>Daily habits</div>
              <div
                className="toggle-row"
                onClick={() => setHabits((h) => ({ ...h, earlyBird: !h.earlyBird }))}
              >
                <span className="row text-sm" style={{ gap: 8 }}>
                  {habits.earlyBird ? <Sun size={16} color="var(--accent-500)" /> : <Moon size={16} color="var(--brand-600)" />}
                  {habits.earlyBird ? 'Early bird' : 'Night owl'}
                </span>
                <div className={`toggle-switch ${habits.earlyBird ? 'on' : ''}`} />
              </div>
              <div
                className="toggle-row"
                onClick={() => setHabits((h) => ({ ...h, petFriendly: !h.petFriendly }))}
              >
                <span className="row text-sm" style={{ gap: 8 }}>
                  <PawPrint size={16} color="var(--brand-600)" />
                  Pet friendly
                </span>
                <div className={`toggle-switch ${habits.petFriendly ? 'on' : ''}`} />
              </div>
              <div
                className="toggle-row"
                onClick={() => setHabits((h) => ({ ...h, smoker: !h.smoker }))}
              >
                <span className="row text-sm" style={{ gap: 8 }}>
                  <CigaretteOff size={16} color="var(--text-muted)" />
                  Smoker
                </span>
                <div className={`toggle-switch ${habits.smoker ? 'on' : ''}`} />
              </div>
            </div>

            <div>
              <div className="filter-label">Your hobbies</div>
              <div className="chip-grid">
                {HOBBY_OPTIONS.map((h) => (
                  <button
                    key={h}
                    className={`chip outline ${hobbies.includes(h) ? 'active' : ''}`}
                    style={{ padding: '5px 10px', fontSize: '0.74rem' }}
                    onClick={() => toggleHobby(h)}
                  >
                    {h}
                  </button>
                ))}
              </div>
            </div>

            {user && (
              <button className="btn btn-primary btn-block" onClick={savePreferences}>
                Save to my profile
              </button>
            )}
          </aside>

          {/* Matches Grid */}
          <div className="match-grid">
            {rankedMatches.map(({ profile, score }, idx) => {
              const tone = scoreTone(score.total);
              return (
                <motion.div
                  key={profile.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.04, duration: 0.25 }}
                  className="surface-card stack-md"
                >
                  <div className="row-between" style={{ alignItems: 'flex-start' }}>
                    <div className="row" style={{ gap: 12 }}>
                      <span className="user-avatar lg" style={{ background: idx === 0 ? 'var(--brand-600)' : 'var(--bg-ink)' }}>
                        {getInitials(profile.name)}
                      </span>
                      <div>
                        <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>{profile.name}</h3>
                        <div className="row text-xs text-muted" style={{ gap: 4, marginTop: 2 }}>
                          <GraduationCap size={13} />
                          {profile.course}
                        </div>
                      </div>
                    </div>

                    <div
                      className="match-score-ring tabular"
                      style={{
                        background: tone.bg,
                        color: tone.color,
                        border: `2px solid ${tone.border}`,
                      }}
                    >
                      <span>{score.total}%</span>
                      <span style={{ fontSize: '0.56rem', fontWeight: 700, textTransform: 'uppercase' }}>
                        match
                      </span>
                    </div>
                  </div>

                  <p className="text-sm text-secondary">{profile.bio}</p>

                  <div className="row wrap text-xs text-muted" style={{ gap: 12 }}>
                    <span className="row" style={{ gap: 4 }}>
                      <MapPin size={13} />
                      {profile.preferredArea}, {profile.city}
                    </span>
                    <span className="tabular font-semibold" style={{ color: 'var(--text-primary)' }}>
                      Budget {formatINR(profile.budget || 10000)}/mo
                    </span>
                  </div>

                  {/* Breakdown bars */}
                  <div className="stack-sm" style={{ gap: 7, background: 'var(--bg-canvas)', padding: 12, borderRadius: 'var(--radius-sm)' }}>
                    {[
                      { label: 'Habits', val: score.habitsScore, max: 35 },
                      { label: 'Hobbies', val: score.hobbiesScore, max: 40 },
                      { label: 'Zodiac', val: score.zodiacScore, max: 25 },
                    ].map((b) => (
                      <div key={b.label} className="row" style={{ gap: 10 }}>
                        <span className="text-xs text-muted" style={{ width: 54 }}>{b.label}</span>
                        <div className="progress-track" style={{ flex: 1, height: 5 }}>
                          <div
                            className="progress-fill"
                            style={{ width: `${(b.val / b.max) * 100}%` }}
                          />
                        </div>
                        <span className="text-xs font-semibold tabular" style={{ width: 32, textAlign: 'right' }}>
                          {b.val}/{b.max}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="amenity-row">
                    {(profile.hobbies || []).map((h) => {
                      const shared = score.sharedHobbies.includes(h);
                      return (
                        <span
                          key={h}
                          className="amenity-tag"
                          style={
                            shared
                              ? { background: 'var(--brand-50)', color: 'var(--brand-700)', fontWeight: 600 }
                              : undefined
                          }
                        >
                          {shared ? `★ ${h}` : h}
                        </span>
                      );
                    })}
                  </div>

                  <div className="row-between" style={{ marginTop: 'auto', paddingTop: 6 }}>
                    <span className="text-xs text-muted">Move-in: {profile.moveIn}</span>
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => {
                        startConversation({
                          participantId: profile.id,
                          participantName: profile.name,
                          participantRole: `Roommate Match · ${score.total}%`,
                          initialText: `Hey ${profile.name.split(' ')[0]}! We matched ${score.total}% on VStay. Are you still looking around ${profile.city}?`,
                        });
                        navigate('/messages');
                      }}
                    >
                      <MessageSquare size={14} /> Message
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
