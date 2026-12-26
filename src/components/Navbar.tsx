import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Compass,
  Globe,
  Heart,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  X,
  Check,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { LANGUAGES } from '../data/translations';
import { Language } from '../types';
import { getInitials } from '../utils/format';

export const Navbar: React.FC = () => {
  const { lang, setLang, t, user, logout, totalUnread } = useApp();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const navItems = [
    { to: '/', label: t('navExplore'), icon: Compass, end: true },
    { to: '/roommates', label: t('navRoommates'), icon: Sparkles },
    { to: '/favorites', label: t('navSaved'), icon: Heart, badge: user?.favorites.length || 0 },
    { to: '/messages', label: t('navMessages'), icon: MessageSquare, badge: totalUnread },
    { to: '/investor-metrics', label: t('navInvestor'), icon: TrendingUp },
  ];

  return (
    <>
      <header className={`navbar ${scrolled ? 'scrolled' : ''}`}>
        <div className="container navbar-inner">
          <div className="brand" onClick={() => navigate('/')}>
            <div className="brand-mark">
              <Home size={19} strokeWidth={2.3} />
            </div>
            <div className="brand-text">
              <span className="brand-name">VStay</span>
              <span className="brand-tag">{t('brandTag')}</span>
            </div>
          </div>

          <nav className="nav-links" aria-label="Primary navigation">
            {navItems.map(({ to, label, icon: Icon, end, badge }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                <Icon size={15} />
                <span>{label}</span>
                {!!badge && badge > 0 && <span className="nav-badge">{badge}</span>}
              </NavLink>
            ))}
            {user?.role === 'Admin' && (
              <NavLink
                to="/admin"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                <ShieldCheck size={15} color="#b45309" />
                <span>{t('navAdmin')}</span>
              </NavLink>
            )}
          </nav>

          <div className="nav-actions">
            <div className="lang-switcher hide-mobile" ref={langRef}>
              <button
                className="lang-btn"
                onClick={() => setLangOpen((o) => !o)}
                aria-label="Change language"
              >
                <Globe size={14} />
                <span>{LANGUAGES[lang].native}</span>
              </button>
              <AnimatePresence>
                {langOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.14 }}
                    className="lang-menu"
                  >
                    {(Object.keys(LANGUAGES) as Language[]).map((code) => (
                      <button
                        key={code}
                        className={`lang-option ${lang === code ? 'active' : ''}`}
                        onClick={() => {
                          setLang(code);
                          setLangOpen(false);
                        }}
                      >
                        <span>
                          {LANGUAGES[code].native}
                          <span className="text-xs text-muted" style={{ marginLeft: 6 }}>
                            {LANGUAGES[code].label}
                          </span>
                        </span>
                        {lang === code && <Check size={14} />}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {user ? (
              <div className="row hide-mobile" style={{ gap: 6 }}>
                <Link to="/dashboard" className="user-pill">
                  <span className="user-avatar">{getInitials(user.name)}</span>
                  <span>{user.name.split(' ')[0]}</span>
                </Link>
                <button className="icon-btn" onClick={logout} title={t('logout')} aria-label="Sign out">
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <button className="btn btn-primary btn-sm hide-mobile" onClick={() => navigate('/login')}>
                {t('login')}
              </button>
            )}

            <button
              className="mobile-toggle"
              onClick={() => setDrawerOpen((o) => !o)}
              aria-label="Toggle menu"
            >
              {drawerOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.18 }}
            className="mobile-drawer"
          >
            {navItems.map(({ to, label, icon: Icon, end, badge }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={() => setDrawerOpen(false)}
                className={({ isActive }) => (isActive ? 'active' : '')}
              >
                <Icon size={17} />
                <span style={{ flex: 1 }}>{label}</span>
                {!!badge && badge > 0 && <span className="nav-badge">{badge}</span>}
              </NavLink>
            ))}
            <NavLink to="/dashboard" onClick={() => setDrawerOpen(false)}>
              <LayoutDashboard size={17} />
              <span>{t('navDashboard')}</span>
            </NavLink>
            <NavLink to="/admin" onClick={() => setDrawerOpen(false)}>
              <ShieldCheck size={17} />
              <span>{t('navAdmin')}</span>
            </NavLink>

            <div className="divider" style={{ margin: '6px 0' }} />

            <div className="row wrap" style={{ gap: 6, padding: '4px 6px' }}>
              {(Object.keys(LANGUAGES) as Language[]).map((code) => (
                <button
                  key={code}
                  className={`chip ${lang === code ? 'active' : ''}`}
                  onClick={() => setLang(code)}
                >
                  {LANGUAGES[code].native}
                </button>
              ))}
            </div>

            {user ? (
              <button
                className="btn btn-danger-soft btn-block"
                style={{ marginTop: 8 }}
                onClick={() => {
                  logout();
                  setDrawerOpen(false);
                }}
              >
                <LogOut size={16} />
                {t('logout')} ({user.name.split(' ')[0]})
              </button>
            ) : (
              <button
                className="btn btn-primary btn-block"
                style={{ marginTop: 8 }}
                onClick={() => {
                  navigate('/login');
                  setDrawerOpen(false);
                }}
              >
                {t('login')}
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
