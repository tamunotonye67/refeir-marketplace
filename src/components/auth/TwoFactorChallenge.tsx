import React, { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import '../../styles/two-factor.css';

export type TwoFactorMethod =
  | 'AUTH_APP'
  | 'APP_PUSH'
  | 'SMS_CODE'
  | 'EMAIL_CODE'
  | 'VERIFICATION_HELP';

interface TwoFactorChallengeProps {
  email: string;
  onComplete: (rememberDevice: boolean) => void;
  onStartHelpForm: () => void;
  onClose: () => void;
}

function maskEmailAddress(email: string): string {
  const [local, domain] = email.split('@');
  if (!local || !domain) return 't******r@gmail.com';
  if (local.length <= 2) return `${local[0] || 'u'}***@${domain}`;
  return `${local[0]}${'*'.repeat(Math.min(6, local.length - 2))}${local[local.length - 1]}@${domain}`;
}

export const TwoFactorChallenge: React.FC<TwoFactorChallengeProps> = ({
  email,
  onComplete,
  onStartHelpForm,
  onClose
}) => {
  const [method, setMethod] = useState<TwoFactorMethod>('AUTH_APP');
  const [code, setCode] = useState('');
  const [rememberDevice, setRememberDevice] = useState(false);
  const [pushSent, setPushSent] = useState(false);
  const [smsSent, setSmsSent] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [resentFeedback, setResentFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const maskedEmail = useMemo(() => maskEmailAddress(email), [email]);

  const switchMethod = (next: TwoFactorMethod) => {
    setMethod(next);
    setCode('');
    setPushSent(false);
    setSmsSent(false);
    setEmailSent(false);
    setResentFeedback(null);
    setError(null);
  };

  const handleVerifyCode = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = code.trim();
    if (cleaned.length < 4) {
      setError('Please enter a valid verification code (at least 4 digits).');
      return;
    }
    setError(null);
    onComplete(rememberDevice);
  };

  return (
    <div className="rf-2fa-card">
      {method === 'VERIFICATION_HELP' && (
        <button
          type="button"
          className="rf-2fa-close-top"
          onClick={onClose}
          aria-label="Close verification help"
        >
          <X size={18} />
        </button>
      )}

      {/* Bespoke Refeir SVG Illustrations (original artwork per step) */}
      <div className="rf-2fa-art" aria-hidden="true">
        {method === 'AUTH_APP' && (
          <svg width="112" height="88" viewBox="0 0 112 88" fill="none">
            <rect x="8" y="8" width="76" height="54" rx="8" fill="#0D3B2B" stroke="#108A00" strokeWidth="2.5" />
            <rect x="36" y="62" width="20" height="8" rx="2" fill="#94A3B8" />
            <rect x="28" y="70" width="36" height="4" rx="2" fill="#CBD5E1" />
            <circle cx="44" cy="31" r="7" fill="#34D399" />
            <path d="M40 37H48L50 47H38L40 37Z" fill="#34D399" />
            <rect x="66" y="24" width="34" height="54" rx="7" fill="#108A00" stroke="#065F46" strokeWidth="2" />
            <rect x="70" y="31" width="26" height="38" rx="3" fill="#ECFDF5" />
            <circle cx="83" cy="46" r="5" stroke="#108A00" strokeWidth="2.5" />
            <path d="M83 51V60M83 56H87" stroke="#108A00" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        )}

        {method === 'APP_PUSH' && (
          <svg width="104" height="88" viewBox="0 0 104 88" fill="none">
            <rect x="32" y="10" width="40" height="68" rx="8" fill="#0F172A" stroke="#108A00" strokeWidth="2.5" />
            <rect x="36" y="18" width="32" height="50" rx="4" fill="#1E293B" />
            <circle cx="52" cy="73" r="2.5" fill="#10B981" />
            <rect x="20" y="24" width="44" height="22" rx="6" fill="#ECFDF5" stroke="#108A00" strokeWidth="2" />
            <circle cx="32" cy="35" r="2.2" fill="#108A00" />
            <circle cx="41" cy="35" r="2.2" fill="#10B981" />
            <circle cx="50" cy="35" r="2.2" fill="#6EE7B7" />
          </svg>
        )}

        {method === 'SMS_CODE' && (
          <svg width="104" height="88" viewBox="0 0 104 88" fill="none">
            <rect x="26" y="14" width="38" height="64" rx="8" fill="#108A00" />
            <rect x="30" y="21" width="30" height="48" rx="4" fill="#F8FAFC" />
            <circle cx="45" cy="73" r="2.2" fill="#DCFCE7" />
            <rect x="46" y="8" width="44" height="28" rx="8" fill="#ECFDF5" stroke="#108A00" strokeWidth="2" />
            <path d="M56 36L52 43L63 36" fill="#ECFDF5" stroke="#108A00" strokeWidth="2" strokeLinejoin="round" />
            <line x1="54" y1="18" x2="80" y2="18" stroke="#108A00" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="54" y1="25" x2="74" y2="25" stroke="#6EE7B7" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        )}

        {method === 'EMAIL_CODE' && (
          <svg width="108" height="88" viewBox="0 0 108 88" fill="none">
            <rect x="18" y="26" width="66" height="44" rx="7" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="2" />
            <path d="M20 29L51 50L82 29" stroke="#64748B" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="80" cy="24" r="12" fill="#108A00" />
            <path d="M75 24.5L78.5 28L85.5 20.5" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}

        {method === 'VERIFICATION_HELP' && (
          <svg width="120" height="88" viewBox="0 0 120 88" fill="none">
            <circle cx="40" cy="30" r="10" fill="#108A00" />
            <path d="M24 64C24 53 31 46 40 46C49 46 56 53 56 64" fill="#DCFCE7" stroke="#108A00" strokeWidth="2.2" />
            <circle cx="78" cy="34" r="9" fill="#0F172A" />
            <path d="M64 64C64 54 70 48 78 48C86 48 92 54 92 64" fill="#E2E8F0" stroke="#0F172A" strokeWidth="2.2" />
            <rect x="47" y="10" width="28" height="16" rx="6" fill="#ECFDF5" stroke="#108A00" strokeWidth="1.8" />
            <circle cx="56" cy="18" r="1.8" fill="#108A00" />
            <circle cx="61" cy="18" r="1.8" fill="#108A00" />
            <circle cx="66" cy="18" r="1.8" fill="#108A00" />
          </svg>
        )}
      </div>

      {/* Step 1: Authenticator App */}
      {method === 'AUTH_APP' && (
        <form onSubmit={handleVerifyCode}>
          <h2 className="rf-2fa-title">Verify an authenticator app code to continue</h2>
          <ol className="rf-2fa-steps">
            <li>Open your authenticator app</li>
            <li>Find the newest code for your Refeir account.</li>
            <li>Enter the one-time code before it expires.</li>
          </ol>

          {error && <div className="rf-2fa-error">{error}</div>}

          <input
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            className="rf-2fa-input"
            placeholder="Enter authentication code"
            value={code}
            onChange={e => setCode(e.target.value)}
            aria-label="Enter authentication code"
          />

          <label className="rf-2fa-check">
            <input
              type="checkbox"
              checked={rememberDevice}
              onChange={e => setRememberDevice(e.target.checked)}
            />
            <span>Remember this device</span>
          </label>

          <div className="rf-2fa-actions">
            <button
              type="button"
              className="rf-2fa-link-btn"
              onClick={() => switchMethod('APP_PUSH')}
            >
              Try another method
            </button>
            <button type="submit" className="rf-2fa-primary-btn">
              Verify
            </button>
          </div>
        </form>
      )}

      {/* Step 2: Refeir App Notification */}
      {method === 'APP_PUSH' && (
        <div>
          <h2 className="rf-2fa-title">Verify a Refeir app notification to continue</h2>
          {!pushSent ? (
            <ol className="rf-2fa-steps">
              <li>Send the notification.</li>
              <li>Open it on your mobile device and follow its instructions.</li>
            </ol>
          ) : (
            <>
              <p className="rf-2fa-copy" style={{ marginBottom: '0.45rem' }}>
                Didn&apos;t receive it?
              </p>
              <p className="rf-2fa-copy">
                Open the Refeir app and tap Yes to confirm it&apos;s you.
              </p>

              {resentFeedback && <div className="rf-2fa-notice">{resentFeedback}</div>}

              <label className="rf-2fa-check" style={{ display: 'flex' }}>
                <input
                  type="checkbox"
                  checked={rememberDevice}
                  onChange={e => setRememberDevice(e.target.checked)}
                />
                <span>Remember this device</span>
              </label>

              <div style={{ marginBottom: '1rem' }}>
                <button
                  type="button"
                  className="rf-2fa-resend-btn"
                  onClick={() => onComplete(rememberDevice)}
                >
                  I&apos;ve tapped Yes &mdash; continue
                </button>
              </div>
            </>
          )}

          <div className="rf-2fa-actions">
            <button
              type="button"
              className="rf-2fa-link-btn"
              onClick={() => switchMethod('SMS_CODE')}
            >
              Try another method
            </button>
            {!pushSent ? (
              <button
                type="button"
                className="rf-2fa-primary-btn"
                onClick={() => {
                  setPushSent(true);
                  setResentFeedback(null);
                }}
              >
                Send
              </button>
            ) : (
              <button
                type="button"
                className="rf-2fa-primary-btn"
                onClick={() => setResentFeedback('Notification resent to your Refeir app.')}
              >
                Resend
              </button>
            )}
          </div>
        </div>
      )}

      {/* Step 3: SMS Text Code */}
      {method === 'SMS_CODE' && (
        <form onSubmit={handleVerifyCode}>
          <h2 className="rf-2fa-title">Verify a code via SMS text to continue</h2>
          {!smsSent ? (
            <p className="rf-2fa-copy">
              Send a text message to (•••) ••• 3736 with a one-time code.
            </p>
          ) : (
            <>
              <p className="rf-2fa-copy">
                Open the text message sent to (•••) ••• 3736.
              </p>

              {error && <div className="rf-2fa-error">{error}</div>}
              {resentFeedback && <div className="rf-2fa-notice">{resentFeedback}</div>}

              <label className="rf-2fa-field-label" htmlFor="rf-2fa-sms-input">
                What verification code did you receive?
              </label>
              <input
                id="rf-2fa-sms-input"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                className="rf-2fa-input"
                placeholder="Enter verification code"
                value={code}
                onChange={e => setCode(e.target.value)}
                aria-label="Enter verification code"
              />

              <p className="rf-2fa-resend-row">
                Didn&apos;t receive your code?{' '}
                <button
                  type="button"
                  className="rf-2fa-resend-btn"
                  onClick={() => setResentFeedback('A new SMS code was sent to (•••) ••• 3736.')}
                >
                  Resend
                </button>
              </p>

              <label className="rf-2fa-check">
                <input
                  type="checkbox"
                  checked={rememberDevice}
                  onChange={e => setRememberDevice(e.target.checked)}
                />
                <span>Remember this device</span>
              </label>
            </>
          )}

          <div className="rf-2fa-actions">
            <button
              type="button"
              className="rf-2fa-link-btn"
              onClick={() => switchMethod('EMAIL_CODE')}
            >
              Try another method
            </button>
            {!smsSent ? (
              <button
                type="button"
                className="rf-2fa-primary-btn"
                onClick={() => {
                  setSmsSent(true);
                  setResentFeedback(null);
                }}
              >
                Send
              </button>
            ) : (
              <button type="submit" className="rf-2fa-primary-btn">
                Verify
              </button>
            )}
          </div>
        </form>
      )}

      {/* Step 4: Email Verification Code */}
      {method === 'EMAIL_CODE' && (
        <form onSubmit={handleVerifyCode}>
          <h2 className="rf-2fa-title">Confirm that it&apos;s you</h2>
          {!emailSent ? (
            <>
              <p className="rf-2fa-lead">Get a text message verification code by email</p>
              <p className="rf-2fa-copy">
                Select <strong>Send</strong> to receive a verification code to{' '}
                <span>{maskedEmail}</span>.
              </p>
              <p className="rf-2fa-copy">
                The email containing the code should arrive within minutes.
              </p>
            </>
          ) : (
            <>
              <p className="rf-2fa-copy">
                We&apos;ve sent an email to <strong>{maskedEmail}</strong> with a six digit code. Enter the code in the code box below and press <strong>Next</strong>.
              </p>

              {error && <div className="rf-2fa-error">{error}</div>}
              {resentFeedback && <div className="rf-2fa-notice">{resentFeedback}</div>}

              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                className="rf-2fa-input"
                placeholder="Enter authentication code"
                value={code}
                onChange={e => setCode(e.target.value)}
                aria-label="Enter authentication code"
              />

              <div className="rf-2fa-resend-row">
                <button
                  type="button"
                  className="rf-2fa-resend-btn"
                  onClick={() => setResentFeedback(`Verification code resent to ${maskedEmail}.`)}
                >
                  Resend
                </button>
              </div>

              <label className="rf-2fa-check">
                <input
                  type="checkbox"
                  checked={rememberDevice}
                  onChange={e => setRememberDevice(e.target.checked)}
                />
                <span>Remember this device</span>
              </label>
            </>
          )}

          <div className="rf-2fa-actions">
            <button
              type="button"
              className="rf-2fa-link-btn"
              onClick={() => switchMethod('VERIFICATION_HELP')}
            >
              Try another method
            </button>
            {!emailSent ? (
              <button
                type="button"
                className="rf-2fa-primary-btn"
                onClick={() => {
                  setEmailSent(true);
                  setResentFeedback(null);
                }}
              >
                Send
              </button>
            ) : (
              <button type="submit" className="rf-2fa-primary-btn">
                Next
              </button>
            )}
          </div>
        </form>
      )}

      {/* Step 5: Ask for Verification Help */}
      {method === 'VERIFICATION_HELP' && (
        <div>
          <h2 className="rf-2fa-title">Ask for verification help?</h2>
          <p className="rf-2fa-copy">
            You still have one more option because we know losing access can be
            frustrating. We can manually verify you and help keep your private
            information safe.
          </p>
          <p className="rf-2fa-lead">How to continue:</p>
          <ol className="rf-2fa-steps">
            <li>Submit a verification form.</li>
            <li>We&apos;ll review your details as soon as possible.</li>
            <li>Follow the instructions we sent to you.</li>
          </ol>

          <div className="rf-2fa-actions">
            <button
              type="button"
              className="rf-2fa-primary-btn"
              onClick={onStartHelpForm}
            >
              Start form
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
