import React, { useMemo, useState, useRef, useEffect } from 'react';
import {
  X,
  Plus,
  Minus,
  Search,
  ChevronDown,
  ChevronUp,
  Check,
  FileText,
  CreditCard,
  Copy,
  Send,
  Trash2,
  Edit3,
  Printer,
  ShieldCheck,
  Building2,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useMarketplace } from '../context/MarketplaceContext';
import { useNotification } from '../context/NotificationContext';
import { RefeirLogo } from '../components/common/RefeirLogo';

interface CreateInvoicePageProps {
  onNavigate?: (path: string) => void;
}

type RecipientType = 'INDIVIDUAL' | 'COMPANY';

interface InvoiceRecipient {
  id: string;
  type: RecipientType;
  firstName?: string;
  lastName?: string;
  companyName?: string;
  email: string;
  taxId?: string;
  address?: string;
}

interface InvoiceLineItem {
  id: string;
  name: string;
  rate: number;
  qty: number;
}

type DueOption =
  | 'upon_receipt'
  | '15_days'
  | '30_days'
  | '90_days'
  | 'custom';

interface LinkedCatalogItem {
  id: string;
  title: string;
  kind: 'Project' | 'Service' | 'Product';
  defaultRate?: number;
}

const DUE_LABELS: Record<DueOption, string> = {
  upon_receipt: 'Upon receipt',
  '15_days': '15 days from issue date',
  '30_days': '30 days from issue date',
  '90_days': '90 days from issue date',
  custom: 'Custom date',
};

const STORAGE_RECIPIENTS_KEY = 'refeir_invoice_recipients_v1';
const STORAGE_INVOICES_KEY = 'refeir_invoices_v1';
const STORAGE_CUSTOM_CATALOG_KEY = 'refeir_invoice_catalog_v1';

const formatOrdinalDate = (date: Date): string => {
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];
  const day = date.getDate();
  const mod100 = day % 100;
  let suffix = 'th';
  if (mod100 < 11 || mod100 > 13) {
    if (day % 10 === 1) suffix = 'st';
    else if (day % 10 === 2) suffix = 'nd';
    else if (day % 10 === 3) suffix = 'rd';
  }
  return `${months[date.getMonth()]} ${day}${suffix}, ${date.getFullYear()}`;
};

const addDays = (date: Date, days: number): Date => {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
};

const formatUSD = (value: number): string => {
  const safe = Number.isFinite(value) ? value : 0;
  return `$${safe.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

export const CreateInvoicePage: React.FC<CreateInvoicePageProps> = ({
  onNavigate = () => {},
}) => {
  const { currentUser } = useAuth();
  const { servicesList, projectsList } = useMarketplace();
  const { showToast } = useNotification();

  // Mobile view switcher ('edit' | 'preview')
  const [mobilePane, setMobilePane] = useState<'edit' | 'preview'>('edit');

  // Recipients
  const [savedRecipients, setSavedRecipients] = useState<InvoiceRecipient[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_RECIPIENTS_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    return [];
  });
  const [recipientQuery, setRecipientQuery] = useState('');
  const [recipientDropdownOpen, setRecipientDropdownOpen] = useState(false);
  const [selectedRecipient, setSelectedRecipient] = useState<InvoiceRecipient | null>(null);
  const [ccRecipients, setCcRecipients] = useState<string[]>([]);
  const [ccInput, setCcInput] = useState('');
  const [showCcEditor, setShowCcEditor] = useState(false);

  // Add Recipient Modal
  const [addRecipientOpen, setAddRecipientOpen] = useState(false);
  const [recType, setRecType] = useState<RecipientType>('INDIVIDUAL');
  const [recFirstName, setRecFirstName] = useState('');
  const [recLastName, setRecLastName] = useState('');
  const [recCompanyName, setRecCompanyName] = useState('');
  const [recEmail, setRecEmail] = useState('');
  const [recTaxOpen, setRecTaxOpen] = useState(false);
  const [recTaxId, setRecTaxId] = useState('');
  const [recAddress, setRecAddress] = useState('');

  // Line items
  const [savedItems, setSavedItems] = useState<InvoiceLineItem[]>([]);
  const [draftItemName, setDraftItemName] = useState('');
  const [draftItemRateStr, setDraftItemRateStr] = useState('');
  const [draftItemQty, setDraftItemQty] = useState(1);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);

  // Inclusive tax
  const [taxEnabled, setTaxEnabled] = useState(false);
  const [taxLabel, setTaxLabel] = useState('VAT');
  const [taxRatePct, setTaxRatePct] = useState('7.5');

  // Fees
  const [coverPlatformFee, setCoverPlatformFee] = useState(false);
  const [coverProcessingFees, setCoverProcessingFees] = useState(false);
  const [showFeeBreakdown, setShowFeeBreakdown] = useState(false);

  // Due date
  const [dueOption, setDueOption] = useState<DueOption>('upon_receipt');
  const [dueMenuOpen, setDueMenuOpen] = useState(false);
  const [customDueDate, setCustomDueDate] = useState('');

  // Options
  const [linkProjectChecked, setLinkProjectChecked] = useState(false);
  const [catalogSearch, setCatalogSearch] = useState('');
  const [catalogDropdownOpen, setCatalogDropdownOpen] = useState(false);
  const [selectedCatalogItem, setSelectedCatalogItem] = useState<LinkedCatalogItem | null>(null);
  const [customCatalog, setCustomCatalog] = useState<LinkedCatalogItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_CUSTOM_CATALOG_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    return [];
  });
  const [createCatalogModalOpen, setCreateCatalogModalOpen] = useState(false);
  const [newCatalogTitle, setNewCatalogTitle] = useState('');
  const [newCatalogKind, setNewCatalogKind] = useState<'Service' | 'Product' | 'Project'>('Service');
  const [newCatalogRate, setNewCatalogRate] = useState('');

  // Custom Invoice Number Modal
  const [invoiceNumber, setInvoiceNumber] = useState('26-001');
  const [customNumberChecked, setCustomNumberChecked] = useState(false);
  const [numberModalOpen, setNumberModalOpen] = useState(false);
  const [numberInput, setNumberInput] = useState('26-001');

  // Invoice Memo Modal
  const [memoChecked, setMemoChecked] = useState(false);
  const [memoText, setMemoText] = useState('');
  const [memoModalOpen, setMemoModalOpen] = useState(false);
  const [memoInput, setMemoInput] = useState('');

  // Preview pane state
  const [previewTab, setPreviewTab] = useState<'pdf' | 'checkout'>('pdf');
  const [customLogoUrl, setCustomLogoUrl] = useState<string | null>(null);
  const [proLogoNoticeOpen, setProLogoNoticeOpen] = useState(false);

  // Finalized modal
  const [finalizedLink, setFinalizedLink] = useState<string | null>(null);

  const dueRef = useRef<HTMLDivElement | null>(null);
  const catalogRef = useRef<HTMLDivElement | null>(null);
  const recipientRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (dueRef.current && !dueRef.current.contains(target)) setDueMenuOpen(false);
      if (catalogRef.current && !catalogRef.current.contains(target)) setCatalogDropdownOpen(false);
      if (recipientRef.current && !recipientRef.current.contains(target)) setRecipientDropdownOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const issueDate = useMemo(() => new Date(), []);

  const parsedDraftRate = useMemo(() => {
    const num = parseFloat(draftItemRateStr.replace(/[^0-9.]/g, ''));
    return Number.isFinite(num) ? Math.max(0, num) : 0;
  }, [draftItemRateStr]);

  const draftItemTotal = parsedDraftRate * draftItemQty;

  // All items shown in live preview = savedItems + active draft if it has a name or rate > 0
  const previewItems = useMemo(() => {
    const list = [...savedItems];
    if (draftItemName.trim() || parsedDraftRate > 0) {
      if (editingItemId) {
        return list.map(it =>
          it.id === editingItemId
            ? { ...it, name: draftItemName.trim() || 'Untitled item', rate: parsedDraftRate, qty: draftItemQty }
            : it
        );
      }
      list.push({
        id: '__draft__',
        name: draftItemName.trim() || 'Untitled item',
        rate: parsedDraftRate,
        qty: draftItemQty,
      });
    }
    return list;
  }, [savedItems, draftItemName, parsedDraftRate, draftItemQty, editingItemId]);

  const subtotal = useMemo(
    () => previewItems.reduce((sum, it) => sum + it.rate * it.qty, 0),
    [previewItems]
  );

  const taxPct = useMemo(() => {
    if (!taxEnabled) return 0;
    const n = parseFloat(taxRatePct);
    return Number.isFinite(n) && n > 0 ? Math.min(100, n) : 0;
  }, [taxEnabled, taxRatePct]);

  // Inclusive tax calculation (shown as breakdown inside total)
  const inclusiveTaxAmount = useMemo(() => {
    if (!taxEnabled || taxPct <= 0 || subtotal <= 0) return 0;
    return subtotal - subtotal / (1 + taxPct / 100);
  }, [taxEnabled, taxPct, subtotal]);

  const platformFeeEstimate = useMemo(() => {
    if (subtotal <= 0) return 29;
    return Math.max(5, Math.round(subtotal * 0.05 * 100) / 100);
  }, [subtotal]);

  const processingFeeEstimate = useMemo(() => {
    if (subtotal <= 0) return 0;
    return Math.round((subtotal * 0.029 + 0.3) * 100) / 100;
  }, [subtotal]);

  const totalAmountDue = useMemo(() => {
    let total = subtotal;
    if (!coverPlatformFee && subtotal > 0) {
      // Client pays platform fee if creator doesn't cover? Wait: normally creator covers or client covers;
      // keep invoice Amount due clean as subtotal unless processing/platform fee is passed through
      total = subtotal;
    }
    return total;
  }, [subtotal, coverPlatformFee]);

  const dueDateDisplay = useMemo(() => {
    if (dueOption === 'upon_receipt') return 'Upon receipt';
    if (dueOption === '15_days') return formatOrdinalDate(addDays(issueDate, 15));
    if (dueOption === '30_days') return formatOrdinalDate(addDays(issueDate, 30));
    if (dueOption === '90_days') return formatOrdinalDate(addDays(issueDate, 90));
    if (dueOption === 'custom' && customDueDate) {
      const parsed = new Date(`${customDueDate}T00:00:00`);
      if (!Number.isNaN(parsed.getTime())) return formatOrdinalDate(parsed);
    }
    return 'Upon receipt';
  }, [dueOption, customDueDate, issueDate]);

  const dueSummaryPhrase = useMemo(() => {
    if (dueOption === 'upon_receipt') return 'due upon receipt';
    return `due ${dueDateDisplay}`;
  }, [dueOption, dueDateDisplay]);

  const senderName = currentUser
    ? `${currentUser.first_name || ''} ${currentUser.last_name || ''}`.trim() || 'Refeir Member'
    : 'Tamunotonye Taylor';
  const senderEmail = currentUser?.email || 'tamunotonye.taylor@gmail.com';

  const getRecipientDisplayName = (r: InvoiceRecipient) =>
    r.type === 'COMPANY'
      ? r.companyName || r.email
      : `${r.firstName || ''} ${r.lastName || ''}`.trim() || r.email;

  const filteredRecipients = useMemo(() => {
    const q = recipientQuery.trim().toLowerCase();
    if (!q) return savedRecipients;
    return savedRecipients.filter(
      r =>
        getRecipientDisplayName(r).toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q)
    );
  }, [savedRecipients, recipientQuery]);

  // Catalog items from MarketplaceContext + custom created
  const allCatalogItems = useMemo<LinkedCatalogItem[]>(() => {
    const fromProjects: LinkedCatalogItem[] = (projectsList || []).map(p => ({
      id: `proj-${p.id}`,
      title: p.title,
      kind: 'Project',
      defaultRate: p.project_amount?.amount_minor ? p.project_amount.amount_minor / 100 : undefined,
    }));
    const fromServices: LinkedCatalogItem[] = (servicesList || []).slice(0, 12).map(s => ({
      id: `svc-${s.id}`,
      title: s.title,
      kind: 'Service',
      defaultRate: s.price?.amount_minor ? s.price.amount_minor / 100 : undefined,
    }));
    return [...customCatalog, ...fromProjects, ...fromServices];
  }, [customCatalog, projectsList, servicesList]);

  const filteredCatalog = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    if (!q) return allCatalogItems;
    return allCatalogItems.filter(c => c.title.toLowerCase().includes(q));
  }, [allCatalogItems, catalogSearch]);

  const handleSaveItem = (addAnother: boolean) => {
    if (!draftItemName.trim()) {
      showToast('Item name required', 'Enter a name for this line item.', 'ERROR');
      return;
    }
    if (editingItemId) {
      setSavedItems(prev =>
        prev.map(it =>
          it.id === editingItemId
            ? { ...it, name: draftItemName.trim(), rate: parsedDraftRate, qty: draftItemQty }
            : it
        )
      );
      setEditingItemId(null);
    } else {
      const next: InvoiceLineItem = {
        id: `item-${Date.now()}`,
        name: draftItemName.trim(),
        rate: parsedDraftRate,
        qty: draftItemQty,
      };
      setSavedItems(prev => [...prev, next]);
    }
    if (addAnother) {
      setDraftItemName('');
      setDraftItemRateStr('');
      setDraftItemQty(1);
    } else {
      setDraftItemName('');
      setDraftItemRateStr('');
      setDraftItemQty(1);
    }
  };

  const handleClearDraftItem = () => {
    setDraftItemName('');
    setDraftItemRateStr('');
    setDraftItemQty(1);
    setEditingItemId(null);
  };

  const handleCreateRecipient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recEmail.trim()) {
      showToast('Email required', 'Please enter a recipient email address.', 'ERROR');
      return;
    }
    if (recType === 'INDIVIDUAL' && !recFirstName.trim()) {
      showToast('Name required', 'Please enter the recipient first name.', 'ERROR');
      return;
    }
    if (recType === 'COMPANY' && !recCompanyName.trim()) {
      showToast('Company required', 'Please enter the company name.', 'ERROR');
      return;
    }

    const created: InvoiceRecipient = {
      id: `rec-${Date.now()}`,
      type: recType,
      firstName: recType === 'INDIVIDUAL' ? recFirstName.trim() : undefined,
      lastName: recType === 'INDIVIDUAL' ? recLastName.trim() : undefined,
      companyName: recType === 'COMPANY' ? recCompanyName.trim() : undefined,
      email: recEmail.trim(),
      taxId: recTaxId.trim() || undefined,
      address: recAddress.trim() || undefined,
    };

    const nextList = [created, ...savedRecipients];
    setSavedRecipients(nextList);
    try {
      localStorage.setItem(STORAGE_RECIPIENTS_KEY, JSON.stringify(nextList));
    } catch {}
    setSelectedRecipient(created);
    setAddRecipientOpen(false);
    setRecFirstName('');
    setRecLastName('');
    setRecCompanyName('');
    setRecEmail('');
    setRecTaxId('');
    setRecAddress('');
    setRecTaxOpen(false);
    showToast('Recipient added', `${getRecipientDisplayName(created)} selected for this invoice.`, 'SUCCESS');
  };

  const handleAddCc = () => {
    const val = ccInput.trim();
    if (!val || !val.includes('@')) return;
    if (!ccRecipients.includes(val)) {
      setCcRecipients(prev => [...prev, val]);
    }
    setCcInput('');
  };

  const handleCreateCatalogItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatalogTitle.trim()) return;
    const rateNum = parseFloat(newCatalogRate);
    const created: LinkedCatalogItem = {
      id: `cat-${Date.now()}`,
      title: newCatalogTitle.trim(),
      kind: newCatalogKind,
      defaultRate: Number.isFinite(rateNum) && rateNum > 0 ? rateNum : undefined,
    };
    const next = [created, ...customCatalog];
    setCustomCatalog(next);
    try {
      localStorage.setItem(STORAGE_CUSTOM_CATALOG_KEY, JSON.stringify(next));
    } catch {}
    setSelectedCatalogItem(created);
    setCatalogSearch(created.title);
    setCreateCatalogModalOpen(false);
    setCatalogDropdownOpen(false);
    setNewCatalogTitle('');
    setNewCatalogRate('');
    if (created.defaultRate && !draftItemName.trim() && savedItems.length === 0) {
      setDraftItemName(created.title);
      setDraftItemRateStr(created.defaultRate.toFixed(2));
    }
  };

  const persistInvoice = (status: 'DRAFT' | 'FINALIZED') => {
    const payload = {
      id: `inv-${Date.now()}`,
      invoiceNumber,
      status,
      createdAt: new Date().toISOString(),
      issueDate: formatOrdinalDate(issueDate),
      dueDate: dueDateDisplay,
      recipient: selectedRecipient,
      ccRecipients,
      items: previewItems,
      subtotal,
      taxEnabled,
      taxLabel,
      taxRatePct,
      inclusiveTaxAmount,
      coverPlatformFee,
      coverProcessingFees,
      linkedCatalogItem: selectedCatalogItem,
      memo: memoText,
    };
    try {
      const existingRaw = localStorage.getItem(STORAGE_INVOICES_KEY);
      const existing = existingRaw ? JSON.parse(existingRaw) : [];
      localStorage.setItem(STORAGE_INVOICES_KEY, JSON.stringify([payload, ...existing].slice(0, 50)));
    } catch {}
    return payload;
  };

  const handleSaveDraft = () => {
    persistInvoice('DRAFT');
    showToast('Draft saved', `Invoice ${invoiceNumber} saved to your drafts.`, 'SUCCESS');
  };

  const handleFinalizeInvoice = () => {
    if (!selectedRecipient) {
      showToast('Select a recipient', 'Choose or add who you are invoicing before finalizing.', 'ERROR');
      return;
    }
    if (previewItems.length === 0 || subtotal <= 0) {
      showToast('Add a line item', 'Add at least one billable item with an amount above $0.00.', 'ERROR');
      return;
    }
    const saved = persistInvoice('FINALIZED');
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://refeir.com';
    setFinalizedLink(`${origin}/pay/${saved.invoiceNumber.toLowerCase()}-${saved.id.slice(-5)}`);
    showToast('Invoice finalized', `Invoice ${invoiceNumber} is ready to send.`, 'SUCCESS');
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCustomLogoUrl(reader.result);
        setProLogoNoticeOpen(false);
        showToast('Logo added', 'Your custom logo is now shown on the invoice.', 'SUCCESS');
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="rf-inv-shell">
      {/* Top Bar */}
      <header className="rf-inv-topbar">
        <div className="rf-inv-topbar-left">
          <button
            type="button"
            className="rf-inv-close-btn"
            onClick={() => onNavigate('/top-100')}
            aria-label="Close invoice creator"
            title="Close"
          >
            <X size={18} />
          </button>
          <span className="rf-inv-topbar-divider" aria-hidden="true" />
          <h1 className="rf-inv-topbar-title">Create invoice</h1>
        </div>

        {/* Mobile pane switcher */}
        <div className="rf-inv-mobile-switch" role="tablist" aria-label="Invoice view">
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
            Preview
          </button>
        </div>

        <div className="rf-inv-topbar-actions">
          <button type="button" className="rf-inv-btn-outline" onClick={handleSaveDraft}>
            Save draft
          </button>
          <button type="button" className="rf-inv-btn-dark" onClick={handleFinalizeInvoice}>
            Finalize invoice
          </button>
        </div>
      </header>

      {/* Main Split Workspace */}
      <div className="rf-inv-workspace">
        {/* LEFT PANE: FORM CONTROLS */}
        <section
          className={`rf-inv-left ${mobilePane === 'preview' ? 'rf-inv-hide-mobile' : ''}`}
          aria-label="Invoice details form"
        >
          <div className="rf-inv-left-inner">
            {/* Section 1: Details */}
            <div className="rf-inv-section">
              <h2 className="rf-inv-section-title">Details</h2>

              <label className="rf-inv-field-label" htmlFor="inv-recipient-search">
                Who are you invoicing?
              </label>

              {selectedRecipient ? (
                <div className="rf-inv-selected-recipient">
                  <div className="rf-inv-selected-rec-info">
                    <div className="rf-inv-selected-rec-avatar">
                      {selectedRecipient.type === 'COMPANY' ? <Building2 size={15} /> : <User size={15} />}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div className="rf-inv-selected-rec-name">
                        {getRecipientDisplayName(selectedRecipient)}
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
                <div className="rf-inv-dropdown-wrap" ref={recipientRef}>
                  <div className="rf-inv-input-box">
                    <input
                      id="inv-recipient-search"
                      type="text"
                      className="rf-bare-input rf-inv-text-input"
                      placeholder="Search by name or email"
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
                          <div style={{ fontWeight: 600, color: 'var(--rf-cream)' }}>
                            {getRecipientDisplayName(r)}
                          </div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--rf-slate-400)' }}>{r.email}</div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <button
                type="button"
                className="rf-inv-inline-action"
                onClick={() => setAddRecipientOpen(true)}
              >
                <Plus size={15} />
                <span>Add new recipient</span>
              </button>

              {!selectedRecipient ? (
                <p className="rf-inv-helper-text">
                  You can add CC recipients after selecting the primary recipient.
                </p>
              ) : (
                <div style={{ marginTop: '0.5rem' }}>
                  {ccRecipients.length > 0 && (
                    <div className="rf-inv-cc-chips">
                      {ccRecipients.map(email => (
                        <span key={email} className="rf-inv-cc-chip">
                          <span>CC: {email}</span>
                          <button
                            type="button"
                            onClick={() => setCcRecipients(prev => prev.filter(c => c !== email))}
                            aria-label={`Remove ${email}`}
                          >
                            <X size={12} />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}

                  {showCcEditor ? (
                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', alignItems: 'center' }}>
                      <div className="rf-inv-input-box" style={{ flex: 1 }}>
                        <input
                          type="email"
                          className="rf-bare-input rf-inv-text-input"
                          placeholder="cc@company.com"
                          value={ccInput}
                          onChange={e => setCcInput(e.target.value)}
                          onKeyDown={e => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddCc();
                            }
                          }}
                        />
                      </div>
                      <button type="button" className="rf-inv-btn-outline" onClick={handleAddCc}>
                        Add
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="rf-inv-inline-action"
                      onClick={() => setShowCcEditor(true)}
                    >
                      <Plus size={14} />
                      <span>Add CC recipient</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="rf-inv-divider" />

            {/* Section 2: Payment details */}
            <div className="rf-inv-section">
              <h2 className="rf-inv-section-title">Payment details</h2>

              {savedItems.length > 0 && (
                <div className="rf-inv-saved-items">
                  {savedItems.map(item => (
                    <div key={item.id} className="rf-inv-saved-item-row">
                      <div style={{ minWidth: 0 }}>
                        <div className="rf-inv-saved-item-name">{item.name}</div>
                        <div className="rf-inv-saved-item-meta">
                          {item.qty} × {formatUSD(item.rate)}
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
                        <span className="rf-inv-saved-item-total">{formatUSD(item.rate * item.qty)}</span>
                        <button
                          type="button"
                          className="rf-inv-icon-btn"
                          title="Edit item"
                          onClick={() => {
                            setEditingItemId(item.id);
                            setDraftItemName(item.name);
                            setDraftItemRateStr(item.rate.toFixed(2));
                            setDraftItemQty(item.qty);
                          }}
                        >
                          <Edit3 size={14} />
                        </button>
                        <button
                          type="button"
                          className="rf-inv-icon-btn"
                          title="Delete item"
                          onClick={() => setSavedItems(prev => prev.filter(x => x.id !== item.id))}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <label className="rf-inv-field-label" htmlFor="inv-item-name">
                Item
              </label>
              <div className="rf-inv-input-box" style={{ marginBottom: '0.9rem' }}>
                <input
                  id="inv-item-name"
                  type="text"
                  className="rf-bare-input rf-inv-text-input"
                  placeholder="Name"
                  value={draftItemName}
                  onChange={e => setDraftItemName(e.target.value)}
                />
              </div>

              <div className="rf-inv-rate-qty-grid">
                <div>
                  <label className="rf-inv-field-label" htmlFor="inv-item-rate">
                    Rate
                  </label>
                  <div className="rf-inv-input-box rf-inv-currency-box">
                    <span className="rf-inv-currency-prefix">$</span>
                    <input
                      id="inv-item-rate"
                      type="text"
                      inputMode="decimal"
                      className="rf-bare-input rf-inv-text-input"
                      placeholder="0.00"
                      value={draftItemRateStr}
                      onChange={e => setDraftItemRateStr(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label className="rf-inv-field-label">Qty</label>
                  <div className="rf-inv-qty-box">
                    <input
                      type="number"
                      min={1}
                      className="rf-bare-input rf-inv-qty-input"
                      value={draftItemQty}
                      onChange={e => setDraftItemQty(Math.max(1, parseInt(e.target.value || '1', 10) || 1))}
                      aria-label="Quantity"
                    />
                    <div className="rf-inv-qty-steppers">
                      <button
                        type="button"
                        className="rf-inv-qty-btn"
                        onClick={() => setDraftItemQty(q => Math.max(1, q - 1))}
                        aria-label="Decrease quantity"
                      >
                        <Minus size={14} />
                      </button>
                      <button
                        type="button"
                        className="rf-inv-qty-btn"
                        onClick={() => setDraftItemQty(q => q + 1)}
                        aria-label="Increase quantity"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rf-inv-item-footer">
                <div className="rf-inv-item-total-readout">
                  <span style={{ color: 'var(--rf-slate-400)', fontWeight: 500 }}>Total:</span>
                  <span style={{ fontWeight: 700, color: 'var(--rf-cream)', fontVariantNumeric: 'tabular-nums' }}>
                    {formatUSD(draftItemTotal)}
                  </span>
                </div>

                <div className="rf-inv-item-actions">
                  <button
                    type="button"
                    className="rf-inv-icon-btn"
                    onClick={handleClearDraftItem}
                    title="Clear item"
                    aria-label="Clear item"
                  >
                    <X size={15} />
                  </button>
                  <button
                    type="button"
                    className="rf-inv-btn-outline"
                    onClick={() => handleSaveItem(true)}
                  >
                    Save and add another
                  </button>
                  <button
                    type="button"
                    className="rf-inv-btn-dark"
                    onClick={() => handleSaveItem(false)}
                  >
                    Save
                  </button>
                </div>
              </div>

              <div className="rf-inv-divider" style={{ margin: '1rem 0' }} />

              <button
                type="button"
                className="rf-inv-inline-action"
                onClick={() => setTaxEnabled(v => !v)}
              >
                <Plus size={14} />
                <span>{taxEnabled ? 'Remove inclusive tax' : 'Add inclusive tax'}</span>
              </button>

              {taxEnabled && (
                <div className="rf-inv-tax-row">
                  <div>
                    <label className="rf-inv-field-label">Tax label</label>
                    <div className="rf-inv-input-box">
                      <input
                        type="text"
                        className="rf-bare-input rf-inv-text-input"
                        value={taxLabel}
                        onChange={e => setTaxLabel(e.target.value)}
                        placeholder="VAT"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="rf-inv-field-label">Rate (%)</label>
                    <div className="rf-inv-input-box">
                      <input
                        type="number"
                        min={0}
                        max={100}
                        step="0.1"
                        className="rf-bare-input rf-inv-text-input"
                        value={taxRatePct}
                        onChange={e => setTaxRatePct(e.target.value)}
                        placeholder="7.5"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Section 3: Decide who pays the fee */}
            <div className="rf-inv-section">
              <h2 className="rf-inv-section-title" style={{ fontSize: '0.92rem' }}>
                Decide who pays the fee
              </h2>

              <div className="rf-inv-fee-card">
                <div className="rf-inv-fee-row">
                  <div className="rf-inv-fee-left">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={coverPlatformFee}
                      aria-label="I'll cover platform fee"
                      className={`rf-inv-switch ${coverPlatformFee ? 'is-on' : ''}`}
                      onClick={() => setCoverPlatformFee(v => !v)}
                    >
                      <span className="rf-inv-switch-thumb" />
                    </button>
                    <div>
                      <div className="rf-inv-fee-title">I&apos;ll cover platform fee</div>
                      <div className="rf-inv-fee-sub">
                        {subtotal > 0 ? `${formatUSD(platformFeeEstimate)} estimated` : 'To be calculated'}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="rf-inv-pro-pill"
                    onClick={() =>
                      showToast('Refeir Pro', 'Upgrade to Refeir Pro to waive platform invoice fees.', 'INFO')
                    }
                  >
                    <span className="rf-inv-pro-amount">{formatUSD(platformFeeEstimate)}</span>
                    <span>Waive with</span>
                    <span className="rf-inv-pro-badge">PRO</span>
                  </button>
                </div>

                <div className="rf-inv-fee-row">
                  <div className="rf-inv-fee-left">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={coverProcessingFees}
                      aria-label="I'll cover processing fees"
                      className={`rf-inv-switch ${coverProcessingFees ? 'is-on' : ''}`}
                      onClick={() => setCoverProcessingFees(v => !v)}
                    >
                      <span className="rf-inv-switch-thumb" />
                    </button>
                    <div>
                      <div className="rf-inv-fee-title">I&apos;ll cover processing fees</div>
                      <button
                        type="button"
                        className="rf-inv-fee-link"
                        onClick={() => setShowFeeBreakdown(v => !v)}
                      >
                        {showFeeBreakdown ? 'Hide breakdown' : 'See full breakdown'}
                      </button>
                    </div>
                  </div>
                </div>

                {showFeeBreakdown && (
                  <div className="rf-inv-fee-breakdown">
                    <div className="rf-inv-fee-bk-row">
                      <span>Platform fee (5%, min $5)</span>
                      <span>{formatUSD(subtotal > 0 ? platformFeeEstimate : 0)}</span>
                    </div>
                    <div className="rf-inv-fee-bk-row">
                      <span>Card / Payout processing (2.9% + $0.30)</span>
                      <span>{formatUSD(processingFeeEstimate)}</span>
                    </div>
                    <div className="rf-inv-fee-bk-row is-total">
                      <span>Estimated net payout</span>
                      <span>
                        {formatUSD(
                          Math.max(
                            0,
                            subtotal -
                              (coverPlatformFee ? platformFeeEstimate : 0) -
                              (coverProcessingFees ? processingFeeEstimate : 0)
                          )
                        )}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Section 4: Invoice due */}
            <div className="rf-inv-section">
              <h2 className="rf-inv-section-title" style={{ fontSize: '0.92rem' }}>
                Invoice due
              </h2>

              <div className="rf-inv-dropdown-wrap" ref={dueRef}>
                <button
                  type="button"
                  className="rf-inv-select-trigger"
                  onClick={() => setDueMenuOpen(v => !v)}
                  aria-expanded={dueMenuOpen}
                >
                  <span>{DUE_LABELS[dueOption]}</span>
                  {dueMenuOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>

                {dueMenuOpen && (
                  <div className="rf-inv-popover">
                    {(Object.keys(DUE_LABELS) as DueOption[]).map(opt => (
                      <button
                        key={opt}
                        type="button"
                        className={`rf-inv-popover-item rf-inv-due-opt ${dueOption === opt ? 'is-selected' : ''}`}
                        onClick={() => {
                          setDueOption(opt);
                          setDueMenuOpen(false);
                        }}
                      >
                        <span>{DUE_LABELS[opt]}</span>
                        {dueOption === opt && <Check size={15} />}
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

            {/* Section 5: Options */}
            <div className="rf-inv-section">
              <h2 className="rf-inv-section-title" style={{ fontSize: '0.92rem' }}>
                Options
              </h2>

              <div className="rf-inv-options-list">
                {/* Option 1: Link to existing project, product, or service */}
                <div>
                  <label className="rf-inv-checkbox-row">
                    <input
                      type="checkbox"
                      checked={linkProjectChecked}
                      onChange={e => {
                        setLinkProjectChecked(e.target.checked);
                        if (!e.target.checked) {
                          setSelectedCatalogItem(null);
                          setCatalogSearch('');
                        }
                      }}
                    />
                    <span className="rf-inv-checkbox-box">
                      {linkProjectChecked && <Check size={12} strokeWidth={3} />}
                    </span>
                    <span className="rf-inv-checkbox-label">Link to an existing project, product, or service</span>
                  </label>

                  {linkProjectChecked && (
                    <div className="rf-inv-dropdown-wrap" ref={catalogRef} style={{ marginTop: '0.65rem' }}>
                      <div className="rf-inv-input-box rf-inv-search-box">
                        <Search size={15} style={{ color: 'var(--rf-slate-400)', flexShrink: 0 }} />
                        <input
                          type="text"
                          className="rf-bare-input rf-inv-text-input"
                          placeholder="Find or add a project, product or service"
                          value={catalogSearch}
                          onFocus={() => setCatalogDropdownOpen(true)}
                          onChange={e => {
                            setCatalogSearch(e.target.value);
                            setCatalogDropdownOpen(true);
                          }}
                        />
                        <button
                          type="button"
                          className="rf-inv-icon-btn"
                          onClick={() => setCatalogDropdownOpen(v => !v)}
                          aria-label="Toggle catalog dropdown"
                        >
                          {catalogDropdownOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                        </button>
                      </div>
                      <div className="rf-inv-helper-text" style={{ marginTop: '0.35rem' }}>
                        Optional
                      </div>

                      {catalogDropdownOpen && (
                        <div className="rf-inv-popover">
                          <button
                            type="button"
                            className="rf-inv-popover-item rf-inv-popover-create"
                            onClick={() => {
                              setCreateCatalogModalOpen(true);
                              setCatalogDropdownOpen(false);
                            }}
                          >
                            <Plus size={15} />
                            <span>Create new product or service</span>
                          </button>

                          {filteredCatalog.length === 0 ? (
                            <div className="rf-inv-popover-empty">
                              No projects, products or services found
                            </div>
                          ) : (
                            filteredCatalog.map(item => (
                              <button
                                key={item.id}
                                type="button"
                                className="rf-inv-popover-item"
                                onClick={() => {
                                  setSelectedCatalogItem(item);
                                  setCatalogSearch(item.title);
                                  setCatalogDropdownOpen(false);
                                  if (item.defaultRate && !draftItemName.trim() && savedItems.length === 0) {
                                    setDraftItemName(item.title);
                                    setDraftItemRateStr(item.defaultRate.toFixed(2));
                                  }
                                }}
                              >
                                <div style={{ fontWeight: 600, color: 'var(--rf-cream)' }}>{item.title}</div>
                                <div style={{ fontSize: '0.75rem', color: 'var(--rf-slate-400)' }}>
                                  {item.kind}
                                  {item.defaultRate ? ` · ${formatUSD(item.defaultRate)}` : ''}
                                </div>
                              </button>
                            ))
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Option 2: Customize invoice number */}
                <label
                  className="rf-inv-checkbox-row"
                  onClick={e => {
                    e.preventDefault();
                    setNumberInput(invoiceNumber);
                    setNumberModalOpen(true);
                  }}
                >
                  <input type="checkbox" checked={customNumberChecked} readOnly />
                  <span className="rf-inv-checkbox-box">
                    {customNumberChecked && <Check size={12} strokeWidth={3} />}
                  </span>
                  <span className="rf-inv-checkbox-label">Customize invoice number</span>
                </label>

                {/* Option 3: Add invoice memo */}
                <label
                  className="rf-inv-checkbox-row"
                  onClick={e => {
                    e.preventDefault();
                    setMemoInput(memoText);
                    setMemoModalOpen(true);
                  }}
                >
                  <input type="checkbox" checked={memoChecked} readOnly />
                  <span className="rf-inv-checkbox-box">
                    {memoChecked && <Check size={12} strokeWidth={3} />}
                  </span>
                  <span className="rf-inv-checkbox-label">Add invoice memo</span>
                </label>
              </div>
            </div>
          </div>
        </section>

        {/* RIGHT PANE: LIVE PREVIEW */}
        <section
          className={`rf-inv-right ${mobilePane === 'edit' ? 'rf-inv-hide-mobile' : ''}`}
          aria-label="Live invoice preview"
        >
          <div className="rf-inv-right-inner">
            {/* Preview Top Controls */}
            <div className="rf-inv-preview-bar">
              <div className="rf-inv-preview-tabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={previewTab === 'pdf'}
                  className={`rf-inv-preview-tab ${previewTab === 'pdf' ? 'is-active' : ''}`}
                  onClick={() => setPreviewTab('pdf')}
                >
                  Invoice PDF
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={previewTab === 'checkout'}
                  className={`rf-inv-preview-tab ${previewTab === 'checkout' ? 'is-active' : ''}`}
                  onClick={() => setPreviewTab('checkout')}
                >
                  Checkout
                </button>
              </div>

              <button
                type="button"
                className="rf-inv-pro-logo-btn"
                onClick={() => setProLogoNoticeOpen(true)}
              >
                <span>{customLogoUrl ? 'Change logo' : 'Add your logo with'}</span>
                <span className="rf-inv-pro-badge">PRO</span>
              </button>
            </div>

            {previewTab === 'pdf' ? (
              <div className="rf-inv-paper">
                <div className="rf-inv-paper-header">
                  <div>
                    <h2 className="rf-inv-paper-title">Invoice</h2>
                    <div className="rf-inv-paper-meta">
                      <div className="rf-inv-paper-meta-row">
                        <span className="rf-inv-paper-meta-label">Invoice number</span>
                        <span className="rf-inv-paper-meta-val">{invoiceNumber}</span>
                      </div>
                      <div className="rf-inv-paper-meta-row">
                        <span className="rf-inv-paper-meta-label">Date of issue</span>
                        <span className="rf-inv-paper-meta-val">{formatOrdinalDate(issueDate)}</span>
                      </div>
                      <div className="rf-inv-paper-meta-row">
                        <span className="rf-inv-paper-meta-label">Date due</span>
                        <span className="rf-inv-paper-meta-val">{dueDateDisplay}</span>
                      </div>
                    </div>
                  </div>

                  {customLogoUrl && (
                    <img
                      src={customLogoUrl}
                      alt="Business logo"
                      style={{ maxHeight: '42px', maxWidth: '130px', objectFit: 'contain' }}
                    />
                  )}
                </div>

                {/* From / Bill To */}
                <div className="rf-inv-paper-parties">
                  <div>
                    <div className="rf-inv-paper-party-label">From</div>
                    <div className="rf-inv-paper-party-name">{senderName}</div>
                    <div className="rf-inv-paper-party-sub">{senderEmail}</div>
                  </div>

                  <div>
                    <div className="rf-inv-paper-party-label">Bill to</div>
                    {selectedRecipient ? (
                      <>
                        <div className="rf-inv-paper-party-name">
                          {getRecipientDisplayName(selectedRecipient)}
                        </div>
                        <div className="rf-inv-paper-party-sub">{selectedRecipient.email}</div>
                        {selectedRecipient.taxId && (
                          <div className="rf-inv-paper-party-sub">Tax ID: {selectedRecipient.taxId}</div>
                        )}
                        {selectedRecipient.address && (
                          <div className="rf-inv-paper-party-sub">{selectedRecipient.address}</div>
                        )}
                      </>
                    ) : (
                      <div className="rf-inv-skeleton-lines" aria-hidden="true">
                        <div className="rf-inv-skeleton-bar" style={{ width: '96px' }} />
                        <div className="rf-inv-skeleton-bar" style={{ width: '154px' }} />
                      </div>
                    )}
                  </div>
                </div>

                {/* Big Amount Due Callout */}
                <div className="rf-inv-paper-amount-callout">
                  {formatUSD(totalAmountDue)} USD {dueSummaryPhrase}
                </div>

                {/* Line Items Table */}
                <div className="rf-inv-paper-table">
                  <div className="rf-inv-paper-thead">
                    <span>Description</span>
                    <span className="is-right">Qty</span>
                    <span className="is-right">Unit price</span>
                    <span className="is-right">Amount</span>
                  </div>

                  {previewItems.length === 0 ? (
                    <div className="rf-inv-paper-tbody-empty" />
                  ) : (
                    previewItems.map(it => (
                      <div key={it.id} className="rf-inv-paper-trow">
                        <span style={{ fontWeight: 500, color: '#0F172A' }}>{it.name}</span>
                        <span className="is-right">{it.qty}</span>
                        <span className="is-right">{formatUSD(it.rate)}</span>
                        <span className="is-right">{formatUSD(it.rate * it.qty)}</span>
                      </div>
                    ))
                  )}
                </div>

                {/* Totals Block */}
                <div className="rf-inv-paper-totals-wrap">
                  <div className="rf-inv-paper-totals">
                    <div className="rf-inv-paper-total-row">
                      <span>Subtotal</span>
                      <span>{formatUSD(subtotal)}</span>
                    </div>
                    {taxEnabled && taxPct > 0 && (
                      <div className="rf-inv-paper-total-row">
                        <span>Inclusive {taxLabel || 'Tax'} ({taxRatePct}%)</span>
                        <span>{formatUSD(inclusiveTaxAmount)}</span>
                      </div>
                    )}
                    <div className="rf-inv-paper-total-row">
                      <span>Total</span>
                      <span>{formatUSD(totalAmountDue)}</span>
                    </div>
                    <div className="rf-inv-paper-total-row is-due">
                      <span>Amount due</span>
                      <span>{formatUSD(totalAmountDue)} USD</span>
                    </div>
                  </div>
                </div>

                {/* Paper Footer Memo */}
                <div className="rf-inv-paper-memo">
                  <div className="rf-inv-paper-memo-label">Memo</div>
                  <div className="rf-inv-paper-memo-text">
                    {memoText.trim() || 'This invoice is auto-generated by Refeir.'}
                  </div>
                </div>
              </div>
            ) : (
              /* CHECKOUT PREVIEW TAB */
              <div className="rf-inv-checkout-card">
                <div className="rf-inv-checkout-head">
                  <RefeirLogo variant="full" size="sm" isLight={false} />
                  <span className="rf-inv-checkout-badge">
                    <ShieldCheck size={13} />
                    <span>Refeir Escrow Protected</span>
                  </span>
                </div>

                <div className="rf-inv-checkout-summary">
                  <div style={{ fontSize: '0.82rem', color: '#64748B', fontWeight: 500 }}>
                    Invoice #{invoiceNumber} · From {senderName}
                  </div>
                  <div style={{ fontSize: '2rem', fontWeight: 800, color: '#0F172A', marginTop: '0.25rem', fontVariantNumeric: 'tabular-nums' }}>
                    {formatUSD(totalAmountDue)} <span style={{ fontSize: '0.95rem', fontWeight: 600, color: '#64748B' }}>USD</span>
                  </div>
                  <div style={{ fontSize: '0.82rem', color: '#475569', marginTop: '0.2rem' }}>
                    {selectedRecipient
                      ? `Billed to ${getRecipientDisplayName(selectedRecipient)} (${selectedRecipient.email})`
                      : 'Select a recipient to preview payer details'}
                  </div>
                </div>

                <div className="rf-inv-checkout-items">
                  {previewItems.length === 0 ? (
                    <div style={{ fontSize: '0.84rem', color: '#94A3B8', padding: '0.5rem 0' }}>
                      No line items added yet.
                    </div>
                  ) : (
                    previewItems.map(it => (
                      <div key={it.id} className="rf-inv-checkout-item-row">
                        <span>
                          {it.name} <span style={{ color: '#94A3B8' }}>× {it.qty}</span>
                        </span>
                        <span style={{ fontWeight: 600 }}>{formatUSD(it.rate * it.qty)}</span>
                      </div>
                    ))
                  )}
                </div>

                <div className="rf-inv-checkout-methods">
                  <div className="rf-inv-checkout-method is-active">
                    <CreditCard size={16} />
                    <span>Card / Apple Pay</span>
                  </div>
                  <div className="rf-inv-checkout-method">
                    <Building2 size={16} />
                    <span>Bank Transfer / ACH</span>
                  </div>
                </div>

                <button
                  type="button"
                  className="rf-inv-btn-dark"
                  style={{ width: '100%', justifyContent: 'center', padding: '0.75rem 1rem', fontSize: '0.9rem' }}
                  onClick={() =>
                    showToast('Checkout Preview', 'Recipients will use this page to pay your invoice.', 'INFO')
                  }
                >
                  Pay {formatUSD(totalAmountDue)} USD
                </button>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* ========================================================
          MODAL 1: ADD RECIPIENT
          ======================================================== */}
      {addRecipientOpen && (
        <div className="rf-inv-modal-backdrop" onClick={() => setAddRecipientOpen(false)}>
          <div className="rf-inv-modal" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="add-rec-title">
            <div className="rf-inv-modal-head">
              <div>
                <h3 id="add-rec-title" className="rf-inv-modal-title">Add recipient</h3>
                <p className="rf-inv-modal-sub">Your recipient will not be notified until you send the invoice.</p>
              </div>
              <button type="button" className="rf-inv-icon-btn" onClick={() => setAddRecipientOpen(false)} aria-label="Close">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateRecipient} className="rf-inv-modal-body">
              <div style={{ marginBottom: '1rem' }}>
                <label className="rf-inv-field-label">Recipient type</label>
                <div className="rf-inv-seg-control">
                  <button
                    type="button"
                    className={`rf-inv-seg-btn ${recType === 'INDIVIDUAL' ? 'is-active' : ''}`}
                    onClick={() => setRecType('INDIVIDUAL')}
                  >
                    Individual
                  </button>
                  <button
                    type="button"
                    className={`rf-inv-seg-btn ${recType === 'COMPANY' ? 'is-active' : ''}`}
                    onClick={() => setRecType('COMPANY')}
                  >
                    Company
                  </button>
                </div>
              </div>

              {recType === 'INDIVIDUAL' ? (
                <>
                  <div className="rf-inv-two-col">
                    <div>
                      <label className="rf-inv-field-label">First name</label>
                      <div className="rf-inv-input-box">
                        <input
                          type="text"
                          className="rf-bare-input rf-inv-text-input"
                          placeholder="First name"
                          value={recFirstName}
                          onChange={e => setRecFirstName(e.target.value)}
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <label className="rf-inv-field-label">Last name</label>
                      <div className="rf-inv-input-box">
                        <input
                          type="text"
                          className="rf-bare-input rf-inv-text-input"
                          placeholder="Last name"
                          value={recLastName}
                          onChange={e => setRecLastName(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>

                  <div style={{ marginTop: '0.85rem' }}>
                    <label className="rf-inv-field-label">Email address</label>
                    <div className="rf-inv-input-box">
                      <input
                        type="email"
                        className="rf-bare-input rf-inv-text-input"
                        placeholder="name@company.com"
                        value={recEmail}
                        onChange={e => setRecEmail(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className="rf-inv-field-label">Company name</label>
                    <div className="rf-inv-input-box">
                      <input
                        type="text"
                        className="rf-bare-input rf-inv-text-input"
                        placeholder="Acme Corp"
                        value={recCompanyName}
                        onChange={e => setRecCompanyName(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div style={{ marginTop: '0.85rem' }}>
                    <label className="rf-inv-field-label">Business email</label>
                    <div className="rf-inv-input-box">
                      <input
                        type="email"
                        className="rf-bare-input rf-inv-text-input"
                        placeholder="billing@company.com"
                        value={recEmail}
                        onChange={e => setRecEmail(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                </>
              )}

              <div className="rf-inv-tax-accordion">
                <button
                  type="button"
                  className="rf-inv-tax-acc-trigger"
                  onClick={() => setRecTaxOpen(v => !v)}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.84rem', color: 'var(--rf-cream)' }}>
                      Business and tax details <span style={{ color: 'var(--rf-slate-400)', fontWeight: 400 }}>(optional)</span>
                    </div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--rf-slate-400)', marginTop: '0.15rem' }}>
                      Details will appear on the final invoice PDF
                    </div>
                  </div>
                  {recTaxOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>

                {recTaxOpen && (
                  <div style={{ marginTop: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                    <div>
                      <label className="rf-inv-field-label">Tax ID / VAT Number</label>
                      <div className="rf-inv-input-box">
                        <input
                          type="text"
                          className="rf-bare-input rf-inv-text-input"
                          placeholder="e.g. TIN-12345678"
                          value={recTaxId}
                          onChange={e => setRecTaxId(e.target.value)}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="rf-inv-field-label">Billing address</label>
                      <div className="rf-inv-input-box">
                        <input
                          type="text"
                          className="rf-bare-input rf-inv-text-input"
                          placeholder="Street, City, Country"
                          value={recAddress}
                          onChange={e => setRecAddress(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="rf-inv-modal-foot">
                <button type="button" className="rf-inv-btn-outline" onClick={() => setAddRecipientOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="rf-inv-btn-dark">
                  Add recipient
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================
          MODAL 2: CUSTOMIZE INVOICE NUMBER
          ======================================================== */}
      {numberModalOpen && (
        <div className="rf-inv-modal-backdrop" onClick={() => setNumberModalOpen(false)}>
          <div className="rf-inv-modal rf-inv-modal-sm" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true">
            <div className="rf-inv-modal-head">
              <div>
                <h3 className="rf-inv-modal-title">Customize invoice number</h3>
                <p className="rf-inv-modal-sub">Enter a custom invoice number</p>
              </div>
              <button type="button" className="rf-inv-icon-btn" onClick={() => setNumberModalOpen(false)} aria-label="Close">
                <X size={18} />
              </button>
            </div>

            <div className="rf-inv-modal-body">
              <label className="rf-inv-field-label">Invoice number</label>
              <div className="rf-inv-input-box">
                <input
                  type="text"
                  className="rf-bare-input rf-inv-text-input"
                  value={numberInput}
                  onChange={e => setNumberInput(e.target.value)}
                />
              </div>

              <div className="rf-inv-modal-foot">
                <button type="button" className="rf-inv-btn-outline" onClick={() => setNumberModalOpen(false)}>
                  Cancel
                </button>
                <button
                  type="button"
                  className="rf-inv-btn-dark"
                  onClick={() => {
                    const clean = numberInput.trim() || '26-001';
                    setInvoiceNumber(clean);
                    setCustomNumberChecked(true);
                    setNumberModalOpen(false);
                  }}
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          MODAL 3: ADD INVOICE MEMO
          ======================================================== */}
      {memoModalOpen && (
        <div className="rf-inv-modal-backdrop" onClick={() => setMemoModalOpen(false)}>
          <div className="rf-inv-modal rf-inv-modal-sm" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true">
            <div className="rf-inv-modal-head">
              <h3 className="rf-inv-modal-title">Add invoice memo</h3>
              <button type="button" className="rf-inv-icon-btn" onClick={() => setMemoModalOpen(false)} aria-label="Close">
                <X size={18} />
              </button>
            </div>

            <div className="rf-inv-modal-body">
              <div className="rf-inv-textarea-box">
                <textarea
                  rows={4}
                  className="rf-bare-input rf-inv-textarea"
                  placeholder="Add payment terms, scope of work, and other notes"
                  value={memoInput}
                  onChange={e => setMemoInput(e.target.value)}
                />
              </div>

              <div className="rf-inv-modal-foot">
                <button type="button" className="rf-inv-btn-outline" onClick={() => setMemoModalOpen(false)}>
                  Cancel
                </button>
                <button
                  type="button"
                  className="rf-inv-btn-dark"
                  onClick={() => {
                    setMemoText(memoInput.trim());
                    setMemoChecked(Boolean(memoInput.trim()));
                    setMemoModalOpen(false);
                  }}
                >
                  Add memo
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          MODAL 4: CREATE NEW PRODUCT OR SERVICE
          ======================================================== */}
      {createCatalogModalOpen && (
        <div className="rf-inv-modal-backdrop" onClick={() => setCreateCatalogModalOpen(false)}>
          <div className="rf-inv-modal rf-inv-modal-sm" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true">
            <div className="rf-inv-modal-head">
              <div>
                <h3 className="rf-inv-modal-title">Create product or service</h3>
                <p className="rf-inv-modal-sub">Link a reusable offering to this invoice</p>
              </div>
              <button type="button" className="rf-inv-icon-btn" onClick={() => setCreateCatalogModalOpen(false)} aria-label="Close">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateCatalogItem} className="rf-inv-modal-body">
              <label className="rf-inv-field-label">Type</label>
              <div className="rf-inv-seg-control" style={{ marginBottom: '0.85rem' }}>
                {(['Service', 'Product', 'Project'] as const).map(k => (
                  <button
                    key={k}
                    type="button"
                    className={`rf-inv-seg-btn ${newCatalogKind === k ? 'is-active' : ''}`}
                    onClick={() => setNewCatalogKind(k)}
                  >
                    {k}
                  </button>
                ))}
              </div>

              <label className="rf-inv-field-label">Title</label>
              <div className="rf-inv-input-box" style={{ marginBottom: '0.85rem' }}>
                <input
                  type="text"
                  className="rf-bare-input rf-inv-text-input"
                  placeholder="e.g. Brand Identity & Design System"
                  value={newCatalogTitle}
                  onChange={e => setNewCatalogTitle(e.target.value)}
                  required
                />
              </div>

              <label className="rf-inv-field-label">Default rate (USD, optional)</label>
              <div className="rf-inv-input-box rf-inv-currency-box">
                <span className="rf-inv-currency-prefix">$</span>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  className="rf-bare-input rf-inv-text-input"
                  placeholder="0.00"
                  value={newCatalogRate}
                  onChange={e => setNewCatalogRate(e.target.value)}
                />
              </div>

              <div className="rf-inv-modal-foot">
                <button type="button" className="rf-inv-btn-outline" onClick={() => setCreateCatalogModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="rf-inv-btn-dark">
                  Create &amp; link
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================
          MODAL 5: ADD LOGO WITH PRO
          ======================================================== */}
      {proLogoNoticeOpen && (
        <div className="rf-inv-modal-backdrop" onClick={() => setProLogoNoticeOpen(false)}>
          <div className="rf-inv-modal rf-inv-modal-sm" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true">
            <div className="rf-inv-modal-head">
              <div>
                <h3 className="rf-inv-modal-title">Add your brand logo</h3>
                <p className="rf-inv-modal-sub">Upload a custom logo for your invoice PDF &amp; checkout page.</p>
              </div>
              <button type="button" className="rf-inv-icon-btn" onClick={() => setProLogoNoticeOpen(false)} aria-label="Close">
                <X size={18} />
              </button>
            </div>

            <div className="rf-inv-modal-body">
              <label className="rf-inv-upload-dropzone">
                <input type="file" accept="image/*" onChange={handleLogoUpload} style={{ display: 'none' }} />
                <FileText size={20} style={{ color: 'var(--rf-slate-400)' }} />
                <span style={{ fontWeight: 600, fontSize: '0.86rem' }}>Choose PNG, JPG, or SVG logo</span>
                <span style={{ fontSize: '0.76rem', color: 'var(--rf-slate-400)' }}>Refeir Pro preview enabled</span>
              </label>

              <div className="rf-inv-modal-foot">
                {customLogoUrl && (
                  <button
                    type="button"
                    className="rf-inv-btn-outline"
                    onClick={() => {
                      setCustomLogoUrl(null);
                      setProLogoNoticeOpen(false);
                    }}
                  >
                    Remove logo
                  </button>
                )}
                <button type="button" className="rf-inv-btn-dark" onClick={() => setProLogoNoticeOpen(false)}>
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          MODAL 6: FINALIZED INVOICE READY TO SEND
          ======================================================== */}
      {finalizedLink && (
        <div className="rf-inv-modal-backdrop" onClick={() => setFinalizedLink(null)}>
          <div className="rf-inv-modal rf-inv-modal-sm" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true">
            <div className="rf-inv-modal-head">
              <div>
                <h3 className="rf-inv-modal-title">Invoice {invoiceNumber} finalized</h3>
                <p className="rf-inv-modal-sub">
                  Ready for {selectedRecipient ? getRecipientDisplayName(selectedRecipient) : 'your client'} · {formatUSD(totalAmountDue)} USD
                </p>
              </div>
              <button type="button" className="rf-inv-icon-btn" onClick={() => setFinalizedLink(null)} aria-label="Close">
                <X size={18} />
              </button>
            </div>

            <div className="rf-inv-modal-body">
              <label className="rf-inv-field-label">Shareable checkout link</label>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <div className="rf-inv-input-box" style={{ flex: 1 }}>
                  <input type="text" readOnly className="rf-bare-input rf-inv-text-input" value={finalizedLink} />
                </div>
                <button
                  type="button"
                  className="rf-inv-btn-outline"
                  onClick={() => {
                    navigator.clipboard?.writeText(finalizedLink);
                    showToast('Link copied', 'Invoice payment link copied to clipboard.', 'SUCCESS');
                  }}
                >
                  <Copy size={14} />
                  <span>Copy</span>
                </button>
              </div>

              <div className="rf-inv-modal-foot" style={{ justifyContent: 'space-between', marginTop: '1.25rem' }}>
                <button type="button" className="rf-inv-btn-outline" onClick={() => window.print()}>
                  <Printer size={14} />
                  <span>Print / Save PDF</span>
                </button>
                <button
                  type="button"
                  className="rf-inv-btn-dark"
                  onClick={() => {
                    setFinalizedLink(null);
                    showToast(
                      'Invoice sent',
                      `Invoice ${invoiceNumber} emailed to ${selectedRecipient?.email || 'recipient'}.`,
                      'SUCCESS'
                    );
                    onNavigate('/top-100');
                  }}
                >
                  <Send size={14} />
                  <span>Send invoice</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
