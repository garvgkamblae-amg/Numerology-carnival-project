import { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { DEFAULT_STALL_SETTINGS, type StallSettings } from './types';
import { fetchStallSettings } from './lib/firebase';
import { DigitalVisitingCardPage } from './components/DigitalVisitingCard';
import { ErrorBoundary } from './components/ErrorBoundary';
import { StandaloneIntakePage } from './components/NeumerologyIntakeEmbed';
import { ParentLandingView } from './components/ParentLandingView';
import { PublicReportView } from './components/PublicReportView';
import { PosterStudioTab } from './components/staff/PosterStudioTab';
import { StaffConsole } from './components/staff/StaffConsole';

type RouteState =
  | { view: 'parent' }
  | { view: 'staff' }
  | { view: 'poster' }
  | { view: 'card' }
  | { view: 'intake' }
  | { view: 'report'; reportId: string };

function parseHashRoute(hash: string): RouteState {
  const clean = hash.replace(/^#\/?/, '').trim();
  if (clean === 'staff' || clean.startsWith('staff/') || clean === 'overview') {
    return { view: 'staff' };
  }
  if (clean === 'poster' || clean.startsWith('poster/')) {
    return { view: 'poster' };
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
      ) : route.view === 'poster' ? (
        <div className="min-h-screen bg-[#fafafa] text-[#1b1a17] print:bg-white">
          <header className="no-print sticky top-0 z-30 h-14 border-b border-zinc-200/90 bg-[#fafafa]/95 backdrop-blur-md">
            <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
              <button
                type="button"
                onClick={() => navigateTo('')}
                className="inline-flex min-h-[38px] items-center gap-1.5 text-xs font-medium text-zinc-600 hover:text-[#1b1a17] whitespace-nowrap"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Guru Kripa
              </button>
              <span className="font-display text-lg font-normal text-[#1b1a17]">
                Backdrop, Menu &amp; Print Studio
              </span>
              <button
                type="button"
                onClick={() => navigateTo('#staff')}
                className="inline-flex min-h-[36px] items-center rounded-full border border-zinc-300 px-3.5 text-xs font-medium text-[#1b1a17] hover:border-[#463f90] whitespace-nowrap"
              >
                Practice Workspace
              </button>
            </div>
          </header>
          <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 print:max-w-none print:p-0">
            <PosterStudioTab
              settings={settings}
              onPreviewLiveCard={() => navigateTo('#card')}
            />
          </main>
        </div>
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
          onOpenStaff={() => navigateTo('#staff')}
          onOpenPoster={() => navigateTo('#poster')}
          onOpenVisitingCard={() => navigateTo('#card')}
        />
      )}
    </ErrorBoundary>
  );
}
