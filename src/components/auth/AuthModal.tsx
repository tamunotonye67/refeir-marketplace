import React, { useState, useEffect } from 'react';
import {
  X,
  Eye,
  EyeOff,
  ArrowLeft,
  Briefcase,
  Building2,
  Award,
  Compass,
  Check,
  Loader2,
  AlertCircle,
  CheckCircle2,
  LucideIcon,
} from 'lucide-react';
import { useAuth, SocialAuthProvider } from '../../context/AuthContext';
import { UserRole } from '../../types';
import { RefeirLogo } from '../common/RefeirLogo';
import {
  GLOBAL_COUNTRIES,
  AFRICAN_REGISTRATION_COUNTRIES,
  isAfricanCountry,
  isAfricaRestrictedRole,
} from '../../data/countries';
import { SOCIAL_AUTH_PROVIDERS } from './SocialAuthButtons';
import { TwoFactorChallenge } from './TwoFactorChallenge';

interface AuthModalProps {
  isOpen: boolean;
  initialMode: 'LOGIN' | 'SIGNUP';
  onClose: () => void;
  onSuccess: (role?: UserRole) => void;
  onNavigate?: (path: string) => void;
}

type SignupRole = 'CLIENT' | 'TALENT' | 'AGENCY' | 'SCOUT';

const ROLE_OPTIONS: {
  role: SignupRole;
  title: string;
  ctaLabel: string;
  formHeading: string;
  icon: LucideIcon;
}[] = [
  {
    role: 'CLIENT',
    title: "I'm a client, hiring for a project",
    ctaLabel: 'Join as a Client',
    formHeading: 'Sign up to hire talent',
    icon: Briefcase,
  },
  {
    role: 'TALENT',
    title: "I'm talent, looking for work",
    ctaLabel: 'Apply as Talent',
    formHeading: 'Sign up to find work you love',
    icon: Award,
  },
  {
    role: 'AGENCY',
    title: "I'm an agency, managing a team of talent",
    ctaLabel: 'Register as Agency',
    formHeading: 'Sign up to grow your agency',
    icon: Building2,
  },
  {
    role: 'SCOUT',
    title: "I'm a scout, referring & earning 10%",
    ctaLabel: 'Join as a Scout',
    formHeading: 'Sign up to earn as a scout',
    icon: Compass,
  },
];

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  initialMode,
  onClose,
  onSuccess,
  onNavigate,
}) => {
  const { login, signup, loginWithSocial, geoLocation } = useAuth();
  const isNonAfricaIp = Boolean(geoLocation && !geoLocation.isAfrica);

  const [mode, setMode] = useState<'LOGIN' | 'SIGNUP'>(initialMode);
  const [signupStep, setSignupStep] = useState<'ROLE' | 'FORM'>('ROLE');
  const [selectedRole, setSelectedRole] = useState<SignupRole>('CLIENT');

  // Login fields
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginStep, setLoginStep] = useState<'CREDENTIALS' | '2FA'>('CREDENTIALS');
  const [pendingLogin, setPendingLogin] = useState<{ email: string; password: string } | null>(null);

  // Signup fields
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [country, setCountry] = useState('Nigeria');
  const [agreedToTerms, setAgreedToTerms] = useState(true);

  // UI state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadingSocial, setLoadingSocial] = useState<SocialAuthProvider | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [resetSent, setResetSent] = useState(false);

  useEffect(() => {
    if (!geoLocation) return;
    if (!geoLocation.isAfrica) {
      if (isAfricaRestrictedRole(selectedRole)) {
        setSelectedRole('CLIENT');
      }
      if (geoLocation.countryName) {
        const match = GLOBAL_COUNTRIES.find(
          c => c.name.toLowerCase() === geoLocation.countryName.toLowerCase() || c.code === geoLocation.countryCode
        );
        if (match) setCountry(match.name);
      }
    } else if (geoLocation.countryName) {
      const match = AFRICAN_REGISTRATION_COUNTRIES.find(
        c => c.name.toLowerCase() === geoLocation.countryName.toLowerCase() || c.code === geoLocation.countryCode
      );
      if (match) setCountry(match.name);
    }
  }, [geoLocation, selectedRole]);

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setSignupStep('ROLE');
      setLoginStep('CREDENTIALS');
      setPendingLogin(null);
      setErrorMsg(null);
      setResetSent(false);
    }
  }, [isOpen, initialMode]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const activeRoleMeta = ROLE_OPTIONS.find(r => r.role === selectedRole) || ROLE_OPTIONS[0];

  const switchMode = (nextMode: 'LOGIN' | 'SIGNUP') => {
    setMode(nextMode);
    setSignupStep('ROLE');
    setLoginStep('CREDENTIALS');
    setPendingLogin(null);
    setErrorMsg(null);
    setResetSent(false);
  };

  const handleSocialAuth = async (provider: SocialAuthProvider) => {
    if (loadingSocial || isSubmitting) return;
    setErrorMsg(null);
    setLoadingSocial(provider);
    try {
      const targetRole: UserRole = mode === 'SIGNUP' ? selectedRole : 'CLIENT';
      await loginWithSocial(provider, targetRole);
      onClose();
      onSuccess(targetRole);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to continue with social sign in. Please try again.');
    } finally {
      setLoadingSocial(null);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setResetSent(false);

    const email = loginEmail.trim();
    const password = loginPassword.trim();
    if (!email || !password) {
      setErrorMsg('Please enter both your email and password.');
      return;
    }

    let isTrustedDevice = false;
    try {
      isTrustedDevice = localStorage.getItem(`refeir_2fa_trusted_${email.toLowerCase()}`) === '1';
    } catch {}

    if (!isTrustedDevice) {
      setPendingLogin({ email, password });
      setLoginStep('2FA');
      return;
    }

    setIsSubmitting(true);
    try {
      await login(email, password);
      setLoginEmail('');
      setLoginPassword('');
      onClose();
      onSuccess();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Invalid email or password. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleComplete2FA = async (rememberDevice: boolean) => {
    if (!pendingLogin) return;
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      await login(pendingLogin.email, pendingLogin.password);
      if (rememberDevice) {
        try {
          localStorage.setItem(`refeir_2fa_trusted_${pendingLogin.email.toLowerCase()}`, '1');
        } catch {}
      }
      setLoginEmail('');
      setLoginPassword('');
      setPendingLogin(null);
      setLoginStep('CREDENTIALS');
      onClose();
      onSuccess();
    } catch (err: any) {
      setLoginStep('CREDENTIALS');
      setErrorMsg(err?.message || 'Invalid email or password. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!firstName.trim() || !lastName.trim() || !signupEmail.trim()) {
      setErrorMsg('Please fill in your name and email address.');
      return;
    }
    if (signupPassword.trim().length > 0 && signupPassword.trim().length < 8) {
      setErrorMsg('Password must be at least 8 characters.');
      return;
    }
    if (!agreedToTerms) {
      setErrorMsg('Please agree to the Terms of Service and Privacy Policy to continue.');
      return;
    }
    if (isAfricaRestrictedRole(selectedRole) && !isAfricanCountry(country)) {
      setErrorMsg(
        'Talent, Scout, and Agency registration is restricted to Africa. Clients can register from any part of the world.'
      );
      return;
    }

    setIsSubmitting(true);
    try {
      await signup({
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        email: signupEmail.trim(),
        password: signupPassword.trim() || undefined,
        roles: [selectedRole],
        active_role: selectedRole,
        country,
      });
      setFirstName('');
      setLastName('');
      setSignupEmail('');
      setSignupPassword('');
      onClose();
      onSuccess(selectedRole);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not create your account. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotPassword = () => {
    setErrorMsg(null);
    if (!loginEmail.trim()) {
      setErrorMsg('Enter your email address above first to receive a reset link.');
      return;
    }
    setResetSent(true);
  };

  const renderSocialStack = () => (
    <div className="rf-uw-social-icons-bar" role="group" aria-label="Social sign in options">
      {SOCIAL_AUTH_PROVIDERS.map(provider => {
        const isBusy = loadingSocial === provider.id;
        return (
          <button
            key={provider.id}
            type="button"
            className="rf-uw-social-logo-btn"
            onClick={() => handleSocialAuth(provider.id)}
            disabled={Boolean(loadingSocial) || isSubmitting}
            aria-label={provider.label}
            title={provider.label}
          >
            {isBusy ? <Loader2 size={20} className="rf-spin" /> : provider.icon}
          </button>
        );
      })}
    </div>
  );

  return (
    <div
      className="rf-modal-backdrop rf-uw-backdrop"
      onClick={onClose}
      role="presentation"
    >
      <div
        className={`rf-modal-content rf-uw-modal${
          mode === 'SIGNUP' && signupStep === 'ROLE' ? ' is-wide' : ''
        }`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="rf-uw-auth-title"
        onClick={e => e.stopPropagation()}
      >
        {/* Top Bar: Logo or Back + Close */}
        <div className="rf-uw-topbar">
          {mode === 'SIGNUP' && signupStep === 'FORM' ? (
            <button
              type="button"
              className="rf-uw-back-btn"
              onClick={() => {
                setSignupStep('ROLE');
                setErrorMsg(null);
              }}
            >
              <ArrowLeft size={15} />
              <span>Change role</span>
            </button>
          ) : (
            <RefeirLogo variant="full" size="sm" />
          )}

          <button
            type="button"
            className="rf-uw-close-btn"
            onClick={onClose}
            aria-label="Close authentication modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* Inline Error / Reset Notice */}
        {errorMsg && (
          <div className="rf-uw-alert is-error" role="alert">
            <AlertCircle size={15} />
            <span>{errorMsg}</span>
          </div>
        )}
        {resetSent && (
          <div className="rf-uw-alert is-success" role="status">
            <CheckCircle2 size={15} />
            <span>Password reset instructions sent to {loginEmail.trim()}.</span>
          </div>
        )}

        {/* ================================================================
            VIEW 1: LOG IN
           ================================================================ */}
        {mode === 'LOGIN' && loginStep === '2FA' && pendingLogin && (
          <TwoFactorChallenge
            email={pendingLogin.email}
            onComplete={handleComplete2FA}
            onStartHelpForm={() => {
              onClose();
              onNavigate?.('/help/two-step-reset');
            }}
            onClose={onClose}
          />
        )}

        {mode === 'LOGIN' && loginStep === 'CREDENTIALS' && (
          <div className="rf-uw-body">
            <h2 id="rf-uw-auth-title" className="rf-uw-title">
              Log in to Refeir
            </h2>

            <form onSubmit={handleLoginSubmit} className="rf-uw-form">
              <div className="rf-uw-field">
                <label className="rf-uw-label" htmlFor="rf-login-email">
                  Email
                </label>
                <input
                  id="rf-login-email"
                  type="email"
                  className="rf-uw-input"
                  placeholder="name@company.com"
                  value={loginEmail}
                  onChange={e => setLoginEmail(e.target.value)}
                  autoComplete="email"
                  autoFocus
                  required
                />
              </div>

              <div className="rf-uw-field">
                <div className="rf-uw-label-row">
                  <label className="rf-uw-label" htmlFor="rf-login-password">
                    Password
                  </label>
                  <button
                    type="button"
                    className="rf-uw-link-btn"
                    onClick={handleForgotPassword}
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="rf-uw-password-wrap">
                  <input
                    id="rf-login-password"
                    type={showLoginPassword ? 'text' : 'password'}
                    className="rf-uw-input has-trailing"
                    placeholder="Enter your password"
                    value={loginPassword}
                    onChange={e => setLoginPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    className="rf-uw-eye-btn"
                    onClick={() => setShowLoginPassword(prev => !prev)}
                    aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                  >
                    {showLoginPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="rf-uw-primary-btn"
                disabled={isSubmitting || Boolean(loadingSocial)}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={16} className="rf-spin" />
                    <span>Logging in...</span>
                  </>
                ) : (
                  <span>Log in</span>
                )}
              </button>
            </form>

            <div className="rf-uw-divider">
              <span>or</span>
            </div>

            {renderSocialStack()}

            <div className="rf-uw-footer">
              <p className="rf-uw-footer-text">Don&apos;t have a Refeir account?</p>
              <button
                type="button"
                className="rf-uw-outline-btn"
                onClick={() => switchMode('SIGNUP')}
              >
                Sign up
              </button>
            </div>
          </div>
        )}

        {/* ================================================================
            VIEW 2A: SIGN UP — STEP 1 (ROLE CHOOSER)
           ================================================================ */}
        {mode === 'SIGNUP' && signupStep === 'ROLE' && (
          <div className="rf-uw-body">
            <h2 id="rf-uw-auth-title" className="rf-uw-title">
              Join as a client, talent, agency, or scout
            </h2>

            <div className="rf-uw-role-grid" role="radiogroup" aria-label="Account type">
              {ROLE_OPTIONS.map(opt => {
                const Icon = opt.icon;
                const isLocked = isNonAfricaIp && isAfricaRestrictedRole(opt.role);
                const isSelected = selectedRole === opt.role && !isLocked;
                return (
                  <button
                    key={opt.role}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    disabled={isLocked}
                    className={`rf-uw-role-card${isSelected ? ' is-selected' : ''}`}
                    style={isLocked ? { opacity: 0.45, cursor: 'not-allowed' } : undefined}
                    onClick={() => {
                      if (!isLocked) setSelectedRole(opt.role);
                    }}
                  >
                    <div className="rf-uw-role-card-top">
                      <span className="rf-uw-role-icon">
                        <Icon size={20} />
                      </span>
                      <span className={`rf-uw-radio${isSelected ? ' is-checked' : ''}`}>
                        {isSelected && <Check size={12} strokeWidth={3} />}
                      </span>
                    </div>
                    <div className="rf-uw-role-card-title">{opt.title}</div>
                    {isLocked && (
                      <div style={{ fontSize: '0.72rem', color: 'var(--rf-slate-400)', marginTop: '0.2rem' }}>
                        Africa only
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {isNonAfricaIp && geoLocation?.countryName && (
              <p style={{ margin: '0.75rem 0 0', fontSize: '0.78rem', color: 'var(--rf-slate-400)', textAlign: 'center' }}>
                Detected location: <strong>{geoLocation.countryName}</strong>. Talent, Scout, and Agency accounts are open to Africa only; Clients can register from anywhere.
              </p>
            )}

            <button
              type="button"
              className="rf-uw-primary-btn rf-uw-role-continue"
              onClick={() => {
                setErrorMsg(null);
                setSignupStep('FORM');
              }}
            >
              {activeRoleMeta.ctaLabel}
            </button>

            <div className="rf-uw-footer-inline">
              <span>Already have an account?</span>{' '}
              <button
                type="button"
                className="rf-uw-link-btn"
                onClick={() => switchMode('LOGIN')}
              >
                Log in
              </button>
            </div>
          </div>
        )}

        {/* ================================================================
            VIEW 2B: SIGN UP — STEP 2 (ACCOUNT FORM)
           ================================================================ */}
        {mode === 'SIGNUP' && signupStep === 'FORM' && (
          <div className="rf-uw-body">
            <h2 id="rf-uw-auth-title" className="rf-uw-title">
              {activeRoleMeta.formHeading}
            </h2>

            {renderSocialStack()}

            <div className="rf-uw-divider">
              <span>or</span>
            </div>

            <form onSubmit={handleSignupSubmit} className="rf-uw-form">
              <div className="rf-uw-name-row">
                <div className="rf-uw-field">
                  <label className="rf-uw-label" htmlFor="rf-signup-first">
                    First name
                  </label>
                  <input
                    id="rf-signup-first"
                    type="text"
                    className="rf-uw-input"
                    placeholder="Kwame"
                    value={firstName}
                    onChange={e => setFirstName(e.target.value)}
                    autoComplete="given-name"
                    required
                  />
                </div>
                <div className="rf-uw-field">
                  <label className="rf-uw-label" htmlFor="rf-signup-last">
                    Last name
                  </label>
                  <input
                    id="rf-signup-last"
                    type="text"
                    className="rf-uw-input"
                    placeholder="Mensah"
                    value={lastName}
                    onChange={e => setLastName(e.target.value)}
                    autoComplete="family-name"
                    required
                  />
                </div>
              </div>

              <div className="rf-uw-field">
                <label className="rf-uw-label" htmlFor="rf-signup-email">
                  {selectedRole === 'CLIENT' ? 'Work email' : 'Email'}
                </label>
                <input
                  id="rf-signup-email"
                  type="email"
                  className="rf-uw-input"
                  placeholder="name@company.com"
                  value={signupEmail}
                  onChange={e => setSignupEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>

              <div className="rf-uw-field">
                <label className="rf-uw-label" htmlFor="rf-signup-password">
                  Password
                </label>
                <div className="rf-uw-password-wrap">
                  <input
                    id="rf-signup-password"
                    type={showSignupPassword ? 'text' : 'password'}
                    className="rf-uw-input has-trailing"
                    placeholder="Password (8 or more characters)"
                    value={signupPassword}
                    onChange={e => setSignupPassword(e.target.value)}
                    autoComplete="new-password"
                    minLength={8}
                    required
                  />
                  <button
                    type="button"
                    className="rf-uw-eye-btn"
                    onClick={() => setShowSignupPassword(prev => !prev)}
                    aria-label={showSignupPassword ? 'Hide password' : 'Show password'}
                  >
                    {showSignupPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="rf-uw-field">
                <label className="rf-uw-label" htmlFor="rf-signup-country">
                  Country
                </label>
                <select
                  id="rf-signup-country"
                  className="rf-uw-input rf-uw-select"
                  value={isAfricaRestrictedRole(selectedRole) && !isAfricanCountry(country) ? 'Nigeria' : country}
                  onChange={e => setCountry(e.target.value)}
                >
                  <optgroup label="Pan-African Markets">
                    {AFRICAN_REGISTRATION_COUNTRIES.map(c => (
                      <option key={c.code} value={c.name}>
                        {c.flag} {c.name}
                      </option>
                    ))}
                  </optgroup>
                  {selectedRole === 'CLIENT' && (
                    <optgroup label="Global Client Markets">
                      {GLOBAL_COUNTRIES.filter(c => c.region === 'GLOBAL').map(c => (
                        <option key={c.code} value={c.name}>
                          {c.flag} {c.name}
                        </option>
                      ))}
                    </optgroup>
                  )}
                </select>
                {isAfricaRestrictedRole(selectedRole) && (
                  <p style={{ margin: '0.35rem 0 0', fontSize: '0.75rem', color: 'var(--rf-slate-400)' }}>
                    Talent, Scout, and Agency accounts are open to residents in Africa only. Clients can register worldwide.
                  </p>
                )}
              </div>

              <label className="rf-uw-terms">
                <input
                  type="checkbox"
                  checked={agreedToTerms}
                  onChange={e => setAgreedToTerms(e.target.checked)}
                />
                <span>
                  Yes, I understand and agree to the{' '}
                  <button
                    type="button"
                    className="rf-uw-terms-link"
                    onClick={() => {
                      onClose();
                      onNavigate?.('/terms');
                    }}
                  >
                    Terms of Service
                  </button>{' '}
                  and{' '}
                  <button
                    type="button"
                    className="rf-uw-terms-link"
                    onClick={() => {
                      onClose();
                      onNavigate?.('/privacy');
                    }}
                  >
                    Privacy Policy
                  </button>
                  .
                </span>
              </label>

              <button
                type="submit"
                className="rf-uw-primary-btn"
                disabled={isSubmitting || Boolean(loadingSocial)}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={16} className="rf-spin" />
                    <span>Creating account...</span>
                  </>
                ) : (
                  <span>Create my account</span>
                )}
              </button>
            </form>

            <div className="rf-uw-footer-inline">
              <span>Already have an account?</span>{' '}
              <button
                type="button"
                className="rf-uw-link-btn"
                onClick={() => switchMode('LOGIN')}
              >
                Log in
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
