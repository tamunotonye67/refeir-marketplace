import React from 'react';
import { Printer, X, FileText, ShieldCheck } from 'lucide-react';
import { RefeirLogo } from '../components/common/RefeirLogo';

export const StandardAgreementPage: React.FC = () => {
  const params = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '');
  const projectTitle = params.get('project')?.trim() || '[Project Name]';
  const rateLabel = params.get('rate')?.trim() || '[Agreed Rate]';
  const paymentModel = params.get('model') === 'ESCROW' ? 'Escrow Payments' : 'Invoice Billing';
  const todayLabel = new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="rf-agr-viewer">
      {/* PDF-Viewer-Style Toolbar (hidden when printing) */}
      <header className="rf-agr-toolbar">
        <div className="rf-agr-toolbar-left">
          <FileText size={16} style={{ color: '#94A3B8', flexShrink: 0 }} />
          <span className="rf-agr-filename">Refeir-Standard-Service-Agreement.pdf</span>
          <span className="rf-agr-pill">Optional Agreement</span>
        </div>

        <div className="rf-agr-toolbar-actions">
          <button
            type="button"
            className="rf-agr-btn-print"
            onClick={() => window.print()}
          >
            <Printer size={14} />
            <span>Print / Save PDF</span>
          </button>
          <button
            type="button"
            className="rf-agr-btn-close"
            onClick={() => window.close()}
            title="Close tab"
            aria-label="Close tab"
          >
            <X size={16} />
          </button>
        </div>
      </header>

      {/* Document Canvas */}
      <main className="rf-agr-canvas">
        <article className="rf-agr-paper">
          <div className="rf-agr-paper-top">
            <RefeirLogo variant="full" size="sm" isLight={false} />
            <div className="rf-agr-badge">
              <ShieldCheck size={13} />
              <span>Standard Service Agreement</span>
            </div>
          </div>

          <h1 className="rf-agr-title">
            Refeir Standard Independent Contractor Service Agreement
          </h1>
          <p className="rf-agr-subtitle">
            Effective Date: {todayLabel} · Reference: {projectTitle}
          </p>

          <p className="rf-agr-lead">
            This Standard Service Agreement (&ldquo;Agreement&rdquo;) is entered into between the Client and the Independent Contractor (&ldquo;Contractor&rdquo;) identified in the associated Refeir Project Proposal (&ldquo;Proposal&rdquo;) for <strong>{projectTitle}</strong>. By signing or accepting the Proposal on Refeir, both parties agree to the terms below.
          </p>

          <section className="rf-agr-section">
            <h2>1. Scope of Services &amp; Deliverables</h2>
            <p>
              Contractor agrees to perform the services and deliver the work product described in the Proposal (&ldquo;Services&rdquo;) in a professional and timely manner. Any material changes to scope, timeline, or deliverables must be mutually agreed in writing through Refeir.
            </p>
          </section>

          <section className="rf-agr-section">
            <h2>2. Compensation &amp; Payment Terms</h2>
            <p>
              Client agrees to pay Contractor at the agreed rate of <strong>{rateLabel}</strong> via <strong>{paymentModel}</strong> on Refeir. Invoices issued under this Agreement are payable according to the schedule and due terms specified in the Proposal. Late or disputed charges are subject to Refeir&apos;s payment protection and dispute resolution rules.
            </p>
          </section>

          <section className="rf-agr-section">
            <h2>3. Intellectual Property Assignment</h2>
            <p>
              Upon receipt of full payment for the applicable deliverables, Contractor hereby assigns to Client all right, title, and interest worldwide in and to the final deliverables created specifically for Client under this Agreement, excluding Contractor&apos;s pre-existing tools, libraries, or general know-how, for which Client receives a non-exclusive license to use as embedded in the deliverables.
            </p>
          </section>

          <section className="rf-agr-section">
            <h2>4. Confidentiality</h2>
            <p>
              Each party agrees to keep confidential all non-public business, technical, financial, and client information disclosed by the other party during the engagement and to use such information solely to perform or receive the Services.
            </p>
          </section>

          <section className="rf-agr-section">
            <h2>5. Independent Contractor Relationship</h2>
            <p>
              Contractor is an independent contractor and not an employee, partner, or agent of Client or Refeir Technologies Ltd. Contractor is solely responsible for their own taxes, insurance, and statutory obligations in their jurisdiction.
            </p>
          </section>

          <section className="rf-agr-section">
            <h2>6. Term &amp; Termination</h2>
            <p>
              This Agreement begins on the Start Date specified in the Proposal and continues until completion of the Services or termination by either party upon written notice. Upon termination, Client shall pay Contractor for all accepted deliverables and work performed up to the effective termination date.
            </p>
          </section>

          <section className="rf-agr-section">
            <h2>7. Dispute Resolution</h2>
            <p>
              In the event of a disagreement regarding deliverables or payments, both parties agree to first attempt good-faith resolution through Refeir&apos;s built-in dispute mediation process prior to pursuing external remedies.
            </p>
          </section>

          <div className="rf-agr-signatures">
            <div className="rf-agr-sig-box">
              <div className="rf-agr-sig-line" />
              <div className="rf-agr-sig-label">Client Signature &amp; Date</div>
            </div>
            <div className="rf-agr-sig-box">
              <div className="rf-agr-sig-line" />
              <div className="rf-agr-sig-label">Contractor Signature &amp; Date</div>
            </div>
          </div>

          <footer className="rf-agr-footer">
            Optional Standard Service Agreement · Powered by Refeir Technologies Ltd.
          </footer>
        </article>
      </main>
    </div>
  );
};
