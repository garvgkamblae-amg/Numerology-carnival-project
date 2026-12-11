import { useEffect, useState } from 'react';
import { DEFAULT_STALL_SETTINGS, type StallSettings } from './types';
import { fetchStallSettings } from './lib/firebase';
import { DigitalVisitingCardPage } from './components/DigitalVisitingCard';
import { ErrorBoundary } from './components/ErrorBoundary';
import { StandaloneIntakePage } from './components/NeumerologyIntakeEmbed';
import { ParentLandingView } from './components/ParentLandingView';
import { PublicReportView } from './components/PublicReportView';
import { StaffConsole } from './components/staff/StaffConsole';

const PRIVATE_STAFF_ROUTE = 'gk-practice-1212';

type RouteState =
  | { view: 'parent' }
  | { view: 'staff' }
  | { view: 'card' }
  | { view: 'intake' }
  | { view: 'report'; reportId: string };

function parseHashRoute(hash: string): RouteState {
  const clean = hash.replace(/^#\/?/, '').trim();
  if (clean === PRIVATE_STAFF_ROUTE || clean.startsWith(`${PRIVATE_STAFF_ROUTE}/`)) {
    return { view: 'staff' };
  }
  if (clean === 'card' || clean.startsWith('card/')) {
    return { view: 'card' };
  }
  if (clean === 'intake' || clean.startsWith('intake')) {
    return { view: 'intake' };
  }
  if (clean.startsWith('report/')) {
    const id = decodeURIComponent(clean.slice('report/'.length)).split(/[?#]/)[0];
    if (id) return { view: 'report', reportId: id };
  }
  return { view: 'parent' };
}

export default function App() {
  const [route, setRoute] = useState<RouteState>(() =>
    parseHashRoute(typeof window !== 'undefined' ? window.location.hash : '')
  );
  const [settings, setSettings] = useState<StallSettings>(DEFAULT_STALL_SETTINGS);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute(window.location.hash));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    let active = true;
    fetchStallSettings().then((loaded) => {
      if (active) setSettings(loaded);
    });
    return () => {
      active = false;
    };
  }, []);

  const navigateTo = (hash: string) => {
    window.location.hash = hash;
    setRoute(parseHashRoute(hash));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <ErrorBoundary>
      {route.view === 'intake' ? (
        <StandaloneIntakePage
          settings={settings}
          onBackHome={() => navigateTo('')}
        />
      ) : route.view === 'card' ? (
        <DigitalVisitingCardPage
          settings={settings}
          onBackHome={() => navigateTo('')}
          onBookSession={() => {
            navigateTo('');
            setTimeout(() => {
              const el = document.getElementById('book');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }, 80);
          }}
        />
      ) : route.view === 'staff' ? (
        <StaffConsole
          settings={settings}
          onSettingsUpdated={setSettings}
          onBackToParentPage={() => navigateTo('')}
          onOpenVisitingCard={() => navigateTo('#card')}
        />
      ) : route.view === 'report' ? (
        <PublicReportView
          reportId={route.reportId}
          settings={settings}
          onBackHome={() => navigateTo('')}
        />
      ) : (
        <ParentLandingView
          settings={settings}
          onOpenVisitingCard={() => navigateTo('#card')}
        />
      )}
    </ErrorBoundary>
  );
}
