import React, { useState } from 'react';
import { ArrowLeft, Check, Copy, ExternalLink, FileText } from 'lucide-react';
import { LotusLogo } from './LotusLogo';
import type { StallSettings } from '../types';

export const NEUMEROLOGY_WORKSPACE_URL = 'https://numerology-app-psi.vercel.app/overview';
export const NEUMEROLOGY_INTAKE_FORM_URL =
  'https://numerology-app-psi.vercel.app/intake-form?w=8114539e-65d2-4889-b6a0-4eddf354fffe';

interface NeumerologyIntakeEmbedProps {
  compactHeader?: boolean;
}

export const NeumerologyIntakeEmbed: React.FC<NeumerologyIntakeEmbedProps> = ({
  compactHeader = false,
}) => {
  const [loaded, setLoaded] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(NEUMEROLOGY_INTAKE_FORM_URL);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="overflow-hidden rounded-3xl border border-zinc-200/90 bg-white">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 border-b border-zinc-100 bg-[#fafafa] px-4 sm:px-5 py-3.5">
        <div className="min-w-0">
          {!compactHeader && (
            <p className="eyebrow">Direct Client Intake · Synced to Practice Workspace</p>
          )}
          <p className="text-sm font-medium text-[#1b1a17] flex items-center gap-1.5">
            <FileText className="h-4 w-4 text-[#463f90] shrink-0" />
            <span className="truncate">Guru Krupa Reading Intake Form</span>
          </p>
        </div>

        <div className="grid grid-cols-2 sm:flex items-center gap-2">
          <button
            type="button"
            onClick={() => void handleCopyLink()}
            className="inline-flex min-h-[44px] sm:min-h-[36px] items-center justify-center gap-1.5 rounded-full border border-zinc-300 bg-white px-3 text-xs font-medium text-zinc-700 hover:border-[#463f90] whitespace-nowrap"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-[#463f90]" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Link Copied' : 'Copy Link'}
          </button>
          <a
            href={NEUMEROLOGY_INTAKE_FORM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] sm:min-h-[36px] items-center justify-center gap-1.5 rounded-full bg-[#463f90] sm:bg-white sm:border sm:border-[#463f90]/40 px-3.5 text-xs font-medium text-white sm:text-[#463f90] sm:hover:bg-[#463f90]/5 whitespace-nowrap"
          >
            Open Fullscreen
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      <div className="relative bg-[#fafafa]">
        {!loaded && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#fafafa] p-6 sm:p-8 text-center">
            <p className="font-display text-xl font-light text-[#1b1a17]">
              Loading Guru Krupa Intake Form...
            </p>
            <p className="mt-1.5 text-xs text-zinc-500">
              Submitting sends your birth &amp; contact details straight to Geitasre &amp; Leena Jain’s workspace.
            </p>
          </div>
        )}
        <iframe
          src={NEUMEROLOGY_INTAKE_FORM_URL}
          title="Guru Krupa Numerology Client Intake Form"
          onLoad={() => setLoaded(true)}
          className="w-full h-[74vh] min-h-[560px] sm:h-auto sm:min-h-[1040px] border-0 bg-[#fafafa]"
          loading="lazy"
          referrerPolicy="no-referrer"
        />
      </div>
    </div>
  );
};

interface StandaloneIntakePageProps {
  settings: StallSettings;
  onBackHome: () => void;
}

export const StandaloneIntakePage: React.FC<StandaloneIntakePageProps> = ({
  settings,
  onBackHome,
}) => {
  return (
    <div className="min-h-screen bg-[#fafafa] text-[#1b1a17]">
      <header className="sticky top-0 z-30 h-14 border-b border-zinc-200/90 bg-[#fafafa]/95 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-4xl items-center justify-between gap-4 px-4 sm:px-6">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex min-h-[38px] items-center gap-1.5 text-xs font-medium text-zinc-600 hover:text-[#1b1a17] whitespace-nowrap"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Guru Krupa
          </button>

          <div className="flex items-center gap-2">
            <LotusLogo size={26} logoDataUrl={settings.logoDataUrl} />
            <span className="font-wordmark text-base font-semibold text-[#1b1a17]">
              Client Intake
            </span>
          </div>

          <a
            href={NEUMEROLOGY_INTAKE_FORM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-zinc-300 px-3 text-xs font-medium text-[#463f90] hover:border-[#463f90] whitespace-nowrap"
          >
            Direct Form
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
        <NeumerologyIntakeEmbed />
      </main>
    </div>
  );
};
