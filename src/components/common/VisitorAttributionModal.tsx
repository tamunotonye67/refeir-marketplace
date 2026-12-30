import React, { useEffect, useState } from 'react';
import { X, ChevronRight, CheckCircle2, ExternalLink, Check } from 'lucide-react';
import { RefeirLogo } from './RefeirLogo';

interface VisitorAttributionModalProps {
  isAuthenticated: boolean;
  currentPath: string;
}

const STORAGE_KEY = 'refeir_visitor_source_survey_done';

const ATTRIBUTION_OPTIONS = [
  'YouTube',
  'Review or comparison site (e.g., G2, Capterra, TrustPilot)',
  'TV',
  'AI search (e.g., ChatGPT, Perplexity, Gemini, Claude)',
  'Search engine (Google, Bing, etc.)',
  'Social media (Instagram, Facebook, TikTok, LinkedIn, Reddit, etc.)',
  'Audio (podcast, radio, music apps like Spotify)',
  'Word of mouth (friend, colleague, employer)',
  'News or editorial content',
  'Something else (please describe)',
] as const;

export const VisitorAttributionModal: React.FC<VisitorAttributionModalProps> = ({
  isAuthenticated,
  currentPath,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string>('');
  const [otherText, setOtherText] = useState<string>('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (isAuthenticated) return;

    // Skip on auth/callback/admin/onboarding routes
    const normalized = currentPath.toLowerCase();
    if (
      normalized.startsWith('/auth') ||
      normalized.startsWith('/admin') ||
      normalized.startsWith('/login') ||
      normalized.startsWith('/signup')
    ) {
      return;
    }

    try {
      const done = localStorage.getItem(STORAGE_KEY);
      if (done) return;
    } catch {
      return;
    }

    const timer = window.setTimeout(() => {
      setIsOpen(true);
    }, 1600);

    return () => window.clearTimeout(timer);
  }, [isAuthenticated, currentPath]);

  const handleDismiss = () => {
    setIsOpen(false);
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ status: 'dismissed', timestamp: new Date().toISOString() })
      );
    } catch {
      // ignore storage errors
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOption && !otherText.trim()) return;

    const finalChoice = selectedOption || 'Something else (please describe)';
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          status: 'submitted',
          choice: finalChoice,
          details: otherText.trim() || undefined,
          timestamp: new Date().toISOString(),
        })
      );
    } catch {
      // ignore storage errors
    }

    setIsSubmitted(true);
    window.setTimeout(() => {
      setIsOpen(false);
    }, 1400);
  };

  if (!isOpen) return null;

  const canSubmit = Boolean(
    selectedOption &&
      (selectedOption !== 'Something else (please describe)' || otherText.trim().length > 0)
  );

  return (
    <>
      {/* Subtle backdrop on mobile so hero peeks on the left */}
      <div
        className="rf-visitor-survey-backdrop"
        onClick={handleDismiss}
        aria-hidden="true"
      />

      <aside
        className="rf-visitor-survey-sheet"
        role="dialog"
        aria-modal="false"
        aria-labelledby="rf-visitor-survey-title"
      >
        {/* Top Header: Refeir Logo + Close Button */}
        <div className="rf-visitor-survey-header">
          <RefeirLogo size="sm" isLight={false} showTagline={false} />
          <button
            type="button"
            onClick={handleDismiss}
            className="rf-visitor-survey-close"
            aria-label="Close survey"
          >
            <X size={22} strokeWidth={2} />
          </button>
        </div>

        {isSubmitted ? (
          <div className="rf-visitor-survey-thanks">
            <CheckCircle2 size={36} color="#14A800" />
            <h4>Thank you for sharing!</h4>
            <p>Your feedback helps us connect more talent and teams across Africa.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="rf-visitor-survey-form">
            <div className="rf-visitor-survey-scroll">
              <h3 id="rf-visitor-survey-title" className="rf-visitor-survey-question">
                How did you first hear about Refeir?
              </h3>

              <div className="rf-visitor-survey-options" role="radiogroup" aria-labelledby="rf-visitor-survey-title">
                {ATTRIBUTION_OPTIONS.map(option => {
                  const isSelected = selectedOption === option;
                  const isOther = option === 'Something else (please describe)';
                  return (
                    <div key={option} className="rf-visitor-survey-option-block">
                      <label className={`rf-visitor-survey-option ${isSelected ? 'is-selected' : ''}`}>
                        <input
                          type="radio"
                          name="refeir_attribution_source"
                          value={option}
                          checked={isSelected}
                          onChange={() => setSelectedOption(option)}
                          className="rf-visitor-survey-radio-input"
                        />
                        <span
                          className={`rf-visitor-survey-radio-circle ${isSelected ? 'is-checked' : ''}`}
                          aria-hidden="true"
                        >
                          {isSelected && <Check size={13} color="#0A1E14" strokeWidth={3} />}
                        </span>
                        <span className="rf-visitor-survey-option-label">{option}</span>
                      </label>

                      {isOther && (
                        <div className="rf-visitor-survey-other-wrap">
                          <textarea
                            value={otherText}
                            onFocus={() => setSelectedOption(option)}
                            onChange={e => {
                              setSelectedOption(option);
                              setOtherText(e.target.value);
                            }}
                            rows={2}
                            aria-label="Describe how you heard about Refeir"
                            className="rf-bare-input rf-visitor-survey-other-input"
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rf-visitor-survey-footer">
              <button
                type="submit"
                disabled={!canSubmit}
                className="rf-visitor-survey-submit"
              >
                <span>Submit</span>
                <ChevronRight size={17} strokeWidth={2.2} />
              </button>

              <div className="rf-visitor-survey-powered">
                <span>Powered by Refeir</span>
                <ExternalLink size={13} strokeWidth={1.8} />
              </div>
            </div>
          </form>
        )}
      </aside>
    </>
  );
};
