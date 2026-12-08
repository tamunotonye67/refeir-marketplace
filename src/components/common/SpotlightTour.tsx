import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  X
} from 'lucide-react';

export interface SpotlightStep {
  id: string;
  target: string; // CSS selector, e.g. '[data-tour="search"]'
  title: string;
  description: string;
  badge?: string;
  icon?: React.ReactNode;
  placement?: 'top' | 'bottom' | 'left' | 'right';
}

interface SpotlightTourProps {
  steps: SpotlightStep[];
  isOpen: boolean;
  onClose: () => void;
  onComplete: () => void;
  roleLabel?: string;
}

interface Rect {
  top: number;
  left: number;
  width: number;
  height: number;
}

export const SpotlightTour: React.FC<SpotlightTourProps> = ({
  steps,
  isOpen,
  onClose,
  onComplete,
  roleLabel
}) => {
  const [stepIndex, setStepIndex] = useState(0);
  const [targetRect, setTargetRect] = useState<Rect | null>(null);
  const [viewport, setViewport] = useState({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 800
  });

  // Filter out steps whose DOM target is missing or hidden (e.g. desktop-only hero on mobile)
  const activeSteps = useMemo(() => {
    if (!isOpen || typeof document === 'undefined') return steps;
    const visible = steps.filter(step => {
      const el = document.querySelector(step.target) as HTMLElement | null;
      if (!el) return false;
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    });
    return visible.length > 0 ? visible : steps;
  }, [isOpen, steps, viewport.w]);

  const safeIndex = Math.min(stepIndex, Math.max(0, activeSteps.length - 1));
  const currentStep = activeSteps[safeIndex];

  const measureTarget = useCallback(() => {
    if (!isOpen || !currentStep) return;
    setViewport({ w: window.innerWidth, h: window.innerHeight });
    const el = document.querySelector(currentStep.target) as HTMLElement | null;
    if (!el) {
      setTargetRect(null);
      return;
    }
    const r = el.getBoundingClientRect();
    const pad = 8;
    setTargetRect({
      top: Math.max(4, r.top - pad),
      left: Math.max(4, r.left - pad),
      width: Math.min(window.innerWidth - 8, r.width + pad * 2),
      height: Math.min(window.innerHeight - 8, r.height + pad * 2)
    });
  }, [isOpen, currentStep]);

  useEffect(() => {
    if (!isOpen) {
      setStepIndex(0);
      setTargetRect(null);
      return;
    }
    const el = currentStep
      ? (document.querySelector(currentStep.target) as HTMLElement | null)
      : null;
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
    }
    const t1 = window.setTimeout(measureTarget, 80);
    const t2 = window.setTimeout(measureTarget, 340);

    window.addEventListener('resize', measureTarget, { passive: true });
    window.addEventListener('scroll', measureTarget, { passive: true, capture: true });
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.removeEventListener('resize', measureTarget);
      window.removeEventListener('scroll', measureTarget, { capture: true });
    };
  }, [isOpen, safeIndex, currentStep, measureTarget]);

  const handleNext = useCallback(() => {
    if (safeIndex >= activeSteps.length - 1) {
      onComplete();
    } else {
      setStepIndex(i => i + 1);
    }
  }, [safeIndex, activeSteps.length, onComplete]);

  const handlePrev = useCallback(() => {
    setStepIndex(i => Math.max(0, i - 1));
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose, handleNext, handlePrev]);

  if (!isOpen || !currentStep) return null;

  const isMobile = viewport.w <= 640;
  const cardWidth = Math.min(368, viewport.w - 16);
  const estimatedCardH = 225;

  const getPopoverStyle = (): React.CSSProperties => {
    if (isMobile || !targetRect) {
      return {
        left: '50%',
        bottom: '12px',
        transform: 'translateX(-50%)',
        width: `${cardWidth}px`
      };
    }

    const spaceBelow = viewport.h - (targetRect.top + targetRect.height);
    const spaceAbove = targetRect.top;
    const spaceLeft = targetRect.left;
    const spaceRight = viewport.w - (targetRect.left + targetRect.width);
    const preferred = currentStep.placement || 'bottom';

    let top = targetRect.top + targetRect.height + 14;
    let left = targetRect.left + targetRect.width / 2 - cardWidth / 2;

    if (preferred === 'left' && spaceLeft >= cardWidth + 24) {
      left = targetRect.left - cardWidth - 16;
      top = Math.min(
        viewport.h - estimatedCardH - 16,
        Math.max(16, targetRect.top + targetRect.height / 2 - estimatedCardH / 2)
      );
    } else if (preferred === 'right' && spaceRight >= cardWidth + 24) {
      left = targetRect.left + targetRect.width + 16;
      top = Math.min(
        viewport.h - estimatedCardH - 16,
        Math.max(16, targetRect.top + targetRect.height / 2 - estimatedCardH / 2)
      );
    } else if (
      (preferred === 'top' && spaceAbove >= estimatedCardH + 20) ||
      (spaceBelow < estimatedCardH + 20 && spaceAbove >= estimatedCardH + 20)
    ) {
      top = targetRect.top - estimatedCardH - 14;
    } else if (spaceBelow < estimatedCardH + 20) {
      top = Math.max(16, viewport.h - estimatedCardH - 16);
    }

    left = Math.max(12, Math.min(viewport.w - cardWidth - 12, left));
    top = Math.max(12, Math.min(viewport.h - estimatedCardH - 12, top));

    return {
      top: `${Math.round(top)}px`,
      left: `${Math.round(left)}px`,
      width: `${cardWidth}px`
    };
  };

  const isLast = safeIndex === activeSteps.length - 1;

  return (
    <div
      className="rf-tour-root"
      role="dialog"
      aria-modal="true"
      aria-label={`Workspace tour: ${currentStep.title}`}
    >
      {/* Clickable backdrop to dismiss */}
      <div className="rf-tour-backdrop" onClick={onClose} aria-hidden="true" />

      {/* Spotlight Cutout Ring */}
      {targetRect && (
        <div
          className="rf-tour-spotlight"
          style={{
            top: `${targetRect.top}px`,
            left: `${targetRect.left}px`,
            width: `${targetRect.width}px`,
            height: `${targetRect.height}px`
          }}
          aria-hidden="true"
        />
      )}

      {/* Floating Coachmark Card */}
      <div className="rf-tour-card" style={getPopoverStyle()}>
        <div className="rf-tour-head">
          <div className="rf-tour-badges">
            <span className="rf-tour-step-pill">
              Step {safeIndex + 1} of {activeSteps.length}
            </span>
            {(currentStep.badge || roleLabel) && (
              <span className="rf-tour-role-pill">
                {currentStep.badge || roleLabel}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rf-tour-close"
            aria-label="Close tour"
          >
            <X size={16} />
          </button>
        </div>

        <div className="rf-tour-body">
          <div className="rf-tour-icon" aria-hidden="true">
            {currentStep.icon || <Compass size={18} />}
          </div>
          <div className="rf-tour-copy">
            <h3 className="rf-tour-title">{currentStep.title}</h3>
            <p className="rf-tour-desc">{currentStep.description}</p>
          </div>
        </div>

        <div className="rf-tour-foot">
          <div className="rf-tour-dots" aria-hidden="true">
            {activeSteps.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStepIndex(idx)}
                className={`rf-tour-dot ${idx === safeIndex ? 'is-active' : idx < safeIndex ? 'is-done' : ''}`}
                aria-label={`Go to step ${idx + 1}`}
              />
            ))}
          </div>

          <div className="rf-tour-actions">
            {safeIndex > 0 ? (
              <button
                type="button"
                onClick={handlePrev}
                className="rf-tour-btn-ghost"
              >
                <ArrowLeft size={14} />
                <span>Back</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="rf-tour-btn-ghost"
              >
                Skip
              </button>
            )}

            <button
              type="button"
              onClick={handleNext}
              className="rf-tour-btn-primary"
            >
              <span>{isLast ? 'Finish' : 'Next'}</span>
              {isLast ? <CheckCircle2 size={14} /> : <ArrowRight size={14} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
