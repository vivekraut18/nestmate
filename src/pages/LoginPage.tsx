import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Home, Lock, Mail, ShieldCheck, UserCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Role } from '../types';

export const LoginPage: React.FC = () => {
  const { loginAsRole } = useApp();
  const navigate = useNavigate();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>('Buyer');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Please enter your email and password.');
      return;
    }
    if (mode === 'signup' && !name.trim()) {
      setError('Please enter your full name.');
      return;
    }
    setError('');
    loginAsRole(role, {
      email: email.trim(),
      ...(name.trim() ? { name: name.trim() } : {}),
    });
    navigate(role === 'Admin' ? '/admin' : '/dashboard');
  };

  const quickLogin = (r: Role) => {
    loginAsRole(r);
    navigate(r === 'Admin' ? '/admin' : '/dashboard');
  };

  return (
    <div className="login-shell">
      <div className="login-hero">
        <div className="row" style={{ gap: 10 }}>
          <div className="brand-mark" style={{ background: 'rgba(255,255,255,0.16)', boxShadow: 'none' }}>
            <Home size={20} />
          </div>
          <span className="brand-name" style={{ color: '#fff' }}>VStay</span>
        </div>

        <div className="stack-lg" style={{ maxWidth: 440 }}>
          <h1 style={{ color: '#fff', fontSize: '2.6rem', fontWeight: 800, lineHeight: 1.08 }}>
            Verified rooms. Better roommates. Zero broker chaos.
          </h1>
          <div className="stack-sm" style={{ color: 'rgba(255,255,255,0.82)', fontSize: '0.94rem' }}>
            <span className="row" style={{ gap: 8 }}>
              <CheckCircle2 size={17} color="#4ade80" /> Live bed availability updated by verified owners
            </span>
            <span className="row" style={{ gap: 8 }}>
              <CheckCircle2 size={17} color="#4ade80" /> Nearby mess & tiffin ratings before you move
            </span>
            <span className="row" style={{ gap: 8 }}>
              <CheckCircle2 size={17} color="#4ade80" /> Direct owner chat & visit scheduling
            </span>
          </div>
        </div>

        <div className="text-xs" style={{ color: 'rgba(255,255,255,0.55)' }}>
          Trusted by students across Pune, Mumbai, Bengaluru & Delhi NCR
        </div>
      </div>

      <div className="login-form-area">
        <div className="login-card stack-md">
          <div>
            <h2 style={{ fontSize: '1.65rem', fontWeight: 800 }}>
              {mode === 'login' ? 'Welcome back' : 'Create your account'}
            </h2>
            <p className="text-sm text-muted" style={{ marginTop: 4 }}>
              {mode === 'login'
                ? 'Sign in to manage saved stays, chats, and visits.'
                : 'Join VStay to find verified housing near your campus.'}
            </p>
          </div>

          <div className="view-toggle" style={{ width: '100%' }}>
            <button
              style={{ flex: 1, justifyContent: 'center', padding: '8px 12px' }}
              className={mode === 'login' ? 'active' : ''}
              onClick={() => setMode('login')}
            >
              Sign in
            </button>
            <button
              style={{ flex: 1, justifyContent: 'center', padding: '8px 12px' }}
              className={mode === 'signup' ? 'active' : ''}
              onClick={() => setMode('signup')}
            >
              Sign up
            </button>
          </div>

          <form onSubmit={handleSubmit} className="stack-md">
            {mode === 'signup' && (
              <div className="field">
                <label>Full name</label>
                <input
                  className="input"
                  placeholder="Aarav Deshmukh"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            )}

            <div className="field">
              <label>Email address</label>
              <div className="input-icon-wrap">
                <Mail size={16} className="input-icon" />
                <input
                  type="email"
                  className="input"
                  placeholder="you@college.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="field">
              <label>Password</label>
              <div className="input-icon-wrap">
                <Lock size={16} className="input-icon" />
                <input
                  type="password"
                  className="input"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="field">
              <label>I am signing in as</label>
              <div className="chip-grid">
                {(['Buyer', 'Seller', 'Admin'] as Role[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    className={`chip outline ${role === r ? 'active' : ''}`}
                    onClick={() => setRole(r)}
                  >
                    {r === 'Buyer' ? 'Student' : r === 'Seller' ? 'Property Owner' : 'Admin'}
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <div className="badge badge-danger" style={{ borderRadius: 10, padding: '8px 12px' }}>
                {error}
              </div>
            )}

            <button type="submit" className="btn btn-primary btn-lg btn-block">
              {mode === 'login' ? 'Sign in' : 'Create account'}
            </button>
          </form>

          <div className="divider" />

          <div className="stack-sm">
            <div className="text-xs text-muted" style={{ textAlign: 'center', fontWeight: 600 }}>
              ONE-CLICK DEMO ACCESS
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              <button className="btn btn-outline btn-sm" onClick={() => quickLogin('Buyer')}>
                <UserCheck size={14} /> Student
              </button>
              <button className="btn btn-outline btn-sm" onClick={() => quickLogin('Seller')}>
                <Home size={14} /> Owner
              </button>
              <button className="btn btn-outline btn-sm" onClick={() => quickLogin('Admin')}>
                <ShieldCheck size={14} /> Admin
              </button>
            </div>
          </div>

          <Link to="/" className="row text-sm font-semibold text-muted" style={{ justifyContent: 'center', gap: 6 }}>
            <ArrowLeft size={14} /> Back to explore
          </Link>
        </div>
      </div>
    </div>
  );
};
