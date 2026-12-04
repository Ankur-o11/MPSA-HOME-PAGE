import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import {
  User,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../../config/api';
import SchoolLogo from '../../components/SchoolLogo';
import '../styles/admin-login.css';

const REMEMBER_STORAGE_KEY = 'mpsa_remembered_admin';

const GOLD_PARTICLES = [
  { size: '3.2px', left: '8%', top: '18%', duration: '11s', delay: '0.4s' },
  { size: '2.4px', left: '16%', top: '72%', duration: '13s', delay: '2.1s' },
  { size: '3.8px', left: '28%', top: '34%', duration: '9.5s', delay: '1.2s' },
  { size: '2.2px', left: '42%', top: '82%', duration: '12s', delay: '3.0s' },
  { size: '3.0px', left: '54%', top: '14%', duration: '10.5s', delay: '0.8s' },
  { size: '2.6px', left: '66%', top: '62%', duration: '14s', delay: '1.7s' },
  { size: '3.4px', left: '78%', top: '24%', duration: '11.5s', delay: '2.6s' },
  { size: '2.1px', left: '88%', top: '76%', duration: '10s', delay: '0.2s' },
  { size: '2.9px', left: '92%', top: '42%', duration: '12.5s', delay: '3.4s' },
  { size: '2.5px', left: '34%', top: '52%', duration: '13.5s', delay: '1.9s' },
  { size: '3.1px', left: '60%', top: '88%', duration: '9.8s', delay: '2.9s' },
  { size: '2.3px', left: '12%', top: '46%', duration: '11.2s', delay: '1.0s' }
];

export default function AdminLogin() {
  const [identifier, setIdentifier] = useState(() => {
    try {
      return localStorage.getItem(REMEMBER_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(() => {
    try {
      return Boolean(localStorage.getItem(REMEMBER_STORAGE_KEY));
    } catch {
      return false;
    }
  });
  const [showForgotHelp, setShowForgotHelp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [logoUrl, setLogoUrl] = useState('');

  const { login, loading, error, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/admin/dashboard';

  useEffect(() => {
    let active = true;
    async function fetchLogo() {
      try {
        const res = await fetch(`${API_BASE_URL}/public/contact-settings`);
        if (res.ok) {
          const data = await res.json();
          if (active && data?.logoUrl) setLogoUrl(data.logoUrl);
        }
      } catch {
        // Keep official default SchoolLogo fallback when offline
      }
    }
    fetchLogo();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (rememberMe && identifier.trim()) {
        localStorage.setItem(REMEMBER_STORAGE_KEY, identifier.trim());
      } else {
        localStorage.removeItem(REMEMBER_STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota / privacy mode restrictions
    }

    const result = await login(identifier, password);
    if (result.success) {
      navigate(from, { replace: true });
    }
  };

  return (
    <div className="admin-login-shell">
      {/* Ambient Midnight Emerald & Champagne Gold Background */}
      <div className="admin-login-ambient" aria-hidden="true">
        <div className="admin-login-glow admin-login-glow-1" />
        <div className="admin-login-glow admin-login-glow-2" />
        <div className="admin-login-glow admin-login-glow-3" />
        <div className="rajputana-lattice" />
        <div>
          {GOLD_PARTICLES.map((dot, idx) => (
            <span
              key={idx}
              className="gold-particle"
              style={{
                width: dot.size,
                height: dot.size,
                left: dot.left,
                top: dot.top,
                '--duration': dot.duration,
                '--delay': dot.delay
              }}
            />
          ))}
        </div>
      </div>

      {/* Main Two-Column / Responsive Stacked Container */}
      <main className="admin-login-main">
        <div className="admin-login-grid">
          {/* LEFT SECTION: Royal Emblem, School Name & Heritage Tagline */}
          <section className="admin-login-brand">
            <div className="admin-login-emblem-wrap">
              <div className="admin-login-emblem-halo" />
              <div className="admin-login-emblem-ring">
                <div className="admin-login-emblem-inner">
                  <SchoolLogo logoUrl={logoUrl} size={96} />
                </div>
              </div>
            </div>

            <h1 className="admin-login-school-name">
              MAHARANA PRATAP SCIENCE ACADEMY
            </h1>

            <div className="admin-login-divider" aria-hidden="true">
              <span className="admin-login-divider-line-l" />
              <span className="admin-login-divider-diamond" />
              <span className="admin-login-divider-line-r" />
            </div>

            <p className="admin-login-tagline-hi">
              ज्ञान से पहचान, संस्कारों से सम्मान
            </p>
            <p className="admin-login-tagline-en">
              Institutional Excellence &amp; Academic Governance
            </p>
          </section>

          {/* RIGHT SECTION: Frosted Dark Emerald Glassmorphism Login Card */}
          <section className="admin-login-card-col">
            <div className="admin-login-card">
              <div className="admin-login-card-topline" aria-hidden="true" />

              <div className="admin-login-pill">
                <span className="admin-login-pill-dot" />
                <span className="admin-login-pill-text">MPSA ADMIN PORTAL</span>
              </div>

              <div className="admin-login-heading-wrap">
                <h2 className="admin-login-heading">Welcome Back</h2>
                <p className="admin-login-subheading">
                  Access Your Administration Portal
                </p>
              </div>

              {error && (
                <div className="admin-login-error-box" role="alert">
                  <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '1px' }} />
                  <span>{error}</span>
                </div>
              )}

              <form className="admin-login-form" onSubmit={handleSubmit}>
                <div>
                  <label className="admin-login-label" htmlFor="admin-identifier">
                    Username or Email
                  </label>
                  <div className="admin-login-input-wrap">
                    <span className="admin-login-input-icon" aria-hidden="true">
                      <User size={18} />
                    </span>
                    <input
                      id="admin-identifier"
                      name="username"
                      type="text"
                      autoComplete="username"
                      className="admin-login-input"
                      placeholder="admin@mpsaschool.edu.in"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="admin-login-label" htmlFor="admin-password">
                    Password
                  </label>
                  <div className="admin-login-input-wrap">
                    <span className="admin-login-input-icon" aria-hidden="true">
                      <Lock size={18} />
                    </span>
                    <input
                      id="admin-password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      className="admin-login-input admin-login-input-password"
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                    <button
                      type="button"
                      className="admin-login-eye-btn"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowPassword((prev) => !prev)}
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <div className="admin-login-options">
                  <label className="admin-login-remember">
                    <input
                      type="checkbox"
                      name="remember"
                      className="admin-login-checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                    />
                    <span>Remember Me</span>
                  </label>
                  <button
                    type="button"
                    className="admin-login-forgot-btn"
                    onClick={() => setShowForgotHelp((prev) => !prev)}
                  >
                    Forgot Password?
                  </button>
                </div>

                {showForgotHelp && (
                  <div className="admin-login-info-box">
                    For security, administrator passwords are managed on the backend. Contact the MPSA System Administrator or update <code>ADMIN_PASSWORD</code> in server environment variables.
                  </div>
                )}

                <button
                  type="submit"
                  className="admin-login-submit-btn"
                  disabled={loading}
                >
                  <span>{loading ? 'Signing In...' : 'Sign In'}</span>
                  <ArrowRight size={18} />
                </button>
              </form>
            </div>
          </section>
        </div>
      </main>

      {/* BOTTOM FOOTER */}
      <footer className="admin-login-footer">
        <div className="admin-login-footer-inner">
          <Link to="/" className="admin-login-back-link">
            <ArrowLeft size={16} />
            <span>Return to Public School Website</span>
          </Link>
          <p className="admin-login-copyright">
            Copyright &copy; {new Date().getFullYear()} Maharana Pratap Science Academy.
          </p>
          <div className="admin-login-secure-badge">
            <ShieldCheck size={16} />
            <span>Secure Administrative Access.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
