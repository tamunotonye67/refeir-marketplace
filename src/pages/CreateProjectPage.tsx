import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  X,
  Plus,
  Minus,
  Info,
  ChevronDown,
  ChevronUp,
  Check,
  ShieldCheck,
  Calendar,
  HelpCircle,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  List,
  ListOrdered,
  Link2,
  ChevronRight,
  MoreHorizontal,
  FileText,
  Upload,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useMarketplace } from '../context/MarketplaceContext';
import { useNotification } from '../context/NotificationContext';
import { AFRICAN_COUNTRIES } from '../data/countries';

interface CreateProjectPageProps {
  onNavigate?: (path: string) => void;
}

type ProjectRole = 'CONTRACTOR' | 'CLIENT';
type PaymentModel = 'INVOICE' | 'ESCROW';
type BillingType = 'FIXED' | 'HOURLY' | 'FLEXIBLE';
type FrequencyType = 'Weekly' | 'Bi-weekly' | 'Monthly';
type DueOption = 'upon_receipt' | '15_days' | '30_days' | '90_days' | 'custom';
type ContractOption = 'LOCAL' | 'STANDARD' | 'CUSTOM';

interface ProjectRecipient {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
}

const DUE_LABELS: Record<DueOption, string> = {
  upon_receipt: 'Upon receipt',
  '15_days': '15 days from issue date',
  '30_days': '30 days from issue date',
  '90_days': '90 days from issue date',
  custom: 'Custom date',
};

const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const GLOBAL_COUNTRIES = [
  ...AFRICAN_COUNTRIES.map(c => c.name),
  'United States',
  'United Kingdom',
  'Canada',
  'Germany',
  'France',
  'Netherlands',
  'United Arab Emirates',
  'Singapore',
  'Australia',
];

const STORAGE_PROJ_RECIPIENTS = 'refeir_project_recipients_v1';
const STORAGE_PROJECTS_KEY = 'refeir_created_projects_v1';

const formatShortDate = (date: Date): string => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
};

const formatUSD = (val: number): string => {
  const safe = Number.isFinite(val) ? val : 0;
  return `$${safe.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

const getNextWeekdayDate = (startDateStr: string, weekdayName: string): Date => {
  const base = startDateStr ? new Date(`${startDateStr}T00:00:00`) : new Date();
  const targetIdx = WEEKDAYS.indexOf(weekdayName);
  if (targetIdx === -1) return base;
  // JS getDay(): 0=Sun, 1=Mon...6=Sat; WEEKDAYS: 0=Mon...6=Sun
  const jsTarget = (targetIdx + 1) % 7;
  const diff = (jsTarget - base.getDay() + 7) % 7;
  const res = new Date(base);
  res.setDate(base.getDate() + diff);
  return res;
};

export const CreateProjectPage: React.FC<CreateProjectPageProps> = ({
  onNavigate = () => {},
}) => {
  const { currentUser } = useAuth();
  const { jobsList } = useMarketplace();
  const { showToast } = useNotification();

  const [mobilePane, setMobilePane] = useState<'edit' | 'preview'>('edit');
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);

  // Role & Recipient
  const [role, setRole] = useState<ProjectRole>('CONTRACTOR');
  const [savedRecipients, setSavedRecipients] = useState<ProjectRecipient[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_PROJ_RECIPIENTS);
      if (raw) return JSON.parse(raw);
    } catch {}
    return [];
  });
  const [recipientQuery, setRecipientQuery] = useState('');
  const [recipientDropdownOpen, setRecipientDropdownOpen] = useState(false);
  const [selectedRecipient, setSelectedRecipient] = useState<ProjectRecipient | null>(null);

  // Add recipient modal
  const [addRecOpen, setAddRecOpen] = useState(false);
  const [recFirst, setRecFirst] = useState('');
  const [recLast, setRecLast] = useState('');
  const [recEmail, setRecEmail] = useState('');

  // Project name & scope
  const [projectName, setProjectName] = useState('');
  const [scopeText, setScopeText] = useState('');
  const scopeInputRef = useRef<HTMLTextAreaElement | null>(null);

  // Payment details
  const [paymentModel, setPaymentModel] = useState<PaymentModel>('INVOICE');
  const [billingType, setBillingType] = useState<BillingType>('FIXED');
  const [frequency, setFrequency] = useState<FrequencyType>('Weekly');
  const [freqOpen, setFreqOpen] = useState(false);
  const [rateStr, setRateStr] = useState('');
  const [startDate, setStartDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [issueDay, setIssueDay] = useState('');
  const [issueDayOpen, setIssueDayOpen] = useState(false);
  const [addEndDate, setAddEndDate] = useState(false);
  const [endDate, setEndDate] = useState('');
  const [firstPaymentType, setFirstPaymentType] = useState<'Full amount' | 'Custom amount'>('Full amount');
  const [firstPaymentOpen, setFirstPaymentOpen] = useState(false);
  const [customFirstAmountStr, setCustomFirstAmountStr] = useState('');
  const [dueOption, setDueOption] = useState<DueOption>('upon_receipt');
  const [dueOpen, setDueOpen] = useState(false);
  const [customDueDate, setCustomDueDate] = useState('');

  // Hourly-specific state
  const [estimatedHours, setEstimatedHours] = useState(0);
  const [hourlyDisclaimerOpen, setHourlyDisclaimerOpen] = useState(false);

  // Flexible-specific state
  const [scheduledInvoices, setScheduledInvoices] = useState<
    Array<{ id: string; sendDate: string; amountStr: string }>
  >([]);
  const [deliverables, setDeliverables] = useState<
    Array<{ id: string; title: string; description: string }>
  >([{ id: 'deliv-1', title: '', description: '' }]);

  // Options: Link to existing job
  const [linkJobChecked, setLinkJobChecked] = useState(true);
  const [jobDropdownOpen, setJobDropdownOpen] = useState(false);
  const [selectedJobTitle, setSelectedJobTitle] = useState('');

  // Contract
  const [contractOption, setContractOption] = useState<ContractOption>('STANDARD');
  const [selectedCountry, setSelectedCountry] = useState('');
  const [countryModalOpen, setCountryModalOpen] = useState(false);
  const [countrySearch, setCountrySearch] = useState('');
  const [tempCountry, setTempCountry] = useState('');
  const [customContractName, setCustomContractName] = useState('');
  const [selectCustomModalOpen, setSelectCustomModalOpen] = useState(false);
  const [uploadContractModalOpen, setUploadContractModalOpen] = useState(false);
  const [workspaceContracts, setWorkspaceContracts] = useState<
    Array<{ id: string; name: string; description: string; fileName: string }>
  >(() => {
    try {
      const raw = localStorage.getItem('refeir_workspace_contracts_v1');
      if (raw) return JSON.parse(raw);
    } catch {}
    return [];
  });
  const [tempWorkspaceContractId, setTempWorkspaceContractId] = useState('');
  const [uploadContractName, setUploadContractName] = useState('');
  const [uploadContractDesc, setUploadContractDesc] = useState('');
  const [uploadContractFileName, setUploadContractFileName] = useState('');
  const [uploadSaveToWorkspace, setUploadSaveToWorkspace] = useState(false);
  const [additionalTermsOpen, setAdditionalTermsOpen] = useState(false);
  const [additionalTerms, setAdditionalTerms] = useState('');

  // Review & Sign Modal & Unsaved Draft Modal
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [discardModalOpen, setDiscardModalOpen] = useState(false);
  const [signatureName, setSignatureName] = useState(() =>
    currentUser ? `${currentUser.first_name || ''} ${currentUser.last_name || ''}`.trim() : ''
  );

  const freqRef = useRef<HTMLDivElement | null>(null);
  const issueRef = useRef<HTMLDivElement | null>(null);
  const firstPayRef = useRef<HTMLDivElement | null>(null);
  const dueRef = useRef<HTMLDivElement | null>(null);
  const jobRef = useRef<HTMLDivElement | null>(null);
  const recRef = useRef<HTMLDivElement | null>(null);
  const moreRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      const t = e.target as Node;
      if (freqRef.current && !freqRef.current.contains(t)) setFreqOpen(false);
      if (issueRef.current && !issueRef.current.contains(t)) setIssueDayOpen(false);
      if (firstPayRef.current && !firstPayRef.current.contains(t)) setFirstPaymentOpen(false);
      if (dueRef.current && !dueRef.current.contains(t)) setDueOpen(false);
      if (jobRef.current && !jobRef.current.contains(t)) setJobDropdownOpen(false);
      if (recRef.current && !recRef.current.contains(t)) setRecipientDropdownOpen(false);
      if (moreRef.current && !moreRef.current.contains(t)) setMoreMenuOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const parsedRate = useMemo(() => {
    const n = parseFloat(rateStr.replace(/[^0-9.]/g, ''));
    return Number.isFinite(n) && n > 0 ? n : 0;
  }, [rateStr]);

  const rateSuffix = useMemo(() => {
    if (paymentModel === 'ESCROW') return '';
    if (billingType === 'HOURLY') return '/hr';
    if (frequency === 'Weekly') return '/wk';
    if (frequency === 'Bi-weekly') return '/2 wks';
    return '/mo';
  }, [paymentModel, billingType, frequency]);

  const firstPaymentAmount = useMemo(() => {
    if (firstPaymentType === 'Custom amount') {
      const n = parseFloat(customFirstAmountStr.replace(/[^0-9.]/g, ''));
      return Number.isFinite(n) && n > 0 ? n : 0;
    }
    return parsedRate;
  }, [firstPaymentType, customFirstAmountStr, parsedRate]);

  const firstInvoiceDateDisplay = useMemo(() => {
    if (!issueDay) return '-';
    return formatShortDate(getNextWeekdayDate(startDate, issueDay));
  }, [issueDay, startDate]);

  const startDateDisplay = useMemo(() => {
    const d = startDate ? new Date(`${startDate}T00:00:00`) : new Date();
    return Number.isNaN(d.getTime()) ? 'Dec 17, 2026' : formatShortDate(d);
  }, [startDate]);

  const endDateDisplay = useMemo(() => {
    if (!addEndDate || !endDate) return 'Ongoing';
    const d = new Date(`${endDate}T00:00:00`);
    return Number.isNaN(d.getTime()) ? 'Ongoing' : formatShortDate(d);
  }, [addEndDate, endDate]);

  const filteredRecipients = useMemo(() => {
    const q = recipientQuery.trim().toLowerCase();
    if (!q) return savedRecipients;
    return savedRecipients.filter(
      r =>
        `${r.firstName} ${r.lastName}`.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q)
    );
  }, [savedRecipients, recipientQuery]);

  const filteredCountries = useMemo(() => {
    const q = countrySearch.trim().toLowerCase();
    const unique = Array.from(new Set(GLOBAL_COUNTRIES));
    if (!q) return unique;
    return unique.filter(c => c.toLowerCase().includes(q));
  }, [countrySearch]);

  const applyScopeFormat = (prefix: string, suffix = prefix) => {
    const el = scopeInputRef.current;
    if (!el) return;
    const start = el.selectionStart ?? scopeText.length;
    const end = el.selectionEnd ?? scopeText.length;
    const selected = scopeText.slice(start, end) || 'text';
    const next = `${scopeText.slice(0, start)}${prefix}${selected}${suffix}${scopeText.slice(end)}`;
    setScopeText(next);
  };

  const handleAddRecipient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recFirst.trim() || !recEmail.trim()) {
      showToast('Details required', 'Please enter first name and work email.', 'ERROR');
      return;
    }
    const created: ProjectRecipient = {
      id: `proj-rec-${Date.now()}`,
      firstName: recFirst.trim(),
      lastName: recLast.trim(),
      email: recEmail.trim(),
    };
    const next = [created, ...savedRecipients];
    setSavedRecipients(next);
    try {
      localStorage.setItem(STORAGE_PROJ_RECIPIENTS, JSON.stringify(next));
    } catch {}
    setSelectedRecipient(created);
    setAddRecOpen(false);
    setRecFirst('');
    setRecLast('');
    setRecEmail('');
    showToast('Recipient added', `${created.firstName} ${created.lastName} selected.`, 'SUCCESS');
  };

  const handlePickContractFile = (file?: File | null) => {
    if (!file) return;
    setUploadContractFileName(file.name);
    if (!uploadContractName.trim()) {
      setUploadContractName(file.name.replace(/\.[^/.]+$/, ''));
    }
  };

  const handleUseUploadedContract = (e: React.FormEvent) => {
    e.preventDefault();
    const label = uploadContractName.trim() || uploadContractFileName || 'Custom Contract.pdf';
    if (!uploadContractFileName) {
      showToast('PDF required', 'Please upload or drop a .pdf contract file.', 'ERROR');
      return;
    }
    if (uploadSaveToWorkspace) {
      const doc = {
        id: `doc-${Date.now()}`,
        name: label,
        description: uploadContractDesc.trim(),
        fileName: uploadContractFileName,
      };
      const next = [doc, ...workspaceContracts];
      setWorkspaceContracts(next);
      try {
        localStorage.setItem('refeir_workspace_contracts_v1', JSON.stringify(next));
      } catch {}
    }
    setCustomContractName(label);
    setContractOption('CUSTOM');
    setUploadContractModalOpen(false);
    setSelectCustomModalOpen(false);
    setUploadContractName('');
    setUploadContractDesc('');
    setUploadContractFileName('');
    setUploadSaveToWorkspace(false);
    showToast('Contract attached', `"${label}" selected for this project.`, 'SUCCESS');
  };

  const handleSaveDraft = () => {
    try {
      const raw = localStorage.getItem(STORAGE_PROJECTS_KEY);
      const list = raw ? JSON.parse(raw) : [];
      localStorage.setItem(
        STORAGE_PROJECTS_KEY,
        JSON.stringify([
          {
            id: `proj-${Date.now()}`,
            status: 'DRAFT',
            role,
            recipient: selectedRecipient,
            projectName: projectName || 'Untitled Project',
            rate: parsedRate,
            rateSuffix,
            paymentModel,
            billingType,
            createdAt: new Date().toISOString(),
          },
          ...list,
        ].slice(0, 30))
      );
    } catch {}
    setMoreMenuOpen(false);
    showToast('Project draft saved', 'Saved to your local drafts.', 'SUCCESS');
  };

  const hasUnsavedChanges = useMemo(() => {
    return (
      role !== 'CONTRACTOR' ||
      Boolean(selectedRecipient) ||
      Boolean(projectName.trim()) ||
      Boolean(scopeText.trim()) ||
      Boolean(rateStr.trim()) ||
      paymentModel !== 'INVOICE' ||
      billingType !== 'FIXED' ||
      estimatedHours > 0 ||
      scheduledInvoices.length > 0 ||
      deliverables.some(d => d.title.trim() || d.description.trim()) ||
      Boolean(selectedJobTitle) ||
      contractOption !== 'STANDARD' ||
      Boolean(additionalTerms.trim())
    );
  }, [
    role,
    selectedRecipient,
    projectName,
    scopeText,
    rateStr,
    paymentModel,
    billingType,
    estimatedHours,
    scheduledInvoices,
    deliverables,
    selectedJobTitle,
    contractOption,
    additionalTerms,
  ]);

  const handleCloseClick = () => {
    if (hasUnsavedChanges) {
      setDiscardModalOpen(true);
    } else {
      onNavigate('/top-100');
    }
  };

  const handleOpenReview = () => {
    if (!selectedRecipient) {
      showToast('Select recipient', 'Choose or add who you are working with.', 'ERROR');
      return;
    }
    if (!projectName.trim()) {
      showToast('Project name required', 'Enter a project name before reviewing.', 'ERROR');
      return;
    }
    setReviewModalOpen(true);
  };

  const handleConfirmProposal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!signatureName.trim()) {
      showToast('Signature required', 'Type your full legal name to sign.', 'ERROR');
      return;
    }
    try {
      const raw = localStorage.getItem(STORAGE_PROJECTS_KEY);
      const list = raw ? JSON.parse(raw) : [];
      localStorage.setItem(
        STORAGE_PROJECTS_KEY,
        JSON.stringify([
          {
            id: `proj-${Date.now()}`,
            status: 'SENT',
            role,
            recipient: selectedRecipient,
            projectName: projectName.trim(),
            scopeText,
            rate: parsedRate,
            rateSuffix,
            paymentModel,
            billingType,
            contractOption,
            selectedCountry,
            signedBy: signatureName.trim(),
            createdAt: new Date().toISOString(),
          },
          ...list,
        ].slice(0, 30))
      );
    } catch {}
    setReviewModalOpen(false);
    showToast(
      'Proposal sent',
      `"${projectName.trim()}" signed and sent to ${selectedRecipient?.email}.`,
      'SUCCESS'
    );
    onNavigate('/orders?tab=direct');
  };

  return (
    <div className="rf-inv-shell">
      {/* Top Bar */}
      <header className="rf-inv-topbar">
        <div className="rf-inv-topbar-left">
          <button
            type="button"
            className="rf-inv-close-btn"
            onClick={handleCloseClick}
            aria-label="Close project creator"
            title="Close"
          >
            <X size={18} />
          </button>
          <span className="rf-inv-topbar-divider" aria-hidden="true" />
          <h1 className="rf-inv-topbar-title">Create a contract</h1>
        </div>

        {/* Mobile Edit / Preview switcher */}
        <div className="rf-inv-mobile-switch" role="tablist" aria-label="Project view">
          <button
            type="button"
            role="tab"
            aria-selected={mobilePane === 'edit'}
            className={`rf-inv-mobile-switch-btn ${mobilePane === 'edit' ? 'is-active' : ''}`}
            onClick={() => setMobilePane('edit')}
          >
            Edit
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mobilePane === 'preview'}
            className={`rf-inv-mobile-switch-btn ${mobilePane === 'preview' ? 'is-active' : ''}`}
            onClick={() => setMobilePane('preview')}
          >
            Summary
          </button>
        </div>

        <div className="rf-inv-topbar-actions">
          <button type="button" className="rf-inv-btn-dark" onClick={handleOpenReview}>
            Review and sign
          </button>
          <div className="rf-inv-dropdown-wrap" ref={moreRef}>
            <button
              type="button"
              className="rf-inv-icon-btn"
              onClick={() => setMoreMenuOpen(v => !v)}
              aria-label="More options"
            >
              <MoreHorizontal size={18} />
            </button>
            {moreMenuOpen && (
              <div className="rf-inv-popover" style={{ left: 'auto', right: 0, width: '150px' }}>
                <button type="button" className="rf-inv-popover-item" onClick={handleSaveDraft}>
                  Save draft
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Split Workspace */}
      <div className="rf-inv-workspace">
        {/* LEFT PANE */}
        <section
          className={`rf-inv-left ${mobilePane === 'preview' ? 'rf-inv-hide-mobile' : ''}`}
          aria-label="Project proposal form"
        >
          <div className="rf-inv-left-inner">
            {/* 1. Details */}
            <div className="rf-inv-section">
              <h2 className="rf-inv-section-title">Details</h2>

              <label className="rf-inv-field-label">What is your role?</label>
              <div className="rf-proj-role-grid">
                <button
                  type="button"
                  className={`rf-proj-choice-card ${role === 'CONTRACTOR' ? 'is-selected' : ''}`}
                  onClick={() => setRole('CONTRACTOR')}
                >
                  <div className="rf-proj-choice-title">I am the contractor</div>
                  <div className="rf-proj-choice-sub">I am getting hired for services.</div>
                </button>

                <button
                  type="button"
                  className={`rf-proj-choice-card ${role === 'CLIENT' ? 'is-selected' : ''}`}
                  onClick={() => setRole('CLIENT')}
                >
                  <div className="rf-proj-choice-title">I am the client</div>
                  <div className="rf-proj-choice-sub">I am hiring a contractor for services.</div>
                </button>
              </div>

              <div style={{ marginTop: '1.1rem' }}>
                <label className="rf-inv-field-label" htmlFor="proj-rec-search">
                  Who are you working with?
                </label>

                {selectedRecipient ? (
                  <div className="rf-inv-selected-recipient">
                    <div className="rf-inv-selected-rec-info">
                      <div className="rf-inv-selected-rec-avatar">
                        {selectedRecipient.firstName[0]}
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div className="rf-inv-selected-rec-name">
                          {selectedRecipient.firstName} {selectedRecipient.lastName}
                        </div>
                        <div className="rf-inv-selected-rec-email">{selectedRecipient.email}</div>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="rf-inv-icon-btn"
                      onClick={() => setSelectedRecipient(null)}
                      aria-label="Remove recipient"
                    >
                      <X size={15} />
                    </button>
                  </div>
                ) : (
                  <div className="rf-inv-dropdown-wrap" ref={recRef}>
                    <div className="rf-inv-input-box">
                      <input
                        id="proj-rec-search"
                        type="text"
                        className="rf-bare-input rf-inv-text-input"
                        placeholder="Search by name, username, or email"
                        value={recipientQuery}
                        onFocus={() => setRecipientDropdownOpen(true)}
                        onChange={e => {
                          setRecipientQuery(e.target.value);
                          setRecipientDropdownOpen(true);
                        }}
                      />
                    </div>
                    {recipientDropdownOpen && filteredRecipients.length > 0 && (
                      <div className="rf-inv-popover">
                        {filteredRecipients.map(r => (
                          <button
                            key={r.id}
                            type="button"
                            className="rf-inv-popover-item"
                            onClick={() => {
                              setSelectedRecipient(r);
                              setRecipientDropdownOpen(false);
                              setRecipientQuery('');
                            }}
                          >
                            <div style={{ fontWeight: 600 }}>
                              {r.firstName} {r.lastName}
                            </div>
                            <div style={{ fontSize: '0.76rem', color: 'var(--rf-slate-400)' }}>{r.email}</div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <button
                  type="button"
                  className="rf-inv-inline-action"
                  onClick={() => setAddRecOpen(true)}
                >
                  <Plus size={15} />
                  <span>Add new recipient</span>
                </button>
              </div>

              <div style={{ marginTop: '1.1rem' }}>
                <label className="rf-inv-field-label" htmlFor="proj-name-input">
                  Project name
                </label>
                <div className="rf-inv-input-box">
                  <input
                    id="proj-name-input"
                    type="text"
                    maxLength={100}
                    className="rf-bare-input rf-inv-text-input"
                    placeholder="eg. Website design, 4 pages"
                    value={projectName}
                    onChange={e => setProjectName(e.target.value)}
                  />
                </div>
                <div className="rf-proj-char-count">{projectName.length} / 100</div>
              </div>

              <div style={{ marginTop: '0.85rem' }}>
                <label className="rf-inv-field-label" htmlFor="proj-scope-input">
                  Project scope
                </label>
                <div className="rf-proj-editor-wrap">
                  <div className="rf-proj-editor-toolbar">
                    <button type="button" onClick={() => applyScopeFormat('**')} title="Bold">
                      <Bold size={14} />
                    </button>
                    <button type="button" onClick={() => applyScopeFormat('*')} title="Italic">
                      <Italic size={14} />
                    </button>
                    <button type="button" onClick={() => applyScopeFormat('__')} title="Underline">
                      <Underline size={14} />
                    </button>
                    <button type="button" onClick={() => applyScopeFormat('~~')} title="Strikethrough">
                      <Strikethrough size={14} />
                    </button>
                    <span className="rf-proj-toolbar-sep" />
                    <button type="button" onClick={() => applyScopeFormat('\n• ', '')} title="Bullet list">
                      <List size={14} />
                    </button>
                    <button type="button" onClick={() => applyScopeFormat('\n1. ', '')} title="Numbered list">
                      <ListOrdered size={14} />
                    </button>
                    <span className="rf-proj-toolbar-sep" />
                    <button type="button" onClick={() => applyScopeFormat('[', '](https://)')} title="Insert link">
                      <Link2 size={14} />
                    </button>
                  </div>
                  <textarea
                    id="proj-scope-input"
                    ref={scopeInputRef}
                    rows={5}
                    className="rf-bare-input rf-proj-editor-textarea"
                    placeholder="Add a brief description or overview of your project"
                    value={scopeText}
                    onChange={e => setScopeText(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="rf-inv-divider" />

            {/* 2. Payment details */}
            <div className="rf-inv-section">
              <h2 className="rf-inv-section-title">Payment details</h2>

              <label className="rf-inv-field-label" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <span>Select how you&apos;d like the client to pay</span>
                <HelpCircle size={13} style={{ color: 'var(--rf-slate-400)' }} />
              </label>

              <div className="rf-proj-role-grid">
                <button
                  type="button"
                  className={`rf-proj-choice-card ${paymentModel === 'INVOICE' ? 'is-selected' : ''}`}
                  onClick={() => setPaymentModel('INVOICE')}
                >
                  <div className="rf-proj-choice-title">Invoice billing</div>
                  <div className="rf-proj-choice-sub">
                    Ongoing work with flexible billing. Ideal for existing relationships.
                  </div>
                </button>

                <button
                  type="button"
                  className={`rf-proj-choice-card ${paymentModel === 'ESCROW' ? 'is-selected' : ''}`}
                  onClick={() => setPaymentModel('ESCROW')}
                >
                  <div className="rf-proj-choice-title" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                    <ShieldCheck size={14} />
                    <span>Escrow payments</span>
                  </div>
                  <div className="rf-proj-choice-sub">
                    Upfront funding that&apos;s released on delivery. Ideal for new relationships.
                  </div>
                </button>
              </div>

              <div style={{ marginTop: '1.1rem' }}>
                <label className="rf-inv-field-label" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                  <span>Billing type</span>
                  <HelpCircle size={13} style={{ color: 'var(--rf-slate-400)' }} />
                </label>

                <div className="rf-proj-seg-3">
                  {(['FIXED', 'HOURLY', 'FLEXIBLE'] as BillingType[]).map(bt => (
                    <button
                      key={bt}
                      type="button"
                      className={`rf-inv-seg-btn ${billingType === bt ? 'is-active' : ''}`}
                      onClick={() => setBillingType(bt)}
                    >
                      {bt === 'FIXED' ? 'Fixed' : bt === 'HOURLY' ? 'Hourly' : 'Flexible'}
                    </button>
                  ))}
                </div>
              </div>

              {billingType === 'FIXED' && (
                <>
                  {/* Frequency & Rate */}
                  <div className="rf-inv-two-col" style={{ marginTop: '1rem' }}>
                    <div>
                      <label className="rf-inv-field-label">Frequency issued</label>
                      <div className="rf-inv-dropdown-wrap" ref={freqRef}>
                        <button
                          type="button"
                          className="rf-inv-select-trigger"
                          onClick={() => setFreqOpen(v => !v)}
                        >
                          <span>{frequency}</span>
                          {freqOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                        </button>
                        {freqOpen && (
                          <div className="rf-inv-popover">
                            {(['Weekly', 'Bi-weekly', 'Monthly'] as FrequencyType[]).map(f => (
                              <button
                                key={f}
                                type="button"
                                className={`rf-inv-popover-item rf-inv-due-opt ${frequency === f ? 'is-selected' : ''}`}
                                onClick={() => {
                                  setFrequency(f);
                                  setFreqOpen(false);
                                }}
                              >
                                <span>{f}</span>
                                {frequency === f && <Check size={14} />}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="rf-inv-field-label" htmlFor="proj-rate-input">
                        Rate
                      </label>
                      <div className="rf-inv-input-box rf-inv-currency-box">
                        <span className="rf-inv-currency-prefix" style={{ color: 'var(--rf-slate-400)', fontSize: '0.78rem' }}>
                          USD
                        </span>
                        <input
                          id="proj-rate-input"
                          type="text"
                          inputMode="decimal"
                          className="rf-bare-input rf-inv-text-input"
                          placeholder="0.00"
                          value={rateStr}
                          onChange={e => setRateStr(e.target.value)}
                        />
                        <span style={{ fontSize: '0.82rem', color: 'var(--rf-slate-400)', flexShrink: 0 }}>
                          {rateSuffix}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Start date */}
                  <div style={{ marginTop: '1rem' }}>
                    <label className="rf-inv-field-label" htmlFor="proj-start-date" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                      <span>Start date</span>
                      <HelpCircle size={13} style={{ color: 'var(--rf-slate-400)' }} />
                    </label>
                    <div className="rf-inv-input-box">
                      <input
                        id="proj-start-date"
                        type="date"
                        className="rf-bare-input rf-inv-text-input"
                        value={startDate}
                        onChange={e => setStartDate(e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Issue invoice on & First invoice date */}
                  <div className="rf-inv-two-col" style={{ marginTop: '1rem' }}>
                    <div>
                      <label className="rf-inv-field-label">Issue invoice on</label>
                      <div className="rf-inv-dropdown-wrap" ref={issueRef}>
                        <button
                          type="button"
                          className="rf-inv-select-trigger"
                          onClick={() => setIssueDayOpen(v => !v)}
                        >
                          <span style={{ color: issueDay ? 'var(--rf-cream)' : 'var(--rf-slate-400)' }}>
                            {issueDay || 'Select an option'}
                          </span>
                          {issueDayOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                        </button>
                        {issueDayOpen && (
                          <div className="rf-inv-popover">
                            {WEEKDAYS.map(day => (
                              <button
                                key={day}
                                type="button"
                                className={`rf-inv-popover-item rf-inv-due-opt ${issueDay === day ? 'is-selected' : ''}`}
                                onClick={() => {
                                  setIssueDay(day);
                                  setIssueDayOpen(false);
                                }}
                              >
                                <span>{day}</span>
                                {issueDay === day && <Check size={14} />}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="rf-inv-field-label">First invoice date</label>
                      <div
                        className="rf-inv-input-box"
                        style={{ backgroundColor: 'var(--rf-bg-deep)', color: 'var(--rf-slate-400)' }}
                      >
                        <span style={{ fontSize: '0.84rem' }}>
                          {issueDay ? firstInvoiceDateDisplay : 'Select an option'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Add end date */}
                  <div style={{ marginTop: '0.85rem' }}>
                    <label className="rf-inv-checkbox-row">
                      <input
                        type="checkbox"
                        checked={addEndDate}
                        onChange={e => setAddEndDate(e.target.checked)}
                      />
                      <span className="rf-inv-checkbox-box">
                        {addEndDate && <Check size={12} strokeWidth={3} />}
                      </span>
                      <span className="rf-inv-checkbox-label" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                        <span>Add end date</span>
                        <span className="rf-proj-tip-wrap">
                          <HelpCircle size={13} style={{ color: 'var(--rf-slate-400)' }} />
                          <span className="rf-proj-tip-box">
                            If no end date is specified, the project will end 1 year from the start date but can be ended at any time.
                          </span>
                        </span>
                      </span>
                    </label>

                    {addEndDate && (
                      <div className="rf-inv-input-box" style={{ marginTop: '0.6rem' }}>
                        <input
                          type="date"
                          className="rf-bare-input rf-inv-text-input"
                          value={endDate}
                          onChange={e => setEndDate(e.target.value)}
                        />
                      </div>
                    )}
                  </div>

                  {/* First invoice payment & Amount */}
                  <div className="rf-inv-two-col" style={{ marginTop: '1rem' }}>
                    <div>
                      <label className="rf-inv-field-label" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                        <span>First invoice payment</span>
                        <HelpCircle size={13} style={{ color: 'var(--rf-slate-400)' }} />
                      </label>
                      <div className="rf-inv-dropdown-wrap" ref={firstPayRef}>
                        <button
                          type="button"
                          className="rf-inv-select-trigger"
                          onClick={() => setFirstPaymentOpen(v => !v)}
                        >
                          <span>{firstPaymentType}</span>
                          {firstPaymentOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                        </button>
                        {firstPaymentOpen && (
                          <div className="rf-inv-popover">
                            {(['Full amount', 'Custom amount'] as const).map(opt => (
                              <button
                                key={opt}
                                type="button"
                                className={`rf-inv-popover-item rf-inv-due-opt ${firstPaymentType === opt ? 'is-selected' : ''}`}
                                onClick={() => {
                                  setFirstPaymentType(opt);
                                  setFirstPaymentOpen(false);
                                }}
                              >
                                <span>{opt}</span>
                                {firstPaymentType === opt && <Check size={14} />}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="rf-inv-field-label">Amount</label>
                      {firstPaymentType === 'Custom amount' ? (
                        <div className="rf-inv-input-box rf-inv-currency-box">
                          <span className="rf-inv-currency-prefix">$</span>
                          <input
                            type="text"
                            inputMode="decimal"
                            className="rf-bare-input rf-inv-text-input"
                            placeholder="0.00"
                            value={customFirstAmountStr}
                            onChange={e => setCustomFirstAmountStr(e.target.value)}
                          />
                        </div>
                      ) : (
                        <div
                          className="rf-inv-input-box"
                          style={{ backgroundColor: 'var(--rf-bg-deep)', color: 'var(--rf-slate-400)' }}
                        >
                          <span style={{ fontSize: '0.86rem', fontVariantNumeric: 'tabular-nums' }}>
                            {formatUSD(firstPaymentAmount)}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </>
              )}

              {billingType === 'HOURLY' && (
                <>
                  {/* Frequency, Hourly rate, Estimated hours */}
                  <div className="rf-proj-hourly-3col" style={{ marginTop: '1rem' }}>
                    <div>
                      <label className="rf-inv-field-label">Frequency</label>
                      <div className="rf-inv-dropdown-wrap" ref={freqRef}>
                        <button
                          type="button"
                          className="rf-inv-select-trigger"
                          onClick={() => setFreqOpen(v => !v)}
                        >
                          <span>{frequency}</span>
                          {freqOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                        </button>
                        {freqOpen && (
                          <div className="rf-inv-popover">
                            {(['Weekly', 'Bi-weekly', 'Monthly'] as FrequencyType[]).map(f => (
                              <button
                                key={f}
                                type="button"
                                className={`rf-inv-popover-item rf-inv-due-opt ${frequency === f ? 'is-selected' : ''}`}
                                onClick={() => {
                                  setFrequency(f);
                                  setFreqOpen(false);
                                }}
                              >
                                <span>{f}</span>
                                {frequency === f && <Check size={14} />}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="rf-inv-field-label" htmlFor="proj-hourly-rate">
                        Hourly rate
                      </label>
                      <div className="rf-inv-input-box rf-inv-currency-box">
                        <span className="rf-inv-currency-prefix" style={{ color: 'var(--rf-slate-400)', fontSize: '0.78rem' }}>
                          USD
                        </span>
                        <input
                          id="proj-hourly-rate"
                          type="text"
                          inputMode="decimal"
                          className="rf-bare-input rf-inv-text-input"
                          placeholder=""
                          value={rateStr}
                          onChange={e => setRateStr(e.target.value)}
                        />
                        <span style={{ fontSize: '0.82rem', color: 'var(--rf-slate-400)', flexShrink: 0 }}>/hr</span>
                      </div>
                    </div>

                    <div>
                      <label className="rf-inv-field-label" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                        <span>Estimated hours</span>
                        <span className="rf-proj-tip-wrap">
                          <HelpCircle size={13} style={{ color: 'var(--rf-slate-400)' }} />
                          <span className="rf-proj-tip-box">
                            Enter the number of hours you expect to be put into the project. Actual hours worked will be submitted by the freelancer to generate the invoice.
                          </span>
                        </span>
                      </label>
                      <div className="rf-inv-qty-box">
                        <input
                          type="number"
                          min={0}
                          className="rf-bare-input rf-inv-qty-input"
                          value={estimatedHours}
                          onChange={e => setEstimatedHours(Math.max(0, parseInt(e.target.value || '0', 10) || 0))}
                          aria-label="Estimated hours"
                        />
                        <div className="rf-inv-qty-steppers">
                          <button
                            type="button"
                            className="rf-inv-qty-btn"
                            onClick={() => setEstimatedHours(h => Math.max(0, h - 1))}
                            aria-label="Decrease hours"
                          >
                            <Minus size={14} />
                          </button>
                          <button
                            type="button"
                            className="rf-inv-qty-btn"
                            onClick={() => setEstimatedHours(h => h + 1)}
                            aria-label="Increase hours"
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Start date & End date */}
                  <div className="rf-inv-two-col" style={{ marginTop: '1rem' }}>
                    <div>
                      <label className="rf-inv-field-label" htmlFor="proj-hourly-start">
                        Start date
                      </label>
                      <div className="rf-inv-input-box">
                        <input
                          id="proj-hourly-start"
                          type="date"
                          className="rf-bare-input rf-inv-text-input"
                          value={startDate}
                          onChange={e => setStartDate(e.target.value)}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="rf-inv-field-label" htmlFor="proj-hourly-end">
                        End date
                      </label>
                      <div
                        className="rf-inv-input-box"
                        style={{ opacity: addEndDate ? 1 : 0.55 }}
                      >
                        <input
                          id="proj-hourly-end"
                          type="date"
                          disabled={!addEndDate}
                          className="rf-bare-input rf-inv-text-input"
                          value={endDate}
                          onChange={e => setEndDate(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Add end date */}
                  <div style={{ marginTop: '0.85rem' }}>
                    <label className="rf-inv-checkbox-row">
                      <input
                        type="checkbox"
                        checked={addEndDate}
                        onChange={e => setAddEndDate(e.target.checked)}
                      />
                      <span className="rf-inv-checkbox-box">
                        {addEndDate && <Check size={12} strokeWidth={3} />}
                      </span>
                      <span className="rf-inv-checkbox-label" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                        <span>Add end date</span>
                        <span className="rf-proj-tip-wrap">
                          <HelpCircle size={13} style={{ color: 'var(--rf-slate-400)' }} />
                          <span className="rf-proj-tip-box">
                            If no end date is specified, the project will end 1 year from the start date but can be ended at any time.
                          </span>
                        </span>
                      </span>
                    </label>
                  </div>
                </>
              )}

              {billingType === 'FLEXIBLE' && (
                <>
                  {/* Start date & End date (optional) */}
                  <div className="rf-inv-two-col" style={{ marginTop: '1rem' }}>
                    <div>
                      <label className="rf-inv-field-label" htmlFor="proj-flex-start">
                        Start date
                      </label>
                      <div className="rf-inv-input-box">
                        <input
                          id="proj-flex-start"
                          type="date"
                          className="rf-bare-input rf-inv-text-input"
                          value={startDate}
                          onChange={e => setStartDate(e.target.value)}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="rf-inv-field-label" htmlFor="proj-flex-end">
                        End date <span style={{ color: 'var(--rf-slate-400)', fontWeight: 400 }}>(optional)</span>
                      </label>
                      <div className="rf-inv-input-box">
                        <input
                          id="proj-flex-end"
                          type="date"
                          className="rf-bare-input rf-inv-text-input"
                          value={endDate}
                          onChange={e => {
                            setEndDate(e.target.value);
                            setAddEndDate(Boolean(e.target.value));
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Scheduled invoices (optional) */}
                  <div style={{ marginTop: '1.15rem' }}>
                    <div style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                      Scheduled invoices <span style={{ color: 'var(--rf-slate-400)', fontWeight: 400 }}>(optional)</span>
                    </div>
                    <p className="rf-inv-helper-text" style={{ marginTop: '0.2rem', marginBottom: '0.65rem' }}>
                      Choose when each invoice is sent to the client and when it is due.
                    </p>

                    {scheduledInvoices.length > 0 && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', marginBottom: '0.65rem' }}>
                        {scheduledInvoices.map(inv => (
                          <div
                            key={inv.id}
                            style={{
                              display: 'grid',
                              gridTemplateColumns: '1fr 1fr auto',
                              gap: '0.5rem',
                              alignItems: 'center',
                            }}
                          >
                            <div className="rf-inv-input-box">
                              <input
                                type="date"
                                className="rf-bare-input rf-inv-text-input"
                                value={inv.sendDate}
                                onChange={e =>
                                  setScheduledInvoices(prev =>
                                    prev.map(x => (x.id === inv.id ? { ...x, sendDate: e.target.value } : x))
                                  )
                                }
                              />
                            </div>
                            <div className="rf-inv-input-box rf-inv-currency-box">
                              <span className="rf-inv-currency-prefix">$</span>
                              <input
                                type="text"
                                inputMode="decimal"
                                className="rf-bare-input rf-inv-text-input"
                                placeholder="0.00"
                                value={inv.amountStr}
                                onChange={e =>
                                  setScheduledInvoices(prev =>
                                    prev.map(x => (x.id === inv.id ? { ...x, amountStr: e.target.value } : x))
                                  )
                                }
                              />
                            </div>
                            <button
                              type="button"
                              className="rf-inv-icon-btn"
                              onClick={() => setScheduledInvoices(prev => prev.filter(x => x.id !== inv.id))}
                              aria-label="Remove scheduled invoice"
                            >
                              <X size={15} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    <button
                      type="button"
                      className="rf-proj-circle-add-btn"
                      onClick={() =>
                        setScheduledInvoices(prev => [
                          ...prev,
                          { id: `sinv-${Date.now()}`, sendDate: startDate, amountStr: '' },
                        ])
                      }
                    >
                      <span className="rf-proj-circle-plus"><Plus size={14} /></span>
                      <span>Add an invoice</span>
                    </button>
                  </div>
                </>
              )}

              {/* Invoices due / Invoice due */}
              <div style={{ marginTop: '1rem' }}>
                <label className="rf-inv-field-label">
                  {billingType === 'HOURLY' ? 'Invoice due' : 'Invoices due'}
                </label>
                <div className="rf-inv-dropdown-wrap" ref={dueRef}>
                  <button
                    type="button"
                    className="rf-inv-select-trigger"
                    onClick={() => setDueOpen(v => !v)}
                  >
                    <span>{DUE_LABELS[dueOption]}</span>
                    {dueOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                  </button>
                  {dueOpen && (
                    <div className="rf-inv-popover">
                      {(Object.keys(DUE_LABELS) as DueOption[]).map(opt => (
                        <button
                          key={opt}
                          type="button"
                          className={`rf-inv-popover-item rf-inv-due-opt ${dueOption === opt ? 'is-selected' : ''}`}
                          onClick={() => {
                            setDueOption(opt);
                            setDueOpen(false);
                          }}
                        >
                          <span>{DUE_LABELS[opt]}</span>
                          {dueOption === opt && <Check size={14} />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                {dueOption === 'custom' && (
                  <div className="rf-inv-input-box" style={{ marginTop: '0.6rem' }}>
                    <input
                      type="date"
                      className="rf-bare-input rf-inv-text-input"
                      value={customDueDate}
                      onChange={e => setCustomDueDate(e.target.value)}
                    />
                  </div>
                )}
              </div>

              {/* Hourly Disclaimer Banner */}
              {billingType === 'HOURLY' && (
                <div className="rf-proj-info-banner">
                  <button
                    type="button"
                    className="rf-proj-info-banner-head"
                    onClick={() => setHourlyDisclaimerOpen(v => !v)}
                    aria-expanded={hourlyDisclaimerOpen}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Info size={16} />
                      <span>Disclaimer about hourly rate projects</span>
                    </span>
                    {hourlyDisclaimerOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>

                  {hourlyDisclaimerOpen && (
                    <div className="rf-proj-info-banner-body">
                      <p style={{ margin: 0 }}>
                        For invoice billing with hourly submissions, <strong>payment is not secured upfront.</strong> Clients pay after hours are submitted. For new relationships, we recommend using an escrow project, where funds are held securely until the work is completed.
                      </p>
                      <button
                        type="button"
                        className="rf-proj-info-banner-link"
                        onClick={() => {
                          setPaymentModel('ESCROW');
                          showToast('Switched to Escrow', 'Payment method updated to Escrow payments.', 'INFO');
                        }}
                      >
                        Switch to an escrow project
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Flexible Deliverables Builder */}
              {billingType === 'FLEXIBLE' && (
                <div style={{ marginTop: '1.15rem' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {deliverables.map((del, idx) => (
                      <div key={del.id} className="rf-proj-deliv-card">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.6rem' }}>
                          <div className="rf-inv-input-box" style={{ flex: 1 }}>
                            <input
                              type="text"
                              className="rf-bare-input rf-inv-text-input"
                              placeholder="Deliverable title"
                              value={del.title}
                              onChange={e =>
                                setDeliverables(prev =>
                                  prev.map(d => (d.id === del.id ? { ...d, title: e.target.value } : d))
                                )
                              }
                            />
                          </div>
                          {deliverables.length > 1 && (
                            <button
                              type="button"
                              className="rf-inv-icon-btn"
                              onClick={() => setDeliverables(prev => prev.filter(d => d.id !== del.id))}
                              aria-label={`Remove deliverable ${idx + 1}`}
                            >
                              <X size={15} />
                            </button>
                          )}
                        </div>
                        <div className="rf-inv-textarea-box">
                          <textarea
                            rows={3}
                            className="rf-bare-input rf-inv-textarea"
                            placeholder="A clear, concise deliverable description"
                            value={del.description}
                            onChange={e =>
                              setDeliverables(prev =>
                                prev.map(d => (d.id === del.id ? { ...d, description: e.target.value } : d))
                              )
                            }
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    className="rf-proj-circle-add-btn"
                    style={{ marginTop: '0.85rem' }}
                    onClick={() =>
                      setDeliverables(prev => [
                        ...prev,
                        { id: `deliv-${Date.now()}`, title: '', description: '' },
                      ])
                    }
                  >
                    <span className="rf-proj-circle-plus"><Plus size={14} /></span>
                    <span>Add another deliverable</span>
                  </button>
                </div>
              )}
            </div>

            {/* 3. Options */}
            <div className="rf-inv-section">
              <h2 className="rf-inv-section-title" style={{ fontSize: '0.92rem' }}>
                Options
              </h2>

              <label className="rf-inv-checkbox-row">
                <input
                  type="checkbox"
                  checked={linkJobChecked}
                  onChange={e => setLinkJobChecked(e.target.checked)}
                />
                <span className="rf-inv-checkbox-box">
                  {linkJobChecked && <Check size={12} strokeWidth={3} />}
                </span>
                <span className="rf-inv-checkbox-label">Link to an existing job</span>
              </label>

              {linkJobChecked && (
                <div className="rf-inv-dropdown-wrap" ref={jobRef} style={{ marginTop: '0.65rem' }}>
                  <button
                    type="button"
                    className="rf-inv-select-trigger"
                    onClick={() => setJobDropdownOpen(v => !v)}
                  >
                    <span style={{ color: selectedJobTitle ? 'var(--rf-cream)' : 'var(--rf-slate-400)' }}>
                      {selectedJobTitle || 'Select job'}
                    </span>
                    {jobDropdownOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                  </button>
                  <div className="rf-inv-helper-text" style={{ marginTop: '0.35rem' }}>
                    Optional
                  </div>
                  {jobDropdownOpen && (
                    <div className="rf-inv-popover">
                      <div style={{ padding: '0.55rem 0.9rem 0.25rem', fontSize: '0.74rem', fontWeight: 600, color: 'var(--rf-slate-400)' }}>
                        All jobs
                      </div>
                      {(jobsList || []).length === 0 ? (
                        <div className="rf-inv-popover-item" style={{ color: 'var(--rf-slate-400)' }}>
                          Project details needed
                        </div>
                      ) : (
                        (jobsList || []).slice(0, 8).map(j => (
                          <button
                            key={j.id}
                            type="button"
                            className="rf-inv-popover-item"
                            onClick={() => {
                              setSelectedJobTitle(j.title);
                              setJobDropdownOpen(false);
                              if (!projectName.trim()) setProjectName(j.title);
                            }}
                          >
                            {j.title}
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="rf-inv-divider" />

            {/* 4. Add a contract */}
            <div className="rf-inv-section">
              <h2 className="rf-inv-section-title">Add a contract</h2>
              <p className="rf-inv-helper-text" style={{ marginTop: '-0.4rem', marginBottom: '1rem' }}>
                Contracts help protect your work and outline clear terms for both parties.
              </p>

              <div className="rf-proj-contract-stack">
                {/* Option A: Locally compliant contract */}
                <div
                  className={`rf-proj-contract-card ${contractOption === 'LOCAL' ? 'is-selected' : ''}`}
                  onClick={() => setContractOption('LOCAL')}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem' }}>
                    <span className={`rf-proj-radio ${contractOption === 'LOCAL' ? 'is-checked' : ''}`}>
                      {contractOption === 'LOCAL' && <Check size={11} strokeWidth={3} />}
                    </span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.86rem', color: 'var(--rf-cream)' }}>
                        {selectedCountry
                          ? `Locally compliant contract for ${selectedCountry}`
                          : 'Locally compliant contract for [select country below]'}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--rf-slate-400)', marginTop: '0.2rem' }}>
                        Complies with the hiring laws where {selectedRecipient ? selectedRecipient.firstName : 'contractor'} is located.
                      </div>
                      <span className="rf-proj-rec-pill">RECOMMENDED FOR GLOBAL HIRES</span>

                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                        <button
                          type="button"
                          className="rf-inv-btn-outline"
                          style={{ padding: '0.38rem 0.78rem', fontSize: '0.78rem' }}
                          onClick={e => {
                            e.stopPropagation();
                            setTempCountry(selectedCountry);
                            setCountryModalOpen(true);
                          }}
                        >
                          <span>{selectedCountry || 'Select country'}</span>
                          <ChevronRight size={14} />
                        </button>

                        <button
                          type="button"
                          className="rf-proj-learn-btn"
                          onClick={e => {
                            e.stopPropagation();
                            showToast(
                              'Compliant Contracts',
                              'Localized templates align with contractor classification & IP laws in 54+ countries.',
                              'INFO'
                            );
                          }}
                        >
                          <HelpCircle size={13} />
                          <span>Learn more</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Option B: Standard Refeir service agreement */}
                <div
                  className={`rf-proj-contract-card ${contractOption === 'STANDARD' ? 'is-selected' : ''}`}
                  onClick={() => setContractOption('STANDARD')}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                      <span className={`rf-proj-radio ${contractOption === 'STANDARD' ? 'is-checked' : ''}`}>
                        {contractOption === 'STANDARD' && <Check size={11} strokeWidth={3} />}
                      </span>
                      <span style={{ fontWeight: 600, fontSize: '0.86rem', color: 'var(--rf-cream)' }}>
                        Use the Standard Refeir service agreement
                      </span>
                    </div>
                    <button
                      type="button"
                      className="rf-proj-text-btn"
                      onClick={e => {
                        e.stopPropagation();
                        const qs = new URLSearchParams();
                        if (projectName.trim()) qs.set('project', projectName.trim());
                        if (parsedRate > 0) qs.set('rate', `${formatUSD(parsedRate)}${rateSuffix}`);
                        qs.set('model', paymentModel);
                        const url = `/contracts/standard-service-agreement?${qs.toString()}`;
                        window.open(url, '_blank', 'noopener,noreferrer');
                      }}
                    >
                      Preview
                    </button>
                  </div>
                </div>

                {/* Option C: Upload custom contract */}
                <div
                  className={`rf-proj-contract-card ${contractOption === 'CUSTOM' ? 'is-selected' : ''}`}
                  onClick={() => {
                    setContractOption('CUSTOM');
                    setSelectCustomModalOpen(true);
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                      <span className={`rf-proj-radio ${contractOption === 'CUSTOM' ? 'is-checked' : ''}`}>
                        {contractOption === 'CUSTOM' && <Check size={11} strokeWidth={3} />}
                      </span>
                      <span style={{ fontWeight: 600, fontSize: '0.86rem', color: 'var(--rf-cream)' }}>
                        {customContractName ? `Custom: ${customContractName}` : 'Upload a custom contract'}
                      </span>
                    </div>
                    {customContractName && (
                      <span className="rf-proj-text-btn">Change</span>
                    )}
                  </div>
                </div>
              </div>

              {!additionalTermsOpen ? (
                <button
                  type="button"
                  className="rf-inv-btn-outline"
                  style={{ marginTop: '0.9rem', fontSize: '0.8rem', padding: '0.42rem 0.9rem', backgroundColor: 'var(--rf-bg-deep)' }}
                  onClick={() => setAdditionalTermsOpen(true)}
                >
                  <Plus size={14} />
                  <span>Additional terms (optional)</span>
                </button>
              ) : (
                <div style={{ marginTop: '1.15rem', paddingTop: '1rem', borderTop: '1px solid var(--rf-bg-card-border)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                    <div style={{ fontSize: '0.86rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                      Additional terms (optional)
                    </div>
                    <button
                      type="button"
                      className="rf-proj-text-btn"
                      onClick={() => setAdditionalTermsOpen(false)}
                    >
                      Close
                    </button>
                  </div>
                  <p className="rf-inv-helper-text" style={{ marginTop: '0.25rem', marginBottom: '0.65rem' }}>
                    Add extra terms for specific situations. These will be added to your selected contract and override existing terms.
                  </p>
                  <div className="rf-inv-textarea-box">
                    <textarea
                      rows={3}
                      className="rf-bare-input rf-inv-textarea"
                      placeholder="Add terms here"
                      value={additionalTerms}
                      onChange={e => setAdditionalTerms(e.target.value)}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* RIGHT PANE: LIVE DETAILS SUMMARY */}
        <section
          className={`rf-inv-right rf-proj-right ${mobilePane === 'edit' ? 'rf-inv-hide-mobile' : ''}`}
          aria-label="Project summary preview"
        >
          <div className="rf-inv-right-inner">
            <h2 className="rf-proj-summary-heading">Details</h2>
            <div className="rf-inv-divider" style={{ margin: '0.85rem 0 1.5rem' }} />

            {/* Big rate readout (hidden for Flexible unless invoices scheduled) */}
            {billingType !== 'FLEXIBLE' && (
              <div className="rf-proj-summary-rate">
                {parsedRate > 0 ? (
                  <span>
                    {formatUSD(parsedRate)}
                    <span style={{ fontWeight: 600, color: 'var(--rf-slate-400)' }}>{rateSuffix}</span>
                  </span>
                ) : (
                  <span className="rf-proj-rate-placeholder">
                    <span>$</span>
                    <span className="rf-proj-rate-pill" />
                    <span>{rateSuffix || '/wk'}</span>
                  </span>
                )}
              </div>
            )}

            <div className="rf-proj-summary-title">
              {projectName.trim() || 'Project'}
            </div>

            <div className="rf-proj-summary-dates">
              <Calendar size={14} />
              <span>{startDateDisplay}</span>
              <span>→</span>
              <span>{endDateDisplay}</span>
            </div>

            {selectedRecipient && (
              <div className="rf-proj-summary-recipient">
                With <strong>{selectedRecipient.firstName} {selectedRecipient.lastName}</strong> ({selectedRecipient.email})
              </div>
            )}

            {/* Summary Card */}
            <div className="rf-proj-summary-card">
              <div className="rf-proj-summary-card-title">
                {paymentModel === 'ESCROW' ? 'Escrow milestone' : 'Invoices'}
              </div>

              {billingType === 'FLEXIBLE' ? (
                scheduledInvoices.length === 0 ? (
                  <div className="rf-proj-summary-card-sub" style={{ marginBottom: 0 }}>
                    No invoices scheduled.
                  </div>
                ) : (
                  <div className="rf-proj-kv-list" style={{ marginTop: '0.65rem' }}>
                    {scheduledInvoices.map((inv, idx) => (
                      <div key={inv.id} className="rf-proj-kv-row">
                        <span>Invoice #{idx + 1} ({inv.sendDate || 'TBD'})</span>
                        <span>{formatUSD(parseFloat(inv.amountStr || '0') || 0)}</span>
                      </div>
                    ))}
                  </div>
                )
              ) : (
                <>
                  <div className="rf-proj-summary-card-sub">
                    {paymentModel === 'ESCROW'
                      ? 'Funded upfront and released upon milestone approval'
                      : `Automatically sent ${frequency.toLowerCase()}, ${DUE_LABELS[dueOption].toLowerCase()}`}
                  </div>

                  <div className="rf-proj-kv-list">
                    <div className="rf-proj-kv-row">
                      <span>{billingType === 'HOURLY' ? 'Hourly rate' : 'Rate'}</span>
                      <span>{formatUSD(parsedRate)}{rateSuffix}</span>
                    </div>
                    {billingType === 'HOURLY' ? (
                      <div className="rf-proj-kv-row">
                        <span>Estimated hours</span>
                        <span>{estimatedHours} hrs</span>
                      </div>
                    ) : (
                      <>
                        <div className="rf-proj-kv-row">
                          <span>Invoice issue day</span>
                          <span>{issueDay || '-'}</span>
                        </div>
                        <div className="rf-proj-kv-row">
                          <span>First invoice date</span>
                          <span>{firstInvoiceDateDisplay}</span>
                        </div>
                        <div className="rf-proj-kv-row">
                          <span>First payment</span>
                          <span>{formatUSD(firstPaymentAmount)}</span>
                        </div>
                      </>
                    )}
                    <div className="rf-proj-kv-row">
                      <span>Platform fee</span>
                      <span>{parsedRate > 0 ? formatUSD(Math.max(5, parsedRate * 0.05)) : 'To be calculated'}</span>
                    </div>
                    <div className="rf-proj-kv-row">
                      <span>Processing fee</span>
                      <span>Calculated at checkout</span>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </section>
      </div>

      {/* ========================================================
          MODAL 1: ADD RECIPIENT
          ======================================================== */}
      {addRecOpen && (
        <div className="rf-inv-modal-backdrop" onClick={() => setAddRecOpen(false)}>
          <div className="rf-inv-modal rf-inv-modal-sm" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true">
            <div className="rf-inv-modal-head" style={{ textAlign: 'center', position: 'relative' }}>
              <div style={{ width: '100%' }}>
                <h3 className="rf-inv-modal-title">Add recipient</h3>
                <p className="rf-inv-modal-sub">They will not be notified until the proposal is sent</p>
              </div>
              <button
                type="button"
                className="rf-inv-icon-btn"
                style={{ position: 'absolute', right: 0, top: 0 }}
                onClick={() => setAddRecOpen(false)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddRecipient} className="rf-inv-modal-body">
              <div className="rf-inv-two-col">
                <div className="rf-inv-input-box">
                  <input
                    type="text"
                    className="rf-bare-input rf-inv-text-input"
                    placeholder="First name"
                    value={recFirst}
                    onChange={e => setRecFirst(e.target.value)}
                    required
                  />
                </div>
                <div className="rf-inv-input-box">
                  <input
                    type="text"
                    className="rf-bare-input rf-inv-text-input"
                    placeholder="Last name"
                    value={recLast}
                    onChange={e => setRecLast(e.target.value)}
                  />
                </div>
              </div>

              <div className="rf-inv-input-box" style={{ marginTop: '0.75rem' }}>
                <input
                  type="email"
                  className="rf-bare-input rf-inv-text-input"
                  placeholder="name@work-email.com"
                  value={recEmail}
                  onChange={e => setRecEmail(e.target.value)}
                  required
                />
              </div>

              <div className="rf-inv-modal-foot">
                <button type="submit" className="rf-inv-btn-dark">
                  Add recipient
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================
          MODAL 2: LOCALLY COMPLIANT CONTRACT COUNTRY PICKER
          ======================================================== */}
      {countryModalOpen && (
        <div className="rf-inv-modal-backdrop" onClick={() => setCountryModalOpen(false)}>
          <div className="rf-inv-modal rf-inv-modal-sm" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true">
            <div className="rf-inv-modal-head">
              <div>
                <h3 className="rf-inv-modal-title">Select a locally compliant contract template</h3>
                <p className="rf-inv-modal-sub" style={{ lineHeight: 1.45, marginTop: '0.35rem' }}>
                  Use a contract template specifically written to comply with the laws where your contractor is located. Learn more about compliant contracts in the{' '}
                  <span style={{ textDecoration: 'underline', cursor: 'pointer' }}>Refeir Terms of Service</span>.
                </p>
              </div>
              <button type="button" className="rf-inv-icon-btn" onClick={() => setCountryModalOpen(false)} aria-label="Close">
                <X size={18} />
              </button>
            </div>

            <div className="rf-inv-modal-body">
              <label className="rf-inv-field-label">Country</label>
              <div className="rf-inv-input-box">
                <input
                  type="text"
                  className="rf-bare-input rf-inv-text-input"
                  placeholder="Search for a country"
                  value={countrySearch}
                  onChange={e => setCountrySearch(e.target.value)}
                />
              </div>

              <div
                style={{
                  marginTop: '0.5rem',
                  maxHeight: '170px',
                  overflowY: 'auto',
                  border: '1px solid var(--rf-bg-card-border)',
                  borderRadius: '10px',
                }}
              >
                {filteredCountries.map(c => (
                  <button
                    key={c}
                    type="button"
                    className={`rf-inv-popover-item rf-inv-due-opt ${tempCountry === c ? 'is-selected' : ''}`}
                    onClick={() => setTempCountry(c)}
                  >
                    <span>{c}</span>
                    {tempCountry === c && <Check size={14} />}
                  </button>
                ))}
              </div>

              <div className="rf-inv-modal-foot">
                <button type="button" className="rf-inv-btn-outline" onClick={() => setCountryModalOpen(false)}>
                  Close
                </button>
                <button
                  type="button"
                  className="rf-inv-btn-dark"
                  disabled={!tempCountry}
                  style={{ opacity: tempCountry ? 1 : 0.45 }}
                  onClick={() => {
                    if (!tempCountry) return;
                    setSelectedCountry(tempCountry);
                    setContractOption('LOCAL');
                    setCountryModalOpen(false);
                  }}
                >
                  Select contract
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          MODAL 3A: SELECT A CUSTOM CONTRACT
          ======================================================== */}
      {selectCustomModalOpen && (
        <div className="rf-inv-modal-backdrop" onClick={() => setSelectCustomModalOpen(false)}>
          <div className="rf-inv-modal" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true">
            <div className="rf-inv-modal-head">
              <h3 className="rf-inv-modal-title">Select a custom contract</h3>
              <button type="button" className="rf-inv-icon-btn" onClick={() => setSelectCustomModalOpen(false)} aria-label="Close">
                <X size={18} />
              </button>
            </div>

            <div className="rf-inv-modal-body">
              <button
                type="button"
                onClick={() => {
                  setSelectCustomModalOpen(false);
                  setUploadContractModalOpen(true);
                }}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.7rem',
                  padding: '0.75rem 0.9rem',
                  borderRadius: '10px',
                  border: '1px solid var(--rf-bg-card-border)',
                  backgroundColor: 'var(--rf-bg-deep)',
                  cursor: 'pointer',
                  textAlign: 'left',
                  marginBottom: '1.1rem',
                }}
              >
                <span
                  style={{
                    width: '26px',
                    height: '26px',
                    borderRadius: '9999px',
                    backgroundColor: 'var(--rf-bg-surface)',
                    border: '1px solid var(--rf-bg-card-border)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--rf-cream)',
                    flexShrink: 0,
                  }}
                >
                  <Plus size={14} />
                </span>
                <span style={{ fontSize: '0.86rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                  Upload custom contract{' '}
                  <span style={{ fontWeight: 400, color: 'var(--rf-slate-400)' }}>(.pdf file)</span>
                </span>
              </button>

              <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--rf-slate-300)', marginBottom: '0.55rem' }}>
                Workspace documents
              </div>

              {workspaceContracts.length === 0 ? (
                <div
                  style={{
                    border: '1px solid var(--rf-bg-card-border)',
                    borderRadius: '12px',
                    padding: '1.75rem 1.25rem',
                    textAlign: 'center',
                    backgroundColor: 'var(--rf-bg-surface)',
                  }}
                >
                  <FileText size={24} style={{ color: 'var(--rf-slate-400)', margin: '0 auto 0.65rem' }} />
                  <div style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                    Add once, send to many
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--rf-slate-400)', marginTop: '0.3rem', maxWidth: '300px', marginInline: 'auto', lineHeight: 1.45 }}>
                    Saving documents to your workspace allows your team to send templated documents to your contacts
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '200px', overflowY: 'auto' }}>
                  {workspaceContracts.map(doc => (
                    <button
                      key={doc.id}
                      type="button"
                      className={`rf-proj-contract-card ${tempWorkspaceContractId === doc.id ? 'is-selected' : ''}`}
                      style={{ textAlign: 'left', padding: '0.75rem 0.9rem' }}
                      onClick={() => setTempWorkspaceContractId(doc.id)}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                        <div style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--rf-cream)' }}>{doc.name}</div>
                        <span style={{ fontSize: '0.74rem', color: 'var(--rf-slate-400)' }}>{doc.fileName}</span>
                      </div>
                      {doc.description && (
                        <div style={{ fontSize: '0.76rem', color: 'var(--rf-slate-400)', marginTop: '0.2rem' }}>
                          {doc.description}
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              )}

              <div className="rf-inv-modal-foot">
                <button type="button" className="rf-inv-btn-outline" onClick={() => setSelectCustomModalOpen(false)}>
                  Cancel
                </button>
                <button
                  type="button"
                  className="rf-inv-btn-dark"
                  disabled={!tempWorkspaceContractId}
                  style={{ opacity: tempWorkspaceContractId ? 1 : 0.4 }}
                  onClick={() => {
                    const found = workspaceContracts.find(d => d.id === tempWorkspaceContractId);
                    if (!found) return;
                    setCustomContractName(found.name);
                    setContractOption('CUSTOM');
                    setSelectCustomModalOpen(false);
                  }}
                >
                  Select contract
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          MODAL 3B: UPLOAD CONTRACT (.pdf)
          ======================================================== */}
      {uploadContractModalOpen && (
        <div className="rf-inv-modal-backdrop" onClick={() => setUploadContractModalOpen(false)}>
          <div className="rf-inv-modal" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true">
            <div className="rf-inv-modal-head">
              <h3 className="rf-inv-modal-title">Upload contract</h3>
              <button type="button" className="rf-inv-icon-btn" onClick={() => setUploadContractModalOpen(false)} aria-label="Close">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleUseUploadedContract} className="rf-inv-modal-body">
              <div style={{ marginBottom: '0.85rem' }}>
                <label className="rf-inv-field-label">Contract name</label>
                <div className="rf-inv-input-box">
                  <input
                    type="text"
                    className="rf-bare-input rf-inv-text-input"
                    placeholder="NDA Agreement"
                    value={uploadContractName}
                    onChange={e => setUploadContractName(e.target.value)}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '0.85rem' }}>
                <label className="rf-inv-field-label">Contract description</label>
                <div className="rf-inv-textarea-box">
                  <textarea
                    rows={3}
                    className="rf-bare-input rf-inv-textarea"
                    placeholder="Non-disclosure agreement for preliminary discussions"
                    value={uploadContractDesc}
                    onChange={e => setUploadContractDesc(e.target.value)}
                  />
                </div>
              </div>

              <label
                className="rf-inv-upload-dropzone"
                style={{ marginBottom: '0.85rem', padding: '1.65rem 1rem' }}
                onDragOver={e => e.preventDefault()}
                onDrop={e => {
                  e.preventDefault();
                  handlePickContractFile(e.dataTransfer.files?.[0]);
                }}
              >
                <input
                  type="file"
                  accept=".pdf,application/pdf"
                  style={{ display: 'none' }}
                  onChange={e => handlePickContractFile(e.target.files?.[0])}
                />
                <Upload size={20} style={{ color: 'var(--rf-cream)' }} />
                {uploadContractFileName ? (
                  <span style={{ fontSize: '0.86rem', fontWeight: 600, color: 'var(--rf-leaf-green)' }}>
                    {uploadContractFileName}
                  </span>
                ) : (
                  <span style={{ fontSize: '0.86rem', fontWeight: 600, color: 'var(--rf-cream)' }}>
                    Drop your file here, or <span style={{ textDecoration: 'underline' }}>browse</span>
                  </span>
                )}
                <span style={{ fontSize: '0.74rem', color: 'var(--rf-slate-400)' }}>
                  Accepted file types: .pdf
                </span>
                <span
                  style={{
                    marginTop: '0.35rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.3rem',
                    padding: '0.2rem 0.6rem',
                    borderRadius: '9999px',
                    backgroundColor: 'var(--rf-bg-surface)',
                    border: '1px solid var(--rf-bg-card-border)',
                    fontSize: '0.72rem',
                    color: 'var(--rf-slate-400)',
                  }}
                >
                  <HelpCircle size={12} />
                  <span>No need to set signature fields</span>
                </span>
              </label>

              <label className="rf-inv-checkbox-row" style={{ alignItems: 'flex-start' }}>
                <input
                  type="checkbox"
                  checked={uploadSaveToWorkspace}
                  onChange={e => setUploadSaveToWorkspace(e.target.checked)}
                />
                <span className="rf-inv-checkbox-box" style={{ marginTop: '2px' }}>
                  {uploadSaveToWorkspace && <Check size={12} strokeWidth={3} />}
                </span>
                <div>
                  <div className="rf-inv-checkbox-label" style={{ fontWeight: 600 }}>Save to workspace</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--rf-slate-400)' }}>
                    Reuse this contract on future projects.
                  </div>
                </div>
              </label>

              <div className="rf-inv-modal-foot">
                <button type="button" className="rf-inv-btn-outline" onClick={() => setUploadContractModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="rf-inv-btn-dark">
                  Use contract
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================
          MODAL 4: REVIEW AND SIGN
          ======================================================== */}
      {reviewModalOpen && (
        <div className="rf-inv-modal-backdrop" onClick={() => setReviewModalOpen(false)}>
          <div className="rf-inv-modal rf-inv-modal-sm" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true">
            <div className="rf-inv-modal-head">
              <div>
                <h3 className="rf-inv-modal-title">Review and sign proposal</h3>
                <p className="rf-inv-modal-sub">
                  {projectName} · {formatUSD(parsedRate)}{rateSuffix}
                </p>
              </div>
              <button type="button" className="rf-inv-icon-btn" onClick={() => setReviewModalOpen(false)} aria-label="Close">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleConfirmProposal} className="rf-inv-modal-body">
              <div
                style={{
                  padding: '0.75rem 0.9rem',
                  borderRadius: '10px',
                  backgroundColor: 'var(--rf-bg-deep)',
                  border: '1px solid var(--rf-bg-card-border)',
                  fontSize: '0.8rem',
                  color: 'var(--rf-slate-300)',
                  marginBottom: '1rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.55rem',
                }}
              >
                <FileText size={16} />
                <span>
                  {contractOption === 'LOCAL' && selectedCountry
                    ? `Locally compliant contract (${selectedCountry})`
                    : contractOption === 'CUSTOM' && customContractName
                    ? customContractName
                    : 'Standard Refeir service agreement'}
                </span>
              </div>

              <label className="rf-inv-field-label">Your signature (full legal name)</label>
              <div className="rf-inv-input-box">
                <input
                  type="text"
                  className="rf-bare-input rf-inv-text-input"
                  placeholder="Type your full name"
                  value={signatureName}
                  onChange={e => setSignatureName(e.target.value)}
                  required
                />
              </div>

              <div className="rf-inv-modal-foot">
                <button type="button" className="rf-inv-btn-outline" onClick={() => setReviewModalOpen(false)}>
                  Back
                </button>
                <button type="submit" className="rf-inv-btn-dark">
                  Sign &amp; send proposal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================
          MODAL 5: SAVE AS A DRAFT? (ON CLOSE WITH UNSAVED CHANGES)
          ======================================================== */}
      {discardModalOpen && (
        <div className="rf-inv-modal-backdrop" onClick={() => setDiscardModalOpen(false)}>
          <div className="rf-inv-modal rf-inv-modal-sm" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true">
            <div className="rf-inv-modal-head" style={{ marginBottom: '0.85rem' }}>
              <div>
                <h3 className="rf-inv-modal-title">Save as a draft?</h3>
                <p className="rf-inv-modal-sub">Do you want to save this proposal as draft?</p>
              </div>
              <button
                type="button"
                className="rf-inv-icon-btn"
                onClick={() => setDiscardModalOpen(false)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <div className="rf-inv-modal-foot" style={{ justifyContent: 'center', marginTop: '1rem' }}>
              <button
                type="button"
                className="rf-inv-btn-dark"
                onClick={() => {
                  handleSaveDraft();
                  setDiscardModalOpen(false);
                  onNavigate('/top-100');
                }}
              >
                Save as draft
              </button>
              <button
                type="button"
                className="rf-inv-btn-outline"
                onClick={() => {
                  setDiscardModalOpen(false);
                  onNavigate('/top-100');
                }}
              >
                Continue without saving
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
