import React, { useState, useEffect } from 'react';
import { useAuth } from './context/AuthContext';
import { useMarketplace } from './context/MarketplaceContext';
import { Header } from './components/common/Header';
import { AppRailNav } from './components/common/AppRailNav';
import { Footer } from './components/common/Footer';
import { VisitorAttributionModal } from './components/common/VisitorAttributionModal';
import { ToastContainer } from './components/common/Toast';
import { ClientJobPostFlow } from './components/client/ClientJobPostFlow';

// Pages
import { HomePage } from './pages/HomePage';
import { MarketplacePage } from './pages/MarketplacePage';
import { RegionalPage } from './pages/RegionalPage';
import { CountriesPage } from './pages/CountriesPage';
import { ScoutProfilePage } from './pages/ScoutProfilePage';
import { JobBoardPage } from './pages/JobBoardPage';
import { TalentConnectPage } from './pages/TalentConnectPage';
import { ScoutDashboard } from './pages/ScoutDashboard';
import { TalentDashboard } from './pages/TalentDashboard';
import { ClientHomeView } from './components/client/ClientHomeView';
import { ProjectWorkspace } from './pages/ProjectWorkspace';
import { ReferralLandingPage } from './pages/ReferralLandingPage';
import { WalletPage } from './pages/WalletPage';
import { ProposalsPage } from './pages/ProposalsPage';
import { MyServicesPage } from './pages/MyServicesPage';
import { ClientHiringPage } from './pages/ClientHiringPage';
import { ClientTimesheetsPage } from './pages/ClientTimesheetsPage';
import { ClientWorkDiariesPage } from './pages/ClientWorkDiariesPage';
import { ClientTalentsPage } from './pages/ClientTalentsPage';
import { OrdersPage } from './pages/OrdersPage';
import { MessagesPage } from './pages/MessagesPage';
import { DisputesPage } from './pages/DisputesPage';
import { VerificationPage } from './pages/VerificationPage';
import { MyProfilePage } from './pages/MyProfilePage';
import { AccountSettingsPage } from './pages/AccountSettingsPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { AdminPortalPage } from './pages/AdminPortalPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { CrossBorderDemoTour } from './pages/CrossBorderDemoTour';
import { PricingPage } from './pages/PricingPage';
import { BusinessPage } from './pages/BusinessPage';
import { BusinessDiscoveryPage } from './pages/BusinessDiscoveryPage';
import { WhyRefeirPage } from './pages/WhyRefeirPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { TermsPage } from './pages/TermsPage';
import { TrustSafetyPage } from './pages/TrustSafetyPage';
import { PayProtectionPage } from './pages/PayProtectionPage';
import { ContactPage } from './pages/ContactPage';
import { AboutPage } from './pages/AboutPage';
import { BlogPage } from './pages/BlogPage';
import { HelpPage } from './pages/HelpPage';
import { TwoStepResetPage } from './pages/TwoStepResetPage';
import { TrustSafetyArticleView } from './components/help/TrustSafetyArticleView';
import { PartnershipsPage } from './pages/PartnershipsPage';
import { InvestorsPage } from './pages/InvestorsPage';
import { SuccessStoriesPage } from './pages/SuccessStoriesPage';
import { ScoutsPage } from './pages/ScoutsPage';
import { ScoutSourcingPage } from './pages/ScoutSourcingPage';
import { AiWizardsPage } from './pages/AiWizardsPage';
import { RefricaPage } from './pages/RefricaPage';
import { Top100Page } from './pages/Top100Page';
import { CreateInvoicePage } from './pages/CreateInvoicePage';
import { CreateProjectPage } from './pages/CreateProjectPage';
import { StandardAgreementPage } from './pages/StandardAgreementPage';
import { RefeirColabPage } from './pages/RefeirColabPage';
import { RefeirEventsPage } from './pages/RefeirEventsPage';
import { ReleaseNotesPage } from './pages/ReleaseNotesPage';
import { FreeToolsPage } from './pages/FreeToolsPage';
import { ReviewsPage } from './pages/ReviewsPage';
import { ImpactPage } from './pages/ImpactPage';
import { AgenciesPage } from './pages/AgenciesPage';
import { ProjectCatalogPage } from './pages/ProjectCatalogPage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { AgencyClientsPage } from './pages/AgencyClientsPage';
import { CommunityHubPage } from './pages/CommunityHubPage';
import { PioneersPage } from './pages/PioneersPage';
import { LinkTelemetryPage } from './pages/LinkTelemetryPage';
import { ConversionRatesPage } from './pages/ConversionRatesPage';
import { ActiveIntroductionsPage } from './pages/ActiveIntroductionsPage';
import { ScoutLinksPage } from './pages/ScoutLinksPage';
import { TalentFeedAnalyticsPage } from './pages/TalentFeedAnalyticsPage';
import { TalentStatsPage } from './pages/TalentStatsPage';
import { toInternalPath, toPrettyPath } from './utils/routes';
import { AccountHealthPage } from './pages/AccountHealthPage';
import { RefeirCreditsPage } from './pages/RefeirCreditsPage';
import { ClientReferralsPage } from './pages/ClientReferralsPage';
import { SubCategoryLandingPage } from './pages/SubCategoryLandingPage';
import { AuthGateWall } from './components/common/AuthGateWall';
import { RoleOnboardingGate } from './components/common/RoleOnboardingGate';

import { TalentProfile, Service, ScoutProfile } from './types';
import { SEED_TALENT } from './data/seedTalent';
import { SEED_SCOUTS } from './data/seedScouts';

const hasPendingPricingBrief = (): boolean => {
  try {
    return !!sessionStorage.getItem('refeir_pricing_brief');
  } catch {
    return false;
  }
};

export const App: React.FC = () => {
  const { talentList, servicesList, projectsList, createProjectFromService } = useMarketplace();
  const { currentUser, login, switchRole } = useAuth();

  const [currentPath, setCurrentPath] = useState<string>(
    () => toInternalPath(`${window.location.pathname || '/'}${window.location.search || ''}`)
  );
  const [railExpanded, setRailExpanded] = useState<boolean>(() => {
    try {
      return localStorage.getItem('refeir_rail_expanded') === '1';
    } catch {
      return false;
    }
  });

  const toggleRailExpanded = () => {
    setRailExpanded(prev => {
      const next = !prev;
      try {
        localStorage.setItem('refeir_rail_expanded', next ? '1' : '0');
      } catch {}
      return next;
    });
  };

  // Selected entities for deep view
  const [selectedTalent, setSelectedTalent] = useState<TalentProfile | null>(null);
  const [selectedScout, setSelectedScout] = useState<ScoutProfile | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

  // Sync with browser history
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(toInternalPath(`${window.location.pathname || '/'}${window.location.search || ''}`));
    };
    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  // Keep the address bar on clean, role-scoped URLs (/client/..., /talent/..., /account/...)
  // while the router keeps using its internal route keys.
  useEffect(() => {
    const internal = toInternalPath(currentPath);
    const pretty = toPrettyPath(internal, currentUser?.active_role);
    const actual = `${window.location.pathname}${window.location.search}`;
    if (pretty !== actual && !pretty.includes('#')) {
      window.history.replaceState(window.history.state, '', `${pretty}${window.location.hash}`);
    }
  });

  const navigate = (rawPath: string) => {
    const path = toInternalPath(rawPath);
    window.history.pushState({}, '', toPrettyPath(path, currentUser?.active_role));
    setCurrentPath(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Parse query params from path
  const getQueryParam = (path: string, key: string): string => {
    try {
      const url = new URL(path, 'http://x');
      return url.searchParams.get(key) || '';
    } catch {
      return '';
    }
  };

  // Base path without query string
  const basePath = currentPath.split('?')[0];

  const handleSelectTalent = (talent: TalentProfile) => {
    setSelectedTalent(talent);
    navigate(`/talent/${talent.id}`);
  };

  const handleSelectService = (service: Service) => {
    const t = talentList.find(item => item.id === service.talent_id);
    if (t) {
      setSelectedTalent(t);
      navigate(`/talent/${t.id}`);
    }
  };

  const handleHire = (talent: TalentProfile, service?: Service, referral?: any) => {
    if (!currentUser) {
      navigate(`/register?role=client&talentId=${talent.id}`);
      return;
    } else if (currentUser.active_role !== 'CLIENT') {
      switchRole('CLIENT');
    }
    const clientName = `${currentUser.first_name} ${currentUser.last_name}`;
    const proj = createProjectFromService(
      talent,
      service,
      referral,
      clientName
    );
    setSelectedProjectId(proj.id);
    navigate(`/projects/${proj.id}`);
  };

  // Router logic
  const renderCurrentPage = () => {
    // 1. Referral Link Landing Page (/r/:code)
    if (basePath.startsWith('/r/')) {
      const code = basePath.replace('/r/', '');
      return (
        <ReferralLandingPage
          referralCode={code}
          onNavigate={navigate}
          onHire={handleHire}
        />
      );
    }

    // 2. Regional Hub (/africa/:region)
    if (basePath.startsWith('/africa/')) {
      const regionSlug = basePath.replace('/africa/', '');
      return (
        <RegionalPage
          regionSlug={regionSlug}
          onNavigate={navigate}
          onSelectTalent={handleSelectTalent}
          onSelectService={handleSelectService}
        />
      );
    }

    // 3. Country Hub (/countries/:countryId)
    if (basePath.startsWith('/countries/')) {
      const countryId = basePath.replace('/countries/', '');
      return (
        <CountriesPage
          countryId={countryId}
          onNavigate={navigate}
          onSelectTalent={handleSelectTalent}
          onSelectService={handleSelectService}
        />
      );
    }
    if (basePath === '/countries') {
      return (
        <CountriesPage
          onNavigate={navigate}
          onSelectTalent={handleSelectTalent}
          onSelectService={handleSelectService}
        />
      );
    }

    // 3b. Sub-Category Journey Landing Page (/subcategories/:subId)
    if (basePath.startsWith('/subcategories/')) {
      const subId = basePath.replace('/subcategories/', '');
      return (
        <SubCategoryLandingPage
          subCategoryId={subId}
          onNavigate={navigate}
          onSelectTalent={handleSelectTalent}
        />
      );
    }

    // 3c. Project Catalog Detail Page (/project-catalog/:id)
    if (basePath.startsWith('/project-catalog/')) {
      const projectId = basePath.replace('/project-catalog/', '');
      return (
        <ProjectDetailPage
          projectId={projectId}
          onNavigate={navigate}
          onHire={handleHire}
        />
      );
    }

    // 4. Talent Profile (/talent/:id or /profile/:id)
    if ((basePath.startsWith('/talent/') && basePath !== '/talent/analytics' && basePath !== '/talent/stats') || (basePath.startsWith('/profile/') && basePath.length > 9)) {
      const talentId = basePath.startsWith('/talent/') 
        ? basePath.replace('/talent/', '') 
        : basePath.replace('/profile/', '');
      const talent = talentList.find(t => t.id === talentId) || SEED_TALENT.find(t => t.id === talentId) || selectedTalent || SEED_TALENT[0];
      if (!currentUser) {
        return (
          <AuthGateWall
            pageName={`Hire ${talent.full_name}`}
            roleRequired="Client"
            initialTab="SIGNUP"
            initialRole="CLIENT"
            talentToHire={talent}
            onNavigate={navigate}
            onSuccess={() => navigate(`/talent/${talent.id}`)}
          />
        );
      }
      return (
        <MyProfilePage
          talent={talent}
          onBack={() => navigate('/marketplace')}
          onNavigate={navigate}
          onHire={handleHire}
        />
      );
    }

    // 5. Scout Profile (/scout/:id)
    if (basePath.startsWith('/scout/')) {
      const scoutId = basePath.replace('/scout/', '');
      const scout = SEED_SCOUTS.find(s => s.id === scoutId) || selectedScout || SEED_SCOUTS[0];
      return (
        <ScoutProfilePage
          scout={scout}
          onBack={() => navigate('/marketplace')}
          onNavigate={navigate}
          onSelectTalent={handleSelectTalent}
        />
      );
    }

    // 6. Create Project (/projects/new) & Project Workspace (/projects/:id)
    if (basePath === '/contracts/standard-service-agreement') {
      return <StandardAgreementPage />;
    }
    if (basePath === '/projects/new' || basePath === '/create-project') {
      return <CreateProjectPage onNavigate={navigate} />;
    }
    if (basePath.startsWith('/projects/')) {
      if (!currentUser) {
        return <AuthGateWall pageName="Project" onNavigate={navigate} />;
      }
      const pId = basePath.replace('/projects/', '') || selectedProjectId || projectsList[0]?.id;
      return (
        <ProjectWorkspace
          projectId={pId}
          onBack={() => navigate('/dashboards')}
          onNavigate={navigate}
        />
      );
    }

    // 7. Core Route Switcher
    switch (basePath) {
      case '/marketplace':
        if (!currentUser) {
          return <AuthGateWall pageName="Talent Marketplace" onNavigate={navigate} />;
        }
        return (
          <MarketplacePage
            onNavigate={navigate}
            onSelectTalent={handleSelectTalent}
            onSelectService={handleSelectService}
            initialCategory={getQueryParam(currentPath, 'category')}
            initialType={getQueryParam(currentPath, 'type')}
          />
        );
      case '/dashboards':
        if (!currentUser) {
          return <AuthGateWall pageName="Client Dashboard" roleRequired="Client" onNavigate={navigate} />;
        }
        if (currentUser.active_role === 'CLIENT') {
          return <ClientHomeView onNavigate={navigate} />;
        }
        return <JobBoardPage onNavigate={navigate} currentPath={currentPath} />;
      case '/jobs':
      case '/job-board':
        if (!currentUser) {
          return <AuthGateWall pageName="Job Feeds" roleRequired="Talent" onNavigate={navigate} />;
        }
        if (currentUser.active_role === 'CLIENT') {
          if (window.location.pathname !== '/dashboards') {
            window.history.replaceState({}, '', '/dashboards');
          }
          return <ClientHomeView onNavigate={navigate} />;
        }
        return <JobBoardPage onNavigate={navigate} currentPath={currentPath} />;
      case '/connect':
        if (!currentUser) {
          return <AuthGateWall pageName="Connect" roleRequired="Talent" onNavigate={navigate} />;
        }
        if (currentUser.active_role === 'CLIENT') {
          navigate('/dashboards');
          return null;
        }
        return <TalentConnectPage onNavigate={navigate} />;
      case '/dashboard':
        if (!currentUser) {
          return <AuthGateWall pageName="Dashboard" onNavigate={navigate} />;
        }
        if (currentUser.active_role === 'CLIENT') {
          if (!currentUser.client_onboarding_completed) {
            return <RoleOnboardingGate targetRole="CLIENT" onNavigate={navigate} />;
          }
          if (window.location.pathname !== '/dashboards') {
            window.history.replaceState({}, '', '/dashboards');
          }
          return <ClientHomeView onNavigate={navigate} />;
        }
        if (currentUser.active_role === 'TALENT' || currentUser.active_role === 'AGENCY') {
          if (currentUser.active_role === 'TALENT' && !currentUser.talent_onboarding_completed) {
            return <RoleOnboardingGate targetRole="TALENT" onNavigate={navigate} />;
          }
          return (
            <TalentDashboard
              onNavigate={navigate}
              onOpenProject={id => {
                setSelectedProjectId(id);
                navigate(`/projects/${id}`);
              }}
            />
          );
        }
        if (currentUser.active_role === 'ADMIN') {
          return <AdminPortalPage onNavigate={navigate} />;
        }
        if (!currentUser.scout_onboarding_completed) {
          return <RoleOnboardingGate targetRole="SCOUT" onNavigate={navigate} />;
        }
        return <ScoutDashboard onNavigate={navigate} />;
      case '/dashboard/scout':
        if (!currentUser) {
          return <AuthGateWall pageName="Scout Dashboard" roleRequired="Scout" onNavigate={navigate} />;
        }
        if (!currentUser.scout_onboarding_completed) {
          return <RoleOnboardingGate targetRole="SCOUT" onNavigate={navigate} />;
        }
        return <ScoutDashboard onNavigate={navigate} />;
      case '/telemetry':
      case '/scout/telemetry':
        if (!currentUser) {
          return <AuthGateWall pageName="Link Analytics" roleRequired="Scout" onNavigate={navigate} />;
        }
        return <LinkTelemetryPage onNavigate={navigate} />;
      case '/conversions':
      case '/conversion-rates':
      case '/scout/conversions':
        if (!currentUser) {
          return <AuthGateWall pageName="Conversions" roleRequired="Scout" onNavigate={navigate} />;
        }
        return <ConversionRatesPage onNavigate={navigate} />;
      case '/introductions':
      case '/scout/introductions':
        if (!currentUser) {
          return <AuthGateWall pageName="Introductions" roleRequired="Scout" onNavigate={navigate} />;
        }
        return <ActiveIntroductionsPage onNavigate={navigate} />;
      case '/client-referrals':
      case '/referrals':
        if (!currentUser) {
          return <AuthGateWall pageName="Partners" roleRequired="Client" onNavigate={navigate} />;
        }
        return (currentUser.active_role || '').toUpperCase() === 'CLIENT' ? (
          <ClientReferralsPage onNavigate={navigate} />
        ) : (
          <ScoutLinksPage onNavigate={navigate} />
        );
      case '/scout-links':
      case '/scout/links':
      case '/qr':
        if (!currentUser) {
          return <AuthGateWall pageName="Referral Links" roleRequired="Scout" onNavigate={navigate} />;
        }
        if ((currentUser.active_role || '').toUpperCase() === 'CLIENT') {
          return <ClientReferralsPage onNavigate={navigate} />;
        }
        return <ScoutLinksPage onNavigate={navigate} />;
      case '/dashboard/talent':
        if (!currentUser) {
          return <AuthGateWall pageName="Talent Dashboard" roleRequired="Talent" onNavigate={navigate} />;
        }
        if (!currentUser.talent_onboarding_completed) {
          return <RoleOnboardingGate targetRole="TALENT" onNavigate={navigate} />;
        }
        return (
          <TalentDashboard
            onNavigate={navigate}
            onOpenProject={id => {
              setSelectedProjectId(id);
              navigate(`/projects/${id}`);
            }}
          />
        );
      case '/feed-analytics':
      case '/talent/analytics':
        if (!currentUser) {
          return <AuthGateWall pageName="Talent Feed Analytics" roleRequired="Talent" onNavigate={navigate} />;
        }
        return <TalentFeedAnalyticsPage onNavigate={navigate} />;
      case '/stats':
      case '/talent/stats':
        if (!currentUser) {
          return <AuthGateWall pageName="My Stats" roleRequired="Talent" onNavigate={navigate} />;
        }
        return <TalentStatsPage onNavigate={navigate} />;
      case '/post-job':
        if (!currentUser) {
          return <AuthGateWall pageName="Post a Job" roleRequired="Client" onNavigate={navigate} />;
        }
        return <ClientJobPostFlow onNavigate={navigate} />;
      case '/hiring':
        if (!currentUser) {
          return <AuthGateWall pageName="Hiring & Job Posts" roleRequired="Client" onNavigate={navigate} />;
        }
        return <ClientHiringPage onNavigate={navigate} />;
      case '/timesheets':
        if (!currentUser) {
          return <AuthGateWall pageName="Timesheets" roleRequired="Client" onNavigate={navigate} />;
        }
        return <ClientTimesheetsPage onNavigate={navigate} />;
      case '/work-diaries':
        if (!currentUser) {
          return <AuthGateWall pageName="Work Diaries" roleRequired="Client" onNavigate={navigate} />;
        }
        return <ClientWorkDiariesPage onNavigate={navigate} />;
      case '/talents':
        if (!currentUser) {
          return <AuthGateWall pageName="Talents" roleRequired="Client" onNavigate={navigate} />;
        }
        return <ClientTalentsPage onNavigate={navigate} />;
      case '/dashboard/client':
        if (!currentUser) {
          return <AuthGateWall pageName="Client Home" roleRequired="Client" onNavigate={navigate} />;
        }
        if (!currentUser.client_onboarding_completed) {
          return <ClientJobPostFlow onNavigate={navigate} />;
        }
        if (window.location.pathname !== '/dashboards') {
          window.history.replaceState({}, '', '/dashboards');
        }
        return <ClientHomeView onNavigate={navigate} />;
      case '/wallet':
        if (!currentUser) {
          return <AuthGateWall pageName="Wallet" onNavigate={navigate} />;
        }
        return <WalletPage onNavigate={navigate} currentPath={currentPath} />;
      case '/invoices/new':
      case '/create-invoice':
        return <CreateInvoicePage onNavigate={navigate} />;
      case '/proposals':
        if (!currentUser) {
          return <AuthGateWall pageName="Proposals and offers" onNavigate={navigate} />;
        }
        return <ProposalsPage onNavigate={navigate} />;
      case '/my-services':
        if (!currentUser) {
          return <AuthGateWall pageName="My services" onNavigate={navigate} />;
        }
        return <MyServicesPage onNavigate={navigate} />;
      case '/orders':
        if (!currentUser) {
          return <AuthGateWall pageName="Deals and orders" onNavigate={navigate} />;
        }
        return <OrdersPage onNavigate={navigate} currentPath={currentPath} />;
      case '/messages':
        if (!currentUser) {
          return <AuthGateWall pageName="Messages" onNavigate={navigate} />;
        }
        return <MessagesPage initialThreadId={getQueryParam(currentPath, 'thread') || undefined} onNavigate={navigate} />;
      case '/disputes':
        if (!currentUser) {
          return <AuthGateWall pageName="Disputes" onNavigate={navigate} />;
        }
        return <DisputesPage onNavigate={navigate} />;
      case '/account-health':
        if (!currentUser) {
          return <AuthGateWall pageName="Account health" onNavigate={navigate} />;
        }
        return <AccountHealthPage onNavigate={navigate} />;
      case '/refeir-credits':
      case '/credits':
        if (!currentUser) {
          return <AuthGateWall pageName="Refeir Credits" onNavigate={navigate} />;
        }
        return <RefeirCreditsPage onNavigate={navigate} />;
      case '/verification':
        if (!currentUser) {
          return <AuthGateWall pageName="Verification" onNavigate={navigate} />;
        }
        return <VerificationPage />;
      case '/profile':
      case '/account/profile':
        if (!currentUser) {
          return <AuthGateWall pageName="My Profile" onNavigate={navigate} />;
        }
        if (currentUser.active_role === 'CLIENT') {
          navigate('/settings');
          return null;
        }
        return <MyProfilePage onNavigate={navigate} />;
      case '/settings':
      case '/account-settings':
        if (!currentUser) {
          return <AuthGateWall pageName="Account Settings" onNavigate={navigate} />;
        }
        return <AccountSettingsPage onNavigate={navigate} currentPath={currentPath} />;
      case '/notifications':
        if (!currentUser) {
          return <AuthGateWall pageName="Notifications" onNavigate={navigate} />;
        }
        return <NotificationsPage onNavigate={navigate} />;
      case '/agency-clients':
        if (!currentUser) {
          return <AuthGateWall pageName="Clients" onNavigate={navigate} />;
        }
        return <AgencyClientsPage onNavigate={navigate} currentPath={currentPath} />;
      case '/register':
      case '/signup': {
        const roleParam = getQueryParam(currentPath, 'role').toUpperCase();
        const initialRole = (roleParam === 'CLIENT' || roleParam === 'TALENT' || roleParam === 'SCOUT')
          ? (roleParam as 'CLIENT' | 'TALENT' | 'SCOUT')
          : 'CLIENT';
        const rawRedirect = getQueryParam(currentPath, 'redirect');
        const safeRedirect = rawRedirect.startsWith('/') && !rawRedirect.startsWith('//') ? rawRedirect : '';
        const talentId = getQueryParam(currentPath, 'talentId');
        const targetTalent = talentId ? (talentList.find(t => t.id === talentId) || SEED_TALENT.find(t => t.id === talentId)) : null;

        if (currentUser && currentUser.active_role === 'CLIENT') {
          if (safeRedirect) {
            navigate(safeRedirect);
            return null;
          }
          if (targetTalent) {
            navigate(`/talent/${targetTalent.id}`);
            return null;
          }
          navigate('/dashboards');
          return null;
        }

        return (
          <AuthGateWall
            pageName={targetTalent ? `Hire ${targetTalent.full_name}` : "Client Registration"}
            roleRequired={initialRole === 'CLIENT' ? 'Client' : initialRole === 'TALENT' ? 'Talent' : 'Scout'}
            initialTab="SIGNUP"
            initialRole={initialRole}
            skipRoleStep={getQueryParam(currentPath, 'skipRole') === '1'}
            talentToHire={targetTalent}
            onNavigate={navigate}
            onSuccess={() => {
              if (safeRedirect) {
                navigate(safeRedirect);
              } else if (targetTalent) {
                navigate(`/talent/${targetTalent.id}`);
              } else if (initialRole === 'CLIENT' && hasPendingPricingBrief()) {
                navigate('/post-job');
              } else {
                navigate(initialRole === 'CLIENT' ? '/dashboards' : initialRole === 'TALENT' ? '/connect' : '/jobs');
              }
            }}
          />
        );
      }
      case '/login': {
        const rawLoginRedirect = getQueryParam(currentPath, 'redirect');
        const safeLoginRedirect = rawLoginRedirect.startsWith('/') && !rawLoginRedirect.startsWith('//') ? rawLoginRedirect : '';
        if (currentUser) {
          if (safeLoginRedirect) {
            navigate(safeLoginRedirect);
            return null;
          }
          if (currentUser.active_role === 'CLIENT') {
            if (window.location.pathname !== '/dashboards') {
              window.history.replaceState({}, '', '/dashboards');
            }
            return <ClientHomeView onNavigate={navigate} />;
          }
          if (currentUser.active_role === 'TALENT') {
            return <TalentConnectPage onNavigate={navigate} />;
          }
          return <JobBoardPage onNavigate={navigate} currentPath={currentPath} />;
        }
        return (
          <AuthGateWall
            pageName="Refeir Account"
            initialTab="LOGIN"
            onNavigate={navigate}
            onSuccess={() => navigate(safeLoginRedirect || '/')}
          />
        );
      }
      case '/admin-login':
        if (currentUser && currentUser.roles.includes('ADMIN')) {
          return <AdminPortalPage onNavigate={navigate} />;
        }
        return <AdminLoginPage onNavigate={navigate} />;
      case '/admin':
      case '/admin-portal':
        // Guard: only ADMIN role can access
        if (!currentUser || !currentUser.roles.includes('ADMIN')) {
          return <AdminLoginPage onNavigate={navigate} />;
        }
        if (currentUser.active_role !== 'ADMIN') {
          switchRole('ADMIN');
        }
        return <AdminPortalPage onNavigate={navigate} />;
      case '/pricing':
        if (currentUser) {
          if (window.location.pathname !== '/settings') {
            window.history.replaceState({}, '', '/settings?tab=membership');
          }
          return <AccountSettingsPage onNavigate={navigate} currentPath="/settings?tab=membership" />;
        }
        return <PricingPage onNavigate={navigate} />;
      case '/business/start':
      case '/enterprise/start':
        return <BusinessDiscoveryPage onNavigate={navigate} />;
      case '/business':
      case '/enterprise':
        return <BusinessPage onNavigate={navigate} />;
      case '/why-refeir':
        return <WhyRefeirPage onNavigate={navigate} />;
      case '/demo-tour':
        return <CrossBorderDemoTour onNavigate={navigate} />;

      // Legal & Trust
      case '/privacy':
        return <PrivacyPage onNavigate={navigate} />;
      case '/terms':
        return <TermsPage onNavigate={navigate} />;
      case '/trust':
        return <TrustSafetyPage onNavigate={navigate} />;
      case '/protection':
        return <PayProtectionPage onNavigate={navigate} />;

      // Company
      case '/about':
        return <AboutPage onNavigate={navigate} />;
      case '/contact':
        return <ContactPage onNavigate={navigate} />;
      case '/investors':
        return <InvestorsPage onNavigate={navigate} />;
      case '/partnerships':
        return <PartnershipsPage onNavigate={navigate} />;

      // Resources
      case '/community':
      case '/community-hub':
        return <CommunityHubPage onNavigate={navigate} />;
      case '/blog':
        return <BlogPage onNavigate={navigate} />;
      case '/help':
        return <HelpPage onNavigate={navigate} />;
      case '/help/two-step-reset':
        return <TwoStepResetPage onNavigate={navigate} />;
      case '/help/trust-and-safety':
        return <TrustSafetyArticleView onNavigate={navigate} />;
      case '/success-stories':
        return <SuccessStoriesPage onNavigate={navigate} />;
      case '/reviews':
        return <ReviewsPage onNavigate={navigate} />;
      case '/affiliates':
      case '/scouts':
      case '/refer-and-earn':
      case '/become-a-scout':
        return <ScoutsPage onNavigate={navigate} />;
      case '/scout-sourcing':
      case '/scouting':
      case '/how-scouting-works':
        return <ScoutSourcingPage onNavigate={navigate} />;
      case '/top-100': {
        if (!currentUser) {
          return <AuthGateWall pageName="Refeir Top 100" onNavigate={navigate} />;
        }
        const canAccessTop100 =
          currentUser.active_role === 'TALENT' ||
          currentUser.active_role === 'AGENCY' ||
          currentUser.active_role === 'SCOUT';
        if (!canAccessTop100) {
          return currentUser.active_role === 'CLIENT' || currentUser.active_role === 'BUSINESS' ? (
            <ClientHomeView onNavigate={navigate} />
          ) : (
            <JobBoardPage onNavigate={navigate} />
          );
        }
        return (
          <Top100Page
            onNavigate={navigate}
            onSelectTalent={handleSelectTalent}
            onSelectScout={scout => {
              setSelectedScout(scout);
              navigate(`/scout/${scout.id}`);
            }}
          />
        );
      }
      case '/colab':
        if (!currentUser) {
          return <AuthGateWall pageName="Refeir Colab" onNavigate={navigate} />;
        }
        return <RefeirColabPage onNavigate={navigate} />;
      case '/events':
      case '/challenges':
        return <RefeirEventsPage onNavigate={navigate} />;
      case '/refrica':
        if (!currentUser) {
          return <AuthGateWall pageName="Refrica AI" onNavigate={navigate} />;
        }
        return <RefricaPage onNavigate={navigate} />;
      case '/ai-wizards':
      case '/ai-studios':
      case '/ai-innovation':
      case '/ai-creative':
      case '/ai-agents':
      case '/ai-3d': {
        const pillarParam = getQueryParam(currentPath, 'pillar');
        const initialPillar =
          pillarParam === 'agents' || basePath === '/ai-agents'
            ? 'agents'
            : pillarParam === 'visuals' || basePath === '/ai-3d'
            ? 'visuals'
            : 'creative';
        return <AiWizardsPage onNavigate={navigate} initialPillar={initialPillar} />;
      }
      case '/release-notes':
        return <ReleaseNotesPage onNavigate={navigate} />;
      case '/tools':
        return <FreeToolsPage onNavigate={navigate} />;
      case '/catalog':
      case '/project-catalog':
        return (
          <ProjectCatalogPage
            onNavigate={navigate}
            onSelectService={handleSelectService}
            onSelectTalent={handleSelectTalent}
          />
        );
      case '/agencies':
      case '/hire-agency':
        return <AgenciesPage onNavigate={navigate} />;
      case '/impact':
        return <ImpactPage onNavigate={navigate} />;
      case '/pioneers':
      case '/refeir-pioneers':
      case '/join-pioneers':
        return <PioneersPage onNavigate={navigate} />;

      case '/':
      default:
        if (currentUser) {
          if (currentUser.active_role === 'CLIENT') {
            if (window.location.pathname === '/' || window.location.pathname === '/jobs') {
              window.history.replaceState({}, '', '/dashboards');
            }
            return <ClientHomeView onNavigate={navigate} />;
          }
          if (currentUser.active_role === 'TALENT') {
            return <TalentConnectPage onNavigate={navigate} />;
          }
          return <JobBoardPage onNavigate={navigate} currentPath={currentPath} />;
        }
        return (
          <HomePage
            onNavigate={navigate}
            onSelectTalent={handleSelectTalent}
            onSelectService={handleSelectService}
          />
        );
    }
  };

  const currentPageElement = renderCurrentPage();
  const isAuthGateRendered =
    React.isValidElement(currentPageElement) && currentPageElement.type === AuthGateWall;

  // Pages that render full-screen without consumer header/footer chrome
  const isTalentContactGate =
    !currentUser &&
    (basePath.startsWith('/talent/') ||
      (basePath.startsWith('/profile/') && basePath.length > 9) ||
      ((basePath === '/register' || basePath === '/signup') && Boolean(getQueryParam(currentPath, 'talentId'))));

  const isChromelessPage = 
    isAuthGateRendered ||
    isTalentContactGate ||
    basePath === '/login' ||
    basePath === '/signup' ||
    basePath === '/register' ||
    basePath === '/admin' || 
    basePath === '/admin-portal' || 
    basePath === '/admin-login' || 
    basePath === '/pioneers' || 
    basePath === '/refeir-pioneers' || 
    basePath === '/join-pioneers' ||
    basePath === '/business/start' ||
    basePath === '/enterprise/start' ||
    basePath === '/events' ||
    basePath === '/challenges' ||
    basePath === '/invoices/new' ||
    basePath === '/create-invoice' ||
    basePath === '/projects/new' ||
    basePath === '/create-project' ||
    basePath === '/contracts/standard-service-agreement';

  // Internal workspace, chat, dashboard, verification, and settings pages where a marketing footer is completely unnecessary
  const isFooterExcluded =
    isChromelessPage ||
    basePath === '/top-100' ||
    basePath === '/colab' ||
    basePath === '/refrica' ||
    basePath === '/messages' ||
    basePath === '/post-job' ||
    basePath.startsWith('/projects/') ||
    basePath.startsWith('/dashboard') ||
    basePath === '/wallet' ||
    basePath === '/verification' ||
    basePath === '/account-health' ||
    basePath === '/disputes' ||
    basePath === '/settings' ||
    basePath === '/account-settings' ||
    basePath === '/notifications' ||
    basePath === '/client-referrals' ||
    basePath === '/referrals' ||
    basePath === '/profile' ||
    basePath === '/account/profile' ||
    basePath === '/agency-clients' ||
    basePath.startsWith('/project-catalog/') ||
    basePath === '/demo-tour' ||
    basePath.startsWith('/r/');

  // Institutional & marketing landing pages that retain the full directory footer
  const isFullFooterPage =
    (!currentUser && basePath === '/') ||
    basePath === '/subcategories' ||
    basePath.startsWith('/subcategories/') ||
    basePath === '/why-refeir' ||
    basePath === '/about' ||
    basePath === '/blog' ||
    basePath === '/impact' ||
    basePath === '/partnerships' ||
    basePath === '/investors' ||
    basePath === '/affiliates' ||
    basePath === '/scouts' ||
    basePath === '/business' ||
    basePath === '/enterprise' ||
    basePath === '/help' ||
    basePath === '/help/two-step-reset' ||
    basePath === '/help/trust-and-safety';

  // Landing flow pages that showcase an ambient luminous hero gradient
  const isTransparentLandingPage =
    basePath === '/ai-wizards' ||
    basePath === '/ai-studios' ||
    basePath === '/ai-innovation' ||
    basePath === '/ai-creative' ||
    basePath === '/ai-agents' ||
    basePath === '/ai-3d' ||
    basePath === '/scout-sourcing' ||
    basePath === '/scouting' ||
    basePath === '/how-scouting-works' ||
    basePath === '/business' ||
    basePath === '/enterprise';

  // Any non-excluded functional/product page uses the minimal 1-line utility footer
  const isCompactFooter = !isFullFooterPage;

  // Help Center pages render their own HelpCenterHeader
  const isHelpCenterPage =
    basePath === '/help' ||
    basePath === '/help/two-step-reset' ||
    basePath === '/help/trust-and-safety';

  // Signed-in workspace & marketplace pages always use the vertical icon-rail navigation
  const useRailNav =
    Boolean(currentUser) &&
    !isChromelessPage &&
    !isFullFooterPage &&
    !isTransparentLandingPage &&
    !isHelpCenterPage;

  return (
    <div
      className={
        useRailNav
          ? `rf-shell rf-has-rail${railExpanded ? ' is-rail-expanded' : ''}`
          : 'rf-shell'
      }
    >
      {/* Global Navigation */}
      {!isChromelessPage && !isHelpCenterPage && (
        useRailNav ? (
          <AppRailNav
            currentPath={currentPath}
            onNavigate={navigate}
            railExpanded={railExpanded}
            onToggleRailExpanded={toggleRailExpanded}
          />
        ) : (
          <Header
            onNavigate={navigate}
            currentPath={currentPath}
            isTransparent={isTransparentLandingPage}
          />
        )
      )}

      {/* Main Content Area */}
      <main
        className="rf-shell-main"
        style={{
          flex: 1,
          paddingTop: useRailNav || isChromelessPage || isTransparentLandingPage || isHelpCenterPage
            ? undefined
            : 'var(--rf-header-height, 72px)',
          paddingBottom: 0,
          marginBottom: 0
        }}
      >
        {currentPageElement}
      </main>

      {/* Global Footer (full marketing directory or slim 1-line utility bar) */}
      {!isFooterExcluded && (
        <div className="rf-footer-wrap">
          <Footer onNavigate={navigate} compact={isCompactFooter} />
        </div>
      )}

      {/* Global Toast Notifications Container */}
      <ToastContainer />

      {/* New-Visitor Attribution Survey (mobile right sheet / desktop corner card) */}
      <VisitorAttributionModal isAuthenticated={Boolean(currentUser)} currentPath={currentPath} />
    </div>
  );
};
