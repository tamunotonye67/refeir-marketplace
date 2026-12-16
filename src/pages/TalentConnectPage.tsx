import React from 'react';
import { ArrowRight, Briefcase, Compass, Layers } from 'lucide-react';
import '../styles/workspace-pages.css';

interface TalentConnectPageProps {
  onNavigate: (path: string) => void;
}

export const TalentConnectPage: React.FC<TalentConnectPageProps> = ({ onNavigate }) => {
  return (
    <div className="rf-ws">
      <div className="rf-ws-head">
        <div>
          <h1 className="rf-ws-title">Connect</h1>
          <p className="rf-ws-sub">
            Your talent Connect home. Job Feeds now live under Gigs in the sidebar.
          </p>
        </div>
        <button
          type="button"
          className="rf-ws-btn is-primary"
          onClick={() => onNavigate('/jobs')}
        >
          <span>Open Job Feeds</span>
          <ArrowRight size={15} />
        </button>
      </div>

      <section className="rf-ws-empty" aria-label="Connect workspace">
        <Compass size={34} color="var(--rf-leaf-green)" />
        <h2 className="rf-ws-empty-title">Connect workspace</h2>
        <p className="rf-ws-empty-sub">
          This space is ready for upcoming Connect features. In the meantime, jump straight into
          your Job Feeds, proposals, or services.
        </p>
        <div className="rf-ws-card-actions">
          <button
            type="button"
            className="rf-ws-btn is-primary"
            onClick={() => onNavigate('/jobs')}
          >
            <Briefcase size={15} />
            <span>Job Feeds</span>
          </button>
          <button
            type="button"
            className="rf-ws-btn"
            onClick={() => onNavigate('/proposals')}
          >
            <span>Proposals and offers</span>
          </button>
          <button
            type="button"
            className="rf-ws-btn"
            onClick={() => onNavigate('/my-services')}
          >
            <Layers size={15} />
            <span>My services</span>
          </button>
        </div>
      </section>
    </div>
  );
};
