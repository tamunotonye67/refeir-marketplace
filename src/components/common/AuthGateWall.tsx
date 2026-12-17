import React, { useState } from 'react';
import { useAuth, SocialAuthProvider } from '../../context/AuthContext';
import {
  ArrowRight,
  Briefcase,
  Building2,
  ChevronLeft,
  Compass,
  Eye,
  EyeOff,
  Laptop,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Star,
  User as UserIcon,
  CheckCircle2,
  X,
} from 'lucide-react';
import {
  GLOBAL_COUNTRIES,
  AFRICAN_REGISTRATION_COUNTRIES,
  isAfricanCountry,
  isAfricaRestrictedRole,
} from '../../data/countries';
import { formatMoney } from '../../data/currencies';
import { TalentProfile } from '../../types';
import { RefeirLogo } from './RefeirLogo';
import { SocialAuthButtons } from '../auth/SocialAuthButtons';
import { TwoFactorChallenge } from '../auth/TwoFactorChallenge';
import '../../styles/two-factor.css';

interface AuthGateWallProps {
  pageName: string;
  roleRequired?: string;
  initialTab?: 'LOGIN' | 'SIGNUP';
  initialRole?: 'SCOUT' | 'TALENT' | 'AGENCY' | 'CLIENT';
  skipRoleStep?: boolean;
  talentToHire?: TalentProfile | null;
  onNavigate: (path: string) => void;
  onSuccess?: () => void;
  onClose?: () => void;
}

function formatShortName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length <= 1) return fullName;
  return `${parts[0]} ${parts[parts.length - 1].charAt(0)}.`;
}

export const AuthGateWall: React.FC<AuthGateWallProps> = ({
  pageName,
  initialTab = 'LOGIN',
  initialRole = 'CLIENT',
  skipRoleStep = false,
  talentToHire,
  onNavigate,
  onSuccess,
  onClose,
}) => {
  const { login, signup, loginWithSocial, checkEmailAuthProvider, geoLocation } = useAuth();
  const isNonAfricaIp = Boolean(geoLocation && !geoLocation.isAfrica);

  const [activeTab, setActiveTab] = useState<'LOGIN' | 'SIGNUP'>(
    talentToHire ? 'SIGNUP' : initialTab
  );
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [loginStep, setLoginStep] = useState<'EMAIL' | 'PASSWORD' | 'GOOGLE_PROMPT' | '2FA'>('EMAIL');
  const [signupStep, setSignupStep] = useState<'ROLE' | 'FORM'>(skipRoleStep ? 'FORM' : 'ROLE');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [dialCode, setDialCode] = useState('+234');
  const [role, setRole] = useState<'SCOUT' | 'TALENT' | 'AGENCY' | 'CLIENT'>(initialRole);
  const [country, setCountry] = useState('Nigeria');

  React.useEffect(() => {
    if (!geoLocation) return;
    if (!geoLocation.isAfrica) {
      if (isAfricaRestrictedRole(role)) {
        setRole('CLIENT');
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
  }, [geoLocation, role]);
  const [submitting, setSubmitting] = useState(false);
  const [pendingSocialLogin, setPendingSocialLogin] = useState<{
    provider: SocialAuthProvider;
    emailHint?: string;
  } | null>(null);

  const isStandaloneAuthPage =
    pageName === 'Refeir Account' || pageName === 'Client Registration';

  const completeNavigation = () => {
    if (onSuccess) {
      onSuccess();
      return;
    }
    if (talentToHire) {
      onNavigate(`/talent/${talentToHire.id}`);
      return;
    }
    if (isStandaloneAuthPage) {
      onNavigate('/jobs');
    }
  };

  const handleClose = () => {
    if (onClose) {
      onClose();
      return;
    }
    if (window.history.length > 1) {
      window.history.back();
    } else {
      onNavigate('/');
    }
  };

  const handleSocialSelect = async (provider: SocialAuthProvider, emailHint?: string) => {
    const fallbackEmail = provider === 'google' ? 'amara.okafor@gmail.com' : 'user@refeir.africa';
    const resolvedEmail = (emailHint || email || fallbackEmail).trim();

    if (activeTab === 'LOGIN') {
      let trusted = false;
      try {
        trusted = localStorage.getItem(`refeir_2fa_trusted_${resolvedEmail.toLowerCase()}`) === '1';
      } catch {}
      if (!trusted) {
        if (!email.trim()) {
          setEmail(resolvedEmail);
        }
        setPendingSocialLogin({
          provider,
          emailHint: emailHint?.trim() || (email.trim() || undefined),
        });
        setLoginStep('2FA');
        return;
      }
    }

    await loginWithSocial(provider, role, emailHint);
    completeNavigation();
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || submitting) return;
    if (loginStep === 'EMAIL') {
      const provider = await checkEmailAuthProvider(email.trim());
      if (provider === 'google') {
        setLoginStep('GOOGLE_PROMPT');
        return;
      }
      setLoginStep('PASSWORD');
      return;
    }
    if (loginStep === 'PASSWORD') {
      let trusted = false;
      try {
        trusted = localStorage.getItem(`refeir_2fa_trusted_${email.trim().toLowerCase()}`) === '1';
      } catch {}
      if (!trusted) {
        setPendingSocialLogin(null);
        setLoginStep('2FA');
        return;
      }
    }
    setSubmitting(true);
    try {
      await login(email.trim(), password || undefined);
      completeNavigation();
    } finally {
      setSubmitting(false);
    }
  };

  const handleComplete2FA = async (rememberDevice: boolean) => {
    setSubmitting(true);
    try {
      if (pendingSocialLogin) {
        await loginWithSocial(pendingSocialLogin.provider, role, pendingSocialLogin.emailHint);
        setPendingSocialLogin(null);
      } else {
        await login(email.trim(), password || undefined);
      }
      if (rememberDevice && email.trim()) {
        try {
          localStorage.setItem(`refeir_2fa_trusted_${email.trim().toLowerCase()}`, '1');
        } catch {}
      }
      completeNavigation();
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || submitting) return;
    const resolvedCountry =
      isAfricaRestrictedRole(role) && !isAfricanCountry(country) ? 'Nigeria' : country;
    if (isAfricaRestrictedRole(role) && !isAfricanCountry(resolvedCountry)) {
      return;
    }
    setSubmitting(true);
    try {
      const fName = firstName.trim() || name.trim().split(' ')[0] || 'User';
      const lName =
        lastName.trim() || name.trim().split(' ').slice(1).join(' ') || 'Member';
      await signup({
        first_name: fName,
        last_name: lName,
        email,
        password: password || undefined,
        phone: phone ? `${dialCode} ${phone}` : undefined,
        roles: [role],
        active_role: role,
        country: resolvedCountry,
      });
      completeNavigation();
    } finally {
      setSubmitting(false);
    }
  };

  // ===========================================================================
  // DEDICATED SPLIT-SCREEN "SIGN UP TO CONTACT [TALENT]" GATE
  // ===========================================================================
  if (talentToHire) {
    const shortName = formatShortName(talentToHire.full_name);
    const firstNameTalent = talentToHire.full_name.trim().split(/\s+/)[0] || shortName;
    const isVerified =
      talentToHire.verification_status === 'IDENTITY_VERIFIED' ||
      talentToHire.verification_status === 'PROFESSION_VERIFIED';

    return (
      <section className="rf-contact-gate">
        <div className="rf-contact-gate-left">
          <div className="rf-contact-gate-logo">
            <div
              onClick={() => onNavigate('/')}
              style={{ cursor: 'pointer', display: 'inline-flex' }}
            >
              <RefeirLogo size="md" showTagline={false} />
            </div>
          </div>

          <div className="rf-contact-gate-body">
            <div className="rf-contact-gate-title-row">
              <button
                type="button"
                className="rf-contact-gate-back"
                onClick={() => {
                  if (showEmailForm) {
                    setShowEmailForm(false);
                  } else {
                    handleClose();
                  }
                }}
                aria-label="Go back"
              >
                <ChevronLeft size={20} />
              </button>

              <h1 className="rf-contact-gate-heading">
                <span>{activeTab === 'LOGIN' ? 'Sign in to contact' : 'Sign up to contact'}</span>
                <span className="rf-contact-talent-chip">
                  <img src={talentToHire.avatar_url} alt={talentToHire.full_name} />
                  <span>{shortName}</span>
                </span>
              </h1>
            </div>

            <div className="rf-contact-stepper" aria-label="Onboarding steps">
              <div className="rf-contact-step is-active">
                <span className="rf-contact-step-badge is-done">
                  <CheckCircle2 size={14} />
                </span>
                <span>{activeTab === 'LOGIN' ? 'Sign in' : 'Sign up'}</span>
              </div>
              <span className="rf-contact-step-line" />
              <div className="rf-contact-step">
                <span className="rf-contact-step-badge">2</span>
                <span>Set up your profile</span>
              </div>
              <span className="rf-contact-step-line" />
              <div className="rf-contact-step">
                <span className="rf-contact-step-badge">3</span>
                <span>Contact {firstNameTalent}</span>
              </div>
            </div>

            {!showEmailForm ? (
              <div className="rf-contact-actions">
                <SocialAuthButtons
                  mode={activeTab}
                  onSelectProvider={handleSocialSelect}
                  dividerText="or"
                />

                <button
                  type="button"
                  className="rf-contact-email-btn"
                  onClick={() => setShowEmailForm(true)}
                >
                  <Mail size={16} />
                  <span>Continue with email</span>
                </button>
              </div>
            ) : activeTab === 'SIGNUP' ? (
              <form onSubmit={handleSignupSubmit} className="rf-contact-email-form">
                <div className="rf-auth-field">
                  <label className="rf-auth-field-label" htmlFor="rf-contact-name">
                    Full Name
                  </label>
                  <div className="rf-auth-input-wrap">
                    <UserIcon size={16} className="rf-auth-input-icon" />
                    <input
                      id="rf-contact-name"
                      type="text"
                      className="rf-auth-input"
                      placeholder="Amara Okafor"
                      value={name}
                      onChange={e => setName(e.target.value)}
                      autoComplete="name"
                      required
                    />
                  </div>
                </div>

                <div className="rf-auth-field">
                  <label className="rf-auth-field-label" htmlFor="rf-contact-email">
                    Work or Personal Email
                  </label>
                  <div className="rf-auth-input-wrap">
                    <Mail size={16} className="rf-auth-input-icon" />
                    <input
                      id="rf-contact-email"
                      type="email"
                      className="rf-auth-input"
                      placeholder="name@company.com"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      autoComplete="email"
                      required
                    />
                  </div>
                </div>

                <div className="rf-auth-field">
                  <label className="rf-auth-field-label" htmlFor="rf-contact-password">
                    Password
                  </label>
                  <div className="rf-auth-input-wrap">
                    <Lock size={16} className="rf-auth-input-icon" />
                    <input
                      id="rf-contact-password"
                      type={showPassword ? 'text' : 'password'}
                      className="rf-auth-input has-trailing"
                      placeholder="Create a password (min. 8 characters)"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      className="rf-auth-eye-btn"
                      onClick={() => setShowPassword(p => !p)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="rf-contact-submit-btn"
                >
                  {submitting ? 'Creating account...' : `Continue to contact ${firstNameTalent}`}
                </button>
              </form>
            ) : (
              <form onSubmit={handleLoginSubmit} className="rf-contact-email-form">
                <div className="rf-auth-field">
                  <label className="rf-auth-field-label" htmlFor="rf-contact-login-email">
                    Email Address
                  </label>
                  <div className="rf-auth-input-wrap">
                    <Mail size={16} className="rf-auth-input-icon" />
                    <input
                      id="rf-contact-login-email"
                      type="email"
                      className="rf-auth-input"
                      placeholder="name@company.com"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      autoComplete="email"
                      required
                    />
                  </div>
                </div>

                <div className="rf-auth-field">
                  <label className="rf-auth-field-label" htmlFor="rf-contact-login-password">
                    Password
                  </label>
                  <div className="rf-auth-input-wrap">
                    <Lock size={16} className="rf-auth-input-icon" />
                    <input
                      id="rf-contact-login-password"
                      type={showPassword ? 'text' : 'password'}
                      className="rf-auth-input has-trailing"
                      placeholder="Enter your password"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      className="rf-auth-eye-btn"
                      onClick={() => setShowPassword(p => !p)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="rf-contact-submit-btn"
                >
                  {submitting ? 'Signing in...' : `Sign in & contact ${firstNameTalent}`}
                </button>
              </form>
            )}

            <div className="rf-contact-switch-row">
              {activeTab === 'SIGNUP' ? (
                <>
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('LOGIN');
                      setShowEmailForm(false);
                    }}
                  >
                    Sign in
                  </button>
                </>
              ) : (
                <>
                  New to Refeir?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('SIGNUP');
                      setShowEmailForm(false);
                    }}
                  >
                    Sign up
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="rf-contact-gate-legal">
            By continuing, you agree to Refeir&apos;s{' '}
            <button type="button" onClick={() => onNavigate('/terms')}>
              Terms of Use
            </button>{' '}
            and{' '}
            <button type="button" onClick={() => onNavigate('/privacy')}>
              Privacy Policy
            </button>
            .
          </div>
        </div>

        <div className="rf-contact-gate-right">
          <button
            type="button"
            className="rf-contact-close-btn"
            onClick={handleClose}
            aria-label="Close"
          >
            <X size={20} />
          </button>

          <div className="rf-contact-profile-card">
            <div className="rf-contact-profile-avatar-wrap">
              <img
                src={talentToHire.avatar_url}
                alt={talentToHire.full_name}
                className="rf-contact-profile-avatar"
              />
            </div>

            <div className="rf-contact-profile-name">
              <span>{shortName}</span>
              {isVerified && (
                <ShieldCheck
                  size={17}
                  className="rf-contact-profile-verified"
                  aria-label="Verified Talent"
                />
              )}
            </div>

            <p className="rf-contact-profile-headline">{talentToHire.headline}</p>

            <div className="rf-contact-profile-location">
              <MapPin size={13} />
              <span>
                {talentToHire.city}, {talentToHire.country_name}
              </span>
            </div>

            <div className="rf-contact-profile-metrics">
              <div>
                <strong>{formatMoney(talentToHire.starting_price)}</strong>
                <span>Starting Rate</span>
              </div>
              <div>
                <strong>{talentToHire.completed_projects}</strong>
                <span>Jobs done</span>
              </div>
            </div>

            <div
              className="rf-contact-profile-stars"
              aria-label={`Rated ${talentToHire.rating.toFixed(1)} out of 5`}
            >
              {[0, 1, 2, 3, 4].map(i => (
                <Star key={i} size={20} className="rf-contact-star-icon" />
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  // ===========================================================================
  // MINIMALIST CENTERED LOG IN & SIGN UP PAGES
  // ===========================================================================
  const isRoleSelect = activeTab === 'SIGNUP' && signupStep === 'ROLE';
  const isSignupForm = activeTab === 'SIGNUP' && signupStep === 'FORM';

  return (
    <section className={`rf-min-auth ${isRoleSelect || isSignupForm ? 'is-role-select' : ''}`}>
      <div className="rf-min-auth-top">
        <div
          onClick={() => onNavigate('/')}
          style={{ cursor: 'pointer', display: 'inline-flex' }}
        >
          <RefeirLogo variant="full" size="sm" />
        </div>

        {isSignupForm && (
          <div className="rf-min-top-switch">
            {role === 'CLIENT' ? (
              <>
                <span>Looking for work?</span>
                <button type="button" onClick={() => setRole('TALENT')}>
                  Apply as talent
                </button>
              </>
            ) : (
              <>
                <span>Here to hire talent?</span>
                <button type="button" onClick={() => setRole('CLIENT')}>
                  Join as a Client
                </button>
              </>
            )}
          </div>
        )}
      </div>

      <div className="rf-min-auth-center">
        {activeTab === 'LOGIN' ? (
          <div className="rf-min-card">
            {loginStep === '2FA' ? (
              <TwoFactorChallenge
                email={email}
                onComplete={handleComplete2FA}
                onStartHelpForm={() => onNavigate('/help/two-step-reset')}
                onClose={handleClose}
              />
            ) : loginStep === 'GOOGLE_PROMPT' ? (
              <div className="rf-min-google-prompt">
                <h1 className="rf-min-title" style={{ marginBottom: '1rem' }}>Welcome</h1>
                <p className="rf-min-google-email">{email}</p>

                <button
                  type="button"
                  className="rf-min-oauth-btn rf-min-google-pill"
                  onClick={() => handleSocialSelect('google', email)}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                  </svg>
                  <span>Continue with Google</span>
                </button>

                <div className="rf-min-divider rf-min-google-or">
                  <span>OR</span>
                </div>

                <button
                  type="button"
                  className="rf-min-diff-way-btn"
                  onClick={() => {
                    setLoginStep('EMAIL');
                    setPassword('');
                  }}
                >
                  Log in a different way
                </button>
              </div>
            ) : (
              <>
                <h1 className="rf-min-title">Log in to Refeir</h1>

                <form onSubmit={handleLoginSubmit}>
                  {loginStep === 'EMAIL' ? (
                    <>
                      <div className="rf-min-input-wrap">
                        <UserIcon size={17} className="rf-min-input-icon" aria-hidden="true" />
                        <input
                          type="email"
                          className="rf-min-input"
                          placeholder="Username or Email"
                          value={email}
                          onChange={e => setEmail(e.target.value)}
                          autoComplete="email"
                          required
                        />
                      </div>

                      <button type="submit" className="rf-min-primary-btn">
                        Continue
                      </button>

                      <div className="rf-min-divider">
                        <span>or</span>
                      </div>

                      <div className="rf-min-oauth-stack">
                        <button
                          type="button"
                          className="rf-min-oauth-btn"
                          onClick={() => handleSocialSelect('google')}
                        >
                          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                          </svg>
                          <span>Continue with Google</span>
                        </button>

                        <button
                          type="button"
                          className="rf-min-oauth-btn"
                          onClick={() => handleSocialSelect('linkedin')}
                        >
                          <svg width="17" height="17" viewBox="0 0 24 24" fill="#0A66C2" aria-hidden="true">
                            <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                          </svg>
                          <span>Continue with LinkedIn</span>
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <div style={{ textAlign: 'center', marginBottom: '1rem', fontSize: '0.88rem', color: '#64748b' }}>
                        <span>{email}</span>{' '}
                        <button
                          type="button"
                          onClick={() => setLoginStep('EMAIL')}
                          style={{
                            border: 0,
                            background: 'transparent',
                            color: '#108a00',
                            fontWeight: 600,
                            cursor: 'pointer',
                            textDecoration: 'underline'
                          }}
                        >
                          Change
                        </button>
                      </div>

                      <div className="rf-min-input-wrap">
                        <Lock size={17} className="rf-min-input-icon" aria-hidden="true" />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          className="rf-min-input"
                          placeholder="Password"
                          value={password}
                          onChange={e => setPassword(e.target.value)}
                          autoComplete="current-password"
                          autoFocus
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(p => !p)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          style={{
                            position: 'absolute',
                            right: '0.75rem',
                            border: 0,
                            background: 'transparent',
                            color: '#64748b',
                            cursor: 'pointer',
                            display: 'grid',
                            placeItems: 'center'
                          }}
                        >
                          {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>

                      <button type="submit" disabled={submitting} className="rf-min-primary-btn">
                        {submitting ? 'Logging in...' : 'Log in'}
                      </button>
                    </>
                  )}
                </form>

                <div className="rf-min-switch-box">
                  <span>Don&apos;t have a Refeir account?</span>
                  <button
                    type="button"
                    className="rf-min-outline-btn"
                    onClick={() => {
                      setActiveTab('SIGNUP');
                      setSignupStep('ROLE');
                    }}
                  >
                    Sign Up
                  </button>
                </div>
              </>
            )}
          </div>
        ) : signupStep === 'ROLE' ? (
          <div className="rf-min-role-wrap">
            <h1 className="rf-min-title" style={{ marginBottom: '0.45rem' }}>
              Welcome to Refeir
            </h1>
            <p className="rf-min-role-sub">Which describes you best?</p>

            <div className="rf-min-role-grid">
              <button
                type="button"
                className="rf-min-role-card"
                onClick={() => {
                  setRole('CLIENT');
                  setSignupStep('FORM');
                }}
              >
                <div className="rf-min-role-art" aria-hidden="true">
                  <Briefcase size={38} strokeWidth={1.7} />
                </div>
                <span className="rf-min-role-title">
                  <span>I&apos;m hiring</span>
                  <ArrowRight size={16} />
                </span>
                <p className="rf-min-role-desc">Post jobs and hire vetted talent</p>
              </button>

              <button
                type="button"
                disabled={isNonAfricaIp}
                className="rf-min-role-card"
                style={isNonAfricaIp ? { opacity: 0.45, cursor: 'not-allowed' } : undefined}
                onClick={() => {
                  if (isNonAfricaIp) return;
                  setRole('TALENT');
                  setSignupStep('FORM');
                }}
              >
                <div className="rf-min-role-art" aria-hidden="true">
                  <Laptop size={38} strokeWidth={1.7} />
                </div>
                <span className="rf-min-role-title">
                  <span>I&apos;m a freelancer</span>
                  <ArrowRight size={16} />
                </span>
                <p className="rf-min-role-desc">
                  {isNonAfricaIp ? 'Available in Africa only' : 'Find jobs & get paid directly'}
                </p>
              </button>

              <button
                type="button"
                disabled={isNonAfricaIp}
                className="rf-min-role-card"
                style={isNonAfricaIp ? { opacity: 0.45, cursor: 'not-allowed' } : undefined}
                onClick={() => {
                  if (isNonAfricaIp) return;
                  setRole('AGENCY');
                  setSignupStep('FORM');
                }}
              >
                <div className="rf-min-role-art" aria-hidden="true">
                  <Building2 size={38} strokeWidth={1.7} />
                </div>
                <span className="rf-min-role-title">
                  <span>I&apos;m an agency</span>
                  <ArrowRight size={16} />
                </span>
                <p className="rf-min-role-desc">
                  {isNonAfricaIp ? 'Available in Africa only' : 'Pitch teams & manage client projects'}
                </p>
              </button>

              <button
                type="button"
                disabled={isNonAfricaIp}
                className="rf-min-role-card"
                style={isNonAfricaIp ? { opacity: 0.45, cursor: 'not-allowed' } : undefined}
                onClick={() => {
                  if (isNonAfricaIp) return;
                  setRole('SCOUT');
                  setSignupStep('FORM');
                }}
              >
                <div className="rf-min-role-art" aria-hidden="true">
                  <Compass size={38} strokeWidth={1.7} />
                </div>
                <span className="rf-min-role-title">
                  <span>I&apos;m a scout</span>
                  <ArrowRight size={16} />
                </span>
                <p className="rf-min-role-desc">
                  {isNonAfricaIp ? 'Available in Africa only' : 'Refer vetted talent & earn 10%'}
                </p>
              </button>
            </div>

            {isNonAfricaIp && geoLocation?.countryName && (
              <p style={{ margin: '0.25rem 0 0.75rem', fontSize: '0.82rem', color: '#64748b', textAlign: 'center' }}>
                Detected location: <strong>{geoLocation.countryName}</strong>. Talent, Scout, and Agency roles are restricted to Africa; Clients can join from anywhere.
              </p>
            )}

            <div style={{ fontSize: '0.9rem', color: '#475569' }}>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  setActiveTab('LOGIN');
                  setLoginStep('EMAIL');
                }}
                style={{
                  border: 0,
                  background: 'transparent',
                  color: '#108a00',
                  fontWeight: 600,
                  cursor: 'pointer',
                  textDecoration: 'underline'
                }}
              >
                Log in
              </button>
            </div>
          </div>
        ) : (
          <div className="rf-min-signup-wrap">
            <div className="rf-min-signup-head">
              <button
                type="button"
                className="rf-min-signup-back"
                onClick={() => setSignupStep('ROLE')}
                aria-label="Back to account type"
              >
                <ChevronLeft size={20} />
              </button>
              <h1 className="rf-min-title" style={{ margin: 0 }}>
                {role === 'CLIENT'
                  ? 'Sign up to hire talent'
                  : role === 'SCOUT'
                    ? 'Sign up to earn as a scout'
                    : role === 'AGENCY'
                      ? 'Register your agency'
                      : 'Sign up to find work'}
              </h1>
            </div>

            {(role === 'TALENT' || role === 'AGENCY') && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem', maxWidth: '320px', margin: '0 auto 1.15rem' }}>
                <button
                  type="button"
                  onClick={() => setRole('TALENT')}
                  className={role === 'TALENT' ? 'rf-min-primary-btn' : 'rf-min-oauth-btn'}
                  style={{ padding: '0.48rem 0.75rem', fontSize: '0.84rem' }}
                >
                  Individual Talent
                </button>
                <button
                  type="button"
                  onClick={() => setRole('AGENCY')}
                  className={role === 'AGENCY' ? 'rf-min-primary-btn' : 'rf-min-oauth-btn'}
                  style={{ padding: '0.48rem 0.75rem', fontSize: '0.84rem' }}
                >
                  Agency
                </button>
              </div>
            )}

            <div className="rf-min-oauth-row">
              <button
                type="button"
                className="rf-min-oauth-btn"
                onClick={() => handleSocialSelect('linkedin')}
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="#0A66C2" aria-hidden="true">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                </svg>
                <span>Continue with LinkedIn</span>
              </button>

              <button
                type="button"
                className="rf-min-oauth-btn"
                onClick={() => handleSocialSelect('google')}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                <span>Continue with Google</span>
              </button>
            </div>

            <div className="rf-min-divider">
              <span>or</span>
            </div>

            <form onSubmit={handleSignupSubmit}>
              <div className="rf-min-grid-2">
                <div className="rf-min-field">
                  <label className="rf-min-label" htmlFor="rf-min-first">First name</label>
                  <input
                    id="rf-min-first"
                    type="text"
                    className="rf-min-input no-icon"
                    value={firstName}
                    onChange={e => setFirstName(e.target.value)}
                    required
                  />
                </div>
                <div className="rf-min-field">
                  <label className="rf-min-label" htmlFor="rf-min-last">Last name</label>
                  <input
                    id="rf-min-last"
                    type="text"
                    className="rf-min-input no-icon"
                    value={lastName}
                    onChange={e => setLastName(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="rf-min-grid-2">
                <div className="rf-min-field">
                  <label className="rf-min-label" htmlFor="rf-min-email">
                    {role === 'CLIENT' ? 'Work email address' : 'Email'}
                  </label>
                  <input
                    id="rf-min-email"
                    type="email"
                    className="rf-min-input no-icon"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="rf-min-field">
                  <label className="rf-min-label" htmlFor="rf-min-pass">Password</label>
                  <div className="rf-min-input-wrap" style={{ marginBottom: 0 }}>
                    <input
                      id="rf-min-pass"
                      type={showPassword ? 'text' : 'password'}
                      className="rf-min-input no-icon"
                      placeholder="Password (8 or more characters)"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(p => !p)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      style={{
                        position: 'absolute',
                        right: '0.75rem',
                        border: 0,
                        background: 'transparent',
                        color: '#64748b',
                        cursor: 'pointer',
                        display: 'grid',
                        placeItems: 'center'
                      }}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="rf-min-field">
                <label className="rf-min-label" htmlFor="rf-min-country">Country</label>
                <select
                  id="rf-min-country"
                  className="rf-min-input no-icon"
                  value={isAfricaRestrictedRole(role) && !isAfricanCountry(country) ? 'Nigeria' : country}
                  onChange={e => setCountry(e.target.value)}
                >
                  {(isAfricaRestrictedRole(role) ? AFRICAN_REGISTRATION_COUNTRIES : GLOBAL_COUNTRIES).map(c => (
                    <option key={c.code} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
                {isAfricaRestrictedRole(role) && (
                  <p style={{ margin: '0.35rem 0 0', fontSize: '0.75rem', color: '#64748b' }}>
                    Talent, Scout, and Agency accounts are open to Africa only. Clients can register from anywhere in the world.
                  </p>
                )}
              </div>

              <label className="rf-min-check">
                <input type="checkbox" defaultChecked />
                <span>
                  {role === 'CLIENT'
                    ? 'Send me emails with tips on how to find talent that fits my needs.'
                    : role === 'SCOUT'
                      ? 'Send me emails with active briefs and scout commission opportunities.'
                      : 'Send me helpful emails to find rewarding work and job leads.'}
                </span>
              </label>

              <label className="rf-min-check">
                <input type="checkbox" required />
                <span>
                  Yes, I understand and agree to the{' '}
                  <button type="button" onClick={() => onNavigate('/terms')}>
                    Refeir Terms of Service
                  </button>
                  , including the{' '}
                  <button type="button" onClick={() => onNavigate('/terms')}>
                    User Agreement
                  </button>{' '}
                  and{' '}
                  <button type="button" onClick={() => onNavigate('/privacy')}>
                    Privacy Policy
                  </button>
                  .
                </span>
              </label>

              <div className="rf-min-create-wrap">
                <button type="submit" disabled={submitting} className="rf-min-create-btn">
                  {submitting ? 'Creating account...' : 'Create my account'}
                </button>

                <span style={{ fontSize: '0.88rem', color: '#475569' }}>
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('LOGIN');
                      setLoginStep('EMAIL');
                    }}
                    style={{
                      border: 0,
                      background: 'transparent',
                      color: '#108a00',
                      fontWeight: 600,
                      cursor: 'pointer',
                      textDecoration: 'underline'
                    }}
                  >
                    Log in
                  </button>
                </span>
              </div>
            </form>
          </div>
        )}
      </div>
    </section>
  );
};
