import React, { useMemo, useState } from 'react';
import { Camera, Check, Compass, QrCode, ShieldCheck, Sparkles } from 'lucide-react';
import type {
  CompassDirection,
  EntrancePhotoResult,
  KeepsakeReport,
  PaymentStatus,
  StallSettings,
  ToneCheckResult,
} from '../../types';
import {
  buildNumerologyReportDraft,
  buildVastuReportDraft,
  calculateChildNumerology,
  COMPASS_DIRECTIONS,
  VASTU_ENTRANCES,
} from '../../lib/numerologyVastu';
import {
  createKeepsakeReport,
  createLeadRecord,
  isValidPhoneInput,
} from '../../lib/firebase';
import {
  checkPractitionerNoteTone,
  evaluateEntrancePhoto,
} from '../../lib/decisionsClient';

interface QuickCheckTabProps {
  settings: StallSettings;
  onReportReady: (report: KeepsakeReport, parentName: string, whatsapp: string) => void;
}

export const QuickCheckTab: React.FC<QuickCheckTabProps> = ({
  settings,
  onReportReady,
}) => {
  const [checkType, setCheckType] = useState<'numerology' | 'vastu'>('numerology');
  const [childName, setChildName] = useState('');
  const [childDob, setChildDob] = useState('');
  const [direction, setDirection] = useState<CompassDirection>('NE');
  const [parentName, setParentName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [tier, setTier] = useState<'free' | 'mini_report'>('mini_report');
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('paid_upi');
  const [amountPaid, setAmountPaid] = useState<string>(
    String(settings.childReportPrice || 149)
  );
  const [practitionerNote, setPractitionerNote] = useState('');
  const [toneResult, setToneResult] = useState<ToneCheckResult | null>(null);
  const [toneChecking, setToneChecking] = useState(false);
  const [toneError, setToneError] = useState('');
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState('');
  const [photoResult, setPhotoResult] = useState<EntrancePhotoResult | null>(null);
  const [photoChecking, setPhotoChecking] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [justSavedMsg, setJustSavedMsg] = useState('');

  const numerology = useMemo(() => {
    if (!childName.trim()) return null;
    return calculateChildNumerology(childName, childDob);
  }, [childName, childDob]);

  const vastu = VASTU_ENTRANCES[direction];

  const handleCheckTypeChange = (next: 'numerology' | 'vastu') => {
    setCheckType(next);
    if (tier === 'mini_report') {
      setAmountPaid(
        String(next === 'numerology' ? settings.childReportPrice || 149 : settings.vastuReportPrice || 149)
      );
    }
  };

  const handleTierChange = (next: 'free' | 'mini_report') => {
    setTier(next);
    if (next === 'free') {
      setPaymentStatus('free');
      setAmountPaid('0');
    } else {
      setPaymentStatus('paid_upi');
      setAmountPaid(
        String(
          checkType === 'numerology'
            ? settings.childReportPrice || 149
            : settings.vastuReportPrice || 149
        )
      );
    }
  };

  const handleCheckTone = async () => {
    const trimmed = practitionerNote.trim();
    if (!trimmed) return;
    setToneChecking(true);
    setToneError('');
    setToneResult(null);
    try {
      const result = await checkPractitionerNoteTone(trimmed);
      setToneResult(result);
    } catch (err) {
      setToneError(
        err instanceof Error ? err.message : 'Unable to check tone right now.'
      );
    } finally {
      setToneChecking(false);
    }
  };

  const handleEntrancePhotoSelect = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setPhotoChecking(true);
    setPhotoError('');
    setPhotoResult(null);

    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Could not read the selected photo.'));
        reader.readAsDataURL(file);
      });

      // Downscale to <= 768px JPEG for crisp, fast upload
      const { base64, previewUrl } = await new Promise<{
        base64: string;
        previewUrl: string;
      }>((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
          const maxDim = 768;
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('Canvas unavailable to prepare photo.'));
            return;
          }
          ctx.drawImage(img, 0, 0, w, h);
          const jpegUrl = canvas.toDataURL('image/jpeg', 0.85);
          const rawBase64 = jpegUrl.split(',')[1] || '';
          resolve({ base64: rawBase64, previewUrl: jpegUrl });
        };
        img.onerror = () => reject(new Error('Unsupported or unreadable image file.'));
        img.src = dataUrl;
      });

      setPhotoPreviewUrl(previewUrl);
      const result = await evaluateEntrancePhoto(base64, 'image/jpeg', direction);
      setPhotoResult(result);
    } catch (err) {
      setPhotoError(
        err instanceof Error ? err.message : 'Entrance photo check failed.'
      );
    } finally {
      setPhotoChecking(false);
    }
  };

  const handleSaveAndDeliver = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setJustSavedMsg('');

    if (checkType === 'numerology' && !childName.trim()) {
      setError('Enter the child’s name to calculate their lucky number.');
      return;
    }
    if (!parentName.trim()) {
      setError('Enter the parent’s name for your CRM record.');
      return;
    }
    if (!isValidPhoneInput(whatsapp)) {
      setError('Enter a valid WhatsApp number (at least 7 digits).');
      return;
    }

    setSubmitting(true);
    try {
      const draft =
        checkType === 'numerology'
          ? buildNumerologyReportDraft(childName, childDob, tier, practitionerNote)
          : buildVastuReportDraft(
              direction,
              `${parentName.trim()}’s Home`,
              tier,
              practitionerNote
            );

      const reportId = await createKeepsakeReport(draft);
      const numericAmount =
        tier === 'free' || paymentStatus === 'free' || paymentStatus === 'pending'
          ? 0
          : Math.max(0, Number(amountPaid) || 0);

      await createLeadRecord({
        parentName: parentName.trim(),
        whatsapp: whatsapp.trim(),
        source: 'stall_walkup',
        checkType,
        childName: checkType === 'numerology' ? childName.trim() : '',
        childDob: checkType === 'numerology' ? childDob.trim() : '',
        luckyNumber: checkType === 'numerology' && numerology ? numerology.number : 0,
        entranceDirection: checkType === 'vastu' ? direction : '',
        stage: tier === 'mini_report' ? 'mini_report' : 'free_check',
        paymentStatus: tier === 'free' ? 'free' : paymentStatus,
        amountPaid: numericAmount,
        reportId,
        notes: practitionerNote.trim(),
      });

      const createdReport: KeepsakeReport = { id: reportId, ...draft };
      onReportReady(createdReport, parentName.trim(), whatsapp.trim());
      setJustSavedMsg(`Saved ${parentName.trim()} & prepared keepsake card.`);

      // Reset for next parent in line
      setChildName('');
      setChildDob('');
      setParentName('');
      setWhatsapp('');
      setPractitionerNote('');
      setToneResult(null);
      setToneError('');
      setPhotoPreviewUrl('');
      setPhotoResult(null);
      setPhotoError('');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not save this reading. Check your connection.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left: 45-Second Intake Form */}
      <form
        onSubmit={handleSaveAndDeliver}
        className="lg:col-span-7 rounded-2xl border border-[#7D5A3C]/20 bg-[#FAF7F2] p-5 sm:p-6 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#7D5A3C]/15 pb-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#2F1758]">
              Quick Stall Check
            </h2>
            <p className="text-xs text-[#7D5A3C]">
              45-second reading intake · saves lead & opens QR/WhatsApp handover
            </p>
          </div>
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#F5EFE6] p-1 border border-[#7D5A3C]/15">
            <button
              type="button"
              onClick={() => handleCheckTypeChange('numerology')}
              className={`min-h-[40px] rounded-lg px-3 text-xs font-medium transition-colors whitespace-nowrap ${
                checkType === 'numerology'
                  ? 'bg-[#2F1758] text-[#F5EFE6]'
                  : 'text-[#7D5A3C]'
              }`}
            >
              Child Name
            </button>
            <button
              type="button"
              onClick={() => handleCheckTypeChange('vastu')}
              className={`min-h-[40px] rounded-lg px-3 text-xs font-medium transition-colors whitespace-nowrap ${
                checkType === 'vastu'
                  ? 'bg-[#2F1758] text-[#F5EFE6]'
                  : 'text-[#7D5A3C]'
              }`}
            >
              Home Vastu
            </button>
          </div>
        </div>

        {/* Reading Inputs */}
        {checkType === 'numerology' ? (
          <div className="grid gap-3.5 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#7D5A3C]">
                Child’s Name *
              </label>
              <input
                type="text"
                required
                maxLength={80}
                placeholder="e.g., Aarav"
                value={childName}
                onChange={(e) => setChildName(e.target.value)}
                className="mt-1 w-full min-h-[46px] rounded-xl border border-[#7D5A3C]/25 bg-white px-3.5 text-base focus:border-[#7B4FC4] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#7D5A3C]">
                Child DOB (optional)
              </label>
              <input
                type="date"
                value={childDob}
                onChange={(e) => setChildDob(e.target.value)}
                className="mt-1 w-full min-h-[46px] rounded-xl border border-[#7D5A3C]/25 bg-white px-3.5 text-sm focus:border-[#7B4FC4] focus:outline-none"
              />
            </div>
          </div>
        ) : (
          <div>
            <p className="text-xs font-medium text-[#7D5A3C] mb-2 flex items-center gap-1.5">
              <Compass className="h-3.5 w-3.5 text-[#7B4FC4]" />
              Select Home Main Entrance Direction
            </p>
            <div className="grid grid-cols-4 gap-2">
              {COMPASS_DIRECTIONS.map((dir) => (
                <button
                  key={dir}
                  type="button"
                  onClick={() => setDirection(dir)}
                  className={`min-h-[46px] rounded-xl border text-sm font-semibold tabular-nums transition-colors ${
                    direction === dir
                      ? 'border-[#2F1758] bg-[#2F1758] text-[#F5EFE6]'
                      : 'border-[#7D5A3C]/20 bg-white text-[#1A1A2E]'
                  }`}
                >
                  {dir}
                </button>
              ))}
            </div>

            {/* Optional Multimodal Entrance Photo Harmony Check */}
            <div className="mt-3.5 rounded-xl border border-[#7D5A3C]/15 bg-white p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-medium text-[#2F1758]">
                    Optional Entrance Photo Harmony Check
                  </p>
                  <p className="text-[11px] text-[#7D5A3C]">
                    Evaluate natural light, openness, and warmth from a foyer photo
                  </p>
                </div>
                <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#2F1758]/25 bg-[#FAF7F2] px-3 text-xs font-medium text-[#2F1758] hover:bg-[#F5EFE6] whitespace-nowrap">
                  <Camera className="h-3.5 w-3.5 text-[#7B4FC4]" />
                  <span>{photoChecking ? 'Evaluating...' : 'Upload Photo'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={photoChecking}
                    onChange={handleEntrancePhotoSelect}
                    className="sr-only"
                  />
                </label>
              </div>

              {photoError && <p className="text-xs text-red-700">{photoError}</p>}

              {(photoPreviewUrl || photoResult) && (
                <div className="flex items-center gap-3 pt-1">
                  {photoPreviewUrl && (
                    <img
                      src={photoPreviewUrl}
                      alt="Home entrance preview"
                      className="h-14 w-14 shrink-0 rounded-lg object-cover border border-[#7D5A3C]/20"
                    />
                  )}
                  {photoResult && (
                    <div className="min-w-0 text-xs space-y-0.5 tabular-nums">
                      <p className="font-semibold text-[#2F1758]">
                        Entrance Harmony Score: {photoResult.harmonyScore}/100
                      </p>
                      <p className="text-[#7D5A3C]">
                        Light {Math.round(photoResult.brightLightingProb * 100)}% · Clutter-Free{' '}
                        {Math.round(photoResult.clutterFreeProb * 100)}% · Warmth{' '}
                        {Math.round(photoResult.naturalWarmthProb * 100)}%
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Parent Contact */}
        <div className="grid gap-3.5 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-[#7D5A3C]">
              Parent Name *
            </label>
            <input
              type="text"
              required
              maxLength={100}
              placeholder="Parent’s name"
              value={parentName}
              onChange={(e) => setParentName(e.target.value)}
              className="mt-1 w-full min-h-[46px] rounded-xl border border-[#7D5A3C]/25 bg-white px-3.5 text-base focus:border-[#7B4FC4] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#7D5A3C]">
              WhatsApp Number *
            </label>
            <input
              type="tel"
              required
              maxLength={24}
              placeholder="10-digit WhatsApp"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              className="mt-1 w-full min-h-[46px] rounded-xl border border-[#7D5A3C]/25 bg-white px-3.5 text-base tabular-nums focus:border-[#7B4FC4] focus:outline-none"
            />
          </div>
        </div>

        {/* Tier & Payment */}
        <div className="rounded-xl border border-[#7D5A3C]/15 bg-white p-4 space-y-3.5">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleTierChange('free')}
              className={`min-h-[44px] rounded-xl border px-3 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                tier === 'free'
                  ? 'border-[#2F1758] bg-[#2F1758] text-[#F5EFE6]'
                  : 'border-[#7D5A3C]/20 bg-[#FAF7F2] text-[#1A1A2E]'
              }`}
            >
              Free Check Card
            </button>
            <button
              type="button"
              onClick={() => handleTierChange('mini_report')}
              className={`min-h-[44px] rounded-xl border px-3 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                tier === 'mini_report'
                  ? 'border-[#C9A84C] bg-[#C9A84C] text-[#1A1A2E]'
                  : 'border-[#7D5A3C]/20 bg-[#FAF7F2] text-[#1A1A2E]'
              }`}
            >
              Paid Mini-Report
            </button>
          </div>

          {tier === 'mini_report' && (
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#7D5A3C]">
                  Payment Method
                </label>
                <select
                  value={paymentStatus}
                  onChange={(e) => setPaymentStatus(e.target.value as PaymentStatus)}
                  className="mt-1 w-full min-h-[44px] rounded-xl border border-[#7D5A3C]/25 bg-[#FAF7F2] px-3 text-sm"
                >
                  <option value="paid_upi">Paid via UPI</option>
                  <option value="paid_cash">Paid in Cash</option>
                  <option value="pending">Payment Pending</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#7D5A3C]">
                  Amount (₹) — editable
                </label>
                <input
                  type="number"
                  min={0}
                  max={50000}
                  value={amountPaid}
                  onChange={(e) => setAmountPaid(e.target.value)}
                  className="mt-1 w-full min-h-[44px] rounded-xl border border-[#7D5A3C]/25 bg-[#FAF7F2] px-3 text-sm tabular-nums"
                />
              </div>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="block text-xs font-medium text-[#7D5A3C]">
              Optional Practitioner Note (appears on keepsake)
            </label>
            <button
              type="button"
              disabled={!practitionerNote.trim() || toneChecking}
              onClick={handleCheckTone}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#7D5A3C]/25 bg-white px-2.5 text-xs font-medium text-[#2F1758] hover:bg-[#F5EFE6] disabled:opacity-45 whitespace-nowrap"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-[#7B4FC4]" />
              {toneChecking ? 'Checking Tone...' : 'Check Positive Tone'}
            </button>
          </div>
          <input
            type="text"
            maxLength={250}
            placeholder="e.g., Wonderful artistic spark — encourage morning reading!"
            value={practitionerNote}
            onChange={(e) => {
              setPractitionerNote(e.target.value);
              if (toneResult) setToneResult(null);
              if (toneError) setToneError('');
            }}
            className="w-full min-h-[44px] rounded-xl border border-[#7D5A3C]/25 bg-white px-3.5 text-sm focus:border-[#7B4FC4] focus:outline-none"
          />
          {toneError && <p className="text-xs text-red-700">{toneError}</p>}
          {toneResult && (
            <p className="text-xs text-[#2F1758] tabular-nums">
              <strong className={toneResult.isPositiveOnly ? 'text-[#2F1758]' : 'text-amber-800'}>
                {toneResult.isPositiveOnly
                  ? 'Positive-Only Verified'
                  : 'Consider softening wording'}
              </strong>{' '}
              · Positive {Math.round(toneResult.positiveProbability * 100)}% · Plain Language{' '}
              {Math.round(toneResult.plainLanguageProbability * 100)}% · Warmth{' '}
              {toneResult.warmthScore}/100
            </p>
          )}
        </div>

        {error && <p className="text-xs text-red-700">{error}</p>}
        {justSavedMsg && (
          <p className="flex items-center gap-1.5 text-xs font-medium text-[#2F1758]">
            <Check className="h-4 w-4 text-[#C9A84C]" />
            {justSavedMsg}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full min-h-[50px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#2F1758] px-5 py-3 text-sm font-medium text-[#F5EFE6] transition-transform active:scale-[0.98] disabled:opacity-50 whitespace-nowrap"
        >
          <QrCode className="h-4 w-4 text-[#C9A84C]" />
          {submitting ? 'Preparing Keepsake...' : 'Save Lead & Open QR / WhatsApp Delivery'}
        </button>
      </form>

      {/* Right: Instant Verbal Reading Script & Preview */}
      <div className="lg:col-span-5 space-y-4">
        <div className="rounded-2xl bg-[#2F1758] p-5 sm:p-6 text-[#F5EFE6]">
          <div className="flex items-center gap-2 text-xs text-[#C9A84C]">
            <Sparkles className="h-4 w-4" />
            Live Stall Reading Prompt (Positive-Only)
          </div>

          {checkType === 'numerology' ? (
            numerology ? (
              <div className="mt-4 space-y-4">
                <div>
                  <p className="text-xs text-[#F5EFE6]/70">
                    {childName.trim()} · Compound {numerology.compoundTotal}
                    {numerology.birthHarmonyNumber
                      ? ` · Birth Harmony ${numerology.birthHarmonyNumber}`
                      : ''}
                  </p>
                  <h3 className="mt-1 font-display text-3xl font-bold tabular-nums">
                    Number {numerology.number} — {numerology.archetypeTitle}
                  </h3>
                </div>

                <div className="border-t border-[#C9A84C]/30 pt-3">
                  <p className="text-xs text-[#C9A84C]">Say to Parent (3 Strengths)</p>
                  <p className="mt-1 text-base font-medium">
                    {numerology.traits.join(' · ')}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-[#C9A84C]">Learning Rhythm</p>
                  <p className="mt-1 text-sm leading-relaxed text-[#F5EFE6]/85">
                    {numerology.learningStyle}
                  </p>
                </div>

                <div className="rounded-xl bg-[#1A1A2E]/60 p-3.5 space-y-2 border border-[#C9A84C]/25">
                  <p className="text-xs font-medium text-[#C9A84C]">
                    Mini-Report Highlights
                  </p>
                  <p className="text-xs leading-relaxed text-[#F5EFE6]/90">
                    {numerology.studyZoneTip}
                  </p>
                  <div className="flex items-center gap-3 pt-1 text-xs text-[#F5EFE6]/80">
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        className="h-3 w-3 rounded-full inline-block border border-white/30"
                        style={{ backgroundColor: numerology.luckyColorHex }}
                      />
                      {numerology.luckyColorName}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Best Day: {numerology.luckyDay}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-10 text-center text-sm text-[#F5EFE6]/75">
                Start typing a child’s name on the left to see their instant Lucky Number and talking points here.
              </div>
            )
          ) : (
            <div className="mt-4 space-y-4">
              <div>
                <p className="text-xs text-[#F5EFE6]/70">Home Entrance Harmony</p>
                <h3 className="mt-1 font-display text-3xl font-bold">
                  {vastu.fullLabel}
                </h3>
                <p className="font-display text-xl text-[#C9A84C]">{vastu.energySignature}</p>
              </div>
              <div className="border-t border-[#C9A84C]/30 pt-3">
                <p className="text-xs text-[#C9A84C]">Positive Qualities</p>
                <p className="mt-1 text-base font-medium">{vastu.traits.join(' · ')}</p>
              </div>
              <p className="text-sm leading-relaxed text-[#F5EFE6]/85">
                {vastu.harmonyStrength}
              </p>
              <div className="rounded-xl bg-[#1A1A2E]/60 p-3.5 border border-[#C9A84C]/25">
                <p className="text-xs font-medium text-[#C9A84C]">Mini-Report Enhancement Tip</p>
                <p className="mt-1 text-xs leading-relaxed text-[#F5EFE6]/90">
                  {vastu.gentleEnhancementTip}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
