import React, {useEffect, useMemo, useRef, useState} from 'react';
import {QRCodeCanvas} from 'qrcode.react';
import {Check, ExternalLink, FileSpreadsheet} from 'lucide-react';
import type {GuestInfo} from './PersonalizeModal';
import {
  type AttendeeEntry,
  isValidGoogleSheetUrl,
  normalizeWhatsAppNumber,
  pushEntryToWebhook,
  type SpreadsheetConfig,
} from '../utils/spreadsheet';
import {
  generateInvitationCardImage,
  generateInvitationCardImageSync,
  preloadFlyerImage,
} from '../utils/ticketImage';

const DEFAULT_GOOGLE_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycby2mkRo_0kZC-XSIapJ5zK76V6Un1dcazxEu838M2ybWL1VC_UsFBpp57_07YrZTQ/exec';

interface RsvpAndPassProps {
  guest: GuestInfo;
  spreadsheetConfig: SpreadsheetConfig;
  onOpenSpreadsheetSettings: () => void;
  onEntrySaved: (entry: AttendeeEntry) => void;
}

function generateTicketCode(name: string, phone: string): string {
  const seed = `${name}-${phone}-${Date.now()}`;
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 99999;
  }
  const suffix = String(hash).padStart(4, '0');
  return `MHKI-JBR-2026-${suffix}`;
}

function buildPersonalCardUrl(
  entry: AttendeeEntry,
  spreadsheetUrl: string,
  hasValidSheet: boolean,
): string {
  const url = new URL(window.location.origin + window.location.pathname);
  url.searchParams.set('to', entry.nama);
  url.searchParams.set('role', `${entry.jabatan} · ${entry.asalCabang}`);
  url.searchParams.set('type', 'Peserta Muswil');
  if (hasValidSheet && spreadsheetUrl) {
    url.searchParams.set('sheet', spreadsheetUrl);
  }
  return url.toString();
}

function formatWaTextForEntry(
  entry: AttendeeEntry,
  personalCardUrl: string,
  spreadsheetUrl: string,
  hasValidSheet: boolean,
): string {
  const statusText = entry.status === 'hadir' ? 'Hadir' : 'Berhalangan Hadir';
  return [
    '*UNDANGAN RESMI & KARTU PESERTA*',
    '*MUSWIL MHKI JAWA BARAT 2026*',
    '',
    `Kepada Yth. *${entry.nama}*`,
    `Asal Cabang: ${entry.asalCabang}`,
    `Jabatan: ${entry.jabatan}`,
    `No. Handphone: ${entry.noHandphone}`,
    `Status Kehadiran: ${statusText}`,
    `Kode Registrasi: ${entry.ticketCode}`,
    '',
    '*Detail Pelaksanaan:*',
    'Hari/Tanggal: Minggu, 20 Desember 2026',
    'Waktu: 11.00 - 15.00 WIB',
    'Lokasi: Hotel Emaki Jatinangor',
    '',
    '*Buka Kartu Undangan Digital Anda:*',
    personalCardUrl,
    ...(hasValidSheet ? ['', `Link Daftar Hadir Spreadsheet: ${spreadsheetUrl}`] : []),
  ].join('\n');
}

function triggerPngDownload(dataUrl: string, fileName: string): void {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function triggerExternalWaLink(waHref: string): void {
  const anchor = document.createElement('a');
  anchor.href = waHref;
  anchor.target = '_blank';
  anchor.rel = 'noopener noreferrer';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}

async function copyPngToClipboard(dataUrl: string): Promise<boolean> {
  if (
    typeof navigator === 'undefined' ||
    !navigator.clipboard?.write ||
    typeof ClipboardItem === 'undefined'
  ) {
    return false;
  }
  try {
    const response = await fetch(dataUrl);
    const blob = await response.blob();
    await navigator.clipboard.write([new ClipboardItem({'image/png': blob})]);
    return true;
  } catch {
    return false;
  }
}

export function RsvpAndPass({
  spreadsheetConfig,
  onOpenSpreadsheetSettings,
  onEntrySaved,
}: RsvpAndPassProps) {
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  const [attendeeName, setAttendeeName] = useState('');
  const [branch, setBranch] = useState('');
  const [position, setPosition] = useState('');
  const [phone, setPhone] = useState('');
  const [attendance, setAttendance] = useState<'hadir' | 'berhalangan'>('hadir');
  const [validationError, setValidationError] = useState('');
  const [submitSuccessNote, setSubmitSuccessNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [waGatewayConfigured, setWaGatewayConfigured] = useState(false);

  useEffect(() => {
    void preloadFlyerImage();

    let active = true;
    fetch('/api/whatsapp-status')
      .then((res) => (res.ok ? res.json() : {configured: false}))
      .then((data: {configured?: boolean}) => {
        if (active) {
          setWaGatewayConfigured(Boolean(data?.configured));
        }
      })
      .catch(() => {
        if (active) {
          setWaGatewayConfigured(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const hasValidSheetUrl = useMemo(
    () => isValidGoogleSheetUrl(spreadsheetConfig.spreadsheetUrl),
    [spreadsheetConfig.spreadsheetUrl],
  );

  // Barcode / QR Code points directly to the Spreadsheet link when configured
  const qrValue = useMemo(() => {
    if (hasValidSheetUrl) {
      return spreadsheetConfig.spreadsheetUrl.trim();
    }
    return window.location.href;
  }, [hasValidSheetUrl, spreadsheetConfig.spreadsheetUrl]);

  const resetForm = () => {
    setAttendeeName('');
    setBranch('');
    setPosition('');
    setPhone('');
    setAttendance('hadir');
    setIsSubmitting(false);
    nameInputRef.current?.focus();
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
    setIsSubmitting(true);

    const nowIso = new Date().toISOString();
    const ticketCode = generateTicketCode(cleanedName, cleanedPhone);

    const entry: AttendeeEntry = {
      nama: cleanedName,
      asalCabang: cleanedBranch,
      jabatan: cleanedPosition,
      noHandphone: cleanedPhone,
      status: attendance,
      ticketCode,
      confirmedAt: nowIso,
    };

    onEntrySaved(entry);

    // Sync to Google Apps Script webhook in background (custom URL or default panitia URL)
    const activeWebhookUrl =
      spreadsheetConfig.webhookUrl.trim() || DEFAULT_GOOGLE_SCRIPT_URL;
    if (activeWebhookUrl) {
      void pushEntryToWebhook(activeWebhookUrl, entry);
    }

    const qrCanvas = document.getElementById('muswil-qr-canvas') as HTMLCanvasElement | null;
    const trimmedSheetUrl = spreadsheetConfig.spreadsheetUrl.trim();
    const personalCardUrl = buildPersonalCardUrl(entry, trimmedSheetUrl, hasValidSheetUrl);
    const waText = formatWaTextForEntry(
      entry,
      personalCardUrl,
      trimmedSheetUrl,
      hasValidSheetUrl,
    );
    const targetWaNumber = normalizeWhatsAppNumber(cleanedPhone);
    const waHref = targetWaNumber
      ? `https://wa.me/${targetWaNumber}?text=${encodeURIComponent(waText)}`
      : '';

    const cardPayload = {
      nama: entry.nama,
      asalCabang: entry.asalCabang,
      jabatan: entry.jabatan,
      noHandphone: entry.noHandphone,
      status: entry.status,
      ticketCode: entry.ticketCode,
      qrCanvasElement: qrCanvas,
      spreadsheetLinked: hasValidSheetUrl,
    };

    if (waGatewayConfigured && targetWaNumber) {
      try {
        const generated = await generateInvitationCardImage(cardPayload);
        const response = await fetch('/api/send-whatsapp', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({
            phone: targetWaNumber,
            caption: waText,
            imageBase64: generated.dataUrl,
            fileName: generated.fileName,
          }),
        });

        if (response.ok) {
          setSubmitSuccessNote(
            'Data tersimpan dan foto kartu undangan berhasil dikirim langsung ke nomor WhatsApp yang didaftarkan. Formulir telah di-refresh untuk input berikutnya.',
          );
          resetForm();
          return;
        }
      } catch {
        // Fall through to browser dispatch fallback
      }
    }

    // Synchronous path so PNG download + WhatsApp open execute inside original user gesture
    let downloadedImage = false;
    try {
      const syncCard = generateInvitationCardImageSync(cardPayload);
      triggerPngDownload(syncCard.dataUrl, syncCard.fileName);
      downloadedImage = true;
      void copyPngToClipboard(syncCard.dataUrl);
    } catch {
      downloadedImage = false;
    }

    if (waHref) {
      triggerExternalWaLink(waHref);
    }

    setSubmitSuccessNote(
      downloadedImage
        ? 'Data tersimpan, foto kartu undangan otomatis terunduh, dan pesan WhatsApp ke nomor terdaftar langsung dibuka. Formulir telah di-refresh untuk pengisian berikutnya.'
        : 'Data tersimpan dan pesan undangan langsung dibuka di WhatsApp peserta. Formulir telah di-refresh untuk pengisian berikutnya.',
    );
    resetForm();
  };

  return (
    <div className="space-y-6">
      {/* Registration Form: Always active, resets immediately after submit for privacy */}
      <section
        aria-labelledby="rsvp-heading"
        className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-gold/40"
      >
        <div className="text-center">
          <p className="text-[11px] font-bold uppercase tracking-[0.35em] text-gold-dark">
            Data Peserta &amp; Daftar Hadir
          </p>
          <h2
            id="rsvp-heading"
            className="font-undangan mt-1 text-2xl font-bold text-brand-dark"
          >
            Registrasi Peserta Muswil
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-muted">
            Isi data berikut untuk mencatat daftar hadir dan mengirimkan foto kartu undangan ke
            nomor WhatsApp yang didaftarkan.
          </p>
        </div>

        {submitSuccessNote && (
          <div
            role="status"
            className="mt-4 flex items-start gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-900"
          >
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
            <span className="flex-1 leading-relaxed">{submitSuccessNote}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="rsvp-name" className="block text-xs font-semibold text-ink">
              Nama <span className="text-brand-crimson">*</span>
            </label>
            <input
              ref={nameInputRef}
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
            <label htmlFor="rsvp-branch" className="block text-xs font-semibold text-ink">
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
            <label htmlFor="rsvp-position" className="block text-xs font-semibold text-ink">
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
            <label htmlFor="rsvp-phone" className="block text-xs font-semibold text-ink">
              No Handphone (WhatsApp) <span className="text-brand-crimson">*</span>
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
            <span className="block text-xs font-semibold text-ink">Konfirmasi Kehadiran</span>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setAttendance('hadir')}
                className={`min-h-[44px] rounded-xl px-3 py-2 text-xs font-semibold transition ${
                  attendance === 'hadir'
                    ? 'bg-brand-dark text-white shadow-sm'
                    : 'border border-brand-light bg-white text-ink hover:bg-brand-tint'
                }`}
              >
                Hadir
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setAttendance('berhalangan')}
                className={`min-h-[44px] rounded-xl px-3 py-2 text-xs font-semibold transition ${
                  attendance === 'berhalangan'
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

          <button
            type="submit"
            disabled={isSubmitting}
            className="min-h-[44px] w-full whitespace-nowrap rounded-full bg-brand-dark px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand disabled:opacity-60"
          >
            {isSubmitting ? 'Menyimpan & Mengirim...' : 'Simpan & Buat Kartu Gambar'}
          </button>
        </form>
      </section>

      {/* Barcode / QR Code Section linked to Google Spreadsheet */}
      <section className="rounded-3xl bg-white p-5 text-center ring-1 ring-gold/40">
        <p className="text-[11px] font-bold uppercase tracking-[0.35em] text-gold-dark">
          Barcode Akses Spreadsheet
        </p>
        <p className="font-undangan mt-1 text-xl font-bold text-brand-dark">
          {hasValidSheetUrl
            ? 'Pindai untuk membuka Daftar Hadir'
            : 'Tautkan Link Google Spreadsheet'}
        </p>

        <div className="mx-auto mt-3 w-fit rounded-2xl bg-white p-3 ring-2 ring-gold/50">
          <QRCodeCanvas
            id="muswil-qr-canvas"
            value={qrValue}
            size={220}
            level="M"
            bgColor="#ffffff"
            fgColor="#14233c"
            style={{width: '168px', height: '168px'}}
          />
        </div>

        {hasValidSheetUrl ? (
          <div className="mt-4 space-y-2">
            <a
              href={spreadsheetConfig.spreadsheetUrl.trim()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-brand-dark px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              Buka Google Spreadsheet
            </a>
            <button
              type="button"
              onClick={onOpenSpreadsheetSettings}
              className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-brand-light bg-paper px-4 py-1.5 text-xs font-semibold text-brand transition hover:bg-brand-tint"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
              Kelola Spreadsheet &amp; Unduh CSV
            </button>
          </div>
        ) : (
          <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-950">
            <p className="leading-relaxed">
              Link Google Spreadsheet belum diisi. Masukkan link spreadsheet panitia agar QR Code
              ini langsung membuka Google Spreadsheet.
            </p>
            <button
              type="button"
              onClick={onOpenSpreadsheetSettings}
              className="mt-2.5 inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-full bg-brand-dark px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-brand"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
              Pasang Link Spreadsheet
            </button>
          </div>
        )}
      </section>
    </div>
  );
}