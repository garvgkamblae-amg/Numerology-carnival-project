import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  ArrowLeft,
  Box,
  Calendar,
  FileImage,
  LogOut,
  MessageSquare,
  Settings,
  ShieldAlert,
  Sparkles,
  Users,
} from 'lucide-react';
import type { Booking, KeepsakeReport, Lead, StallSettings } from '../../types';
import {
  auth,
  checkIsAuthorizedStaff,
  OWNER_EMAIL,
  signInStaffWithGoogle,
  signOutStaff,
  subscribeToBookings,
  subscribeToLeads,
} from '../../lib/firebase';
import { LotusLogo } from '../LotusLogo';
import { ReportDeliverySheet } from '../ReportDeliverySheet';
import { QuickCheckTab } from './QuickCheckTab';
import { LeadsCrmTab } from './LeadsCrmTab';
import { BookingsTab } from './BookingsTab';
import { FollowUpQueueTab } from './FollowUpQueueTab';
import { PosterStudioTab } from './PosterStudioTab';
import { SettingsTab } from './SettingsTab';

type StaffTab = 'quick' | 'leads' | 'bookings' | 'followups' | 'poster' | 'settings';

interface StaffConsoleProps {
  settings: StallSettings;
  onSettingsUpdated: (next: StallSettings) => void;
  onBackToParentPage: () => void;
  onOpen3DStudio: () => void;
}

export const StaffConsole: React.FC<StaffConsoleProps> = ({
  settings,
  onSettingsUpdated,
  onBackToParentPage,
  onOpen3DStudio,
}) => {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState<StaffTab>('quick');
  const [leads, setLeads] = useState<Lead[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [syncError, setSyncError] = useState('');

  const [deliveryState, setDeliveryState] = useState<{
    report: KeepsakeReport;
    parentName: string;
    whatsapp: string;
  } | null>(null);

  const [prefillBookingLead, setPrefillBookingLead] = useState<Lead | null>(null);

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
      setBookings([]);
      return;
    }

    setSyncError('');
    const unsubLeads = subscribeToLeads(
      (items) => setLeads(items),
      () => setSyncError('Could not sync leads. Please verify staff permissions.')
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

  // Loading auth state
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F5EFE6] flex flex-col items-center justify-center p-6 text-center">
        <LotusLogo size={54} logoDataUrl={settings.logoDataUrl} />
        <p className="mt-4 text-sm text-[#7D5A3C]">Checking staff sign-in...</p>
      </div>
    );
  }

  // Staff Sign-In Gate
  if (!user) {
    return (
      <div className="min-h-screen bg-[#F5EFE6] flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-3xl border border-[#C9A84C]/40 bg-[#FAF7F2] p-7 text-center space-y-5">
          <div className="flex flex-col items-center">
            <LotusLogo size={64} logoDataUrl={settings.logoDataUrl} />
            <h1 className="mt-4 font-display text-3xl font-bold text-[#2F1758]">
              Guru Kripa Stall Console
            </h1>
            <p className="mt-1.5 text-sm text-[#7D5A3C]">
              Sign in with your authorized Google account to manage leads, bookings, mini-report delivery, and follow-ups.
            </p>
          </div>

          {authError && (
            <p className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">
              {authError}
            </p>
          )}

          <button
            type="button"
            disabled={authLoading}
            onClick={handleSignIn}
            className="w-full min-h-[48px] rounded-xl bg-[#2F1758] px-5 py-3 text-sm font-medium text-[#F5EFE6] transition-opacity hover:opacity-95 disabled:opacity-50"
          >
            {authLoading ? 'Signing in...' : 'Sign in with Google'}
          </button>

          <button
            type="button"
            onClick={onBackToParentPage}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 text-xs font-medium text-[#7D5A3C] hover:text-[#2F1758]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Return to Parent QR Page
          </button>
        </div>
      </div>
    );
  }

  // Signed in but unauthorized account
  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-[#F5EFE6] flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-3xl border border-[#7D5A3C]/25 bg-[#FAF7F2] p-7 text-center space-y-4">
          <ShieldAlert className="mx-auto h-10 w-10 text-[#7D5A3C]" />
          <h1 className="font-display text-2xl font-bold text-[#2F1758]">
            Staff Access Required
          </h1>
          <p className="text-sm text-[#7D5A3C]">
            Signed in as <strong>{user.email}</strong>. Customer leads and bookings are restricted to authorized Guru Kripa staff ({OWNER_EMAIL}).
          </p>
          <div className="flex flex-col gap-2.5 pt-2">
            <button
              type="button"
              onClick={handleSignOut}
              className="w-full min-h-[46px] rounded-xl bg-[#2F1758] px-4 py-2.5 text-sm font-medium text-[#F5EFE6]"
            >
              Switch Google Account
            </button>
            <button
              type="button"
              onClick={onBackToParentPage}
              className="w-full min-h-[46px] rounded-xl border border-[#7D5A3C]/25 px-4 py-2.5 text-sm font-medium text-[#1A1A2E]"
            >
              View Parent QR Page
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
    { id: 'quick', label: 'Quick Check', icon: Sparkles },
    { id: 'leads', label: 'Leads', icon: Users, count: leads.length },
    { id: 'bookings', label: 'Bookings', icon: Calendar, count: pendingBookings || undefined },
    { id: 'followups', label: 'Follow-Ups', icon: MessageSquare, count: pendingFollowUps || undefined },
    { id: 'poster', label: 'Poster', icon: FileImage },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const mobileNavItems = desktopNavItems.filter((item) => item.id !== 'poster');

  return (
    <div className="min-h-screen bg-[#F5EFE6] text-[#1A1A2E] pb-24 md:pb-10 print:pb-0 print:bg-white">
      {/* Compact Sticky Top Bar (<= 52px) */}
      <header className="no-print sticky top-0 z-30 h-[52px] border-b border-[#7D5A3C]/15 bg-[#2F1758] text-[#F5EFE6]">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-2.5 min-w-0">
            <LotusLogo size={28} logoDataUrl={settings.logoDataUrl} showRings={false} />
            <span className="font-display text-xl font-bold tracking-wide truncate">
              Guru Kripa Stall
            </span>
          </div>

          {/* Desktop inline tab bar */}
          <nav className="hidden md:flex items-center gap-1">
            {desktopNavItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`inline-flex min-h-[38px] items-center gap-2 rounded-lg px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#F5EFE6] text-[#2F1758]'
                      : 'text-[#F5EFE6]/80 hover:text-[#F5EFE6] hover:bg-white/10'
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
              aria-label="Open Carnival Poster Studio"
              className={`md:hidden inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2.5 text-xs font-medium whitespace-nowrap ${
                activeTab === 'poster'
                  ? 'bg-[#F5EFE6] text-[#2F1758]'
                  : 'border border-white/20 text-[#F5EFE6]'
              }`}
            >
              <FileImage className="h-3.5 w-3.5" />
              <span>Poster</span>
            </button>
            <button
              type="button"
              onClick={onOpen3DStudio}
              aria-label="Open 3D Lotus and Vastu Compass"
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/20 px-2.5 text-xs font-medium text-[#F5EFE6] hover:bg-white/10 whitespace-nowrap"
            >
              <Box className="h-3.5 w-3.5 text-[#C9A84C]" />
              <span className="hidden sm:inline">3D Booth</span>
              <span className="sm:hidden">3D</span>
            </button>
            <button
              type="button"
              onClick={onBackToParentPage}
              className="inline-flex min-h-[36px] items-center rounded-lg border border-[#C9A84C]/50 px-2.5 sm:px-3 text-xs font-medium text-[#C9A84C] hover:bg-[#C9A84C]/10 whitespace-nowrap"
            >
              <span className="hidden sm:inline">Parent View</span>
              <span className="sm:hidden">QR</span>
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              aria-label="Sign out"
              title="Sign out"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-[#F5EFE6]/80 hover:bg-white/10"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 print:max-w-none print:p-0">
        {syncError && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
            {syncError}
          </div>
        )}

        {activeTab === 'quick' && (
          <QuickCheckTab
            settings={settings}
            onReportReady={(report, parentName, whatsapp) =>
              setDeliveryState({ report, parentName, whatsapp })
            }
          />
        )}

        {activeTab === 'leads' && (
          <LeadsCrmTab
            leads={leads}
            bookings={bookings}
            settings={settings}
            onOpenDelivery={(report, parentName, whatsapp) =>
              setDeliveryState({ report, parentName, whatsapp })
            }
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

        {activeTab === 'poster' && <PosterStudioTab settings={settings} />}

        {activeTab === 'settings' && (
          <SettingsTab settings={settings} onSettingsSaved={onSettingsUpdated} />
        )}
      </main>

      {/* Mobile Fixed Thumb-Zone Bottom Tab Bar */}
      <nav
        aria-label="Staff navigation"
        className="no-print md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-[#7D5A3C]/20 bg-[#FAF7F2]/95 backdrop-blur-md pb-safe"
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
                  active ? 'text-[#2F1758]' : 'text-[#7D5A3C]'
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

      {/* Multi-Channel Mini-Report Delivery Bottom Sheet */}
      {deliveryState && (
        <ReportDeliverySheet
          report={deliveryState.report}
          parentName={deliveryState.parentName}
          parentWhatsapp={deliveryState.whatsapp}
          settings={settings}
          onClose={() => setDeliveryState(null)}
        />
      )}
    </div>
  );
};
