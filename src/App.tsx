import { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { DEFAULT_STALL_SETTINGS, type StallSettings } from './types';
import { fetchStallSettings } from './lib/firebase';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ParentLandingView } from './components/ParentLandingView';
import { PublicReportView } from './components/PublicReportView';
import { SacredLotus3DStudio } from './components/SacredLotus3DStudio';
import { PosterStudioTab } from './components/staff/PosterStudioTab';
import { StaffConsole } from './components/staff/StaffConsole';

type RouteState =
  | { view: 'parent' }
  | { view: 'staff' }
  | { view: 'studio3d' }
  | { view: 'poster' }
  | { view: 'report'; reportId: string };

function parseHashRoute(hash: string): RouteState {
  const clean = hash.replace(/^#\/?/, '').trim();
  if (clean === 'staff' || clean.startsWith('staff/')) {
    return { view: 'staff' };
  }
  if (clean === 'studio3d' || clean.startsWith('studio3d/')) {
    return { view: 'studio3d' };
  }
  if (clean === 'poster' || clean.startsWith('poster/')) {
    return { view: 'poster' };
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
      {route.view === 'studio3d' ? (
        <SacredLotus3DStudio
          settings={settings}
          onExit={() => navigateTo('')}
        />
      ) : route.view === 'poster' ? (
        <div className="min-h-screen bg-[#F5EFE6] text-[#1A1A2E] print:bg-white">
          <header className="no-print sticky top-0 z-30 h-[52px] border-b border-[#7D5A3C]/15 bg-[#2F1758] text-[#F5EFE6]">
            <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
              <button
                type="button"
                onClick={() => navigateTo('')}
                className="inline-flex min-h-[38px] items-center gap-1.5 text-xs font-medium text-[#F5EFE6] hover:text-[#C9A84C] whitespace-nowrap"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Guru Kripa
              </button>
              <span className="font-display text-lg font-bold tracking-wide text-[#C9A84C]">
                Carnival Poster Studio
              </span>
              <button
                type="button"
                onClick={() => navigateTo('#staff')}
                className="inline-flex min-h-[36px] items-center rounded-lg border border-[#C9A84C]/50 px-3 text-xs font-medium text-[#C9A84C] hover:bg-[#C9A84C]/10 whitespace-nowrap"
              >
                Staff Console
              </button>
            </div>
          </header>
          <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 print:max-w-none print:p-0">
            <PosterStudioTab settings={settings} />
          </main>
        </div>
      ) : route.view === 'staff' ? (
        <StaffConsole
          settings={settings}
          onSettingsUpdated={setSettings}
          onBackToParentPage={() => navigateTo('')}
          onOpen3DStudio={() => navigateTo('#studio3d')}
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
          onOpen3DStudio={() => navigateTo('#studio3d')}
          onOpenPoster={() => navigateTo('#poster')}
        />
      )}
    </ErrorBoundary>
  );
}
