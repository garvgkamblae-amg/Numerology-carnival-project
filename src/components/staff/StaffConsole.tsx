import React, { useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  ArrowLeft,
  Calendar,
  ExternalLink,
  FileImage,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Settings,
  ShieldAlert,
  Users,
} from 'lucide-react';
import type { Booking, Lead, StallSettings } from '../../types';
import {
  auth,
  checkIsAuthorizedStaff,
  signInStaffWithGoogle,
  signOutStaff,
  subscribeToBookings,
  subscribeToLeads,
  syncBookingToLead,
} from '../../lib/firebase';
import { LotusLogo } from '../LotusLogo';
import { SacredWheelMotif } from '../SacredWheelMotif';
import { NEUMEROLOGY_WORKSPACE_URL, QuickCheckTab } from './QuickCheckTab';
import { LeadsCrmTab } from './LeadsCrmTab';
import { BookingsTab } from './BookingsTab';
import { FollowUpQueueTab } from './FollowUpQueueTab';
import { PosterStudioTab } from './PosterStudioTab';
import { SettingsTab } from './SettingsTab';

type StaffTab = 'overview' | 'leads' | 'bookings' | 'followups' | 'poster' | 'settings';

interface StaffConsoleProps {
  settings: StallSettings;
  onSettingsUpdated: (next: StallSettings) => void;
  onBackToParentPage: () => void;
  onOpenVisitingCard: () => void;
}

export const StaffConsole: React.FC<StaffConsoleProps> = ({
  settings,
  onSettingsUpdated,
  onBackToParentPage,
  onOpenVisitingCard,
}) => {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState<StaffTab>('overview');
  const [leads, setLeads] = useState<Lead[]>([]);
  const [leadsLoaded, setLeadsLoaded] = useState(false);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [syncError, setSyncError] = useState('');
  const [prefillBookingLead, setPrefillBookingLead] = useState<Lead | null>(null);
  const syncedBookingIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        const allowed = await checkIsAuthorizedStaff(nextUser);
        setIsAuthorized(allowed);
      } else {
        setIsAuthorized(false);
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const uid = user?.uid;
  useEffect(() => {
    if (!authReady || !uid || !isAuthorized) {
      setLeads([]);
      setLeadsLoaded(false);
      setBookings([]);
      syncedBookingIdsRef.current.clear();
      return;
    }

    setSyncError('');
    const unsubLeads = subscribeToLeads(
      (items) => {
        setLeads(items);
        setLeadsLoaded(true);
      },
      () => setSyncError('Could not sync clients. Please verify staff permissions.')
    );
    const unsubBookings = subscribeToBookings(
      (items) => setBookings(items),
      () => setSyncError('Could not sync bookings. Please verify staff permissions.')
    );

    return () => {
      unsubLeads();
      unsubBookings();
    };
  }, [authReady, uid, isAuthorized]);

  useEffect(() => {
    if (!authReady || !uid || !isAuthorized || !leadsLoaded || bookings.length === 0) {
      return;
    }

    const unlinked = bookings.filter(
      (b) => !b.leadId && !syncedBookingIdsRef.current.has(b.id)
    );
    if (unlinked.length === 0) return;

    for (const booking of unlinked) {
      syncedBookingIdsRef.current.add(booking.id);
      void syncBookingToLead(booking, leads).catch((err) => {
        console.warn('Could not sync booking into client queue:', err);
      });
    }
  }, [authReady, uid, isAuthorized, leadsLoaded, bookings, leads]);

  const handleSignIn = async () => {
    setAuthLoading(true);
    setAuthError('');
    try {
      await signInStaffWithGoogle();
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? err.message
          : 'Sign-in was cancelled or blocked by popup settings.'
      );
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOutStaff();
  };

  const handleQuickBookLead = (lead: Lead) => {
    setPrefillBookingLead(lead);
    setActiveTab('bookings');
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#fafafa] flex flex-col items-center justify-center p-6 text-center">
        <LotusLogo size={48} logoDataUrl={settings.logoDataUrl} />
        <p className="mt-4 text-xs text-zinc-500">Checking practice workspace sign-in...</p>
      </div>
    );
  }

  // Minimal Neumerology-style Sign-In Gate with Drifting Sacred Wheel
  if (!user) {
    return (
      <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#fafafa] p-6">
        <SacredWheelMotif
          size={760}
          opacity={0.075}
          className="absolute left-1/2 top-1/2"
        />

        <div className="rise relative w-full max-w-sm space-y-6 text-center">
          <div className="flex flex-col items-center space-y-2">
            <LotusLogo size={56} logoDataUrl={settings.logoDataUrl} />
            <h1 className="font-display text-2xl sm:text-3xl font-light text-[#1b1a17]">
              GK Consultation &amp; Services
            </h1>
            <p className="text-sm text-zinc-500">
              By Guru Krupa — sign in to continue.
            </p>
          </div>

          {authError && (
            <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {authError}
            </p>
          )}

          <button
            type="button"
            disabled={authLoading}
            onClick={handleSignIn}
            className="btn-accent w-full min-h-[46px] rounded-full px-5 py-2.5 text-sm font-medium disabled:opacity-60"
          >
            {authLoading ? 'Signing in...' : 'Sign in with Google'}
          </button>

          <button
            type="button"
            onClick={onBackToParentPage}
            className="inline-flex min-h-[40px] items-center justify-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-[#1b1a17]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Return to Public Page
          </button>
        </div>
      </main>
    );
  }

  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-[#fafafa] flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-3xl border border-zinc-200 bg-white p-7 text-center space-y-4">
          <ShieldAlert className="mx-auto h-9 w-9 text-zinc-500" />
          <h1 className="font-display text-2xl font-normal text-[#1b1a17]">
            Practice Access Required
          </h1>
          <p className="text-sm text-zinc-600">
            Signed in as <strong className="text-[#1b1a17]">{user.email}</strong>. This workspace is restricted to authorized Guru Krupa staff only.
          </p>
          <div className="flex flex-col gap-2.5 pt-2">
            <button
              type="button"
              onClick={handleSignOut}
              className="btn-accent w-full min-h-[44px] rounded-full px-4 py-2 text-sm font-medium"
            >
              Switch Google Account
            </button>
            <button
              type="button"
              onClick={onBackToParentPage}
              className="w-full min-h-[44px] rounded-full border border-zinc-300 px-4 py-2 text-sm font-medium text-[#1b1a17]"
            >
              Return to Public Page
            </button>
          </div>
        </div>
      </div>
    );
  }

  const pendingFollowUps = leads.filter((l) => !l.followUpDay0SentAt).length;
  const pendingBookings = bookings.filter((b) => b.status === 'pending').length;

  const desktopNavItems: {
    id: StaffTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    count?: number;
  }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'leads', label: 'Clients', icon: Users, count: leads.length },
    { id: 'bookings', label: 'Bookings', icon: Calendar, count: pendingBookings || undefined },
    { id: 'followups', label: 'Follow-Ups', icon: MessageSquare, count: pendingFollowUps || undefined },
    { id: 'poster', label: 'Poster', icon: FileImage },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const mobileNavItems = desktopNavItems.filter((item) => item.id !== 'poster');

  return (
    <div className="min-h-screen bg-[#fafafa] text-[#1b1a17] pb-24 md:pb-12 print:pb-0 print:bg-white">
      {/* Clean Editorial Practice Header matching Neumerology */}
      <header className="no-print sticky top-0 z-30 h-14 border-b border-zinc-200/90 bg-[#fafafa]/95 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-2.5 min-w-0">
            <LotusLogo size={28} logoDataUrl={settings.logoDataUrl} />
            <span className="font-wordmark text-base sm:text-lg font-semibold tracking-tight text-[#1b1a17] truncate">
              GK Consultation &amp; Services
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-1">
            {desktopNavItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#463f90] text-white'
                      : 'text-zinc-600 hover:bg-zinc-100 hover:text-[#1b1a17]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                  {item.count !== undefined && item.count > 0 && (
                    <span className="tabular-nums opacity-75">({item.count})</span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('poster')}
              aria-label="Open Carnival Poster"
              className={`md:hidden inline-flex min-h-[34px] items-center gap-1 rounded-full px-2.5 text-xs font-medium whitespace-nowrap ${
                activeTab === 'poster'
                  ? 'bg-[#463f90] text-white'
                  : 'border border-zinc-300 text-zinc-700'
              }`}
            >
              <FileImage className="h-3.5 w-3.5" />
              <span>Poster</span>
            </button>

            <a
              href={NEUMEROLOGY_WORKSPACE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex min-h-[34px] items-center gap-1 rounded-full border border-[#463f90]/35 px-3 text-xs font-medium text-[#463f90] hover:bg-[#463f90]/5 whitespace-nowrap"
            >
              <span>Neumerology</span>
              <ExternalLink className="h-3 w-3" />
            </a>

            <button
              type="button"
              onClick={onBackToParentPage}
              className="inline-flex min-h-[34px] items-center rounded-full border border-zinc-300 px-3 text-xs font-medium text-zinc-700 hover:text-[#1b1a17] whitespace-nowrap"
            >
              Public
            </button>

            <button
              type="button"
              onClick={handleSignOut}
              aria-label="Sign out"
              title="Sign out"
              className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-500 hover:bg-zinc-100 hover:text-[#1b1a17]"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 print:max-w-none print:p-0">
        {syncError && (
          <div className="no-print mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
            {syncError}
          </div>
        )}

        {activeTab === 'overview' && (
          <QuickCheckTab
            leads={leads}
            bookings={bookings}
            settings={settings}
            onOpenClients={() => setActiveTab('leads')}
            onOpenBookings={() => setActiveTab('bookings')}
          />
        )}

        {activeTab === 'leads' && (
          <LeadsCrmTab
            leads={leads}
            bookings={bookings}
            settings={settings}
            onQuickBookLead={handleQuickBookLead}
          />
        )}

        {activeTab === 'bookings' && (
          <BookingsTab
            bookings={bookings}
            settings={settings}
            prefillLead={prefillBookingLead}
            onClearPrefill={() => setPrefillBookingLead(null)}
          />
        )}

        {activeTab === 'followups' && (
          <FollowUpQueueTab leads={leads} settings={settings} />
        )}

        {activeTab === 'poster' && (
          <PosterStudioTab
            settings={settings}
            onPreviewLiveCard={onOpenVisitingCard}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsTab settings={settings} onSettingsSaved={onSettingsUpdated} />
        )}
      </main>

      {/* Mobile Thumb-Zone Bottom Tab Bar */}
      <nav
        aria-label="Staff navigation"
        className="no-print md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-zinc-200 bg-[#fafafa]/95 backdrop-blur-md pb-safe"
      >
        <div className="grid grid-cols-5 h-16 items-center">
          {mobileNavItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center min-h-[48px] px-1 transition-colors ${
                  active ? 'text-[#463f90]' : 'text-zinc-500'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="mt-1 text-[10px] font-medium tracking-tight truncate max-w-full">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
