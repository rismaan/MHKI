import React, { useEffect, useMemo, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  Check,
  CloudCheck,
  CloudOff,
  Gift,
  Loader2,
  QrCode,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { LATTICE_PATTERN_STYLE } from './Ornaments';
import type { GuestInfo } from './PersonalizeModal';

// GANTI DENGAN URL WEB APP GOOGLE APPS SCRIPT ANDA
const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycby2mkRo_0kZC-XSIapJ5zK76V6Un1dcazxEu838M2ybWL1VC_UsFBpp57_07YrZTQ/exec';

export interface RsvpRecord {
  status: 'hadir' | 'berhalangan';
  attendeeName: string;
  branch: string;
  position: string;
  phone: string;
  confirmedAt: string;
  checkedInAt?: string;
  kitClaimed?: boolean;
  ticketCode: string;
  synced?: boolean;
}

const STORAGE_KEY = 'muswil_mhki_jabar_2026_rsvp_v2';

function generateTicketCode(name: string, phone: string): string {
  const seed = `${name}-${phone}-${Date.now()}`;
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 99999;
  }
  const suffix = String(hash).padStart(4, '0');
  return `MHKI-JBR-2026-${suffix}`;
}

function formatWibTime(isoString: string): string {
  const date = new Date(isoString);
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}.${minutes} WIB`;
}

function checkIsAdminMode(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.get('admin') === '1';
}

export function RsvpAndPass({ guest }: { guest: GuestInfo }) {
  const isAdmin = useMemo(() => checkIsAdminMode(), []);

  const [record, setRecord] = useState<RsvpRecord | null>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved) as RsvpRecord;
      }
    } catch {
      // Ignore storage errors
    }
    return null;
  });

  // Mode edit agar tiket lama tidak hilang saat user mengoreksi data
  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  const [attendeeName, setAttendeeName] = useState(
    record?.attendeeName ||
    (guest.name === 'Bapak/Ibu Anggota & Tamu Undangan' ? '' : guest.name),
  );
  const [branch, setBranch] = useState(record?.branch || '');
  const [position, setPosition] = useState(
    record?.position ||
    (guest.role === 'Pengurus & Anggota MHKI Wilayah Jawa Barat' ? '' : guest.role),
  );
  const [phone, setPhone] = useState(record?.phone || '');
  const [attendance, setAttendance] = useState<'hadir' | 'berhalangan'>(
    record?.status || 'hadir',
  );
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (!record && !isEditing && guest.name !== 'Bapak/Ibu Anggota & Tamu Undangan') {
      setAttendeeName(guest.name);
    }
    if (!record && !isEditing && guest.role !== 'Pengurus & Anggota MHKI Wilayah Jawa Barat') {
      setPosition(guest.role);
    }
  }, [guest.name, guest.role, record, isEditing]);

  const activeName = record?.attendeeName || guest.name;
  const ticketCode = record?.ticketCode || '';

  const qrPayload = useMemo(() => {
    return JSON.stringify({
      event: 'MUSWIL-MHKI-JABAR-2026',
      date: '2026-12-20',
      venue: 'Hotel Emaki Jatinangor',
      code: ticketCode,
      nama: activeName,
      asalCabang: record?.branch || '',
      jabatan: record?.position || '',
      noHandphone: record?.phone || '',
      category: guest.category,
    });
  }, [ticketCode, activeName, record?.branch, record?.position, record?.phone, guest.category]);

  const persistLocal = (next: RsvpRecord | null) => {
    setRecord(next);
    try {
      if (next) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } else {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  };

  const syncToGoogleSheet = async (payload: RsvpRecord): Promise<boolean> => {
    if (!GOOGLE_SCRIPT_URL || GOOGLE_SCRIPT_URL.includes('GANTI_DENGAN_ID')) {
      console.warn('GOOGLE_SCRIPT_URL belum dikonfigurasi.');
      return false;
    }

    try {
      const response = await fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify({
          ...payload,
          category: guest.category,
        }),
      });
      const result = await response.json();
      return result?.status === 'success';
    } catch (error) {
      console.error('Gagal mengirim data ke Google Sheet:', error);
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = attendeeName.trim();
    const cleanedBranch = branch.trim();
    const cleanedPosition = position.trim();
    const cleanedPhone = phone.trim();

    if (!cleanedName) {
      setValidationError('Mohon isi Nama lengkap Anda.');
      return;
    }
    if (!cleanedBranch) {
      setValidationError('Mohon isi Asal Cabang Anda.');
      return;
    }
    if (!cleanedPosition) {
      setValidationError('Mohon isi Jabatan Anda.');
      return;
    }
    const phoneDigits = cleanedPhone.replace(/\D/g, '');
    if (phoneDigits.length < 9) {
      setValidationError('Mohon isi No. Handphone yang aktif dan valid (minimal 9 digit).');
      return;
    }

    setValidationError('');
    setSyncError(null);
    setIsSubmitting(true);

    const nowIso = new Date().toISOString();
    // Gunakan kembali ticketCode lama jika peserta sedang mengedit data
    const stableTicketCode = record?.ticketCode || generateTicketCode(cleanedName, cleanedPhone);

    const nextRecord: RsvpRecord = {
      status: attendance,
      attendeeName: cleanedName,
      branch: cleanedBranch,
      position: cleanedPosition,
      phone: cleanedPhone,
      confirmedAt: record?.confirmedAt || nowIso,
      checkedInAt: record?.checkedInAt,
      kitClaimed: record?.kitClaimed,
      ticketCode: stableTicketCode,
      synced: false,
    };

    const isSynced = await syncToGoogleSheet(nextRecord);
    const finalRecord: RsvpRecord = {
      ...nextRecord,
      synced: isSynced,
    };

    if (!isSynced) {
      setSyncError(
        'Data tersimpan di perangkat Anda, namun gagal terhubung ke server panitia. Periksa koneksi internet Anda.',
      );
    }

    persistLocal(finalRecord);
    setIsSubmitting(false);
    setIsEditing(false);
  };

  const handleStartEdit = () => {
    if (record) {
      setAttendeeName(record.attendeeName);
      setBranch(record.branch);
      setPosition(record.position);
      setPhone(record.phone);
      setAttendance(record.status);
    }
    setValidationError('');
    setSyncError(null);
    setIsEditing(true);
  };

  const handleToggleCheckIn = async () => {
    if (!record || !isAdmin) return;
    const updated: RsvpRecord = {
      ...record,
      checkedInAt: record.checkedInAt ? undefined : new Date().toISOString(),
    };
    persistLocal(updated);
    const isSynced = await syncToGoogleSheet(updated);
    persistLocal({ ...updated, synced: isSynced });
  };

  const handleToggleKit = async () => {
    if (!record || !isAdmin) return;
    const updated: RsvpRecord = {
      ...record,
      kitClaimed: !record.kitClaimed,
    };
    persistLocal(updated);
    const isSynced = await syncToGoogleSheet(updated);
    persistLocal({ ...updated, synced: isSynced });
  };

  const showForm = !record || isEditing;

  return (
    <div className="space-y-6">
      {showForm ? (
        <section
          aria-labelledby="rsvp-heading"
          className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-gold/40"
        >
          <div className="text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.35em] text-gold-dark">
              Data Peserta &amp; Kehadiran
            </p>
            <h2
              id="rsvp-heading"
              className="font-undangan mt-1 text-2xl font-bold text-brand-dark"
            >
              {isEditing ? 'Perbarui Data Peserta' : 'Registrasi Peserta Muswil'}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-muted">
              Silakan lengkapi data peserta berikut untuk pendataan panitia dan penerbitan kode
              registrasi.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="rsvp-name"
                className="block text-xs font-semibold text-ink"
              >
                Nama <span className="text-brand-crimson">*</span>
              </label>
              <input
                id="rsvp-name"
                type="text"
                required
                disabled={isSubmitting}
                value={attendeeName}
                onChange={(e) => setAttendeeName(e.target.value)}
                placeholder="Masukkan nama lengkap & gelar"
                className="mt-1.5 w-full rounded-xl border border-brand-light bg-paper/60 px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-brand-royal focus:bg-white focus:ring-2 focus:ring-brand-royal/20 disabled:opacity-60"
              />
            </div>

            <div>
              <label
                htmlFor="rsvp-branch"
                className="block text-xs font-semibold text-ink"
              >
                Asal Cabang <span className="text-brand-crimson">*</span>
              </label>
              <input
                id="rsvp-branch"
                type="text"
                required
                disabled={isSubmitting}
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                placeholder="Contoh: DPC Bandung / Kab. Sumedang / Bogor"
                className="mt-1.5 w-full rounded-xl border border-brand-light bg-paper/60 px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-brand-royal focus:bg-white focus:ring-2 focus:ring-brand-royal/20 disabled:opacity-60"
              />
            </div>

            <div>
              <label
                htmlFor="rsvp-position"
                className="block text-xs font-semibold text-ink"
              >
                Jabatan <span className="text-brand-crimson">*</span>
              </label>
              <input
                id="rsvp-position"
                type="text"
                required
                disabled={isSubmitting}
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                placeholder="Contoh: Ketua Cabang / Sekretaris / Anggota"
                className="mt-1.5 w-full rounded-xl border border-brand-light bg-paper/60 px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-brand-royal focus:bg-white focus:ring-2 focus:ring-brand-royal/20 disabled:opacity-60"
              />
            </div>

            <div>
              <label
                htmlFor="rsvp-phone"
                className="block text-xs font-semibold text-ink"
              >
                No. Handphone <span className="text-brand-crimson">*</span>
              </label>
              <input
                id="rsvp-phone"
                type="tel"
                inputMode="tel"
                required
                disabled={isSubmitting}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Contoh: 081234567890"
                className="mt-1.5 w-full rounded-xl border border-brand-light bg-paper/60 px-3.5 py-2.5 text-sm tabular-nums text-ink outline-none transition focus:border-brand-royal focus:bg-white focus:ring-2 focus:ring-brand-royal/20 disabled:opacity-60"
              />
            </div>

            <div>
              <span className="block text-xs font-semibold text-ink">
                Konfirmasi Kehadiran
              </span>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setAttendance('hadir')}
                  className={`min-h-[44px] rounded-xl px-3 py-2 text-xs font-semibold transition ${attendance === 'hadir'
                      ? 'bg-brand-dark text-white shadow-sm'
                      : 'border border-brand-light bg-white text-ink hover:bg-brand-tint'
                    }`}
                >
                  InsyaAllah Hadir
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setAttendance('berhalangan')}
                  className={`min-h-[44px] rounded-xl px-3 py-2 text-xs font-semibold transition ${attendance === 'berhalangan'
                      ? 'bg-brand-crimson text-white shadow-sm'
                      : 'border border-brand-light bg-white text-ink hover:bg-brand-tint'
                    }`}
                >
                  Berhalangan Hadir
                </button>
              </div>
            </div>

            {validationError && (
              <p className="text-xs font-medium text-brand-crimson" role="alert">
                {validationError}
              </p>
            )}

            <div className="flex flex-col gap-2 pt-1">
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-full bg-brand-dark px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Menyimpan ke Database Panitia...
                  </>
                ) : (
                  'Simpan & Konfirmasi Kehadiran'
                )}
              </button>

              {isEditing && (
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setIsEditing(false)}
                  className="min-h-[40px] w-full rounded-full border border-brand-light bg-white px-4 py-2 text-xs font-semibold text-muted transition hover:bg-brand-tint"
                >
                  Batal Ubah
                </button>
              )}
            </div>
          </form>
        </section>
      ) : record.status === 'berhalangan' ? (
        <section className="rounded-3xl bg-white p-6 text-center ring-1 ring-gold/40">
          <p className="text-[11px] font-bold uppercase tracking-[0.35em] text-gold-dark">
            Terima Kasih
          </p>
          <p className="font-undangan mt-1.5 text-xl font-bold text-brand-dark">
            {record.attendeeName}
          </p>
          <p className="mt-0.5 text-xs text-muted">
            {record.position} · {record.branch} · {record.phone}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Konfirmasi ketidakhadiran Anda telah tercatat. Apabila rencana berubah, Anda dapat
            memperbarui data kapan saja.
          </p>
          <button
            type="button"
            onClick={handleStartEdit}
            className="mt-4 inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-full border border-gold/60 bg-paper px-4 py-2 text-xs font-semibold text-brand-dark transition hover:bg-brand-tint"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Ubah Data Peserta
          </button>
        </section>
      ) : (
        <>
          {/* Welcome Pass Card */}
          <section className="undangan-muncul relative overflow-hidden rounded-3xl bg-gradient-to-b from-brand to-brand-dark p-6 text-center text-white shadow-[0_18px_40px_-18px_rgba(20,35,60,0.65)] ring-1 ring-gold/60">
            <div
              className="pointer-events-none absolute inset-0 opacity-[0.1]"
              style={LATTICE_PATTERN_STYLE}
              aria-hidden="true"
            />
            <div className="relative">
              <span
                className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white text-emerald-700 shadow-lg ring-4 ring-gold/60"
                aria-hidden="true"
              >
                <Check className="h-7 w-7 stroke-[2.5]" />
              </span>
              <p className="mt-3 text-[11px] font-bold uppercase tracking-[0.35em] text-gold">
                {record.checkedInAt ? 'Selamat Datang' : 'Terkonfirmasi Hadir'}
              </p>
              <p className="font-undangan mt-1 text-2xl font-bold leading-snug">
                {record.attendeeName}
              </p>
              <p className="mt-1 text-xs font-medium text-white/85">
                {record.position} · {record.branch}
              </p>
              <p className="mt-0.5 text-xs tabular-nums text-white/75">
                HP: {record.phone}
              </p>
              <p className="mt-2 text-xs tabular-nums text-white/75">
                {record.checkedInAt
                  ? `Kehadiran tercatat pukul ${formatWibTime(record.checkedInAt)}`
                  : `Registrasi tercatat pukul ${formatWibTime(record.confirmedAt)}`}
              </p>

              {/* Indikator status sinkronisasi Google Sheet */}
              <div className="mt-2 flex items-center justify-center gap-1.5 text-[11px]">
                {record.synced ? (
                  <span className="inline-flex items-center gap-1 text-emerald-300">
                    <CloudCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    Tersinkron dengan data panitia
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-amber-300">
                    <CloudOff className="h-3.5 w-3.5" aria-hidden="true" />
                    Tersimpan lokal (menunggu koneksi)
                  </span>
                )}
              </div>

              {syncError && (
                <p className="mx-auto mt-2 max-w-[18rem] rounded-lg bg-amber-950/60 px-3 py-1.5 text-[11px] text-amber-200">
                  {syncError}
                </p>
              )}

              <p className="mx-auto mt-3.5 max-w-[17rem] text-sm leading-relaxed text-white/90">
                {record.checkedInAt
                  ? 'Silakan memasuki ruangan — panitia akan mengarahkan Anda ke tempat duduk. Selamat mengikuti Muswil.'
                  : 'Tunjukkan kode QR di bawah ini kepada panitia saat melakukan registrasi ulang di Hotel Emaki Jatinangor.'}
              </p>
              <button
                type="button"
                onClick={handleStartEdit}
                className="mt-4 inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-medium text-white transition hover:bg-white/20"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                Ubah Data Peserta
              </button>
            </div>
          </section>

          {/* QR Code Box */}
          <section className="rounded-3xl bg-white p-5 text-center ring-1 ring-gold/40">
            <p className="text-[11px] font-bold uppercase tracking-[0.35em] text-gold-dark">
              Kode Anda
            </p>
            <p className="font-undangan mt-1 text-xl font-bold text-brand-dark">
              Tunjukkan di meja registrasi &amp; seminar kit
            </p>

            <div className="mx-auto mt-3 w-fit rounded-2xl bg-white p-3 ring-2 ring-gold/50">
              <QRCodeSVG
                value={qrPayload}
                size={168}
                level="M"
                bgColor="#ffffff"
                fgColor="#14233c"
              />
            </div>

            <p className="mt-2.5 font-mono text-xs font-semibold tracking-wider tabular-nums text-brand">
              {ticketCode}
            </p>

            {isAdmin && (
              <p className="mt-2 inline-flex items-center gap-1 rounded-full bg-brand-tint px-3 py-1 text-[11px] font-semibold text-brand">
                <ShieldCheck className="h-3.5 w-3.5" />
                Mode Panitia Aktif (Ketuk status di bawah untuk verifikasi)
              </p>
            )}

            <div className="mx-auto mt-4 max-w-[18.5rem] space-y-2 text-left text-xs">
              <button
                type="button"
                disabled={!isAdmin}
                onClick={handleToggleCheckIn}
                className={`flex min-h-[44px] w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left transition ${record.checkedInAt
                    ? 'bg-emerald-50 font-semibold text-emerald-900 ring-1 ring-emerald-200'
                    : 'bg-paper font-medium text-ink ring-1 ring-brand-light'
                  } ${isAdmin ? 'cursor-pointer hover:bg-brand-tint' : 'cursor-default'}`}
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] ${record.checkedInAt
                      ? 'bg-emerald-700 text-white'
                      : 'border border-brand/30 text-brand'
                    }`}
                  aria-hidden="true"
                >
                  {record.checkedInAt ? (
                    <Check className="h-3 w-3 stroke-[2.5]" />
                  ) : (
                    <QrCode className="h-3 w-3" />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  {record.checkedInAt
                    ? 'Sudah dipindai · Hadir'
                    : isAdmin
                      ? 'Belum dipindai (Ketuk untuk Check-in)'
                      : 'Menunggu pemindaian panitia di lokasi'}
                </span>
                {record.checkedInAt && (
                  <span className="shrink-0 tabular-nums text-emerald-800">
                    {formatWibTime(record.checkedInAt)}
                  </span>
                )}
              </button>

              <button
                type="button"
                disabled={!isAdmin}
                onClick={handleToggleKit}
                className={`flex min-h-[44px] w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left transition ${record.kitClaimed
                    ? 'bg-emerald-50 font-semibold text-emerald-900 ring-1 ring-emerald-200'
                    : 'bg-gray-50 text-muted ring-1 ring-gray-200'
                  } ${isAdmin ? 'cursor-pointer hover:bg-brand-tint/60' : 'cursor-default'}`}
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] ${record.kitClaimed
                      ? 'bg-emerald-700 text-white'
                      : 'border border-dashed border-gray-400 text-muted'
                    }`}
                  aria-hidden="true"
                >
                  {record.kitClaimed ? (
                    <Check className="h-3 w-3 stroke-[2.5]" />
                  ) : (
                    <Gift className="h-3 w-3" />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  {record.kitClaimed
                    ? 'Seminar kit & merchandise sudah diambil'
                    : isAdmin
                      ? 'Seminar kit belum diambil (Ketuk verifikasi)'
                      : 'Seminar kit belum diambil'}
                </span>
              </button>
            </div>

            <p className="mx-auto mt-3 max-w-[17rem] text-xs leading-relaxed text-muted">
              Kode yang sama digunakan untuk registrasi kehadiran dan pengambilan seminar kit.
              Khusus untuk {record.attendeeName}.
            </p>
          </section>
        </>
      )}
    </div>
  );
}