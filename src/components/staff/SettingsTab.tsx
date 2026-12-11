import React, { useState } from 'react';
import { Check, Plus, RotateCcw, Save, Trash2, Upload } from 'lucide-react';
import type { StallSettings, TestimonialItem } from '../../types';
import { saveStallSettings } from '../../lib/firebase';
import { getPublicAppBaseUrl } from '../../lib/whatsapp';
import { LotusLogo } from '../LotusLogo';
import { QrCodeCanvas } from '../QrCodeCanvas';

interface SettingsTabProps {
  settings: StallSettings;
  onSettingsSaved: (next: StallSettings) => void;
}

async function compressLogoFile(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid PNG, JPG, WebP, or SVG image file.');
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read logo file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported image format.'));
      img.onload = () => {
        const maxDim = 320;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const pngData = canvas.toDataURL('image/png');
        if (pngData.length <= 140000) {
          resolve(pngData);
        } else {
          resolve(canvas.toDataURL('image/webp', 0.85));
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export const SettingsTab: React.FC<SettingsTabProps> = ({
  settings,
  onSettingsSaved,
}) => {
  const [form, setForm] = useState<StallSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');
  const [error, setError] = useState('');

  const parentLandingUrl = getPublicAppBaseUrl();

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    try {
      const dataUrl = await compressLogoFile(file);
      setForm((prev) => ({ ...prev, logoDataUrl: dataUrl }));
      setSavedNotice('Logo loaded — tap Save All Settings below to publish it across the app.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not process logo.');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSavedNotice('');
    try {
      await saveStallSettings(form);
      onSettingsSaved(form);
      setSavedNotice('All carnival settings, pricing & logo saved live.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save settings.');
    } finally {
      setSaving(false);
    }
  };

  const updateTestimonial = (
    idx: number,
    field: keyof TestimonialItem,
    value: string
  ) => {
    setForm((prev) => {
      const next = [...prev.testimonials];
      next[idx] = { ...next[idx], [field]: value };
      return { ...prev, testimonials: next };
    });
  };

  const addTestimonial = () => {
    if (form.testimonials.length >= 6) return;
    setForm((prev) => ({
      ...prev,
      testimonials: [
        ...prev.testimonials,
        {
          id: `t_${Date.now()}`,
          parentName: '',
          context: 'Carnival Parent',
          quote: '',
        },
      ],
    }));
  };

  const removeTestimonial = (idx: number) => {
    setForm((prev) => ({
      ...prev,
      testimonials: prev.testimonials.filter((_, i) => i !== idx),
    }));
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <form onSubmit={handleSave} className="lg:col-span-8 space-y-6">
        {/* Brand Logo Uploader */}
        <div className="rounded-2xl border border-[#7D5A3C]/20 bg-[#FAF7F2] p-5 space-y-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#2F1758]">
              Stall Logo & Identity
            </h2>
            <p className="text-xs text-[#7D5A3C]">
              Your official GKC logo is active across the Parent QR page and every Keepsake Card. Upload a replacement anytime if needed.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex h-24 w-24 items-center justify-center rounded-2xl border border-[#C9A84C]/50 bg-[#F5F3F0] p-1.5">
              <LotusLogo size={82} logoDataUrl={form.logoDataUrl} showRings={false} />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl bg-[#2F1758] px-4 py-2 text-xs font-medium text-[#F5EFE6] whitespace-nowrap">
                <Upload className="h-4 w-4 text-[#C9A84C]" />
                Replace Stall Logo (SVG / PNG)
                <input
                  type="file"
                  accept="image/svg+xml,image/png,image/jpeg,image/webp"
                  onChange={handleLogoUpload}
                  className="sr-only"
                />
              </label>

              {form.logoDataUrl && (
                <button
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, logoDataUrl: '' }))}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#7D5A3C]/25 bg-white px-3.5 text-xs font-medium text-[#7D5A3C] whitespace-nowrap"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Use Official GKC Logo
                </button>
              )}
            </div>
          </div>

          <p className="text-xs text-[#7D5A3C] border-t border-[#7D5A3C]/15 pt-3">
            Featured Experts listed on Parent Page: <strong className="text-[#2F1758]">Geitasre &amp; Leena Jain</strong> (ready to expand with bios and photos once details are finalized).
          </p>
        </div>

        {/* Open Items: Event Logistics & WhatsApp */}
        <div className="rounded-2xl border border-[#7D5A3C]/20 bg-[#FAF7F2] p-5 space-y-4">
          <h3 className="font-display text-2xl font-bold text-[#2F1758]">
            Carnival Event & Contact Details
          </h3>
          <div className="grid gap-3.5 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#7D5A3C]">Carnival Name</label>
              <input
                type="text"
                required
                maxLength={120}
                value={form.carnivalName}
                onChange={(e) => setForm({ ...form, carnivalName: e.target.value })}
                className="mt-1 w-full min-h-[44px] rounded-xl border border-[#7D5A3C]/25 bg-white px-3.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#7D5A3C]">Event Date</label>
              <input
                type="text"
                maxLength={60}
                placeholder="e.g., Sunday, 21 Dec 2026"
                value={form.eventDate}
                onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
                className="mt-1 w-full min-h-[44px] rounded-xl border border-[#7D5A3C]/25 bg-white px-3.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#7D5A3C]">Stall Position / Booth</label>
              <input
                type="text"
                maxLength={120}
                placeholder="e.g., Stall B-12, Main Courtyard"
                value={form.stallLocation}
                onChange={(e) => setForm({ ...form, stallLocation: e.target.value })}
                className="mt-1 w-full min-h-[44px] rounded-xl border border-[#7D5A3C]/25 bg-white px-3.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#7D5A3C]">Stall Fee (₹ — for ROI tracker)</label>
              <input
                type="number"
                min={0}
                value={form.stallFee}
                onChange={(e) => setForm({ ...form, stallFee: Number(e.target.value) || 0 })}
                className="mt-1 w-full min-h-[44px] rounded-xl border border-[#7D5A3C]/25 bg-white px-3.5 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#7D5A3C]">
                WhatsApp Business Number (with country code)
              </label>
              <input
                type="tel"
                maxLength={24}
                placeholder="+91 98765 43210"
                value={form.whatsappNumber}
                onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
                className="mt-1 w-full min-h-[44px] rounded-xl border border-[#7D5A3C]/25 bg-white px-3.5 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#7D5A3C]">Practitioner / Sign-Off Name</label>
              <input
                type="text"
                required
                maxLength={80}
                value={form.practitionerName}
                onChange={(e) => setForm({ ...form, practitionerName: e.target.value })}
                className="mt-1 w-full min-h-[44px] rounded-xl border border-[#7D5A3C]/25 bg-white px-3.5 text-sm"
              />
            </div>
          </div>
        </div>

        {/* Dynamic Pricing & Funnel Targets */}
        <div className="rounded-2xl border border-[#7D5A3C]/20 bg-[#FAF7F2] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-2xl font-bold text-[#2F1758]">
                Mini-Report Pricing & Funnel Targets
              </h3>
              <p className="text-xs text-[#7D5A3C]">
                Keep prices hidden until finalized, or toggle them live anytime.
              </p>
            </div>
            <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 text-xs font-medium text-[#2F1758]">
              <input
                type="checkbox"
                checked={form.showPricesPublicly}
                onChange={(e) =>
                  setForm({ ...form, showPricesPublicly: e.target.checked })
                }
                className="h-4 w-4 accent-[#2F1758]"
              />
              Show ₹ prices on Parent QR page
            </label>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-[#7D5A3C]">Child Mini-Report (₹)</label>
              <input
                type="number"
                min={0}
                value={form.childReportPrice}
                onChange={(e) =>
                  setForm({ ...form, childReportPrice: Number(e.target.value) || 0 })
                }
                className="mt-1 w-full min-h-[44px] rounded-xl border border-[#7D5A3C]/25 bg-white px-3.5 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#7D5A3C]">Home Vastu Mini-Report (₹)</label>
              <input
                type="number"
                min={0}
                value={form.vastuReportPrice}
                onChange={(e) =>
                  setForm({ ...form, vastuReportPrice: Number(e.target.value) || 0 })
                }
                className="mt-1 w-full min-h-[44px] rounded-xl border border-[#7D5A3C]/25 bg-white px-3.5 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#7D5A3C]">Full Consultation (₹)</label>
              <input
                type="number"
                min={0}
                value={form.consultationPrice}
                onChange={(e) =>
                  setForm({ ...form, consultationPrice: Number(e.target.value) || 0 })
                }
                className="mt-1 w-full min-h-[44px] rounded-xl border border-[#7D5A3C]/25 bg-white px-3.5 text-sm tabular-nums"
              />
            </div>
          </div>

          {!form.showPricesPublicly && (
            <div>
              <label className="block text-xs font-medium text-[#7D5A3C]">
                Public Offer Label (shown while price is undecided)
              </label>
              <input
                type="text"
                maxLength={80}
                value={form.priceDisplayLabel}
                onChange={(e) => setForm({ ...form, priceDisplayLabel: e.target.value })}
                className="mt-1 w-full min-h-[44px] rounded-xl border border-[#7D5A3C]/25 bg-white px-3.5 text-sm"
              />
            </div>
          )}

          <div className="grid gap-3.5 sm:grid-cols-3 border-t border-[#7D5A3C]/15 pt-4">
            <div>
              <label className="block text-xs font-medium text-[#7D5A3C]">Target Contacts</label>
              <input
                type="number"
                min={1}
                value={form.targetContacts}
                onChange={(e) =>
                  setForm({ ...form, targetContacts: Number(e.target.value) || 40 })
                }
                className="mt-1 w-full min-h-[44px] rounded-xl border border-[#7D5A3C]/25 bg-white px-3.5 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#7D5A3C]">Target Mini-Reports</label>
              <input
                type="number"
                min={1}
                value={form.targetMiniReports}
                onChange={(e) =>
                  setForm({ ...form, targetMiniReports: Number(e.target.value) || 5 })
                }
                className="mt-1 w-full min-h-[44px] rounded-xl border border-[#7D5A3C]/25 bg-white px-3.5 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#7D5A3C]">Target Bookings</label>
              <input
                type="number"
                min={1}
                value={form.targetBookings}
                onChange={(e) =>
                  setForm({ ...form, targetBookings: Number(e.target.value) || 2 })
                }
                className="mt-1 w-full min-h-[44px] rounded-xl border border-[#7D5A3C]/25 bg-white px-3.5 text-sm tabular-nums"
              />
            </div>
          </div>
        </div>

        {/* Editable Testimonials */}
        <div className="rounded-2xl border border-[#7D5A3C]/20 bg-[#FAF7F2] p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-2xl font-bold text-[#2F1758]">
              Parent Testimonials
            </h3>
            {form.testimonials.length < 6 && (
              <button
                type="button"
                onClick={addTestimonial}
                className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#7D5A3C]/25 bg-white px-3 text-xs font-medium text-[#2F1758]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Quote
              </button>
            )}
          </div>

          <div className="space-y-3">
            {form.testimonials.map((t, idx) => (
              <div
                key={t.id}
                className="rounded-xl border border-[#7D5A3C]/15 bg-white p-3.5 space-y-2.5"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Parent name"
                    value={t.parentName}
                    onChange={(e) => updateTestimonial(idx, 'parentName', e.target.value)}
                    className="flex-1 min-h-[40px] rounded-lg border border-[#7D5A3C]/20 px-3 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Context (e.g., Grade 5 Parent)"
                    value={t.context}
                    onChange={(e) => updateTestimonial(idx, 'context', e.target.value)}
                    className="flex-1 min-h-[40px] rounded-lg border border-[#7D5A3C]/20 px-3 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => removeTestimonial(idx)}
                    aria-label="Remove testimonial"
                    className="flex h-10 w-10 items-center justify-center rounded-lg text-[#7D5A3C] hover:bg-red-50 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  placeholder="Quote text..."
                  value={t.quote}
                  onChange={(e) => updateTestimonial(idx, 'quote', e.target.value)}
                  className="w-full rounded-lg border border-[#7D5A3C]/20 p-2.5 text-xs"
                />
              </div>
            ))}
          </div>
        </div>

        {error && <p className="text-xs text-red-700">{error}</p>}
        {savedNotice && (
          <p className="flex items-center gap-1.5 text-xs font-medium text-[#2F1758]">
            <Check className="h-4 w-4 text-[#C9A84C]" />
            {savedNotice}
          </p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="w-full sm:w-auto inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#2F1758] px-6 py-3 text-sm font-medium text-[#F5EFE6] disabled:opacity-50"
        >
          <Save className="h-4 w-4 text-[#C9A84C]" />
          {saving ? 'Saving Settings...' : 'Save All Settings'}
        </button>
      </form>

      {/* Right Column: Poster & Take-Home Card QR Kit */}
      <div className="lg:col-span-4 space-y-4">
        <div className="rounded-2xl border border-[#C9A84C]/50 bg-[#FAF7F2] p-5 text-center space-y-4">
          <div>
            <h3 className="font-display text-2xl font-bold text-[#2F1758]">
              Poster & Take-Home Card QR
            </h3>
            <p className="mt-1 text-xs text-[#7D5A3C]">
              Drop this high-resolution QR directly into your Canva/Figma poster, standee, table menu, and kid take-home cards.
            </p>
          </div>

          <QrCodeCanvas
            value={parentLandingUrl}
            size={200}
            downloadName="guru-krupa-poster-qr.png"
            showDownload
            caption={parentLandingUrl}
          />
          <p className="text-[11px] leading-relaxed text-[#7D5A3C]">
            Tip: Download and print your final QR codes after publishing to your live domain so they always point to your permanent address.
          </p>
        </div>
      </div>
    </div>
  );
};
