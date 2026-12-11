import React, { useEffect, useState } from 'react';
import { Calendar, ExternalLink, Plus, Trash2, X } from 'lucide-react';
import {
  GURU_KRIPA_SERVICES,
  type Booking,
  type BookingStatus,
  type Lead,
  type StallSettings,
} from '../../types';
import {
  createBookingRecord,
  deleteBookingRecord,
  isValidPhoneInput,
  updateBookingRecord,
  updateLeadRecord,
} from '../../lib/firebase';
import {
  buildWhatsAppUrl,
  composeBookingConfirmationMessage,
} from '../../lib/whatsapp';

interface BookingsTabProps {
  bookings: Booking[];
  settings: StallSettings;
  prefillLead: Lead | null;
  onClearPrefill: () => void;
}

export const BookingsTab: React.FC<BookingsTabProps> = ({
  bookings,
  settings,
  prefillLead,
  onClearPrefill,
}) => {
  const [filter, setFilter] = useState<'all' | BookingStatus>('all');
  const [showAddForm, setShowAddForm] = useState(false);

  const [parentName, setParentName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [dob, setDob] = useState('');
  const [serviceName, setServiceName] = useState('Numerology');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredSlot, setPreferredSlot] = useState('Morning (10 AM – 1 PM)');
  const [feeAmount, setFeeAmount] = useState(String(settings.consultationPrice || 1100));
  const [notes, setNotes] = useState('');
  const [linkedLeadId, setLinkedLeadId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    if (prefillLead) {
      setShowAddForm(true);
      setParentName(prefillLead.parentName);
      setWhatsapp(prefillLead.whatsapp);
      setDob(prefillLead.childDob || '');
      const serviceMatch = prefillLead.notes?.match(/Service:\s*([^|]+)/i);
      const matchedService = serviceMatch
        ? GURU_KRIPA_SERVICES.find(
            (s) => s.title.toLowerCase() === serviceMatch[1].trim().toLowerCase()
          )?.title
        : undefined;
      setServiceName(
        matchedService ||
          (prefillLead.checkType === 'vastu' ? 'Vastu Energy Science Experts' : 'Numerology')
      );
      setLinkedLeadId(prefillLead.id);
      setNotes(
        prefillLead.childName
          ? `Follow-up for ${prefillLead.childName}`
          : ''
      );
    }
  }, [prefillLead]);

  const visibleBookings = bookings.filter((b) =>
    filter === 'all' ? true : b.status === filter
  );

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!parentName.trim()) {
      setError('Enter parent name.');
      return;
    }
    if (!isValidPhoneInput(whatsapp)) {
      setError('Enter a valid WhatsApp number.');
      return;
    }
    setSubmitting(true);
    const trimmedNotes = notes.trim();
    const combinedNotes = [
      dob.trim() ? `DOB: ${dob.trim()}` : '',
      trimmedNotes,
    ]
      .filter(Boolean)
      .join(' | ')
      .slice(0, 500);
    try {
      await createBookingRecord({
        parentName: parentName.trim(),
        whatsapp: whatsapp.trim(),
        serviceName,
        preferredDate: preferredDate.trim(),
        preferredSlot,
        notes: combinedNotes,
        status: 'confirmed',
        leadId: linkedLeadId,
        feeAmount: Math.max(0, Number(feeAmount) || 0),
      });
      if (linkedLeadId) {
        await updateLeadRecord(linkedLeadId, { stage: 'booked' });
      }
      setParentName('');
      setWhatsapp('');
      setDob('');
      setPreferredDate('');
      setNotes('');
      setLinkedLeadId('');
      setShowAddForm(false);
      onClearPrefill();
    } catch {
      setError('Could not save booking right now.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (id: string, status: BookingStatus) => {
    await updateBookingRecord(id, { status });
  };

  const handleDelete = async (id: string) => {
    await deleteBookingRecord(id);
    setConfirmDeleteId(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#2F1758]">
            Consultation Bookings
          </h2>
          <p className="text-xs text-[#7D5A3C] tabular-nums">
            {bookings.length} total · {bookings.filter((b) => b.status === 'pending').length} pending confirmation
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setShowAddForm((v) => !v);
            if (showAddForm) onClearPrefill();
          }}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#2F1758] px-4 py-2 text-sm font-medium text-[#F5EFE6] whitespace-nowrap"
        >
          {showAddForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4 text-[#C9A84C]" />}
          {showAddForm ? 'Close Form' : 'Add Stall Booking'}
        </button>
      </div>

      {/* Add Booking Form */}
      {showAddForm && (
        <form
          onSubmit={handleCreate}
          className="rounded-2xl border border-[#C9A84C]/50 bg-[#FAF7F2] p-5 space-y-4"
        >
          <h3 className="font-display text-xl font-bold text-[#2F1758]">
            New Consultation / Vastu Visit Booking
          </h3>

          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-[#7D5A3C]">Parent Name *</label>
              <input
                type="text"
                required
                maxLength={100}
                value={parentName}
                onChange={(e) => setParentName(e.target.value)}
                className="mt-1 w-full min-h-[44px] rounded-xl border border-[#7D5A3C]/25 bg-white px-3.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#7D5A3C]">WhatsApp *</label>
              <input
                type="tel"
                required
                maxLength={24}
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                className="mt-1 w-full min-h-[44px] rounded-xl border border-[#7D5A3C]/25 bg-white px-3.5 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#7D5A3C]">Date of Birth</label>
              <input
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="mt-1 w-full min-h-[44px] rounded-xl border border-[#7D5A3C]/25 bg-white px-3 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#7D5A3C]">Service</label>
              <select
                value={serviceName}
                onChange={(e) => setServiceName(e.target.value)}
                className="mt-1 w-full min-h-[44px] rounded-xl border border-[#7D5A3C]/25 bg-white px-3 text-sm"
              >
                {GURU_KRIPA_SERVICES.map((s) => (
                  <option key={s.id} value={s.title}>
                    {s.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#7D5A3C]">Appointment Date</label>
              <input
                type="date"
                value={preferredDate}
                onChange={(e) => setPreferredDate(e.target.value)}
                className="mt-1 w-full min-h-[44px] rounded-xl border border-[#7D5A3C]/25 bg-white px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#7D5A3C]">Time Slot</label>
              <select
                value={preferredSlot}
                onChange={(e) => setPreferredSlot(e.target.value)}
                className="mt-1 w-full min-h-[44px] rounded-xl border border-[#7D5A3C]/25 bg-white px-3 text-sm"
              >
                <option value="Morning (10 AM – 1 PM)">Morning (10 AM – 1 PM)</option>
                <option value="Afternoon (2 PM – 5 PM)">Afternoon (2 PM – 5 PM)</option>
                <option value="Evening (5 PM – 8 PM)">Evening (5 PM – 8 PM)</option>
                <option value="Flexible / Weekend">Flexible / Weekend</option>
              </select>
            </div>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-[#7D5A3C]">Fee (₹)</label>
              <input
                type="number"
                min={0}
                value={feeAmount}
                onChange={(e) => setFeeAmount(e.target.value)}
                className="mt-1 w-full min-h-[44px] rounded-xl border border-[#7D5A3C]/25 bg-white px-3 text-sm tabular-nums"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#7D5A3C]">Notes</label>
              <input
                type="text"
                maxLength={400}
                placeholder="Online call or home visit address note..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="mt-1 w-full min-h-[44px] rounded-xl border border-[#7D5A3C]/25 bg-white px-3.5 text-sm"
              />
            </div>
          </div>

          {error && <p className="text-xs text-red-700">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#2F1758] px-5 py-2.5 text-sm font-medium text-[#F5EFE6] disabled:opacity-50"
          >
            <Calendar className="h-4 w-4 text-[#C9A84C]" />
            {submitting ? 'Saving Booking...' : 'Save Confirmed Booking'}
          </button>
        </form>
      )}

      {/* Filter Bar */}
      <div className="flex items-center gap-1 overflow-x-auto rounded-xl bg-[#FAF7F2] p-1 border border-[#7D5A3C]/15 w-fit max-w-full">
        {(['all', 'pending', 'confirmed', 'completed', 'rescheduled'] as const).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setFilter(st)}
            className={`min-h-[38px] rounded-lg px-3 text-xs font-medium capitalize transition-colors whitespace-nowrap shrink-0 ${
              filter === st ? 'bg-[#2F1758] text-[#F5EFE6]' : 'text-[#7D5A3C]'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {/* Bookings List */}
      {visibleBookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#7D5A3C]/30 bg-[#FAF7F2] p-10 text-center">
          <p className="font-display text-2xl font-bold text-[#2F1758]">No bookings in this view</p>
          <p className="mt-1 text-sm text-[#7D5A3C]">
            Parent consultation requests from your QR page and stall bookings appear here automatically.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-[#7D5A3C]/15 rounded-2xl border border-[#7D5A3C]/20 bg-[#FAF7F2]">
          {visibleBookings.map((booking) => (
            <div
              key={booking.id}
              className="p-4 sm:p-5 flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <h3 className="text-base font-semibold text-[#1A1A2E]">
                    {booking.parentName}
                  </h3>
                  <span className="text-xs text-[#7D5A3C] tabular-nums">
                    {booking.whatsapp}
                  </span>
                </div>
                <p className="text-xs text-[#2F1758] font-medium tabular-nums">
                  {booking.serviceName}
                  {booking.preferredDate ? ` · ${booking.preferredDate}` : ''}
                  {booking.preferredSlot ? ` · ${booking.preferredSlot}` : ''}
                  {booking.feeAmount ? ` · ₹${booking.feeAmount}` : ''}
                </p>
                {booking.notes && (
                  <p className="text-xs text-[#7D5A3C]">“{booking.notes}”</p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label={`Status for ${booking.parentName}`}
                  value={booking.status}
                  onChange={(e) =>
                    handleStatusChange(booking.id, e.target.value as BookingStatus)
                  }
                  className="min-h-[40px] rounded-xl border border-[#7D5A3C]/25 bg-white px-3 text-xs font-medium text-[#2F1758]"
                >
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="rescheduled">Rescheduled</option>
                  <option value="completed">Completed</option>
                </select>

                <a
                  href={buildWhatsAppUrl(
                    booking.whatsapp,
                    composeBookingConfirmationMessage(booking, settings, 'stall_to_parent')
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#2F1758] px-3.5 text-xs font-medium text-[#F5EFE6] whitespace-nowrap"
                >
                  <ExternalLink className="h-3.5 w-3.5 text-[#C9A84C]" />
                  Confirm via WhatsApp
                </a>

                {confirmDeleteId === booking.id ? (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleDelete(booking.id)}
                      className="min-h-[40px] rounded-xl bg-red-700 px-3 text-xs font-medium text-white"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="min-h-[40px] rounded-xl border border-[#7D5A3C]/25 px-2.5 text-xs text-[#7D5A3C]"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(booking.id)}
                    aria-label={`Delete booking for ${booking.parentName}`}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[#7D5A3C] hover:bg-red-50 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
