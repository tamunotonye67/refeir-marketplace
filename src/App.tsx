import React, { useState, useEffect } from 'react';
import { useAuth } from './context/AuthContext';
import { useMarketplace } from './context/MarketplaceContext';
import { Header } from './components/common/Header';
import { AppRailNav } from './components/common/AppRailNav';
import { Footer } from './components/common/Footer';
import { ToastContainer } from './components/common/Toast';

// Pages
import { HomePage } from './pages/HomePage';
import { MarketplacePage } from './pages/MarketplacePage';
import { RegionalPage } from './pages/RegionalPage';
import { CountriesPage } from './pages/CountriesPage';
import { TalentProfilePage } from './pages/TalentProfilePage';
import { ScoutProfilePage } from './pages/ScoutProfilePage';
import { JobBoardPage } from './pages/JobBoardPage';
import { ScoutDashboard } from './pages/ScoutDashboard';
import { TalentDashboard } from './pages/TalentDashboard';
import { ClientDashboard } from './pages/ClientDashboard';
import { ProjectWorkspace } from './pages/ProjectWorkspace';
import { ReferralLandingPage } from './pages/ReferralLandingPage';
import { WalletPage } from './pages/WalletPage';
import { ProposalsPage } from './pages/ProposalsPage';
import { MyServicesPage } from './pages/MyServicesPage';
import { OrdersPage } from './pages/OrdersPage';
import { MessagesPage } from './pages/MessagesPage';
import { DisputesPage } from './pages/DisputesPage';
import { VerificationPage } from './pages/VerificationPage';
import { ProfileSettingsPage } from './pages/ProfileSettingsPage';
import { MyProfilePage } from './pages/MyProfilePage';
import { AccountSettingsPage } from './pages/AccountSettingsPage';
import { AdminPortalPage } from './pages/AdminPortalPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { CrossBorderDemoTour } from './pages/CrossBorderDemoTour';
import { PricingPage } from './pages/PricingPage';
import { BusinessPage } from './pages/BusinessPage';
import { WhyRefeirPage } from './pages/WhyRefeirPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { TermsPage } from './pages/TermsPage';
import { TrustSafetyPage } from './pages/TrustSafetyPage';
import { PayProtectionPage } from './pages/PayProtectionPage';
import { ContactPage } from './pages/ContactPage';
import { AboutPage } from './pages/AboutPage';
import { BlogPage } from './pages/BlogPage';
import { HelpPage } from './pages/HelpPage';
import { PartnershipsPage } from './pages/PartnershipsPage';
import { InvestorsPage } from './pages/InvestorsPage';
import { SuccessStoriesPage } from './pages/SuccessStoriesPage';
import { AffiliatePage } from './pages/AffiliatePage';
import { ScoutsPage } from './pages/ScoutsPage';
import { ScoutSourcingPage } from './pages/ScoutSourcingPage';
import { AiWizardsPage } from './pages/AiWizardsPage';
import { ReleaseNotesPage } from './pages/ReleaseNotesPage';
import { FreeToolsPage } from './pages/FreeToolsPage';
import { ReviewsPage } from './pages/ReviewsPage';
import { ImpactPage } from './pages/ImpactPage';
import { AgenciesPage } from './pages/AgenciesPage';
import { ProjectCatalogPage } from './pages/ProjectCatalogPage';
import { CommunityHubPage } from './pages/CommunityHubPage';
import { PioneersPage } from './pages/PioneersPage';
import { LinkTelemetryPage } from './pages/LinkTelemetryPage';
import { ConversionRatesPage } from './pages/ConversionRatesPage';
import { ActiveIntroductionsPage } from './pages/ActiveIntroductionsPage';
import { ScoutLinksPage } from './pages/ScoutLinksPage';
import { SubCategoryLandingPage } from './pages/SubCategoryLandingPage';
import { AuthGateWall } from './components/common/AuthGateWall';
import { RoleOnboardingGate } from './components/common/RoleOnboardingGate';
import { ProfileSwitchGate } from './components/common/ProfileSwitchGate';

import { TalentProfile, Service, ScoutProfile } from './types';
import { SEED_TALENT } from './data/seedTalent';
import { SEED_SCOUTS } from './data/seedScouts';

export const App: React.FC = () => {
  const { talentList, servicesList, projectsList, createProjectFromService } = useMarketplace();
  const { currentUser, login, switchRole } = useAuth();

  const [currentPath, setCurrentPath] = useState<string>(() => window.location.pathname || '/');

  // Selected entities for deep view
  const [selectedTalent, setSelectedTalent] = useState<TalentProfile | null>(null);
  const [selectedScout, setSelectedScout] = useState<ScoutProfile | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

  // Sync with browser history
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (path: string) => {
    window.history.pushState({}, '', path);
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

    // 4. Talent Profile (/talent/:id or /profile/:id)
    if (basePath.startsWith('/talent/') || (basePath.startsWith('/profile/') && basePath.length > 9)) {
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
        <TalentProfilePage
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

    // 6. Project Workspace (/projects/:id)
    if (basePath.startsWith('/projects/')) {
      if (!currentUser) {
        return (
          <>
            <div className="rf-auth-blurred-bg" aria-hidden="true">
              <MarketplacePage onNavigate={navigate} onSelectTalent={handleSelectTalent} onSelectService={handleSelectService} />
            </div>
            <AuthGateWall pageName="Project" onNavigate={navigate} />
          </>
        );
      }
      const pId = basePath.replace('/projects/', '') || selectedProjectId || projectsList[0]?.id;
      return (
        <ProjectWorkspace
          projectId={pId}
          onBack={() => navigate('/dashboard/client')}
          onNavigate={navigate}
        />
      );
    }

    // 7. Core Route Switcher
    switch (basePath) {
      case '/marketplace':
        return (
          <MarketplacePage
            onNavigate={navigate}
            onSelectTalent={handleSelectTalent}
            onSelectService={handleSelectService}
            initialCategory={getQueryParam(currentPath, 'category')}
            initialType={getQueryParam(currentPath, 'type')}
          />
        );
      case '/jobs':
      case '/job-board':
        if (!currentUser) {
          return (
            <>
              <div className="rf-auth-blurred-bg" aria-hidden="true">
                <JobBoardPage onNavigate={navigate} />
              </div>
              <AuthGateWall pageName="Open Jobs" roleRequired="Talent" onNavigate={navigate} />
            </>
          );
        }
        if (
          currentUser.active_role !== 'TALENT' &&
          currentUser.active_role !== 'AGENCY' &&
          currentUser.active_role !== 'SCOUT' &&
          currentUser.active_role !== 'ADMIN'
        ) {
          return (
            <ProfileSwitchGate
              targetRole="TALENT"
              currentRole={currentUser.active_role}
              onNavigate={navigate}
              onSwitch={() => switchRole('TALENT')}
            />
          );
        }
        return <JobBoardPage onNavigate={navigate} />;
      case '/dashboard':
        if (!currentUser) {
          return (
          <>
            <div className="rf-auth-blurred-bg" aria-hidden="true">
              <ClientDashboard onNavigate={navigate} onOpenProject={() => {}} />
            </div>
            <AuthGateWall pageName="Dashboard" onNavigate={navigate} />
          </>
        );
        }
        if (currentUser.active_role === 'CLIENT') {
          if (!currentUser.client_onboarding_completed) {
            return <RoleOnboardingGate targetRole="CLIENT" onNavigate={navigate} />;
          }
          return (
            <ClientDashboard
              onNavigate={navigate}
              onOpenProject={id => {
                setSelectedProjectId(id);
                navigate(`/projects/${id}`);
              }}
            />
          );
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
          return (
          <>
            <div className="rf-auth-blurred-bg" aria-hidden="true">
              <ScoutDashboard onNavigate={navigate} />
            </div>
            <AuthGateWall pageName="Scout Dashboard" roleRequired="Scout" onNavigate={navigate} />
          </>
        );
        }
        if (currentUser.active_role !== 'SCOUT' && currentUser.active_role !== 'ADMIN') {
          return (
            <ProfileSwitchGate
              targetRole="SCOUT"
              currentRole={currentUser.active_role}
              onNavigate={navigate}
              onSwitch={() => switchRole('SCOUT')}
            />
          );
        }
        if (!currentUser.scout_onboarding_completed) {
          return <RoleOnboardingGate targetRole="SCOUT" onNavigate={navigate} />;
        }
        return <ScoutDashboard onNavigate={navigate} />;
      case '/telemetry':
      case '/scout/telemetry':
        if (!currentUser) {
          return (
          <>
            <div className="rf-auth-blurred-bg" aria-hidden="true">
              <LinkTelemetryPage onNavigate={navigate} />
            </div>
            <AuthGateWall pageName="Link Analytics" roleRequired="Scout" onNavigate={navigate} />
          </>
        );
        }
        if (currentUser.active_role !== 'SCOUT' && currentUser.active_role !== 'ADMIN') {
          return (
            <ProfileSwitchGate
              targetRole="SCOUT"
              currentRole={currentUser.active_role}
              onNavigate={navigate}
              onSwitch={() => switchRole('SCOUT')}
            />
          );
        }
        return <LinkTelemetryPage onNavigate={navigate} />;
      case '/conversions':
      case '/conversion-rates':
      case '/scout/conversions':
        if (!currentUser) {
          return (
          <>
            <div className="rf-auth-blurred-bg" aria-hidden="true">
              <ConversionRatesPage onNavigate={navigate} />
            </div>
            <AuthGateWall pageName="Conversions" roleRequired="Scout" onNavigate={navigate} />
          </>
        );
        }
        if (currentUser.active_role !== 'SCOUT' && currentUser.active_role !== 'ADMIN') {
          return (
            <ProfileSwitchGate
              targetRole="SCOUT"
              currentRole={currentUser.active_role}
              onNavigate={navigate}
              onSwitch={() => switchRole('SCOUT')}
            />
          );
        }
        return <ConversionRatesPage onNavigate={navigate} />;
      case '/introductions':
      case '/scout/introductions':
        if (!currentUser) {
          return (
          <>
            <div className="rf-auth-blurred-bg" aria-hidden="true">
              <ActiveIntroductionsPage onNavigate={navigate} />
            </div>
            <AuthGateWall pageName="Introductions" roleRequired="Scout" onNavigate={navigate} />
          </>
        );
        }
        if (currentUser.active_role !== 'SCOUT' && currentUser.active_role !== 'ADMIN') {
          return (
            <ProfileSwitchGate
              targetRole="SCOUT"
              currentRole={currentUser.active_role}
              onNavigate={navigate}
              onSwitch={() => switchRole('SCOUT')}
            />
          );
        }
        return <ActiveIntroductionsPage onNavigate={navigate} />;
      case '/scout-links':
      case '/scout/links':
      case '/qr':
        if (!currentUser) {
          return (
          <>
            <div className="rf-auth-blurred-bg" aria-hidden="true">
              <ScoutLinksPage onNavigate={navigate} />
            </div>
            <AuthGateWall pageName="Referral Links" roleRequired="Scout" onNavigate={navigate} />
          </>
        );
        }
        if (currentUser.active_role !== 'SCOUT' && currentUser.active_role !== 'ADMIN') {
          return (
            <ProfileSwitchGate
              targetRole="SCOUT"
              currentRole={currentUser.active_role}
              onNavigate={navigate}
              onSwitch={() => switchRole('SCOUT')}
            />
          );
        }
        return <ScoutLinksPage onNavigate={navigate} />;
      case '/dashboard/talent':
        if (!currentUser) {
          return (
          <>
            <div className="rf-auth-blurred-bg" aria-hidden="true">
              <TalentDashboard onNavigate={navigate} onOpenProject={() => {}} />
            </div>
            <AuthGateWall pageName="Talent Dashboard" roleRequired="Talent" onNavigate={navigate} />
          </>
        );
        }
        if (
          currentUser.active_role !== 'TALENT' &&
          currentUser.active_role !== 'AGENCY' &&
          currentUser.active_role !== 'ADMIN'
        ) {
          return (
            <ProfileSwitchGate
              targetRole="TALENT"
              currentRole={currentUser.active_role}
              onNavigate={navigate}
              onSwitch={() => switchRole('TALENT')}
            />
          );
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
      case '/dashboard/client':
        if (!currentUser) {
          return (
          <>
            <div className="rf-auth-blurred-bg" aria-hidden="true">
              <ClientDashboard onNavigate={navigate} onOpenProject={() => {}} />
            </div>
            <AuthGateWall pageName="Client Dashboard" roleRequired="Client" onNavigate={navigate} />
          </>
        );
        }
        if (currentUser.active_role !== 'CLIENT' && currentUser.active_role !== 'ADMIN') {
          return (
            <ProfileSwitchGate
              targetRole="CLIENT"
              currentRole={currentUser.active_role}
              onNavigate={navigate}
              onSwitch={() => switchRole('CLIENT')}
            />
          );
        }
        if (!currentUser.client_onboarding_completed) {
          return <RoleOnboardingGate targetRole="CLIENT" onNavigate={navigate} />;
        }
        return (
          <ClientDashboard
            onNavigate={navigate}
            onOpenProject={id => {
              setSelectedProjectId(id);
              navigate(`/projects/${id}`);
            }}
          />
        );
      case '/wallet':
        if (!currentUser) {
          return (
          <>
            <div className="rf-auth-blurred-bg" aria-hidden="true">
              <WalletPage onNavigate={navigate} currentPath={currentPath} />
            </div>
            <AuthGateWall pageName="Wallet" onNavigate={navigate} />
          </>
        );
        }
        return <WalletPage onNavigate={navigate} currentPath={currentPath} />;
      case '/proposals':
        if (!currentUser) {
          return (
            <>
              <div className="rf-auth-blurred-bg" aria-hidden="true">
                <ProposalsPage onNavigate={navigate} />
              </div>
              <AuthGateWall pageName="Proposals and offers" onNavigate={navigate} />
            </>
          );
        }
        return <ProposalsPage onNavigate={navigate} />;
      case '/my-services':
        if (!currentUser) {
          return (
            <>
              <div className="rf-auth-blurred-bg" aria-hidden="true">
                <MyServicesPage onNavigate={navigate} />
              </div>
              <AuthGateWall pageName="My services" onNavigate={navigate} />
            </>
          );
        }
        return <MyServicesPage onNavigate={navigate} />;
      case '/orders':
        if (!currentUser) {
          return (
            <>
              <div className="rf-auth-blurred-bg" aria-hidden="true">
                <OrdersPage onNavigate={navigate} currentPath={currentPath} />
              </div>
              <AuthGateWall pageName="Deals and orders" onNavigate={navigate} />
            </>
          );
        }
        return <OrdersPage onNavigate={navigate} currentPath={currentPath} />;
      case '/messages':
        if (!currentUser) {
          return (
          <>
            <div className="rf-auth-blurred-bg" aria-hidden="true">
              <MessagesPage />
            </div>
            <AuthGateWall pageName="Messages" onNavigate={navigate} />
          </>
        );
        }
        return <MessagesPage initialThreadId={getQueryParam(currentPath, 'thread') || undefined} />;
      case '/disputes':
        if (!currentUser) {
          return (
          <>
            <div className="rf-auth-blurred-bg" aria-hidden="true">
              <DisputesPage onNavigate={navigate} />
            </div>
            <AuthGateWall pageName="Disputes" onNavigate={navigate} />
          </>
        );
        }
        return <DisputesPage onNavigate={navigate} />;
      case '/verification':
        if (!currentUser) {
          return (
          <>
            <div className="rf-auth-blurred-bg" aria-hidden="true">
              <VerificationPage />
            </div>
            <AuthGateWall pageName="Verification" onNavigate={navigate} />
          </>
        );
        }
        return <VerificationPage />;
      case '/profile':
      case '/account/profile':
        if (!currentUser) {
          return (
          <>
            <div className="rf-auth-blurred-bg" aria-hidden="true">
              <MyProfilePage onNavigate={navigate} />
            </div>
            <AuthGateWall pageName="My Profile" onNavigate={navigate} />
          </>
        );
        }
        return <MyProfilePage onNavigate={navigate} />;
      case '/settings':
      case '/account-settings':
        if (!currentUser) {
          return (
          <>
            <div className="rf-auth-blurred-bg" aria-hidden="true">
              <AccountSettingsPage onNavigate={navigate} />
            </div>
            <AuthGateWall pageName="Account Settings" onNavigate={navigate} />
          </>
        );
        }
        return <AccountSettingsPage onNavigate={navigate} />;
      case '/register':
      case '/signup': {
        const roleParam = getQueryParam(currentPath, 'role').toUpperCase();
        const initialRole = (roleParam === 'CLIENT' || roleParam === 'TALENT' || roleParam === 'SCOUT')
          ? (roleParam as 'CLIENT' | 'TALENT' | 'SCOUT')
          : 'CLIENT';
        const talentId = getQueryParam(currentPath, 'talentId');
        const targetTalent = talentId ? (talentList.find(t => t.id === talentId) || SEED_TALENT.find(t => t.id === talentId)) : null;

        if (currentUser && currentUser.active_role === 'CLIENT') {
          if (targetTalent) {
            navigate(`/talent/${targetTalent.id}`);
            return null;
          }
          navigate('/dashboard/client');
          return null;
        }

        return (
          <>
            {!targetTalent && (
              <div className="rf-auth-blurred-bg" aria-hidden="true">
                <HomePage onSelectTalent={handleSelectTalent} onSelectService={handleSelectService} onNavigate={navigate} />
              </div>
            )}
            <AuthGateWall
              pageName={targetTalent ? `Hire ${targetTalent.full_name}` : "Client Registration"}
              roleRequired={initialRole === 'CLIENT' ? 'Client' : initialRole === 'TALENT' ? 'Talent' : 'Scout'}
              initialTab="SIGNUP"
              initialRole={initialRole}
              talentToHire={targetTalent}
              onNavigate={navigate}
              onSuccess={() => {
                if (targetTalent) {
                  navigate(`/talent/${targetTalent.id}`);
                } else {
                  navigate('/dashboard/client');
                }
              }}
            />
          </>
        );
      }
      case '/login':
        return (
          <>
            <div className="rf-auth-blurred-bg" aria-hidden="true">
              <HomePage onSelectTalent={handleSelectTalent} onSelectService={handleSelectService} onNavigate={navigate} />
            </div>
            <AuthGateWall
              pageName="Refeir Account"
              initialTab="LOGIN"
              onNavigate={navigate}
            />
          </>
        );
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
        return <PricingPage onNavigate={navigate} />;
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
      case '/success-stories':
        return <SuccessStoriesPage onNavigate={navigate} />;
      case '/reviews':
        return <ReviewsPage onNavigate={navigate} />;
      case '/affiliates':
        return <AffiliatePage onNavigate={navigate} />;
      case '/scouts':
      case '/refer-and-earn':
      case '/become-a-scout':
        return <ScoutsPage onNavigate={navigate} />;
      case '/scout-sourcing':
      case '/scouting':
      case '/how-scouting-works':
        return <ScoutSourcingPage onNavigate={navigate} />;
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
        return (
          <HomePage
            onNavigate={navigate}
            onSelectTalent={handleSelectTalent}
            onSelectService={handleSelectService}
          />
        );
    }
  };

  // Pages that render full-screen without consumer header/footer chrome
  const isTalentContactGate =
    !currentUser &&
    (basePath.startsWith('/talent/') ||
      (basePath.startsWith('/profile/') && basePath.length > 9) ||
      ((basePath === '/register' || basePath === '/signup') && Boolean(getQueryParam(currentPath, 'talentId'))));

  const isChromelessPage = 
    isTalentContactGate ||
    currentPath === '/admin' || 
    currentPath === '/admin-portal' || 
    currentPath === '/admin-login' || 
    basePath === '/pioneers' || 
    basePath === '/refeir-pioneers' || 
    basePath === '/join-pioneers';

  // Internal workspace, chat, dashboard, verification, and settings pages where a marketing footer is completely unnecessary
  const isFooterExcluded =
    isChromelessPage ||
    basePath === '/messages' ||
    basePath.startsWith('/projects/') ||
    basePath.startsWith('/dashboard') ||
    basePath === '/wallet' ||
    basePath === '/verification' ||
    basePath === '/disputes' ||
    basePath === '/settings' ||
    basePath === '/account-settings' ||
    basePath === '/profile' ||
    basePath === '/account/profile' ||
    basePath === '/demo-tour' ||
    basePath.startsWith('/r/');

  // Institutional & marketing landing pages that retain the full directory footer
  const isFullFooterPage =
    basePath === '/' ||
    basePath === '/subcategories' ||
    basePath.startsWith('/subcategories/') ||
    basePath === '/why-refeir' ||
    basePath === '/about' ||
    basePath === '/blog' ||
    basePath === '/impact' ||
    basePath === '/partnerships' ||
    basePath === '/investors' ||
    basePath === '/affiliates' ||
    basePath === '/scouts';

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
    basePath === '/how-scouting-works';

  // Any non-excluded functional/product page uses the minimal 1-line utility footer
  const isCompactFooter = !isFullFooterPage;

  // Signed-in workspace & marketplace pages use the vertical icon-rail navigation
  const useRailNav =
    Boolean(currentUser) &&
    !isChromelessPage &&
    !isFullFooterPage &&
    !isTransparentLandingPage;

  return (
    <div className={useRailNav ? 'rf-shell rf-has-rail' : 'rf-shell'}>
      {/* Global Navigation */}
      {!isChromelessPage && (
        useRailNav ? (
          <AppRailNav currentPath={currentPath} onNavigate={navigate} />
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
          paddingTop: useRailNav || isChromelessPage || isTransparentLandingPage
            ? undefined
            : 'var(--rf-header-height, 72px)',
          paddingBottom: 0,
          marginBottom: 0
        }}
      >
        {renderCurrentPage()}
      </main>

      {/* Global Footer (full marketing directory or slim 1-line utility bar) */}
      {!isFooterExcluded && (
        <div className="rf-footer-wrap">
          <Footer onNavigate={navigate} compact={isCompactFooter} />
        </div>
      )}

      {/* Global Toast Notifications Container */}
      <ToastContainer />
    </div>
  );
};
